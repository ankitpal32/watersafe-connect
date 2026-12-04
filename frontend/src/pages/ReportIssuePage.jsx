import { CheckCircle2, Send } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router';
import { Disclaimer } from '../components/common/Disclaimer';
import { Container } from '../components/ui/Container';
import { PrimaryButton } from '../components/ui/PrimaryButton';
import { WEST_BENGAL_DISTRICTS } from '../data/districts';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useLanguage } from '../hooks/useLanguage';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { waterSafeApi } from '../services/waterSafeApi';

const REPORT_CATEGORY_GROUPS = [
  {
    group: 'Source Functionality',
    items: [
      { value: 'source_not_functioning', label: 'Source not functioning' },
      { value: 'damaged_infrastructure', label: 'Damaged infrastructure' },
      { value: 'water_supply_unavailable', label: 'Water supply unavailable' },
      { value: 'source_inaccessible', label: 'Source inaccessible' },
      { value: 'source_identification_missing', label: 'Source identification missing' },
    ],
  },
  {
    group: 'Information Issues',
    items: [
      { value: 'incorrect_source_information', label: 'Incorrect source information' },
      { value: 'missing_location_information', label: 'Missing location information' },
      { value: 'incorrect_lab_report_association', label: 'Incorrect laboratory report association' },
      { value: 'outdated_source_information', label: 'Outdated source information' },
    ],
  },
  {
    group: 'Possible Water-Quality Concerns (Observation Only)',
    items: [
      { value: 'unusual_appearance_reported', label: 'Unusual appearance reported' },
      { value: 'unusual_smell_reported', label: 'Unusual smell reported' },
      { value: 'unusual_taste_reported', label: 'Unusual taste reported' },
      { value: 'possible_contamination_concern', label: 'Possible contamination concern' },
      { value: 'other_observation', label: 'Other observation requiring review' },
    ],
  },
];

export function ReportIssuePage() {
  const { language, t } = useLanguage();
  const isOnline = useOnlineStatus();
  useDocumentTitle('Report Water-Source Observation');

  const [form, setForm] = useState({
    sourceId: '',
    sourceType: 'public_tube_well',
    district: '',
    block: '',
    village: '',
    reportCategory: 'source_not_functioning',
    observationDate: '',
    description: '',
    observationDuration: 'ongoing',
    contactEmail: '',
    privacyAcknowledged: false,
  });

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmation, setConfirmation] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!isOnline) {
      setError(t.offline.submissionBlockedOffline);
      return;
    }
    setSubmitting(true);
    try {
      const res = await waterSafeApi.submitCommunityReport({
        reportCategory: form.reportCategory,
        sourceId: form.sourceId.trim(),
        sourceType: form.sourceType,
        administrativeArea: {
          district: form.district,
          block: form.block.trim(),
          village: form.village.trim(),
        },
        observationDate: form.observationDate || undefined,
        description: form.description.trim(),
        observationDuration: form.observationDuration,
        language,
        contactEmail: form.contactEmail.trim(),
        privacyAcknowledged: form.privacyAcknowledged,
      });
      setConfirmation(res.data);
    } catch (err) {
      setError(err.message || 'Unable to submit observation.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="py-10 sm:py-12">
      <Container className="space-y-6">
        <div className="max-w-3xl">
          <h1 className="text-2xl font-bold text-[#702900] sm:text-3xl">
            {t.community.reportTitle}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#702900]/80 sm:text-base">
            {t.community.reportSubtitle}
          </p>
        </div>

        <Disclaimer
          title="Observation ≠ Laboratory Result"
          text="Appearance, smell, or taste cannot establish chemical or microbiological safety (such as Arsenic or E. coli). This form submits a WaterSafe moderation observation—not an official government grievance."
          variant="warning"
        />

        {confirmation ? (
          <div className="rounded-lg border border-[#F5A000] bg-white p-6 shadow-xs space-y-4">
            <div className="flex items-center gap-2 text-[#702900]">
              <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
              <h2 className="text-lg font-bold">Observation Submitted</h2>
            </div>
            <div className="grid gap-3 rounded-md border border-[#F7E5D2] bg-[#F7E5D2]/50 p-4 text-xs sm:grid-cols-2">
              <div>
                <span className="font-semibold text-[#702900]/80">Case Reference:</span>
                <p className="mt-0.5 font-mono text-sm font-bold text-[#702900]">
                  {confirmation.caseId}
                </p>
              </div>
              <div>
                <span className="font-semibold text-[#702900]/80">
                  Private Tracking Token (Save Now):
                </span>
                <p className="mt-0.5 break-all font-mono text-sm font-bold text-[#702900]">
                  {confirmation.trackingToken}
                </p>
              </div>
              <div>
                <span className="font-semibold text-[#702900]/80">Initial Status:</span>{' '}
                {confirmation.submissionStatus}
              </div>
            </div>
            <p className="text-xs text-[#702900]/80">{confirmation.nextStageNote}</p>
            <div className="flex flex-wrap gap-3">
              <PrimaryButton to="/track-request">Track Your Submission</PrimaryButton>
              <Link
                to="/request-testing"
                className="inline-flex items-center text-xs font-semibold text-[#702900] hover:underline"
              >
                Need laboratory water testing? View Official WQMIS Pathway →
              </Link>
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="rounded-lg border border-[#F7E5D2] bg-white p-6 shadow-xs space-y-5"
          >
            {error && (
              <div role="alert" className="rounded border border-[#D95A00] bg-[#F7E5D2] p-3 text-xs text-[#702900]">
                {error}
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="cr-category" className="block text-xs font-semibold text-[#702900]">
                  Issue Category *
                </label>
                <select
                  id="cr-category"
                  value={form.reportCategory}
                  onChange={(e) => setForm({ ...form, reportCategory: e.target.value })}
                  className="mt-1 w-full rounded-md border border-[#F7E5D2] px-3 py-2 text-sm"
                >
                  {REPORT_CATEGORY_GROUPS.map((grp) => (
                    <optgroup key={grp.group} label={grp.group}>
                      {grp.items.map((it) => (
                        <option key={it.value} value={it.value}>
                          {it.label}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="cr-source-id" className="block text-xs font-semibold text-[#702900]">
                  Existing WaterSafe Source ID (optional)
                </label>
                <input
                  id="cr-source-id"
                  type="text"
                  placeholder="e.g., WSC-NAD-001"
                  value={form.sourceId}
                  onChange={(e) => setForm({ ...form, sourceId: e.target.value })}
                  className="mt-1 w-full rounded-md border border-[#F7E5D2] px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label htmlFor="cr-district" className="block text-xs font-semibold text-[#702900]">
                  District *
                </label>
                <select
                  id="cr-district"
                  required
                  value={form.district}
                  onChange={(e) => setForm({ ...form, district: e.target.value })}
                  className="mt-1 w-full rounded-md border border-[#F7E5D2] px-3 py-2 text-sm"
                >
                  <option value="">Select District</option>
                  {WEST_BENGAL_DISTRICTS.map((d) => (
                    <option key={d.value} value={d.value}>
                      {d.en}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="cr-block" className="block text-xs font-semibold text-[#702900]">
                  Block / Municipality
                </label>
                <input
                  id="cr-block"
                  type="text"
                  value={form.block}
                  onChange={(e) => setForm({ ...form, block: e.target.value })}
                  className="mt-1 w-full rounded-md border border-[#F7E5D2] px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label htmlFor="cr-village" className="block text-xs font-semibold text-[#702900]">
                  Village or Locality
                </label>
                <input
                  id="cr-village"
                  type="text"
                  value={form.village}
                  onChange={(e) => setForm({ ...form, village: e.target.value })}
                  className="mt-1 w-full rounded-md border border-[#F7E5D2] px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label htmlFor="cr-obs-date" className="block text-xs font-semibold text-[#702900]">
                  Observation Date (optional)
                </label>
                <input
                  id="cr-obs-date"
                  type="date"
                  value={form.observationDate}
                  onChange={(e) => setForm({ ...form, observationDate: e.target.value })}
                  className="mt-1 w-full rounded-md border border-[#F7E5D2] px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label htmlFor="cr-desc" className="block text-xs font-semibold text-[#702900]">
                Short Description * (no personal household details or Aadhaar)
              </label>
              <textarea
                id="cr-desc"
                required
                minLength={10}
                maxLength={1000}
                rows={4}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Describe the public water-source issue or observation clearly…"
                className="mt-1 w-full rounded-md border border-[#F7E5D2] px-3 py-2 text-sm"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="cr-duration" className="block text-xs font-semibold text-[#702900]">
                  Observation Status
                </label>
                <select
                  id="cr-duration"
                  value={form.observationDuration}
                  onChange={(e) => setForm({ ...form, observationDuration: e.target.value })}
                  className="mt-1 w-full rounded-md border border-[#F7E5D2] px-3 py-2 text-sm"
                >
                  <option value="ongoing">Ongoing</option>
                  <option value="historical">Historical</option>
                </select>
              </div>
              <div>
                <label htmlFor="cr-email" className="block text-xs font-semibold text-[#702900]">
                  Optional Contact Email (never published)
                </label>
                <input
                  id="cr-email"
                  type="email"
                  value={form.contactEmail}
                  onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
                  className="mt-1 w-full rounded-md border border-[#F7E5D2] px-3 py-2 text-sm"
                />
              </div>
            </div>

            <label className="flex items-start gap-2 text-xs text-[#702900]">
              <input
                type="checkbox"
                required
                checked={form.privacyAcknowledged}
                onChange={(e) => setForm({ ...form, privacyAcknowledged: e.target.checked })}
                className="mt-0.5"
              />
              <span>
                I acknowledge the{' '}
                <Link to="/community-guidelines" className="font-semibold text-[#702900] underline">
                  Privacy &amp; Community Guidelines
                </Link>{' '}
                and understand this is an observation for moderation, not a government complaint or lab test.
              </span>
            </label>

            <PrimaryButton type="submit" disabled={submitting}>
              <Send className="h-4 w-4" aria-hidden="true" />
              {submitting ? 'Submitting…' : 'Submit Observation'}
            </PrimaryButton>
          </form>
        )}
      </Container>
    </div>
  );
}
