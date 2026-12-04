import { LogOut, RefreshCw, ShieldCheck, Upload } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router';
import { Container } from '../components/ui/Container';
import { PrimaryButton } from '../components/ui/PrimaryButton';
import { SecondaryButton } from '../components/ui/SecondaryButton';
import { useAuth } from '../hooks/useAuth';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { waterSafeApi } from '../services/waterSafeApi';

const TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'sources', label: 'Water Sources' },
  { id: 'requests', label: 'Source Requests' },
  { id: 'labs', label: 'Laboratories' },
  { id: 'tests', label: 'Test Records' },
  { id: 'reports', label: 'PDF Reports' },
  { id: 'datasets', label: 'CGWB & Data Sources' },
  { id: 'audit', label: 'Audit History' },
];

export function AdminDashboardPage() {
  const { user, authLoading, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionMessage, setActionMessage] = useState('');

  const [overview, setOverview] = useState(null);
  const [sources, setSources] = useState([]);
  const [requests, setRequests] = useState([]);
  const [labs, setLabs] = useState([]);
  const [tests, setTests] = useState([]);
  const [reports, setReports] = useState([]);
  const [dataSources, setDataSources] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);

  // Create Source form state
  const [newSource, setNewSource] = useState({
    sourceId: '',
    sourceName: '',
    sourceType: 'public_tube_well',
    district: 'Nadia',
    block: '',
    village: '',
  });

  // Upload PDF state
  const [pdfFile, setPdfFile] = useState(null);
  const [pdfSourceId, setPdfSourceId] = useState('');

  // Manual CSV/JSON public source import state
  const [importText, setImportText] = useState('');
  const [importDatasetName, setImportDatasetName] = useState('WB PHED Manual Source Import');
  const [importSourceUrl, setImportSourceUrl] = useState('https://analytics.wbphed.gov.in/');
  const [importYear, setImportYear] = useState('2026');
  const [importPreviewRows, setImportPreviewRows] = useState(null);
  const [importReport, setImportReport] = useState(null);

  useDocumentTitle('Admin & Verifier Dashboard');

  const loadDashboardData = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError('');
    try {
      const ov = await waterSafeApi.getAdminOverview();
      setOverview(ov.data);

      const results = await Promise.allSettled([
        waterSafeApi.adminListSources(),
        waterSafeApi.adminListSourceRequests(),
        waterSafeApi.adminListLaboratories(),
        waterSafeApi.adminListTests(),
        waterSafeApi.adminListReports(),
        waterSafeApi.adminListDataSources(),
        waterSafeApi.adminListAuditLogs(),
      ]);

      if (results[0].status === 'fulfilled') setSources(results[0].value.data || []);
      if (results[1].status === 'fulfilled') setRequests(results[1].value.data || []);
      if (results[2].status === 'fulfilled') setLabs(results[2].value.data || []);
      if (results[3].status === 'fulfilled') setTests(results[3].value.data || []);
      if (results[4].status === 'fulfilled') setReports(results[4].value.data || []);
      if (results[5].status === 'fulfilled') setDataSources(results[5].value.data || []);
      if (results[6].status === 'fulfilled') setAuditLogs(results[6].value.data || []);
    } catch (err) {
      setError(err.message || 'Unable to load dashboard data.');
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      loadDashboardData();
    }
  }, [user, loadDashboardData]);

  if (authLoading) {
    return (
      <Container className="py-12">
        <p className="text-sm text-[#64748B]">Checking session…</p>
      </Container>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const canVerify = user.role === 'ADMIN' || user.role === 'VERIFIER';

  const handleCreateSource = async (e) => {
    e.preventDefault();
    setActionMessage('');
    setError('');
    try {
      await waterSafeApi.adminCreateSource(newSource);
      setNewSource({
        sourceId: '',
        sourceName: '',
        sourceType: 'public_tube_well',
        district: 'Nadia',
        block: '',
        village: '',
      });
      setActionMessage('Water source registered in pending verification state.');
      await loadDashboardData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleVerifySource = async (sourceId, decision) => {
    setError('');
    try {
      await waterSafeApi.adminVerifySource(sourceId, decision);
      setActionMessage(`Source ${sourceId} marked ${decision}.`);
      await loadDashboardData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleModerateRequest = async (requestId, moderationStatus) => {
    setError('');
    try {
      await waterSafeApi.adminModerateSourceRequest(requestId, moderationStatus);
      setActionMessage(`Source request ${requestId} ${moderationStatus}.`);
      await loadDashboardData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleVerifyTest = async (testId, decision) => {
    setError('');
    try {
      await waterSafeApi.adminVerifyTest(testId, decision);
      setActionMessage(`Test record ${testId} marked ${decision}.`);
      await loadDashboardData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleUploadPdf = async (e) => {
    e.preventDefault();
    if (!pdfFile) return;
    setError('');
    try {
      const fd = new FormData();
      fd.append('reportFile', pdfFile);
      fd.append('associatedSourceId', pdfSourceId);
      await waterSafeApi.adminUploadReport(fd);
      setPdfFile(null);
      setPdfSourceId('');
      setActionMessage('PDF report uploaded in pending verification state.');
      await loadDashboardData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleVerifyReport = async (reportId, decision, isPublic) => {
    setError('');
    try {
      await waterSafeApi.adminVerifyReport(reportId, decision, isPublic);
      setActionMessage(`Report ${reportId} updated.`);
      await loadDashboardData();
    } catch (err) {
      setError(err.message);
    }
  };

  const parseImportRows = () => {
    const trimmed = importText.trim();
    if (!trimmed) return [];
    if (trimmed.startsWith('[')) {
      return JSON.parse(trimmed);
    }
    const lines = trimmed.split(/\r?\n/).filter(Boolean);
    const headers = lines[0].split(',').map((h) => h.trim());
    return lines.slice(1).map((line) => {
      const cols = line.split(',').map((c) => c.trim());
      const obj = {};
      headers.forEach((h, i) => {
        obj[h] = cols[i] ?? '';
      });
      return obj;
    });
  };

  const handlePreviewImport = () => {
    setError('');
    setImportReport(null);
    try {
      const rows = parseImportRows();
      setImportPreviewRows(rows);
    } catch (err) {
      setError(err.message || 'Unable to parse CSV/JSON.');
    }
  };

  const handleImportFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    setImportText(text);
    setImportPreviewRows(null);
  };

  const handleImportPublicSources = async (e) => {
    e.preventDefault();
    setError('');
    setImportReport(null);
    try {
      const rows = importPreviewRows || parseImportRows();
      const res = await waterSafeApi.adminImportPublicSources({
        rows,
        datasetName: importDatasetName,
        sourceUrl: importSourceUrl,
        datasetYear: importYear,
      });
      setImportReport(res.data);
      setImportPreviewRows(null);
      setActionMessage(`Import finished: ${res.data.importedCount} imported.`);
      await loadDashboardData();
    } catch (err) {
      setError(err.message || 'Import failed.');
    }
  };

  return (
    <div className="py-8 sm:py-10">
      <Container className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-[#E2EAF0] bg-white p-5 shadow-xs">
          <div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-[#1687C9]" aria-hidden="true" />
              <h1 className="text-xl font-bold text-[#0B1F35] sm:text-2xl">
                Administrative &amp; Verification Dashboard
              </h1>
            </div>
            <p className="mt-1 text-xs text-[#64748B]">
              Signed in as <span className="font-semibold text-[#0B1F35]">{user.email}</span> • Role:{' '}
              <span className="font-mono font-semibold text-[#123456]">{user.role}</span>
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            <SecondaryButton onClick={loadDashboardData} className="px-3 py-1.5 text-xs">
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              Refresh
            </SecondaryButton>
            <SecondaryButton onClick={logout} className="px-3 py-1.5 text-xs">
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              Sign Out
            </SecondaryButton>
          </div>
        </div>

        {error && (
          <div role="alert" className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800">
            {error}
          </div>
        )}
        {actionMessage && (
          <div role="status" className="rounded-md border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-900">
            {actionMessage}
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2EAF0] pb-3">
          <div className="flex flex-wrap gap-2">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${activeTab === tab.id
                  ? 'bg-[#123456] text-white'
                  : 'bg-white text-[#64748B] border border-[#E2EAF0] hover:text-[#0B1F35]'
                  }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-2 text-xs font-semibold">
            <Link to="/admin/samples" className="rounded border border-[#E2EAF0] bg-[#F5F9FC] px-2.5 py-1 text-[#123456] hover:border-[#1687C9]">
              Samples →
            </Link>
            <Link to="/admin/reports" className="rounded border border-[#E2EAF0] bg-[#F5F9FC] px-2.5 py-1 text-[#123456] hover:border-[#1687C9]">
              Reports →
            </Link>
            <Link to="/admin/qr-codes" className="rounded border border-[#E2EAF0] bg-[#F5F9FC] px-2.5 py-1 text-[#123456] hover:border-[#1687C9]">
              QR Codes →
            </Link>
            <Link to="/admin/community-cases" className="rounded border border-[#E2EAF0] bg-[#F5F9FC] px-2.5 py-1 text-[#123456] hover:border-[#1687C9]">
              Community Cases →
            </Link>
            <Link to="/admin/testing-requests" className="rounded border border-[#E2EAF0] bg-[#F5F9FC] px-2.5 py-1 text-[#123456] hover:border-[#1687C9]">
              Testing Enquiries →
            </Link>
            <Link to="/admin/official-resources" className="rounded border border-[#E2EAF0] bg-[#F5F9FC] px-2.5 py-1 text-[#123456] hover:border-[#1687C9]">
              Official Resources →
            </Link>
            <Link to="/admin/pilot" className="rounded border border-[#1687C9]/40 bg-[#F5F9FC] px-2.5 py-1 text-[#1687C9] hover:bg-[#1687C9] hover:text-white">
              Pilot Evaluation →
            </Link>
            {canVerify && (
              <Link to="/admin/verification" className="rounded border border-[#1687C9]/40 bg-[#F5F9FC] px-2.5 py-1 text-[#1687C9] hover:bg-[#1687C9] hover:text-white">
                Verification Centre →
              </Link>
            )}
          </div>
        </div>

        {loading && !overview ? (
          <p className="text-sm text-[#64748B]">Loading live database metrics…</p>
        ) : (
          <>
            {activeTab === 'overview' && overview && (
              <div className="space-y-6">
                {overview.sourceStatusSummary && (
                  <div className="grid gap-4 md:grid-cols-3">
                    {[
                      { title: 'Public Drinking-Water Sources', info: overview.sourceStatusSummary.publicSources },
                      { title: 'CGWB Monitoring Stations', info: overview.sourceStatusSummary.cgwbStations },
                      { title: 'Water-Testing Laboratories', info: overview.sourceStatusSummary.laboratories },
                    ].map(({ title, info }) => (
                      <div key={title} className="ws-card p-4 space-y-1.5 text-xs">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="font-bold text-[#702900]">{title}</h3>
                          <span
                            className={`rounded px-2 py-0.5 text-[11px] font-bold ${
                              info.connected ? 'bg-[#F5A000] text-[#702900]' : 'border border-[#D95A00] bg-[#F7E5D2] text-[#702900]'
                            }`}
                          >
                            {info.statusLabel}
                          </span>
                        </div>
                        <p className="text-[#702900]">Total records: <strong className="font-mono">{info.connectedRecords}</strong> • Imported: <strong className="font-mono">{info.importedRecords}</strong></p>
                        {'nablAccredited' in info && (
                          <p className="text-[#702900]/85">
                            NABL-accredited: <strong>{info.nablAccredited}</strong> • PHED-recognized: <strong>{info.phedRecognized}</strong>
                          </p>
                        )}
                        {'withTestingHistory' in info && (
                          <p className="text-[#702900]/85">
                            With testing history: <strong>{info.withTestingHistory}</strong> • Awaiting verification: <strong>{info.awaitingVerification}</strong>
                          </p>
                        )}
                        <p className="text-[#702900]/80">
                          Verified GPS: {info.withVerifiedCoordinates ?? (info.connectedRecords - info.missingCoordinates)} • Missing GPS: {info.missingCoordinates} • Failed: {info.failedImports}
                        </p>
                        <p className="text-[11px] text-[#702900]/75">
                          Year: {info.datasetYear} • Last import: {info.lastSuccessfulImport ? new Date(info.lastSuccessfulImport).toLocaleString() : 'Never'}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  { label: 'Public Water Sources', value: overview.totalSources },
                  { label: 'Pending Source Verifications', value: overview.pendingSources },
                  { label: 'Pending Source Requests', value: overview.pendingSourceRequests },
                  { label: 'Laboratories', value: overview.totalLabs },
                  { label: 'Drinking-Water Tests', value: overview.totalTests },
                  { label: 'Pending Test Verifications', value: overview.pendingTests },
                  { label: 'Pending PDF Reports', value: overview.pendingReports },
                  { label: 'CGWB Stations (Separate)', value: overview.cgwbStations },
                  { label: 'CGWB Observations (Separate)', value: overview.cgwbObservations },
                  { label: 'Registered Data Sources', value: overview.dataSources },
                  { label: 'Follow-Up Records', value: overview.followUps },
                  { label: 'Community Reports Submitted', value: overview.communityReportsTotal || 0 },
                  { label: 'Community Reports Awaiting Review', value: overview.communityReportsAwaitingReview || 0 },
                  { label: 'Testing Enquiries Submitted', value: overview.testingRequestsTotal || 0 },
                  { label: 'External Referrals Documented', value: overview.externalReferralsCount || 0 },
                  { label: 'External Acknowledgements', value: overview.externalAcknowledgementsCount || 0 },
                  { label: 'Cases Closed With Evidence', value: overview.casesClosedWithEvidence || 0 },
                ].map((metric) => (
                  <div key={metric.label} className="rounded-lg border border-[#E2EAF0] bg-white p-4 shadow-xs">
                    <div className="font-mono text-2xl font-bold text-[#0B1F35]">{metric.value}</div>
                    <div className="mt-1 text-xs text-[#64748B]">{metric.label}</div>
                  </div>
                ))}
              </div>
              </div>
            )}

            {activeTab === 'sources' && (
              <div className="space-y-6">
                {canVerify && (
                  <form onSubmit={handleCreateSource} className="rounded-lg border border-[#E2EAF0] bg-white p-5 shadow-xs space-y-4">
                    <h2 className="text-sm font-semibold text-[#0B1F35]">Register New Public Water Source</h2>
                    <div className="grid gap-3 sm:grid-cols-3">
                      <input
                        required
                        placeholder="Source ID (e.g. WSC-NAD-001)"
                        value={newSource.sourceId}
                        onChange={(e) => setNewSource({ ...newSource, sourceId: e.target.value })}
                        className="rounded-md border border-[#E2EAF0] px-3 py-2 text-xs"
                      />
                      <input
                        required
                        placeholder="Source Name"
                        value={newSource.sourceName}
                        onChange={(e) => setNewSource({ ...newSource, sourceName: e.target.value })}
                        className="rounded-md border border-[#E2EAF0] px-3 py-2 text-xs"
                      />
                      <select
                        value={newSource.sourceType}
                        onChange={(e) => setNewSource({ ...newSource, sourceType: e.target.value })}
                        className="rounded-md border border-[#E2EAF0] px-3 py-2 text-xs"
                      >
                        <option value="public_tube_well">Public Tube Well</option>
                        <option value="public_handpump">Public Handpump</option>
                        <option value="public_tap">Public Tap</option>
                        <option value="piped_water_point">Piped Water Point</option>
                      </select>
                      <input
                        required
                        placeholder="District"
                        value={newSource.district}
                        onChange={(e) => setNewSource({ ...newSource, district: e.target.value })}
                        className="rounded-md border border-[#E2EAF0] px-3 py-2 text-xs"
                      />
                      <input
                        placeholder="Block"
                        value={newSource.block}
                        onChange={(e) => setNewSource({ ...newSource, block: e.target.value })}
                        className="rounded-md border border-[#E2EAF0] px-3 py-2 text-xs"
                      />
                      <input
                        placeholder="Village"
                        value={newSource.village}
                        onChange={(e) => setNewSource({ ...newSource, village: e.target.value })}
                        className="rounded-md border border-[#E2EAF0] px-3 py-2 text-xs"
                      />
                    </div>
                    <PrimaryButton type="submit" className="text-xs">Register Source (Pending)</PrimaryButton>
                  </form>
                )}

                <div className="rounded-lg border border-[#E2EAF0] bg-white p-5 shadow-xs space-y-3">
                  <h2 className="text-sm font-semibold text-[#0B1F35]">Registered Sources ({sources.length})</h2>
                  {sources.length === 0 ? (
                    <p className="text-xs text-[#64748B]">No drinking-water sources registered yet.</p>
                  ) : (
                    <div className="space-y-2">
                      {sources.map((s) => (
                        <div key={s.sourceId} className="flex flex-wrap items-center justify-between gap-3 rounded border border-[#E2EAF0] p-3 text-xs">
                          <div>
                            <span className="font-mono font-bold text-[#0B1F35]">{s.sourceId}</span> — {s.sourceName} ({s.district})
                            <span className="ml-2 rounded bg-[#F5F9FC] px-2 py-0.5 font-semibold text-[#123456]">
                              {s.identityVerificationStatus}
                            </span>
                          </div>
                          {canVerify && s.identityVerificationStatus === 'pending' && (
                            <div className="flex gap-2">
                              <SecondaryButton onClick={() => handleVerifySource(s.sourceId, 'verified')} className="px-2.5 py-1 text-xs">Verify</SecondaryButton>
                              <SecondaryButton onClick={() => handleVerifySource(s.sourceId, 'rejected')} className="px-2.5 py-1 text-xs">Reject</SecondaryButton>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTab === 'requests' && (
              <div className="rounded-lg border border-[#E2EAF0] bg-white p-5 shadow-xs space-y-3">
                <h2 className="text-sm font-semibold text-[#0B1F35]">Community Source Requests ({requests.length})</h2>
                {requests.length === 0 ? (
                  <p className="text-xs text-[#64748B]">No source requests submitted.</p>
                ) : (
                  requests.map((r) => (
                    <div key={r.requestId} className="flex flex-wrap items-center justify-between gap-3 rounded border border-[#E2EAF0] p-3 text-xs">
                      <div>
                        <span className="font-mono font-bold">{r.requestId}</span> • {r.proposedSourceType} • {r.administrativeLocation?.district}
                        <p className="text-[#64748B] mt-0.5">{r.description}</p>
                      </div>
                      {canVerify && r.moderationStatus === 'pending' && (
                        <div className="flex gap-2">
                          <SecondaryButton onClick={() => handleModerateRequest(r.requestId, 'approved')} className="px-2.5 py-1 text-xs">Approve</SecondaryButton>
                          <SecondaryButton onClick={() => handleModerateRequest(r.requestId, 'rejected')} className="px-2.5 py-1 text-xs">Reject</SecondaryButton>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            )}

            {activeTab === 'labs' && (
              <div className="rounded-lg border border-[#E2EAF0] bg-white p-5 shadow-xs space-y-3">
                <h2 className="text-sm font-semibold text-[#0B1F35]">Laboratory Directory ({labs.length})</h2>
                {labs.length === 0 ? (
                  <p className="text-xs text-[#64748B]">No laboratories registered in MongoDB yet.</p>
                ) : (
                  labs.map((l) => (
                    <div key={l.laboratoryId} className="rounded border border-[#E2EAF0] p-3 text-xs">
                      <span className="font-mono font-bold">{l.laboratoryId}</span> — {l.name} ({l.district}) • {l.verificationStatus}
                    </div>
                  ))
                )}
              </div>
            )}

            {activeTab === 'tests' && (
              <div className="rounded-lg border border-[#E2EAF0] bg-white p-5 shadow-xs space-y-3">
                <h2 className="text-sm font-semibold text-[#0B1F35]">Drinking-Water Test Records ({tests.length})</h2>
                {tests.length === 0 ? (
                  <p className="text-xs text-[#64748B]">No test records submitted yet.</p>
                ) : (
                  tests.map((tr) => (
                    <div key={tr.testId} className="flex flex-wrap items-center justify-between gap-3 rounded border border-[#E2EAF0] p-3 text-xs">
                      <div>
                        <span className="font-mono font-bold">{tr.testId}</span> • Source: {tr.sourceId} • Status: {tr.verificationStatus}
                      </div>
                      {canVerify && tr.verificationStatus === 'pending' && (
                        <div className="flex gap-2">
                          <SecondaryButton onClick={() => handleVerifyTest(tr.testId, 'verified')} className="px-2.5 py-1 text-xs">Verify</SecondaryButton>
                          <SecondaryButton onClick={() => handleVerifyTest(tr.testId, 'rejected')} className="px-2.5 py-1 text-xs">Reject</SecondaryButton>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            )}

            {activeTab === 'reports' && (
              <div className="space-y-6">
                <form onSubmit={handleUploadPdf} className="rounded-lg border border-[#E2EAF0] bg-white p-5 shadow-xs space-y-3">
                  <h2 className="text-sm font-semibold text-[#0B1F35]">Upload Laboratory PDF Report (Private Staging)</h2>
                  <div className="flex flex-wrap items-center gap-3">
                    <input
                      type="file"
                      accept=".pdf,application/pdf"
                      required
                      onChange={(e) => setPdfFile(e.target.files?.[0] || null)}
                      className="text-xs"
                    />
                    <input
                      placeholder="Associated Source ID (optional)"
                      value={pdfSourceId}
                      onChange={(e) => setPdfSourceId(e.target.value)}
                      className="rounded-md border border-[#E2EAF0] px-3 py-1.5 text-xs"
                    />
                    <PrimaryButton type="submit" className="text-xs">
                      <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                      Upload PDF
                    </PrimaryButton>
                  </div>
                </form>

                <div className="rounded-lg border border-[#E2EAF0] bg-white p-5 shadow-xs space-y-3">
                  <h2 className="text-sm font-semibold text-[#0B1F35]">Uploaded Reports ({reports.length})</h2>
                  {reports.length === 0 ? (
                    <p className="text-xs text-[#64748B]">No reports uploaded yet.</p>
                  ) : (
                    reports.map((rep) => (
                      <div key={rep.reportId} className="flex flex-wrap items-center justify-between gap-3 rounded border border-[#E2EAF0] p-3 text-xs">
                        <div>
                          <span className="font-mono font-bold">{rep.reportId}</span> • {rep.originalFilename} ({rep.verificationStatus}, public={String(rep.isPublic)})
                        </div>
                        {canVerify && rep.verificationStatus === 'pending' && (
                          <div className="flex gap-2">
                            <SecondaryButton onClick={() => handleVerifyReport(rep.reportId, 'verified', true)} className="px-2.5 py-1 text-xs">Verify &amp; Publish</SecondaryButton>
                            <SecondaryButton onClick={() => handleVerifyReport(rep.reportId, 'rejected', false)} className="px-2.5 py-1 text-xs">Reject</SecondaryButton>
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {activeTab === 'datasets' && (
              <div className="space-y-6">
                <form onSubmit={handleImportPublicSources} className="ws-card p-5 space-y-3">
                  <h2 className="text-sm font-bold text-[#702900]">Manual CSV / JSON Public Source Import (Admin-Controlled)</h2>
                  <p className="text-xs text-[#702900]/80">
                    Use when official PHED portals do not expose a public download API. Columns: <span className="font-mono">sourceId,district,block,panchayat,village,sourceType,sourceSite,latitude,longitude</span>. Missing coordinates are preserved as unavailable (never invented).
                  </p>
                  <div className="grid gap-3 sm:grid-cols-3">
                    <input value={importDatasetName} onChange={(e) => setImportDatasetName(e.target.value)} placeholder="Dataset Name" className="rounded-[10px] border border-[#F7E5D2] px-3 py-2 text-xs text-[#702900]" />
                    <input value={importSourceUrl} onChange={(e) => setImportSourceUrl(e.target.value)} placeholder="Official Source URL" className="rounded-[10px] border border-[#F7E5D2] px-3 py-2 text-xs text-[#702900]" />
                    <input value={importYear} onChange={(e) => setImportYear(e.target.value)} placeholder="Dataset Year" className="rounded-[10px] border border-[#F7E5D2] px-3 py-2 text-xs text-[#702900]" />
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <input type="file" accept=".csv,.json,text/csv,application/json" onChange={handleImportFile} className="text-xs text-[#702900]" />
                  </div>
                  <textarea
                    rows={4}
                    required
                    value={importText}
                    onChange={(e) => { setImportText(e.target.value); setImportPreviewRows(null); }}
                    placeholder="Paste CSV (with header row) or JSON array here..."
                    className="w-full rounded-[10px] border border-[#F7E5D2] p-3 font-mono text-xs text-[#702900]"
                  />
                  <div className="flex flex-wrap gap-3">
                    <SecondaryButton type="button" onClick={handlePreviewImport} className="text-xs">
                      Preview Rows
                    </SecondaryButton>
                    <PrimaryButton type="submit" className="text-xs">Confirm &amp; Import Sources</PrimaryButton>
                  </div>
                  {importPreviewRows && (
                    <div className="rounded-[8px] border border-[#F7E5D2] bg-[#F7E5D2]/40 p-3 text-xs text-[#702900] space-y-1">
                      <p className="font-bold">Preview: {importPreviewRows.length} rows parsed (showing first 3):</p>
                      {importPreviewRows.slice(0, 3).map((r, i) => (
                        <p key={i} className="font-mono text-[11px]">{JSON.stringify(r)}</p>
                      ))}
                    </div>
                  )}
                  {importReport && (
                    <div className="rounded-[8px] border border-[#F5A000] bg-[#F7E5D2]/60 p-3 text-xs text-[#702900]">
                      Imported: <strong>{importReport.importedCount}</strong> • Duplicates skipped: <strong>{importReport.duplicatesSkipped}</strong> • Rejected: <strong>{importReport.rejectedCount}</strong> • Missing GPS: <strong>{importReport.missingCoordinatesCount}</strong>
                    </div>
                  )}
                </form>

                <div className="ws-card p-5 space-y-3">
                  <h2 className="text-sm font-bold text-[#702900]">Imported Data Sources Registry ({dataSources.length})</h2>
                  {dataSources.length === 0 ? (
                    <p className="text-xs text-[#702900]/80">No datasets registered in MongoDB yet.</p>
                  ) : (
                    dataSources.map((ds) => (
                      <div key={ds.sourceId} className="rounded-[8px] border border-[#F7E5D2] p-3 text-xs space-y-1">
                        <p className="font-bold text-[#702900]">{ds.datasetName} {ds.datasetYear ? `(${ds.datasetYear})` : ''}</p>
                        <p className="text-[#702900]/85">
                          Publisher: {ds.publisher} • Records: {ds.recordCount} • Rejected: {ds.rejectedCount || 0} • Missing GPS: {ds.missingCoordinatesCount || 0} • Status: {ds.validationStatus || 'validated'}
                        </p>
                        {ds.fileHash && <p className="font-mono text-[11px] text-[#702900]/75">SHA-256: {ds.fileHash}</p>}
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {activeTab === 'audit' && (
              <div className="rounded-lg border border-[#E2EAF0] bg-white p-5 shadow-xs space-y-3">
                <h2 className="text-sm font-semibold text-[#0B1F35]">Recent Audit Logs ({auditLogs.length})</h2>
                {auditLogs.length === 0 ? (
                  <p className="text-xs text-[#64748B]">No audit events recorded yet.</p>
                ) : (
                  auditLogs.map((log) => (
                    <div key={log._id} className="rounded border border-[#E2EAF0] p-3 text-xs">
                      <span className="font-mono font-bold text-[#123456]">{log.action}</span> • {log.entityType}:{log.entityId}
                      <p className="text-[#64748B] mt-0.5">{log.changeSummary}</p>
                    </div>
                  ))
                )}
              </div>
            )}
          </>
        )}
      </Container>
    </div>
  );
}
