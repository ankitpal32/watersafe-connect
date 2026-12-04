import { AlertTriangle, Database, List, Loader2, Map as MapIcon, RefreshCw } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { Disclaimer } from '../components/common/Disclaimer';
import { EmptyState } from '../components/common/EmptyState';
import { SourceSearchForm } from '../components/common/SourceSearchForm';
import { MapExplorer } from '../components/map/MapExplorer';
import { Container } from '../components/ui/Container';
import { PrimaryButton } from '../components/ui/PrimaryButton';
import { SecondaryButton } from '../components/ui/SecondaryButton';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useLanguage } from '../hooks/useLanguage';
import { waterSafeApi } from '../services/waterSafeApi';

export function SourcesPage() {
  const { t } = useLanguage();
  const [searchParams, setSearchParams] = useSearchParams();
  const [viewMode, setViewMode] = useState('map');

  const [sources, setSources] = useState([]);
  const [totalSources, setTotalSources] = useState(0);
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState(null);

  useDocumentTitle(t.nav.sources);

  const q = searchParams.get('q') || '';
  const district = searchParams.get('district') || '';
  const location = searchParams.get('location') || '';
  const hasActiveFilters = Boolean(q || district || location);

  const fetchSources = useCallback(async () => {
    setLoading(true);
    setApiError(null);
    try {
      const res = await waterSafeApi.listSources({ q, district, village: location, limit: 100 });
      setSources(res.data || []);
      setTotalSources(res.pagination?.total ?? (res.data || []).length);
    } catch (err) {
      setApiError(err);
      setSources([]);
    } finally {
      setLoading(false);
    }
  }, [q, district, location]);

  useEffect(() => {
    if (viewMode === 'list') {
      fetchSources();
    }
  }, [viewMode, fetchSources]);

  const handleSearch = ({ q: nextQ, district: nextDistrict, location: nextLocation }) => {
    const next = new URLSearchParams();
    if (nextQ) next.set('q', nextQ);
    if (nextDistrict) next.set('district', nextDistrict);
    if (nextLocation) next.set('location', nextLocation);
    setSearchParams(next);
  };

  const handleReset = () => {
    setSearchParams({});
  };

  return (
    <div className="py-8 sm:py-10">
      <Container className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[#702900] sm:text-3xl">
              {t.sourcesPage.title}
            </h1>
            <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[#702900]/80 sm:text-base">
              {t.sourcesPage.subtitle}
            </p>
          </div>

          <div
            role="group"
            aria-label="View mode"
            className="inline-flex shrink-0 rounded-md border border-[#F7E5D2] bg-white p-1 shadow-xs"
          >
            <button
              type="button"
              onClick={() => setViewMode('map')}
              aria-pressed={viewMode === 'map'}
              className={`inline-flex items-center gap-1.5 rounded px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                viewMode === 'map'
                  ? 'bg-[#D95A00] text-white'
                  : 'text-[#702900]/80 hover:text-[#702900]'
              }`}
            >
              <MapIcon className="h-3.5 w-3.5" aria-hidden="true" />
              {t.map.viewModeMap}
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              aria-pressed={viewMode === 'list'}
              className={`inline-flex items-center gap-1.5 rounded px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                viewMode === 'list'
                  ? 'bg-[#D95A00] text-white'
                  : 'text-[#702900]/80 hover:text-[#702900]'
              }`}
            >
              <List className="h-3.5 w-3.5" aria-hidden="true" />
              {t.map.viewModeList}
            </button>
          </div>
        </div>

        {viewMode === 'map' ? (
          <MapExplorer
            key={`map-${q}-${district}-${location}`}
            initialFilters={{
              keyword: q || location,
              district,
              block: '',
              parameter: '',
              year: '',
            }}
          />
        ) : (
          <div className="space-y-6">
            <SourceSearchForm
              key={`${q}-${district}-${location}`}
              initialValues={{ q, district, location }}
              onSubmit={handleSearch}
              onReset={handleReset}
              showReset
            />

            {loading ? (
              <div className="flex items-center justify-center gap-2 rounded-lg border border-[#F7E5D2] bg-white p-10 text-sm text-[#702900]/80">
                <Loader2 className="h-5 w-5 animate-spin text-[#702900]" aria-hidden="true" />
                Loading verified drinking-water sources…
              </div>
            ) : apiError ? (
              <div role="alert" className="rounded-lg border border-[#F5A000] bg-[#F7E5D2] p-6 text-sm text-[#702900]">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-2.5">
                    <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#702900]" aria-hidden="true" />
                    <div>
                      <p className="font-semibold text-[#702900]">
                        {apiError.code === 'DATABASE_UNAVAILABLE'
                          ? 'Database connection is currently unavailable'
                          : 'Unable to reach the WaterSafe Connect API'}
                      </p>
                      <p className="mt-1 text-xs text-[#702900]/80">{apiError.message}</p>
                    </div>
                  </div>
                  <SecondaryButton onClick={fetchSources} className="px-3 py-1.5 text-xs shrink-0">
                    <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                    Retry
                  </SecondaryButton>
                </div>
              </div>
            ) : sources.length > 0 ? (
              <div className="space-y-3">
                <p className="text-xs font-semibold text-[#702900]/80">
                  Showing <strong className="font-mono">{sources.length}</strong> of <strong className="font-mono">{totalSources}</strong> verified public drinking-water sources
                </p>
                <div className="grid gap-4 md:grid-cols-2">
                  {sources.map((src) => (
                    <div key={src.sourceId} className="rounded-lg border border-[#F7E5D2] bg-white p-5 shadow-xs space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono text-xs font-bold text-[#702900]">{src.sourceId}</span>
                        <div className="flex flex-wrap gap-1.5">
                          <span className="rounded bg-[#F7E5D2] px-2 py-0.5 text-[11px] font-semibold text-[#702900] border border-[#F5A000]">
                            {src.recordOrigin === 'phed_wqmis' ? 'PHED WQMIS' : 'OFFICIAL RECORD'}
                          </span>
                          <span className="rounded bg-[#F7E5D2]/50 px-2 py-0.5 text-[11px] font-semibold text-[#702900] border border-[#F7E5D2]">
                            {src.location?.coordinates?.length === 2 ? 'LOCATION_VERIFIED' : 'LOCATION_UNVERIFIED'}
                          </span>
                        </div>
                      </div>
                      <h2 className="text-base font-semibold text-[#702900]">{src.sourceName}</h2>
                      <p className="text-xs text-[#702900]/80">
                        {[src.village, src.block, src.district].filter(Boolean).join(', ')} • {src.sourceType}
                      </p>
                      <div className="pt-2">
                        <Link
                          to={`/sources/${encodeURIComponent(src.sourceId)}`}
                          className="text-xs font-semibold text-[#702900] hover:text-[#702900]"
                        >
                          View Source Record &amp; Testing History →
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <EmptyState
                icon={Database}
                title={hasActiveFilters ? 'No matching verified water sources found' : t.sourcesPage.emptyTitle}
                description={
                  hasActiveFilters
                    ? 'Try adjusting or resetting your search filters. Only verified public drinking-water sources appear here.'
                    : t.sourcesPage.emptyDescription
                }
                action={
                  <>
                    <PrimaryButton to="/learn">{t.hero.secondaryBtn}</PrimaryButton>
                    {hasActiveFilters && (
                      <SecondaryButton onClick={handleReset}>
                        {t.search.resetBtn}
                      </SecondaryButton>
                    )}
                  </>
                }
              />
            )}
          </div>
        )}

        <Disclaimer
          title={t.home.noticeTitle}
          text={t.home.noticeText}
          variant="warning"
        />
      </Container>
    </div>
  );
}
