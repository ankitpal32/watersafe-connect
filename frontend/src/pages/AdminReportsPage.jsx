import { ArrowLeft, Upload } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router';
import { Container } from '../components/ui/Container';
import { PrimaryButton } from '../components/ui/PrimaryButton';
import { useAuth } from '../hooks/useAuth';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { waterSafeApi } from '../services/waterSafeApi';

export function AdminReportsPage() {
  const { user, authLoading } = useAuth();
  const [reports, setReports] = useState([]);
  const [file, setFile] = useState(null);
  const [reportNumber, setReportNumber] = useState('');
  const [sourceId, setSourceId] = useState('');
  const [sampleId, setSampleId] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useDocumentTitle('Laboratory Reports');

  const loadReports = useCallback(async () => {
    try {
      const res = await waterSafeApi.adminListReports();
      setReports(res.data || []);
    } catch (err) {
      setError(err.message);
    }
  }, []);

  useEffect(() => {
    if (user) loadReports();
  }, [user, loadReports]);

  if (authLoading) return null;
  if (!user) return <Navigate to="/login" replace />;

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) return;
    setError('');
    setMessage('');
    try {
      const fd = new FormData();
      fd.append('reportFile', file);
      fd.append('reportNumber', reportNumber);
      fd.append('associatedSourceId', sourceId);
      fd.append('associatedSampleId', sampleId);
      const res = await waterSafeApi.adminUploadReport(fd);
      setMessage(`Uploaded ${res.data.reportId} (SHA-256: ${res.data.fileHash.slice(0, 12)}…)`);
      setFile(null);
      setReportNumber('');
      setSourceId('');
      setSampleId('');
      await loadReports();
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
          <h1 className="mt-2 text-2xl font-bold text-[#702900]">Laboratory Report Management</h1>
        </div>

        {error && <div role="alert" className="rounded bg-[#F7E5D2] border border-[#D95A00] p-3 text-xs text-[#702900]">{error}</div>}
        {message && <div role="status" className="rounded bg-[#F7E5D2] border border-[#F5A000] p-3 text-xs text-[#702900]">{message}</div>}

        <form onSubmit={handleUpload} className="rounded-lg border border-[#F7E5D2] bg-white p-5 shadow-xs space-y-4">
          <h2 className="text-sm font-semibold text-[#702900]">Upload Original Laboratory Report (PDF Only)</h2>
          <div className="grid gap-3 sm:grid-cols-3">
            <input
              placeholder="Lab Report Number"
              value={reportNumber}
              onChange={(e) => setReportNumber(e.target.value)}
              className="rounded border border-[#F7E5D2] px-3 py-2 text-xs"
            />
            <input
              placeholder="Associated WaterSource ID"
              value={sourceId}
              onChange={(e) => setSourceId(e.target.value)}
              className="rounded border border-[#F7E5D2] px-3 py-2 text-xs"
            />
            <input
              placeholder="Associated Sample ID"
              value={sampleId}
              onChange={(e) => setSampleId(e.target.value)}
              className="rounded border border-[#F7E5D2] px-3 py-2 text-xs"
            />
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <input
              type="file"
              accept=".pdf,application/pdf"
              required
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="text-xs"
            />
            <PrimaryButton type="submit" className="text-xs">
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              Upload PDF Report
            </PrimaryButton>
          </div>
        </form>

        <div className="rounded-lg border border-[#F7E5D2] bg-white p-5 shadow-xs space-y-3">
          <h2 className="text-sm font-semibold text-[#702900]">Uploaded Reports ({reports.length})</h2>
          {reports.length === 0 ? (
            <p className="text-xs text-[#702900]/80">No reports uploaded yet.</p>
          ) : (
            reports.map((r) => (
              <div key={r.reportId} className="flex flex-wrap items-center justify-between gap-2 rounded border border-[#F7E5D2] p-3 text-xs">
                <div>
                  <span className="font-mono font-bold text-[#702900]">{r.reportId}</span> • rev {r.revisionNumber || 1} ({r.versionType || 'original'}) • {r.verificationStatus}
                </div>
                <a
                  href={waterSafeApi.getReportDownloadUrl(r.reportId)}
                  className="text-xs font-semibold text-[#702900] hover:underline"
                >
                  Download PDF
                </a>
              </div>
            ))
          )}
        </div>
      </Container>
    </div>
  );
}
