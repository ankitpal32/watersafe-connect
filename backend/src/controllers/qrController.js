import crypto from 'node:crypto';
import { z } from 'zod';
import { FollowUp } from '../models/FollowUp.js';
import { Laboratory } from '../models/Laboratory.js';
import { QRCodeRecord } from '../models/QRCodeRecord.js';
import { Report } from '../models/Report.js';
import { TestRecord } from '../models/TestRecord.js';
import { WaterSource } from '../models/WaterSource.js';
import { recordAuditLog } from '../services/auditService.js';
import {
  projectPublicLaboratory,
  projectPublicReport,
  projectPublicSource,
  projectPublicTest,
} from '../services/publicProjectionService.js';
import {
  buildCanonicalQrUrl,
  checkSourceQrEligibility,
  generatePublicCode,
  renderQrPngBuffer,
  renderQrSvg,
} from '../services/qrService.js';
import { AppError, asyncHandler } from '../utils/errors.js';
import { parsePagination } from '../utils/pagination.js';

const generateQrSchema = z.object({
  installationAuthorizationStatus: z
    .enum([
      'not_requested',
      'pending',
      'approved',
      'rejected',
      'not_required_for_demo',
    ])
    .optional()
    .default('not_requested'),
  printBatchReference: z.string().trim().max(100).optional().default(''),
  notes: z.string().trim().max(500).optional().default(''),
});

const reasonSchema = z.object({
  reason: z.string().trim().min(3).max(500),
});

// ---------------- ADMIN QR ENDPOINTS ----------------

export const generateQrForSource = asyncHandler(async (req, res) => {
  const payload = generateQrSchema.parse(req.body || {});
  const source = await WaterSource.findOne({ sourceId: req.params.sourceId });

  const eligibility = checkSourceQrEligibility(source);
  if (!eligibility.eligible) {
    throw new AppError(400, eligibility.reason, 'SOURCE_NOT_ELIGIBLE_FOR_QR');
  }

  const existingActive = await QRCodeRecord.findOne({
    sourceId: source.sourceId,
    status: 'active',
  });
  if (existingActive) {
    throw new AppError(
      409,
      'An active QR code already exists for this source. Use regenerate or replace instead.',
      'ACTIVE_QR_ALREADY_EXISTS'
    );
  }

  const publicCode = generatePublicCode();
  const canonicalUrl = buildCanonicalQrUrl(publicCode);
  const qrId = `QR-${Date.now()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

  const created = await QRCodeRecord.create({
    qrId,
    sourceId: source.sourceId,
    publicCode,
    canonicalUrl,
    status: 'active',
    generationVersion: 1,
    createdBy: req.session.user.id,
    lastGeneratedAt: new Date(),
    installationAuthorizationStatus: payload.installationAuthorizationStatus,
    printBatchReference: payload.printBatchReference,
    notes: payload.notes,
  });

  const svg = await renderQrSvg(canonicalUrl);

  await recordAuditLog({
    actorId: req.session.user.id,
    action: 'generate_qr_code',
    entityType: 'QRCodeRecord',
    entityId: created.qrId,
    changeSummary: `Generated QR ${created.qrId} for source ${source.sourceId}`,
    newValues: { publicCode: created.publicCode, canonicalUrl },
    requestId: req.requestId,
  });

  res.status(201).json({ data: created, svg });
});

export const getSourceQrHistory = asyncHandler(async (req, res) => {
  const items = await QRCodeRecord.find({ sourceId: req.params.sourceId }).sort({
    createdAt: -1,
  });
  res.json({ data: items });
});

export const listQrCodes = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query, 100, 20);
  const filter = {};
  if (req.query.status) filter.status = String(req.query.status);
  if (req.query.sourceId) filter.sourceId = new RegExp(String(req.query.sourceId), 'i');

  if (req.query.district) {
    const matchingSources = await WaterSource.find({
      district: new RegExp(`^${String(req.query.district)}$`, 'i'),
    }).select('sourceId');
    filter.sourceId = { $in: matchingSources.map((s) => s.sourceId) };
  }

  const [
    items,
    total,
    activeCount,
    revokedCount,
    pendingPlacementCount,
    eligibleSources,
    activeSourceIds,
  ] = await Promise.all([
    QRCodeRecord.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    QRCodeRecord.countDocuments(filter),
    QRCodeRecord.countDocuments({ status: 'active' }),
    QRCodeRecord.countDocuments({ status: 'revoked' }),
    QRCodeRecord.countDocuments({
      status: 'active',
      installationAuthorizationStatus: 'pending',
    }),
    WaterSource.find({
      identityVerificationStatus: 'verified',
      locationVisibility: { $ne: 'hidden' },
    }).select('sourceId sourceName district block village sourceType'),
    QRCodeRecord.distinct('sourceId', { status: 'active' }),
  ]);

  const activeSet = new Set(activeSourceIds);
  const eligibleWithoutQr = eligibleSources.filter((s) => !activeSet.has(s.sourceId));

  res.json({
    data: items,
    stats: {
      activeCount,
      revokedCount,
      pendingPlacementCount,
      eligibleWithoutQrCount: eligibleWithoutQr.length,
    },
    eligibleWithoutQr,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  });
});

export const getQrCodeDetail = asyncHandler(async (req, res) => {
  const qr = await QRCodeRecord.findOne({ qrId: req.params.qrId });
  if (!qr) {
    throw new AppError(404, 'QR code record not found.', 'QR_NOT_FOUND');
  }
  const source = await WaterSource.findOne({ sourceId: qr.sourceId });
  const svg = await renderQrSvg(qr.canonicalUrl);
  res.json({ data: qr, source: source ? projectPublicSource(source) : null, svg });
});

export const downloadQrImage = asyncHandler(async (req, res) => {
  const format = String(req.query.format || 'png').toLowerCase();
  if (format !== 'png' && format !== 'svg') {
    throw new AppError(
      400,
      'Format must be either "png" or "svg".',
      'INVALID_QR_FORMAT'
    );
  }

  const qr = await QRCodeRecord.findOne({ qrId: req.params.qrId });
  if (!qr) {
    throw new AppError(404, 'QR code record not found.', 'QR_NOT_FOUND');
  }

  if (format === 'svg') {
    const svg = await renderQrSvg(qr.canonicalUrl, { width: 400, margin: 4 });
    res.setHeader('Content-Type', 'image/svg+xml; charset=utf-8');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${qr.sourceId}-${qr.qrId}.svg"`
    );
    return res.send(svg);
  }

  const png = await renderQrPngBuffer(qr.canonicalUrl, { width: 600, margin: 4 });
  res.setHeader('Content-Type', 'image/png');
  res.setHeader(
    'Content-Disposition',
    `attachment; filename="${qr.sourceId}-${qr.qrId}.png"`
  );
  return res.send(png);
});

export const regenerateQrImage = asyncHandler(async (req, res) => {
  const qr = await QRCodeRecord.findOne({ qrId: req.params.qrId });
  if (!qr) {
    throw new AppError(404, 'QR code record not found.', 'QR_NOT_FOUND');
  }
  if (qr.status !== 'active') {
    throw new AppError(
      400,
      'Only active QR codes can be regenerated.',
      'QR_NOT_ACTIVE'
    );
  }

  qr.generationVersion += 1;
  qr.lastGeneratedAt = new Date();
  await qr.save();

  const svg = await renderQrSvg(qr.canonicalUrl);

  await recordAuditLog({
    actorId: req.session.user.id,
    action: 'regenerate_qr_image',
    entityType: 'QRCodeRecord',
    entityId: qr.qrId,
    changeSummary: `Regenerated QR image v${qr.generationVersion} (same publicCode ${qr.publicCode})`,
    requestId: req.requestId,
  });

  res.json({ data: qr, svg });
});

export const replaceQrCode = asyncHandler(async (req, res) => {
  const { reason } = reasonSchema.parse(req.body);
  const oldQr = await QRCodeRecord.findOne({ qrId: req.params.qrId });
  if (!oldQr) {
    throw new AppError(404, 'QR code record not found.', 'QR_NOT_FOUND');
  }
  if (oldQr.status === 'replaced') {
    throw new AppError(400, 'This QR code has already been replaced.', 'QR_ALREADY_REPLACED');
  }

  const source = await WaterSource.findOne({ sourceId: oldQr.sourceId });
  const eligibility = checkSourceQrEligibility(source);
  if (!eligibility.eligible) {
    throw new AppError(400, eligibility.reason, 'SOURCE_NOT_ELIGIBLE_FOR_QR');
  }

  oldQr.status = 'replaced';
  oldQr.replacementReason = reason;
  await oldQr.save();

  const newPublicCode = generatePublicCode();
  const canonicalUrl = buildCanonicalQrUrl(newPublicCode);
  const newQrId = `QR-${Date.now()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

  const replacement = await QRCodeRecord.create({
    qrId: newQrId,
    sourceId: oldQr.sourceId,
    publicCode: newPublicCode,
    canonicalUrl,
    status: 'active',
    generationVersion: 1,
    createdBy: req.session.user.id,
    lastGeneratedAt: new Date(),
    replacementOf: oldQr.qrId,
    replacementReason: reason,
    installationAuthorizationStatus: oldQr.installationAuthorizationStatus,
  });

  const svg = await renderQrSvg(canonicalUrl);

  await recordAuditLog({
    actorId: req.session.user.id,
    action: 'replace_qr_code',
    entityType: 'QRCodeRecord',
    entityId: replacement.qrId,
    changeSummary: `Replaced ${oldQr.qrId} with ${replacement.qrId}: ${reason}`,
    previousValues: { oldQrId: oldQr.qrId, oldStatus: 'active' },
    newValues: { newQrId: replacement.qrId, publicCode: replacement.publicCode },
    requestId: req.requestId,
  });

  res.status(201).json({ data: replacement, replacedQrId: oldQr.qrId, svg });
});

export const revokeQrCode = asyncHandler(async (req, res) => {
  const { reason } = reasonSchema.parse(req.body);
  const qr = await QRCodeRecord.findOne({ qrId: req.params.qrId });
  if (!qr) {
    throw new AppError(404, 'QR code record not found.', 'QR_NOT_FOUND');
  }

  const prevStatus = qr.status;
  qr.status = 'revoked';
  qr.revocationReason = reason;
  qr.revokedBy = req.session.user.id;
  qr.revokedAt = new Date();
  await qr.save();

  await recordAuditLog({
    actorId: req.session.user.id,
    action: 'revoke_qr_code',
    entityType: 'QRCodeRecord',
    entityId: qr.qrId,
    changeSummary: `Revoked QR ${qr.qrId}: ${reason}`,
    previousValues: { status: prevStatus },
    newValues: { status: 'revoked' },
    requestId: req.requestId,
  });

  res.json({ data: qr });
});

// ---------------- PUBLIC QR RESOLUTION ENDPOINTS ----------------

async function resolveActiveQrAndSource(publicCode) {
  if (!publicCode || !/^[a-f0-9]{32,64}$/i.test(publicCode)) {
    throw new AppError(404, 'Public water source code not found.', 'QR_NOT_FOUND');
  }

  const qr = await QRCodeRecord.findOne({ publicCode });
  if (!qr) {
    throw new AppError(404, 'Public water source code not found.', 'QR_NOT_FOUND');
  }

  if (qr.status !== 'active') {
    return { qr, source: null, inactive: true };
  }

  const source = await WaterSource.findOne({
    sourceId: qr.sourceId,
    identityVerificationStatus: 'verified',
  });
  if (!source) {
    return { qr, source: null, unpublished: true };
  }

  return { qr, source, inactive: false, unpublished: false };
}

export const getPublicSourceByCode = asyncHandler(async (req, res) => {
  const resolved = await resolveActiveQrAndSource(req.params.publicCode);

  if (resolved.inactive) {
    return res.status(200).json({
      qrStatus: resolved.qr.status,
      active: false,
      message:
        resolved.qr.status === 'replaced'
          ? 'This QR code has been replaced and is no longer active. Please scan the updated label if available.'
          : 'This QR code has been deactivated and is no longer active.',
    });
  }

  if (resolved.unpublished) {
    return res.status(404).json({
      error: {
        code: 'SOURCE_UNPUBLISHED',
        message: 'Public information for this water source is currently unavailable.',
      },
    });
  }

  const { source, qr } = resolved;

  const [verifiedTests, permittedReports, followUps] = await Promise.all([
    TestRecord.find({
      sourceId: source.sourceId,
      verificationStatus: 'verified',
    }).sort({ collectionDate: -1 }),
    Report.find({
      associatedSourceId: source.sourceId,
      verificationStatus: { $in: ['verified', 'verified_document'] },
      isPublic: true,
    }).sort({ createdAt: -1 }),
    FollowUp.find({
      sourceId: source.sourceId,
      actionStatus: { $ne: 'unverified_update' },
    }).sort({ lastUpdatedAt: -1 }),
  ]);

  const latestTest = verifiedTests[0] || null;
  const latestLab = latestTest?.laboratoryId
    ? await Laboratory.findOne({
        laboratoryId: latestTest.laboratoryId,
        verificationStatus: 'verified',
      })
    : null;

  return res.json({
    qrStatus: qr.status,
    active: true,
    publicCode: qr.publicCode,
    source: projectPublicSource(source),
    latestTest: latestTest ? projectPublicTest(latestTest) : null,
    latestLaboratory: projectPublicLaboratory(latestLab),
    historyCount: verifiedTests.length,
    permittedReports: permittedReports.map(projectPublicReport),
    followUps: followUps.map((f) => ({
      followUpId: f.followUpId,
      issueCategory: f.issueCategory,
      actionStatus: f.actionStatus,
      responsibleAgency: f.responsibleAgency,
      lastUpdatedAt: f.lastUpdatedAt,
    })),
  });
});

export const getPublicSourceHistoryByCode = asyncHandler(async (req, res) => {
  const resolved = await resolveActiveQrAndSource(req.params.publicCode);
  if (resolved.inactive || resolved.unpublished) {
    throw new AppError(404, 'Active public source record not found.', 'QR_INACTIVE_OR_NOT_FOUND');
  }

  const tests = await TestRecord.find({
    sourceId: resolved.source.sourceId,
    verificationStatus: 'verified',
  }).sort({ collectionDate: -1 });

  res.json({
    sourceId: resolved.source.sourceId,
    data: tests.map(projectPublicTest),
  });
});

export const getPublicSourceReportsByCode = asyncHandler(async (req, res) => {
  const resolved = await resolveActiveQrAndSource(req.params.publicCode);
  if (resolved.inactive || resolved.unpublished) {
    throw new AppError(404, 'Active public source record not found.', 'QR_INACTIVE_OR_NOT_FOUND');
  }

  const reports = await Report.find({
    associatedSourceId: resolved.source.sourceId,
    verificationStatus: { $in: ['verified', 'verified_document', 'superseded'] },
    isPublic: true,
  }).sort({ createdAt: -1 });

  res.json({
    sourceId: resolved.source.sourceId,
    data: reports.map(projectPublicReport),
  });
});
