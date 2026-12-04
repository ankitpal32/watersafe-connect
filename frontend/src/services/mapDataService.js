import { isValidCoordinate } from '../utils/map/coordinateValidation';
import { isValidGeoJsonFeatureCollection } from '../utils/map/geoJsonValidation';
import { getApiBaseUrl } from './apiClient';

export async function loadCgwbMapData(signal) {
  const apiBase = getApiBaseUrl();

  const [boundariesRes, summariesRes, apiStationsRes, apiSourcesRes, apiLabsRes] =
    await Promise.allSettled([
      fetch('/data/west-bengal-districts.geojson', { signal }),
      fetch('/data/cgwb-district-summary.json', { signal }),
      fetch(`${apiBase}/groundwater/stations?limit=5000`, { signal }),
      fetch(`${apiBase}/sources?limit=200`, { signal }),
      fetch(`${apiBase}/laboratories?limit=500`, { signal }),
    ]);

  let boundaries = null;
  if (boundariesRes.status === 'fulfilled' && boundariesRes.value.ok) {
    const fc = await boundariesRes.value.json();
    if (isValidGeoJsonFeatureCollection(fc)) boundaries = fc;
  }

  let districtSummaries = [];
  if (summariesRes.status === 'fulfilled' && summariesRes.value.ok) {
    const json = await summariesRes.value.json();
    if (Array.isArray(json)) districtSummaries = json;
  }

  let stations = [];
  let dataOriginMode = 'api';

  if (apiStationsRes.status === 'fulfilled' && apiStationsRes.value.ok) {
    const json = await apiStationsRes.value.json();
    stations = (json.data || [])
      .map((st) => {
        const coords = st.location?.coordinates;
        const lng = Array.isArray(coords) ? coords[0] : null;
        const lat = Array.isArray(coords) ? coords[1] : null;
        if (!st.stationId || !isValidCoordinate(lat, lng)) return null;
        return {
          ...st,
          latitude: lat,
          longitude: lng,
          observationCount: st.originalMetadata?.observationCount || 0,
          latestObservationDate: st.originalMetadata?.latestObservationDate || null,
          earliestObservationDate: st.originalMetadata?.earliestObservationDate || null,
        };
      })
      .filter(Boolean);
  } else {
    dataOriginMode = 'static_fallback';
    const staticRes = await fetch('/data/cgwb-monitoring-stations.geojson', { signal });
    if (staticRes.ok) {
      const stationsFc = await staticRes.json();
      stations = (stationsFc?.features || [])
        .map((feat) => {
          const p = feat.properties || {};
          const coords = feat.geometry?.coordinates;
          const lng = Array.isArray(coords) ? coords[0] : p.longitude;
          const lat = Array.isArray(coords) ? coords[1] : p.latitude;
          if (!p.stationId || !isValidCoordinate(lat, lng)) return null;
          return { ...p, latitude: lat, longitude: lng };
        })
        .filter(Boolean);
    }
  }

  let apiPublicSources = [];
  if (apiSourcesRes.status === 'fulfilled' && apiSourcesRes.value.ok) {
    const json = await apiSourcesRes.value.json();
    apiPublicSources = (json.data || [])
      .map((src) => {
        const coords = src.location?.coordinates;
        const lng = Array.isArray(coords) ? coords[0] : null;
        const lat = Array.isArray(coords) ? coords[1] : null;
        if (!src.sourceId || !isValidCoordinate(lat, lng)) return null;
        return {
          ...src,
          latitude: lat,
          longitude: lng,
          verificationStatus: src.identityVerificationStatus,
          originalDataSource: src.sourceReference || 'WaterSafe Connect Verified Registry',
        };
      })
      .filter(Boolean);
  }

  let apiLaboratories = [];
  if (apiLabsRes.status === 'fulfilled' && apiLabsRes.value.ok) {
    const json = await apiLabsRes.value.json();
    apiLaboratories = (json.data || [])
      .map((lab) => {
        const coords = lab.location?.coordinates;
        const lng = Array.isArray(coords) ? coords[0] : null;
        const lat = Array.isArray(coords) ? coords[1] : null;
        if (!lab.laboratoryId || !isValidCoordinate(lat, lng)) return null;
        return {
          ...lab,
          latitude: lat,
          longitude: lng,
        };
      })
      .filter(Boolean);
  }

  return {
    stations,
    apiPublicSources,
    apiLaboratories,
    boundaries,
    districtSummaries,
    dataOriginMode,
  };
}
