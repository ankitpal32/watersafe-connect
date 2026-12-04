import { AlertTriangle, CheckCircle2, RefreshCw, Upload } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useSearchParams } from 'react-router';
import { AdminBarChart } from '../components/admin/AdminBarChart';
import { AdminLayout } from '../components/layout/AdminLayout';
import { PrimaryButton } from '../components/ui/PrimaryButton';
import { SecondaryButton } from '../components/ui/SecondaryButton';
import { useAuth } from '../hooks/useAuth';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useLanguage } from '../hooks/useLanguage';
import { waterSafeApi } from '../services/waterSafeApi';

const ROLE_MATRIX = [
  { role: 'ADMIN', perms: 'Full platform management, user roles, QR lifecycle, data imports, verification, pilot & audit logs' },
  { role: 'VERIFIER', perms: 'Verify sources, laboratory tests, PDF reports, moderate community cases & view analytics' },
  { role: 'LAB_OPERATOR', perms: 'Create samples, upload laboratory reports, submit test records & view system health' },
  { role: 'CONTRIBUTOR', perms: 'Submit public source requests and community observations' },
  { role: 'PUBLIC', perms: 'Read verified public sources, CGWB monitoring data, BIS standards, QR pages & track CR tokens' },
];

export function AdminDashboardPage() {
  const { user, authLoading } = useAuth();
  const { language, setLanguage } = useLanguage();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') || 'overview';

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionMessage, setActionMessage] = useState('');

  const [overview, setOverview] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [systemHealth, setSystemHealth] = useState(null);
  const [sources, setSources] = useState([]);
  const [requests, setRequests] = useState([]);
  const [labs, setLabs] = useState([]);
  const [standards, setStandards] = useState([]);
  const [dataSources, setDataSources] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [usersList, setUsersList] = useState([]);

  // Filters
  const [sourceFilters, setSourceFilters] = useState({ q: '', district: '', status: '' });
  const [labFilters, setLabFilters] = useState({ q: '', district: '', recognitionType: '', locationStatus: '' });
  const [selectedLab, setSelectedLab] = useState(null);
  const [auditFilter, setAuditFilter] = useState({ action: '', entityType: '' });
  const [userSearch, setUserSearch] = useState('');

  // Create Source form state
  const [newSource, setNewSource] = useState({
    sourceId: '',
    sourceName: '',
    sourceType: 'public_tube_well',
    district: 'Nadia',
    block: '',
    village: '',
  });

  // Manual CSV/JSON import state
  const [importTarget, setImportTarget] = useState('sources');
  const [importText, setImportText] = useState('');
  const [importDatasetName, setImportDatasetName] = useState('WB PHED Manual Source Import');
  const [importSourceUrl, setImportSourceUrl] = useState('https://maps.wbphed.gov.in/wqmis/source-list.php');
  const [importYear, setImportYear] = useState('2026');
  const [importRecordOrigin, setImportRecordOrigin] = useState('phed_wqmis');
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

      const calls = [
        waterSafeApi.getAdminAnalytics(),
        waterSafeApi.getAdminSystemHealth(),
        waterSafeApi.adminListSources(),
        waterSafeApi.adminListSourceRequests(),
        waterSafeApi.adminListLaboratories({ limit: 500 }),
        waterSafeApi.listStandards(),
        waterSafeApi.adminListDataSources(),
        waterSafeApi.adminListAuditLogs(),
      ];
      if (user.role === 'ADMIN') {
        calls.push(waterSafeApi.adminListUsers());
      }

      const results = await Promise.allSettled(calls);
      if (results[0].status === 'fulfilled') setAnalytics(results[0].value.data);
      if (results[1].status === 'fulfilled') setSystemHealth(results[1].value.data);
      if (results[2].status === 'fulfilled') setSources(results[2].value.data || []);
      if (results[3].status === 'fulfilled') setRequests(results[3].value.data || []);
      if (results[4].status === 'fulfilled') setLabs(results[4].value.data || []);
      if (results[5].status === 'fulfilled') setStandards(results[5].value.data || []);
      if (results[6].status === 'fulfilled') setDataSources(results[6].value.data || []);
      if (results[7].status === 'fulfilled') setAuditLogs(results[7].value.data || []);
      if (results[8]?.status === 'fulfilled') setUsersList(results[8].value.data || []);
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

  const filteredSources = useMemo(() => {
    return sources.filter((s) => {
      if (sourceFilters.district && !String(s.district || '').toLowerCase().includes(sourceFilters.district.toLowerCase())) return false;
      if (sourceFilters.status && s.identityVerificationStatus !== sourceFilters.status) return false;
      if (sourceFilters.q) {
        const q = sourceFilters.q.toLowerCase();
        const hay = `${s.sourceId} ${s.sourceName} ${s.village} ${s.block}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [sources, sourceFilters]);

  const labDistricts = useMemo(
    () => Array.from(new Set(labs.map((l) => l.district).filter(Boolean))).sort(),
    [labs]
  );

  const filteredLabs = useMemo(() => {
    return labs.filter((l) => {
      if (labFilters.district && l.district !== labFilters.district) return false;
      if (labFilters.recognitionType && l.accreditation?.recognitionType !== labFilters.recognitionType) return false;
      if (labFilters.locationStatus && (l.locationStatus || 'LOCATION_UNVERIFIED') !== labFilters.locationStatus) return false;
      if (labFilters.q) {
        const q = labFilters.q.toLowerCase();
        if (!`${l.laboratoryId} ${l.name} ${l.district}`.toLowerCase().includes(q)) return false;
      }
      return true;
    });
  }, [labs, labFilters]);

  const filteredAuditLogs = useMemo(() => {
    return auditLogs.filter((log) => {
      if (auditFilter.action && !String(log.action || '').toLowerCase().includes(auditFilter.action.toLowerCase())) return false;
      if (auditFilter.entityType && log.entityType !== auditFilter.entityType) return false;
      return true;
    });
  }, [auditLogs, auditFilter]);

  const filteredUsers = useMemo(() => {
    if (!userSearch.trim()) return usersList;
    const q = userSearch.toLowerCase();
    return usersList.filter((u) => `${u.name} ${u.email} ${u.role}`.toLowerCase().includes(q));
  }, [usersList, userSearch]);

  if (!authLoading && !user) {
    return <Navigate to="/login" replace />;
  }

  const canVerify = user?.role === 'ADMIN' || user?.role === 'VERIFIER';

  const handleCreateSource = async (e) => {
    e.preventDefault();
    setError('');
    setActionMessage('');
    try {
      await waterSafeApi.adminCreateSource(newSource);
      setNewSource({ sourceId: '', sourceName: '', sourceType: 'public_tube_well', district: 'Nadia', block: '', village: '' });
      setActionMessage('Water source registered in pending verification status.');
      await loadDashboardData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleVerifySource = async (sourceId, decision) => {
    setError('');
    try {
      await waterSafeApi.adminVerifySource(sourceId, decision, 'Reviewed via admin dashboard');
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

  const handleUpdateUser = async (userId, updates) => {
    setError('');
    try {
      await waterSafeApi.adminUpdateUser(userId, updates);
      setActionMessage('User access updated and recorded in audit log.');
      await loadDashboardData();
    } catch (err) {
      setError(err.message);
    }
  };

  const parseImportRows = () => {
    const trimmed = importText.trim();
    if (!trimmed) return [];
    if (trimmed.startsWith('[')) return JSON.parse(trimmed);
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
      setImportPreviewRows(parseImportRows());
    } catch (err) {
      setError(err.message || 'Unable to parse CSV/JSON.');
    }
  };

  const handleImportFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportText(await file.text());
    setImportPreviewRows(null);
  };

  const handleImportPublicSources = async (e) => {
    e.preventDefault();
    setError('');
    setImportReport(null);
    try {
      const rows = importPreviewRows || parseImportRows();
      const payload = {
        rows,
        datasetName: importDatasetName,
        sourceUrl: importSourceUrl,
        datasetYear: importYear,
        recordOrigin: importRecordOrigin,
      };
      const res =
        importTarget === 'laboratories'
          ? await waterSafeApi.adminImportLaboratories(payload)
          : importTarget === 'tests'
            ? await waterSafeApi.adminImportTests(payload)
            : await waterSafeApi.adminImportPublicSources(payload);
      setImportReport(res.data);
      setImportPreviewRows(null);
      setActionMessage(`Import (${importTarget}) finished: ${res.data.importedCount} imported.`);
      await loadDashboardData();
    } catch (err) {
      setError(err.message || 'Import failed.');
    }
  };

  const handleDownloadImportErrors = () => {
    if (!importReport?.errors?.length) return;
    const csvLines = ['row,id,reason', ...importReport.errors.map((e) => `${e.row},"${e.sourceId || e.laboratoryId || ''}","${String(e.reason || '').replace(/"/g, '""')}"`)];
    const blob = new Blob([csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `watersafe-${importTarget}-import-errors.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const tabTitles = {
    overview: 'Administration Dashboard',
    cgwb: 'CGWB Groundwater Data',
    sources: 'Public Water Sources',
    labs: 'Water-Testing Laboratories',
    standards: 'Water Quality Standards (BIS IS 10500:2012)',
    datasets: 'Official Data Sources & Import',
    requests: 'Source Verification Queue',
    users: 'User Management',
    roles: 'Roles & Permissions',
    audit: 'Audit Logs',
    analytics: 'Reports & Statistics',
    settings: 'Platform Settings',
    health: 'System Health',
  };

  return (
    <AdminLayout
      title={tabTitles[activeTab] || 'Administration Dashboard'}
      subtitle={`Signed in as ${user?.name || user?.email || 'Administrator'} • ${new Date().toLocaleDateString()}`}
      actions={
        <SecondaryButton onClick={loadDashboardData} className="px-3 py-1.5 text-xs min-h-[40px]">
          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
          Refresh
        </SecondaryButton>
      }
    >
      {error && (
        <div role="alert" className="mb-4 flex items-center gap-2 rounded-[10px] border border-[#D95A00] bg-[#F7E5D2] px-4 py-3 text-xs font-semibold text-[#702900]">
          <AlertTriangle className="h-4 w-4 shrink-0 text-[#D95A00]" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {actionMessage && (
        <div role="status" className="mb-4 flex items-center gap-2 rounded-[10px] border border-[#F5A000] bg-[#F7E5D2]/60 px-4 py-3 text-xs font-semibold text-[#702900]">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#D95A00]" aria-hidden="true" />
          <span>{actionMessage}</span>
        </div>
      )}

      {loading && !overview ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="ws-card h-24 animate-pulse bg-[#F7E5D2]/30 p-4" />
          ))}
        </div>
      ) : (
        <>
          {activeTab === 'overview' && overview && (
            <div className="space-y-6">
              {/* Status Bar */}
              <div className="ws-card flex flex-wrap items-center justify-between gap-3 p-4 text-xs">
                <div className="flex flex-wrap items-center gap-3">
                  <span className={`inline-flex items-center gap-1.5 rounded-[8px] px-2.5 py-1 font-bold ${systemHealth?.databaseConnected ? 'bg-[#F5A000] text-[#702900]' : 'border border-[#D95A00] bg-[#F7E5D2] text-[#702900]'}`}>
                    MongoDB: {systemHealth?.databaseConnected ? 'Connected' : 'Disconnected'}
                  </span>
                  <span className="font-semibold text-[#702900]">
                    Pending Verifications: <strong className="font-mono">{(overview.pendingSources || 0) + (overview.pendingTests || 0) + (overview.pendingReports || 0)}</strong>
                  </span>
                  <span className="font-semibold text-[#702900]">
                    Open Community / Testing Requests: <strong className="font-mono">{(overview.communityReportsAwaitingReview || 0) + (overview.testingRequestsAwaitingReview || 0)}</strong>
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Link to="/admin/verification" className="font-bold text-[#702900] underline decoration-[#D95A00]">
                    Open Verification Queue →
                  </Link>
                </div>
              </div>

              {/* Three Official Data Source Cards */}
              {overview.sourceStatusSummary && (
                <div className="grid gap-4 md:grid-cols-3">
                  {[
                    { title: 'Public Drinking-Water Sources', info: overview.sourceStatusSummary.publicSources, to: '/admin?tab=sources' },
                    { title: 'CGWB Monitoring Stations', info: overview.sourceStatusSummary.cgwbStations, to: '/admin?tab=cgwb' },
                    { title: 'Water-Testing Laboratories', info: overview.sourceStatusSummary.laboratories, to: '/admin?tab=labs' },
                  ].map(({ title, info, to }) => (
                    <Link key={title} to={to} className="ws-card ws-card-interactive block p-4 space-y-1.5 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <h2 className="font-bold text-[#702900]">{title}</h2>
                        <span className={`rounded px-2 py-0.5 text-[11px] font-bold ${info.connected ? 'bg-[#F5A000] text-[#702900]' : 'border border-[#D95A00] bg-[#F7E5D2] text-[#702900]'}`}>
                          {info.statusLabel}
                        </span>
                      </div>
                      <p className="text-[#702900]">Total records: <strong className="font-mono">{info.connectedRecords}</strong> • Imported: <strong className="font-mono">{info.importedRecords}</strong></p>
                      {'nablAccredited' in info && (
                        <>
                          <p className="text-[#702900]/85">PHED-managed: <strong>{info.phedManaged ?? 0}</strong> • NGO-managed: <strong>{info.ngoManaged ?? 0}</strong></p>
                          <p className="text-[#702900]/85">NABL-accredited: <strong>{info.nablAccredited}</strong> • Govt-recognized: <strong>{info.phedRecognized}</strong></p>
                        </>
                      )}
                      {'withTestingHistory' in info && (
                        <>
                          <p className="text-[#702900]/85">Official PHED: <strong>{info.officialPhedRecords ?? 0}</strong> • Other documented: <strong>{info.otherDocumentedRecords ?? 0}</strong></p>
                          <p className="text-[#702900]/85">With history: <strong>{info.withTestingHistory}</strong> • Awaiting verification: <strong>{info.awaitingVerification}</strong></p>
                        </>
                      )}
                      <p className="text-[#702900]/80">
                        Verified GPS: {info.withVerifiedCoordinates ?? (info.connectedRecords - info.missingCoordinates)} • Missing GPS: {info.missingCoordinates} • Failed: {info.failedImports}
                      </p>
                      <p className="text-[11px] text-[#702900]/75">
                        Year: {info.datasetYear} • Last import: {info.lastSuccessfulImport ? new Date(info.lastSuccessfulImport).toLocaleString() : 'Never'}
                      </p>
                    </Link>
                  ))}
                </div>
              )}

              {/* Real MongoDB KPIs */}
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                {[
                  { label: 'CGWB Stations (Separate)', value: overview.cgwbStations },
                  { label: 'CGWB Observations', value: overview.cgwbObservations },
                  { label: 'Public Water Sources', value: overview.totalSources },
                  { label: 'Laboratories', value: overview.totalLabs },
                  { label: 'Verified GPS Labs', value: overview.sourceStatusSummary?.laboratories?.withVerifiedCoordinates ?? 0 },
                  { label: 'Lab Tests Recorded', value: overview.totalTests },
                  { label: 'Pending Tests & Reports', value: (overview.pendingTests || 0) + (overview.pendingReports || 0) },
                  { label: 'Community Submissions', value: overview.communityReportsTotal || 0 },
                  { label: 'Testing Requests', value: overview.testingRequestsTotal || 0 },
                  { label: 'Standards & Resources', value: `${standards.length} / ${overview.dataSources}` },
                ].map((m) => (
                  <div key={m.label} className="ws-card p-4">
                    <div className="font-mono text-2xl font-bold text-[#702900]">{m.value}</div>
                    <div className="mt-1 text-xs text-[#702900]/80">{m.label}</div>
                  </div>
                ))}
              </div>

              {/* Real Analytics Charts */}
              {analytics && (
                <div className="grid gap-6 lg:grid-cols-2">
                  <AdminBarChart title="CGWB Groundwater Stations by District (Top 12)" items={analytics.stationsByDistrict} />
                  <AdminBarChart title="CGWB Observations by Year" items={analytics.observationsByYear} />
                  <AdminBarChart title="Parameter-Wise Monitoring Coverage" items={analytics.parameterCoverage} />
                  <AdminBarChart title="Laboratory Distribution by District (Top 12)" items={analytics.labsByDistrict} />
                </div>
              )}
            </div>
          )}

          {activeTab === 'cgwb' && (
            <div className="space-y-6">
              <div className="ws-card p-5 space-y-2 text-xs">
                <h2 className="text-sm font-bold text-[#702900]">CGWB / NWIC Groundwater Monitoring Layer (Strictly Separate)</h2>
                <p className="text-[#702900]/85">
                  Stations in MongoDB: <strong className="font-mono">{overview?.cgwbStations || 0}</strong> • Observations: <strong className="font-mono">{overview?.cgwbObservations || 0}</strong>. Regional aquifer stations are never merged with public drinking-water sources.
                </p>
                <div className="pt-2">
                  <PrimaryButton to="/map" className="text-xs">Open Interactive CGWB Map</PrimaryButton>
                </div>
              </div>
              {analytics && (
                <div className="grid gap-6 lg:grid-cols-2">
                  <AdminBarChart title="CGWB Stations by District" items={analytics.stationsByDistrict} />
                  <AdminBarChart title="CGWB Observations by Year" items={analytics.observationsByYear} />
                </div>
              )}
            </div>
          )}

          {activeTab === 'sources' && (
            <div className="space-y-6">
              {canVerify && (
                <form onSubmit={handleCreateSource} className="ws-card p-5 space-y-4">
                  <h2 className="text-sm font-bold text-[#702900]">Register New Public Water Source (Administrator Registered)</h2>
                  <div className="grid gap-3 sm:grid-cols-3">
                    <input required placeholder="Source ID (e.g. WSC-NAD-001)" value={newSource.sourceId} onChange={(e) => setNewSource({ ...newSource, sourceId: e.target.value })} className="min-h-[40px] rounded-[10px] border border-[#F7E5D2] px-3 py-2 text-xs text-[#702900]" />
                    <input required placeholder="Source Name" value={newSource.sourceName} onChange={(e) => setNewSource({ ...newSource, sourceName: e.target.value })} className="min-h-[40px] rounded-[10px] border border-[#F7E5D2] px-3 py-2 text-xs text-[#702900]" />
                    <select value={newSource.sourceType} onChange={(e) => setNewSource({ ...newSource, sourceType: e.target.value })} className="min-h-[40px] rounded-[10px] border border-[#F7E5D2] px-3 py-2 text-xs text-[#702900]">
                      <option value="public_tube_well">Public Tube Well</option>
                      <option value="handpump">Handpump</option>
                      <option value="piped_water_standpost">Piped Standpost</option>
                      <option value="school_water_point">School Water Point</option>
                    </select>
                    <input required placeholder="District" value={newSource.district} onChange={(e) => setNewSource({ ...newSource, district: e.target.value })} className="min-h-[40px] rounded-[10px] border border-[#F7E5D2] px-3 py-2 text-xs text-[#702900]" />
                    <input placeholder="Block" value={newSource.block} onChange={(e) => setNewSource({ ...newSource, block: e.target.value })} className="min-h-[40px] rounded-[10px] border border-[#F7E5D2] px-3 py-2 text-xs text-[#702900]" />
                    <input placeholder="Village" value={newSource.village} onChange={(e) => setNewSource({ ...newSource, village: e.target.value })} className="min-h-[40px] rounded-[10px] border border-[#F7E5D2] px-3 py-2 text-xs text-[#702900]" />
                  </div>
                  <div className="flex flex-wrap gap-3">
                    <PrimaryButton type="submit" className="text-xs">Register Source</PrimaryButton>
                    <SecondaryButton to="/admin?tab=datasets" className="text-xs">CSV / JSON Bulk Import</SecondaryButton>
                  </div>
                </form>
              )}

              <div className="ws-card p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-sm font-bold text-[#702900]">Registered Public Water Sources ({filteredSources.length})</h2>
                  <div className="flex flex-wrap gap-2">
                    <input placeholder="Search ID / name / village…" value={sourceFilters.q} onChange={(e) => setSourceFilters({ ...sourceFilters, q: e.target.value })} className="rounded-[8px] border border-[#F7E5D2] px-3 py-1.5 text-xs text-[#702900]" />
                    <input placeholder="District…" value={sourceFilters.district} onChange={(e) => setSourceFilters({ ...sourceFilters, district: e.target.value })} className="rounded-[8px] border border-[#F7E5D2] px-3 py-1.5 text-xs text-[#702900]" />
                    <select value={sourceFilters.status} onChange={(e) => setSourceFilters({ ...sourceFilters, status: e.target.value })} className="rounded-[8px] border border-[#F7E5D2] px-3 py-1.5 text-xs text-[#702900]">
                      <option value="">All Statuses</option>
                      <option value="pending">Pending Verification</option>
                      <option value="verified">Verified</option>
                    </select>
                  </div>
                </div>
                {filteredSources.length === 0 ? (
                  <p className="rounded-[8px] border border-dashed border-[#F7E5D2] bg-[#F7E5D2]/25 p-5 text-xs text-[#702900]/80">
                    <span className="font-bold text-[#702900]">SOURCE DATA ACCESS PENDING:</span> Official PHED source-level records could not be bulk-downloaded (`0` records in MongoDB). Register a verified source above or import permitted PHED CSV/JSON records via Official Data Sources.
                  </p>
                ) : (
                  filteredSources.map((src) => (
                    <div key={src.sourceId} className="flex flex-wrap items-center justify-between gap-3 rounded-[8px] border border-[#F7E5D2] p-3 text-xs">
                      <div>
                        <span className="font-mono font-bold text-[#702900]">{src.sourceId}</span> — {src.sourceName} ({src.district})
                        <p className="text-[#702900]/75">
                          Status: <strong>{src.identityVerificationStatus}</strong> • {src.location?.coordinates ? 'Location Verified' : 'Location Unverified'}
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <Link to={`/sources/${encodeURIComponent(src.sourceId)}`} className="font-bold text-[#702900] underline">Public Page</Link>
                        {canVerify && src.identityVerificationStatus === 'pending' && (
                          <SecondaryButton onClick={() => handleVerifySource(src.sourceId, 'verified')} className="px-2.5 py-1 text-xs min-h-[36px]">Verify</SecondaryButton>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {activeTab === 'labs' && (
            <div className="space-y-6">
              <div className="ws-card p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-sm font-bold text-[#702900]">Water-Testing Laboratories ({filteredLabs.length} / {labs.length})</h2>
                  <div className="flex flex-wrap gap-2">
                    <input placeholder="Search name or ID…" value={labFilters.q} onChange={(e) => setLabFilters({ ...labFilters, q: e.target.value })} className="rounded-[8px] border border-[#F7E5D2] px-3 py-1.5 text-xs text-[#702900]" />
                    <select value={labFilters.district} onChange={(e) => setLabFilters({ ...labFilters, district: e.target.value })} className="rounded-[8px] border border-[#F7E5D2] px-3 py-1.5 text-xs text-[#702900]">
                      <option value="">All Districts</option>
                      {labDistricts.map((d) => <option key={d} value={d}>{d}</option>)}
                    </select>
                    <select value={labFilters.recognitionType} onChange={(e) => setLabFilters({ ...labFilters, recognitionType: e.target.value })} className="rounded-[8px] border border-[#F7E5D2] px-3 py-1.5 text-xs text-[#702900]">
                      <option value="">All Accreditations</option>
                      <option value="nabl_accredited">NABL Accredited</option>
                      <option value="government_recognition">PHED Recognized</option>
                    </select>
                    <select value={labFilters.locationStatus} onChange={(e) => setLabFilters({ ...labFilters, locationStatus: e.target.value })} className="rounded-[8px] border border-[#F7E5D2] px-3 py-1.5 text-xs text-[#702900]">
                      <option value="">All Locations</option>
                      <option value="LOCATION_VERIFIED">Location Verified</option>
                      <option value="LOCATION_UNVERIFIED">Location Unavailable</option>
                    </select>
                  </div>
                </div>

                {selectedLab && (
                  <div className="rounded-[10px] border border-[#F5A000] bg-[#F7E5D2]/50 p-4 text-xs space-y-1">
                    <div className="flex justify-between gap-2">
                      <h3 className="font-bold text-[#702900]">{selectedLab.name} ({selectedLab.laboratoryId})</h3>
                      <button type="button" onClick={() => setSelectedLab(null)} className="font-bold underline cursor-pointer">Close</button>
                    </div>
                    <p>District: {selectedLab.district} • Category: {selectedLab.phedManagementCategory || selectedLab.laboratoryCategory}</p>
                    <p>Status: {selectedLab.accreditation?.recognitionType === 'nabl_accredited' ? 'NABL VERIFIED' : 'PHED RECOGNIZED'} • Location: {selectedLab.locationStatus || 'LOCATION_UNVERIFIED'}</p>
                    <p>Address: {selectedLab.address}</p>
                  </div>
                )}

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-[#F7E5D2] text-[#702900]/80">
                      <tr>
                        <th className="py-2 pr-3">ID</th>
                        <th className="py-2 pr-3">Laboratory Name</th>
                        <th className="py-2 pr-3">District</th>
                        <th className="py-2 pr-3">Accreditation</th>
                        <th className="py-2 pr-3">Location</th>
                        <th className="py-2">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F7E5D2]">
                      {filteredLabs.slice(0, 60).map((lab) => (
                        <tr key={lab.laboratoryId}>
                          <td className="py-2 pr-3 font-mono font-bold">{lab.laboratoryId}</td>
                          <td className="py-2 pr-3 font-semibold">{lab.name}</td>
                          <td className="py-2 pr-3">{lab.district}</td>
                          <td className="py-2 pr-3">
                            <span className="rounded bg-[#F5A000] px-1.5 py-0.5 text-[10px] font-bold text-[#702900]">
                              {lab.accreditation?.recognitionType === 'nabl_accredited' ? 'NABL Accredited' : 'PHED Recognized'}
                            </span>
                          </td>
                          <td className="py-2 pr-3 font-mono text-[11px]">{lab.locationStatus || 'LOCATION_UNVERIFIED'}</td>
                          <td className="py-2">
                            <button type="button" onClick={() => setSelectedLab(lab)} className="font-bold text-[#702900] underline cursor-pointer">
                              Inspect
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'standards' && (
            <div className="ws-card p-5 space-y-3">
              <h2 className="text-sm font-bold text-[#702900]">Water Quality Standards ({standards.length})</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-[#F7E5D2] text-[#702900]/80">
                    <tr>
                      <th className="py-2 pr-3">Parameter</th>
                      <th className="py-2 pr-3">Unit</th>
                      <th className="py-2 pr-3">Acceptable</th>
                      <th className="py-2 pr-3">Permissible</th>
                      <th className="py-2">Reference</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F7E5D2]">
                    {standards.map((st) => (
                      <tr key={st.standardId || st.parameterCode}>
                        <td className="py-2 pr-3 font-bold">{st.parameterName}</td>
                        <td className="py-2 pr-3 font-mono">{st.unit || '—'}</td>
                        <td className="py-2 pr-3 font-mono">{st.acceptableLimit ?? st.minAcceptable ?? '—'}</td>
                        <td className="py-2 pr-3 font-mono">{st.permissibleLimit ?? 'No relaxation'}</td>
                        <td className="py-2">{st.standardName}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'requests' && (
            <div className="ws-card p-5 space-y-3">
              <h2 className="text-sm font-bold text-[#702900]">Source Verification &amp; Community Submissions ({requests.length})</h2>
              {requests.length === 0 ? (
                <p className="text-xs text-[#702900]/80">No pending source requests.</p>
              ) : (
                requests.map((req) => (
                  <div key={req.requestId} className="flex flex-wrap items-center justify-between gap-3 rounded-[8px] border border-[#F7E5D2] p-3 text-xs">
                    <div>
                      <span className="font-mono font-bold">{req.requestId}</span> • {req.district} {req.village ? `(${req.village})` : ''} — Status: <strong>{req.moderationStatus}</strong>
                    </div>
                    {canVerify && req.moderationStatus === 'pending' && (
                      <div className="flex gap-2">
                        <SecondaryButton onClick={() => handleModerateRequest(req.requestId, 'approved')} className="px-2.5 py-1 text-xs min-h-[36px]">Approve</SecondaryButton>
                        <SecondaryButton onClick={() => handleModerateRequest(req.requestId, 'rejected')} className="px-2.5 py-1 text-xs min-h-[36px]">Reject</SecondaryButton>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === 'datasets' && (
            <div className="space-y-6">
              <form onSubmit={handleImportPublicSources} className="ws-card p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-sm font-bold text-[#702900]">Admin-Controlled CSV / JSON Dataset Import</h2>
                  <select
                    aria-label="Import dataset type"
                    value={importTarget}
                    onChange={(e) => {
                      setImportTarget(e.target.value);
                      setImportPreviewRows(null);
                      setImportReport(null);
                    }}
                    className="rounded-[10px] border border-[#F7E5D2] bg-white px-3 py-1.5 text-xs font-semibold text-[#702900]"
                  >
                    <option value="sources">Public Drinking-Water Sources</option>
                    <option value="laboratories">Water-Testing Laboratories</option>
                    <option value="tests">Source Testing Observations</option>
                  </select>
                </div>
                <p className="text-xs text-[#702900]/80">
                  {importTarget === 'laboratories' ? (
                    <>Columns: <span className="font-mono">laboratoryId,name,district,address,phedManagementCategory,recognitionType,certificateNumber,accreditedParameters,latitude,longitude</span>.</>
                  ) : importTarget === 'tests' ? (
                    <>Columns: <span className="font-mono">testId,sourceId,sampleId,laboratoryId,collectionDate,parameter,value,unit,originalReportId</span>. Must match an existing verified <span className="font-mono">sourceId</span>.</>
                  ) : (
                    <>Columns: <span className="font-mono">sourceId,district,block,gramPanchayat,village,sourceType,sourceSite,operationalStatus,latitude,longitude</span>. Missing coordinates are preserved as unavailable.</>
                  )}
                </p>
                <div className="grid gap-3 sm:grid-cols-4">
                  <input value={importDatasetName} onChange={(e) => setImportDatasetName(e.target.value)} placeholder="Dataset Name" className="rounded-[10px] border border-[#F7E5D2] px-3 py-2 text-xs text-[#702900]" />
                  <input value={importSourceUrl} onChange={(e) => setImportSourceUrl(e.target.value)} placeholder="Official Source URL" className="rounded-[10px] border border-[#F7E5D2] px-3 py-2 text-xs text-[#702900]" />
                  <input value={importYear} onChange={(e) => setImportYear(e.target.value)} placeholder="Dataset Year" className="rounded-[10px] border border-[#F7E5D2] px-3 py-2 text-xs text-[#702900]" />
                  {importTarget === 'sources' && (
                    <select value={importRecordOrigin} onChange={(e) => setImportRecordOrigin(e.target.value)} className="rounded-[10px] border border-[#F7E5D2] bg-white px-3 py-2 text-xs text-[#702900]">
                      <option value="phed_wqmis">PHED WQMIS Record</option>
                      <option value="phed_web_gis">Official PHED GIS Record</option>
                      <option value="phed_source_booklet">PHED Source Booklet</option>
                      <option value="admin_registered">Admin-Registered</option>
                    </select>
                  )}
                </div>
                <input type="file" accept=".csv,.json,text/csv,application/json" onChange={handleImportFile} className="text-xs text-[#702900]" />
                <textarea rows={4} required value={importText} onChange={(e) => { setImportText(e.target.value); setImportPreviewRows(null); }} placeholder="Paste CSV (with header row) or JSON array here..." className="w-full rounded-[10px] border border-[#F7E5D2] p-3 font-mono text-xs text-[#702900]" />
                <div className="flex flex-wrap gap-3">
                  <SecondaryButton type="button" onClick={handlePreviewImport} className="text-xs">Preview Rows</SecondaryButton>
                  <PrimaryButton type="submit" className="text-xs">
                    <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                    Confirm &amp; Import
                  </PrimaryButton>
                  {importReport?.errors?.length > 0 && (
                    <SecondaryButton type="button" onClick={handleDownloadImportErrors} className="text-xs">
                      Download Rejected CSV ({importReport.errors.length})
                    </SecondaryButton>
                  )}
                </div>
                {importPreviewRows && (
                  <div className="rounded-[8px] border border-[#F7E5D2] bg-[#F7E5D2]/40 p-3 text-xs text-[#702900] space-y-1">
                    <p className="font-bold">Preview: {importPreviewRows.length} rows parsed (first 3):</p>
                    {importPreviewRows.slice(0, 3).map((r, i) => <p key={i} className="font-mono text-[11px]">{JSON.stringify(r)}</p>)}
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
                {dataSources.map((ds) => (
                  <div key={ds.sourceId} className="rounded-[8px] border border-[#F7E5D2] p-3 text-xs space-y-1">
                    <p className="font-bold text-[#702900]">{ds.datasetName} {ds.datasetYear ? `(${ds.datasetYear})` : ''}</p>
                    <p className="text-[#702900]/85">
                      Publisher: {ds.publisher} • Records: {ds.recordCount} • Rejected: {ds.rejectedCount || 0} • Missing GPS: {ds.missingCoordinatesCount || 0} • Status: {ds.validationStatus || 'validated'}
                    </p>
                    {ds.fileHash && <p className="font-mono text-[11px] text-[#702900]/75">SHA-256: {ds.fileHash}</p>}
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'users' && (
            <div className="ws-card p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-sm font-bold text-[#702900]">User Management ({filteredUsers.length})</h2>
                <input placeholder="Search user name, email, role…" value={userSearch} onChange={(e) => setUserSearch(e.target.value)} className="rounded-[8px] border border-[#F7E5D2] px-3 py-1.5 text-xs text-[#702900]" />
              </div>
              {user?.role !== 'ADMIN' ? (
                <p className="text-xs text-[#702900]/80">Administrator privileges are required to manage user accounts.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-[#F7E5D2] text-[#702900]/80">
                      <tr>
                        <th className="py-2 pr-3">Name</th>
                        <th className="py-2 pr-3">Email</th>
                        <th className="py-2 pr-3">Role</th>
                        <th className="py-2 pr-3">Status</th>
                        <th className="py-2">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F7E5D2]">
                      {filteredUsers.map((u) => {
                        const isSelf = String(u._id) === String(user.id);
                        return (
                          <tr key={u._id}>
                            <td className="py-2 pr-3 font-semibold">{u.name}</td>
                            <td className="py-2 pr-3 font-mono">{u.email}</td>
                            <td className="py-2 pr-3">
                              <select
                                disabled={isSelf}
                                value={u.role}
                                onChange={(e) => handleUpdateUser(u._id, { role: e.target.value })}
                                className="rounded border border-[#F7E5D2] px-2 py-1 text-xs disabled:opacity-50"
                              >
                                {ROLE_MATRIX.map((r) => <option key={r.role} value={r.role}>{r.role}</option>)}
                              </select>
                            </td>
                            <td className="py-2 pr-3">{u.isActive ? 'Active' : 'Disabled'}</td>
                            <td className="py-2">
                              <button
                                type="button"
                                disabled={isSelf}
                                onClick={() => handleUpdateUser(u._id, { isActive: !u.isActive })}
                                className="font-bold underline disabled:opacity-40 cursor-pointer"
                              >
                                {isSelf ? 'Current Session' : u.isActive ? 'Disable' : 'Enable'}
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {activeTab === 'roles' && (
            <div className="ws-card p-5 space-y-3">
              <h2 className="text-sm font-bold text-[#702900]">RBAC Roles &amp; Permissions</h2>
              <div className="space-y-2">
                {ROLE_MATRIX.map((r) => (
                  <div key={r.role} className="rounded-[8px] border border-[#F7E5D2] p-3 text-xs">
                    <span className="rounded bg-[#F5A000] px-2 py-0.5 font-bold text-[#702900]">{r.role}</span>
                    <p className="mt-1.5 text-[#702900]/85">{r.perms}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'audit' && (
            <div className="ws-card p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-sm font-bold text-[#702900]">Immutable Audit Logs ({filteredAuditLogs.length})</h2>
                <div className="flex flex-wrap gap-2">
                  <input placeholder="Filter action…" value={auditFilter.action} onChange={(e) => setAuditFilter({ ...auditFilter, action: e.target.value })} className="rounded-[8px] border border-[#F7E5D2] px-3 py-1.5 text-xs text-[#702900]" />
                  <select value={auditFilter.entityType} onChange={(e) => setAuditFilter({ ...auditFilter, entityType: e.target.value })} className="rounded-[8px] border border-[#F7E5D2] px-3 py-1.5 text-xs text-[#702900]">
                    <option value="">All Categories</option>
                    <option value="WaterSource">WaterSource</option>
                    <option value="DataSource">DataSource</option>
                    <option value="User">User</option>
                    <option value="Report">Report</option>
                    <option value="QRCodeRecord">QRCodeRecord</option>
                  </select>
                </div>
              </div>
              {filteredAuditLogs.length === 0 ? (
                <p className="text-xs text-[#702900]/80">No audit events recorded yet.</p>
              ) : (
                filteredAuditLogs.map((log) => (
                  <div key={log._id} className="rounded-[8px] border border-[#F7E5D2] p-3 text-xs">
                    <span className="font-mono font-bold text-[#702900]">{log.action}</span> • {log.entityType}:{log.entityId} • {new Date(log.timestamp).toLocaleString()}
                    <p className="mt-0.5 text-[#702900]/80">{log.changeSummary}</p>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === 'analytics' && analytics && (
            <div className="grid gap-6 lg:grid-cols-2">
              <AdminBarChart title="1. Groundwater Stations by District" items={analytics.stationsByDistrict} />
              <AdminBarChart title="2. Groundwater Observations by Year" items={analytics.observationsByYear} />
              <AdminBarChart title="3. Parameter-Wise Monitoring Coverage" items={analytics.parameterCoverage} />
              <AdminBarChart title="4. Laboratory Distribution by District" items={analytics.labsByDistrict} />
              <AdminBarChart title="5. Laboratory Verification Status" items={analytics.labVerificationStatus} />
              <AdminBarChart title="6. Water-Source Testing Status" items={analytics.sourceTestingStatus} emptyText="0 public water sources registered yet." />
              <AdminBarChart title="7. Community Requests by Status" items={analytics.communityByStatus} emptyText="0 community reports submitted yet." />
              <AdminBarChart title="8. Monthly Platform Activity" items={analytics.monthlyActivity} emptyText="0 audit events recorded yet." />
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="ws-card p-5 space-y-4 text-xs">
              <h2 className="text-sm font-bold text-[#702900]">Platform Settings</h2>
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-[8px] border border-[#F7E5D2] p-3">
                <div>
                  <p className="font-bold text-[#702900]">Interface Language</p>
                  <p className="text-[#702900]/80">Switch between English and Bengali across the admin and public interface.</p>
                </div>
                <div className="flex gap-2">
                  <SecondaryButton onClick={() => setLanguage('en')} className={`px-3 py-1.5 text-xs min-h-[36px] ${language === 'en' ? 'border-[#D95A00] bg-[#F7E5D2]' : ''}`}>English</SecondaryButton>
                  <SecondaryButton onClick={() => setLanguage('bn')} className={`px-3 py-1.5 text-xs min-h-[36px] ${language === 'bn' ? 'border-[#D95A00] bg-[#F7E5D2]' : ''}`}>বাংলা</SecondaryButton>
                </div>
              </div>
              <div className="rounded-[8px] border border-[#F7E5D2] p-3">
                <p className="font-bold text-[#702900]">Offline &amp; PWA Cache Rules</p>
                <p className="mt-1 text-[#702900]/80">Auth, Admin, Report, Community, and Testing Request endpoints are strictly NetworkOnly in `vite.config.js`.</p>
              </div>
            </div>
          )}

          {activeTab === 'health' && (
            <div className="space-y-4">
              {!systemHealth ? (
                <div role="alert" className="rounded-[10px] border border-[#D95A00] bg-[#F7E5D2] p-4 text-xs font-bold text-[#702900]">
                  System health endpoint is unreachable. Check backend server connectivity on port 5000.
                </div>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 text-xs">
                  <div className="ws-card p-4">
                    <p className="text-[#702900]/75">Backend API</p>
                    <p className="mt-1 text-base font-bold text-[#702900]">{systemHealth.apiStatus}</p>
                  </div>
                  <div className="ws-card p-4">
                    <p className="text-[#702900]/75">MongoDB ({systemHealth.databaseName})</p>
                    <p className="mt-1 text-base font-bold text-[#702900]">
                      {systemHealth.databaseConnected ? 'Connected' : 'Disconnected'}
                    </p>
                  </div>
                  <div className="ws-card p-4">
                    <p className="text-[#702900]/75">Report Storage Disk</p>
                    <p className="mt-1 text-base font-bold text-[#702900]">
                      {systemHealth.storageAccessible ? 'Accessible' : 'Unavailable'}
                    </p>
                  </div>
                  <div className="ws-card p-4">
                    <p className="text-[#702900]/75">API Uptime</p>
                    <p className="mt-1 font-mono text-base font-bold text-[#702900]">{systemHealth.uptimeSeconds}s</p>
                  </div>
                </div>
              )}
              <SecondaryButton onClick={() => setSearchParams({ tab: 'datasets' })} className="text-xs">
                Inspect Data Import History
              </SecondaryButton>
            </div>
          )}
        </>
      )}
    </AdminLayout>
  );
}
