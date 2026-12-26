import { BrowserRouter, Routes, Route, Navigate, Outlet, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { StudentLayout } from './components/StudentLayout';
import { Navbar } from './components/Navbar';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { ProfilePage } from './pages/ProfilePage';
import { DesignSystemPage } from './pages/DesignSystemPage';
import { DashboardPage } from './pages/DashboardPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { LandingPage } from './pages/LandingPage';
import { ResumeAnalysisPage } from './pages/ResumeAnalysisPage';
<<<<<<< HEAD
=======
import { SkillGapPage } from './pages/SkillGapPage';
>>>>>>> divya/main

// Staff & Admin Pages
import { AdminPanel } from './pages/AdminPanel';
import { StaffDashboard } from './pages/StaffDashboard';
import { StaffStudents } from './pages/StaffStudents';
import { StudentDetail } from './pages/StudentDetail';
import { LeetCodeTracking } from './pages/LeetCodeTracking';
import { CreateCodingAssignment } from './pages/CreateCodingAssignment';
import { StudentSubmissions } from './pages/StudentSubmissions';
import { StaffProgressReports } from './pages/StaffProgressReports';

<<<<<<< HEAD
// Student LeetCode Pages
import { StudentLeetCodeProfile } from './pages/StudentLeetCodeProfile';
import { StudentCodingAssignments } from './pages/StudentCodingAssignments';
import { NotesPage } from './pages/NotesPage';
import { StaffNotes } from './pages/StaffNotes';
=======
// Student Pages
import { StudentLeetCodeProfile } from './pages/StudentLeetCodeProfile';
import { StudentCodingProfilesPage } from './pages/StudentCodingProfilesPage';
import { StudentCodingAssignments } from './pages/StudentCodingAssignments';
import { StudentAssessmentsPage } from './pages/StudentAssessmentsPage';
import { TakeAssessmentPage } from './pages/TakeAssessmentPage';
import { StudentNotificationsPage } from './pages/StudentNotificationsPage';
import { NotesPage } from './pages/NotesPage';
import { StaffNotes } from './pages/StaffNotes';
import { StaffCodingProfilesPage } from './pages/StaffCodingProfilesPage';
import { StaffAssessmentsPage } from './pages/StaffAssessmentsPage';
import { StaffSkillGapComparisonPage } from './pages/StaffSkillGapComparisonPage';
import { StaffNotificationsPage } from './pages/StaffNotificationsPage';
import { CompanyRoleRequirementsAdminPage } from './pages/CompanyRoleRequirementsAdminPage';
>>>>>>> divya/main

import './App.css';

function AppShell() {
  const { isAuthenticated } = useAuth();
  const location = useLocation();
  const isPortalRoute =
    isAuthenticated &&
    (location.pathname.startsWith('/staff') ||
      location.pathname.startsWith('/admin') ||
      location.pathname.startsWith('/dashboard') ||
      location.pathname.startsWith('/leetcode-profile') ||
<<<<<<< HEAD
      location.pathname.startsWith('/coding-assignments') ||
      location.pathname.startsWith('/notes') ||
      location.pathname.startsWith('/resume') ||
      location.pathname.startsWith('/profile'));

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {!isPortalRoute && <Navbar />}
      <main style={{ flex: 1 }}>
=======
      location.pathname.startsWith('/coding-profiles') ||
      location.pathname.startsWith('/coding-assignments') ||
      location.pathname.startsWith('/assessments') ||
      location.pathname.startsWith('/notifications') ||
      location.pathname.startsWith('/notes') ||
      location.pathname.startsWith('/resume') ||
      location.pathname.startsWith('/skill-gap') ||
      location.pathname.startsWith('/profile'));

  return (
    <div style={isPortalRoute ? { height: '100dvh', overflow: 'hidden', display: 'flex', flexDirection: 'column' } : { minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {!isPortalRoute && <Navbar />}
      <div style={isPortalRoute ? { flex: 1, minHeight: 0, overflow: 'hidden' } : { flex: 1 }}>
>>>>>>> divya/main
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/design-system" element={<DesignSystemPage />} />

          {/* General Protected Routes */}
          <Route element={<ProtectedRoute />}>
            <Route element={<StudentAwareLayout />}>
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/resume-analysis" element={<ResumeAnalysisPage />} />
              <Route path="/resume" element={<ResumeAnalysisPage />} />
<<<<<<< HEAD
              <Route element={<ProtectedRoute allowedRoles={['STUDENT', 'SUPER_ADMIN']} />}>
                <Route path="/leetcode-profile" element={<StudentLeetCodeProfile />} />
                <Route path="/coding-assignments" element={<StudentCodingAssignments />} />
=======
              <Route element={<ProtectedRoute allowedRoles={['STUDENT']} />}>
                <Route path="/skill-gap" element={<SkillGapPage />} />
              </Route>
              <Route element={<ProtectedRoute allowedRoles={['STUDENT', 'SUPER_ADMIN']} />}>
                <Route path="/leetcode-profile" element={<StudentLeetCodeProfile />} />
                <Route path="/coding-profiles" element={<StudentCodingProfilesPage />} />
                <Route path="/coding-assignments" element={<StudentCodingAssignments />} />
                <Route path="/assessments" element={<StudentAssessmentsPage />} />
                <Route path="/assessments/:id/take" element={<TakeAssessmentPage />} />
                <Route path="/notifications" element={<StudentNotificationsPage />} />
>>>>>>> divya/main
                <Route path="/notes" element={<NotesPage />} />
              </Route>
            </Route>
          </Route>

          {/* Admin Panel Routes */}
          <Route element={<ProtectedRoute allowedRoles={['SUPER_ADMIN']} />}>
            <Route path="/admin" element={<AdminPanel />} />
<<<<<<< HEAD
=======
            <Route path="/admin/company-requirements" element={<CompanyRoleRequirementsAdminPage />} />
>>>>>>> divya/main
          </Route>

          {/* Staff Management & Tracking Protected Routes */}
          <Route element={<ProtectedRoute allowedRoles={['STAFF', 'SUPER_ADMIN']} />}>
            <Route path="/staff" element={<Navigate to="/staff/dashboard" replace />} />
            <Route path="/staff/dashboard" element={<StaffDashboard />} />
            <Route path="/staff/students" element={<StaffStudents />} />
            <Route path="/staff/students/:id" element={<StudentDetail />} />
            <Route path="/staff/tracking" element={<LeetCodeTracking />} />
<<<<<<< HEAD
            <Route path="/staff/assignments/create" element={<CreateCodingAssignment />} />
            <Route path="/staff/submissions" element={<StudentSubmissions />} />
=======
            <Route path="/staff/coding-profiles" element={<StaffCodingProfilesPage />} />
            <Route path="/staff/assignments/create" element={<CreateCodingAssignment />} />
            <Route path="/staff/submissions" element={<StudentSubmissions />} />
            <Route path="/staff/assessments" element={<StaffAssessmentsPage />} />
            <Route path="/staff/skill-gap" element={<StaffSkillGapComparisonPage />} />
            <Route path="/staff/notifications" element={<StaffNotificationsPage />} />
>>>>>>> divya/main
            <Route path="/staff/reports" element={<StaffProgressReports />} />
            <Route path="/staff/notes" element={<StaffNotes />} />
          </Route>

          {/* Fallback unauthorized route */}
          <Route path="/unauthorized" element={<Navigate to="/dashboard" replace />} />

          {/* Catch-all 404 Route */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
<<<<<<< HEAD
      </main>
=======
      </div>
>>>>>>> divya/main
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppShell />
      </BrowserRouter>
    </AuthProvider>
  );
}

function StudentAwareLayout() {
  const { user } = useAuth();
  return user?.role === 'STUDENT' ? (
    <StudentLayout>
      <Outlet />
    </StudentLayout>
  ) : (
    <Outlet />
  );
}

export default App;
