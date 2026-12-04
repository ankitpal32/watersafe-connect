import mongoose from 'mongoose';

const pilotTaskSchema = new mongoose.Schema(
  {
    taskId: { type: String, required: true, unique: true, trim: true },
    studyId: { type: String, required: true, trim: true },
    taskNumber: { type: Number, required: true, min: 1 },
    taskDescription: { type: String, required: true, trim: true },
    successCriteria: { type: String, required: true, trim: true },
    allowedAssistance: { type: String, trim: true, default: 'minimal_prompt_only' },
    taskCategory: {
      type: String,
      enum: [
        'source_discovery',
        'testing_history',
        'result_interpretation',
        'data_reliability',
        'official_testing_pathway',
      ],
      required: true,
    },
  },
  { timestamps: true }
);

export const PilotTask = mongoose.model('PilotTask', pilotTaskSchema);
