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

// Staff & Admin Pages
import { AdminPanel } from './pages/AdminPanel';
import { StaffDashboard } from './pages/StaffDashboard';
import { StaffStudents } from './pages/StaffStudents';
import { StudentDetail } from './pages/StudentDetail';
import { LeetCodeTracking } from './pages/LeetCodeTracking';
import { CreateCodingAssignment } from './pages/CreateCodingAssignment';
import { StudentSubmissions } from './pages/StudentSubmissions';
import { StaffProgressReports } from './pages/StaffProgressReports';

// Student LeetCode Pages
import { StudentLeetCodeProfile } from './pages/StudentLeetCodeProfile';
import { StudentCodingAssignments } from './pages/StudentCodingAssignments';
import { NotesPage } from './pages/NotesPage';
import { StaffNotes } from './pages/StaffNotes';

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
      location.pathname.startsWith('/coding-assignments') ||
      location.pathname.startsWith('/notes') ||
      location.pathname.startsWith('/resume') ||
      location.pathname.startsWith('/profile'));

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {!isPortalRoute && <Navbar />}
      <main style={{ flex: 1 }}>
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
              <Route element={<ProtectedRoute allowedRoles={['STUDENT', 'SUPER_ADMIN']} />}>
                <Route path="/leetcode-profile" element={<StudentLeetCodeProfile />} />
                <Route path="/coding-assignments" element={<StudentCodingAssignments />} />
                <Route path="/notes" element={<NotesPage />} />
              </Route>
            </Route>
          </Route>

          {/* Admin Panel Routes */}
          <Route element={<ProtectedRoute allowedRoles={['SUPER_ADMIN']} />}>
            <Route path="/admin" element={<AdminPanel />} />
          </Route>

          {/* Staff Management & Tracking Protected Routes */}
          <Route element={<ProtectedRoute allowedRoles={['STAFF', 'SUPER_ADMIN']} />}>
            <Route path="/staff" element={<Navigate to="/staff/dashboard" replace />} />
            <Route path="/staff/dashboard" element={<StaffDashboard />} />
            <Route path="/staff/students" element={<StaffStudents />} />
            <Route path="/staff/students/:id" element={<StudentDetail />} />
            <Route path="/staff/tracking" element={<LeetCodeTracking />} />
            <Route path="/staff/assignments/create" element={<CreateCodingAssignment />} />
            <Route path="/staff/submissions" element={<StudentSubmissions />} />
            <Route path="/staff/reports" element={<StaffProgressReports />} />
            <Route path="/staff/notes" element={<StaffNotes />} />
          </Route>

          {/* Fallback unauthorized route */}
          <Route path="/unauthorized" element={<Navigate to="/dashboard" replace />} />

          {/* Catch-all 404 Route */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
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
