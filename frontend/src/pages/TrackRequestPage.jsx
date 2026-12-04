import { Search } from 'lucide-react';
import { useState } from 'react';
import { Disclaimer } from '../components/common/Disclaimer';
import { Container } from '../components/ui/Container';
import { PrimaryButton } from '../components/ui/PrimaryButton';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useLanguage } from '../hooks/useLanguage';
import { waterSafeApi } from '../services/waterSafeApi';
import { formatRecordDate } from '../utils/map/mapFormatting';

export function TrackRequestPage() {
  const { t } = useLanguage();
  useDocumentTitle('Track Submission');

  const [kind, setKind] = useState('community');
  const [referenceId, setReferenceId] = useState('');
  const [token, setToken] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  const handleLookup = async (e) => {
    e.preventDefault();
    setError('');
    setResult(null);
    setLoading(true);
    try {
      const res =
        kind === 'community'
          ? await waterSafeApi.trackCommunityReport(referenceId.trim(), token.trim())
          : await waterSafeApi.trackTestingRequest(referenceId.trim(), token.trim());
      setResult(res.data);
    } catch (err) {
      setError(err.message || 'Unable to retrieve status.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="py-10 sm:py-12">
      <Container className="space-y-6">
        <div className="max-w-3xl">
          <h1 className="text-2xl font-bold text-[#702900] sm:text-3xl">
            {t.community.trackTitle}
          </h1>
          <p className="mt-2 text-sm text-[#702900]/80">{t.community.trackSubtitle}</p>
        </div>

        <form onSubmit={handleLookup} className="rounded-lg border border-[#F7E5D2] bg-white p-6 shadow-xs space-y-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="trk-kind" className="block text-xs font-semibold text-[#702900]">
                Submission Type
              </label>
              <select
                id="trk-kind"
                value={kind}
                onChange={(e) => setKind(e.target.value)}
                className="mt-1 w-full rounded border border-[#F7E5D2] px-3 py-2 text-sm"
              >
                <option value="community">Community Observation (WS-CASE-...)</option>
                <option value="testing">Testing Enquiry (WS-TST-...)</option>
              </select>
            </div>
            <div>
              <label htmlFor="trk-id" className="block text-xs font-semibold text-[#702900]">
                Case / Request Reference *
              </label>
              <input
                id="trk-id"
                required
                value={referenceId}
                onChange={(e) => setReferenceId(e.target.value)}
                placeholder="WS-CASE-2026-..."
                className="mt-1 w-full rounded border border-[#F7E5D2] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="trk-token" className="block text-xs font-semibold text-[#702900]">
                Private Tracking Token *
              </label>
              <input
                id="trk-token"
                required
                value={token}
                onChange={(e) => setToken(e.target.value)}
                placeholder="32-character token"
                className="mt-1 w-full rounded border border-[#F7E5D2] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <PrimaryButton type="submit" disabled={loading}>
            <Search className="h-4 w-4" aria-hidden="true" />
            {loading ? 'Checking…' : 'Check Status'}
          </PrimaryButton>
        </form>

        {error && (
          <div role="alert" className="rounded border border-[#D95A00] bg-[#F7E5D2] p-4 text-xs text-[#702900]">
            {error}
          </div>
        )}

        {result && (
          <div className="rounded-lg border border-[#F7E5D2] bg-white p-6 shadow-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F7E5D2] pb-3">
              <span className="font-mono text-base font-bold text-[#702900]">
                {result.caseId || result.requestId}
              </span>
              <span className="rounded bg-[#F7E5D2]/50 px-2.5 py-1 text-xs font-semibold text-[#702900] border border-[#F7E5D2]">
                WaterSafe Status: {result.waterSafeStatus || result.requestStatus}
              </span>
            </div>

            {result.externalReferenceVerification === 'user_provided_unverified' && (
              <p className="rounded border border-[#F5A000] bg-[#F7E5D2] px-3 py-2 text-xs text-[#702900]">
                User-provided external reference – not independently verified (Ref:{' '}
                <span className="font-mono">{result.externalSystemReference?.referenceNumber}</span>)
              </p>
            )}

            <div className="space-y-2">
              <h2 className="text-xs font-semibold uppercase tracking-wide text-[#702900]/80">
                Public Progress Timeline
              </h2>
              {(result.events || []).map((ev) => (
                <div key={ev.eventId} className="rounded border border-[#F7E5D2] bg-[#F7E5D2]/50 p-3 text-xs">
                  <span className="font-semibold text-[#702900]">{ev.eventType}</span> •{' '}
                  <span className="text-[#702900]/80">{formatRecordDate(ev.timestamp)}</span>
                  <p className="mt-1 text-[#702900]">{ev.publicSummary}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        <Disclaimer
          title="Tracking Token Security Notice"
          text="Your private tracking token is hashed on the server. Losing the token may prevent status access. WaterSafe status reflects internal review only—not an official government response."
          variant="info"
        />
      </Container>
    </div>
  );
}
