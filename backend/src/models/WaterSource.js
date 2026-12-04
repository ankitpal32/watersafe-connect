import mongoose from 'mongoose';

export const SOURCE_TYPES = [
  'public_handpump',
  'public_tube_well',
  'public_tap',
  'piped_water_point',
  'community_water_point',
  'other_documented_source',
];

export const LOCATION_VISIBILITY = ['exact', 'approximate', 'hidden'];
export const IDENTITY_VERIFICATION_STATUSES = ['pending', 'verified', 'rejected'];
export const OPERATIONAL_STATUSES = [
  'unknown',
  'reported_functional',
  'reported_nonfunctional',
  'officially_confirmed_functional',
  'officially_confirmed_nonfunctional',
];

const geoPointSchema = new mongoose.Schema(
  {
    type: { type: String, enum: ['Point'], required: true },
    coordinates: {
      type: [Number],
      required: true,
      validate: {
        validator(coords) {
          if (!Array.isArray(coords) || coords.length !== 2) return false;
          const [lng, lat] = coords;
          return (
            Number.isFinite(lng) &&
            Number.isFinite(lat) &&
            lng >= -180 &&
            lng <= 180 &&
            lat >= -90 &&
            lat <= 90 &&
            !(lng === 0 && lat === 0)
          );
        },
        message: 'Location coordinates must be valid [longitude, latitude].',
      },
    },
  },
  { _id: false }
);

const waterSourceSchema = new mongoose.Schema(
  {
    sourceId: { type: String, required: true, unique: true, trim: true },
    sourceName: { type: String, required: true, trim: true, maxlength: 200 },
    sourceType: { type: String, enum: SOURCE_TYPES, required: true },
    description: { type: String, trim: true, default: '', maxlength: 1000 },
    agency: { type: String, trim: true, default: '' },
    administrativeArea: { type: String, trim: true, default: 'West Bengal' },
    district: { type: String, required: true, trim: true },
    districtCode: { type: String, trim: true, default: '' },
    block: { type: String, trim: true, default: '' },
    gramPanchayat: { type: String, trim: true, default: '' },
    village: { type: String, trim: true, default: '' },
    locality: { type: String, trim: true, default: '' },
    location: { type: geoPointSchema, default: undefined },
    locationVisibility: {
      type: String,
      enum: LOCATION_VISIBILITY,
      default: 'approximate',
    },
    identityVerificationStatus: {
      type: String,
      enum: IDENTITY_VERIFICATION_STATUSES,
      default: 'pending',
    },
    operationalStatus: {
      type: String,
      enum: OPERATIONAL_STATUSES,
      default: 'unknown',
    },
    recordOrigin: { type: String, trim: true, default: 'admin_registered' },
    sourceReference: { type: String, trim: true, default: '' },
    registeredBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    verifiedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    verifiedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

// Compound & spatial indexes for public discovery
waterSourceSchema.index({ district: 1, block: 1 });
waterSourceSchema.index({ district: 1, identityVerificationStatus: 1 });
waterSourceSchema.index({ location: '2dsphere' }, { sparse: true });

export const WaterSource = mongoose.model('WaterSource', waterSourceSchema);
