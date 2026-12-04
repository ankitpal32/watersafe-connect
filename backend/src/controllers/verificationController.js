import crypto from 'node:crypto';
import { z } from 'zod';
import { Laboratory } from '../models/Laboratory.js';
import { Report } from '../models/Report.js';
import { ReportVersion } from '../models/ReportVersion.js';
import { TestRecord } from '../models/TestRecord.js';
import { VerificationReview } from '../models/VerificationReview.js';
import { assertValidPdfBuffer } from '../middleware/upload.js';
import { recordAuditLog } from '../services/auditService.js';
import { storageService } from '../services/storageService.js';
import { AppError, asyncHandler } from '../utils/errors.js';
import { parsePagination } from '../utils/pagination.js';

const reviewDecisionSchema = z.object({
  reason: z.string().trim().min(3).max(500),
  internalNotes: z.string().trim().max(1000).optional().default(''),
  dimensionStatuses: z.record(z.string()).optional().default({}),
  isPublic: z.boolean().optional().default(false),
});

export const getVerificationQueue = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query, 100, 20);
  const filter = {
    verificationStatus: {
      $in: [
        'pending',
        'submitted',
        'pending_document_review',
        'source_identity_review',
        'laboratory_identity_review',
        'report_authenticity_review',
        'scope_review',
        'data_transcription_review',
      ],
    },
  };

  const [items, total] = await Promise.all([
    Report.find(filter).sort({ createdAt: 1 }).skip(skip).limit(limit),
    Report.countDocuments(filter),
  ]);

  res.json({
    data: items,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  });
});

export const getVerificationDetail = asyncHandler(async (req, res) => {
  const report = await Report.findOne({ reportId: req.params.reportId }).select(
    '+internalReviewNotes'
  );
  if (!report) {
    throw new AppError(404, 'Report not found.', 'REPORT_NOT_FOUND');
  }

  const [lab, testRecord, reviews, versions] = await Promise.all([
    report.laboratoryId
      ? Laboratory.findOne({ laboratoryId: report.laboratoryId })
      : null,
    report.associatedTestId
      ? TestRecord.findOne({ testId: report.associatedTestId })
      : null,
    VerificationReview.find({ reportId: report.reportId })
      .sort({ createdAt: -1 })
      .select('+internalNotes'),
    ReportVersion.find({
      $or: [{ parentReportId: report.reportId }, { reportId: report.reportId }],
    }).sort({ revisionNumber: 1 }),
  ]);

  res.json({
    data: {
      report,
      laboratory: lab,
      testRecord,
      reviews,
      versions,
    },
  });
});

async function executeReviewAction(req, res, action) {
  const payload = reviewDecisionSchema.parse(req.body);
  const report = await Report.findOne({ reportId: req.params.reportId });
  if (!report) {
    throw new AppError(404, 'Report not found.', 'REPORT_NOT_FOUND');
  }

  if (
    String(report.uploadedBy) === String(req.session.user.id) &&
    req.session.user.role !== 'ADMIN'
  ) {
    throw new AppError(
      403,
      'Submitters cannot independently verify their own uploaded reports.',
      'SELF_VERIFICATION_FORBIDDEN'
    );
  }

  if (report.verificationStatus === 'superseded') {
    throw new AppError(
      400,
      'Superseded reports cannot be approved or modified.',
      'REPORT_SUPERSEDED'
    );
  }

  report.verificationDimensions = {
    ...report.verificationDimensions,
    ...payload.dimensionStatuses,
  };
  if (payload.internalNotes) {
    report.internalReviewNotes = payload.internalNotes;
  }

  if (action === 'approve') {
    report.verificationStatus = 'verified_document';
    report.isPublic = Boolean(payload.isPublic);
  } else if (action === 'reject') {
    report.verificationStatus = 'rejected';
    report.isPublic = false;
  } else {
    report.verificationStatus = 'data_transcription_review';
    report.isPublic = false;
  }

  await report.save();

  const review = await VerificationReview.create({
    reviewId: `REV-${Date.now()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
    reportId: report.reportId,
    reviewerId: req.session.user.id,
    action,
    dimensionStatuses: report.verificationDimensions,
    reason: payload.reason,
    internalNotes: payload.internalNotes,
  });

  await recordAuditLog({
    actorId: req.session.user.id,
    action: `verification_${action}`,
    entityType: 'Report',
    entityId: report.reportId,
    changeSummary: `Verification ${action} for ${report.reportId}: ${payload.reason}`,
    newValues: {
      verificationStatus: report.verificationStatus,
      isPublic: report.isPublic,
    },
    requestId: req.requestId,
  });

  res.json({ data: report, review });
}

export const approveReport = asyncHandler((req, res) =>
  executeReviewAction(req, res, 'approve')
);
export const rejectReport = asyncHandler((req, res) =>
  executeReviewAction(req, res, 'reject')
);
export const requestReportCorrection = asyncHandler((req, res) =>
  executeReviewAction(req, res, 'request_correction')
);

export const createReportVersion = asyncHandler(async (req, res) => {
  const parent = await Report.findOne({ reportId: req.params.reportId });
  if (!parent) {
    throw new AppError(404, 'Parent report not found.', 'REPORT_NOT_FOUND');
  }

  assertValidPdfBuffer(req.file);
  const versionType = ['revised', 'corrected'].includes(req.body.versionType)
    ? req.body.versionType
    : 'corrected';
  const correctionReason = String(req.body.correctionReason || '').trim();
  if (!correctionReason) {
    throw new AppError(
      400,
      'A correctionReason is required when issuing a revised/corrected report version.',
      'CORRECTION_REASON_REQUIRED'
    );
  }

  const saved = await storageService.savePdf(req.file.buffer);
  const nextRevision = (parent.revisionNumber || 1) + 1;
  const newReportId = `RPT-${Date.now()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

  const created = await Report.create({
    reportId: newReportId,
    reportNumber: req.body.reportNumber || parent.reportNumber,
    reportType: parent.reportType,
    originalFilename: req.file.originalname || 'corrected-report.pdf',
    storedFilename: saved.storedFilename,
    storagePath: saved.storagePath,
    mimeType: 'application/pdf',
    fileSize: saved.fileSize,
    fileHash: saved.fileHash,
    associatedSourceId: parent.associatedSourceId,
    associatedSampleId: parent.associatedSampleId,
    associatedTestId: parent.associatedTestId,
    laboratoryId: parent.laboratoryId,
    laboratoryName: parent.laboratoryName,
    revisionNumber: nextRevision,
    versionType,
    supersedesReportId: parent.reportId,
    uploadedBy: req.session.user.id,
    verificationStatus: 'pending_document_review',
    isPublic: false,
  });

  parent.verificationStatus = 'superseded';
  parent.versionType = 'superseded';
  parent.supersededByReportId = newReportId;
  parent.isPublic = false;
  await parent.save();

  await ReportVersion.create({
    versionId: `VER-${Date.now()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`,
    parentReportId: parent.reportId,
    reportId: newReportId,
    revisionNumber: nextRevision,
    versionType,
    correctionReason,
    createdBy: req.session.user.id,
  });

  await recordAuditLog({
    actorId: req.session.user.id,
    action: 'create_report_version',
    entityType: 'Report',
    entityId: newReportId,
    changeSummary: `Issued ${versionType} rev ${nextRevision} superseding ${parent.reportId}: ${correctionReason}`,
    requestId: req.requestId,
  });

  res.status(201).json({
    data: {
      reportId: created.reportId,
      revisionNumber: created.revisionNumber,
      versionType: created.versionType,
      supersedesReportId: created.supersedesReportId,
      verificationStatus: created.verificationStatus,
    },
  });
});
