import mongoose from 'mongoose';

const stationPointSchema = new mongoose.Schema(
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
        message: 'Station coordinates must be valid [longitude, latitude].',
      },
    },
  },
  { _id: false }
);

const groundwaterStationSchema = new mongoose.Schema(
  {
    stationId: { type: String, required: true, unique: true, trim: true },
    stationName: { type: String, required: true, trim: true },
    agency: { type: String, required: true, trim: true, default: 'CGWB' },
    district: { type: String, required: true, trim: true },
    districtCode: { type: String, trim: true, default: '' },
    block: { type: String, trim: true, default: '' },
    village: { type: String, trim: true, default: '' },
    location: { type: stationPointSchema, required: true },
    originalMetadata: { type: mongoose.Schema.Types.Mixed, default: {} },
    dataSource: { type: String, required: true, trim: true },
    dataVerificationStatus: {
      type: String,
      enum: ['official_published_dataset', 'verified', 'flagged'],
      default: 'official_published_dataset',
    },
  },
  { timestamps: true }
);

groundwaterStationSchema.index({ district: 1 });
groundwaterStationSchema.index({ agency: 1 });
groundwaterStationSchema.index({ location: '2dsphere' });

export const GroundwaterStation = mongoose.model(
  'GroundwaterStation',
  groundwaterStationSchema
);
