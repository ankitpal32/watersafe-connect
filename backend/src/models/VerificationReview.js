import mongoose from 'mongoose';

const verificationReviewSchema = new mongoose.Schema(
  {
    reviewId: { type: String, required: true, unique: true, trim: true },
    reportId: { type: String, required: true, trim: true },
    reviewerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    action: {
      type: String,
      enum: ['approve', 'reject', 'request_correction'],
      required: true,
    },
    dimensionStatuses: { type: mongoose.Schema.Types.Mixed, default: {} },
    reason: { type: String, trim: true, default: '' },
    internalNotes: { type: String, trim: true, default: '', select: false },
    createdAt: { type: Date, default: Date.now, immutable: true },
  },
  { versionKey: false }
);

verificationReviewSchema.index({ reportId: 1, createdAt: -1 });

export const VerificationReview = mongoose.model(
  'VerificationReview',
  verificationReviewSchema
);
