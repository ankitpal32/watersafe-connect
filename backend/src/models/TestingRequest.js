import mongoose from 'mongoose';

export const TESTING_REQUEST_STATUSES = [
  'submitted',
  'under_review',
  'guidance_provided',
  'official_testing_pathway_shared',
  'user_reports_external_booking',
  'external_reference_recorded',
  'closed',
];

const testingRequestSchema = new mongoose.Schema(
  {
    requestId: { type: String, required: true, unique: true, trim: true },
    trackingTokenHash: { type: String, required: true, select: false },
    trackingTokenRevoked: { type: Boolean, default: false },
    sourceId: { type: String, trim: true, default: '' },
    sourceCategory: { type: String, trim: true, default: '' },
    district: { type: String, required: true, trim: true },
    block: { type: String, trim: true, default: '' },
    village: { type: String, trim: true, default: '' },
    requestedParameters: { type: [String], default: [] },
    informationRequested: { type: String, required: true, trim: true, maxlength: 1000 },
    preferredLanguage: { type: String, enum: ['en', 'bn'], default: 'en' },
    reporterContactReference: { type: String, trim: true, default: '', select: false },
    privacyAcknowledged: { type: Boolean, required: true },
    externalSystemReference: {
      systemName: { type: String, trim: true, default: '' },
      referenceNumber: { type: String, trim: true, default: '' },
      submissionDate: { type: Date, default: null },
      laboratoryName: { type: String, trim: true, default: '' },
      reportReference: { type: String, trim: true, default: '' },
    },
    externalReferenceVerification: {
      type: String,
      enum: ['none', 'user_provided_unverified', 'verified_against_document'],
      default: 'none',
    },
    requestStatus: {
      type: String,
      enum: TESTING_REQUEST_STATUSES,
      default: 'submitted',
    },
    submittedAt: { type: Date, default: Date.now },
    assignedReviewer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  },
  { timestamps: true }
);

testingRequestSchema.index({ district: 1, requestStatus: 1 });

export const TestingRequest = mongoose.model('TestingRequest', testingRequestSchema);
