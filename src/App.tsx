import { lazy, Suspense, useMemo } from 'react';
import { useLocation, useRoutes } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import Header from './components/Header';
import ErrorBoundary from './components/ErrorBoundary';
import Footer from './components/Footer';
import AIChatWidget from './components/AIChatWidget';
import AdminRoute from './components/AdminRoute';
import AdminLayout from './components/AdminLayout';
import RoleRoute from './components/RoleRoute';

const LandingPage = lazy(() => import('./pages/public/LandingPage'));
const EventsPage = lazy(() => import('./pages/public/EventsPage'));
const EventDetailsPage = lazy(() => import('./pages/public/EventDetailsPage'));
const LoginPage = lazy(() => import('./pages/public/LoginPage'));
const RegisterPage = lazy(() => import('./pages/public/RegisterPage'));
const ForgotPasswordPage = lazy(() => import('./pages/public/ForgotPasswordPage'));
const VerifyEmailPage = lazy(() => import('./pages/public/VerifyEmailPage'));
const ParticipantDashboardPage = lazy(() => import('./pages/participant/ParticipantDashboardPage'));
const ParticipantEventsPage = lazy(() => import('./pages/participant/MyEventsPage'));
const RegistrationPage = lazy(() => import('./pages/participant/RegistrationPage'));
const RegistrationSuccessPage = lazy(() => import('./pages/participant/RegistrationSuccessPage'));
const ParticipantCertificatesPage = lazy(() => import('./pages/participant/CertificatesPage'));
const ParticipantProfilePage = lazy(() => import('./pages/participant/ParticipantProfilePage'));
const AdminDashboardPage = lazy(() => import('./pages/admin/AdminDashboardPage'));
const AdminEventsPage = lazy(() => import('./pages/admin/AdminEventsPage'));
const ParticipantManagerPage = lazy(() => import('./pages/admin/ParticipantManagerPage'));
const RegistrationManagerPage = lazy(() => import('./pages/admin/RegistrationManagerPage'));
const AttendancePage = lazy(() => import('./pages/admin/AttendancePage'));
const AnnouncementsPage = lazy(() => import('./pages/admin/AnnouncementsPage'));
const NotificationsPage = lazy(() => import('./pages/admin/NotificationsPage'));
const ReportsPage = lazy(() => import('./pages/admin/ReportsPage'));
const PaymentManagerPage = lazy(() => import('./pages/admin/PaymentManagerPage'));
const CertificateManagerPage = lazy(() => import('./pages/admin/CertificateManagerPage'));
const AnalyticsPage = lazy(() => import('./pages/admin/AnalyticsPage'));
const AdvancedAnalyticsPage = lazy(() => import('./pages/admin/AdvancedAnalyticsPage'));
const SettingsPage = lazy(() => import('./pages/admin/SettingsPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));
const AIDashboardPage = lazy(() => import('./pages/admin/AIDashboardPage'));
const AIKnowledgeEditorPage = lazy(() => import('./pages/admin/AIKnowledgeEditorPage'));
const AISettingsPage = lazy(() => import('./pages/admin/AISettingsPage'));
const CertificateVerifyPage = lazy(() => import('./pages/public/CertificateVerifyPage'));
const PaymentPage = lazy(() => import('./pages/participant/PaymentPage'));
const ContestManagerPage = lazy(() => import('./pages/admin/ContestManagerPage'));
const ProblemManagerPage = lazy(() => import('./pages/admin/ProblemManagerPage'));
const ContestPage = lazy(() => import('./pages/participant/ContestPage'));
const QuizManagerPage = lazy(() => import('./pages/admin/QuizManagerPage'));
const QuizPage = lazy(() => import('./pages/participant/QuizPage'));
const WinnersPage = lazy(() => import('./pages/public/WinnersPage'));
const WinnerDetailsPage = lazy(() => import('./pages/public/WinnerDetailsPage'));
const ParticipantResultsPage = lazy(() => import('./pages/participant/ParticipantResultsPage'));
const WinnerManagerPage = lazy(() => import('./pages/admin/WinnerManagerPage'));
const QRScannerPage = lazy(() => import('./pages/admin/QRScannerPage'));
const CoordinatorDashboardPage = lazy(() => import('./pages/coordinator/CoordinatorDashboardPage'));
const ParticipantAttendancePage = lazy(() => import('./pages/participant/ParticipantAttendancePage'));
const GalleryPage = lazy(() => import('./pages/public/GalleryPage'));
const ContactPage = lazy(() => import('./pages/public/ContactPage'));

const routeFallback = (
  <div className="flex min-h-[40vh] items-center justify-center px-6 py-12 text-sm font-medium text-slate-600 dark:text-slate-300">
    Loading page…
  </div>
);

const ROUTES = [
  { path: '/', element: <LandingPage /> },
  { path: '/events', element: <EventsPage /> },
  { path: '/events/:eventId', element: <EventDetailsPage /> },
  { path: '/login', element: <LoginPage /> },
  { path: '/register', element: <RegisterPage /> },
  { path: '/forgot-password', element: <ForgotPasswordPage /> },
  { path: '/verify-email', element: <VerifyEmailPage /> },
  {
    path: '/dashboard',
    element: (
      <RoleRoute roles={['participant']}> 
        <ParticipantDashboardPage />
      </RoleRoute>
    ),
  },
  {
    path: '/dashboard/profile',
    element: (
      <RoleRoute roles={['participant']}>
        <ParticipantProfilePage />
      </RoleRoute>
    ),
  },
  {
    path: '/dashboard/register',
    element: (
      <RoleRoute roles={['participant']}> 
        <RegistrationPage />
      </RoleRoute>
    ),
  },
  {
    path: '/dashboard/registration-success',
    element: (
      <RoleRoute roles={['participant']}> 
        <RegistrationSuccessPage />
      </RoleRoute>
    ),
  },
  {
    path: '/dashboard/events',
    element: (
      <RoleRoute roles={['participant']}> 
        <ParticipantEventsPage />
      </RoleRoute>
    ),
  },
  {
    path: '/dashboard/certificates',
    element: (
      <RoleRoute roles={['participant']}> 
        <ParticipantCertificatesPage />
      </RoleRoute>
    ),
  },
  {
    path: '/dashboard/payment',
    element: (
      <RoleRoute roles={['participant']}> 
        <PaymentPage />
      </RoleRoute>
    ),
  },
  { path: '/verify/:certificateId', element: <CertificateVerifyPage /> },
  {
    path: '/admin',
    element: (
      <AdminRoute>
        <AdminLayout>
          <AdminDashboardPage />
        </AdminLayout>
      </AdminRoute>
    ),
  },
  {
    path: '/admin/winners',
    element: (
      <AdminRoute>
        <AdminLayout>
          <WinnerManagerPage />
        </AdminLayout>
      </AdminRoute>
    ),
  },
  {
    path: '/admin/ai',
    element: (
      <AdminRoute>
        <AdminLayout>
          <AIDashboardPage />
        </AdminLayout>
      </AdminRoute>
    ),
  },
  {
    path: '/admin/ai/knowledge',
    element: (
      <AdminRoute>
        <AdminLayout>
          <AIKnowledgeEditorPage />
        </AdminLayout>
      </AdminRoute>
    ),
  },
  {
    path: '/admin/ai/settings',
    element: (
      <AdminRoute>
        <AdminLayout>
          <AISettingsPage />
        </AdminLayout>
      </AdminRoute>
    ),
  },
  {
    path: '/admin/winners/:eventId',
    element: (
      <AdminRoute>
        <AdminLayout>
          <WinnerManagerPage />
        </AdminLayout>
      </AdminRoute>
    ),
  },
  {
    path: '/admin/participants',
    element: (
      <AdminRoute>
        <AdminLayout>
          <ParticipantManagerPage />
        </AdminLayout>
      </AdminRoute>
    ),
  },
  {
    path: '/admin/events',
    element: (
      <AdminRoute>
        <AdminLayout>
          <AdminEventsPage />
        </AdminLayout>
      </AdminRoute>
    ),
  },
  {
    path: '/admin/registrations',
    element: (
      <AdminRoute>
        <AdminLayout>
          <RegistrationManagerPage />
        </AdminLayout>
      </AdminRoute>
    ),
  },
  {
    path: '/admin/attendance',
    element: (
      <AdminRoute>
        <AdminLayout>
          <AttendancePage />
        </AdminLayout>
      </AdminRoute>
    ),
  },
  {
    path: '/admin/attendance/scan/:eventId?',
    element: (
      <AdminRoute>
        <AdminLayout>
          <QRScannerPage />
        </AdminLayout>
      </AdminRoute>
    ),
  },
  {
    path: '/coordinator',
    element: (
      <RoleRoute roles={["event-coordinator", "admin"]}>
        <CoordinatorDashboardPage />
      </RoleRoute>
    ),
  },
  {
    path: '/coordinator/scan/:eventId?',
    element: (
      <RoleRoute roles={["event-coordinator", "admin"]}>
        <QRScannerPage />
      </RoleRoute>
    ),
  },
  {
    path: '/dashboard/attendance',
    element: (
      <RoleRoute roles={["participant"]}>
        <ParticipantAttendancePage />
      </RoleRoute>
    ),
  },
  {
    path: '/admin/announcements',
    element: (
      <AdminRoute>
        <AdminLayout>
          <AnnouncementsPage />
        </AdminLayout>
      </AdminRoute>
    ),
  },
  {
    path: '/admin/notifications',
    element: (
      <AdminRoute>
        <AdminLayout>
          <NotificationsPage />
        </AdminLayout>
      </AdminRoute>
    ),
  },
  {
    path: '/admin/reports',
    element: (
      <AdminRoute>
        <AdminLayout>
          <ReportsPage />
        </AdminLayout>
      </AdminRoute>
    ),
  },
  {
    path: '/admin/certificates',
    element: (
      <AdminRoute>
        <AdminLayout>
          <CertificateManagerPage />
        </AdminLayout>
      </AdminRoute>
    ),
  },
  {
    path: '/admin/contests',
    element: (
      <AdminRoute>
        <AdminLayout>
          <ContestManagerPage />
        </AdminLayout>
      </AdminRoute>
    ),
  },
  {
    path: '/admin/problems/:contestId',
    element: (
      <AdminRoute>
        <AdminLayout>
          <ProblemManagerPage />
        </AdminLayout>
      </AdminRoute>
    ),
  },
  {
    path: '/admin/quizzes',
    element: (
      <AdminRoute>
        <AdminLayout>
          <QuizManagerPage />
        </AdminLayout>
      </AdminRoute>
    ),
  },
  {
    path: '/quiz/:eventId',
    element: (
      <RoleRoute roles={['participant']}>
        <QuizPage />
      </RoleRoute>
    ),
  },
  {
    path: '/winners',
    element: <WinnersPage />,
  },
  {
    path: '/winners/:eventId',
    element: <WinnerDetailsPage />,
  },
  {
    path: '/gallery',
    element: <GalleryPage />,
  },
  {
    path: '/contact',
    element: <ContactPage />,
  },
  {
    path: '/dashboard/results',
    element: (
      <RoleRoute roles={["participant"]}>
        <ParticipantResultsPage />
      </RoleRoute>
    ),
  },
  {
    path: '/contest/:contestId',
    element: (
      <RoleRoute roles={["participant"]}>
        <ContestPage />
      </RoleRoute>
    ),
  },
  {
    path: '/admin/payments',
    element: (
      <AdminRoute>
        <AdminLayout>
          <PaymentManagerPage />
        </AdminLayout>
      </AdminRoute>
    ),
  },
  {
    path: '/admin/analytics',
    element: (
      <AdminRoute>
        <AdminLayout>
          <AdvancedAnalyticsPage />
        </AdminLayout>
      </AdminRoute>
    ),
  },
  {
    path: '/admin/analytics/legacy',
    element: (
      <AdminRoute>
        <AdminLayout>
          <AnalyticsPage />
        </AdminLayout>
      </AdminRoute>
    ),
  },
  {
    path: '/admin/settings',
    element: (
      <AdminRoute>
        <AdminLayout>
          <SettingsPage />
        </AdminLayout>
      </AdminRoute>
    ),
  },
  { path: '*', element: <NotFoundPage /> },
];

function App() {
  const location = useLocation();
  const routes = useRoutes(ROUTES);
  const pageKey = useMemo(() => location.pathname, [location.pathname]);

  return (
    <div className="app-shell min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <Header />
      <ErrorBoundary>
        <Suspense fallback={routeFallback}>
          <AnimatePresence mode="wait" initial={false} onExitComplete={() => window.scrollTo(0, 0)}>
            <motion.div
              key={pageKey}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.3 }}
              className="pb-10"
            >
              {routes}
            </motion.div>
          </AnimatePresence>
        </Suspense>
      </ErrorBoundary>
      <AIChatWidget />
      <Footer />
    </div>
  );
}

export default App;
