import mongoose from 'mongoose';

export const RECOGNITION_CATEGORIES = [
  'nabl_accredited',
  'government_recognition',
  'bis_recognition',
  'other_documented',
  'no_confirmed_accreditation',
  'unknown',
];

const accreditationScopeParamSchema = new mongoose.Schema(
  {
    parameterCode: { type: String, required: true, trim: true, uppercase: true },
    method: { type: String, trim: true, default: '' },
    minRange: { type: String, trim: true, default: '' },
    maxRange: { type: String, trim: true, default: '' },
    unit: { type: String, trim: true, default: '' },
  },
  { _id: false }
);

const accreditationSchema = new mongoose.Schema(
  {
    recognitionType: {
      type: String,
      enum: RECOGNITION_CATEGORIES,
      default: 'unknown',
    },
    accreditationBody: { type: String, trim: true, default: '' },
    certificateNumber: { type: String, trim: true, default: '' },
    accreditationStandard: { type: String, trim: true, default: '' },
    issueDate: { type: Date, default: null },
    validFrom: { type: Date, default: null },
    validUntil: { type: Date, default: null },
    certificateReference: { type: String, trim: true, default: '' },
    scopeDocument: { type: String, trim: true, default: '' },
    scopeParameters: { type: [accreditationScopeParamSchema], default: [] },
    scopeVerificationDate: { type: Date, default: null },
    scopeVerificationSource: { type: String, trim: true, default: '' },
    reviewerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  },
  { _id: false }
);

const laboratorySchema = new mongoose.Schema(
  {
    laboratoryId: { type: String, required: true, unique: true, trim: true },
    name: { type: String, required: true, trim: true, maxlength: 250 },
    operator: { type: String, trim: true, default: '' },
    address: { type: String, trim: true, default: '' },
    state: { type: String, trim: true, default: 'West Bengal' },
    district: { type: String, required: true, trim: true },
    block: { type: String, trim: true, default: '' },
    location: {
      type: {
        type: String,
        enum: ['Point'],
      },
      coordinates: {
        type: [Number],
        default: undefined,
      },
    },
    contactInformation: {
      phone: { type: String, trim: true, default: '' },
      email: { type: String, trim: true, default: '' },
      website: { type: String, trim: true, default: '' },
    },
    laboratoryCategory: {
      type: String,
      enum: [
        'government_phed',
        'nabl_private',
        'academic_research',
        'community_screening',
        'other',
      ],
      default: 'other',
    },
    laboratoryType: {
      type: String,
      enum: [
        'phed_state',
        'phed_district',
        'phed_subdivision',
        'nabl_accredited',
        'research_institute',
        'other',
      ],
      required: true,
    },
    accreditationBody: { type: String, trim: true, default: '' },
    accreditationNumber: { type: String, trim: true, default: '' },
    accreditationValidity: { type: Date, default: null },
    accreditedParameters: { type: [String], default: [] },
    accreditation: { type: accreditationSchema, default: () => ({}) },
    originalReference: { type: String, trim: true, default: '' },
    jjmLabId: { type: String, trim: true, default: '' },
    jjmDistrictId: { type: String, trim: true, default: '' },
    parameterCount: { type: Number, default: 0 },
    phedManagementCategory: { type: String, trim: true, default: '' },
    locationStatus: {
      type: String,
      enum: ['LOCATION_VERIFIED', 'LOCATION_UNVERIFIED'],
      default: 'LOCATION_UNVERIFIED',
    },
    verificationStatus: {
      type: String,
      enum: ['pending', 'verified', 'rejected'],
      default: 'pending',
    },
  },
  { timestamps: true }
);

laboratorySchema.index({ district: 1 });
laboratorySchema.index({ verificationStatus: 1 });

export const Laboratory = mongoose.model('Laboratory', laboratorySchema);
