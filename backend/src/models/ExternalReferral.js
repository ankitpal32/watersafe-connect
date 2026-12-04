import mongoose from 'mongoose';

const externalReferralSchema = new mongoose.Schema(
  {
    referralId: { type: String, required: true, unique: true, trim: true },
    caseId: { type: String, required: true, trim: true },
    destinationOrganisation: { type: String, required: true, trim: true },
    destinationDepartment: { type: String, trim: true, default: '' },
    referralType: { type: String, required: true, trim: true },
    officialReferenceNumber: { type: String, trim: true, default: '' },
    submittedDate: { type: Date, default: null },
    submissionChannel: { type: String, trim: true, default: '' },
    evidenceReference: { type: String, trim: true, default: '' },
    acknowledgementDate: { type: Date, default: null },
    acknowledgementReference: { type: String, trim: true, default: '' },
    currentStatus: {
      type: String,
      enum: ['draft', 'submitted', 'acknowledged', 'action_reported', 'closed'],
      default: 'draft',
    },
    lastVerifiedDate: { type: Date, default: null },
    verifiedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    notes: { type: String, trim: true, default: '', select: false },
  },
  { timestamps: true }
);

externalReferralSchema.index({ caseId: 1, createdAt: -1 });

export const ExternalReferral = mongoose.model(
  'ExternalReferral',
  externalReferralSchema
);
