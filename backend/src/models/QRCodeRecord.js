import mongoose from 'mongoose';

export const QR_STATUSES = ['active', 'revoked', 'replaced', 'suspended'];
export const INSTALLATION_AUTH_STATUSES = [
  'not_requested',
  'pending',
  'approved',
  'rejected',
  'not_required_for_demo',
];

const qrCodeRecordSchema = new mongoose.Schema(
  {
    qrId: { type: String, required: true, unique: true, trim: true },
    sourceId: { type: String, required: true, trim: true },
    publicCode: { type: String, required: true, unique: true, trim: true },
    canonicalUrl: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: QR_STATUSES,
      default: 'active',
      required: true,
    },
    generationVersion: { type: Number, default: 1, min: 1 },
    qrFormat: { type: String, default: 'svg_and_png' },
    errorCorrectionLevel: { type: String, enum: ['L', 'M', 'Q', 'H'], default: 'H' },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    lastGeneratedAt: { type: Date, default: Date.now },
    replacementOf: { type: String, trim: true, default: null },
    replacementReason: { type: String, trim: true, default: '' },
    revocationReason: { type: String, trim: true, default: '' },
    revokedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    revokedAt: { type: Date, default: null },
    installationAuthorizationStatus: {
      type: String,
      enum: INSTALLATION_AUTH_STATUSES,
      default: 'not_requested',
    },
    installationAuthorizedBy: { type: String, trim: true, default: '' },
    installationAuthorizedAt: { type: Date, default: null },
    printBatchReference: { type: String, trim: true, default: '' },
    notes: { type: String, trim: true, default: '' },
  },
  { timestamps: true }
);

// Enforce at most one active QR code per drinking-water source
qrCodeRecordSchema.index(
  { sourceId: 1 },
  { unique: true, partialFilterExpression: { status: 'active' } }
);
qrCodeRecordSchema.index({ status: 1, createdAt: -1 });

export const QRCodeRecord = mongoose.model('QRCodeRecord', qrCodeRecordSchema);
