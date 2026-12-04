import { isValidCoordinate } from './coordinateValidation.js';

function hasValidGeoJsonRing(ring) {
  if (!Array.isArray(ring) || ring.length < 4) return false;
  // GeoJSON uses [longitude, latitude] ordering
  return ring.every(
    (coord) =>
      Array.isArray(coord) &&
      coord.length >= 2 &&
      isValidCoordinate(coord[1], coord[0])
  );
}

export function isValidGeoJsonFeatureCollection(data) {
  if (!data || typeof data !== 'object') return false;
  if (data.type !== 'FeatureCollection' || !Array.isArray(data.features)) {
    return false;
  }

  return data.features.every((feature) => {
    if (!feature || feature.type !== 'Feature' || !feature.geometry) {
      return false;
    }
    const { type, coordinates } = feature.geometry;
    if (type === 'Polygon' && Array.isArray(coordinates)) {
      return coordinates.every(hasValidGeoJsonRing);
    }
    if (type === 'MultiPolygon' && Array.isArray(coordinates)) {
      return coordinates.every(
        (polygon) => Array.isArray(polygon) && polygon.every(hasValidGeoJsonRing)
      );
    }
    return false;
  });
}
