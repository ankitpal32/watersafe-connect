import mongoose from 'mongoose';

const dataSourceSchema = new mongoose.Schema(
  {
    sourceId: { type: String, required: true, unique: true, trim: true },
    category: {
      type: String,
      enum: ['public_sources', 'cgwb_groundwater', 'laboratories', 'other'],
      default: 'other',
    },
    agency: { type: String, required: true, trim: true },
    datasetName: { type: String, required: true, trim: true },
    datasetYear: { type: String, trim: true, default: '' },
    catalogueUrl: { type: String, trim: true, default: '' },
    resourceUrl: { type: String, trim: true, default: '' },
    publisher: { type: String, required: true, trim: true },
    hostingOrganisation: { type: String, trim: true, default: '' },
    declaredCoverage: { type: String, trim: true, default: '' },
    actualObservationDateRange: { type: String, trim: true, default: '' },
    catalogueUpdateDate: { type: String, trim: true, default: '' },
    resourceUpdateDate: { type: String, trim: true, default: '' },
    downloadedAt: { type: Date, default: null },
    lastImportAt: { type: Date, default: null },
    fileHash: { type: String, trim: true, default: '' },
    licenceLabel: { type: String, trim: true, default: '' },
    attribution: { type: String, trim: true, default: '' },
    processingVersion: { type: String, trim: true, default: '1.0.0' },
    recordCount: { type: Number, default: 0 },
    rejectedCount: { type: Number, default: 0 },
    missingCoordinatesCount: { type: Number, default: 0 },
    failedImports: { type: Number, default: 0 },
    validationStatus: {
      type: String,
      enum: ['validated', 'partial_warnings', 'failed', 'not_connected'],
      default: 'validated',
    },
    verificationStatus: {
      type: String,
      enum: ['official_published_dataset', 'verified', 'pending'],
      default: 'official_published_dataset',
    },
  },
  { timestamps: true }
);

export const DataSource = mongoose.model('DataSource', dataSourceSchema);
