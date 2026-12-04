import mongoose from 'mongoose';

const pilotResponseSchema = new mongoose.Schema(
  {
    responseId: { type: String, required: true, unique: true, trim: true },
    sessionId: { type: String, required: true, trim: true },
    taskId: { type: String, required: true, trim: true },
    completionStatus: {
      type: String,
      enum: ['completed_unassisted', 'completed_with_assistance', 'not_completed'],
      required: true,
    },
    timeSeconds: { type: Number, min: 0, default: null },
    errorCount: { type: Number, min: 0, default: 0 },
    assistanceLevel: {
      type: String,
      enum: ['none', 'minor_hint', 'guided'],
      default: 'none',
    },
    comprehensionScore: { type: Number, min: 0, max: 100, default: null },
    observerNotes: { type: String, trim: true, default: '', maxlength: 500 },
  },
  { timestamps: true }
);

pilotResponseSchema.index({ sessionId: 1, taskId: 1 }, { unique: true });

export const PilotResponse = mongoose.model('PilotResponse', pilotResponseSchema);
