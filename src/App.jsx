import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import ProtectedRoute from './components/ProtectedRoute';

import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import BrowseInternshipsPage from './pages/BrowseInternshipsPage';
import InternshipDetailPage from './pages/InternshipDetailPage';
import NotificationsPage from './pages/NotificationsPage';

import StudentDashboard from './pages/student/StudentDashboard';
import StudentApplications from './pages/student/StudentApplications';
import StudentSaved from './pages/student/StudentSaved';
import StudentProfilePage from './pages/student/StudentProfilePage';
import StudentCareerLab from './pages/student/StudentCareerLab';

import RecruiterDashboard from './pages/recruiter/RecruiterDashboard';
import RecruiterCompanyPage from './pages/recruiter/RecruiterCompanyPage';
import RecruiterInternshipsPage from './pages/recruiter/RecruiterInternshipsPage';
import RecruiterApplicantsPage from './pages/recruiter/RecruiterApplicantsPage';

import AdminDashboard from './pages/admin/AdminDashboard';
import AdminUsersPage from './pages/admin/AdminUsersPage';
import AdminInternshipsPage from './pages/admin/AdminInternshipsPage';
import AdminApplicationsPage from './pages/admin/AdminApplicationsPage';

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ThemeProvider>
        <AuthProvider>
          <BrowserRouter>
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/internships" element={<BrowseInternshipsPage />} />
            <Route path="/internships/:id" element={<InternshipDetailPage />} />

            {/* Authenticated Common Routes */}
            <Route
              path="/notifications"
              element={
                <ProtectedRoute roles={['student', 'recruiter', 'admin']}>
                  <NotificationsPage />
                </ProtectedRoute>
              }
            />

            {/* Student Routes */}
            <Route
              path="/student/dashboard"
              element={
                <ProtectedRoute roles={['student']}>
                  <StudentDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/student/applications"
              element={
                <ProtectedRoute roles={['student']}>
                  <StudentApplications />
                </ProtectedRoute>
              }
            />
            <Route
              path="/student/saved"
              element={
                <ProtectedRoute roles={['student']}>
                  <StudentSaved />
                </ProtectedRoute>
              }
            />
            <Route
              path="/student/profile"
              element={
                <ProtectedRoute roles={['student']}>
                  <StudentProfilePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/student/career-lab"
              element={
                <ProtectedRoute roles={['student']}>
                  <StudentCareerLab />
                </ProtectedRoute>
              }
            />

            {/* Recruiter Routes */}
            <Route
              path="/recruiter/dashboard"
              element={
                <ProtectedRoute roles={['recruiter']}>
                  <RecruiterDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/recruiter/company"
              element={
                <ProtectedRoute roles={['recruiter']}>
                  <RecruiterCompanyPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/recruiter/internships"
              element={
                <ProtectedRoute roles={['recruiter']}>
                  <RecruiterInternshipsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/recruiter/applicants"
              element={
                <ProtectedRoute roles={['recruiter']}>
                  <RecruiterApplicantsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/recruiter/internships/:internshipId/applicants"
              element={
                <ProtectedRoute roles={['recruiter', 'admin']}>
                  <RecruiterApplicantsPage />
                </ProtectedRoute>
              }
            />

            {/* Admin Routes */}
            <Route
              path="/admin/dashboard"
              element={
                <ProtectedRoute roles={['admin']}>
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/users"
              element={
                <ProtectedRoute roles={['admin']}>
                  <AdminUsersPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/internships"
              element={
                <ProtectedRoute roles={['admin']}>
                  <AdminInternshipsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/applications"
              element={
                <ProtectedRoute roles={['admin']}>
                  <AdminApplicationsPage />
                </ProtectedRoute>
              }
            />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
    </MotionConfig>
  );
}
