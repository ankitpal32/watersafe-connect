import { Activity, Droplets, FlaskConical, Layers } from 'lucide-react';
import { useLanguage } from '../../hooks/useLanguage';

export function MapLayerSwitcher({ layers, onToggleLayer }) {
  const { t } = useLanguage();

  const layerMeta = [
    {
      key: 'publicSources',
      icon: Droplets,
      label: t.map.layers.publicSources.label,
      origin: t.map.layers.publicSources.origin,
    },
    {
      key: 'monitoringStations',
      icon: Activity,
      label: t.map.layers.monitoringStations.label,
      origin: t.map.layers.monitoringStations.origin,
    },
    {
      key: 'laboratories',
      icon: FlaskConical,
      label: t.map.layers.laboratories.label,
      origin: t.map.layers.laboratories.origin,
    },
    {
      key: 'boundaries',
      icon: Layers,
      label: t.map.layers.boundaries.label,
      origin: t.map.layers.boundaries.origin,
    },
  ];

  return (
    <div className="ws-card p-4">
      <h3 className="text-xs font-bold uppercase tracking-wide text-[#702900]">
        {t.map.layerSwitcherTitle}
      </h3>
      <div className="mt-3 space-y-3">
        {layerMeta.map(({ key, icon: Icon, label, origin }) => {
          const state = layers[key];
          const isAvailable = state.available;

          return (
            <div
              key={key}
              className="rounded-[10px] border border-[#F7E5D2] bg-[#F7E5D2]/40 p-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex min-w-0 items-start gap-2.5">
                  <Icon
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#D95A00]"
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <label
                      htmlFor={`layer-toggle-${key}`}
                      className="block text-xs font-bold text-[#702900]"
                    >
                      {label}
                    </label>
                    <p className="mt-0.5 text-[11px] text-[#702900]/80">{origin}</p>
                  </div>
                </div>

                <input
                  id={`layer-toggle-${key}`}
                  type="checkbox"
                  checked={isAvailable && state.visible}
                  disabled={!isAvailable}
                  onChange={() => onToggleLayer(key)}
                  aria-label={`${label} (${isAvailable ? t.map.toggleLayer : t.map.dataNotConnected})`}
                  className="mt-0.5 h-5 w-5 rounded border-[#D95A00] accent-[#D95A00] disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
                />
              </div>

              <div className="mt-2 flex items-center justify-between text-[11px]">
                <span
                  className={`inline-flex items-center rounded-[6px] px-2 py-0.5 font-bold ${
                    isAvailable
                      ? 'bg-[#F5A000] text-[#702900]'
                      : 'border border-[#F7E5D2] bg-white text-[#702900]/75'
                  }`}
                >
                  {isAvailable ? t.map.dataConnected : t.map.dataNotConnected}
                </span>
                <span className="font-mono font-semibold text-[#702900]">
                  {t.map.featureCount}: {state.count}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
