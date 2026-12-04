import { Minus, Plus, RotateCcw } from 'lucide-react';
import { useMap } from 'react-leaflet';
import { MAP_CONFIG } from '../../config/mapConfig';
import { useLanguage } from '../../hooks/useLanguage';

export function MapControls({ onReset }) {
  const map = useMap();
  const { t } = useLanguage();

  const handleZoomIn = () => {
    map.zoomIn();
  };

  const handleZoomOut = () => {
    map.zoomOut();
  };

  const handleReset = () => {
    map.setView(MAP_CONFIG.defaultCenter, MAP_CONFIG.defaultZoom, {
      animate: true,
    });
    if (onReset) onReset();
  };

  return (
    <div
      className="leaflet-top leaflet-right pointer-events-auto"
      style={{ marginTop: '12px', marginRight: '12px', zIndex: 400 }}
    >
      <div className="flex flex-col overflow-hidden rounded-[10px] border border-[#F7E5D2] bg-white shadow-sm">
        <button
          type="button"
          onClick={handleZoomIn}
          aria-label={t.map.zoomIn}
          title={t.map.zoomIn}
          className="flex h-10 w-10 items-center justify-center border-b border-[#F7E5D2] text-[#702900] hover:bg-[#F7E5D2] cursor-pointer"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={handleZoomOut}
          aria-label={t.map.zoomOut}
          title={t.map.zoomOut}
          className="flex h-10 w-10 items-center justify-center border-b border-[#F7E5D2] text-[#702900] hover:bg-[#F7E5D2] cursor-pointer"
        >
          <Minus className="h-4 w-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={handleReset}
          aria-label={t.map.resetView}
          title={t.map.resetView}
          className="flex h-10 w-10 items-center justify-center text-[#D95A00] hover:bg-[#F7E5D2] cursor-pointer"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
