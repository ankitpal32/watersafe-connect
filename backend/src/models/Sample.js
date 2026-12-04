import mongoose from 'mongoose';

export const SAMPLE_STATUSES = [
  'Draft',
  'Registered',
  'Collection recorded',
  'Submitted to laboratory',
  'Received by laboratory',
  'Accepted for analysis',
  'Rejected by laboratory',
  'Analysis in progress',
  'Analysis completed',
  'Report issued',
  'Report received',
  'Verification pending',
  'Completed',
];

export const SAMPLE_CATEGORIES = [
  'routine_monitoring',
  'community_requested',
  'follow_up_retest',
  'investigative',
];

const sampleSchema = new mongoose.Schema(
  {
    sampleId: { type: String, required: true, unique: true, trim: true },
    sourceId: { type: String, required: true, trim: true },
    sampleCategory: {
      type: String,
      enum: SAMPLE_CATEGORIES,
      default: 'routine_monitoring',
    },
    collectionDateTime: { type: Date, required: true },
    registeredBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    samplingOrganisation: { type: String, required: true, trim: true },
    laboratoryId: { type: String, required: true, trim: true },
    requestedParameters: { type: [String], default: [] },
    submissionDate: { type: Date, default: null },
    status: {
      type: String,
      enum: SAMPLE_STATUSES,
      default: 'Registered',
    },
    supportingDocuments: { type: [String], default: [] },
  },
  { timestamps: true }
);

sampleSchema.index({ sourceId: 1, collectionDateTime: -1 });
sampleSchema.index({ laboratoryId: 1, status: 1 });

export const Sample = mongoose.model('Sample', sampleSchema);
