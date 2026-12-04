import { ArrowLeft, CheckCircle2, XCircle } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router';
import { Container } from '../components/ui/Container';
import { PrimaryButton } from '../components/ui/PrimaryButton';
import { SecondaryButton } from '../components/ui/SecondaryButton';
import { useAuth } from '../hooks/useAuth';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { waterSafeApi } from '../services/waterSafeApi';

export function AdminVerificationPage() {
  const { user, authLoading } = useAuth();
  const [queue, setQueue] = useState([]);
  const [selected, setSelected] = useState(null);
  const [reason, setReason] = useState('');
  const [isPublic, setIsPublic] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useDocumentTitle('Verification Centre');

  const loadQueue = useCallback(async () => {
    try {
      const res = await waterSafeApi.adminGetVerificationQueue();
      setQueue(res.data || []);
    } catch (err) {
      setError(err.message);
    }
  }, []);

  useEffect(() => {
    if (user) loadQueue();
  }, [user, loadQueue]);

  if (authLoading) return null;
  if (!user) return <Navigate to="/login" replace />;

  const openDetail = async (reportId) => {
    setError('');
    try {
      const res = await waterSafeApi.adminGetVerificationDetail(reportId);
      setSelected(res.data);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleAction = async (action) => {
    if (!selected?.report?.reportId) return;
    setError('');
    setMessage('');
    try {
      const payload = { reason: reason.trim() || `${action} by verifier`, isPublic };
      if (action === 'approve') {
        await waterSafeApi.adminApproveReport(selected.report.reportId, payload);
      } else if (action === 'reject') {
        await waterSafeApi.adminRejectReport(selected.report.reportId, payload);
      } else {
        await waterSafeApi.adminRequestCorrection(selected.report.reportId, payload);
      }
      setMessage(`Report ${selected.report.reportId}: ${action} recorded.`);
      setSelected(null);
      setReason('');
      await loadQueue();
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
          <h1 className="mt-2 text-2xl font-bold text-[#702900]">Verification Centre</h1>
        </div>

        {error && <div role="alert" className="rounded bg-[#F7E5D2] border border-[#D95A00] p-3 text-xs text-[#702900]">{error}</div>}
        {message && <div role="status" className="rounded bg-[#F7E5D2] border border-[#F5A000] p-3 text-xs text-[#702900]">{message}</div>}

        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-5 rounded-lg border border-[#F7E5D2] bg-white p-5 shadow-xs space-y-3">
            <h2 className="text-sm font-semibold text-[#702900]">Pending Verification Queue ({queue.length})</h2>
            {queue.length === 0 ? (
              <p className="text-xs text-[#702900]/80">No reports currently awaiting verification.</p>
            ) : (
              queue.map((item) => (
                <div key={item.reportId} className="flex items-center justify-between gap-2 rounded border border-[#F7E5D2] p-3 text-xs">
                  <div>
                    <p className="font-mono font-bold text-[#702900]">{item.reportId}</p>
                    <p className="text-[#702900]/80">{item.originalFilename} • {item.verificationStatus}</p>
                  </div>
                  <SecondaryButton onClick={() => openDetail(item.reportId)} className="px-2.5 py-1 text-xs">
                    Review
                  </SecondaryButton>
                </div>
              ))
            )}
          </div>

          <div className="lg:col-span-7 rounded-lg border border-[#F7E5D2] bg-white p-5 shadow-xs space-y-4">
            {!selected ? (
              <p className="text-xs text-[#702900]/80">Select a pending report from the queue to inspect metadata, laboratory scope, and document hash.</p>
            ) : (
              <>
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-bold text-[#702900]">
                    Reviewing <span className="font-mono">{selected.report.reportId}</span>
                  </h2>
                  <a
                    href={waterSafeApi.getReportDownloadUrl(selected.report.reportId)}
                    className="text-xs font-semibold text-[#702900] hover:underline"
                  >
                    Download Original PDF
                  </a>
                </div>
                <p className="font-mono text-[11px] text-[#702900]/80">SHA-256: {selected.report.fileHash}</p>

                <div className="space-y-3 border-t border-[#F7E5D2] pt-3">
                  <input
                    required
                    placeholder="Verification decision reason (required)"
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    className="w-full rounded border border-[#F7E5D2] px-3 py-2 text-xs"
                  />
                  <label className="flex items-center gap-2 text-xs text-[#702900]">
                    <input
                      type="checkbox"
                      checked={isPublic}
                      onChange={(e) => setIsPublic(e.target.checked)}
                    />
                    Permit public download after approval (ensure personal info is redacted)
                  </label>
                  <div className="flex flex-wrap gap-2">
                    <PrimaryButton onClick={() => handleAction('approve')} className="text-xs">
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Approve Document
                    </PrimaryButton>
                    <SecondaryButton onClick={() => handleAction('request_correction')} className="text-xs">
                      Request Correction
                    </SecondaryButton>
                    <SecondaryButton onClick={() => handleAction('reject')} className="text-xs text-[#702900] border-[#D95A00]">
                      <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                      Reject
                    </SecondaryButton>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </Container>
    </div>
  );
}
