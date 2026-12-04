import { CheckCircle2, ExternalLink, FlaskConical, Send } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { Disclaimer } from '../components/common/Disclaimer';
import { Container } from '../components/ui/Container';
import { PrimaryButton } from '../components/ui/PrimaryButton';
import { WEST_BENGAL_DISTRICTS } from '../data/districts';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useLanguage } from '../hooks/useLanguage';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { waterSafeApi } from '../services/waterSafeApi';

const WQMIS_STEPS = [
  'Find the appropriate testing laboratory or official testing facility.',
  'Review its available services and charges where verified.',
  'Access the official JJM WQMIS public-user facility.',
  'Follow its current sample-registration process.',
  'Obtain the official sample reference.',
  'Follow the laboratory’s instructions for actual sample submission.',
  'Obtain the official test report.',
  'Keep the report for future reference.',
];

export function RequestTestingPage() {
  const { language, t } = useLanguage();
  const isOnline = useOnlineStatus();
  useDocumentTitle('Water-Testing Assistance & WQMIS');

  const [labs, setLabs] = useState([]);
  const [districtFilter, setDistrictFilter] = useState('');
  const [form, setForm] = useState({
    district: '',
    block: '',
    village: '',
    sourceId: '',
    sourceCategory: 'public_tube_well',
    informationRequested: '',
    contactEmail: '',
    externalRefNumber: '',
    externalLabName: '',
    privacyAcknowledged: false,
  });

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmation, setConfirmation] = useState(null);

  useEffect(() => {
    waterSafeApi
      .listLaboratories(districtFilter ? { district: districtFilter } : {})
      .then((res) => setLabs(res.data || []))
      .catch(() => setLabs([]));
  }, [districtFilter]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!isOnline) {
      setError(t.offline.submissionBlockedOffline);
      return;
    }
    setSubmitting(true);
    try {
      const payload = {
        district: form.district,
        block: form.block.trim(),
        village: form.village.trim(),
        sourceId: form.sourceId.trim(),
        sourceCategory: form.sourceCategory,
        informationRequested: form.informationRequested.trim(),
        preferredLanguage: language,
        contactEmail: form.contactEmail.trim(),
        privacyAcknowledged: form.privacyAcknowledged,
        ...(form.externalRefNumber.trim()
          ? {
              externalSystemReference: {
                systemName: 'JJM WQMIS',
                referenceNumber: form.externalRefNumber.trim(),
                laboratoryName: form.externalLabName.trim(),
              },
            }
          : {}),
      };
      const res = await waterSafeApi.submitTestingRequest(payload);
      setConfirmation(res.data);
    } catch (err) {
      setError(err.message || 'Unable to submit testing enquiry.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="py-10 sm:py-12">
      <Container className="space-y-8">
        <div className="max-w-3xl">
          <h1 className="text-2xl font-bold text-[#702900] sm:text-3xl">
            {t.community.testingTitle}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#702900]/80 sm:text-base">
            {t.community.testingSubtitle}
          </p>
        </div>

        {/* Official JJM WQMIS Pathway */}
        <section className="rounded-lg border border-[#D95A00]/40 bg-white p-6 shadow-xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-[#702900]">
                Official Jal Jeevan Mission (WQMIS) Testing Pathway
              </h2>
              <p className="mt-1 text-xs text-[#702900]/80">
                WaterSafe Connect does not perform laboratory bookings or replace JJM WQMIS. Use the official portal below to register public water samples.
              </p>
            </div>
            <a
              href="https://ejalshakti.gov.in/WQMIS/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-md bg-[#D95A00] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#702900]"
            >
              {t.community.openWqmisBtn}
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>

          <ol className="grid gap-2.5 sm:grid-cols-2 text-xs text-[#702900]">
            {WQMIS_STEPS.map((step, i) => (
              <li key={step} className="rounded border border-[#F7E5D2] bg-[#F7E5D2]/50 p-3">
                <span className="font-mono font-bold text-[#702900] mr-1.5">
                  0{i + 1}.
                </span>
                {step}
              </li>
            ))}
          </ol>

          <p className="text-xs text-[#702900]/80">
            Official user manual:{' '}
            <a
              href="https://ejalshakti.gov.in/WQMIS/Home/DownloadUserManualPDF"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[#702900] underline"
            >
              JJM WQMIS User Manual (PDF) ↗
            </a>
          </p>
        </section>

        {/* Verified Lab Lookup */}
        <section className="rounded-lg border border-[#F7E5D2] bg-white p-6 shadow-xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <FlaskConical className="h-4 w-4 text-[#702900]" aria-hidden="true" />
              <h2 className="text-base font-bold text-[#702900]">
                Verified Laboratories in Directory ({labs.length})
              </h2>
            </div>
            <select
              aria-label="Filter labs by district"
              value={districtFilter}
              onChange={(e) => setDistrictFilter(e.target.value)}
              className="rounded border border-[#F7E5D2] px-3 py-1.5 text-xs"
            >
              <option value="">All Districts</option>
              {WEST_BENGAL_DISTRICTS.map((d) => (
                <option key={d.value} value={d.value}>
                  {d.en}
                </option>
              ))}
            </select>
          </div>
          {labs.length === 0 ? (
            <p className="text-xs text-[#702900]/80">
              No verified laboratories are currently imported for this filter. Please check JJM WQMIS or NABL directory for official facilities.
            </p>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {labs.map((l) => (
                <div key={l.laboratoryId} className="rounded border border-[#F7E5D2] p-3 text-xs">
                  <Link to={`/laboratories/${encodeURIComponent(l.laboratoryId)}`} className="font-bold text-[#702900] hover:underline">
                    {l.name}
                  </Link>
                  <p className="text-[#702900]/80">{l.district}</p>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* WaterSafe Testing Assistance Enquiry Form */}
        {confirmation ? (
          <div className="rounded-lg border border-[#F5A000] bg-white p-6 shadow-xs space-y-3">
            <div className="flex items-center gap-2 text-[#702900]">
              <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
              <h2 className="text-lg font-bold">Testing Enquiry Recorded</h2>
            </div>
            <p className="text-xs text-[#702900]/80">
              This is a WaterSafe Connect information enquiry—not a laboratory booking.
            </p>
            <div className="grid gap-3 rounded bg-[#F7E5D2]/50 p-4 text-xs sm:grid-cols-2 border border-[#F7E5D2]">
              <div>
                <span className="font-semibold text-[#702900]/80">Request Reference:</span>
                <p className="font-mono font-bold text-[#702900]">{confirmation.requestId}</p>
              </div>
              <div>
                <span className="font-semibold text-[#702900]/80">Private Tracking Token:</span>
                <p className="break-all font-mono font-bold text-[#702900]">
                  {confirmation.trackingToken}
                </p>
              </div>
            </div>
            <PrimaryButton to="/track-request">Track Request Status</PrimaryButton>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="rounded-lg border border-[#F7E5D2] bg-white p-6 shadow-xs space-y-4">
            <h2 className="text-base font-bold text-[#702900]">
              WaterSafe Testing-Assistance Enquiry (or Record External Reference)
            </h2>
            {error && <div role="alert" className="rounded bg-[#F7E5D2] border border-[#D95A00] p-3 text-xs text-[#702900]">{error}</div>}

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="tr-district" className="block text-xs font-semibold text-[#702900]">District *</label>
                <select
                  id="tr-district"
                  required
                  value={form.district}
                  onChange={(e) => setForm({ ...form, district: e.target.value })}
                  className="mt-1 w-full rounded border border-[#F7E5D2] px-3 py-2 text-sm"
                >
                  <option value="">Select District</option>
                  {WEST_BENGAL_DISTRICTS.map((d) => (
                    <option key={d.value} value={d.value}>{d.en}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="tr-block" className="block text-xs font-semibold text-[#702900]">Block / Municipality</label>
                <input
                  id="tr-block"
                  value={form.block}
                  onChange={(e) => setForm({ ...form, block: e.target.value })}
                  className="mt-1 w-full rounded border border-[#F7E5D2] px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label htmlFor="tr-info" className="block text-xs font-semibold text-[#702900]">
                Information Requested *
              </label>
              <textarea
                id="tr-info"
                required
                minLength={5}
                rows={3}
                value={form.informationRequested}
                onChange={(e) => setForm({ ...form, informationRequested: e.target.value })}
                placeholder="Describe what guidance you need on accessing water testing…"
                className="mt-1 w-full rounded border border-[#F7E5D2] px-3 py-2 text-sm"
              />
            </div>

            <div className="rounded-md border border-[#F7E5D2] bg-[#F7E5D2]/50 p-4 space-y-3">
              <p className="text-xs font-semibold text-[#702900]">
                Optional: Record an Existing Official Sample Reference (e.g., from JJM WQMIS)
              </p>
              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  placeholder="External Reference Number (optional)"
                  value={form.externalRefNumber}
                  onChange={(e) => setForm({ ...form, externalRefNumber: e.target.value })}
                  className="rounded border border-[#F7E5D2] bg-white px-3 py-2 text-xs"
                />
                <input
                  placeholder="Laboratory Name (optional)"
                  value={form.externalLabName}
                  onChange={(e) => setForm({ ...form, externalLabName: e.target.value })}
                  className="rounded border border-[#F7E5D2] bg-white px-3 py-2 text-xs"
                />
              </div>
              <p className="text-[11px] text-[#702900]/80">
                User-provided external references are labelled &quot;not independently verified&quot; until documentary evidence is checked.
              </p>
            </div>

            <label className="flex items-start gap-2 text-xs text-[#702900]">
              <input
                type="checkbox"
                required
                checked={form.privacyAcknowledged}
                onChange={(e) => setForm({ ...form, privacyAcknowledged: e.target.checked })}
                className="mt-0.5"
              />
              <span>I understand this is a WaterSafe information enquiry, not a laboratory booking.</span>
            </label>

            <PrimaryButton type="submit" disabled={submitting}>
              <Send className="h-4 w-4" aria-hidden="true" />
              {submitting ? 'Submitting…' : 'Submit Testing Enquiry'}
            </PrimaryButton>
          </form>
        )}

        <Disclaimer
          title="No Unverified Sample Handling Instructions"
          text="Actual water sample collection, preservation, and transport must follow the instructions of the selected accredited laboratory and official guidelines."
          variant="info"
        />
      </Container>
    </div>
  );
}
