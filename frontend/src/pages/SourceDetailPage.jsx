import { AlertTriangle, ArrowLeft, FileWarning, Loader2, RefreshCw } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import { Disclaimer } from '../components/common/Disclaimer';
import { EmptyState } from '../components/common/EmptyState';
import { Container } from '../components/ui/Container';
import { PrimaryButton } from '../components/ui/PrimaryButton';
import { SecondaryButton } from '../components/ui/SecondaryButton';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useLanguage } from '../hooks/useLanguage';
import { waterSafeApi } from '../services/waterSafeApi';
import { formatCoordinates, formatRecordDate } from '../utils/map/mapFormatting';

export function SourceDetailPage() {
  const { sourceId } = useParams();
  const { t } = useLanguage();

  const [source, setSource] = useState(null);
  const [tests, setTests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState(null);

  useDocumentTitle(`${t.sourceDetailPage.title} (${sourceId})`);

  const loadSource = useCallback(async () => {
    setLoading(true);
    setApiError(null);
    try {
      const [srcRes, testsRes] = await Promise.all([
        waterSafeApi.getSource(sourceId),
        waterSafeApi.getSourceTests(sourceId),
      ]);
      setSource(srcRes.data || null);
      setTests(testsRes.data || []);
    } catch (err) {
      setSource(null);
      setTests([]);
      setApiError(err);
    } finally {
      setLoading(false);
    }
  }, [sourceId]);

  useEffect(() => {
    loadSource();
  }, [loadSource]);

  return (
    <div className="py-10 sm:py-12">
      <Container className="space-y-6">
        <div>
          <Link
            to="/sources"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#D95A00] hover:text-[#702900]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            {t.sourceDetailPage.breadcrumb}
          </Link>
          <h1 className="mt-3 text-2xl font-bold tracking-tight text-[#702900] sm:text-3xl">
            {t.sourceDetailPage.title}: <span className="font-mono text-[#D95A00]">{sourceId}</span>
          </h1>
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-2 rounded-lg border border-[#F7E5D2] bg-white p-10 text-sm text-[#702900]/80">
            <Loader2 className="h-5 w-5 animate-spin text-[#D95A00]" aria-hidden="true" />
            Loading verified source record…
          </div>
        ) : apiError && apiError.status !== 404 ? (
          <div role="alert" className="rounded-lg border border-[#F5A000] bg-[#F7E5D2] p-6 text-sm">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#702900]" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-[#702900]">
                    {apiError.code === 'DATABASE_UNAVAILABLE'
                      ? 'Database connection is unavailable'
                      : 'Unable to load source record from API'}
                  </p>
                  <p className="mt-1 text-xs text-[#702900]/80">{apiError.message}</p>
                </div>
              </div>
              <SecondaryButton onClick={loadSource} className="px-3 py-1.5 text-xs shrink-0">
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                Retry
              </SecondaryButton>
            </div>
          </div>
        ) : !source ? (
          <EmptyState
            icon={FileWarning}
            title={t.sourceDetailPage.notFoundTitle}
            description={t.sourceDetailPage.notFoundDescription}
            action={
              <>
                <PrimaryButton to="/sources">{t.sourceDetailPage.breadcrumb}</PrimaryButton>
                <SecondaryButton to="/learn">{t.hero.secondaryBtn}</SecondaryButton>
              </>
            }
          />
        ) : (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div className="rounded-lg border border-[#F7E5D2] bg-white p-5 shadow-xs">
                <h2 className="text-xs font-semibold uppercase tracking-wide text-[#702900]/80">
                  {t.sourceDetailPage.sections.sourceId}
                </h2>
                <p className="mt-2 font-mono text-sm font-bold text-[#702900]">{source.sourceId}</p>
              </div>
              <div className="rounded-lg border border-[#F7E5D2] bg-white p-5 shadow-xs">
                <h2 className="text-xs font-semibold uppercase tracking-wide text-[#702900]/80">
                  {t.sourceDetailPage.sections.sourceType}
                </h2>
                <p className="mt-2 text-sm font-medium text-[#702900]">{source.sourceType}</p>
              </div>
              <div className="rounded-lg border border-[#F7E5D2] bg-white p-5 shadow-xs">
                <h2 className="text-xs font-semibold uppercase tracking-wide text-[#702900]/80">
                  {t.sourceDetailPage.sections.location}
                </h2>
                <p className="mt-2 text-sm font-medium text-[#702900]">
                  {[source.village, source.gramPanchayat, source.block, source.district]
                    .filter(Boolean)
                    .join(', ')}
                </p>
              </div>
              <div className="rounded-lg border border-[#F7E5D2] bg-white p-5 shadow-xs">
                <h2 className="text-xs font-semibold uppercase tracking-wide text-[#702900]/80">
                  {t.sourceDetailPage.sections.coordinates}
                </h2>
                <p className="mt-2 font-mono text-sm text-[#702900]">
                  {source.location?.coordinates
                    ? `${formatCoordinates(source.location.coordinates[1], source.location.coordinates[0])} (${source.locationVisibility})`
                    : `Restricted (${source.locationVisibility})`}
                </p>
              </div>
              <div className="rounded-lg border border-[#F7E5D2] bg-white p-5 shadow-xs">
                <h2 className="text-xs font-semibold uppercase tracking-wide text-[#702900]/80">
                  {t.sourceDetailPage.sections.verificationStatus}
                </h2>
                <p className="mt-2 text-sm font-semibold text-[#702900]">
                  {source.identityVerificationStatus}
                </p>
              </div>
            </div>

            <section className="rounded-lg border border-[#F7E5D2] bg-white p-6 shadow-xs space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base font-bold text-[#702900]">
                  {t.sourceDetailPage.sections.testingHistory} ({tests.length})
                </h2>
                <Link
                  to={`/sources/${encodeURIComponent(source.sourceId)}/history`}
                  className="text-xs font-semibold text-[#D95A00] hover:text-[#702900]"
                >
                  Open Full Testing History &amp; Timeline →
                </Link>
              </div>
              {tests.length === 0 ? (
                <p className="text-sm text-[#702900]/80">
                  No verified laboratory test records are linked to this source yet.
                </p>
              ) : (
                tests.map((test) => (
                  <div key={test.testId} className="rounded-md border border-[#F7E5D2] bg-[#F7E5D2]/50 p-4 space-y-2">
                    <div className="flex flex-wrap justify-between gap-2 text-xs">
                      <span className="font-mono font-bold text-[#702900]">{test.testId}</span>
                      <span className="text-[#702900]/80">
                        Collected: {formatRecordDate(test.collectionDate)} • Lab: {test.laboratoryId}
                      </span>
                    </div>
                    <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                      {test.measurements.map((m) => (
                        <div key={m.parameter} className="rounded bg-white px-3 py-2 text-xs border border-[#F7E5D2]">
                          <span className="text-[#702900]/80">{m.parameter}: </span>
                          <span className="font-mono font-bold text-[#702900]">
                            {m.originalValue} {m.originalUnit}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </section>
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
