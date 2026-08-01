import { AnimatePresence } from 'framer-motion';
import { Route, Routes, useLocation } from 'react-router-dom';
import AdminDashboardPage from '../pages/admin/AdminDashboardPage';
import AdminEventsPage from '../pages/admin/AdminEventsPage';
import AnalyticsPage from '../pages/admin/AnalyticsPage';
import CertificateManagerPage from '../pages/admin/CertificateManagerPage';
import RegistrationManagerPage from '../pages/admin/RegistrationManagerPage';
import SettingsPage from '../pages/admin/SettingsPage';
import EventDetailsPage from '../pages/public/EventDetailsPage';
import EventsPage from '../pages/public/EventsPage';
import LandingPage from '../pages/public/LandingPage';
import LoginPage from '../pages/public/LoginPage';
import NotFoundPage from '../pages/NotFoundPage';
import ParticipantCertificatesPage from '../pages/participant/CertificatesPage';
import ParticipantDashboardPage from '../pages/participant/ParticipantDashboardPage';
import ParticipantEventsPage from '../pages/participant/MyEventsPage';
import RegisterPage from '../pages/public/RegisterPage';
import ProtectedRoute from '../components/ProtectedRoute';
import AdminRoute from '../components/AdminRoute';
import PageContainer from '../components/ui/PageContainer';

function RoutesWithAnimation() {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route
          path="/"
          element={
            <PageContainer>
              <LandingPage />
            </PageContainer>
          }
        />
        <Route
          path="/events"
          element={
            <PageContainer>
              <EventsPage />
            </PageContainer>
          }
        />
        <Route
          path="/events/:eventId"
          element={
            <PageContainer>
              <EventDetailsPage />
            </PageContainer>
          }
        />
        <Route
          path="/login"
          element={
            <PageContainer>
              <LoginPage />
            </PageContainer>
          }
        />
        <Route
          path="/register"
          element={
            <PageContainer>
              <RegisterPage />
            </PageContainer>
          }
        />
        <Route
          element={
            <ProtectedRoute>
              <PageContainer>
                <ParticipantDashboardPage />
              </PageContainer>
            </ProtectedRoute>
          }
        >
          <Route path="/dashboard" element={<ParticipantDashboardPage />} />
          <Route path="/dashboard/events" element={<ParticipantEventsPage />} />
          <Route path="/dashboard/certificates" element={<ParticipantCertificatesPage />} />
        </Route>
        <Route
          element={
            <AdminRoute>
              <PageContainer>
                <AdminDashboardPage />
              </PageContainer>
            </AdminRoute>
          }
        >
          <Route path="/admin" element={<AdminDashboardPage />} />
          <Route path="/admin/events" element={<AdminEventsPage />} />
          <Route path="/admin/registrations" element={<RegistrationManagerPage />} />
          <Route path="/admin/certificates" element={<CertificateManagerPage />} />
          <Route path="/admin/analytics" element={<AnalyticsPage />} />
          <Route path="/admin/settings" element={<SettingsPage />} />
        </Route>
        <Route
          path="*"
          element={
            <PageContainer>
              <NotFoundPage />
            </PageContainer>
          }
        />
      </Routes>
    </AnimatePresence>
  );
}

export default RoutesWithAnimation;
