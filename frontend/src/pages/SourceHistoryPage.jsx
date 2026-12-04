import { AlertTriangle, ArrowLeft, Calendar, FileText, Loader2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router';
import { Disclaimer } from '../components/common/Disclaimer';
import { EmptyState } from '../components/common/EmptyState';
import { Container } from '../components/ui/Container';
import { PrimaryButton } from '../components/ui/PrimaryButton';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { waterSafeApi } from '../services/waterSafeApi';
import { formatRecordDate } from '../utils/map/mapFormatting';

export function SourceHistoryPage() {
  const { sourceId } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedParam, setSelectedParam] = useState('');

  useDocumentTitle(`Testing History (${sourceId})`);

  useEffect(() => {
    let active = true;
    waterSafeApi
      .getSourceHistory(sourceId)
      .then((res) => {
        if (active) {
          setData(res.data);
          setError(null);
        }
      })
      .catch((err) => {
        if (active) setError(err);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [sourceId]);

  const history = useMemo(() => data?.history || [], [data]);

  const parameterOptions = useMemo(() => {
    const set = new Set();
    history.forEach((t) => {
      (t.measurements || []).forEach((m) => set.add(m.parameter));
    });
    return Array.from(set).sort();
  }, [history]);

  const activeParam = selectedParam || parameterOptions[0] || '';

  // Extract genuine numeric points sorted oldest -> newest (no interpolation for missing tests)
  const chartPoints = useMemo(() => {
    if (!activeParam) return [];
    return [...history]
      .sort((a, b) => new Date(a.collectionDate) - new Date(b.collectionDate))
      .map((t) => {
        const m = (t.measurements || []).find((x) => x.parameter === activeParam);
        if (!m || typeof m.numericValue !== 'number') return null;
        return {
          testId: t.testId,
          date: formatRecordDate(t.collectionDate),
          value: m.numericValue,
          unit: m.originalUnit,
        };
      })
      .filter(Boolean);
  }, [history, activeParam]);

  return (
    <div className="py-10 sm:py-12">
      <Container className="space-y-6">
        <div>
          <Link
            to={`/sources/${encodeURIComponent(sourceId)}`}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#D95A00] hover:text-[#702900]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to Source Record
          </Link>
          <h1 className="mt-3 text-2xl font-bold text-[#702900] sm:text-3xl">
            Testing History Timeline: <span className="font-mono text-[#D95A00]">{sourceId}</span>
          </h1>
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-2 rounded-lg border border-[#F7E5D2] bg-white p-10 text-sm text-[#702900]/80">
            <Loader2 className="h-5 w-5 animate-spin text-[#D95A00]" aria-hidden="true" />
            Loading testing history…
          </div>
        ) : error ? (
          <div role="alert" className="rounded-lg border border-[#F5A000] bg-[#F7E5D2] p-6 text-sm">
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="mt-0.5 h-5 w-5 text-[#702900]" aria-hidden="true" />
              <div>
                <p className="font-semibold text-[#702900]">Unable to load testing history</p>
                <p className="mt-1 text-xs text-[#702900]/80">{error.message}</p>
              </div>
            </div>
          </div>
        ) : history.length === 0 ? (
          <EmptyState
            icon={FileText}
            title="No verified laboratory testing history"
            description="No verified laboratory test records exist for this drinking-water source yet."
            action={<PrimaryButton to="/sources">Browse Sources</PrimaryButton>}
          />
        ) : (
          <div className="space-y-6">
            {/* Latest Available Laboratory Report */}
            {data.latestTest && (
              <section className="rounded-lg border border-[#D95A00]/40 bg-white p-6 shadow-xs space-y-2">
                <h2 className="text-sm font-bold uppercase tracking-wide text-[#702900]">
                  Latest Available Laboratory Report
                </h2>
                <p className="text-xs text-[#702900]">
                  Water quality was assessed in the submitted sample on{' '}
                  <span className="font-semibold">{formatRecordDate(data.latestTest.collectionDate)}</span>.
                  This record does not establish current water quality.
                </p>
                <div className="flex flex-wrap gap-4 pt-1 text-xs text-[#702900]/80">
                  <span>Test ID: <span className="font-mono text-[#702900]">{data.latestTest.testId}</span></span>
                  <span>Laboratory: {data.latestTest.laboratoryId}</span>
                  <span>Verification: {data.latestTest.verificationStatus}</span>
                </div>
              </section>
            )}

            {/* Gap-aware Parameter Chart */}
            {parameterOptions.length > 0 && (
              <section className="rounded-lg border border-[#F7E5D2] bg-white p-6 shadow-xs space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-sm font-bold text-[#702900]">
                    Parameter Observations (Discrete Measurements — No Interpolation)
                  </h2>
                  <select
                    aria-label="Filter parameter"
                    value={activeParam}
                    onChange={(e) => setSelectedParam(e.target.value)}
                    className="rounded-md border border-[#F7E5D2] bg-[#F7E5D2]/50 px-3 py-1.5 text-xs font-semibold text-[#702900]"
                  >
                    {parameterOptions.map((p) => (
                      <option key={p} value={p}>{p}</option>
                    ))}
                  </select>
                </div>

                {chartPoints.length === 0 ? (
                  <p className="text-xs text-[#702900]/80">No numeric measurements recorded for {activeParam}.</p>
                ) : (
                  <div className="space-y-2">
                    {chartPoints.map((pt) => (
                      <div key={pt.testId} className="flex items-center justify-between rounded border border-[#F7E5D2] bg-[#F7E5D2]/50 px-3 py-2 text-xs">
                        <span className="font-medium text-[#702900]">{pt.date}</span>
                        <span className="font-mono font-bold text-[#702900]">{pt.value} {pt.unit}</span>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            )}

            {/* Chronological Timeline */}
            <section className="space-y-3">
              <h2 className="text-base font-bold text-[#702900]">Chronological Timeline</h2>
              {history.map((test) => (
                <div key={test.testId} className="rounded-lg border border-[#F7E5D2] bg-white p-5 shadow-xs space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#702900]">
                      <Calendar className="h-4 w-4 text-[#D95A00]" aria-hidden="true" />
                      <span>Sampled: {formatRecordDate(test.collectionDate)}</span>
                      {test.sampleId && <span className="font-mono text-[#702900]/80">• {test.sampleId}</span>}
                    </div>
                    <Link
                      to={`/tests/${encodeURIComponent(test.testId)}`}
                      className="text-xs font-semibold text-[#D95A00] hover:text-[#702900]"
                    >
                      Open Test Record →
                    </Link>
                  </div>
                  <p className="text-xs text-[#702900]/80">
                    Lab: {test.laboratoryId} • Verification: {test.verificationStatus}
                  </p>
                </div>
              ))}
            </section>
          </div>
        )}

        <Disclaimer title="Historical Data Limitation" text={data?.disclaimer || 'Historical laboratory results do not certify current drinking-water safety.'} variant="warning" />
      </Container>
    </div>
  );
}
