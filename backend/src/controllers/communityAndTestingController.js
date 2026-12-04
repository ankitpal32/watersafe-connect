import crypto from 'node:crypto';
import { z } from 'zod';
import { CaseEvent, CASE_EVENT_TYPES } from '../models/CaseEvent.js';
import {
  CLOSURE_STATUSES,
  COMMUNITY_REPORT_CATEGORIES,
  CommunityReport,
  MODERATION_STATUSES,
  OBSERVATION_VERIFICATION_STATUSES,
} from '../models/CommunityReport.js';
import { ExternalReferral } from '../models/ExternalReferral.js';
import { OfficialResource } from '../models/OfficialResource.js';
import {
  TESTING_REQUEST_STATUSES,
  TestingRequest,
} from '../models/TestingRequest.js';
import { WaterSource } from '../models/WaterSource.js';
import { recordAuditLog } from '../services/auditService.js';
import { AppError, asyncHandler, escapeRegex } from '../utils/errors.js';
import { parsePagination } from '../utils/pagination.js';

function hashToken(token) {
  return crypto.createHash('sha256').update(String(token)).digest('hex');
}

function generateTrackingToken() {
  return crypto.randomBytes(16).toString('hex');
}

function verifyTrackingToken(providedToken, storedHash, isRevoked) {
  if (isRevoked || !providedToken || !storedHash) return false;
  const providedHash = hashToken(providedToken);
  const a = Buffer.from(providedHash, 'utf8');
  const b = Buffer.from(storedHash, 'utf8');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

// Strict public schemas reject administrative field injection
const createCommunityReportSchema = z
  .object({
    reportCategory: z.enum(COMMUNITY_REPORT_CATEGORIES),
    sourceId: z.string().trim().max(80).optional().default(''),
    sourceType: z.string().trim().max(80).optional().default(''),
    administrativeArea: z.object({
      district: z.string().trim().min(2).max(100),
      block: z.string().trim().max(120).optional().default(''),
      village: z.string().trim().max(120).optional().default(''),
    }),
    observationDate: z.string().optional(),
    description: z.string().trim().min(10).max(1000),
    observationDuration: z.enum(['ongoing', 'historical']).optional().default('ongoing'),
    language: z.enum(['en', 'bn']).optional().default('en'),
    contactEmail: z.string().trim().email().max(150).optional().or(z.literal('')),
    privacyAcknowledged: z.literal(true, {
      errorMap: () => ({ message: 'Privacy notice acknowledgement is required.' }),
    }),
  })
  .strict();

const createTestingRequestSchema = z
  .object({
    sourceId: z.string().trim().max(80).optional().default(''),
    sourceCategory: z.string().trim().max(80).optional().default(''),
    district: z.string().trim().min(2).max(100),
    block: z.string().trim().max(120).optional().default(''),
    village: z.string().trim().max(120).optional().default(''),
    requestedParameters: z.array(z.string().trim().max(80)).optional().default([]),
    informationRequested: z.string().trim().min(5).max(1000),
    preferredLanguage: z.enum(['en', 'bn']).optional().default('en'),
    contactEmail: z.string().trim().email().max(150).optional().or(z.literal('')),
    privacyAcknowledged: z.literal(true, {
      errorMap: () => ({ message: 'Privacy notice acknowledgement is required.' }),
    }),
    externalSystemReference: z
      .object({
        systemName: z.string().trim().max(100).optional().default(''),
        referenceNumber: z.string().trim().max(120).optional().default(''),
        submissionDate: z.string().optional(),
        laboratoryName: z.string().trim().max(200).optional().default(''),
        reportReference: z.string().trim().max(120).optional().default(''),
      })
      .optional(),
  })
  .strict();

// ---------------- PUBLIC ENDPOINTS ----------------

export const submitCommunityReport = asyncHandler(async (req, res) => {
  const payload = createCommunityReportSchema.parse(req.body);

  if (payload.sourceId) {
    const src = await WaterSource.findOne({ sourceId: payload.sourceId });
    if (!src) {
      throw new AppError(400, 'Referenced WaterSource ID was not found.', 'INVALID_SOURCE_ID');
    }
  }

  const year = new Date().getUTCFullYear();
  const seq = String((await CommunityReport.countDocuments()) + 1).padStart(6, '0');
  const suffix = crypto.randomBytes(2).toString('hex').toUpperCase();
  const caseId = `WS-CASE-${year}-${seq}-${suffix}`;
  const trackingToken = generateTrackingToken();

  const created = await CommunityReport.create({
    caseId,
    trackingTokenHash: hashToken(trackingToken),
    reportCategory: payload.reportCategory,
    sourceId: payload.sourceId,
    sourceType: payload.sourceType,
    administrativeArea: payload.administrativeArea,
    observationDate: payload.observationDate ? new Date(payload.observationDate) : null,
    description: payload.description,
    observationDuration: payload.observationDuration,
    language: payload.language,
    reporterContactReference: payload.contactEmail || '',
    privacyAcknowledged: true,
    submissionStatus: 'SUBMITTED',
    moderationStatus: 'submitted',
    observationVerificationStatus: 'unverified_observation',
    publicVisibility: 'private',
  });

  await CaseEvent.create({
    eventId: `CEVT-${Date.now()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
    caseType: 'community_report',
    caseId: created.caseId,
    eventType: 'report_submitted',
    previousStatus: '',
    newStatus: 'submitted',
    publicSummary: 'Observation submitted to WaterSafe Connect for moderation review.',
  });

  res.status(201).json({
    data: {
      caseId: created.caseId,
      trackingToken,
      submissionStatus: created.submissionStatus,
      moderationStatus: created.moderationStatus,
      submittedAt: created.submittedAt,
      nextStageNote:
        'Save your private tracking token securely. Your observation enters moderation review and is not a laboratory test or official government complaint.',
    },
  });
});

export const getCommunityReportStatus = asyncHandler(async (req, res) => {
  const token = req.get('X-Tracking-Token') || req.query.token;
  const doc = await CommunityReport.findOne({ caseId: req.params.caseId }).select(
    '+trackingTokenHash'
  );

  if (!doc || !verifyTrackingToken(token, doc.trackingTokenHash, doc.trackingTokenRevoked)) {
    throw new AppError(403, 'Invalid or revoked tracking token.', 'INVALID_TRACKING_TOKEN');
  }

  const events = await CaseEvent.find({
    caseId: doc.caseId,
    caseType: 'community_report',
  }).sort({ timestamp: 1 });

  const referrals = await ExternalReferral.find({ caseId: doc.caseId }).select(
    'referralId destinationOrganisation currentStatus officialReferenceNumber submittedDate acknowledgementDate'
  );

  res.json({
    data: {
      caseId: doc.caseId,
      reportCategory: doc.reportCategory,
      submittedAt: doc.submittedAt,
      waterSafeStatus: doc.moderationStatus,
      observationVerificationStatus: doc.observationVerificationStatus,
      closureStatus: doc.closureStatus,
      events: events.map((e) => ({
        eventId: e.eventId,
        eventType: e.eventType,
        publicSummary: e.publicSummary,
        newStatus: e.newStatus,
        timestamp: e.timestamp,
      })),
      externalReferrals: referrals,
    },
  });
});

export const submitTestingRequest = asyncHandler(async (req, res) => {
  const payload = createTestingRequestSchema.parse(req.body);

  const year = new Date().getUTCFullYear();
  const seq = String((await TestingRequest.countDocuments()) + 1).padStart(6, '0');
  const suffix = crypto.randomBytes(2).toString('hex').toUpperCase();
  const requestId = `WS-TST-${year}-${seq}-${suffix}`;
  const trackingToken = generateTrackingToken();

  const hasExtRef = Boolean(payload.externalSystemReference?.referenceNumber);

  const created = await TestingRequest.create({
    requestId,
    trackingTokenHash: hashToken(trackingToken),
    sourceId: payload.sourceId,
    sourceCategory: payload.sourceCategory,
    district: payload.district,
    block: payload.block,
    village: payload.village,
    requestedParameters: payload.requestedParameters,
    informationRequested: payload.informationRequested,
    preferredLanguage: payload.preferredLanguage,
    reporterContactReference: payload.contactEmail || '',
    privacyAcknowledged: true,
    externalSystemReference: hasExtRef
      ? {
          systemName: payload.externalSystemReference.systemName || 'JJM WQMIS',
          referenceNumber: payload.externalSystemReference.referenceNumber,
          submissionDate: payload.externalSystemReference.submissionDate
            ? new Date(payload.externalSystemReference.submissionDate)
            : null,
          laboratoryName: payload.externalSystemReference.laboratoryName || '',
          reportReference: payload.externalSystemReference.reportReference || '',
        }
      : undefined,
    externalReferenceVerification: hasExtRef ? 'user_provided_unverified' : 'none',
    requestStatus: hasExtRef ? 'external_reference_recorded' : 'submitted',
  });

  await CaseEvent.create({
    eventId: `CEVT-${Date.now()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
    caseType: 'testing_request',
    caseId: created.requestId,
    eventType: 'report_submitted',
    newStatus: created.requestStatus,
    publicSummary: 'Testing assistance enquiry recorded by WaterSafe Connect (not a laboratory booking).',
  });

  res.status(201).json({
    data: {
      requestId: created.requestId,
      trackingToken,
      requestStatus: created.requestStatus,
      externalReferenceVerification: created.externalReferenceVerification,
      submittedAt: created.submittedAt,
    },
  });
});

export const getTestingRequestStatus = asyncHandler(async (req, res) => {
  const token = req.get('X-Tracking-Token') || req.query.token;
  const doc = await TestingRequest.findOne({ requestId: req.params.requestId }).select(
    '+trackingTokenHash'
  );

  if (!doc || !verifyTrackingToken(token, doc.trackingTokenHash, doc.trackingTokenRevoked)) {
    throw new AppError(403, 'Invalid or revoked tracking token.', 'INVALID_TRACKING_TOKEN');
  }

  const events = await CaseEvent.find({
    caseId: doc.requestId,
    caseType: 'testing_request',
  }).sort({ timestamp: 1 });

  res.json({
    data: {
      requestId: doc.requestId,
      district: doc.district,
      requestStatus: doc.requestStatus,
      externalReferenceVerification: doc.externalReferenceVerification,
      externalSystemReference: doc.externalSystemReference,
      submittedAt: doc.submittedAt,
      events: events.map((e) => ({
        eventId: e.eventId,
        eventType: e.eventType,
        publicSummary: e.publicSummary,
        newStatus: e.newStatus,
        timestamp: e.timestamp,
      })),
    },
  });
});

export const listPublicOfficialResources = asyncHandler(async (_req, res) => {
  const items = await OfficialResource.find({ verificationStatus: 'verified' }).sort({
    resourceType: 1,
    resourceName: 1,
  });
  res.json({ data: items });
});

// ---------------- ADMIN / VERIFIER ENDPOINTS ----------------

export const adminListCommunityReports = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query, 100, 20);
  const filter = {};
  if (req.query.status) filter.moderationStatus = String(req.query.status);
  if (req.query.category) filter.reportCategory = String(req.query.category);
  if (req.query.district) {
    filter['administrativeArea.district'] = new RegExp(
      `^${escapeRegex(req.query.district)}$`,
      'i'
    );
  }
  if (req.query.q) {
    const rx = new RegExp(escapeRegex(req.query.q), 'i');
    filter.$or = [{ caseId: rx }, { sourceId: rx }, { description: rx }];
  }

  const [items, total] = await Promise.all([
    CommunityReport.find(filter).sort({ submittedAt: -1 }).skip(skip).limit(limit),
    CommunityReport.countDocuments(filter),
  ]);

  res.json({
    data: items,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  });
});

export const adminGetCommunityReport = asyncHandler(async (req, res) => {
  const report = await CommunityReport.findOne({ caseId: req.params.caseId });
  if (!report) {
    throw new AppError(404, 'Community report not found.', 'CASE_NOT_FOUND');
  }
  const [events, referrals] = await Promise.all([
    CaseEvent.find({ caseId: report.caseId }).select('+privateNotes').sort({ timestamp: 1 }),
    ExternalReferral.find({ caseId: report.caseId }).select('+notes').sort({ createdAt: -1 }),
  ]);
  res.json({ data: report, events, referrals });
});

const reviewCaseSchema = z.object({
  moderationStatus: z.enum(MODERATION_STATUSES).optional(),
  observationVerificationStatus: z.enum(OBSERVATION_VERIFICATION_STATUSES).optional(),
  publicVisibility: z.enum(['private', 'anonymized_public']).optional(),
  correctedDescription: z.string().trim().max(1000).optional(),
  closureStatus: z.enum(CLOSURE_STATUSES).nullable().optional(),
  closureReason: z.string().trim().max(500).optional(),
  publicSummary: z.string().trim().min(3).max(500),
  privateNotes: z.string().trim().max(1000).optional().default(''),
});

export const adminReviewCommunityReport = asyncHandler(async (req, res) => {
  const payload = reviewCaseSchema.parse(req.body);
  const report = await CommunityReport.findOne({ caseId: req.params.caseId });
  if (!report) {
    throw new AppError(404, 'Community report not found.', 'CASE_NOT_FOUND');
  }

  const prev = report.moderationStatus;
  if (payload.moderationStatus) report.moderationStatus = payload.moderationStatus;
  if (payload.observationVerificationStatus) {
    report.observationVerificationStatus = payload.observationVerificationStatus;
  }
  if (payload.publicVisibility) report.publicVisibility = payload.publicVisibility;
  if (payload.correctedDescription !== undefined) {
    report.correctedDescription = payload.correctedDescription;
  }
  if (payload.closureStatus) {
    report.closureStatus = payload.closureStatus;
    report.closureReason = payload.closureReason || '';
  }
  report.reviewedAt = new Date();
  report.reviewedBy = req.session.user.id;
  await report.save();

  await CaseEvent.create({
    eventId: `CEVT-${Date.now()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
    caseType: 'community_report',
    caseId: report.caseId,
    eventType: payload.closureStatus ? 'case_closed' : 'review_completed',
    previousStatus: prev,
    newStatus: report.moderationStatus,
    actorId: req.session.user.id,
    publicSummary: payload.publicSummary,
    privateNotes: payload.privateNotes,
  });

  await recordAuditLog({
    actorId: req.session.user.id,
    action: 'review_community_report',
    entityType: 'CommunityReport',
    entityId: report.caseId,
    changeSummary: `Reviewed ${report.caseId}: ${report.moderationStatus}`,
    requestId: req.requestId,
  });

  res.json({ data: report });
});

export const adminRequestInformation = asyncHandler(async (req, res) => {
  const { publicSummary } = z
    .object({ publicSummary: z.string().trim().min(3).max(500) })
    .parse(req.body);
  const report = await CommunityReport.findOne({ caseId: req.params.caseId });
  if (!report) throw new AppError(404, 'Community report not found.', 'CASE_NOT_FOUND');

  const prev = report.moderationStatus;
  report.moderationStatus = 'information_required';
  report.reviewedAt = new Date();
  report.reviewedBy = req.session.user.id;
  await report.save();

  await CaseEvent.create({
    eventId: `CEVT-${Date.now()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
    caseType: 'community_report',
    caseId: report.caseId,
    eventType: 'information_requested',
    previousStatus: prev,
    newStatus: 'information_required',
    actorId: req.session.user.id,
    publicSummary,
  });

  res.json({ data: report });
});

export const adminAcceptCommunityReport = asyncHandler(async (req, res) => {
  const report = await CommunityReport.findOne({ caseId: req.params.caseId });
  if (!report) throw new AppError(404, 'Community report not found.', 'CASE_NOT_FOUND');

  const prev = report.moderationStatus;
  report.moderationStatus = 'accepted_for_review';
  report.reviewedAt = new Date();
  report.reviewedBy = req.session.user.id;
  await report.save();

  await CaseEvent.create({
    eventId: `CEVT-${Date.now()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
    caseType: 'community_report',
    caseId: report.caseId,
    eventType: 'review_completed',
    previousStatus: prev,
    newStatus: 'accepted_for_review',
    actorId: req.session.user.id,
    publicSummary: 'Observation accepted for WaterSafe follow-up review.',
  });

  res.json({ data: report });
});

export const adminRejectCommunityReport = asyncHandler(async (req, res) => {
  const { reason } = z.object({ reason: z.string().trim().min(3).max(500) }).parse(req.body);
  const report = await CommunityReport.findOne({ caseId: req.params.caseId });
  if (!report) throw new AppError(404, 'Community report not found.', 'CASE_NOT_FOUND');

  const prev = report.moderationStatus;
  report.moderationStatus = 'rejected';
  report.closureStatus = 'REJECTED';
  report.closureReason = reason;
  report.reviewedAt = new Date();
  report.reviewedBy = req.session.user.id;
  await report.save();

  await CaseEvent.create({
    eventId: `CEVT-${Date.now()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
    caseType: 'community_report',
    caseId: report.caseId,
    eventType: 'case_closed',
    previousStatus: prev,
    newStatus: 'rejected',
    actorId: req.session.user.id,
    publicSummary: `Case closed (rejected): ${reason}`,
  });

  await recordAuditLog({
    actorId: req.session.user.id,
    action: 'reject_community_report',
    entityType: 'CommunityReport',
    entityId: report.caseId,
    changeSummary: `Rejected ${report.caseId}: ${reason}`,
    requestId: req.requestId,
  });

  res.json({ data: report });
});

export const adminRevokeCaseToken = asyncHandler(async (req, res) => {
  const report = await CommunityReport.findOne({ caseId: req.params.caseId });
  if (!report) throw new AppError(404, 'Community report not found.', 'CASE_NOT_FOUND');
  report.trackingTokenRevoked = true;
  await report.save();
  await recordAuditLog({
    actorId: req.session.user.id,
    action: 'revoke_tracking_token',
    entityType: 'CommunityReport',
    entityId: report.caseId,
    changeSummary: `Revoked tracking token for ${report.caseId}`,
    requestId: req.requestId,
  });
  res.json({ message: 'Tracking token revoked.' });
});

// Testing Requests Admin
export const adminListTestingRequests = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query, 100, 20);
  const filter = {};
  if (req.query.district) {
    filter.district = new RegExp(`^${escapeRegex(req.query.district)}$`, 'i');
  }
  if (req.query.status) filter.requestStatus = String(req.query.status);

  const [items, total] = await Promise.all([
    TestingRequest.find(filter).sort({ submittedAt: -1 }).skip(skip).limit(limit),
    TestingRequest.countDocuments(filter),
  ]);
  res.json({ data: items, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } });
});

export const adminGetTestingRequest = asyncHandler(async (req, res) => {
  const doc = await TestingRequest.findOne({ requestId: req.params.requestId });
  if (!doc) throw new AppError(404, 'Testing request not found.', 'REQUEST_NOT_FOUND');
  const events = await CaseEvent.find({ caseId: doc.requestId }).sort({ timestamp: 1 });
  res.json({ data: doc, events });
});

export const adminUpdateTestingRequest = asyncHandler(async (req, res) => {
  const payload = z
    .object({
      requestStatus: z.enum(TESTING_REQUEST_STATUSES),
      publicSummary: z.string().trim().min(3).max(500),
    })
    .parse(req.body);

  const doc = await TestingRequest.findOne({ requestId: req.params.requestId });
  if (!doc) throw new AppError(404, 'Testing request not found.', 'REQUEST_NOT_FOUND');

  const prev = doc.requestStatus;
  doc.requestStatus = payload.requestStatus;
  doc.assignedReviewer = req.session.user.id;
  await doc.save();

  await CaseEvent.create({
    eventId: `CEVT-${Date.now()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
    caseType: 'testing_request',
    caseId: doc.requestId,
    eventType: 'review_completed',
    previousStatus: prev,
    newStatus: doc.requestStatus,
    actorId: req.session.user.id,
    publicSummary: payload.publicSummary,
  });

  res.json({ data: doc });
});

// Referrals & Case Events
export const adminCreateReferral = asyncHandler(async (req, res) => {
  const payload = z
    .object({
      destinationOrganisation: z.string().trim().min(2).max(200),
      destinationDepartment: z.string().trim().max(200).optional().default(''),
      referralType: z.string().trim().min(2).max(120),
      officialReferenceNumber: z.string().trim().max(120).optional().default(''),
      submissionChannel: z.string().trim().max(120).optional().default(''),
      evidenceReference: z.string().trim().max(300).optional().default(''),
      currentStatus: z.enum(['draft', 'submitted']).optional().default('draft'),
    })
    .parse(req.body);

  if (payload.currentStatus === 'submitted' && !payload.evidenceReference) {
    throw new AppError(
      400,
      'Documentary evidenceReference is required when marking a referral as submitted.',
      'REFERRAL_EVIDENCE_REQUIRED'
    );
  }

  const referralId = `REF-${Date.now()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
  const created = await ExternalReferral.create({
    referralId,
    caseId: req.params.caseId,
    ...payload,
    submittedDate: payload.currentStatus === 'submitted' ? new Date() : null,
    verifiedBy: req.session.user.id,
    lastVerifiedDate: new Date(),
  });

  await CaseEvent.create({
    eventId: `CEVT-${Date.now()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
    caseType: 'community_report',
    caseId: req.params.caseId,
    eventType: 'external_referral_recorded',
    newStatus: payload.currentStatus,
    actorId: req.session.user.id,
    publicSummary: `External referral recorded (${payload.destinationOrganisation}, status=${payload.currentStatus}).`,
    evidenceReference: payload.evidenceReference,
  });

  await recordAuditLog({
    actorId: req.session.user.id,
    action: 'create_external_referral',
    entityType: 'ExternalReferral',
    entityId: created.referralId,
    changeSummary: `Recorded referral ${created.referralId} for ${req.params.caseId}`,
    requestId: req.requestId,
  });

  res.status(201).json({ data: created });
});

export const adminUpdateReferral = asyncHandler(async (req, res) => {
  const payload = z
    .object({
      currentStatus: z.enum(['draft', 'submitted', 'acknowledged', 'action_reported', 'closed']),
      acknowledgementReference: z.string().trim().max(200).optional().default(''),
      evidenceReference: z.string().trim().max(300).optional().default(''),
    })
    .parse(req.body);

  if (payload.currentStatus === 'acknowledged' && !payload.acknowledgementReference) {
    throw new AppError(
      400,
      'An acknowledgementReference is required to mark an external referral as acknowledged.',
      'ACKNOWLEDGEMENT_EVIDENCE_REQUIRED'
    );
  }

  const referral = await ExternalReferral.findOne({ referralId: req.params.referralId });
  if (!referral) throw new AppError(404, 'Referral not found.', 'REFERRAL_NOT_FOUND');

  referral.currentStatus = payload.currentStatus;
  if (payload.acknowledgementReference) {
    referral.acknowledgementReference = payload.acknowledgementReference;
    referral.acknowledgementDate = new Date();
  }
  if (payload.evidenceReference) referral.evidenceReference = payload.evidenceReference;
  referral.lastVerifiedDate = new Date();
  referral.verifiedBy = req.session.user.id;
  await referral.save();

  if (payload.currentStatus === 'acknowledged') {
    await CaseEvent.create({
      eventId: `CEVT-${Date.now()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
      caseType: 'community_report',
      caseId: referral.caseId,
      eventType: 'external_acknowledgement_recorded',
      newStatus: 'acknowledged',
      actorId: req.session.user.id,
      publicSummary: `Official external acknowledgement recorded (Ref: ${payload.acknowledgementReference}).`,
      evidenceReference: payload.acknowledgementReference,
    });
  }

  res.json({ data: referral });
});

export const adminListCaseEvents = asyncHandler(async (req, res) => {
  const events = await CaseEvent.find({ caseId: req.params.caseId })
    .select('+privateNotes')
    .sort({ timestamp: 1 });
  res.json({ data: events });
});

export const adminAddCaseEvent = asyncHandler(async (req, res) => {
  const payload = z
    .object({
      caseType: z.enum(['community_report', 'testing_request']).optional().default('community_report'),
      eventType: z.enum(CASE_EVENT_TYPES),
      publicSummary: z.string().trim().min(3).max(500),
      privateNotes: z.string().trim().max(1000).optional().default(''),
      evidenceReference: z.string().trim().max(300).optional().default(''),
    })
    .parse(req.body);

  const ev = await CaseEvent.create({
    eventId: `CEVT-${Date.now()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
    caseType: payload.caseType,
    caseId: req.params.caseId,
    eventType: payload.eventType,
    actorId: req.session.user.id,
    publicSummary: payload.publicSummary,
    privateNotes: payload.privateNotes,
    evidenceReference: payload.evidenceReference,
  });

  res.status(201).json({ data: ev });
});

// Official Resources Admin
export const adminListOfficialResources = asyncHandler(async (_req, res) => {
  const items = await OfficialResource.find().sort({ createdAt: -1 });
  res.json({ data: items });
});

export const adminCreateOfficialResource = asyncHandler(async (req, res) => {
  const payload = z
    .object({
      resourceId: z.string().trim().min(3).max(80),
      resourceName: z.string().trim().min(2).max(200),
      organisation: z.string().trim().min(2).max(200),
      purpose: z.string().trim().min(5).max(500),
      officialUrl: z.string().url().max(400),
      applicableRegion: z.string().trim().max(120).optional().default('India / West Bengal'),
      resourceType: z
        .enum(['testing_portal', 'user_manual', 'standards_authority', 'accreditation_directory', 'other'])
        .optional()
        .default('other'),
      verificationStatus: z.enum(['pending', 'verified', 'inactive']).optional().default('verified'),
    })
    .parse(req.body);

  const created = await OfficialResource.create({
    ...payload,
    verifiedBy: req.session.user.id,
    lastCheckedAt: new Date(),
  });
  res.status(201).json({ data: created });
});

export const adminUpdateOfficialResource = asyncHandler(async (req, res) => {
  const payload = z
    .object({
      verificationStatus: z.enum(['pending', 'verified', 'inactive']).optional(),
      updateNotes: z.string().trim().max(500).optional(),
    })
    .parse(req.body);

  const doc = await OfficialResource.findOne({ resourceId: req.params.resourceId });
  if (!doc) throw new AppError(404, 'Official resource not found.', 'RESOURCE_NOT_FOUND');
  Object.assign(doc, payload);
  doc.lastCheckedAt = new Date();
  doc.verifiedBy = req.session.user.id;
  await doc.save();
  res.json({ data: doc });
});
