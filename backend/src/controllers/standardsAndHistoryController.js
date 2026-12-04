import { Report } from '../models/Report.js';
import { TestRecord } from '../models/TestRecord.js';
import { WaterQualityStandard } from '../models/WaterQualityStandard.js';
import { WaterSource } from '../models/WaterSource.js';
import { AppError, asyncHandler } from '../utils/errors.js';

export const listStandards = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.issuingOrganisation) {
    filter.issuingOrganisation = String(req.query.issuingOrganisation);
  }
  const items = await WaterQualityStandard.find(filter).sort({
    issuingOrganisation: 1,
    parameterCode: 1,
  });
  res.json({ data: items });
});

export const getStandardById = asyncHandler(async (req, res) => {
  const item = await WaterQualityStandard.findOne({
    standardId: req.params.standardId,
  });
  if (!item) {
    throw new AppError(404, 'Water quality standard not found.', 'STANDARD_NOT_FOUND');
  }
  res.json({ data: item });
});

export const getStandardsByParameter = asyncHandler(async (req, res) => {
  const code = String(req.params.parameterCode || '').toUpperCase();
  const items = await WaterQualityStandard.find({ parameterCode: code });
  res.json({ data: items });
});

export const getSourceHistory = asyncHandler(async (req, res) => {
  const source = await WaterSource.findOne({
    sourceId: req.params.sourceId,
    identityVerificationStatus: 'verified',
  });
  if (!source) {
    throw new AppError(404, 'Verified water source not found.', 'SOURCE_NOT_FOUND');
  }

  const tests = await TestRecord.find({
    sourceId: source.sourceId,
    verificationStatus: 'verified',
  })
    .sort({ collectionDate: -1 })
    .select('-submittedBy -verifiedBy -__v');

  const latestTest = tests[0] || null;

  res.json({
    data: {
      sourceId: source.sourceId,
      sourceName: source.sourceName,
      district: source.district,
      latestTest,
      history: tests,
      disclaimer:
        'Water quality was assessed in the submitted sample on the recorded sample date. Historical records do not establish current water quality.',
    },
  });
});

export const getTestReportReference = asyncHandler(async (req, res) => {
  const test = await TestRecord.findOne({
    testId: req.params.testId,
    verificationStatus: 'verified',
  });
  if (!test) {
    throw new AppError(404, 'Verified test record not found.', 'TEST_NOT_FOUND');
  }

  const report = await Report.findOne({
    $or: [{ reportId: test.reportId }, { associatedTestId: test.testId }],
    verificationStatus: { $in: ['verified', 'verified_document'] },
    isPublic: true,
  }).select('-internalReviewNotes');

  if (!report) {
    return res.json({ data: null, message: 'No publicly permitted report document is attached.' });
  }

  return res.json({ data: report });
});
