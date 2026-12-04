import mongoose from 'mongoose';

export const COMMUNITY_REPORT_CATEGORIES = [
  'source_not_functioning',
  'damaged_infrastructure',
  'water_supply_unavailable',
  'source_inaccessible',
  'source_identification_missing',
  'incorrect_source_information',
  'missing_location_information',
  'incorrect_lab_report_association',
  'outdated_source_information',
  'unusual_appearance_reported',
  'unusual_smell_reported',
  'unusual_taste_reported',
  'possible_contamination_concern',
  'other_observation',
];

export const MODERATION_STATUSES = [
  'submitted',
  'under_review',
  'information_required',
  'accepted_for_review',
  'duplicate',
  'rejected',
  'withdrawn',
];

export const OBSERVATION_VERIFICATION_STATUSES = [
  'unverified_observation',
  'source_identity_checked',
  'supporting_information_reviewed',
  'independently_confirmed',
  'unable_to_confirm',
];

export const CLOSURE_STATUSES = [
  'CLOSED_WITH_DOCUMENTED_RESPONSE',
  'CLOSED_WITHOUT_EXTERNAL_CONFIRMATION',
  'WITHDRAWN',
  'REJECTED',
  'DUPLICATE',
];

const communityReportSchema = new mongoose.Schema(
  {
    caseId: { type: String, required: true, unique: true, trim: true },
    trackingTokenHash: { type: String, required: true, select: false },
    trackingTokenRevoked: { type: Boolean, default: false },
    reportCategory: {
      type: String,
      enum: COMMUNITY_REPORT_CATEGORIES,
      required: true,
    },
    sourceId: { type: String, trim: true, default: '' },
    sourceType: { type: String, trim: true, default: '' },
    administrativeArea: {
      district: { type: String, required: true, trim: true },
      block: { type: String, trim: true, default: '' },
      village: { type: String, trim: true, default: '' },
    },
    observationDate: { type: Date, default: null },
    description: { type: String, required: true, trim: true, maxlength: 1000 },
    correctedDescription: { type: String, trim: true, default: '' },
    observationDuration: {
      type: String,
      enum: ['ongoing', 'historical'],
      default: 'ongoing',
    },
    language: { type: String, enum: ['en', 'bn'], default: 'en' },
    reporterContactReference: { type: String, trim: true, default: '', select: false },
    privacyAcknowledged: { type: Boolean, required: true },
    submissionStatus: { type: String, default: 'SUBMITTED' },
    moderationStatus: {
      type: String,
      enum: MODERATION_STATUSES,
      default: 'submitted',
    },
    observationVerificationStatus: {
      type: String,
      enum: OBSERVATION_VERIFICATION_STATUSES,
      default: 'unverified_observation',
    },
    publicVisibility: {
      type: String,
      enum: ['private', 'anonymized_public'],
      default: 'private',
    },
    closureStatus: {
      type: String,
      enum: [...CLOSURE_STATUSES, null],
      default: null,
    },
    closureReason: { type: String, trim: true, default: '' },
    submittedAt: { type: Date, default: Date.now },
    reviewedAt: { type: Date, default: null },
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  },
  { timestamps: true }
);

communityReportSchema.index({ moderationStatus: 1, submittedAt: -1 });
communityReportSchema.index({ 'administrativeArea.district': 1 });

export const CommunityReport = mongoose.model('CommunityReport', communityReportSchema);
