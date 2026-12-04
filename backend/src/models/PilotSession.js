import mongoose from 'mongoose';

const pilotSessionSchema = new mongoose.Schema(
  {
    sessionId: { type: String, required: true, unique: true, trim: true },
    studyId: { type: String, required: true, trim: true },
    participantCode: { type: String, required: true, trim: true },
    testingMode: {
      type: String,
      enum: ['in_person_supervised', 'remote_supervised', 'classroom_demo'],
      default: 'in_person_supervised',
    },
    language: { type: String, enum: ['en', 'bn'], required: true },
    sessionDate: { type: Date, default: Date.now },
    sessionStatus: {
      type: String,
      enum: ['scheduled', 'in_progress', 'completed', 'withdrawn'],
      default: 'scheduled',
    },
    observerCode: { type: String, trim: true, default: '' },
    protocolVersion: { type: String, default: '1.0.0' },
  },
  { timestamps: true }
);

pilotSessionSchema.index({ studyId: 1, language: 1, sessionStatus: 1 });

export const PilotSession = mongoose.model('PilotSession', pilotSessionSchema);
