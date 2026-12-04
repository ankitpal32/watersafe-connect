import { ArrowLeft, BarChart3, RefreshCw } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router';
import { Container } from '../components/ui/Container';
import { SecondaryButton } from '../components/ui/SecondaryButton';
import { useAuth } from '../hooks/useAuth';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { waterSafeApi } from '../services/waterSafeApi';

export function AdminPilotPage() {
  const { user, authLoading } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useDocumentTitle('Pilot Evaluation & Impact Dashboard');

  const loadPilot = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await waterSafeApi.getPilotDashboard();
      setData(res.data);
    } catch (err) {
      setError(err.message || 'Unable to load pilot evaluation metrics.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user) loadPilot();
  }, [user, loadPilot]);

  if (authLoading) return null;
  if (!user) return <Navigate to="/login" replace />;

  return (
    <div className="py-8 sm:py-10">
      <Container className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <Link to="/admin" className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#702900]">
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Back to Admin Dashboard
            </Link>
            <div className="mt-2 flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-[#702900]" aria-hidden="true" />
              <h1 className="text-2xl font-bold text-[#702900]">
                Pilot Evaluation &amp; Impact Measurement
              </h1>
            </div>
            <p className="mt-1 text-xs text-[#702900]/80">
              Displays only actual recorded pilot observations and database counts—never fabricated figures.
            </p>
          </div>
          <SecondaryButton onClick={loadPilot} className="px-3 py-1.5 text-xs">
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            Refresh
          </SecondaryButton>
        </div>

        {error && <div role="alert" className="rounded bg-[#F7E5D2] border border-[#D95A00] p-3 text-xs text-[#702900]">{error}</div>}

        {loading || !data ? (
          <p className="text-sm text-[#702900]/80">Loading pilot evaluation metrics…</p>
        ) : (
          <div className="space-y-6">
            {/* Section A: Pilot Overview */}
            <section className="rounded-lg border border-[#F7E5D2] bg-white p-5 shadow-xs space-y-3">
              <h2 className="text-sm font-bold uppercase tracking-wide text-[#702900]">
                Section A – Pilot Overview (Status: {data.overview.studyStatus})
              </h2>
              <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
                {[
                  { label: 'Target Participants', value: data.overview.plannedParticipants },
                  { label: 'Consented Participants', value: data.overview.consentedParticipants },
                  { label: 'Completed Sessions', value: data.overview.completedSessions },
                  { label: 'Verified Sources', value: data.overview.verifiedSources },
                  { label: 'Approved Lab Tests', value: data.overview.approvedTests },
                  { label: 'Recorded Task Responses', value: data.overview.completedTasks },
                ].map((m) => (
                  <div key={m.label} className="rounded border border-[#F7E5D2] bg-[#F7E5D2]/50 p-3 text-center">
                    <div className="font-mono text-xl font-bold text-[#702900]">{m.value}</div>
                    <div className="text-[11px] text-[#702900]/80">{m.label}</div>
                  </div>
                ))}
              </div>
            </section>

            {/* Section B: Task Performance */}
            <section className="rounded-lg border border-[#F7E5D2] bg-white p-5 shadow-xs space-y-3">
              <h2 className="text-sm font-bold uppercase tracking-wide text-[#702900]">
                Section B – Usability Task Performance
              </h2>
              {data.taskPerformance.length === 0 ? (
                <p className="text-xs text-[#702900]/80">
                  No pilot usability tasks or responses have been recorded yet.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-[#F7E5D2] text-[#702900]/80">
                      <tr>
                        <th className="py-2 pr-4">Task</th>
                        <th className="py-2 pr-4">n</th>
                        <th className="py-2 pr-4">Completion %</th>
                        <th className="py-2 pr-4">Unassisted %</th>
                        <th className="py-2 pr-4">Median Time (s)</th>
                        <th className="py-2">Avg Comprehension %</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F7E5D2]">
                      {data.taskPerformance.map((tp) => (
                        <tr key={tp.taskId}>
                          <td className="py-2 pr-4 font-semibold">
                            #{tp.taskNumber} ({tp.taskCategory})
                          </td>
                          <td className="py-2 pr-4 font-mono">{tp.sampleSize}</td>
                          <td className="py-2 pr-4 font-mono">{tp.completionRatePct ?? '—'}</td>
                          <td className="py-2 pr-4 font-mono">{tp.unassistedRatePct ?? '—'}</td>
                          <td className="py-2 pr-4 font-mono">{tp.medianTimeSeconds ?? '—'}</td>
                          <td className="py-2 font-mono">{tp.avgComprehensionPct ?? '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            {/* Section C: Language Usability */}
            <section className="rounded-lg border border-[#F7E5D2] bg-white p-5 shadow-xs space-y-3">
              <h2 className="text-sm font-bold uppercase tracking-wide text-[#702900]">
                Section C – English vs. Bengali Usability
              </h2>
              <div className="grid gap-4 sm:grid-cols-2">
                {data.languageUsability.map((lu) => (
                  <div key={lu.language} className="rounded border border-[#F7E5D2] bg-[#F7E5D2]/50 p-4 text-xs space-y-1">
                    <p className="font-bold text-[#702900]">
                      Language: {lu.language === 'bn' ? 'Bengali (বাংলা)' : 'English'}
                    </p>
                    <p>Sessions: {lu.sessionCount} • Task Completion: {lu.taskCompletionPct ?? '—'}%</p>
                    <p>Avg Language Clarity (1–5): {lu.avgLanguageClarityRating ?? '—'}</p>
                    {!lu.sufficientObservations && (
                      <p className="text-[#702900] font-medium">
                        Insufficient observations for comparative conclusions (n &lt; 5).
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </section>

            {/* Section D & E: Data Reliability & Follow-Up Transparency */}
            <div className="grid gap-6 md:grid-cols-2">
              <section className="rounded-lg border border-[#F7E5D2] bg-white p-5 shadow-xs space-y-2 text-xs">
                <h2 className="text-sm font-bold uppercase tracking-wide text-[#702900]">
                  Section D – Data Reliability (CGWB Kept Separate)
                </h2>
                <p>Verified Public Water Sources: <span className="font-mono font-bold">{data.dataReliability.verifiedSources}</span></p>
                <p>Sources With Valid Coordinates: <span className="font-mono font-bold">{data.dataReliability.sourcesWithValidCoordinates}</span></p>
                <p>Verified Drinking-Water Tests: <span className="font-mono font-bold">{data.dataReliability.verifiedTests}</span> (Pending: {data.dataReliability.pendingTests})</p>
                <p>Approved PDF Reports: <span className="font-mono font-bold">{data.dataReliability.approvedReports}</span> (Pending: {data.dataReliability.pendingReports})</p>
                <p className="border-t border-[#F7E5D2] pt-2 text-[#702900]">
                  CGWB Monitoring Stations (Separate): <span className="font-mono font-bold">{data.dataReliability.cgwbStationsSeparate}</span> • CGWB Observations: <span className="font-mono font-bold">{data.dataReliability.cgwbObservationsSeparate}</span>
                </p>
              </section>

              <section className="rounded-lg border border-[#F7E5D2] bg-white p-5 shadow-xs space-y-2 text-xs">
                <h2 className="text-sm font-bold uppercase tracking-wide text-[#702900]">
                  Section E – Follow-Up Transparency
                </h2>
                <p>Community Submissions Received: <span className="font-mono font-bold">{data.followUpTransparency.communitySubmitted}</span></p>
                <p>Submissions Moderated: <span className="font-mono font-bold">{data.followUpTransparency.communityModerated}</span></p>
                <p>External Referrals Documented: <span className="font-mono font-bold">{data.followUpTransparency.referralsDocumented}</span></p>
                <p>Evidence-Backed Acknowledgements: <span className="font-mono font-bold">{data.followUpTransparency.acknowledgementsWithEvidence}</span></p>
                <p>Closed With Documentation: <span className="font-mono font-bold">{data.followUpTransparency.closedWithDocs}</span> (Without Confirmation: {data.followUpTransparency.closedWithoutConfirm})</p>
              </section>
            </div>
          </div>
        )}
      </Container>
    </div>
  );
}
