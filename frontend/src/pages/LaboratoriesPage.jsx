import { AlertTriangle, FlaskConical, Loader2, RefreshCw, Search } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Disclaimer } from '../components/common/Disclaimer';
import { EmptyState } from '../components/common/EmptyState';
import { Container } from '../components/ui/Container';
import { PrimaryButton } from '../components/ui/PrimaryButton';
import { SecondaryButton } from '../components/ui/SecondaryButton';
import { WEST_BENGAL_DISTRICTS } from '../data/districts';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useLanguage } from '../hooks/useLanguage';
import { waterSafeApi } from '../services/waterSafeApi';

export function LaboratoriesPage() {
  const { language, t } = useLanguage();
  const [query, setQuery] = useState('');
  const [district, setDistrict] = useState('');
  const [labs, setLabs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState(null);

  useDocumentTitle(t.nav.laboratories);

  const loadLabs = useCallback(async () => {
    setLoading(true);
    setApiError(null);
    try {
      const res = await waterSafeApi.listLaboratories({ q: query, district });
      setLabs(res.data || []);
    } catch (err) {
      setApiError(err);
      setLabs([]);
    } finally {
      setLoading(false);
    }
  }, [query, district]);

  useEffect(() => {
    loadLabs();
  }, [loadLabs]);

  return (
    <div className="py-10 sm:py-12">
      <Container className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#702900] sm:text-3xl">
            {t.labsPage.title}
          </h1>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[#702900]/80 sm:text-base">
            {t.labsPage.subtitle}
          </p>
        </div>

        <div className="rounded-lg border border-[#F7E5D2] bg-white p-5 shadow-xs">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="lab-search"
                className="block text-xs font-semibold uppercase tracking-wide text-[#702900]"
              >
                {t.map.labNameLabel}
              </label>
              <div className="relative mt-1.5">
                <Search
                  className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-[#702900]/80"
                  aria-hidden="true"
                />
                <input
                  id="lab-search"
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="PHED / NABL…"
                  className="w-full rounded-md border border-[#F7E5D2] bg-white py-2.5 pl-9 pr-3.5 text-sm text-[#702900] focus:border-[#D95A00] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="lab-district"
                className="block text-xs font-semibold uppercase tracking-wide text-[#702900]"
              >
                {t.search.districtLabel}
              </label>
              <select
                id="lab-district"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className="mt-1.5 w-full rounded-md border border-[#F7E5D2] bg-white px-3.5 py-2.5 text-sm text-[#702900] focus:border-[#D95A00] focus:outline-none"
              >
                <option value="">{t.search.allDistricts}</option>
                {WEST_BENGAL_DISTRICTS.map((d) => (
                  <option key={d.value} value={d.value}>
                    {language === 'bn' ? `${d.bn} (${d.en})` : d.en}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {(query || district) && (
            <div className="mt-4 flex justify-end">
              <SecondaryButton
                onClick={() => {
                  setQuery('');
                  setDistrict('');
                }}
                className="px-3.5 py-1.5 text-xs"
              >
                {t.search.resetBtn}
              </SecondaryButton>
            </div>
          )}
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-2 rounded-lg border border-[#F7E5D2] bg-white p-10 text-sm text-[#702900]/80">
            <Loader2 className="h-5 w-5 animate-spin text-[#702900]" aria-hidden="true" />
            Loading verified laboratories…
          </div>
        ) : apiError ? (
          <div role="alert" className="rounded-lg border border-[#F5A000] bg-[#F7E5D2] p-6 text-sm">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#702900]" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-[#702900]">
                    Unable to reach the laboratory directory API
                  </p>
                  <p className="mt-1 text-xs text-[#702900]/80">{apiError.message}</p>
                </div>
              </div>
              <SecondaryButton onClick={loadLabs} className="px-3 py-1.5 text-xs shrink-0">
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                Retry
              </SecondaryButton>
            </div>
          </div>
        ) : labs.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-2">
            {labs.map((lab) => (
              <div key={lab.laboratoryId} className="rounded-lg border border-[#F7E5D2] bg-white p-5 shadow-xs space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold text-[#702900]">{lab.laboratoryId}</span>
                  <span className="rounded bg-[#F7E5D2]/50 px-2 py-0.5 text-[11px] font-semibold text-[#702900] border border-[#F7E5D2]">
                    {lab.laboratoryType}
                  </span>
                </div>
                <h2 className="text-base font-semibold text-[#702900]">{lab.name}</h2>
                <p className="text-xs text-[#702900]/80">{lab.address || lab.district}</p>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState
            icon={FlaskConical}
            title={t.labsPage.emptyTitle}
            description={t.labsPage.emptyDescription}
            action={<PrimaryButton to="/learn">{t.hero.secondaryBtn}</PrimaryButton>}
          >
            <div className="rounded-md border border-[#F7E5D2] bg-[#F7E5D2]/50 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-[#702900]">
                {t.labsPage.guidanceTitle}
              </p>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-[#702900]">
                {t.labsPage.guidanceItems.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </EmptyState>
        )}

        <Disclaimer
          title={t.home.noticeTitle}
          text={t.home.noticeText}
          variant="info"
        />
      </Container>
    </div>
  );
}
