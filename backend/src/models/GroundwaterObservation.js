import mongoose from 'mongoose';

const measurementSchema = new mongoose.Schema(
  {
    parameter: { type: String, required: true, trim: true },
    originalValue: { type: String, default: '' },
    originalUnit: { type: String, required: true, trim: true },
    numericValue: { type: Number, default: null },
    numericUnit: { type: String, default: '' },
    qualifier: { type: String, default: '' },
    parseStatus: {
      type: String,
      enum: ['valid_numeric', 'qualifier_only', 'missing', 'invalid'],
      required: true,
    },
  },
  { _id: false }
);

const groundwaterObservationSchema = new mongoose.Schema(
  {
    recordId: { type: String, required: true, trim: true },
    stationId: { type: String, required: true, trim: true },
    observationDate: { type: Date, default: null },
    originalDate: { type: String, default: '' },
    sourceDataset: { type: String, required: true, trim: true },
    sourceResourceUrl: { type: String, default: '' },
    sourceRowHash: { type: String, required: true, trim: true },
    originalParameters: { type: mongoose.Schema.Types.Mixed, default: {} },
    measurements: { type: [measurementSchema], default: [] },
    importBatchId: { type: String, required: true, trim: true },
    importedAt: { type: Date, default: Date.now },
    processingVersion: { type: String, default: '1.0.0' },
  },
  { timestamps: true }
);

// Idempotency: prevent duplicate imports of the exact same source row
groundwaterObservationSchema.index(
  { sourceDataset: 1, sourceRowHash: 1 },
  { unique: true }
);
groundwaterObservationSchema.index({ stationId: 1, observationDate: -1 });
groundwaterObservationSchema.index({ importBatchId: 1 });

export const GroundwaterObservation = mongoose.model(
  'GroundwaterObservation',
  groundwaterObservationSchema
);
