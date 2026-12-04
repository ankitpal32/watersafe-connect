import mongoose from 'mongoose';

const fieldScreeningRecordSchema = new mongoose.Schema(
  {
    screeningId: { type: String, required: true, unique: true, trim: true },
    recordType: {
      type: String,
      default: 'FIELD_SCREENING',
      immutable: true,
    },
    sourceId: { type: String, trim: true, default: '' },
    parameter: { type: String, required: true, trim: true },
    date: { type: Date, required: true },
    testerOrganisation: { type: String, required: true, trim: true },
    ftkReference: { type: String, trim: true, default: '' },
    reportedResult: { type: String, required: true, trim: true },
    verificationStatus: {
      type: String,
      enum: ['pending', 'verified', 'rejected'],
      default: 'pending',
    },
    labReferralReference: { type: String, trim: true, default: '' },
  },
  { timestamps: true }
);

fieldScreeningRecordSchema.index({ sourceId: 1, date: -1 });

export const FieldScreeningRecord = mongoose.model(
  'FieldScreeningRecord',
  fieldScreeningRecordSchema
);
