import mongoose from 'mongoose';

export const FOLLOWUP_STATUSES = [
  'submitted',
  'referred',
  'acknowledged',
  'action_reported',
  'retesting_reported',
  'closed_with_documentation',
  'unverified_update',
];

const followUpSchema = new mongoose.Schema(
  {
    followUpId: { type: String, required: true, unique: true, trim: true },
    sourceId: { type: String, required: true, trim: true },
    relatedTestRecord: { type: String, trim: true, default: '' },
    issueCategory: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true, maxlength: 1000 },
    responsibleAgency: { type: String, trim: true, default: '' },
    officialReference: { type: String, trim: true, default: '' },
    referralDate: { type: Date, default: null },
    actionStatus: {
      type: String,
      enum: FOLLOWUP_STATUSES,
      default: 'submitted',
    },
    evidenceReference: { type: String, trim: true, default: '' },
    lastUpdatedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

followUpSchema.index({ sourceId: 1, lastUpdatedAt: -1 });

export const FollowUp = mongoose.model('FollowUp', followUpSchema);
