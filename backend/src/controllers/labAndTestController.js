import crypto from 'node:crypto';
import { Laboratory } from '../models/Laboratory.js';
import { Report } from '../models/Report.js';
import { SourceRequest } from '../models/SourceRequest.js';
import { TestRecord } from '../models/TestRecord.js';
import { storageService } from '../services/storageService.js';
import { AppError, asyncHandler, escapeRegex } from '../utils/errors.js';
import { parsePagination } from '../utils/pagination.js';
import { createSourceRequestSchema } from '../validators/schemas.js';

export const listPublicLaboratories = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query, 500, 50);
  const filter = { verificationStatus: 'verified' };

  if (req.query.district) {
    filter.district = new RegExp(`^${escapeRegex(req.query.district)}$`, 'i');
  }
  if (req.query.parameter) {
    filter.accreditedParameters = String(req.query.parameter);
  }
  if (req.query.recognitionType) {
    filter['accreditation.recognitionType'] = String(req.query.recognitionType);
  }
  if (req.query.locationStatus) {
    filter.locationStatus = String(req.query.locationStatus);
  }
  if (req.query.management) {
    const m = String(req.query.management).toLowerCase();
    if (m === 'ngo') filter.phedManagementCategory = /ngo/i;
    else if (m === 'phed') filter.phedManagementCategory = /^(?!.*ngo).*$/i;
  }
  if (req.query.q) {
    const rx = new RegExp(escapeRegex(req.query.q), 'i');
    filter.$or = [{ name: rx }, { laboratoryId: rx }, { district: rx }, { address: rx }];
  }

  const [labs, total] = await Promise.all([
    Laboratory.find(filter).sort({ district: 1, name: 1 }).skip(skip).limit(limit).select('-__v'),
    Laboratory.countDocuments(filter),
  ]);

  res.json({
    data: labs,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  });
});

export const getPublicLaboratoryById = asyncHandler(async (req, res) => {
  const lab = await Laboratory.findOne({
    laboratoryId: req.params.laboratoryId,
    verificationStatus: 'verified',
  }).select('-__v');
  if (!lab) {
    throw new AppError(404, 'Verified laboratory not found.', 'LABORATORY_NOT_FOUND');
  }
  res.json({ data: lab });
});

export const getPublicTestById = asyncHandler(async (req, res) => {
  const test = await TestRecord.findOne({
    testId: req.params.testId,
    verificationStatus: 'verified',
  }).select('-submittedBy -verifiedBy -__v');
  if (!test) {
    throw new AppError(404, 'Verified test record not found.', 'TEST_NOT_FOUND');
  }
  res.json({ data: test });
});

export const submitSourceRequest = asyncHandler(async (req, res) => {
  const payload = createSourceRequestSchema.parse(req.body);
  const requestId = `REQ-${Date.now()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

  const created = await SourceRequest.create({
    requestId,
    proposedSourceType: payload.proposedSourceType,
    administrativeLocation: payload.administrativeLocation,
    proposedCoordinates: payload.proposedCoordinates,
    description: payload.description,
    supportingDocumentReference: payload.supportingDocumentReference,
    submittedBy: req.session?.user?.id || null,
    moderationStatus: 'pending',
  });

  res.status(201).json({
    data: {
      requestId: created.requestId,
      moderationStatus: created.moderationStatus,
      createdAt: created.createdAt,
    },
    message: 'Source request submitted for administrative review.',
  });
});

export const downloadReportPdf = asyncHandler(async (req, res) => {
  const report = await Report.findOne({ reportId: req.params.reportId }).select(
    '+storagePath +storedFilename'
  );
  if (!report) {
    throw new AppError(404, 'Report not found.', 'REPORT_NOT_FOUND');
  }

  const userRole = req.session?.user?.role;
  const isPrivileged = userRole === 'ADMIN' || userRole === 'VERIFIER';
  const isPubliclyPermitted =
    report.isPublic && report.verificationStatus === 'verified';

  if (!isPrivileged && !isPubliclyPermitted) {
    throw new AppError(
      403,
      'This report is not publicly available.',
      'REPORT_FORBIDDEN'
    );
  }

  const buffer = await storageService.readPdf(report.storagePath);
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader(
    'Content-Disposition',
    `attachment; filename="${report.reportId}.pdf"`
  );
  res.send(buffer);
});
