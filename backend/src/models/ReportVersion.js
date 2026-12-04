import mongoose from 'mongoose';

const reportVersionSchema = new mongoose.Schema(
  {
    versionId: { type: String, required: true, unique: true, trim: true },
    parentReportId: { type: String, required: true, trim: true },
    reportId: { type: String, required: true, trim: true },
    revisionNumber: { type: Number, required: true, min: 1 },
    versionType: {
      type: String,
      enum: ['original', 'revised', 'corrected', 'superseded'],
      required: true,
    },
    correctionReason: { type: String, trim: true, default: '' },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    createdAt: { type: Date, default: Date.now, immutable: true },
  },
  { versionKey: false }
);

reportVersionSchema.index({ parentReportId: 1, revisionNumber: 1 });

export const ReportVersion = mongoose.model('ReportVersion', reportVersionSchema);
