import { ArrowLeft, Download, QrCode, RefreshCw, Ban, Repeat } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router';
import { PrintableQrLabel } from '../components/qr/PrintableQrLabel';
import { Container } from '../components/ui/Container';
import { PrimaryButton } from '../components/ui/PrimaryButton';
import { SecondaryButton } from '../components/ui/SecondaryButton';
import { useAuth } from '../hooks/useAuth';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { waterSafeApi } from '../services/waterSafeApi';

export function AdminQrCodesPage() {
  const { user, authLoading } = useAuth();
  const [qrList, setQrList] = useState([]);
  const [eligibleSources, setEligibleSources] = useState([]);
  const [stats, setStats] = useState(null);
  const [selectedDetail, setSelectedDetail] = useState(null);
  const [searchSource, setSearchSource] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [actionReason, setActionReason] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useDocumentTitle('QR Code Administration');

  const loadQrData = useCallback(async () => {
    try {
      const res = await waterSafeApi.adminListQrCodes({
        sourceId: searchSource,
        status: statusFilter,
      });
      setQrList(res.data || []);
      setStats(res.stats || null);
      setEligibleSources(res.eligibleWithoutQr || []);
    } catch (err) {
      setError(err.message);
    }
  }, [searchSource, statusFilter]);

  useEffect(() => {
    if (user) loadQrData();
  }, [user, loadQrData]);

  if (authLoading) return null;
  if (!user) return <Navigate to="/login" replace />;

  const isAdmin = user.role === 'ADMIN';

  const handleGenerate = async (sourceId) => {
    setError('');
    setMessage('');
    try {
      const res = await waterSafeApi.adminGenerateQr(sourceId);
      setMessage(`Generated QR ${res.data.qrId} for ${sourceId}`);
      await loadQrData();
      const detail = await waterSafeApi.adminGetQrDetail(res.data.qrId);
      setSelectedDetail(detail);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleSelectQr = async (qrId) => {
    setError('');
    try {
      const detail = await waterSafeApi.adminGetQrDetail(qrId);
      setSelectedDetail(detail);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleRegenerate = async (qrId) => {
    setError('');
    try {
      await waterSafeApi.adminRegenerateQr(qrId);
      setMessage(`Regenerated QR image for ${qrId}`);
      await handleSelectQr(qrId);
      await loadQrData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleReplace = async (qrId) => {
    if (!actionReason.trim()) {
      setError('A reason is required to replace a QR code.');
      return;
    }
    setError('');
    try {
      const res = await waterSafeApi.adminReplaceQr(qrId, actionReason.trim());
      setActionReason('');
      setMessage(`Replaced ${qrId} with new active QR ${res.data.qrId}`);
      await handleSelectQr(res.data.qrId);
      await loadQrData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleRevoke = async (qrId) => {
    if (!actionReason.trim()) {
      setError('A reason is required to revoke a QR code.');
      return;
    }
    setError('');
    try {
      await waterSafeApi.adminRevokeQr(qrId, actionReason.trim());
      setActionReason('');
      setMessage(`Revoked QR ${qrId}`);
      await handleSelectQr(qrId);
      await loadQrData();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="py-8 sm:py-10">
      <Container className="space-y-6">
        <div className="print:hidden space-y-2">
          <Link to="/admin" className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#702900]">
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Back to Admin Dashboard
          </Link>
          <h1 className="text-2xl font-bold text-[#702900]">
            QR Code Identification &amp; Printable Labels
          </h1>
        </div>

        {error && <div role="alert" className="rounded bg-[#F7E5D2] border border-[#D95A00] p-3 text-xs text-[#702900] print:hidden">{error}</div>}
        {message && <div role="status" className="rounded bg-[#F7E5D2] border border-[#F5A000] p-3 text-xs text-[#702900] print:hidden">{message}</div>}

        {stats && (
          <div className="grid gap-4 sm:grid-cols-4 print:hidden">
            {[
              { label: 'Active QR Codes', value: stats.activeCount },
              { label: 'Revoked QR Codes', value: stats.revokedCount },
              { label: 'Pending Placement Auth', value: stats.pendingPlacementCount },
              { label: 'Eligible Sources Without QR', value: stats.eligibleWithoutQrCount },
            ].map((s) => (
              <div key={s.label} className="rounded-lg border border-[#F7E5D2] bg-white p-4 shadow-xs">
                <div className="font-mono text-2xl font-bold text-[#702900]">{s.value}</div>
                <div className="text-xs text-[#702900]/80">{s.label}</div>
              </div>
            ))}
          </div>
        )}

        {/* Eligible Sources Without QR */}
        {isAdmin && eligibleSources.length > 0 && (
          <div className="rounded-lg border border-[#F7E5D2] bg-white p-5 shadow-xs space-y-3 print:hidden">
            <h2 className="text-sm font-semibold text-[#702900]">
              Eligible Verified Sources Without Active QR ({eligibleSources.length})
            </h2>
            {eligibleSources.map((src) => (
              <div key={src.sourceId} className="flex flex-wrap items-center justify-between gap-2 rounded border border-[#F7E5D2] p-3 text-xs">
                <div>
                  <span className="font-mono font-bold">{src.sourceId}</span> — {src.sourceName} ({src.district})
                </div>
                <PrimaryButton onClick={() => handleGenerate(src.sourceId)} className="px-3 py-1.5 text-xs">
                  <QrCode className="h-3.5 w-3.5" aria-hidden="true" />
                  Generate QR
                </PrimaryButton>
              </div>
            ))}
          </div>
        )}

        {/* QR List & Filters */}
        <div className="rounded-lg border border-[#F7E5D2] bg-white p-5 shadow-xs space-y-3 print:hidden">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-sm font-semibold text-[#702900]">QR Code Registry ({qrList.length})</h2>
            <div className="flex flex-wrap gap-2">
              <input
                placeholder="Search Source ID…"
                value={searchSource}
                onChange={(e) => setSearchSource(e.target.value)}
                className="rounded border border-[#F7E5D2] px-3 py-1.5 text-xs"
              />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="rounded border border-[#F7E5D2] px-2.5 py-1.5 text-xs"
              >
                <option value="">All statuses</option>
                <option value="active">active</option>
                <option value="replaced">replaced</option>
                <option value="revoked">revoked</option>
              </select>
            </div>
          </div>

          {qrList.length === 0 ? (
            <p className="text-xs text-[#702900]/80">No QR codes generated yet.</p>
          ) : (
            qrList.map((qr) => (
              <div key={qr.qrId} className="flex flex-wrap items-center justify-between gap-2 rounded border border-[#F7E5D2] p-3 text-xs">
                <div>
                  <span className="font-mono font-bold text-[#702900]">{qr.qrId}</span> • Source: {qr.sourceId} • Status: <span className="font-semibold">{qr.status}</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  <SecondaryButton onClick={() => handleSelectQr(qr.qrId)} className="px-2.5 py-1 text-xs">
                    Preview &amp; Label
                  </SecondaryButton>
                  <a
                    href={waterSafeApi.getQrDownloadUrl(qr.qrId, 'png')}
                    className="inline-flex items-center gap-1 rounded border border-[#F7E5D2] px-2.5 py-1 text-xs font-semibold text-[#702900]"
                  >
                    <Download className="h-3 w-3" aria-hidden="true" /> PNG
                  </a>
                  <a
                    href={waterSafeApi.getQrDownloadUrl(qr.qrId, 'svg')}
                    className="inline-flex items-center gap-1 rounded border border-[#F7E5D2] px-2.5 py-1 text-xs font-semibold text-[#702900]"
                  >
                    <Download className="h-3 w-3" aria-hidden="true" /> SVG
                  </a>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Preview, Lifecycle Controls & Printable Label */}
        {selectedDetail?.data && (
          <div className="space-y-6">
            {isAdmin && selectedDetail.data.status === 'active' && (
              <div className="rounded-lg border border-[#F7E5D2] bg-white p-5 shadow-xs space-y-3 print:hidden">
                <h3 className="text-sm font-bold text-[#702900]">
                  Lifecycle Actions for {selectedDetail.data.qrId}
                </h3>
                <div className="flex flex-wrap items-center gap-2">
                  <SecondaryButton onClick={() => handleRegenerate(selectedDetail.data.qrId)} className="px-3 py-1.5 text-xs">
                    <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                    Regenerate Image
                  </SecondaryButton>
                  <Link
                    to={`/s/${selectedDetail.data.publicCode}`}
                    className="text-xs font-semibold text-[#702900] hover:underline ml-2"
                  >
                    Open Public Page (/s/{selectedDetail.data.publicCode.slice(0, 8)}…) →
                  </Link>
                </div>
                <div className="flex flex-wrap items-center gap-2 border-t border-[#F7E5D2] pt-3">
                  <input
                    placeholder="Reason (required for Replace or Revoke)"
                    value={actionReason}
                    onChange={(e) => setActionReason(e.target.value)}
                    className="flex-1 min-w-[220px] rounded border border-[#F7E5D2] px-3 py-1.5 text-xs"
                  />
                  <SecondaryButton onClick={() => handleReplace(selectedDetail.data.qrId)} className="px-3 py-1.5 text-xs">
                    <Repeat className="h-3.5 w-3.5" aria-hidden="true" />
                    Replace QR
                  </SecondaryButton>
                  <SecondaryButton onClick={() => handleRevoke(selectedDetail.data.qrId)} className="px-3 py-1.5 text-xs text-[#702900] border-[#D95A00]">
                    <Ban className="h-3.5 w-3.5" aria-hidden="true" />
                    Revoke QR
                  </SecondaryButton>
                </div>
              </div>
            )}

            <PrintableQrLabel
              qrRecord={selectedDetail.data}
              source={selectedDetail.source}
              svgMarkup={selectedDetail.svg}
            />
          </div>
        )}
      </Container>
    </div>
  );
}
