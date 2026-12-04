import {
  AlertTriangle,
  ArrowLeft,
  Calendar,
  Download,
  Droplets,
  FlaskConical,
  Loader2,
  ShieldAlert,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import { Disclaimer } from '../components/common/Disclaimer';
import { EmptyState } from '../components/common/EmptyState';
import { Container } from '../components/ui/Container';
import { PrimaryButton } from '../components/ui/PrimaryButton';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useLanguage } from '../hooks/useLanguage';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { waterSafeApi } from '../services/waterSafeApi';
import { formatRecordDate } from '../utils/map/mapFormatting';
import {
  getOfflinePublicSource,
  savePublicSourceOffline,
} from '../utils/offline/offlineSourceStore';

export function PublicSourceQrPage() {
  const { publicCode } = useParams();
  const { t } = useLanguage();
  const isOnline = useOnlineStatus();

  const [payload, setPayload] = useState(null);
  const [history, setHistory] = useState([]);
  const [offlineMeta, setOfflineMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useDocumentTitle('Public Water-Source Information');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    setOfflineMeta(null);

    if (!isOnline) {
      const saved = getOfflinePublicSource(publicCode);
      if (saved) {
        setPayload({ active: true, ...saved.payload });
        setOfflineMeta({ retrievedAt: saved.retrievedAt });
      } else {
        setError(new Error(t.offline.offlineWithoutData));
      }
      setLoading(false);
      return () => {
        active = false;
      };
    }

    waterSafeApi
      .getPublicSourceByCode(publicCode)
      .then(async (res) => {
        if (!active) return;
        setPayload(res);
        if (res.active) {
          savePublicSourceOffline(publicCode, res);
          const histRes = await waterSafeApi
            .getPublicSourceHistoryByCode(publicCode)
            .catch(() => ({ data: [] }));
          if (active) setHistory(histRes.data || []);
        }
      })
      .catch((err) => {
        if (!active) return;
        const saved = getOfflinePublicSource(publicCode);
        if (saved && err.code === 'NETWORK_UNAVAILABLE') {
          setPayload({ active: true, ...saved.payload });
          setOfflineMeta({ retrievedAt: saved.retrievedAt });
        } else {
          setError(err);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [publicCode, isOnline, t.offline.offlineWithoutData]);

  return (
    <div className="py-8 sm:py-10">
      <Container className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-2 rounded-md border border-[#F7E5D2] bg-white px-3 py-1 text-xs font-semibold text-[#702900]">
            <Droplets className="h-3.5 w-3.5 text-[#702900]" aria-hidden="true" />
            {t.qrPublic.badge}
          </span>
          <Link
            to="/sources"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#702900] hover:text-[#702900]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            {t.nav.sources}
          </Link>
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-2 rounded-lg border border-[#F7E5D2] bg-white p-10 text-sm text-[#702900]/80">
            <Loader2 className="h-5 w-5 animate-spin text-[#702900]" aria-hidden="true" />
            Loading public source information…
          </div>
        ) : error ? (
          <EmptyState
            icon={ShieldAlert}
            title={t.qrPublic.notFoundTitle}
            description={error.message || t.qrPublic.notFoundText}
            action={<PrimaryButton to="/sources">{t.nav.sources}</PrimaryButton>}
          />
        ) : payload && !payload.active ? (
          <EmptyState
            icon={AlertTriangle}
            title={t.qrPublic.inactiveTitle}
            description={payload.message}
            action={<PrimaryButton to="/sources">{t.nav.sources}</PrimaryButton>}
          />
        ) : payload?.source ? (
          <div className="space-y-6">
            {offlineMeta && (
              <div role="status" className="rounded-lg border border-[#F5A000] bg-[#F7E5D2] p-4 text-xs text-[#702900] space-y-1">
                <p className="font-bold text-[#702900]">
                  {t.offline.savedCopyBadge} • {t.offline.retrievedOn}:{' '}
                  {new Date(offlineMeta.retrievedAt).toLocaleString()}
                </p>
                <p>{t.offline.offlineStaleNotice}</p>
              </div>
            )}

            {/* Source Identity */}
            <section className="rounded-lg border border-[#F7E5D2] bg-white p-6 shadow-xs space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-xs font-bold text-[#702900]">
                  {payload.source.sourceId}
                </span>
                <span className="rounded bg-[#F7E5D2] px-2.5 py-0.5 text-xs font-semibold text-[#702900] border border-[#F5A000]">
                  {payload.source.identityVerificationStatus}
                </span>
              </div>
              <h1 className="text-2xl font-bold text-[#702900]">
                {payload.source.sourceName}
              </h1>
              <p className="text-sm text-[#702900]/80">
                {[
                  payload.source.village,
                  payload.source.gramPanchayat,
                  payload.source.block,
                  payload.source.district,
                ]
                  .filter(Boolean)
                  .join(', ')}{' '}
                • {payload.source.sourceType}
              </p>
            </section>

            {/* Mandatory Safety Information */}
            <Disclaimer
              title={t.qrPublic.safetyNoticeTitle}
              text={t.qrPublic.safetyNoticeText}
              variant="warning"
            />

            {/* Latest Approved Laboratory Record */}
            <section className="rounded-lg border border-[#F7E5D2] bg-white p-6 shadow-xs space-y-4">
              <h2 className="text-base font-bold text-[#702900]">
                {t.qrPublic.latestTestHeading}
              </h2>
              {!payload.latestTest ? (
                <div className="rounded-md border border-dashed border-[#F7E5D2] bg-[#F7E5D2]/50 p-5 text-sm text-[#702900]">
                  <p className="font-semibold">{t.qrPublic.noApprovedTests}</p>
                  <p className="mt-1 text-xs text-[#702900]/80">
                    {t.qrPublic.noApprovedTestsNote}
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="grid gap-3 text-xs sm:grid-cols-4 rounded-md bg-[#F7E5D2]/50 p-3.5 border border-[#F7E5D2]">
                    <div>
                      <span className="font-semibold text-[#702900]/80">Sample Date:</span>{' '}
                      {formatRecordDate(payload.latestTest.collectionDate)}
                    </div>
                    <div>
                      <span className="font-semibold text-[#702900]/80">Test ID:</span>{' '}
                      <span className="font-mono">{payload.latestTest.testId}</span>
                    </div>
                    <div>
                      <span className="font-semibold text-[#702900]/80">Laboratory:</span>{' '}
                      {payload.latestLaboratory?.name || payload.latestTest.laboratoryId}
                    </div>
                    <div>
                      <span className="font-semibold text-[#702900]/80">Verification:</span>{' '}
                      {payload.latestTest.verificationStatus}
                    </div>
                  </div>

                  {/* Parameter-wise Results */}
                  <h3 className="text-xs font-semibold uppercase tracking-wide text-[#702900]/80">
                    {t.qrPublic.parametersHeading}
                  </h3>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {payload.latestTest.measurements.map((m) => (
                      <div
                        key={m.parameter}
                        className="rounded-md border border-[#F7E5D2] p-3.5 text-xs space-y-1"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-[#702900]">{m.parameter}</span>
                          <span className="font-mono font-bold text-[#702900]">
                            {m.originalValue} {m.originalUnit}
                          </span>
                        </div>
                        <p className="text-[#702900]/80">
                          Ref: {m.referenceStandard || 'BIS IS 10500:2012'} •{' '}
                          <span className="font-medium text-[#702900]">
                            {m.interpretationStatus}
                          </span>
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </section>

            {/* Verified Laboratory Information */}
            {payload.latestLaboratory && (
              <section className="rounded-lg border border-[#F7E5D2] bg-white p-6 shadow-xs space-y-2">
                <div className="flex items-center gap-2">
                  <FlaskConical className="h-4 w-4 text-[#702900]" aria-hidden="true" />
                  <h2 className="text-base font-bold text-[#702900]">
                    {t.qrPublic.labHeading}
                  </h2>
                </div>
                <p className="text-sm font-semibold text-[#702900]">
                  {payload.latestLaboratory.name}
                </p>
                <p className="text-xs text-[#702900]/80">
                  {payload.latestLaboratory.address || payload.latestLaboratory.district} •{' '}
                  {payload.latestLaboratory.accreditation?.recognitionType || 'unknown'}
                </p>
              </section>
            )}

            {/* Permitted Reports */}
            {payload.permittedReports?.length > 0 && (
              <section className="rounded-lg border border-[#F7E5D2] bg-white p-6 shadow-xs space-y-3">
                <h2 className="text-base font-bold text-[#702900]">
                  Permitted Laboratory Report Documents
                </h2>
                {payload.permittedReports.map((rep) => (
                  <div
                    key={rep.reportId}
                    className="flex flex-wrap items-center justify-between gap-2 rounded border border-[#F7E5D2] p-3 text-xs"
                  >
                    <span>
                      <span className="font-mono font-bold">{rep.reportId}</span> (rev{' '}
                      {rep.revisionNumber})
                    </span>
                    <a
                      href={waterSafeApi.getReportDownloadUrl(rep.reportId)}
                      className="inline-flex items-center gap-1 font-semibold text-[#702900] hover:underline"
                    >
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      Download PDF
                    </a>
                  </div>
                ))}
              </section>
            )}

            {/* Chronological Testing History */}
            <section className="rounded-lg border border-[#F7E5D2] bg-white p-6 shadow-xs space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base font-bold text-[#702900]">
                  {t.qrPublic.historyHeading} ({history.length})
                </h2>
                <Link
                  to={`/sources/${encodeURIComponent(payload.source.sourceId)}/history`}
                  className="text-xs font-semibold text-[#702900] hover:underline"
                >
                  Open Full Timeline →
                </Link>
              </div>
              {history.length === 0 ? (
                <p className="text-xs text-[#702900]/80">{t.qrPublic.noApprovedTests}</p>
              ) : (
                history.map((h) => (
                  <div
                    key={h.testId}
                    className="flex flex-wrap items-center justify-between gap-2 rounded border border-[#F7E5D2] p-3 text-xs"
                  >
                    <div className="flex items-center gap-2">
                      <Calendar className="h-3.5 w-3.5 text-[#702900]" aria-hidden="true" />
                      <span>{formatRecordDate(h.collectionDate)}</span>
                      <span className="font-mono text-[#702900]/80">{h.testId}</span>
                    </div>
                    <Link
                      to={`/tests/${encodeURIComponent(h.testId)}`}
                      className="font-semibold text-[#702900] hover:underline"
                    >
                      View Details →
                    </Link>
                  </div>
                ))
              )}
            </section>

            {/* Source Administrative History */}
            <section className="rounded-lg border border-[#F7E5D2] bg-white p-5 shadow-xs text-xs text-[#702900]/80 space-y-1">
              <h2 className="font-semibold uppercase text-[#702900]">
                {t.qrPublic.sourceHistoryHeading}
              </h2>
              <p>
                Registered: {formatRecordDate(payload.source.createdAt)} • Verified:{' '}
                {formatRecordDate(payload.source.verifiedAt) || 'Verified'} • Operational Status:{' '}
                {payload.source.operationalStatus}
              </p>
            </section>
          </div>
        ) : null}
      </Container>
    </div>
  );
}
