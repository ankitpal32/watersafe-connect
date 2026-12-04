import { useLanguage } from '../../hooks/useLanguage';

export function MapLegend() {
  const { t } = useLanguage();

  const items = [
    {
      key: 'publicSources',
      label: t.map.layers.publicSources.label,
      swatch: (
        <span
          className="inline-block h-3.5 w-3.5 rounded-full border-2 border-white bg-[#D95A00] ring-1 ring-[#D95A00]"
          aria-hidden="true"
        />
      ),
    },
    {
      key: 'monitoringStations',
      label: t.map.layers.monitoringStations.label,
      swatch: (
        <span
          className="inline-block h-3.5 w-3.5 rotate-45 border-2 border-white bg-[#702900] ring-1 ring-[#702900]"
          aria-hidden="true"
        />
      ),
    },
    {
      key: 'laboratories',
      label: t.map.layers.laboratories.label,
      swatch: (
        <span
          className="inline-block h-3.5 w-3.5 rounded-sm border-2 border-[#702900] bg-[#F5A000]"
          aria-hidden="true"
        />
      ),
    },
    {
      key: 'boundaries',
      label: t.map.layers.boundaries.label,
      swatch: (
        <span
          className="inline-block h-3.5 w-3.5 rounded-xs border-2 border-dashed border-[#702900] bg-[#F7E5D2]"
          aria-hidden="true"
        />
      ),
    },
  ];

  return (
    <div className="ws-card p-4">
      <h3 className="text-xs font-bold uppercase tracking-wide text-[#702900]">
        {t.map.legendTitle}
      </h3>
      <ul className="mt-3 space-y-2.5">
        {items.map((item) => (
          <li key={item.key} className="flex items-center gap-2.5 text-xs font-medium text-[#702900]">
            {item.swatch}
            <span>{item.label}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
