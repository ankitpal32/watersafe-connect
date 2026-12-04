import mongoose from 'mongoose';
import { SOURCE_TYPES } from './WaterSource.js';

const sourceRequestSchema = new mongoose.Schema(
  {
    requestId: { type: String, required: true, unique: true, trim: true },
    proposedSourceType: { type: String, enum: SOURCE_TYPES, required: true },
    administrativeLocation: {
      district: { type: String, required: true, trim: true },
      block: { type: String, trim: true, default: '' },
      gramPanchayat: { type: String, trim: true, default: '' },
      village: { type: String, trim: true, default: '' },
      locality: { type: String, trim: true, default: '' },
    },
    proposedCoordinates: {
      latitude: { type: Number, default: null },
      longitude: { type: Number, default: null },
    },
    description: { type: String, required: true, trim: true, maxlength: 1000 },
    submissionDetails: {
      reporterName: { type: String, trim: true, default: '', select: false },
      reporterContact: { type: String, trim: true, default: '', select: false },
    },
    supportingDocumentReference: { type: String, trim: true, default: '' },
    submittedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    moderationStatus: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
    },
    reviewerNotes: { type: String, trim: true, default: '', select: false },
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    reviewedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

sourceRequestSchema.index({ moderationStatus: 1, createdAt: -1 });

export const SourceRequest = mongoose.model('SourceRequest', sourceRequestSchema);
