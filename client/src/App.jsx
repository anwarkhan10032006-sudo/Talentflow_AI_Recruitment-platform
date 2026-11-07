import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './components/ui/Toast';
import ProtectedRoute from './components/ProtectedRoute';

// Public Pages
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import DesignSystemShowcase from './pages/DesignSystemShowcase';

// Candidate Portal (Part 5)
import CandidateLayout from './layouts/CandidateLayout';
import CandidateOverviewPage from './pages/candidate/CandidateOverviewPage';
import FindJobsPage from './pages/candidate/FindJobsPage';
import ApplicationsPage from './pages/candidate/ApplicationsPage';
import SavedJobsPage from './pages/candidate/SavedJobsPage';
import ResumeJobFitPage from './pages/candidate/ResumeJobFitPage';
import CandidateProfilePage from './pages/candidate/CandidateProfilePage';

// Recruiter Portal (Part 6)
import RecruiterLayout from './layouts/RecruiterLayout';
import RecruiterOverviewPage from './pages/recruiter/RecruiterOverviewPage';
import CandidatesPage from './pages/recruiter/CandidatesPage';
import CandidateDetailPage from './pages/recruiter/CandidateDetailPage';
import OpenPositionsPage from './pages/recruiter/OpenPositionsPage';
import JobManagementPage from './pages/recruiter/JobManagementPage';
import InterviewsPage from './pages/recruiter/InterviewsPage';
import ReportsPage from './pages/recruiter/ReportsPage';
import OrganizationPage from './pages/recruiter/OrganizationPage';
import RecruiterSettingsPage from './pages/recruiter/RecruiterSettingsPage';

// Employee Portal (Part 7)
import EmployeeLayout from './layouts/EmployeeLayout';
import MyOverviewPage from './pages/employee/MyOverviewPage';
import MyDevelopmentPage from './pages/employee/MyDevelopmentPage';
import LearningHubPage from './pages/employee/LearningHubPage';
import MyWorkspacePage from './pages/employee/MyWorkspacePage';
import EmployeeProfilePage from './pages/employee/EmployeeProfilePage';
import EmployeeResumePage from './pages/employee/EmployeeResumePage';

export function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <Router>
            <Routes>
              {/* Public Routes — root redirects directly to unified login */}
              <Route path="/" element={<Navigate to="/login" replace />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/design-system" element={<DesignSystemShowcase />} />

              {/* Protected Candidate Portal (Part 5: Phases 5.1 to 5.5) */}
              <Route
                path="/candidate"
                element={
                  <ProtectedRoute allowedRoles={['candidate']}>
                    <CandidateLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<CandidateOverviewPage />} />
                <Route path="jobs" element={<FindJobsPage />} />
                <Route path="applications" element={<ApplicationsPage />} />
                <Route path="saved" element={<SavedJobsPage />} />
                <Route path="resume" element={<ResumeJobFitPage />} />
                <Route path="profile" element={<CandidateProfilePage />} />
              </Route>

              {/* Protected Recruiter Console (Part 6) */}
              <Route
                path="/recruiter"
                element={
                  <ProtectedRoute allowedRoles={['recruiter']}>
                    <RecruiterLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<RecruiterOverviewPage />} />
                <Route path="candidates" element={<CandidatesPage />} />
                <Route path="candidates/:applicationId" element={<CandidateDetailPage />} />
                <Route path="jobs" element={<OpenPositionsPage />} />
                <Route path="jobs/:id" element={<JobManagementPage />} />
                <Route path="interviews" element={<InterviewsPage />} />
                <Route path="reports" element={<ReportsPage />} />
                <Route path="organization" element={<OrganizationPage />} />
                <Route path="settings" element={<RecruiterSettingsPage />} />
              </Route>

              {/* Protected Employee Portal (Part 7) */}
              <Route
                path="/employee"
                element={
                  <ProtectedRoute allowedRoles={['employee']}>
                    <EmployeeLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<MyOverviewPage />} />
                <Route path="overview" element={<MyOverviewPage />} />
                <Route path="development" element={<MyDevelopmentPage />} />
                <Route path="learning" element={<LearningHubPage />} />
                <Route path="workspace" element={<MyWorkspacePage />} />
                <Route path="profile" element={<EmployeeProfilePage />} />
                <Route path="resume" element={<EmployeeResumePage />} />
              </Route>

              {/* Catch-all */}
              <Route path="*" element={<Navigate to="/login" replace />} />
            </Routes>
          </Router>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}

export default App;
