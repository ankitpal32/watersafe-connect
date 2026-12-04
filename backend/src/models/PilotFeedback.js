import mongoose from 'mongoose';

const pilotFeedbackSchema = new mongoose.Schema(
  {
    sessionId: { type: String, required: true, unique: true, trim: true },
    overallUsabilityRating: { type: Number, required: true, min: 1, max: 5 },
    informationClarityRating: { type: Number, required: true, min: 1, max: 5 },
    languageClarityRating: { type: Number, required: true, min: 1, max: 5 },
    navigationFeedback: { type: String, trim: true, default: '', maxlength: 1000 },
    improvementSuggestions: { type: String, trim: true, default: '', maxlength: 1000 },
  },
  { timestamps: true }
);

export const PilotFeedback = mongoose.model('PilotFeedback', pilotFeedbackSchema);
