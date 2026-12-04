import mongoose from 'mongoose';

const waterQualityStandardSchema = new mongoose.Schema(
  {
    standardId: { type: String, required: true, unique: true, trim: true },
    issuingOrganisation: { type: String, required: true, trim: true },
    standardName: { type: String, required: true, trim: true },
    standardEdition: { type: String, required: true, trim: true },
    amendmentNumber: { type: String, trim: true, default: '' },
    publicationDate: { type: String, trim: true, default: '' },
    effectiveDate: { type: String, trim: true, default: '' },
    parameterCode: { type: String, required: true, trim: true, uppercase: true },
    parameterName: { type: String, required: true, trim: true },
    measurementUnit: { type: String, required: true, trim: true },
    acceptableLimit: { type: Number, default: null },
    permissibleLimit: { type: Number, default: null },
    minLimit: { type: Number, default: null },
    noRelaxation: { type: Boolean, default: false },
    permissibleLimitCondition: { type: String, trim: true, default: '' },
    comparatorType: {
      type: String,
      enum: ['max', 'min', 'range', 'presence_absence'],
      required: true,
    },
    testingMethodReference: { type: String, trim: true, default: '' },
    applicableWaterType: { type: String, trim: true, default: 'Drinking Water' },
    sourceDocument: { type: String, trim: true, default: '' },
    verificationStatus: {
      type: String,
      enum: ['verified', 'pending_review'],
      default: 'verified',
    },
    lastReviewedDate: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

waterQualityStandardSchema.index({ parameterCode: 1, issuingOrganisation: 1 });

export const WaterQualityStandard = mongoose.model(
  'WaterQualityStandard',
  waterQualityStandardSchema
);
