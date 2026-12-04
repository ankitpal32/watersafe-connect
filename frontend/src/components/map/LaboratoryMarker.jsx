import L from 'leaflet';
import { Marker, Popup } from 'react-leaflet';
import { formatCoordinates } from '../../utils/map/mapFormatting';

const labIcon = L.divIcon({
  className: 'watersafe-div-icon',
  html: '<span style="display:block;width:14px;height:14px;border-radius:3px;background:#F5A000;border:2px solid #702900;box-shadow:0 1px 4px rgba(112,41,0,0.45);"></span>',
  iconSize: [14, 14],
  iconAnchor: [7, 7],
});

export function LaboratoryMarker({ laboratory, onSelect }) {
  const recType = laboratory.accreditation?.recognitionType;
  const accreditationLabel =
    recType === 'nabl_accredited'
      ? 'NABL VERIFIED'
      : recType === 'government_recognition'
        ? 'PHED RECOGNIZED'
        : 'PENDING VERIFICATION';

  const locLabel =
    laboratory.locationStatus === 'LOCATION_VERIFIED' ||
    (typeof laboratory.latitude === 'number' && typeof laboratory.longitude === 'number')
      ? 'LOCATION VERIFIED'
      : 'LOCATION UNVERIFIED';

  return (
    <Marker
      position={[laboratory.latitude, laboratory.longitude]}
      icon={labIcon}
      eventHandlers={{
        click: () => onSelect?.({ kind: 'laboratory', data: laboratory }),
      }}
    >
      <Popup>
        <div className="min-w-[200px] space-y-1 text-xs text-[#702900]">
          <p className="font-bold text-[#702900]">{laboratory.name}</p>
          <p className="text-[#702900]/80">District: {laboratory.district || '—'}</p>
          <p className="text-[#702900]/80">
            Category: {laboratory.phedManagementCategory || laboratory.laboratoryCategory || '—'}
          </p>
          <div className="flex flex-wrap gap-1 pt-0.5">
            <span className="rounded bg-[#F5A000] px-1.5 py-0.5 text-[10px] font-bold text-[#702900]">
              {accreditationLabel}
            </span>
            <span className="rounded border border-[#F7E5D2] bg-[#F7E5D2]/60 px-1.5 py-0.5 text-[10px] font-bold text-[#702900]">
              {locLabel}
            </span>
          </div>
          <p className="font-mono text-[11px]">
            {formatCoordinates(laboratory.latitude, laboratory.longitude)}
          </p>
        </div>
      </Popup>
    </Marker>
  );
}
