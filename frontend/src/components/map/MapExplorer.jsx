import { ChevronDown, ChevronUp, Filter, WifiOff } from 'lucide-react';
import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { laboratories } from '../../data/map/laboratories';
import { publicSources } from '../../data/map/publicSources';
import { useLanguage } from '../../hooks/useLanguage';
import { useOnlineStatus } from '../../hooks/useOnlineStatus';
import { loadCgwbMapData } from '../../services/mapDataService';
import { listOfflinePublicSources } from '../../utils/offline/offlineSourceStore';
import {
  validateLaboratory,
  validatePublicSource,
} from '../../utils/map/coordinateValidation';
import { Disclaimer } from '../common/Disclaimer';
import { MapInfoPanel } from './MapInfoPanel';
import { MapLayerSwitcher } from './MapLayerSwitcher';
import { MapLegend } from './MapLegend';
import { MapLoadingState } from './MapLoadingState';
import { MapSearchPanel } from './MapSearchPanel';

const LazyWaterMap = lazy(() =>
  import('./WaterMap').then((mod) => ({ default: mod.WaterMap }))
);

const DEFAULT_FILTERS = {
  keyword: '',
  district: '',
  block: '',
  parameter: '',
  year: '',
};

export function MapExplorer({ initialFilters = DEFAULT_FILTERS }) {
  const { t } = useLanguage();
  const isOnline = useOnlineStatus();
  const [filters, setFilters] = useState({
    ...DEFAULT_FILTERS,
    ...initialFilters,
  });
  const [selectedFeature, setSelectedFeature] = useState(null);
  const [mobileControlsOpen, setMobileControlsOpen] = useState(false);

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [stations, setStations] = useState([]);
  const [apiPublicSources, setApiPublicSources] = useState([]);
  const [apiLaboratories, setApiLaboratories] = useState([]);
  const [boundaries, setBoundaries] = useState(null);
  const [districtSummaries, setDistrictSummaries] = useState([]);

  useEffect(() => {
    const controller = new AbortController();
    loadCgwbMapData(controller.signal)
      .then((res) => {
        setStations(res.stations);
        setApiPublicSources(res.apiPublicSources || []);
        setApiLaboratories(res.apiLaboratories || []);
        setBoundaries(res.boundaries);
        setDistrictSummaries(res.districtSummaries);
        setLoadError(null);
      })
      .catch((err) => {
        if (err.name !== 'AbortError') {
          setLoadError(err.message || 'Unable to load CGWB map datasets.');
        }
      })
      .finally(() => {
        setLoading(false);
      });
    return () => controller.abort();
  }, []);

  const validPublicSources = useMemo(
    () => [...publicSources, ...apiPublicSources].filter(validatePublicSource),
    [apiPublicSources]
  );
  const validLaboratories = useMemo(
    () => [...laboratories, ...apiLaboratories].filter(validateLaboratory),
    [apiLaboratories]
  );

  const districtOptions = useMemo(() => {
    return Array.from(new Set(stations.map((s) => s.district).filter(Boolean))).sort();
  }, [stations]);

  const blockOptions = useMemo(() => {
    const scoped = filters.district
      ? stations.filter((s) => s.district === filters.district)
      : stations;
    return Array.from(new Set(scoped.map((s) => s.block).filter(Boolean))).sort();
  }, [stations, filters.district]);

  const yearOptions = useMemo(() => {
    const years = new Set();
    stations.forEach((s) => {
      (s.observations || []).forEach((obs) => {
        if (obs.observationDate) years.add(obs.observationDate.slice(0, 4));
      });
    });
    return Array.from(years).sort((a, b) => b.localeCompare(a));
  }, [stations]);

  const parameterOptions = useMemo(() => {
    const params = new Set();
    stations.forEach((s) => {
      (s.observations || []).forEach((obs) => {
        (obs.measurements || []).forEach((m) => params.add(m.parameter));
      });
    });
    return Array.from(params).sort();
  }, [stations]);

  const filteredStations = useMemo(() => {
    const kw = filters.keyword.trim().toLowerCase();
    return stations.filter((st) => {
      if (filters.district && st.district !== filters.district) return false;
      if (filters.block && st.block !== filters.block) return false;
      if (filters.year) {
        const hasYear = (st.observations || []).some((obs) =>
          obs.observationDate?.startsWith(filters.year)
        );
        if (!hasYear) return false;
      }
      if (filters.parameter) {
        const hasParam = (st.observations || []).some((obs) =>
          (obs.measurements || []).some((m) => m.parameter === filters.parameter)
        );
        if (!hasParam) return false;
      }
      if (kw) {
        const haystack = [
          st.stationId,
          st.stationName,
          st.district,
          st.block,
          st.village,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(kw)) return false;
      }
      return true;
    });
  }, [stations, filters]);

  const selectedDistrictSummary = useMemo(() => {
    if (!filters.district) return null;
    return (
      districtSummaries.find(
        (d) => d.district?.toLowerCase() === filters.district.toLowerCase()
      ) || null
    );
  }, [districtSummaries, filters.district]);

  const [layerVisibility, setLayerVisibility] = useState({
    publicSources: true,
    monitoringStations: true,
    laboratories: true,
    boundaries: true,
  });

  const layers = useMemo(
    () => ({
      publicSources: {
        available: validPublicSources.length > 0,
        visible: validPublicSources.length > 0 && layerVisibility.publicSources,
        count: validPublicSources.length,
      },
      monitoringStations: {
        available: stations.length > 0,
        visible: stations.length > 0 && layerVisibility.monitoringStations,
        count: filteredStations.length,
      },
      laboratories: {
        available: validLaboratories.length > 0,
        visible: validLaboratories.length > 0 && layerVisibility.laboratories,
        count: validLaboratories.length,
      },
      boundaries: {
        available: Boolean(boundaries),
        visible: Boolean(boundaries) && layerVisibility.boundaries,
        count: boundaries ? boundaries.features.length : 0,
      },
    }),
    [
      validPublicSources.length,
      stations.length,
      filteredStations.length,
      validLaboratories.length,
      boundaries,
      layerVisibility,
    ]
  );

  const handleToggleLayer = (key) => {
    setLayerVisibility((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleResetFilters = () => {
    setFilters(DEFAULT_FILTERS);
    setSelectedFeature(null);
  };

  return (
    <div className="space-y-5">
      <Disclaimer text={t.map.locationDisclaimer} variant="info" />

      {loadError && (
        <div
          role="alert"
          className="rounded-md border border-[#F5A000] bg-[#F7E5D2] px-4 py-3 text-xs text-[#702900]"
        >
          {loadError} Official source:{' '}
          <a
            href="https://nwdp.nwic.gov.in/dataset/ground-water-quality-manual-chemical-parameters-cgwb-f-gfg"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-[#702900] underline"
          >
            Central Ground Water Board (NWDP)
          </a>
        </div>
      )}

      {/* Mobile Collapsible Controls Toggle */}
      <div className="lg:hidden">
        <button
          type="button"
          onClick={() => setMobileControlsOpen((prev) => !prev)}
          aria-expanded={mobileControlsOpen}
          className="flex w-full items-center justify-between rounded-lg border border-[#F7E5D2] bg-white px-4 py-3 text-sm font-semibold text-[#702900] shadow-xs cursor-pointer"
        >
          <span className="inline-flex items-center gap-2">
            <Filter className="h-4 w-4 text-[#702900]" aria-hidden="true" />
            {t.map.filtersTitle} &amp; {t.map.layerSwitcherTitle}
          </span>
          {mobileControlsOpen ? (
            <ChevronUp className="h-4 w-4" aria-hidden="true" />
          ) : (
            <ChevronDown className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Sidebar: Filters, Layers, Legend */}
        <aside
          className={`space-y-4 lg:col-span-4 ${
            mobileControlsOpen ? 'block' : 'hidden lg:block'
          }`}
        >
          <MapSearchPanel
            filters={filters}
            onChange={setFilters}
            onReset={handleResetFilters}
            districtOptions={districtOptions}
            blockOptions={blockOptions}
            yearOptions={yearOptions}
            parameterOptions={parameterOptions}
          />
          <MapLayerSwitcher layers={layers} onToggleLayer={handleToggleLayer} />
          <MapLegend />
        </aside>

        {/* Main Map + District Summary + Info Panel */}
        <div className="space-y-4 lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-[#F7E5D2] bg-white px-3.5 py-2 text-xs text-[#702900]/80">
            <span>Source: Central Ground Water Board, National Water Data Portal.</span>
            <span className="font-mono font-semibold text-[#702900]">
              {loading ? 'Loading stations…' : `${filteredStations.length} / ${stations.length} stations shown`}
            </span>
          </div>

          {!isOnline ? (
            <div className="rounded-lg border border-[#F5A000] bg-white p-6 shadow-xs space-y-4">
              <div className="flex items-start gap-3">
                <WifiOff className="mt-0.5 h-5 w-5 shrink-0 text-[#702900]" aria-hidden="true" />
                <div>
                  <h3 className="text-sm font-bold text-[#702900]">{t.offline.mapOfflineTitle}</h3>
                  <p className="mt-1 text-xs text-[#702900]/80">{t.offline.mapOfflineDescription}</p>
                </div>
              </div>
              {listOfflinePublicSources().length > 0 && (
                <div className="border-t border-[#F7E5D2] pt-3 space-y-2">
                  <p className="text-xs font-semibold text-[#702900]">
                    {t.offline.savedCopyBadge} ({listOfflinePublicSources().length})
                  </p>
                  {listOfflinePublicSources().map((item) => (
                    <div key={item.key} className="rounded border border-[#F7E5D2] bg-[#F7E5D2]/50 p-2.5 text-xs">
                      <span className="font-mono font-bold">{item.source.sourceId}</span> — {item.source.sourceName} ({item.source.district})
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : loading ? (
            <MapLoadingState />
          ) : (
            <Suspense fallback={<MapLoadingState />}>
              <LazyWaterMap
                publicSources={validPublicSources}
                monitoringStations={filteredStations}
                laboratories={validLaboratories}
                boundaries={boundaries}
                selectedDistrict={filters.district}
                layers={layers}
                onSelectFeature={setSelectedFeature}
                onResetSelection={() => setSelectedFeature(null)}
              />
            </Suspense>
          )}

          {selectedDistrictSummary && (
            <div className="rounded-lg border border-[#F7E5D2] bg-white p-4 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-xs font-semibold uppercase tracking-wide text-[#702900]">
                  District Groundwater Sample Summary: {selectedDistrictSummary.district}
                </h3>
                <span className="font-mono text-[11px] text-[#702900]/80">
                  {selectedDistrictSummary.earliestObservationDate} to{' '}
                  {selectedDistrictSummary.latestObservationDate}
                </span>
              </div>
              <div className="mt-3 grid grid-cols-3 gap-3 text-center">
                <div className="rounded bg-[#F7E5D2]/50 p-2.5 border border-[#F7E5D2]">
                  <div className="font-mono text-base font-bold text-[#702900]">
                    {selectedDistrictSummary.totalRecords}
                  </div>
                  <div className="text-[11px] text-[#702900]/80">Observation Records</div>
                </div>
                <div className="rounded bg-[#F7E5D2]/50 p-2.5 border border-[#F7E5D2]">
                  <div className="font-mono text-base font-bold text-[#702900]">
                    {selectedDistrictSummary.distinctStations}
                  </div>
                  <div className="text-[11px] text-[#702900]/80">CGWB Stations</div>
                </div>
                <div className="rounded bg-[#F7E5D2]/50 p-2.5 border border-[#F7E5D2]">
                  <div className="font-mono text-base font-bold text-[#702900]">
                    {selectedDistrictSummary.validCoordinates}
                  </div>
                  <div className="text-[11px] text-[#702900]/80">Valid Coordinates</div>
                </div>
              </div>
              <p className="mt-2.5 text-[11px] text-[#702900]/80">
                Note: Represents CGWB groundwater monitoring samples only—not household drinking-water exposure or district-wide safety certification.
              </p>
            </div>
          )}

          <MapInfoPanel
            key={selectedFeature?.data?.stationId || selectedFeature?.data?.sourceId || 'none'}
            selectedFeature={selectedFeature}
            onClose={() => setSelectedFeature(null)}
          />
        </div>
      </div>
    </div>
  );
}
