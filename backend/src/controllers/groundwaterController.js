import { GroundwaterObservation } from '../models/GroundwaterObservation.js';
import { GroundwaterStation } from '../models/GroundwaterStation.js';
import { AppError, asyncHandler, escapeRegex } from '../utils/errors.js';
import { parsePagination } from '../utils/pagination.js';

export const listGroundwaterStations = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query, 5000, 500);
  const filter = {};

  if (req.query.district) {
    filter.district = new RegExp(`^${escapeRegex(req.query.district)}$`, 'i');
  }
  if (req.query.block) {
    filter.block = new RegExp(escapeRegex(req.query.block), 'i');
  }
  if (req.query.stationId) {
    filter.stationId = String(req.query.stationId);
  }
  if (req.query.q) {
    const rx = new RegExp(escapeRegex(req.query.q), 'i');
    filter.$or = [{ stationId: rx }, { stationName: rx }, { village: rx }];
  }

  const [stations, total] = await Promise.all([
    GroundwaterStation.find(filter)
      .sort({ district: 1, stationName: 1 })
      .skip(skip)
      .limit(limit)
      .select('-__v'),
    GroundwaterStation.countDocuments(filter),
  ]);

  res.json({
    data: stations,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  });
});

export const getGroundwaterStationById = asyncHandler(async (req, res) => {
  const station = await GroundwaterStation.findOne({
    stationId: req.params.stationId,
  }).select('-__v');
  if (!station) {
    throw new AppError(404, 'Groundwater station not found.', 'STATION_NOT_FOUND');
  }
  res.json({ data: station });
});

export const getStationObservations = asyncHandler(async (req, res) => {
  const station = await GroundwaterStation.findOne({
    stationId: req.params.stationId,
  });
  if (!station) {
    throw new AppError(404, 'Groundwater station not found.', 'STATION_NOT_FOUND');
  }

  const { page, limit, skip } = parsePagination(req.query, 100, 25);
  const filter = { stationId: station.stationId };

  if (req.query.year) {
    const year = Number.parseInt(req.query.year, 10);
    if (Number.isFinite(year)) {
      filter.observationDate = {
        $gte: new Date(Date.UTC(year, 0, 1)),
        $lt: new Date(Date.UTC(year + 1, 0, 1)),
      };
    }
  }
  if (req.query.parameter) {
    filter.measurements = {
      $elemMatch: {
        parameter: String(req.query.parameter),
        parseStatus: 'valid_numeric',
      },
    };
  }

  const [observations, total] = await Promise.all([
    GroundwaterObservation.find(filter)
      .sort({ observationDate: -1 })
      .skip(skip)
      .limit(limit)
      .select('-__v'),
    GroundwaterObservation.countDocuments(filter),
  ]);

  res.json({
    data: observations,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  });
});

export const getGroundwaterSummary = asyncHandler(async (req, res) => {
  const match = {};
  if (req.query.district) {
    match.district = new RegExp(`^${escapeRegex(req.query.district)}$`, 'i');
  }

  const summary = await GroundwaterStation.aggregate([
    { $match: match },
    {
      $group: {
        _id: '$district',
        distinctStations: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
    {
      $project: {
        _id: 0,
        district: '$_id',
        distinctStations: 1,
      },
    },
  ]);

  const totalObservations = await GroundwaterObservation.countDocuments();
  res.json({
    data: summary,
    totalObservations,
    sourceAttribution: 'Source: Central Ground Water Board, National Water Data Portal.',
  });
});
