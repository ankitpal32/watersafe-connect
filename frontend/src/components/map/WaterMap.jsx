import { useEffect, useMemo, useRef, useState } from 'react';
import { GeoJSON, MapContainer, TileLayer, useMap } from 'react-leaflet';
import { MAP_CONFIG } from '../../config/mapConfig';
import { useLanguage } from '../../hooks/useLanguage';
import { isValidGeoJsonFeatureCollection } from '../../utils/map/geoJsonValidation';
import { LaboratoryMarker } from './LaboratoryMarker';
import { MapControls } from './MapControls';
import { MapErrorState } from './MapErrorState';
import { MonitoringStationMarker } from './MonitoringStationMarker';
import { SourceMarker } from './SourceMarker';

function MapResizeHandler() {
  const map = useMap();

  useEffect(() => {
    const container = map.getContainer();
    if (!container || typeof ResizeObserver === 'undefined') return;

    const observer = new ResizeObserver(() => {
      map.invalidateSize({ animate: false });
    });
    observer.observe(container);

    return () => observer.disconnect();
  }, [map]);

  return null;
}

export function WaterMap({
  publicSources = [],
  monitoringStations = [],
  laboratories = [],
  boundaries = null,
  selectedDistrict = '',
  layers,
  onSelectFeature,
  onResetSelection,
  heightClass = 'h-[420px] sm:h-[480px] lg:h-[560px]',
  interactive = true,
}) {
  const { t } = useLanguage();
  const [tileError, setTileError] = useState(false);
  const [tileRetryKey, setTileRetryKey] = useState(0);
  const errorCountRef = useRef(0);

  const MAX_SIMULTANEOUS_STATION_MARKERS = 600;
  const visibleStations = useMemo(() => {
    if (selectedDistrict || monitoringStations.length <= MAX_SIMULTANEOUS_STATION_MARKERS) {
      return monitoringStations;
    }
    return monitoringStations.slice(0, MAX_SIMULTANEOUS_STATION_MARKERS);
  }, [monitoringStations, selectedDistrict]);
  const stationsCapped = visibleStations.length < monitoringStations.length;
  const validBoundaries = useMemo(() => {
    return isValidGeoJsonFeatureCollection(boundaries) ? boundaries : null;
  }, [boundaries]);

  const handleRetryTiles = () => {
    errorCountRef.current = 0;
    setTileError(false);
    setTileRetryKey((prev) => prev + 1);
  };

  const hasAnyVisibleFeatures =
    (layers?.publicSources?.visible && publicSources.length > 0) ||
    (layers?.monitoringStations?.visible && monitoringStations.length > 0) ||
    (layers?.laboratories?.visible && laboratories.length > 0) ||
    (layers?.boundaries?.visible && Boolean(validBoundaries));

  return (
    <div className="space-y-2.5">
      {tileError && <MapErrorState onRetry={handleRetryTiles} />}

      <div
        role="region"
        aria-label={t.map.mapRegionLabel}
        className={`relative w-full overflow-hidden rounded-[12px] border border-[#F7E5D2] bg-white shadow-xs ${heightClass}`}
      >
        {/* Pilot Focus Label */}
        <div
          className="pointer-events-none absolute left-3 top-3 z-[400] rounded-[8px] border border-[#F7E5D2] bg-white/95 px-2.5 py-1 text-[11px] font-bold text-[#702900] shadow-xs"
        >
          {t.map.pilotFocusLabel}
        </div>

        <MapContainer
          center={MAP_CONFIG.defaultCenter}
          zoom={MAP_CONFIG.defaultZoom}
          minZoom={MAP_CONFIG.minZoom}
          maxZoom={MAP_CONFIG.maxZoom}
          zoomControl={false}
          scrollWheelZoom={interactive}
          dragging={interactive}
          className="h-full w-full"
        >
          <MapResizeHandler />

          <TileLayer
            key={tileRetryKey}
            url={MAP_CONFIG.tileUrl}
            attribution={MAP_CONFIG.tileAttribution}
            eventHandlers={{
              tileerror: () => {
                errorCountRef.current += 1;
                if (errorCountRef.current >= 2) {
                  setTileError(true);
                }
              },
              tileload: () => {
                if (tileError) {
                  setTileError(false);
                }
              },
            }}
          />

          {interactive && <MapControls onReset={onResetSelection} />}

          {layers?.boundaries?.visible && validBoundaries && (
            <GeoJSON
              key={`boundaries-${selectedDistrict || 'all'}`}
              data={validBoundaries}
              style={(feature) => {
                const isSelected =
                  selectedDistrict &&
                  String(feature?.properties?.district || '').toLowerCase() ===
                    selectedDistrict.toLowerCase();
                return {
                  color: isSelected ? '#D95A00' : '#702900',
                  weight: isSelected ? 2.5 : 1.2,
                  dashArray: isSelected ? undefined : '4 4',
                  fillColor: isSelected ? '#F5A000' : '#F7E5D2',
                  fillOpacity: isSelected ? 0.18 : 0.08,
                };
              }}
            />
          )}

          {layers?.publicSources?.visible &&
            publicSources.map((src) => (
              <SourceMarker
                key={src.sourceId}
                source={src}
                onSelect={onSelectFeature}
              />
            ))}

          {layers?.monitoringStations?.visible &&
            visibleStations.map((station) => (
              <MonitoringStationMarker
                key={station.stationId}
                station={station}
                onSelect={onSelectFeature}
              />
            ))}

          {layers?.laboratories?.visible &&
            laboratories.map((lab) => (
              <LaboratoryMarker
                key={lab.laboratoryId}
                laboratory={lab}
                onSelect={onSelectFeature}
              />
            ))}
        </MapContainer>

        {stationsCapped && (
          <div className="pointer-events-none absolute bottom-8 left-3 right-3 z-[400] flex justify-center sm:right-auto">
            <div className="rounded-[8px] border border-[#F5A000] bg-white/95 px-3 py-1.5 text-[11px] font-semibold text-[#702900] shadow-xs">
              Showing {visibleStations.length} of {monitoringStations.length} stations — filter by district to view all stations in a district.
            </div>
          </div>
        )}

        {!hasAnyVisibleFeatures && (
          <div className="pointer-events-none absolute bottom-8 left-3 right-3 z-[400] flex justify-center sm:right-auto">
            <div className="rounded-[8px] border border-[#F7E5D2] bg-white/95 px-3 py-1.5 text-xs font-medium text-[#702900] shadow-xs">
              {t.map.noConnectedRecordsBanner}
            </div>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#702900]/80">
        <span>{t.map.osmUptimeNote}</span>
        <a
          href={MAP_CONFIG.reportMapIssueUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="font-bold text-[#702900] underline decoration-[#F5A000] hover:text-[#D95A00]"
        >
          {t.map.reportMapIssue} ↗
        </a>
      </div>
    </div>
  );
}
