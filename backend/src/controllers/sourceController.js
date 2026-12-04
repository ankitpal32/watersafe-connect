import { WaterSource } from '../models/WaterSource.js';
import { TestRecord } from '../models/TestRecord.js';
import {
  AppError,
  asyncHandler,
  escapeRegex,
  sanitizeSourceForPublic,
} from '../utils/errors.js';
import { parsePagination } from '../utils/pagination.js';

export const listPublicSources = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query, 1000, 50);
  const filter = { identityVerificationStatus: 'verified' };

  if (req.query.district) {
    filter.district = new RegExp(`^${escapeRegex(req.query.district)}$`, 'i');
  }
  if (req.query.block) {
    filter.block = new RegExp(escapeRegex(req.query.block), 'i');
  }
  if (req.query.village) {
    filter.village = new RegExp(escapeRegex(req.query.village), 'i');
  }
  if (req.query.sourceType) {
    filter.sourceType = String(req.query.sourceType);
  }
  if (req.query.q) {
    const rx = new RegExp(escapeRegex(req.query.q), 'i');
    filter.$or = [
      { sourceId: rx },
      { sourceName: rx },
      { village: rx },
      { locality: rx },
    ];
  }

  const [items, total] = await Promise.all([
    WaterSource.find(filter)
      .sort({ updatedAt: -1 })
      .skip(skip)
      .limit(limit),
    WaterSource.countDocuments(filter),
  ]);

  res.json({
    data: items.map(sanitizeSourceForPublic),
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  });
});

export const getPublicSourceById = asyncHandler(async (req, res) => {
  const source = await WaterSource.findOne({
    sourceId: req.params.sourceId,
    identityVerificationStatus: 'verified',
  });
  if (!source) {
    throw new AppError(404, 'Verified water source not found.', 'SOURCE_NOT_FOUND');
  }
  res.json({ data: sanitizeSourceForPublic(source) });
});

export const getNearbyPublicSources = asyncHandler(async (req, res) => {
  const lat = Number(req.query.lat);
  const lng = Number(req.query.lng);
  const radiusMeters = Math.min(Number(req.query.radius || 5000), 25000);

  if (!Number.isFinite(lat) || !Number.isFinite(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
    throw new AppError(400, 'Valid lat and lng query parameters are required.', 'INVALID_COORDINATES');
  }

  const items = await WaterSource.find({
    identityVerificationStatus: 'verified',
    locationVisibility: { $in: ['exact', 'approximate'] },
    location: {
      $nearSphere: {
        $geometry: { type: 'Point', coordinates: [lng, lat] },
        $maxDistance: radiusMeters,
      },
    },
  }).limit(50);

  res.json({ data: items.map(sanitizeSourceForPublic) });
});

export const getSourceTests = asyncHandler(async (req, res) => {
  const source = await WaterSource.findOne({
    sourceId: req.params.sourceId,
    identityVerificationStatus: 'verified',
  });
  if (!source) {
    throw new AppError(404, 'Verified water source not found.', 'SOURCE_NOT_FOUND');
  }

  const { page, limit, skip } = parsePagination(req.query, 50, 20);
  const filter = { sourceId: source.sourceId, verificationStatus: 'verified' };

  const [tests, total] = await Promise.all([
    TestRecord.find(filter)
      .sort({ collectionDate: -1 })
      .skip(skip)
      .limit(limit)
      .select('-submittedBy -verifiedBy -__v'),
    TestRecord.countDocuments(filter),
  ]);

  res.json({
    data: tests,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  });
});
