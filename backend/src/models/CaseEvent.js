import mongoose from 'mongoose';

export const CASE_EVENT_TYPES = [
  'report_submitted',
  'review_started',
  'information_requested',
  'information_received',
  'review_completed',
  'external_referral_recorded',
  'external_acknowledgement_recorded',
  'action_documented',
  'retesting_documented',
  'case_closed',
];

const caseEventSchema = new mongoose.Schema(
  {
    eventId: { type: String, required: true, unique: true, trim: true },
    caseType: {
      type: String,
      enum: ['community_report', 'testing_request'],
      required: true,
    },
    caseId: { type: String, required: true, trim: true },
    eventType: { type: String, enum: CASE_EVENT_TYPES, required: true },
    previousStatus: { type: String, default: '' },
    newStatus: { type: String, default: '' },
    actorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    publicSummary: { type: String, required: true, trim: true, maxlength: 500 },
    privateNotes: { type: String, trim: true, default: '', select: false },
    evidenceReference: { type: String, trim: true, default: '' },
    timestamp: { type: Date, default: Date.now, immutable: true },
  },
  { versionKey: false }
);

caseEventSchema.index({ caseId: 1, timestamp: 1 });

export const CaseEvent = mongoose.model('CaseEvent', caseEventSchema);
