export function isValidCoordinate(latitude, longitude) {
  if (typeof latitude !== 'number' || typeof longitude !== 'number') {
    return false;
  }
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
    return false;
  }
  if (latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) {
    return false;
  }
  // Reject null-island fallback coordinates
  if (latitude === 0 && longitude === 0) {
    return false;
  }
  return true;
}

export function validatePublicSource(record) {
  if (!record || typeof record !== 'object') return false;
  return Boolean(
    record.sourceId &&
      record.sourceType &&
      record.district &&
      record.originalDataSource &&
      isValidCoordinate(record.latitude, record.longitude)
  );
}

export function validateMonitoringStation(record) {
  if (!record || typeof record !== 'object') return false;
  return Boolean(
    record.stationId &&
      record.agency &&
      record.originalDataSource &&
      isValidCoordinate(record.latitude, record.longitude)
  );
}

export function validateLaboratory(record) {
  if (!record || typeof record !== 'object') return false;
  return Boolean(
    record.laboratoryId &&
      record.name &&
      record.address &&
      record.originalDataSource &&
      isValidCoordinate(record.latitude, record.longitude)
  );
}
