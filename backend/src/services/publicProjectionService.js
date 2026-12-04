import { sanitizeSourceForPublic } from '../utils/errors.js';

export function projectPublicSource(sourceDoc) {
  const s = sanitizeSourceForPublic(sourceDoc);
  return {
    sourceId: s.sourceId,
    sourceName: s.sourceName,
    sourceType: s.sourceType,
    description: s.description || '',
    agency: s.agency || '',
    administrativeArea: s.administrativeArea || 'West Bengal',
    district: s.district,
    block: s.block || '',
    gramPanchayat: s.gramPanchayat || '',
    village: s.village || '',
    locality: s.locality || '',
    location: s.location || null,
    locationVisibility: s.locationVisibility,
    identityVerificationStatus: s.identityVerificationStatus,
    operationalStatus: s.operationalStatus,
    verifiedAt: s.verifiedAt || null,
    createdAt: s.createdAt,
    updatedAt: s.updatedAt,
  };
}

export function projectPublicTest(testDoc) {
  const t = typeof testDoc.toObject === 'function' ? testDoc.toObject() : { ...testDoc };
  return {
    testId: t.testId,
    resultType: t.resultType || 'LABORATORY_CONFIRMED_RESULT',
    sourceId: t.sourceId,
    sampleId: t.sampleId || '',
    reportId: t.reportId || '',
    revisionNumber: t.revisionNumber || 1,
    collectionDate: t.collectionDate,
    analysisDate: t.analysisDate || null,
    reportDate: t.reportDate || null,
    laboratoryId: t.laboratoryId,
    analysisMethod: t.analysisMethod || '',
    measurements: (t.measurements || []).map((m) => ({
      parameterCode: m.parameterCode || '',
      parameter: m.parameter,
      originalValue: m.originalValue,
      numericValue: m.numericValue ?? null,
      originalUnit: m.originalUnit,
      qualifier: m.qualifier || '',
      referenceStandard: m.referenceStandard || 'BIS IS 10500:2012',
      standardId: m.standardId || '',
      acceptableLimit: m.acceptableLimit || '',
      permissibleLimit: m.permissibleLimit || '',
      interpretationStatus: m.interpretationStatus || 'not_compared',
    })),
    originalReportId: t.originalReportId || '',
    originalSource: t.originalSource,
    verificationStatus: t.verificationStatus,
  };
}

export function projectPublicLaboratory(labDoc) {
  if (!labDoc) return null;
  const l = typeof labDoc.toObject === 'function' ? labDoc.toObject() : { ...labDoc };
  return {
    laboratoryId: l.laboratoryId,
    name: l.name,
    operator: l.operator || '',
    address: l.address || '',
    district: l.district,
    state: l.state || 'West Bengal',
    laboratoryCategory: l.laboratoryCategory || 'other',
    laboratoryType: l.laboratoryType,
    accreditation: l.accreditation
      ? {
          recognitionType: l.accreditation.recognitionType || 'unknown',
          accreditationBody: l.accreditation.accreditationBody || '',
          certificateNumber: l.accreditation.certificateNumber || '',
          validUntil: l.accreditation.validUntil || null,
          scopeParameters: l.accreditation.scopeParameters || [],
        }
      : null,
    originalReference: l.originalReference || '',
    verificationStatus: l.verificationStatus,
  };
}

export function projectPublicReport(reportDoc) {
  const r = typeof reportDoc.toObject === 'function' ? reportDoc.toObject() : { ...reportDoc };
  return {
    reportId: r.reportId,
    reportNumber: r.reportNumber || '',
    reportType: r.reportType,
    associatedSourceId: r.associatedSourceId || '',
    associatedSampleId: r.associatedSampleId || '',
    associatedTestId: r.associatedTestId || '',
    laboratoryId: r.laboratoryId || '',
    laboratoryName: r.laboratoryName || '',
    collectionDate: r.collectionDate || null,
    analysisDate: r.analysisDate || null,
    reportIssueDate: r.reportIssueDate || null,
    revisionNumber: r.revisionNumber || 1,
    versionType: r.versionType || 'original',
    supersedesReportId: r.supersedesReportId || null,
    supersededByReportId: r.supersededByReportId || null,
    verificationStatus: r.verificationStatus,
    isPublic: Boolean(r.isPublic),
  };
}
