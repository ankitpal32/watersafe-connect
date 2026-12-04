import { RotateCcw, Search } from 'lucide-react';
import { useLanguage } from '../../hooks/useLanguage';
import { SecondaryButton } from '../ui/SecondaryButton';

export function MapSearchPanel({
  filters,
  onChange,
  onReset,
  districtOptions = [],
  blockOptions = [],
  yearOptions = [],
  parameterOptions = [],
}) {
  const { t } = useLanguage();

  const updateField = (field, value) => {
    const next = { ...filters, [field]: value };
    if (field === 'district') {
      next.block = '';
    }
    onChange(next);
  };

  return (
    <div className="rounded-lg border border-[#F7E5D2] bg-white p-4 shadow-xs">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-xs font-semibold uppercase tracking-wide text-[#702900]">
          {t.map.filtersTitle}
        </h3>
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#D95A00] hover:text-[#702900] cursor-pointer"
        >
          <RotateCcw className="h-3 w-3" aria-hidden="true" />
          {t.search.resetBtn}
        </button>
      </div>

      <div className="mt-3 space-y-3">
        <div>
          <label htmlFor="map-filter-keyword" className="block text-xs font-medium text-[#702900]">
            Monitoring station / keyword
          </label>
          <div className="relative mt-1">
            <Search
              className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-[#702900]/80"
              aria-hidden="true"
            />
            <input
              id="map-filter-keyword"
              type="text"
              value={filters.keyword}
              onChange={(e) => updateField('keyword', e.target.value)}
              placeholder="Station name, ID, or village…"
              className="w-full rounded-md border border-[#F7E5D2] bg-white py-1.5 pl-8 pr-3 text-xs text-[#702900] focus:border-[#D95A00] focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label htmlFor="map-filter-district" className="block text-xs font-medium text-[#702900]">
            {t.search.districtLabel}
          </label>
          <select
            id="map-filter-district"
            value={filters.district}
            onChange={(e) => updateField('district', e.target.value)}
            className="mt-1 w-full rounded-md border border-[#F7E5D2] bg-white px-2.5 py-1.5 text-xs text-[#702900] focus:border-[#D95A00] focus:outline-none"
          >
            <option value="">{t.search.allDistricts}</option>
            {districtOptions.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="map-filter-block" className="block text-xs font-medium text-[#702900]">
            Block
          </label>
          <select
            id="map-filter-block"
            value={filters.block}
            onChange={(e) => updateField('block', e.target.value)}
            disabled={blockOptions.length === 0}
            className="mt-1 w-full rounded-md border border-[#F7E5D2] bg-white px-2.5 py-1.5 text-xs text-[#702900] focus:border-[#D95A00] focus:outline-none disabled:bg-[#F7E5D2]/50 disabled:text-[#702900]/80"
          >
            <option value="">All blocks</option>
            {blockOptions.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label htmlFor="map-filter-param" className="block text-xs font-medium text-[#702900]">
              Parameter available
            </label>
            <select
              id="map-filter-param"
              value={filters.parameter}
              onChange={(e) => updateField('parameter', e.target.value)}
              className="mt-1 w-full rounded-md border border-[#F7E5D2] bg-white px-2 py-1.5 text-xs text-[#702900] focus:border-[#D95A00] focus:outline-none"
            >
              <option value="">Any</option>
              {parameterOptions.map((p) => (
                <option key={p} value={p}>
                  {p.split('(')[0].trim()}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="map-filter-year" className="block text-xs font-medium text-[#702900]">
              Observation year
            </label>
            <select
              id="map-filter-year"
              value={filters.year}
              onChange={(e) => updateField('year', e.target.value)}
              className="mt-1 w-full rounded-md border border-[#F7E5D2] bg-white px-2 py-1.5 text-xs text-[#702900] focus:border-[#D95A00] focus:outline-none"
            >
              <option value="">All years</option>
              {yearOptions.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>
        </div>

        <SecondaryButton onClick={onReset} className="w-full py-1.5 text-xs">
          {t.search.resetBtn}
        </SecondaryButton>
      </div>
    </div>
  );
}
