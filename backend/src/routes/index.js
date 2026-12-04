import { Router } from 'express';
import {
  adminCreateFollowUp,
  adminCreateLaboratory,
  adminCreateSource,
  adminCreateTestRecord,
  adminListAuditLogs,
  adminListDataSources,
  adminImportLaboratories,
  adminImportPublicSources,
  adminImportTests,
  adminListFollowUps,
  getAdminAnalytics,
  adminListUsers,
  adminUpdateUser,
  getAdminSystemHealth,
  adminListLaboratories,
  adminListReports,
  adminListSourceRequests,
  adminListSources,
  adminListTests,
  adminModerateSourceRequest,
  adminUpdateLaboratory,
  adminUpdateSource,
  adminUploadReport,
  adminVerifyReport,
  adminVerifySource,
  adminVerifyTestRecord,
  getAdminOverview,
} from '../controllers/adminController.js';
import { getCsrf, getMe, login, logout } from '../controllers/authController.js';
import {
  getGroundwaterStationById,
  getGroundwaterSummary,
  getStationObservations,
  listGroundwaterStations,
} from '../controllers/groundwaterController.js';
import {
  addSampleEvent,
  createSample,
  getSampleById,
  listSampleEvents,
  listSamples,
} from '../controllers/sampleController.js';
import {
  getSourceHistory,
  getStandardById,
  getStandardsByParameter,
  getTestReportReference,
  listStandards,
} from '../controllers/standardsAndHistoryController.js';
import {
  approveReport,
  createReportVersion,
  getVerificationDetail,
  getVerificationQueue,
  rejectReport,
  requestReportCorrection,
} from '../controllers/verificationController.js';
import {
  downloadQrImage,
  generateQrForSource,
  getPublicSourceByCode,
  getPublicSourceHistoryByCode,
  getPublicSourceReportsByCode,
  getQrCodeDetail,
  getSourceQrHistory,
  listQrCodes,
  regenerateQrImage,
  replaceQrCode,
  revokeQrCode,
} from '../controllers/qrController.js';
import {
  adminAcceptCommunityReport,
  adminAddCaseEvent,
  adminCreateOfficialResource,
  adminCreateReferral,
  adminGetCommunityReport,
  adminGetTestingRequest,
  adminListCaseEvents,
  adminListCommunityReports,
  adminListOfficialResources,
  adminListTestingRequests,
  adminRejectCommunityReport,
  adminRequestInformation,
  adminReviewCommunityReport,
  adminRevokeCaseToken,
  adminUpdateOfficialResource,
  adminUpdateReferral,
  adminUpdateTestingRequest,
  getCommunityReportStatus,
  getTestingRequestStatus,
  listPublicOfficialResources,
  submitCommunityReport,
  submitTestingRequest,
} from '../controllers/communityAndTestingController.js';
import {
  addPilotEvidence,
  createPilotSession,
  createPilotStudy,
  getPilotDashboard,
  recordPilotFeedback,
  recordPilotTaskResponse,
  registerPilotParticipant,
} from '../controllers/pilotController.js';
import { getLiveHealth, getReadyHealth } from '../controllers/healthController.js';
import {
  downloadReportPdf,
  getPublicLaboratoryById,
  getPublicTestById,
  listPublicLaboratories,
  submitSourceRequest,
} from '../controllers/labAndTestController.js';
import {
  getNearbyPublicSources,
  getPublicSourceById,
  getSourceTests,
  listPublicSources,
} from '../controllers/sourceController.js';
import { requireAuth, requireCsrf, requireRoles } from '../middleware/auth.js';
import {
  loginRateLimiter,
  publicSubmissionLimiter,
} from '../middleware/rateLimiter.js';
import { uploadPdfMiddleware } from '../middleware/upload.js';

const router = Router();

// Health
router.get('/health/live', getLiveHealth);
router.get('/health/ready', getReadyHealth);

// Auth
router.get('/auth/csrf', getCsrf);
router.get('/auth/me', getMe);
router.post('/auth/login', loginRateLimiter, requireCsrf, login);
router.post('/auth/logout', requireAuth, requireCsrf, logout);

// Public Water Sources
router.get('/sources', listPublicSources);
router.get('/sources/nearby', getNearbyPublicSources);
router.get('/sources/:sourceId', getPublicSourceById);
router.get('/sources/:sourceId/history', getSourceHistory);
router.get('/sources/:sourceId/tests', getSourceTests);

// Groundwater Stations (CGWB - strictly separate)
router.get('/groundwater/stations', listGroundwaterStations);
router.get('/groundwater/stations/:stationId', getGroundwaterStationById);
router.get('/groundwater/stations/:stationId/observations', getStationObservations);
router.get('/groundwater/summary', getGroundwaterSummary);

// Laboratories, Tests & Standards
router.get('/laboratories', listPublicLaboratories);
router.get('/laboratories/:laboratoryId', getPublicLaboratoryById);
router.get('/tests/:testId', getPublicTestById);
router.get('/tests/:testId/report', getTestReportReference);
router.get('/standards', listStandards);
router.get('/standards/:standardId', getStandardById);
router.get('/standards/parameters/:parameterCode', getStandardsByParameter);
router.get('/reports/:reportId/download', downloadReportPdf);

// Public QR Resolution Routes (read-only, no auth required)
router.get('/public/sources/:publicCode', getPublicSourceByCode);
router.get('/public/sources/:publicCode/history', getPublicSourceHistoryByCode);
router.get('/public/sources/:publicCode/reports', getPublicSourceReportsByCode);

// Step 08: Public Community Reporting, Testing Requests & Official Resources
router.post('/public/community-reports', publicSubmissionLimiter, requireCsrf, submitCommunityReport);
router.get('/public/community-reports/:caseId/status', getCommunityReportStatus);
router.post('/public/testing-requests', publicSubmissionLimiter, requireCsrf, submitTestingRequest);
router.get('/public/testing-requests/:requestId/status', getTestingRequestStatus);
router.get('/public/official-resources', listPublicOfficialResources);

// Public Source Requests (moderated)
router.post('/source-requests', publicSubmissionLimiter, requireCsrf, submitSourceRequest);

// Administrative & Verification Routes
router.use('/admin', requireAuth, requireCsrf);

router.get('/admin/overview', requireRoles('ADMIN', 'VERIFIER', 'LAB_OPERATOR'), getAdminOverview);

router.get('/admin/sources', requireRoles('ADMIN', 'VERIFIER'), adminListSources);
router.post('/admin/sources', requireRoles('ADMIN', 'VERIFIER'), adminCreateSource);
router.patch('/admin/sources/:sourceId', requireRoles('ADMIN', 'VERIFIER'), adminUpdateSource);
router.post('/admin/sources/:sourceId/verify', requireRoles('ADMIN', 'VERIFIER'), adminVerifySource);

router.get('/admin/laboratories', requireRoles('ADMIN', 'VERIFIER'), adminListLaboratories);
router.post('/admin/laboratories', requireRoles('ADMIN'), adminCreateLaboratory);
router.patch('/admin/laboratories/:laboratoryId', requireRoles('ADMIN'), adminUpdateLaboratory);

router.get('/admin/tests', requireRoles('ADMIN', 'VERIFIER', 'LAB_OPERATOR'), adminListTests);
router.post('/admin/tests', requireRoles('ADMIN', 'VERIFIER', 'LAB_OPERATOR'), adminCreateTestRecord);
router.patch('/admin/tests/:testId/verify', requireRoles('ADMIN', 'VERIFIER'), adminVerifyTestRecord);

router.get('/admin/reports', requireRoles('ADMIN', 'VERIFIER', 'LAB_OPERATOR'), adminListReports);
router.post(
  '/admin/reports',
  requireRoles('ADMIN', 'VERIFIER', 'LAB_OPERATOR'),
  uploadPdfMiddleware,
  adminUploadReport
);
router.post(
  '/admin/reports/:reportId/versions',
  requireRoles('ADMIN', 'VERIFIER', 'LAB_OPERATOR'),
  uploadPdfMiddleware,
  createReportVersion
);
router.patch('/admin/reports/:reportId/verify', requireRoles('ADMIN', 'VERIFIER'), adminVerifyReport);

// Samples & Traceability
router.post('/admin/samples', requireRoles('ADMIN', 'VERIFIER', 'LAB_OPERATOR'), createSample);
router.get('/admin/samples', requireRoles('ADMIN', 'VERIFIER', 'LAB_OPERATOR'), listSamples);
router.get('/admin/samples/:sampleId', requireRoles('ADMIN', 'VERIFIER', 'LAB_OPERATOR'), getSampleById);
router.get('/admin/samples/:sampleId/events', requireRoles('ADMIN', 'VERIFIER', 'LAB_OPERATOR'), listSampleEvents);
router.post('/admin/samples/:sampleId/events', requireRoles('ADMIN', 'VERIFIER', 'LAB_OPERATOR'), addSampleEvent);

// Verification Centre
router.get('/admin/verification/queue', requireRoles('ADMIN', 'VERIFIER'), getVerificationQueue);
router.get('/admin/verification/:reportId', requireRoles('ADMIN', 'VERIFIER'), getVerificationDetail);
router.post('/admin/verification/:reportId/approve', requireRoles('ADMIN', 'VERIFIER'), approveReport);
router.post('/admin/verification/:reportId/reject', requireRoles('ADMIN', 'VERIFIER'), rejectReport);
router.post('/admin/verification/:reportId/request-correction', requireRoles('ADMIN', 'VERIFIER'), requestReportCorrection);

// QR Code Lifecycle Administration
router.post('/admin/sources/:sourceId/qr', requireRoles('ADMIN'), generateQrForSource);
router.get('/admin/sources/:sourceId/qr', requireRoles('ADMIN', 'VERIFIER'), getSourceQrHistory);
router.get('/admin/qr-codes', requireRoles('ADMIN', 'VERIFIER'), listQrCodes);
router.get('/admin/qr-codes/:qrId', requireRoles('ADMIN', 'VERIFIER'), getQrCodeDetail);
router.get('/admin/qr-codes/:qrId/download', requireRoles('ADMIN', 'VERIFIER'), downloadQrImage);
router.post('/admin/qr-codes/:qrId/regenerate', requireRoles('ADMIN'), regenerateQrImage);
router.post('/admin/qr-codes/:qrId/replace', requireRoles('ADMIN'), replaceQrCode);
router.post('/admin/qr-codes/:qrId/revoke', requireRoles('ADMIN'), revokeQrCode);

// Step 08: Admin Community Cases, Testing Requests, Referrals & Official Resources
router.get('/admin/community-reports', requireRoles('ADMIN', 'VERIFIER'), adminListCommunityReports);
router.get('/admin/community-reports/:caseId', requireRoles('ADMIN', 'VERIFIER'), adminGetCommunityReport);
router.patch('/admin/community-reports/:caseId/review', requireRoles('ADMIN', 'VERIFIER'), adminReviewCommunityReport);
router.post('/admin/community-reports/:caseId/request-information', requireRoles('ADMIN', 'VERIFIER'), adminRequestInformation);
router.post('/admin/community-reports/:caseId/accept', requireRoles('ADMIN', 'VERIFIER'), adminAcceptCommunityReport);
router.post('/admin/community-reports/:caseId/reject', requireRoles('ADMIN', 'VERIFIER'), adminRejectCommunityReport);
router.post('/admin/community-reports/:caseId/revoke-token', requireRoles('ADMIN'), adminRevokeCaseToken);

router.get('/admin/testing-requests', requireRoles('ADMIN', 'VERIFIER'), adminListTestingRequests);
router.get('/admin/testing-requests/:requestId', requireRoles('ADMIN', 'VERIFIER'), adminGetTestingRequest);
router.patch('/admin/testing-requests/:requestId', requireRoles('ADMIN', 'VERIFIER'), adminUpdateTestingRequest);

router.post('/admin/cases/:caseId/referrals', requireRoles('ADMIN', 'VERIFIER'), adminCreateReferral);
router.patch('/admin/referrals/:referralId', requireRoles('ADMIN', 'VERIFIER'), adminUpdateReferral);
router.get('/admin/cases/:caseId/events', requireRoles('ADMIN', 'VERIFIER'), adminListCaseEvents);
router.post('/admin/cases/:caseId/events', requireRoles('ADMIN', 'VERIFIER'), adminAddCaseEvent);

router.get('/admin/official-resources', requireRoles('ADMIN', 'VERIFIER'), adminListOfficialResources);
router.post('/admin/official-resources', requireRoles('ADMIN'), adminCreateOfficialResource);
router.patch('/admin/official-resources/:resourceId', requireRoles('ADMIN'), adminUpdateOfficialResource);

// Step 10: Pilot Evaluation & Impact Measurement
router.get('/admin/pilot/dashboard', requireRoles('ADMIN', 'VERIFIER'), getPilotDashboard);
router.post('/admin/pilot/studies', requireRoles('ADMIN'), createPilotStudy);
router.post('/admin/pilot/participants', requireRoles('ADMIN', 'VERIFIER'), registerPilotParticipant);
router.post('/admin/pilot/sessions', requireRoles('ADMIN', 'VERIFIER'), createPilotSession);
router.post('/admin/pilot/responses', requireRoles('ADMIN', 'VERIFIER'), recordPilotTaskResponse);
router.post('/admin/pilot/feedback', requireRoles('ADMIN', 'VERIFIER'), recordPilotFeedback);
router.post('/admin/pilot/evidence', requireRoles('ADMIN', 'VERIFIER'), addPilotEvidence);

router.get('/admin/source-requests', requireRoles('ADMIN', 'VERIFIER'), adminListSourceRequests);
router.patch('/admin/source-requests/:requestId', requireRoles('ADMIN', 'VERIFIER'), adminModerateSourceRequest);

router.get('/admin/data-sources', requireRoles('ADMIN', 'VERIFIER'), adminListDataSources);
router.post('/admin/import/laboratories', requireRoles('ADMIN'), adminImportLaboratories);
router.post('/admin/import/sources', requireRoles('ADMIN'), adminImportPublicSources);
router.post('/admin/import/tests', requireRoles('ADMIN'), adminImportTests);
router.get('/admin/analytics', requireRoles('ADMIN', 'VERIFIER', 'LAB_OPERATOR'), getAdminAnalytics);
router.get('/admin/users', requireRoles('ADMIN'), adminListUsers);
router.patch('/admin/users/:userId', requireRoles('ADMIN'), adminUpdateUser);
router.get('/admin/system-health', requireRoles('ADMIN', 'VERIFIER', 'LAB_OPERATOR'), getAdminSystemHealth);
router.get('/admin/follow-ups', requireRoles('ADMIN', 'VERIFIER'), adminListFollowUps);
router.post('/admin/follow-ups', requireRoles('ADMIN', 'VERIFIER'), adminCreateFollowUp);
router.get('/admin/audit-logs', requireRoles('ADMIN', 'VERIFIER'), adminListAuditLogs);

export default router;
