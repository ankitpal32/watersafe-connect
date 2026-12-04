import { apiRequest, getApiBaseUrl } from './apiClient';

export const waterSafeApi = {
  // Public Water Sources
  listSources(params = {}) {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v) qs.set(k, String(v));
    });
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return apiRequest(`/sources${suffix}`);
  },
  getSource(sourceId) {
    return apiRequest(`/sources/${encodeURIComponent(sourceId)}`);
  },
  getSourceTests(sourceId) {
    return apiRequest(`/sources/${encodeURIComponent(sourceId)}/tests`);
  },

  // Laboratories
  listLaboratories(params = {}) {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v) qs.set(k, String(v));
    });
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return apiRequest(`/laboratories${suffix}`);
  },

  // Groundwater (CGWB)
  listGroundwaterStations(params = {}) {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v) qs.set(k, String(v));
    });
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return apiRequest(`/groundwater/stations${suffix}`);
  },
  getStationObservations(stationId) {
    return apiRequest(
      `/groundwater/stations/${encodeURIComponent(stationId)}/observations`
    );
  },

  // Source Requests
  submitSourceRequest(payload) {
    return apiRequest('/source-requests', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  // Admin & Verifier
  getAdminOverview() {
    return apiRequest('/admin/overview');
  },
  adminListSources() {
    return apiRequest('/admin/sources');
  },
  adminCreateSource(payload) {
    return apiRequest('/admin/sources', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
  adminVerifySource(sourceId, decision, notes = '') {
    return apiRequest(`/admin/sources/${encodeURIComponent(sourceId)}/verify`, {
      method: 'POST',
      body: JSON.stringify({ decision, notes }),
    });
  },
  adminListLaboratories(params = {}) {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v) qs.set(k, String(v));
    });
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return apiRequest(`/admin/laboratories${suffix}`);
  },
  adminCreateLaboratory(payload) {
    return apiRequest('/admin/laboratories', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
  adminListTests() {
    return apiRequest('/admin/tests');
  },
  adminCreateTest(payload) {
    return apiRequest('/admin/tests', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
  adminVerifyTest(testId, decision, notes = '') {
    return apiRequest(`/admin/tests/${encodeURIComponent(testId)}/verify`, {
      method: 'PATCH',
      body: JSON.stringify({ decision, notes }),
    });
  },
  adminListReports() {
    return apiRequest('/admin/reports');
  },
  adminUploadReport(formData) {
    return apiRequest('/admin/reports', {
      method: 'POST',
      body: formData,
    });
  },
  adminVerifyReport(reportId, decision, isPublic = false, notes = '') {
    return apiRequest(`/admin/reports/${encodeURIComponent(reportId)}/verify`, {
      method: 'PATCH',
      body: JSON.stringify({ decision, isPublic, notes }),
    });
  },
  adminListSourceRequests() {
    return apiRequest('/admin/source-requests');
  },
  adminModerateSourceRequest(requestId, moderationStatus, reviewerNotes = '') {
    return apiRequest(
      `/admin/source-requests/${encodeURIComponent(requestId)}`,
      {
        method: 'PATCH',
        body: JSON.stringify({ moderationStatus, reviewerNotes }),
      }
    );
  },
  adminListDataSources() {
    return apiRequest('/admin/data-sources');
  },
  adminListFollowUps() {
    return apiRequest('/admin/follow-ups');
  },
  adminListAuditLogs() {
    return apiRequest('/admin/audit-logs');
  },
  getReportDownloadUrl(reportId) {
    return `${getApiBaseUrl()}/reports/${encodeURIComponent(reportId)}/download`;
  },

  // Step 06: Samples, Traceability, Verification, History & Standards
  getLaboratory(laboratoryId) {
    return apiRequest(`/laboratories/${encodeURIComponent(laboratoryId)}`);
  },
  getSourceHistory(sourceId) {
    return apiRequest(`/sources/${encodeURIComponent(sourceId)}/history`);
  },
  getTest(testId) {
    return apiRequest(`/tests/${encodeURIComponent(testId)}`);
  },
  getTestReport(testId) {
    return apiRequest(`/tests/${encodeURIComponent(testId)}/report`);
  },
  listStandards() {
    return apiRequest('/standards');
  },
  adminListSamples(params = {}) {
    const qs = new URLSearchParams(params).toString();
    return apiRequest(`/admin/samples${qs ? `?${qs}` : ''}`);
  },
  adminCreateSample(payload) {
    return apiRequest('/admin/samples', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
  adminGetSample(sampleId) {
    return apiRequest(`/admin/samples/${encodeURIComponent(sampleId)}`);
  },
  adminAddSampleEvent(sampleId, payload) {
    return apiRequest(`/admin/samples/${encodeURIComponent(sampleId)}/events`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
  adminCreateReportVersion(reportId, formData) {
    return apiRequest(`/admin/reports/${encodeURIComponent(reportId)}/versions`, {
      method: 'POST',
      body: formData,
    });
  },
  adminGetVerificationQueue() {
    return apiRequest('/admin/verification/queue');
  },
  adminGetVerificationDetail(reportId) {
    return apiRequest(`/admin/verification/${encodeURIComponent(reportId)}`);
  },
  adminApproveReport(reportId, payload) {
    return apiRequest(`/admin/verification/${encodeURIComponent(reportId)}/approve`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
  adminRejectReport(reportId, payload) {
    return apiRequest(`/admin/verification/${encodeURIComponent(reportId)}/reject`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
  adminRequestCorrection(reportId, payload) {
    return apiRequest(
      `/admin/verification/${encodeURIComponent(reportId)}/request-correction`,
      {
        method: 'POST',
        body: JSON.stringify(payload),
      }
    );
  },

  // Step 07: QR Codes & Permanent Public Source Pages
  getPublicSourceByCode(publicCode) {
    return apiRequest(`/public/sources/${encodeURIComponent(publicCode)}`);
  },
  getPublicSourceHistoryByCode(publicCode) {
    return apiRequest(`/public/sources/${encodeURIComponent(publicCode)}/history`);
  },
  getPublicSourceReportsByCode(publicCode) {
    return apiRequest(`/public/sources/${encodeURIComponent(publicCode)}/reports`);
  },
  adminListQrCodes(params = {}) {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v) qs.set(k, String(v));
    });
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return apiRequest(`/admin/qr-codes${suffix}`);
  },
  adminGenerateQr(sourceId, payload = {}) {
    return apiRequest(`/admin/sources/${encodeURIComponent(sourceId)}/qr`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
  adminGetQrDetail(qrId) {
    return apiRequest(`/admin/qr-codes/${encodeURIComponent(qrId)}`);
  },
  adminRegenerateQr(qrId) {
    return apiRequest(`/admin/qr-codes/${encodeURIComponent(qrId)}/regenerate`, {
      method: 'POST',
      body: JSON.stringify({}),
    });
  },
  adminReplaceQr(qrId, reason) {
    return apiRequest(`/admin/qr-codes/${encodeURIComponent(qrId)}/replace`, {
      method: 'POST',
      body: JSON.stringify({ reason }),
    });
  },
  adminRevokeQr(qrId, reason) {
    return apiRequest(`/admin/qr-codes/${encodeURIComponent(qrId)}/revoke`, {
      method: 'POST',
      body: JSON.stringify({ reason }),
    });
  },
  getQrDownloadUrl(qrId, format = 'png') {
    return `${getApiBaseUrl()}/admin/qr-codes/${encodeURIComponent(qrId)}/download?format=${format}`;
  },

  // Step 08: Community Reporting, Testing Requests, Tracking & Official Resources
  submitCommunityReport(payload) {
    return apiRequest('/public/community-reports', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
  trackCommunityReport(caseId, token) {
    return apiRequest(`/public/community-reports/${encodeURIComponent(caseId)}/status`, {
      headers: { 'X-Tracking-Token': token },
    });
  },
  submitTestingRequest(payload) {
    return apiRequest('/public/testing-requests', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
  trackTestingRequest(requestId, token) {
    return apiRequest(`/public/testing-requests/${encodeURIComponent(requestId)}/status`, {
      headers: { 'X-Tracking-Token': token },
    });
  },
  listPublicOfficialResources() {
    return apiRequest('/public/official-resources');
  },
  adminListCommunityReports(params = {}) {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v) qs.set(k, String(v));
    });
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return apiRequest(`/admin/community-reports${suffix}`);
  },
  adminGetCommunityReport(caseId) {
    return apiRequest(`/admin/community-reports/${encodeURIComponent(caseId)}`);
  },
  adminReviewCommunityReport(caseId, payload) {
    return apiRequest(`/admin/community-reports/${encodeURIComponent(caseId)}/review`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },
  adminAcceptCommunityReport(caseId) {
    return apiRequest(`/admin/community-reports/${encodeURIComponent(caseId)}/accept`, {
      method: 'POST',
      body: JSON.stringify({}),
    });
  },
  adminRejectCommunityReport(caseId, reason) {
    return apiRequest(`/admin/community-reports/${encodeURIComponent(caseId)}/reject`, {
      method: 'POST',
      body: JSON.stringify({ reason }),
    });
  },
  adminCreateReferral(caseId, payload) {
    return apiRequest(`/admin/cases/${encodeURIComponent(caseId)}/referrals`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
  adminListTestingRequests(params = {}) {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v) qs.set(k, String(v));
    });
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return apiRequest(`/admin/testing-requests${suffix}`);
  },
  adminUpdateTestingRequest(requestId, payload) {
    return apiRequest(`/admin/testing-requests/${encodeURIComponent(requestId)}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },
  adminListOfficialResources() {
    return apiRequest('/admin/official-resources');
  },
  adminUpdateOfficialResource(resourceId, payload) {
    return apiRequest(`/admin/official-resources/${encodeURIComponent(resourceId)}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },

  // Step 10: Pilot Evaluation Dashboard
  getPilotDashboard() {
    return apiRequest('/admin/pilot/dashboard');
  },
  adminImportPublicSources(payload) {
    return apiRequest('/admin/import/sources', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
  adminImportLaboratories(payload) {
    return apiRequest('/admin/import/laboratories', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
  adminImportTests(payload) {
    return apiRequest('/admin/import/tests', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
  getAdminAnalytics() {
    return apiRequest('/admin/analytics');
  },
  adminListUsers(params = {}) {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v) qs.set(k, String(v));
    });
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return apiRequest(`/admin/users${suffix}`);
  },
  adminUpdateUser(userId, payload) {
    return apiRequest(`/admin/users/${encodeURIComponent(userId)}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },
  getAdminSystemHealth() {
    return apiRequest('/admin/system-health');
  },
};
