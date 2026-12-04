import L from 'leaflet';
import { Marker, Popup } from 'react-leaflet';
import { useLanguage } from '../../hooks/useLanguage';
import { formatCoordinates, formatRecordDate } from '../../utils/map/mapFormatting';

const sourceIcon = L.divIcon({
  className: 'watersafe-div-icon',
  html: '<span style="display:block;width:14px;height:14px;border-radius:9999px;background:#D95A00;border:2px solid #FFFFFF;box-shadow:0 1px 4px rgba(112,41,0,0.45);"></span>',
  iconSize: [14, 14],
  iconAnchor: [7, 7],
});

export function SourceMarker({ source, onSelect }) {
  const { t } = useLanguage();

  return (
    <Marker
      position={[source.latitude, source.longitude]}
      icon={sourceIcon}
      eventHandlers={{
        click: () => onSelect?.({ kind: 'publicSource', data: source }),
      }}
    >
      <Popup>
        <div className="space-y-1 text-xs text-[#702900]">
          <p className="font-mono font-bold text-[#702900]">{source.sourceId}</p>
          <p>{source.sourceType}</p>
          <p className="text-[#702900]/80">
            {[source.village, source.block, source.district].filter(Boolean).join(', ')}
          </p>
          <p className="font-mono text-[11px]">
            {formatCoordinates(source.latitude, source.longitude)}
          </p>
          <p>
            {t.sourceDetailPage.sections.latestTest}:{' '}
            {formatRecordDate(source.latestTestDate) || t.map.noTestRecorded}
          </p>
        </div>
      </Popup>
    </Marker>
  );
}
