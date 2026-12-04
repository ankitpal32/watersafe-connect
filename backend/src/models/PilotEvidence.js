import mongoose from 'mongoose';

const pilotEvidenceSchema = new mongoose.Schema(
  {
    evidenceId: { type: String, required: true, unique: true, trim: true },
    studyId: { type: String, required: true, trim: true },
    evidenceType: {
      type: String,
      enum: [
        'application_screenshot',
        'published_government_dataset',
        'laboratory_report_reference',
        'usability_test_record',
        'approved_location_reference',
        'demonstration_recording',
        'development_test_report',
      ],
      required: true,
    },
    description: { type: String, required: true, trim: true },
    documentReference: { type: String, trim: true, default: '' },
    evidenceDate: { type: Date, default: Date.now },
    verificationStatus: {
      type: String,
      enum: ['pending', 'verified'],
      default: 'pending',
    },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  },
  { timestamps: true }
);

export const PilotEvidence = mongoose.model('PilotEvidence', pilotEvidenceSchema);
