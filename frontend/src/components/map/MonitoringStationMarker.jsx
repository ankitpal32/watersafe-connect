import L from 'leaflet';
import { Marker, Popup } from 'react-leaflet';
import { useLanguage } from '../../hooks/useLanguage';
import { formatCoordinates, formatRecordDate } from '../../utils/map/mapFormatting';

const stationIcon = L.divIcon({
  className: 'watersafe-div-icon',
  html: '<span style="display:block;width:12px;height:12px;transform:rotate(45deg);background:#702900;border:2px solid #FFFFFF;box-shadow:0 1px 4px rgba(112,41,0,0.45);"></span>',
  iconSize: [12, 12],
  iconAnchor: [6, 6],
});

export function MonitoringStationMarker({ station, onSelect }) {
  const { t } = useLanguage();
  const latestObs = Array.isArray(station.observations) ? station.observations[0] : null;

  return (
    <Marker
      position={[station.latitude, station.longitude]}
      icon={stationIcon}
      eventHandlers={{
        click: () => onSelect?.({ kind: 'monitoringStation', data: station }),
      }}
    >
      <Popup>
        <div className="min-w-[210px] space-y-1.5 text-xs text-[#702900]">
          <p className="rounded border border-[#F5A000] bg-[#F7E5D2] px-1.5 py-0.5 text-[10px] font-bold text-[#702900]">
            {t.map.cgwbPopupNote}
          </p>
          <p className="font-bold text-[#702900]">{station.stationName || station.stationId}</p>
          <p className="font-mono text-[11px] text-[#702900]/80">{station.stationId}</p>
          <p className="text-[#702900]">
            {[station.village, station.block, station.district].filter(Boolean).join(', ')}
          </p>
          <p className="font-mono text-[11px]">
            {formatCoordinates(station.latitude, station.longitude)}
          </p>
          <p className="text-[11px]">
            <span className="font-semibold">Observations:</span> {station.observationCount || 0}
            {station.latestObservationDate
              ? ` (Latest: ${formatRecordDate(station.latestObservationDate)})`
              : ''}
          </p>
          {latestObs && latestObs.measurements?.length > 0 && (
            <div className="border-t border-[#F7E5D2] pt-1 text-[11px]">
              {latestObs.measurements.slice(0, 3).map((m) => (
                <div key={m.parameter} className="flex justify-between gap-2">
                  <span className="truncate text-[#702900]/80">{m.parameter.split('(')[0].trim()}</span>
                  <span className="font-mono font-bold text-[#702900]">
                    {m.originalValue} {m.unit}
                  </span>
                </div>
              ))}
            </div>
          )}
          <p className="text-[10px] text-[#702900]/75">
            Source: Central Ground Water Board, National Water Data Portal.
          </p>
        </div>
      </Popup>
    </Marker>
  );
}
