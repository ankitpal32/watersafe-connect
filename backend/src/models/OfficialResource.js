import mongoose from 'mongoose';

const officialResourceSchema = new mongoose.Schema(
  {
    resourceId: { type: String, required: true, unique: true, trim: true },
    resourceName: { type: String, required: true, trim: true },
    organisation: { type: String, required: true, trim: true },
    purpose: { type: String, required: true, trim: true },
    officialUrl: { type: String, required: true, trim: true },
    applicableRegion: { type: String, trim: true, default: 'India / West Bengal' },
    resourceType: {
      type: String,
      enum: ['testing_portal', 'user_manual', 'standards_authority', 'accreditation_directory', 'other'],
      default: 'other',
    },
    verificationStatus: {
      type: String,
      enum: ['pending', 'verified', 'inactive'],
      default: 'pending',
    },
    lastCheckedAt: { type: Date, default: Date.now },
    verifiedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    updateNotes: { type: String, trim: true, default: '' },
  },
  { timestamps: true }
);

officialResourceSchema.index({ verificationStatus: 1 });

export const OfficialResource = mongoose.model(
  'OfficialResource',
  officialResourceSchema
);
