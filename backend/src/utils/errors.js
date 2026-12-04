export class AppError extends Error {
  constructor(statusCode, message, code = 'APP_ERROR', details = null) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }
}

export function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

/**
 * Enforce WaterSource locationVisibility rules on public API responses.
 */
export function sanitizeSourceForPublic(doc) {
  const obj = typeof doc.toObject === 'function' ? doc.toObject() : { ...doc };
  delete obj.__v;
  delete obj.registeredBy;
  delete obj.verifiedBy;

  if (obj.locationVisibility === 'hidden') {
    obj.location = null;
  } else if (
    obj.locationVisibility === 'approximate' &&
    obj.location?.coordinates?.length === 2
  ) {
    obj.location = {
      type: 'Point',
      coordinates: [
        Number(obj.location.coordinates[0].toFixed(2)),
        Number(obj.location.coordinates[1].toFixed(2)),
      ],
    };
  }
  return obj;
}

export function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
