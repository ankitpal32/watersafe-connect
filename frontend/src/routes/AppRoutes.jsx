import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router';
import { Container } from '../components/ui/Container';
import { HomePage } from '../pages/HomePage';

const AboutPage = lazy(() =>
  import('../pages/AboutPage').then((m) => ({ default: m.AboutPage }))
);
const AdminCommunityCasesPage = lazy(() =>
  import('../pages/AdminCommunityCasesPage').then((m) => ({
    default: m.AdminCommunityCasesPage,
  }))
);
const AdminDashboardPage = lazy(() =>
  import('../pages/AdminDashboardPage').then((m) => ({
    default: m.AdminDashboardPage,
  }))
);
const AdminFollowupsPage = lazy(() =>
  import('../pages/AdminFollowupsPage').then((m) => ({
    default: m.AdminFollowupsPage,
  }))
);
const AdminOfficialResourcesPage = lazy(() =>
  import('../pages/AdminOfficialResourcesPage').then((m) => ({
    default: m.AdminOfficialResourcesPage,
  }))
);
const AdminPilotPage = lazy(() =>
  import('../pages/AdminPilotPage').then((m) => ({
    default: m.AdminPilotPage,
  }))
);
const AdminQrCodesPage = lazy(() =>
  import('../pages/AdminQrCodesPage').then((m) => ({ default: m.AdminQrCodesPage }))
);
const AdminReportsPage = lazy(() =>
  import('../pages/AdminReportsPage').then((m) => ({ default: m.AdminReportsPage }))
);
const AdminSamplesPage = lazy(() =>
  import('../pages/AdminSamplesPage').then((m) => ({ default: m.AdminSamplesPage }))
);
const AdminTestingRequestsPage = lazy(() =>
  import('../pages/AdminTestingRequestsPage').then((m) => ({
    default: m.AdminTestingRequestsPage,
  }))
);
const AdminVerificationPage = lazy(() =>
  import('../pages/AdminVerificationPage').then((m) => ({
    default: m.AdminVerificationPage,
  }))
);
const CommunityGuidelinesPage = lazy(() =>
  import('../pages/CommunityGuidelinesPage').then((m) => ({
    default: m.CommunityGuidelinesPage,
  }))
);
const HelpPage = lazy(() =>
  import('../pages/HelpPage').then((m) => ({ default: m.HelpPage }))
);
const LaboratoriesPage = lazy(() =>
  import('../pages/LaboratoriesPage').then((m) => ({ default: m.LaboratoriesPage }))
);
const LaboratoryDetailPage = lazy(() =>
  import('../pages/LaboratoryDetailPage').then((m) => ({
    default: m.LaboratoryDetailPage,
  }))
);
const LearnPage = lazy(() =>
  import('../pages/LearnPage').then((m) => ({ default: m.LearnPage }))
);
const LoginPage = lazy(() =>
  import('../pages/LoginPage').then((m) => ({ default: m.LoginPage }))
);
const MapPage = lazy(() =>
  import('../pages/MapPage').then((m) => ({ default: m.MapPage }))
);
const NotFoundPage = lazy(() =>
  import('../pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage }))
);
const PublicSourceQrPage = lazy(() =>
  import('../pages/PublicSourceQrPage').then((m) => ({
    default: m.PublicSourceQrPage,
  }))
);
const ReportIssuePage = lazy(() =>
  import('../pages/ReportIssuePage').then((m) => ({ default: m.ReportIssuePage }))
);
const RequestTestingPage = lazy(() =>
  import('../pages/RequestTestingPage').then((m) => ({
    default: m.RequestTestingPage,
  }))
);
const SourceDetailPage = lazy(() =>
  import('../pages/SourceDetailPage').then((m) => ({ default: m.SourceDetailPage }))
);
const SourceHistoryPage = lazy(() =>
  import('../pages/SourceHistoryPage').then((m) => ({
    default: m.SourceHistoryPage,
  }))
);
const SourcesPage = lazy(() =>
  import('../pages/SourcesPage').then((m) => ({ default: m.SourcesPage }))
);
const TestDetailPage = lazy(() =>
  import('../pages/TestDetailPage').then((m) => ({ default: m.TestDetailPage }))
);
const TrackRequestPage = lazy(() =>
  import('../pages/TrackRequestPage').then((m) => ({ default: m.TrackRequestPage }))
);

function RouteLoadingFallback() {
  return (
    <Container className="py-12">
      <p className="text-sm text-[#702900]/80" role="status">
        Loading…
      </p>
    </Container>
  );
}

export function AppRoutes() {
  return (
    <Suspense fallback={<RouteLoadingFallback />}>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/sources" element={<SourcesPage />} />
        <Route path="/s/:publicCode" element={<PublicSourceQrPage />} />
        <Route path="/map" element={<MapPage />} />
        <Route path="/sources/:sourceId" element={<SourceDetailPage />} />
        <Route path="/sources/:sourceId/history" element={<SourceHistoryPage />} />
        <Route path="/tests/:testId" element={<TestDetailPage />} />
        <Route path="/learn" element={<LearnPage />} />
        <Route path="/laboratories" element={<LaboratoriesPage />} />
        <Route path="/laboratories/:laboratoryId" element={<LaboratoryDetailPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/help" element={<HelpPage />} />
        <Route path="/report-issue" element={<ReportIssuePage />} />
        <Route path="/request-testing" element={<RequestTestingPage />} />
        <Route path="/track-request" element={<TrackRequestPage />} />
        <Route path="/community-guidelines" element={<CommunityGuidelinesPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/admin" element={<AdminDashboardPage />} />
        <Route path="/admin/samples" element={<AdminSamplesPage />} />
        <Route path="/admin/reports" element={<AdminReportsPage />} />
        <Route path="/admin/verification" element={<AdminVerificationPage />} />
        <Route path="/admin/qr-codes" element={<AdminQrCodesPage />} />
        <Route path="/admin/community-cases" element={<AdminCommunityCasesPage />} />
        <Route path="/admin/testing-requests" element={<AdminTestingRequestsPage />} />
        <Route path="/admin/followups" element={<AdminFollowupsPage />} />
        <Route path="/admin/official-resources" element={<AdminOfficialResourcesPage />} />
        <Route path="/admin/pilot" element={<AdminPilotPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
}
