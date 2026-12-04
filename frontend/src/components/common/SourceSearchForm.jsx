import { RotateCcw, Search } from 'lucide-react';
import { useState } from 'react';
import { WEST_BENGAL_DISTRICTS } from '../../data/districts';
import { useLanguage } from '../../hooks/useLanguage';
import { PrimaryButton } from '../ui/PrimaryButton';
import { SecondaryButton } from '../ui/SecondaryButton';

export function SourceSearchForm({
  initialValues = { q: '', district: '', location: '' },
  onSubmit,
  onReset,
  showReset = false,
}) {
  const { language, t } = useLanguage();
  const [query, setQuery] = useState(initialValues.q || '');
  const [district, setDistrict] = useState(initialValues.district || '');
  const [location, setLocation] = useState(initialValues.location || '');

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      q: query.trim(),
      district: district.trim(),
      location: location.trim(),
    });
  };

  const handleReset = () => {
    setQuery('');
    setDistrict('');
    setLocation('');
    if (onReset) {
      onReset();
    }
  };

  const inputClass =
    'mt-1.5 min-h-[44px] w-full rounded-[10px] border border-[#F7E5D2] bg-white px-3.5 py-2.5 text-sm text-[#702900] placeholder:text-[#702900]/55 focus:border-[#D95A00] focus:outline-none';

  return (
    <form onSubmit={handleSubmit} className="ws-card p-5 sm:p-6">
      <div className="grid gap-4 md:grid-cols-3">
        <div>
          <label
            htmlFor="source-keyword"
            className="block text-xs font-bold uppercase tracking-wide text-[#702900]"
          >
            {t.search.sourceLabel}
          </label>
          <input
            id="source-keyword"
            name="q"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.search.sourcePlaceholder}
            className={inputClass}
          />
        </div>

        <div>
          <label
            htmlFor="source-district"
            className="block text-xs font-bold uppercase tracking-wide text-[#702900]"
          >
            {t.search.districtLabel}
          </label>
          <select
            id="source-district"
            name="district"
            value={district}
            onChange={(e) => setDistrict(e.target.value)}
            className={inputClass}
          >
            <option value="">{t.search.allDistricts}</option>
            {WEST_BENGAL_DISTRICTS.map((d) => (
              <option key={d.value} value={d.value}>
                {language === 'bn' ? `${d.bn} (${d.en})` : d.en}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="source-location"
            className="block text-xs font-bold uppercase tracking-wide text-[#702900]"
          >
            {t.search.locationLabel}
          </label>
          <input
            id="source-location"
            name="location"
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder={t.search.locationPlaceholder}
            className={inputClass}
          />
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-end gap-3">
        {showReset && (
          <SecondaryButton type="button" onClick={handleReset}>
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            {t.search.resetBtn}
          </SecondaryButton>
        )}
        <PrimaryButton type="submit">
          <Search className="h-4 w-4" aria-hidden="true" />
          {t.search.submitBtn}
        </PrimaryButton>
      </div>
    </form>
  );
}
