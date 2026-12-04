import mongoose from 'mongoose';

export const TRACEABILITY_EVENT_TYPES = [
  'Sample registered',
  'Sample collection recorded',
  'Sample submitted to laboratory',
  'Laboratory receipt recorded',
  'Sample accepted or rejected by laboratory',
  'Analysis initiated',
  'Analysis completed',
  'Report issued',
  'Report received by WaterSafe',
  'Report submitted for verification',
  'Report approved for publication',
  'Correction recorded',
];

const sampleTraceabilityEventSchema = new mongoose.Schema(
  {
    eventId: { type: String, required: true, unique: true, trim: true },
    sampleId: { type: String, required: true, trim: true },
    eventType: {
      type: String,
      enum: TRACEABILITY_EVENT_TYPES,
      required: true,
    },
    eventTimestamp: { type: Date, default: Date.now, immutable: true },
    actorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    organisation: { type: String, trim: true, default: '' },
    referenceNumber: { type: String, trim: true, default: '' },
    notes: { type: String, trim: true, default: '', maxlength: 1000 },
    supportingDocumentReference: { type: String, trim: true, default: '' },
  },
  { versionKey: false }
);

sampleTraceabilityEventSchema.index({ sampleId: 1, eventTimestamp: 1 });

export const SampleTraceabilityEvent = mongoose.model(
  'SampleTraceabilityEvent',
  sampleTraceabilityEventSchema
);
