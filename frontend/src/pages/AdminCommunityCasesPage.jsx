import { ArrowLeft } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router';
import { Container } from '../components/ui/Container';
import { PrimaryButton } from '../components/ui/PrimaryButton';
import { SecondaryButton } from '../components/ui/SecondaryButton';
import { useAuth } from '../hooks/useAuth';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { waterSafeApi } from '../services/waterSafeApi';
import { formatRecordDate } from '../utils/map/mapFormatting';

export function AdminCommunityCasesPage() {
  const { user, authLoading } = useAuth();
  const [cases, setCases] = useState([]);
  const [selected, setSelected] = useState(null);
  const [statusFilter, setStatusFilter] = useState('');
  const [reason, setReason] = useState('');
  const [referralOrg, setReferralOrg] = useState('');
  const [referralEvidence, setReferralEvidence] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useDocumentTitle('Community Cases & Moderation');

  const loadCases = useCallback(async () => {
    try {
      const res = await waterSafeApi.adminListCommunityReports(
        statusFilter ? { status: statusFilter } : {}
      );
      setCases(res.data || []);
    } catch (err) {
      setError(err.message);
    }
  }, [statusFilter]);

  useEffect(() => {
    if (user) loadCases();
  }, [user, loadCases]);

  if (authLoading) return null;
  if (!user) return <Navigate to="/login" replace />;

  const openCase = async (caseId) => {
    setError('');
    try {
      const res = await waterSafeApi.adminGetCommunityReport(caseId);
      setSelected(res);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleAccept = async (caseId) => {
    setError('');
    try {
      await waterSafeApi.adminAcceptCommunityReport(caseId);
      setMessage(`Case ${caseId} accepted for follow-up review.`);
      await openCase(caseId);
      await loadCases();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleReject = async (caseId) => {
    if (!reason.trim()) {
      setError('A rejection reason is required.');
      return;
    }
    setError('');
    try {
      await waterSafeApi.adminRejectCommunityReport(caseId, reason.trim());
      setReason('');
      setMessage(`Case ${caseId} rejected.`);
      await openCase(caseId);
      await loadCases();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleCreateReferral = async (e) => {
    e.preventDefault();
    if (!selected?.data?.caseId) return;
    setError('');
    try {
      await waterSafeApi.adminCreateReferral(selected.data.caseId, {
        destinationOrganisation: referralOrg,
        referralType: 'official_authority_referral',
        evidenceReference: referralEvidence,
        currentStatus: referralEvidence ? 'submitted' : 'draft',
      });
      setReferralOrg('');
      setReferralEvidence('');
      setMessage('External referral recorded.');
      await openCase(selected.data.caseId);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="py-8 sm:py-10">
      <Container className="space-y-6">
        <div>
          <Link to="/admin" className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#702900]">
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Back to Admin Dashboard
          </Link>
          <h1 className="mt-2 text-2xl font-bold text-[#702900]">Community Cases &amp; Moderation</h1>
        </div>

        {error && <div role="alert" className="rounded bg-[#F7E5D2] border border-[#D95A00] p-3 text-xs text-[#702900]">{error}</div>}
        {message && <div role="status" className="rounded bg-[#F7E5D2] border border-[#F5A000] p-3 text-xs text-[#702900]">{message}</div>}

        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-5 rounded-lg border border-[#F7E5D2] bg-white p-5 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-[#702900]">Submissions ({cases.length})</h2>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="rounded border border-[#F7E5D2] px-2 py-1 text-xs"
              >
                <option value="">All statuses</option>
                <option value="submitted">submitted</option>
                <option value="accepted_for_review">accepted_for_review</option>
                <option value="rejected">rejected</option>
              </select>
            </div>
            {cases.length === 0 ? (
              <p className="text-xs text-[#702900]/80">No community cases found.</p>
            ) : (
              cases.map((c) => (
                <div key={c.caseId} className="flex items-center justify-between gap-2 rounded border border-[#F7E5D2] p-3 text-xs">
                  <div>
                    <p className="font-mono font-bold text-[#702900]">{c.caseId}</p>
                    <p className="text-[#702900]/80">{c.administrativeArea?.district} • {c.moderationStatus}</p>
                  </div>
                  <SecondaryButton onClick={() => openCase(c.caseId)} className="px-2.5 py-1 text-xs">
                    Open
                  </SecondaryButton>
                </div>
              ))
            )}
          </div>

          <div className="lg:col-span-7 rounded-lg border border-[#F7E5D2] bg-white p-5 shadow-xs space-y-4">
            {!selected ? (
              <p className="text-xs text-[#702900]/80">Select a case to review its original description, moderation status, and external referrals.</p>
            ) : (
              <>
                <div className="border-b border-[#F7E5D2] pb-3">
                  <span className="font-mono text-sm font-bold text-[#702900]">{selected.data.caseId}</span>
                  <p className="mt-1 text-xs text-[#702900]/80">
                    Category: {selected.data.reportCategory} • Status: {selected.data.moderationStatus} • Submitted: {formatRecordDate(selected.data.submittedAt)}
                  </p>
                  <p className="mt-2 rounded bg-[#F7E5D2]/50 p-3 text-xs text-[#702900] border border-[#F7E5D2]">
                    {selected.data.description}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <PrimaryButton onClick={() => handleAccept(selected.data.caseId)} className="px-3 py-1.5 text-xs">
                    Accept for Review
                  </PrimaryButton>
                  <input
                    placeholder="Rejection reason"
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    className="rounded border border-[#F7E5D2] px-2.5 py-1.5 text-xs"
                  />
                  <SecondaryButton onClick={() => handleReject(selected.data.caseId)} className="px-3 py-1.5 text-xs text-[#702900] border-[#D95A00]">
                    Reject
                  </SecondaryButton>
                </div>

                <form onSubmit={handleCreateReferral} className="border-t border-[#F7E5D2] pt-3 space-y-2">
                  <h3 className="text-xs font-semibold text-[#702900]">Record External Referral</h3>
                  <div className="grid gap-2 sm:grid-cols-2">
                    <input
                      required
                      placeholder="Destination Organisation (e.g. WB PHED)"
                      value={referralOrg}
                      onChange={(e) => setReferralOrg(e.target.value)}
                      className="rounded border border-[#F7E5D2] px-2.5 py-1.5 text-xs"
                    />
                    <input
                      placeholder="Documentary Evidence Ref (required to mark submitted)"
                      value={referralEvidence}
                      onChange={(e) => setReferralEvidence(e.target.value)}
                      className="rounded border border-[#F7E5D2] px-2.5 py-1.5 text-xs"
                    />
                  </div>
                  <SecondaryButton type="submit" className="px-3 py-1.5 text-xs">
                    Record Referral
                  </SecondaryButton>
                </form>
              </>
            )}
          </div>
        </div>
      </Container>
    </div>
  );
}
