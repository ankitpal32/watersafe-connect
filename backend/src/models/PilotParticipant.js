import mongoose from 'mongoose';

const pilotParticipantSchema = new mongoose.Schema(
  {
    participantCode: { type: String, required: true, unique: true, trim: true },
    studyId: { type: String, required: true, trim: true },
    eligibilityStatus: {
      type: String,
      enum: ['eligible_adult', 'ineligible'],
      required: true,
    },
    isAdultConfirmed: {
      type: Boolean,
      required: true,
      validate: {
        validator: (v) => v === true,
        message: 'Initial pilot is strictly adult-only.',
      },
    },
    consentStatus: {
      type: String,
      enum: ['pending', 'consented', 'withdrawn'],
      default: 'pending',
    },
    participationDate: { type: Date, default: null },
    languagePreference: { type: String, enum: ['en', 'bn'], default: 'en' },
    anonymousDemographicCategory: { type: String, trim: true, default: '' },
  },
  { timestamps: true }
);

pilotParticipantSchema.index({ studyId: 1, consentStatus: 1 });

export const PilotParticipant = mongoose.model(
  'PilotParticipant',
  pilotParticipantSchema
);
