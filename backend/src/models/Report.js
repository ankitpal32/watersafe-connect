import mongoose from 'mongoose';

export const REPORT_VERIFICATION_STATES = [
  'pending',
  'submitted',
  'pending_document_review',
  'source_identity_review',
  'laboratory_identity_review',
  'report_authenticity_review',
  'scope_review',
  'data_transcription_review',
  'verified',
  'verified_document',
  'rejected',
  'superseded',
];

const reportSchema = new mongoose.Schema(
  {
    reportId: { type: String, required: true, unique: true, trim: true },
    reportNumber: { type: String, trim: true, default: '' },
    reportType: {
      type: String,
      enum: ['laboratory_report', 'official_record', 'supporting_document'],
      default: 'laboratory_report',
    },
    originalFilename: { type: String, required: true, trim: true },
    storedFilename: { type: String, required: true, trim: true, select: false },
    storagePath: { type: String, required: true, select: false },
    mimeType: { type: String, required: true },
    fileSize: { type: Number, required: true },
    fileHash: { type: String, required: true },
    associatedSourceId: { type: String, trim: true, default: '' },
    associatedSampleId: { type: String, trim: true, default: '' },
    associatedTestId: { type: String, trim: true, default: '' },
    laboratoryId: { type: String, trim: true, default: '' },
    laboratoryName: { type: String, trim: true, default: '' },
    laboratoryCertificateRef: { type: String, trim: true, default: '' },
    collectionDate: { type: Date, default: null },
    laboratoryReceiptDate: { type: Date, default: null },
    analysisDate: { type: Date, default: null },
    reportIssueDate: { type: Date, default: null },
    revisionNumber: { type: Number, default: 1, min: 1 },
    versionType: {
      type: String,
      enum: ['original', 'revised', 'corrected', 'superseded'],
      default: 'original',
    },
    supersedesReportId: { type: String, trim: true, default: null },
    supersededByReportId: { type: String, trim: true, default: null },
    testCategory: { type: String, trim: true, default: 'chemical_and_physical' },
    remarks: { type: String, trim: true, default: '' },
    uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    verificationStatus: {
      type: String,
      enum: REPORT_VERIFICATION_STATES,
      default: 'pending',
    },
    verificationDimensions: {
      documentAvailability: { type: String, default: 'pending' },
      fileIntegrity: { type: String, default: 'verified' },
      laboratoryIdentity: { type: String, default: 'pending' },
      reportNumber: { type: String, default: 'pending' },
      sampleIdentity: { type: String, default: 'pending' },
      sourceIdentity: { type: String, default: 'pending' },
      datesConsistency: { type: String, default: 'pending' },
      unitsAndMethods: { type: String, default: 'pending' },
      accreditationScope: { type: String, default: 'unconfirmed' },
      transcriptionAccuracy: { type: String, default: 'pending' },
    },
    internalReviewNotes: { type: String, trim: true, default: '', select: false },
    redactedForPublic: { type: Boolean, default: false },
    isPublic: { type: Boolean, default: false },
  },
  { timestamps: true }
);

reportSchema.index({ associatedTestId: 1 });
reportSchema.index({ associatedSampleId: 1 });
reportSchema.index({ associatedSourceId: 1 });
reportSchema.index({ fileHash: 1 });

export const Report = mongoose.model('Report', reportSchema);
