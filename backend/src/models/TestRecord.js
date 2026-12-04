import mongoose from 'mongoose';

const testMeasurementSchema = new mongoose.Schema(
  {
    parameterCode: { type: String, trim: true, uppercase: true, default: '' },
    parameter: { type: String, required: true, trim: true },
    originalValue: { type: String, required: true, trim: true },
    numericValue: { type: Number, default: null },
    originalUnit: { type: String, required: true, trim: true },
    normalisedValue: { type: Number, default: null },
    normalisedUnit: { type: String, default: '' },
    qualifier: { type: String, default: '' },
    methodReference: { type: String, trim: true, default: '' },
    detectionLimit: { type: Number, default: null },
    quantificationLimit: { type: Number, default: null },
    uncertainty: { type: String, trim: true, default: '' },
    laboratoryRemarks: { type: String, trim: true, default: '' },
    referenceStandard: { type: String, default: 'BIS IS 10500:2012' },
    standardId: { type: String, trim: true, default: '' },
    standardEdition: { type: String, trim: true, default: '' },
    amendmentNumber: { type: String, trim: true, default: '' },
    acceptableLimit: { type: String, default: '' },
    permissibleLimit: { type: String, default: '' },
    comparisonDate: { type: Date, default: null },
    calculationVersion: { type: String, default: '1.0.0' },
    interpretationStatus: {
      type: String,
      enum: [
        'within_acceptable',
        'above_acceptable_within_permissible',
        'exceeds_permissible',
        'does_not_meet_minimum',
        'outside_reference_range',
        'not_detected',
        'below_detection_or_qualified',
        'unable_to_compare',
        'incomplete_information',
        'not_compared',
      ],
      default: 'not_compared',
    },
  },
  { _id: false }
);

const testRecordSchema = new mongoose.Schema(
  {
    testId: { type: String, required: true, unique: true, trim: true },
    resultType: {
      type: String,
      default: 'LABORATORY_CONFIRMED_RESULT',
      immutable: true,
    },
    sourceId: { type: String, required: true, trim: true },
    sampleId: { type: String, trim: true, default: '' },
    reportId: { type: String, trim: true, default: '' },
    revisionNumber: { type: Number, default: 1, min: 1 },
    collectionDate: { type: Date, required: true },
    laboratoryReceiptDate: { type: Date, default: null },
    analysisDate: { type: Date, default: null },
    reportDate: { type: Date, default: null },
    laboratoryId: { type: String, required: true, trim: true },
    samplingMethod: { type: String, trim: true, default: '' },
    analysisMethod: { type: String, trim: true, default: '' },
    sampleType: { type: String, trim: true, default: 'grab_sample' },
    measurements: { type: [testMeasurementSchema], required: true },
    originalReportId: { type: String, trim: true, default: '' },
    originalSource: { type: String, required: true, trim: true },
    verificationStatus: {
      type: String,
      enum: ['pending', 'verified', 'rejected', 'superseded'],
      default: 'pending',
    },
    submittedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    verifiedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    verificationDate: { type: Date, default: null },
  },
  { timestamps: true }
);

testRecordSchema.index({ sourceId: 1, collectionDate: -1 });
testRecordSchema.index({ sampleId: 1 });
testRecordSchema.index({ laboratoryId: 1 });
testRecordSchema.index({ verificationStatus: 1 });

export const TestRecord = mongoose.model('TestRecord', testRecordSchema);
