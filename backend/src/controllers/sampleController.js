import crypto from 'node:crypto';
import { z } from 'zod';
import { Sample, SAMPLE_CATEGORIES, SAMPLE_STATUSES } from '../models/Sample.js';
import {
  SampleTraceabilityEvent,
  TRACEABILITY_EVENT_TYPES,
} from '../models/SampleTraceabilityEvent.js';
import { WaterSource } from '../models/WaterSource.js';
import { recordAuditLog } from '../services/auditService.js';
import { AppError, asyncHandler } from '../utils/errors.js';
import { parsePagination } from '../utils/pagination.js';

const createSampleSchema = z.object({
  sourceId: z.string().trim().min(3).max(80),
  sampleCategory: z.enum(SAMPLE_CATEGORIES).optional().default('routine_monitoring'),
  collectionDateTime: z.string().datetime().or(z.string().regex(/^\d{4}-\d{2}-\d{2}/)),
  samplingOrganisation: z.string().trim().min(2).max(200),
  laboratoryId: z.string().trim().min(2).max(80),
  requestedParameters: z.array(z.string().trim().max(80)).optional().default([]),
  submissionDate: z.string().optional(),
  supportingDocuments: z.array(z.string().trim().max(300)).optional().default([]),
});

const addEventSchema = z.object({
  eventType: z.enum(TRACEABILITY_EVENT_TYPES),
  organisation: z.string().trim().max(200).optional().default(''),
  referenceNumber: z.string().trim().max(120).optional().default(''),
  notes: z.string().trim().max(1000).optional().default(''),
  supportingDocumentReference: z.string().trim().max(300).optional().default(''),
  nextStatus: z.enum(SAMPLE_STATUSES).optional(),
});

const ALLOWED_STATUS_TRANSITIONS = {
  Draft: ['Registered'],
  Registered: ['Collection recorded', 'Submitted to laboratory'],
  'Collection recorded': ['Submitted to laboratory'],
  'Submitted to laboratory': ['Received by laboratory'],
  'Received by laboratory': ['Accepted for analysis', 'Rejected by laboratory'],
  'Accepted for analysis': ['Analysis in progress', 'Analysis completed'],
  'Rejected by laboratory': [],
  'Analysis in progress': ['Analysis completed'],
  'Analysis completed': ['Report issued'],
  'Report issued': ['Report received'],
  'Report received': ['Verification pending'],
  'Verification pending': ['Completed'],
  Completed: [],
};

async function generateSampleId() {
  const year = new Date().getUTCFullYear();
  const count = await Sample.countDocuments();
  const seq = String(count + 1).padStart(6, '0');
  const suffix = crypto.randomBytes(2).toString('hex').toUpperCase();
  return `WS-SMP-${year}-${seq}-${suffix}`;
}

export const createSample = asyncHandler(async (req, res) => {
  const payload = createSampleSchema.parse(req.body);

  // Enforce: Sample must reference an existing verified WaterSource (never a CGWB station)
  const source = await WaterSource.findOne({
    sourceId: payload.sourceId,
    identityVerificationStatus: 'verified',
  });
  if (!source) {
    throw new AppError(
      400,
      'Sample must be linked to an existing verified public WaterSource.',
      'INVALID_VERIFIED_SOURCE'
    );
  }

  const collectionDate = new Date(payload.collectionDateTime);
  const submissionDate = payload.submissionDate ? new Date(payload.submissionDate) : null;
  if (submissionDate && submissionDate < collectionDate) {
    throw new AppError(
      400,
      'Submission date cannot precede sample collection date.',
      'INVALID_DATE_SEQUENCE'
    );
  }

  const sampleId = await generateSampleId();
  const created = await Sample.create({
    sampleId,
    sourceId: source.sourceId,
    sampleCategory: payload.sampleCategory,
    collectionDateTime: collectionDate,
    registeredBy: req.session.user.id,
    samplingOrganisation: payload.samplingOrganisation,
    laboratoryId: payload.laboratoryId,
    requestedParameters: payload.requestedParameters,
    submissionDate,
    status: 'Registered',
    supportingDocuments: payload.supportingDocuments,
  });

  await SampleTraceabilityEvent.create({
    eventId: `EVT-${Date.now()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
    sampleId: created.sampleId,
    eventType: 'Sample registered',
    actorId: req.session.user.id,
    organisation: payload.samplingOrganisation,
    notes: `Registered sample for source ${source.sourceId}`,
  });

  await recordAuditLog({
    actorId: req.session.user.id,
    action: 'register_sample',
    entityType: 'Sample',
    entityId: created.sampleId,
    changeSummary: `Registered sample ${created.sampleId} for ${source.sourceId}`,
    requestId: req.requestId,
  });

  res.status(201).json({ data: created });
});

export const listSamples = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query, 100, 20);
  const filter = {};
  if (req.query.sourceId) filter.sourceId = String(req.query.sourceId);
  if (req.query.laboratoryId) filter.laboratoryId = String(req.query.laboratoryId);
  if (req.query.status) filter.status = String(req.query.status);
  if (req.query.sampleId) filter.sampleId = new RegExp(String(req.query.sampleId), 'i');

  const [items, total] = await Promise.all([
    Sample.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Sample.countDocuments(filter),
  ]);

  res.json({
    data: items,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  });
});

export const getSampleById = asyncHandler(async (req, res) => {
  const sample = await Sample.findOne({ sampleId: req.params.sampleId });
  if (!sample) {
    throw new AppError(404, 'Sample not found.', 'SAMPLE_NOT_FOUND');
  }
  const events = await SampleTraceabilityEvent.find({ sampleId: sample.sampleId }).sort({
    eventTimestamp: 1,
  });
  res.json({ data: sample, events });
});

export const listSampleEvents = asyncHandler(async (req, res) => {
  const sample = await Sample.findOne({ sampleId: req.params.sampleId });
  if (!sample) {
    throw new AppError(404, 'Sample not found.', 'SAMPLE_NOT_FOUND');
  }
  const events = await SampleTraceabilityEvent.find({ sampleId: sample.sampleId }).sort({
    eventTimestamp: 1,
  });
  res.json({ data: events });
});

export const addSampleEvent = asyncHandler(async (req, res) => {
  const payload = addEventSchema.parse(req.body);
  const sample = await Sample.findOne({ sampleId: req.params.sampleId });
  if (!sample) {
    throw new AppError(404, 'Sample not found.', 'SAMPLE_NOT_FOUND');
  }

  if (payload.nextStatus && payload.nextStatus !== sample.status) {
    const allowed = ALLOWED_STATUS_TRANSITIONS[sample.status] || [];
    if (!allowed.includes(payload.nextStatus)) {
      throw new AppError(
        400,
        `Invalid sample status transition from "${sample.status}" to "${payload.nextStatus}".`,
        'INVALID_STATUS_TRANSITION'
      );
    }
    sample.status = payload.nextStatus;
    await sample.save();
  }

  const event = await SampleTraceabilityEvent.create({
    eventId: `EVT-${Date.now()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
    sampleId: sample.sampleId,
    eventType: payload.eventType,
    actorId: req.session.user.id,
    organisation: payload.organisation,
    referenceNumber: payload.referenceNumber,
    notes: payload.notes,
    supportingDocumentReference: payload.supportingDocumentReference,
  });

  await recordAuditLog({
    actorId: req.session.user.id,
    action: 'add_sample_event',
    entityType: 'Sample',
    entityId: sample.sampleId,
    changeSummary: `Added event "${payload.eventType}" (status=${sample.status})`,
    requestId: req.requestId,
  });

  res.status(201).json({ data: event, sampleStatus: sample.status });
});
