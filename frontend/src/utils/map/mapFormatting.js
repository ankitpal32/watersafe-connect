export function formatCoordinates(latitude, longitude) {
  if (typeof latitude !== 'number' || typeof longitude !== 'number') {
    return '—';
  }
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
    return '—';
  }
  return `${latitude.toFixed(5)}° N, ${longitude.toFixed(5)}° E`;
}

export function formatRecordDate(dateString) {
  if (!dateString) return null;
  const parsed = new Date(dateString);
  if (Number.isNaN(parsed.getTime())) return null;
  return parsed.toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}
