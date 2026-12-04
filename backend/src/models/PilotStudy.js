import mongoose from 'mongoose';

const pilotStudySchema = new mongoose.Schema(
  {
    studyId: { type: String, required: true, unique: true, trim: true },
    title: { type: String, required: true, trim: true },
    geographicalScope: { type: String, required: true, trim: true },
    researchQuestion: { type: String, required: true, trim: true },
    protocolVersion: { type: String, default: '1.0.0' },
    plannedStartDate: { type: Date, default: null },
    plannedEndDate: { type: Date, default: null },
    actualStartDate: { type: Date, default: null },
    actualEndDate: { type: Date, default: null },
    studyStatus: {
      type: String,
      enum: ['planned', 'ready_for_supervised_pilot', 'in_progress', 'completed', 'paused'],
      default: 'planned',
    },
    participantTarget: { type: Number, default: 12, min: 1 },
    sourceRecordTarget: { type: Number, default: 15, min: 0 },
    approvalsStatus: { type: String, trim: true, default: 'pending_institutional_approval' },
  },
  { timestamps: true }
);

export const PilotStudy = mongoose.model('PilotStudy', pilotStudySchema);
