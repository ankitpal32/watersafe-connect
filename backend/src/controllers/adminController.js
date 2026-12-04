import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import mongoose from 'mongoose';
import { env } from '../config/environment.js';
import { AuditLog } from '../models/AuditLog.js';
import { CommunityReport } from '../models/CommunityReport.js';
import { DataSource } from '../models/DataSource.js';
import { ExternalReferral } from '../models/ExternalReferral.js';
import { FollowUp } from '../models/FollowUp.js';
import { GroundwaterObservation } from '../models/GroundwaterObservation.js';
import { GroundwaterStation } from '../models/GroundwaterStation.js';
import { Laboratory } from '../models/Laboratory.js';
import { Report } from '../models/Report.js';
import { SourceRequest } from '../models/SourceRequest.js';
import { TestingRequest } from '../models/TestingRequest.js';
import { TestRecord } from '../models/TestRecord.js';
import { User, USER_ROLES } from '../models/User.js';
import { WaterSource } from '../models/WaterSource.js';
import { assertValidPdfBuffer } from '../middleware/upload.js';
import { recordAuditLog } from '../services/auditService.js';
import { storageService } from '../services/storageService.js';
import { AppError, asyncHandler, escapeRegex } from '../utils/errors.js';
import { parsePagination } from '../utils/pagination.js';
import {
  createFollowUpSchema,
  createLaboratorySchema,
  createSourceSchema,
  createTestRecordSchema,
  moderateSourceRequestSchema,
  updateLaboratorySchema,
  updateSourceSchema,
  verifyDecisionSchema,
} from '../validators/schemas.js';

export const getAdminOverview = asyncHandler(async (_req, res) => {
  const [
    totalSources,
    pendingSources,
    verifiedSources,
    pendingSourceRequests,
    totalLabs,
    totalTests,
    pendingTests,
    pendingReports,
    cgwbStations,
    cgwbObservations,
    dataSources,
    dataSourceRecords,
    sourcesMissingCoords,
    officialPhedSources,
    labsMissingCoords,
    labsWithVerifiedCoords,
    phedRecognizedLabs,
    nablAccreditedLabs,
    ngoManagedLabs,
    sourcesWithTestingHistory,
    cgwbMissingCoords,
    followUps,
    communityReportsTotal,
    communityReportsAwaitingReview,
    communityReportsAccepted,
    testingRequestsTotal,
    testingRequestsAwaitingReview,
    externalReferralsCount,
    externalAcknowledgementsCount,
    casesClosedWithEvidence,
  ] = await Promise.all([
    WaterSource.countDocuments(),
    WaterSource.countDocuments({ identityVerificationStatus: 'pending' }),
    WaterSource.countDocuments({ identityVerificationStatus: 'verified' }),
    SourceRequest.countDocuments({ moderationStatus: 'pending' }),
    Laboratory.countDocuments(),
    TestRecord.countDocuments(),
    TestRecord.countDocuments({ verificationStatus: 'pending' }),
    Report.countDocuments({ verificationStatus: 'pending' }),
    GroundwaterStation.countDocuments(),
    GroundwaterObservation.countDocuments(),
    DataSource.countDocuments(),
    DataSource.find().sort({ lastImportAt: -1, updatedAt: -1 }),
    WaterSource.countDocuments({ 'location.coordinates.0': { $exists: false } }),
    WaterSource.countDocuments({ recordOrigin: { $in: ['phed_wqmis', 'phed_web_gis', 'phed_source_booklet'] } }),
    Laboratory.countDocuments({ 'location.coordinates.0': { $exists: false } }),
    Laboratory.countDocuments({ 'location.coordinates.0': { $exists: true } }),
    Laboratory.countDocuments({ 'accreditation.recognitionType': 'government_recognition' }),
    Laboratory.countDocuments({ 'accreditation.recognitionType': 'nabl_accredited' }),
    Laboratory.countDocuments({ phedManagementCategory: /ngo/i }),
    TestRecord.distinct('sourceId').then((ids) => ids.length),
    GroundwaterStation.countDocuments({ 'location.coordinates.0': { $exists: false } }),
    FollowUp.countDocuments(),
    CommunityReport.countDocuments(),
    CommunityReport.countDocuments({ moderationStatus: { $in: ['submitted', 'under_review'] } }),
    CommunityReport.countDocuments({ moderationStatus: 'accepted_for_review' }),
    TestingRequest.countDocuments(),
    TestingRequest.countDocuments({ requestStatus: { $in: ['submitted', 'under_review'] } }),
    ExternalReferral.countDocuments(),
    ExternalReferral.countDocuments({ currentStatus: 'acknowledged' }),
    CommunityReport.countDocuments({ closureStatus: 'CLOSED_WITH_DOCUMENTED_RESPONSE' }),
  ]);

  const summarizeCategory = (categoryKey, totalCount, missingCoords) => {
    const docs = dataSourceRecords.filter((d) => d.category === categoryKey);
    const latest = docs[0] || null;
    const years = Array.from(new Set(docs.map((d) => d.datasetYear).filter(Boolean))).sort().join(', ');
    const failedImports = docs.reduce((s, d) => s + (d.failedImports || 0), 0);
    const importedRecords = docs.reduce((s, d) => s + (d.recordCount || 0), 0);
    return {
      connected: totalCount > 0,
      statusLabel:
        totalCount > 0
          ? 'Connected'
          : categoryKey === 'public_sources'
            ? 'SOURCE DATA ACCESS PENDING'
            : 'Source not connected',
      connectedRecords: totalCount,
      importedRecords,
      lastSuccessfulImport: latest?.lastImportAt || latest?.updatedAt || null,
      datasetYear: years || '—',
      validationStatus: totalCount === 0 ? 'not_connected' : latest?.validationStatus || 'validated',
      missingCoordinates: missingCoords,
      failedImports,
    };
  };

  const sourceStatusSummary = {
    publicSources: {
      ...summarizeCategory('public_sources', totalSources, sourcesMissingCoords),
      officialPhedRecords: officialPhedSources,
      otherDocumentedRecords: Math.max(0, totalSources - officialPhedSources),
      withVerifiedCoordinates: totalSources - sourcesMissingCoords,
      withTestingHistory: sourcesWithTestingHistory,
      awaitingVerification: pendingSources,
    },
    cgwbStations: summarizeCategory('cgwb_groundwater', cgwbStations, cgwbMissingCoords),
    laboratories: {
      ...summarizeCategory('laboratories', totalLabs, labsMissingCoords),
      phedManaged: Math.max(0, totalLabs - ngoManagedLabs),
      ngoManaged: ngoManagedLabs,
      withVerifiedCoordinates: labsWithVerifiedCoords,
      phedRecognized: phedRecognizedLabs,
      nablAccredited: nablAccreditedLabs,
    },
  };

  res.json({
    data: {
      totalSources,
      pendingSources,
      verifiedSources,
      pendingSourceRequests,
      totalLabs,
      totalTests,
      pendingTests,
      pendingReports,
      cgwbStations,
      cgwbObservations,
      dataSources,
      sourceStatusSummary,
      followUps,
      communityReportsTotal,
      communityReportsAwaitingReview,
      communityReportsAccepted,
      testingRequestsTotal,
      testingRequestsAwaitingReview,
      externalReferralsCount,
      externalAcknowledgementsCount,
      casesClosedWithEvidence,
    },
  });
});

export const adminListSources = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query, 100, 20);
  const filter = {};
  if (req.query.status) filter.identityVerificationStatus = String(req.query.status);
  const [items, total] = await Promise.all([
    WaterSource.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    WaterSource.countDocuments(filter),
  ]);
  res.json({ data: items, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } });
});

export const adminCreateSource = asyncHandler(async (req, res) => {
  const payload = createSourceSchema.parse(req.body);
  const doc = {
    ...payload,
    registeredBy: req.session.user.id,
    identityVerificationStatus: 'pending',
  };
  if (payload.coordinates) {
    doc.location = {
      type: 'Point',
      coordinates: [payload.coordinates.longitude, payload.coordinates.latitude],
    };
  }
  delete doc.coordinates;

  const created = await WaterSource.create(doc);
  await recordAuditLog({
    actorId: req.session.user.id,
    action: 'create_water_source',
    entityType: 'WaterSource',
    entityId: created.sourceId,
    changeSummary: `Registered water source ${created.sourceId}`,
    newValues: { sourceId: created.sourceId, district: created.district },
    requestId: req.requestId,
  });

  res.status(201).json({ data: created });
});

export const adminUpdateSource = asyncHandler(async (req, res) => {
  const payload = updateSourceSchema.parse(req.body);
  const existing = await WaterSource.findOne({ sourceId: req.params.sourceId });
  if (!existing) {
    throw new AppError(404, 'Water source not found.', 'SOURCE_NOT_FOUND');
  }

  const prev = existing.toObject();
  Object.assign(existing, payload);
  if (payload.coordinates) {
    existing.location = {
      type: 'Point',
      coordinates: [payload.coordinates.longitude, payload.coordinates.latitude],
    };
  }
  await existing.save();

  await recordAuditLog({
    actorId: req.session.user.id,
    action: 'update_water_source',
    entityType: 'WaterSource',
    entityId: existing.sourceId,
    changeSummary: `Updated water source ${existing.sourceId}`,
    previousValues: { operationalStatus: prev.operationalStatus, sourceName: prev.sourceName },
    newValues: { operationalStatus: existing.operationalStatus, sourceName: existing.sourceName },
    requestId: req.requestId,
  });

  res.json({ data: existing });
});

export const adminVerifySource = asyncHandler(async (req, res) => {
  const { decision, notes } = verifyDecisionSchema.parse(req.body);
  const source = await WaterSource.findOne({ sourceId: req.params.sourceId });
  if (!source) {
    throw new AppError(404, 'Water source not found.', 'SOURCE_NOT_FOUND');
  }

  const prevStatus = source.identityVerificationStatus;
  source.identityVerificationStatus = decision;
  source.verifiedBy = req.session.user.id;
  source.verifiedAt = new Date();
  await source.save();

  await recordAuditLog({
    actorId: req.session.user.id,
    action: 'verify_water_source',
    entityType: 'WaterSource',
    entityId: source.sourceId,
    changeSummary: `Source ${source.sourceId} marked ${decision}. ${notes}`.trim(),
    previousValues: { identityVerificationStatus: prevStatus },
    newValues: { identityVerificationStatus: decision },
    requestId: req.requestId,
  });

  res.json({ data: source });
});

export const adminListLaboratories = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query, 250, 25);
  const filter = {};
  if (req.query.district) filter.district = new RegExp(`^${escapeRegex(req.query.district)}$`, 'i');
  if (req.query.recognitionType) filter['accreditation.recognitionType'] = String(req.query.recognitionType);
  if (req.query.locationStatus) filter.locationStatus = String(req.query.locationStatus);
  if (req.query.q) {
    const rx = new RegExp(escapeRegex(req.query.q), 'i');
    filter.$or = [{ laboratoryId: rx }, { name: rx }, { district: rx }];
  }
  const [items, total] = await Promise.all([
    Laboratory.find(filter).sort({ district: 1, name: 1 }).skip(skip).limit(limit),
    Laboratory.countDocuments(filter),
  ]);
  res.json({ data: items, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } });
});

export const adminCreateLaboratory = asyncHandler(async (req, res) => {
  const payload = createLaboratorySchema.parse(req.body);
  const doc = { ...payload };
  if (payload.coordinates) {
    doc.location = {
      type: 'Point',
      coordinates: [payload.coordinates.longitude, payload.coordinates.latitude],
    };
  }
  delete doc.coordinates;

  const created = await Laboratory.create(doc);
  await recordAuditLog({
    actorId: req.session.user.id,
    action: 'create_laboratory',
    entityType: 'Laboratory',
    entityId: created.laboratoryId,
    changeSummary: `Created laboratory ${created.laboratoryId}`,
    newValues: { name: created.name, district: created.district },
    requestId: req.requestId,
  });

  res.status(201).json({ data: created });
});

export const adminUpdateLaboratory = asyncHandler(async (req, res) => {
  const payload = updateLaboratorySchema.parse(req.body);
  const lab = await Laboratory.findOne({ laboratoryId: req.params.laboratoryId });
  if (!lab) {
    throw new AppError(404, 'Laboratory not found.', 'LABORATORY_NOT_FOUND');
  }
  Object.assign(lab, payload);
  await lab.save();

  await recordAuditLog({
    actorId: req.session.user.id,
    action: 'update_laboratory',
    entityType: 'Laboratory',
    entityId: lab.laboratoryId,
    changeSummary: `Updated laboratory ${lab.laboratoryId}`,
    requestId: req.requestId,
  });

  res.json({ data: lab });
});

export const adminListTests = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query, 100, 20);
  const filter = {};
  if (req.query.status) filter.verificationStatus = String(req.query.status);
  const [items, total] = await Promise.all([
    TestRecord.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    TestRecord.countDocuments(filter),
  ]);
  res.json({ data: items, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } });
});

export const adminCreateTestRecord = asyncHandler(async (req, res) => {
  const payload = createTestRecordSchema.parse(req.body);

  // Enforce: TestRecord can only be linked to a real WaterSource (never a CGWB station)
  const source = await WaterSource.findOne({ sourceId: payload.sourceId });
  if (!source) {
    throw new AppError(
      400,
      'Test record must reference an existing WaterSource.',
      'INVALID_WATER_SOURCE'
    );
  }

  // LAB_OPERATOR can only submit for their authorized laboratoryId
  if (
    req.session.user.role === 'LAB_OPERATOR' &&
    req.session.user.laboratoryId &&
    req.session.user.laboratoryId !== payload.laboratoryId
  ) {
    throw new AppError(
      403,
      'Lab operators may only submit test records for their authorized laboratory.',
      'FORBIDDEN_LABORATORY'
    );
  }

  const created = await TestRecord.create({
    ...payload,
    collectionDate: new Date(payload.collectionDate),
    verificationStatus: 'pending',
    submittedBy: req.session.user.id,
  });

  await recordAuditLog({
    actorId: req.session.user.id,
    action: 'create_test_record',
    entityType: 'TestRecord',
    entityId: created.testId,
    changeSummary: `Submitted test record ${created.testId} for source ${created.sourceId}`,
    requestId: req.requestId,
  });

  res.status(201).json({ data: created });
});

export const adminVerifyTestRecord = asyncHandler(async (req, res) => {
  const { decision, notes } = verifyDecisionSchema.parse(req.body);
  const test = await TestRecord.findOne({ testId: req.params.testId });
  if (!test) {
    throw new AppError(404, 'Test record not found.', 'TEST_NOT_FOUND');
  }

  if (String(test.submittedBy) === String(req.session.user.id) && req.session.user.role !== 'ADMIN') {
    throw new AppError(
      403,
      'Submitters cannot verify their own test records.',
      'SELF_VERIFICATION_FORBIDDEN'
    );
  }

  const prev = test.verificationStatus;
  test.verificationStatus = decision;
  test.verifiedBy = req.session.user.id;
  test.verificationDate = new Date();
  await test.save();

  await recordAuditLog({
    actorId: req.session.user.id,
    action: 'verify_test_record',
    entityType: 'TestRecord',
    entityId: test.testId,
    changeSummary: `Test ${test.testId} marked ${decision}. ${notes}`.trim(),
    previousValues: { verificationStatus: prev },
    newValues: { verificationStatus: decision },
    requestId: req.requestId,
  });

  res.json({ data: test });
});

export const adminListReports = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query, 100, 20);
  const [items, total] = await Promise.all([
    Report.find().sort({ createdAt: -1 }).skip(skip).limit(limit),
    Report.countDocuments(),
  ]);
  res.json({ data: items, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } });
});

export const adminUploadReport = asyncHandler(async (req, res) => {
  assertValidPdfBuffer(req.file);

  const reportId = `RPT-${Date.now()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
  const saved = await storageService.savePdf(req.file.buffer);

  const created = await Report.create({
    reportId,
    reportNumber: String(req.body.reportNumber || ''),
    reportType: req.body.reportType || 'laboratory_report',
    originalFilename: req.file.originalname || 'report.pdf',
    storedFilename: saved.storedFilename,
    storagePath: saved.storagePath,
    mimeType: 'application/pdf',
    fileSize: saved.fileSize,
    fileHash: saved.fileHash,
    associatedSourceId: String(req.body.associatedSourceId || ''),
    associatedSampleId: String(req.body.associatedSampleId || ''),
    associatedTestId: String(req.body.associatedTestId || ''),
    laboratoryId: String(req.body.laboratoryId || ''),
    laboratoryName: String(req.body.laboratoryName || ''),
    remarks: String(req.body.remarks || ''),
    uploadedBy: req.session.user.id,
    verificationStatus: 'pending',
    isPublic: false,
  });

  await recordAuditLog({
    actorId: req.session.user.id,
    action: 'upload_report',
    entityType: 'Report',
    entityId: created.reportId,
    changeSummary: `Uploaded PDF report ${created.reportId} (${created.fileSize} bytes)`,
    newValues: { fileHash: created.fileHash, verificationStatus: 'pending' },
    requestId: req.requestId,
  });

  res.status(201).json({
    data: {
      reportId: created.reportId,
      reportType: created.reportType,
      fileSize: created.fileSize,
      fileHash: created.fileHash,
      verificationStatus: created.verificationStatus,
      isPublic: created.isPublic,
      createdAt: created.createdAt,
    },
  });
});

export const adminVerifyReport = asyncHandler(async (req, res) => {
  const { decision, notes } = verifyDecisionSchema.parse(req.body);
  const report = await Report.findOne({ reportId: req.params.reportId });
  if (!report) {
    throw new AppError(404, 'Report not found.', 'REPORT_NOT_FOUND');
  }

  report.verificationStatus = decision;
  report.isPublic = decision === 'verified' && Boolean(req.body.isPublic);
  await report.save();

  await recordAuditLog({
    actorId: req.session.user.id,
    action: 'verify_report',
    entityType: 'Report',
    entityId: report.reportId,
    changeSummary: `Report ${report.reportId} marked ${decision} (public=${report.isPublic}). ${notes}`.trim(),
    requestId: req.requestId,
  });

  res.json({ data: report });
});

export const adminListSourceRequests = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query, 100, 20);
  const filter = {};
  if (req.query.status) filter.moderationStatus = String(req.query.status);
  const [items, total] = await Promise.all([
    SourceRequest.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    SourceRequest.countDocuments(filter),
  ]);
  res.json({ data: items, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } });
});

export const adminModerateSourceRequest = asyncHandler(async (req, res) => {
  const { moderationStatus, reviewerNotes } = moderateSourceRequestSchema.parse(req.body);
  const requestDoc = await SourceRequest.findOne({ requestId: req.params.requestId });
  if (!requestDoc) {
    throw new AppError(404, 'Source request not found.', 'REQUEST_NOT_FOUND');
  }

  requestDoc.moderationStatus = moderationStatus;
  requestDoc.reviewerNotes = reviewerNotes;
  requestDoc.reviewedBy = req.session.user.id;
  requestDoc.reviewedAt = new Date();
  await requestDoc.save();

  await recordAuditLog({
    actorId: req.session.user.id,
    action: 'moderate_source_request',
    entityType: 'SourceRequest',
    entityId: requestDoc.requestId,
    changeSummary: `Source request ${requestDoc.requestId} ${moderationStatus}`,
    requestId: req.requestId,
  });

  res.json({ data: requestDoc });
});

export const adminListDataSources = asyncHandler(async (_req, res) => {
  const items = await DataSource.find().sort({ createdAt: -1 });
  res.json({ data: items });
});

export const adminImportPublicSources = asyncHandler(async (req, res) => {
  const {
    rows,
    datasetName = 'Manual PHED / Official Source Import',
    sourceUrl = '',
    datasetYear = '',
    recordOrigin = 'admin_registered',
  } = req.body || {};
  if (!Array.isArray(rows) || rows.length === 0) {
    throw new AppError(400, 'rows array is required for import.', 'INVALID_IMPORT_PAYLOAD');
  }

  let importedCount = 0;
  let duplicatesSkipped = 0;
  let rejectedCount = 0;
  let missingCoordinatesCount = 0;
  const errors = [];

  for (let i = 0; i < rows.length; i++) {
    const r = rows[i] || {};
    const district = String(r.district || '').trim();
    const block = String(r.block || '').trim();
    const village = String(r.village || '').trim();
    const gramPanchayat = String(r.gramPanchayat || r.panchayat || '').trim();
    const sourceType = String(r.sourceType || 'public_tube_well').trim();
    const sourceSite = String(r.sourceSite || r.sourceName || village || block || '').trim();

    if (!district) {
      rejectedCount++;
      errors.push({ row: i + 1, reason: 'Missing district.' });
      continue;
    }

    const rawId = String(r.sourceId || '').trim();
    const sourceId =
      rawId ||
      `PHED-${district.toUpperCase().replace(/[^A-Z0-9]+/g, '')}-${String(i + 1).padStart(4, '0')}`;

    const existing = await WaterSource.findOne({ sourceId }).select('_id');
    if (existing) {
      duplicatesSkipped++;
      continue;
    }

    let location;
    const lat = r.latitude !== undefined && r.latitude !== '' ? Number(r.latitude) : null;
    const lng = r.longitude !== undefined && r.longitude !== '' ? Number(r.longitude) : null;
    if (lat === null || lng === null) {
      missingCoordinatesCount++;
    } else if (
      Number.isNaN(lat) ||
      Number.isNaN(lng) ||
      lat < -90 ||
      lat > 90 ||
      lng < -180 ||
      lng > 180 ||
      (lat === 0 && lng === 0)
    ) {
      rejectedCount++;
      errors.push({ row: i + 1, sourceId, reason: 'Invalid GPS coordinates.' });
      continue;
    } else {
      location = { type: 'Point', coordinates: [lng, lat] };
    }

    await WaterSource.create({
      sourceId,
      sourceName: sourceSite || sourceId,
      sourceType,
      district,
      block,
      gramPanchayat,
      village,
      locality: String(r.locality || r.habitation || '').trim(),
      ...(location ? { location, locationVisibility: 'exact' } : { locationVisibility: 'approximate' }),
      recordOrigin: String(r.recordOrigin || recordOrigin || 'admin_registered').trim(),
      sourceReference: String(r.sourceReference || sourceUrl || datasetName).trim(),
      operationalStatus: String(r.operationalStatus || 'unknown').trim(),
      identityVerificationStatus: 'pending',
      registeredBy: req.session.user.id,
    });
    importedCount++;
  }

  await DataSource.updateOne(
    { sourceId: 'PUBLIC_SOURCES_MANUAL_IMPORT' },
    {
      $set: {
        category: 'public_sources',
        agency: 'WB PHED / Admin Import',
        datasetName,
        datasetYear: String(datasetYear || new Date().getFullYear()),
        resourceUrl: sourceUrl,
        publisher: 'Admin-controlled CSV/JSON import',
        lastImportAt: new Date(),
        validationStatus: rejectedCount > 0 ? 'partial_warnings' : 'validated',
        verificationStatus: 'pending',
      },
      $inc: {
        recordCount: importedCount,
        rejectedCount,
        missingCoordinatesCount,
        failedImports: rejectedCount,
      },
    },
    { upsert: true }
  );

  await recordAuditLog({
    actorId: req.session.user.id,
    action: 'manual_import_sources',
    entityType: 'DataSource',
    entityId: 'PUBLIC_SOURCES_MANUAL_IMPORT',
    changeSummary: `Imported ${importedCount} sources (${duplicatesSkipped} duplicates, ${rejectedCount} rejected, ${missingCoordinatesCount} missing GPS)`,
    requestId: req.requestId,
  });

  res.status(201).json({
    data: {
      importedCount,
      duplicatesSkipped,
      rejectedCount,
      missingCoordinatesCount,
      errors,
    },
  });
});

export const adminImportLaboratories = asyncHandler(async (req, res) => {
  const {
    rows,
    datasetName = 'Manual Laboratory Directory Import',
    sourceUrl = '',
    datasetYear = '',
  } = req.body || {};
  if (!Array.isArray(rows) || rows.length === 0) {
    throw new AppError(400, 'rows array is required for laboratory import.', 'INVALID_IMPORT_PAYLOAD');
  }

  let importedCount = 0;
  let duplicatesSkipped = 0;
  let rejectedCount = 0;
  let missingCoordinatesCount = 0;
  const errors = [];

  for (let i = 0; i < rows.length; i++) {
    const r = rows[i] || {};
    const name = String(r.name || r.labName || '').trim();
    const district = String(r.district || '').trim();
    if (!name || !district) {
      rejectedCount++;
      errors.push({ row: i + 1, reason: 'Missing laboratory name or district.' });
      continue;
    }

    const rawId = String(r.laboratoryId || '').trim();
    const laboratoryId =
      rawId ||
      `LAB-${district.toUpperCase().replace(/[^A-Z0-9]+/g, '')}-${String(i + 1).padStart(4, '0')}`;

    const existing = await Laboratory.findOne({
      $or: [{ laboratoryId }, { name: new RegExp(`^${escapeRegex(name)}$`, 'i'), district: new RegExp(`^${escapeRegex(district)}$`, 'i') }],
    }).select('_id');

    if (existing) {
      duplicatesSkipped++;
      continue;
    }

    let location;
    let locationStatus = 'LOCATION_UNVERIFIED';
    const lat = r.latitude !== undefined && r.latitude !== '' ? Number(r.latitude) : null;
    const lng = r.longitude !== undefined && r.longitude !== '' ? Number(r.longitude) : null;
    if (lat === null || lng === null) {
      missingCoordinatesCount++;
    } else if (
      Number.isNaN(lat) ||
      Number.isNaN(lng) ||
      lat < -90 ||
      lat > 90 ||
      lng < -180 ||
      lng > 180 ||
      (lat === 0 && lng === 0)
    ) {
      rejectedCount++;
      errors.push({ row: i + 1, laboratoryId, reason: 'Invalid GPS coordinates.' });
      continue;
    } else {
      location = { type: 'Point', coordinates: [lng, lat] };
      locationStatus = 'LOCATION_VERIFIED';
    }

    const recognitionType =
      r.recognitionType === 'nabl_accredited'
        ? 'nabl_accredited'
        : r.recognitionType === 'government_recognition'
          ? 'government_recognition'
          : 'other_documented';

    const params = Array.isArray(r.accreditedParameters)
      ? r.accreditedParameters
      : typeof r.accreditedParameters === 'string' && r.accreditedParameters.trim()
        ? r.accreditedParameters.split(/[;,]/).map((s) => s.trim()).filter(Boolean)
        : [];

    await Laboratory.create({
      laboratoryId,
      name,
      operator: String(r.operator || 'WB PHED').trim(),
      address: String(r.address || `${district}, West Bengal`).trim(),
      state: 'West Bengal',
      district,
      phedManagementCategory: String(r.phedManagementCategory || 'Official PHED Directory').trim(),
      laboratoryCategory: recognitionType === 'nabl_accredited' ? 'nabl_private' : 'government_phed',
      laboratoryType: recognitionType === 'nabl_accredited' ? 'nabl_accredited' : 'phed_subdivision',
      accreditedParameters: params,
      parameterCount: params.length,
      locationStatus,
      ...(location ? { location } : {}),
      originalReference: String(r.originalReference || sourceUrl || datasetName).trim(),
      verificationStatus: 'pending',
      accreditation: {
        recognitionType,
        accreditationBody: String(r.accreditationBody || (recognitionType === 'nabl_accredited' ? 'NABL' : 'WB PHED')).trim(),
        certificateNumber: String(r.certificateNumber || '').trim(),
        scopeVerificationSource: String(sourceUrl || datasetName).trim(),
      },
    });
    importedCount++;
  }

  await DataSource.updateOne(
    { sourceId: 'LABORATORIES_MANUAL_IMPORT' },
    {
      $set: {
        category: 'laboratories',
        agency: 'WB PHED / Admin Import',
        datasetName,
        datasetYear: String(datasetYear || new Date().getFullYear()),
        resourceUrl: sourceUrl,
        publisher: 'Admin-controlled CSV/JSON import',
        lastImportAt: new Date(),
        validationStatus: rejectedCount > 0 ? 'partial_warnings' : 'validated',
        verificationStatus: 'pending',
      },
      $inc: {
        recordCount: importedCount,
        rejectedCount,
        missingCoordinatesCount,
        failedImports: rejectedCount,
      },
    },
    { upsert: true }
  );

  await recordAuditLog({
    actorId: req.session.user.id,
    action: 'manual_import_laboratories',
    entityType: 'DataSource',
    entityId: 'LABORATORIES_MANUAL_IMPORT',
    changeSummary: `Imported ${importedCount} laboratories (${duplicatesSkipped} duplicates, ${rejectedCount} rejected)`,
    requestId: req.requestId,
  });

  res.status(201).json({
    data: { importedCount, duplicatesSkipped, rejectedCount, missingCoordinatesCount, errors },
  });
});

export const adminImportTests = asyncHandler(async (req, res) => {
  const {
    rows,
    datasetName = 'Manual Source Testing Observations Import',
    sourceUrl = '',
    datasetYear = '',
  } = req.body || {};
  if (!Array.isArray(rows) || rows.length === 0) {
    throw new AppError(400, 'rows array is required for test import.', 'INVALID_IMPORT_PAYLOAD');
  }

  let importedCount = 0;
  let duplicatesSkipped = 0;
  let rejectedCount = 0;
  const errors = [];

  for (let i = 0; i < rows.length; i++) {
    const r = rows[i] || {};
    const sourceId = String(r.sourceId || '').trim();
    const laboratoryId = String(r.laboratoryId || '').trim();
    const parameter = String(r.parameter || '').trim();
    const value = String(r.value ?? r.originalValue ?? '').trim();
    const unit = String(r.unit || r.originalUnit || '').trim();

    if (!sourceId || !laboratoryId || !parameter || !value) {
      rejectedCount++;
      errors.push({ row: i + 1, sourceId, reason: 'Missing sourceId, laboratoryId, parameter, or value.' });
      continue;
    }

    const sourceExists = await WaterSource.findOne({ sourceId }).select('_id');
    if (!sourceExists) {
      rejectedCount++;
      errors.push({ row: i + 1, sourceId, reason: `WaterSource ${sourceId} not found (aggregate stats cannot be linked without verified sourceId).` });
      continue;
    }

    const testId = String(r.testId || '').trim() || `TST-${sourceId}-${String(i + 1).padStart(4, '0')}`;
    const existing = await TestRecord.findOne({ testId }).select('_id');
    if (existing) {
      duplicatesSkipped++;
      continue;
    }

    const collectionDate = r.collectionDate || r.sampleDate ? new Date(r.collectionDate || r.sampleDate) : new Date();
    if (Number.isNaN(collectionDate.getTime())) {
      rejectedCount++;
      errors.push({ row: i + 1, sourceId, reason: 'Invalid collectionDate / sampleDate.' });
      continue;
    }

    const numericValue = Number.isFinite(Number(value)) ? Number(value) : null;
    await TestRecord.create({
      testId,
      sourceId,
      sampleId: String(r.sampleId || '').trim(),
      laboratoryId,
      collectionDate,
      analysisDate: r.analysisDate || r.testingDate ? new Date(r.analysisDate || r.testingDate) : null,
      originalReportId: String(r.originalReportId || '').trim(),
      originalSource: String(r.originalSource || sourceUrl || datasetName).trim(),
      verificationStatus: 'pending',
      submittedBy: req.session.user.id,
      measurements: [
        {
          parameterCode: parameter.toUpperCase().replace(/[^A-Z0-9]+/g, '_'),
          parameter,
          originalValue: value,
          numericValue,
          originalUnit: unit || 'unit',
          normalisedValue: numericValue,
          normalisedUnit: unit || 'unit',
        },
      ],
    });
    importedCount++;
  }

  await recordAuditLog({
    actorId: req.session.user.id,
    action: 'manual_import_tests',
    entityType: 'TestRecord',
    entityId: 'TESTS_MANUAL_IMPORT',
    changeSummary: `Imported ${importedCount} source test records (${duplicatesSkipped} duplicates, ${rejectedCount} rejected)`,
    requestId: req.requestId,
  });

  res.status(201).json({
    data: { importedCount, duplicatesSkipped, rejectedCount, missingCoordinatesCount: 0, errors },
  });
});

export const adminListFollowUps = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query, 100, 20);
  const [items, total] = await Promise.all([
    FollowUp.find().sort({ lastUpdatedAt: -1 }).skip(skip).limit(limit),
    FollowUp.countDocuments(),
  ]);
  res.json({ data: items, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } });
});

export const adminCreateFollowUp = asyncHandler(async (req, res) => {
  const payload = createFollowUpSchema.parse(req.body);
  const created = await FollowUp.create({ ...payload, lastUpdatedAt: new Date() });
  await recordAuditLog({
    actorId: req.session.user.id,
    action: 'create_followup',
    entityType: 'FollowUp',
    entityId: created.followUpId,
    changeSummary: `Created follow-up ${created.followUpId} for ${created.sourceId}`,
    requestId: req.requestId,
  });
  res.status(201).json({ data: created });
});

export const adminListAuditLogs = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query, 100, 30);
  const filter = {};
  if (req.query.action) filter.action = new RegExp(escapeRegex(req.query.action), 'i');
  if (req.query.entityType) filter.entityType = String(req.query.entityType);
  const [items, total] = await Promise.all([
    AuditLog.find(filter).sort({ timestamp: -1 }).skip(skip).limit(limit),
    AuditLog.countDocuments(filter),
  ]);
  res.json({ data: items, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } });
});

export const getAdminAnalytics = asyncHandler(async (_req, res) => {
  const [
    stationsByDistrict,
    observationsByYear,
    parameterCoverage,
    labsByDistrict,
    labVerificationStatus,
    sourceTestingStatus,
    communityByStatus,
    monthlyActivity,
  ] = await Promise.all([
    GroundwaterStation.aggregate([
      { $group: { _id: '$district', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 12 },
    ]),
    GroundwaterObservation.aggregate([
      { $match: { observationDate: { $ne: null } } },
      { $group: { _id: { $year: '$observationDate' }, count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]),
    GroundwaterObservation.aggregate([
      { $unwind: '$measurements' },
      { $group: { _id: '$measurements.parameter', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 12 },
    ]),
    Laboratory.aggregate([
      { $group: { _id: '$district', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 12 },
    ]),
    Laboratory.aggregate([
      { $group: { _id: '$accreditation.recognitionType', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]),
    WaterSource.aggregate([
      { $group: { _id: '$identityVerificationStatus', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]),
    CommunityReport.aggregate([
      { $group: { _id: '$moderationStatus', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]),
    AuditLog.aggregate([
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m', date: '$timestamp' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: -1 } },
      { $limit: 12 },
    ]),
  ]);

  res.json({
    data: {
      stationsByDistrict,
      observationsByYear,
      parameterCoverage,
      labsByDistrict,
      labVerificationStatus,
      sourceTestingStatus,
      communityByStatus,
      monthlyActivity,
    },
  });
});

export const adminListUsers = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.role) filter.role = String(req.query.role);
  if (req.query.q) {
    const rx = new RegExp(escapeRegex(req.query.q), 'i');
    filter.$or = [{ name: rx }, { email: rx }, { organization: rx }];
  }
  const users = await User.find(filter)
    .select('-passwordHash -__v')
    .sort({ createdAt: -1 })
    .limit(100);
  res.json({ data: users, roles: USER_ROLES });
});

export const adminUpdateUser = asyncHandler(async (req, res) => {
  const { userId } = req.params;
  if (String(userId) === String(req.session.user.id)) {
    throw new AppError(
      403,
      'Administrators cannot modify their own role or deactivate their own account.',
      'SELF_MODIFICATION_FORBIDDEN'
    );
  }
  const target = await User.findById(userId).select('-passwordHash');
  if (!target) {
    throw new AppError(404, 'User not found.', 'USER_NOT_FOUND');
  }
  const prevValues = { role: target.role, isActive: target.isActive };
  if (req.body.role !== undefined) {
    if (!USER_ROLES.includes(req.body.role)) {
      throw new AppError(400, 'Invalid role.', 'INVALID_ROLE');
    }
    target.role = req.body.role;
  }
  if (typeof req.body.isActive === 'boolean') {
    target.isActive = req.body.isActive;
  }
  await target.save();
  await recordAuditLog({
    actorId: req.session.user.id,
    action: 'update_user_access',
    entityType: 'User',
    entityId: String(target._id),
    changeSummary: `Updated user ${target.email} access`,
    previousValues: prevValues,
    newValues: { role: target.role, isActive: target.isActive },
    requestId: req.requestId,
  });
  res.json({ data: target });
});

export const getAdminSystemHealth = asyncHandler(async (_req, res) => {
  const dbReady = mongoose.connection.readyState === 1;
  let storageAccessible = false;
  try {
    await fs.access(env.reportStoragePath);
    storageAccessible = true;
  } catch {
    storageAccessible = false;
  }
  const dataSources = await DataSource.find().select(
    'sourceId datasetName lastImportAt failedImports validationStatus'
  );
  res.json({
    data: {
      apiStatus: 'online',
      databaseConnected: dbReady,
      databaseName: env.dbName,
      storageAccessible,
      uptimeSeconds: Math.round(process.uptime()),
      nodeEnv: env.nodeEnv,
      dataSources,
      checkedAt: new Date().toISOString(),
    },
  });
});
