import { Info, MapPin, X } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router';
import { useLanguage } from '../../hooks/useLanguage';
import { formatCoordinates, formatRecordDate } from '../../utils/map/mapFormatting';

export function MapInfoPanel({ selectedFeature, onClose }) {
  const { t } = useLanguage();
  const [selectedObsIndex, setSelectedObsIndex] = useState(0);

  if (!selectedFeature) {
    return (
      <div className="rounded-lg border border-[#F7E5D2] bg-white p-4 shadow-xs">
        <div className="flex items-start gap-2.5">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#D95A00]" aria-hidden="true" />
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wide text-[#702900]">
              {t.map.infoPanelTitle}
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-[#702900]/80">
              {t.map.infoPanelEmpty}
            </p>
          </div>
        </div>
      </div>
    );
  }

  const { kind, data } = selectedFeature;
  const observations = Array.isArray(data.observations) ? data.observations : [];
  const activeObs = observations[selectedObsIndex] || observations[0] || null;

  return (
    <div className="rounded-lg border border-[#D95A00]/40 bg-white p-4 shadow-xs space-y-3">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <MapPin className="h-4 w-4 text-[#D95A00]" aria-hidden="true" />
          <h3 className="text-xs font-semibold uppercase tracking-wide text-[#702900]">
            {kind === 'publicSource' && t.map.layers.publicSources.label}
            {kind === 'monitoringStation' && t.map.layers.monitoringStations.label}
            {kind === 'laboratory' && t.map.layers.laboratories.label}
          </h3>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label={t.map.closeInfoPanel}
          className="rounded p-1 text-[#702900]/80 hover:bg-[#F7E5D2]/50 hover:text-[#702900] cursor-pointer"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {kind === 'monitoringStation' && (
        <div className="space-y-3">
          <div className="rounded border border-[#F5A000] bg-[#F7E5D2] px-3 py-2 text-xs font-medium text-[#702900]">
            CGWB monitoring station – not a verified public drinking-water source.
          </div>

          <dl className="grid gap-2 text-xs sm:grid-cols-2">
            <div>
              <dt className="font-semibold text-[#702900]/80">Station Name</dt>
              <dd className="font-semibold text-[#702900]">{data.stationName || '—'}</dd>
            </div>
            <div>
              <dt className="font-semibold text-[#702900]/80">{t.map.stationIdLabel}</dt>
              <dd className="font-mono text-[#702900]">{data.stationId}</dd>
            </div>
            <div>
              <dt className="font-semibold text-[#702900]/80">{t.map.agencyLabel}</dt>
              <dd className="text-[#702900]">{data.agency}</dd>
            </div>
            <div>
              <dt className="font-semibold text-[#702900]/80">{t.sourceDetailPage.sections.location}</dt>
              <dd className="text-[#702900]">
                {[data.village, data.block, data.district].filter(Boolean).join(', ') || '—'}
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-[#702900]/80">{t.sourceDetailPage.sections.coordinates}</dt>
              <dd className="font-mono text-[#702900]">
                {formatCoordinates(data.latitude, data.longitude)}
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-[#702900]/80">{t.map.dataOriginLabel}</dt>
              <dd className="text-[#702900]">
                Source: Central Ground Water Board, National Water Data Portal.
              </dd>
            </div>
          </dl>

          {observations.length > 0 && (
            <div className="border-t border-[#F7E5D2] pt-3 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-xs font-semibold uppercase tracking-wide text-[#702900]">
                  Historical Observation Timeline ({observations.length})
                </h4>
                <select
                  aria-label="Select observation date"
                  value={selectedObsIndex}
                  onChange={(e) => setSelectedObsIndex(Number(e.target.value))}
                  className="rounded border border-[#F7E5D2] bg-[#F7E5D2]/50 px-2 py-1 text-xs font-medium text-[#702900]"
                >
                  {observations.map((obs, idx) => (
                    <option key={obs.recordId} value={idx}>
                      {formatRecordDate(obs.observationDate) || obs.originalDate}
                    </option>
                  ))}
                </select>
              </div>

              {activeObs && (
                <div className="rounded-md border border-[#F7E5D2] bg-[#F7E5D2]/50 p-3">
                  <p className="text-[11px] font-medium text-[#702900]/80">
                    Original Sample Date: <span className="font-mono text-[#702900]">{activeObs.originalDate}</span>
                    {' '}• Historical groundwater observation (not current drinking-water certification)
                  </p>
                  {activeObs.measurements?.length > 0 ? (
                    <div className="mt-2 grid gap-1.5 sm:grid-cols-2">
                      {activeObs.measurements.map((m) => (
                        <div
                          key={m.parameter}
                          className="flex items-center justify-between rounded bg-white px-2.5 py-1.5 text-xs border border-[#F7E5D2]"
                        >
                          <span className="text-[#702900]/80 truncate pr-2">{m.parameter}</span>
                          <span className="font-mono font-semibold text-[#702900] shrink-0">
                            {m.originalValue} {m.unit}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="mt-2 text-xs text-[#702900]/80">
                      No key chemical measurements recorded for this date.
                    </p>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {kind === 'publicSource' && (
        <dl className="space-y-2 text-xs">
          <div>
            <dt className="font-semibold text-[#702900]/80">{t.sourceDetailPage.sections.sourceId}</dt>
            <dd className="font-mono text-[#702900]">{data.sourceId}</dd>
          </div>
          <div>
            <dt className="font-semibold text-[#702900]/80">{t.sourceDetailPage.sections.coordinates}</dt>
            <dd className="font-mono text-[#702900]">
              {formatCoordinates(data.latitude, data.longitude)}
            </dd>
          </div>
          <div className="pt-2">
            <Link
              to={`/sources/${encodeURIComponent(data.sourceId)}`}
              className="text-xs font-semibold text-[#D95A00] hover:text-[#702900]"
            >
              {t.map.viewSourceDetails} →
            </Link>
          </div>
        </dl>
      )}

      {kind === 'laboratory' && (
        <dl className="space-y-2 text-xs">
          <div>
            <dt className="font-semibold text-[#702900]/80">{t.map.labNameLabel}</dt>
            <dd className="font-semibold text-[#702900]">{data.name}</dd>
          </div>
          <div>
            <dt className="font-semibold text-[#702900]/80">{t.map.labAddressLabel}</dt>
            <dd className="text-[#702900]">{data.address}</dd>
          </div>
        </dl>
      )}
    </div>
  );
}
