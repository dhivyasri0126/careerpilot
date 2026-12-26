import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard,
  Users,
  Code2,
  PlusCircle,
  FileCheck2,
  BarChart3,
  BookOpen,
  ShieldCheck,
<<<<<<< HEAD
=======
  ClipboardList,
>>>>>>> divya/main
  LogOut,
  Menu,
  X,
  GraduationCap,
  Search,
  Bell,
  Sparkles,
<<<<<<< HEAD
=======
  TrendingUp,
  Mail,
  Video,
>>>>>>> divya/main
} from 'lucide-react';

interface StaffLayoutProps {
  children: React.ReactNode;
  searchPlaceholder?: string;
  onSearchSubmit?: (query: string) => void;
}

export const StaffLayout: React.FC<StaffLayoutProps> = ({
  children,
  searchPlaceholder = 'Search students or tasks...',
  onSearchSubmit,
}) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [headerSearch, setHeaderSearch] = useState('');

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const handleHeaderSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && headerSearch.trim()) {
      if (onSearchSubmit) {
        onSearchSubmit(headerSearch.trim());
      } else {
        navigate(`/staff/students?search=${encodeURIComponent(headerSearch.trim())}`);
      }
    }
  };

  const isSuperAdmin = user?.role === 'SUPER_ADMIN';

  const navItems = [
    { to: '/staff/dashboard', label: 'Dashboard', icon: <LayoutDashboard size={18} /> },
    { to: '/staff/students', label: 'Students', icon: <Users size={18} /> },
<<<<<<< HEAD
    { to: '/staff/tracking', label: 'LeetCode Monitoring', icon: <Code2 size={18} /> },
    { to: '/staff/notes', label: 'Study Materials', icon: <BookOpen size={18} /> },
    { to: '/staff/assignments/create', label: 'Assign Tasks', icon: <PlusCircle size={18} /> },
    { to: '/staff/submissions', label: 'Submissions', icon: <FileCheck2 size={18} /> },
    { to: '/staff/reports', label: 'Reports & Analytics', icon: <BarChart3 size={18} /> },
    ...(isSuperAdmin
      ? [{ to: '/admin', label: 'Admin Panel', icon: <ShieldCheck size={18} /> }]
=======
    { to: '/staff/coding-profiles', label: 'Coding Profiles', icon: <Code2 size={18} /> },
    { to: '/staff/tracking', label: 'LeetCode Monitor', icon: <TrendingUp size={18} /> },
    { to: '/staff/notes', label: 'Study Materials', icon: <BookOpen size={18} /> },
    { to: '/staff/assignments/create', label: 'Assign Tasks', icon: <PlusCircle size={18} /> },
    { to: '/staff/submissions', label: 'Submissions', icon: <FileCheck2 size={18} /> },
    { to: '/staff/assessments', label: 'Mock Interviews', icon: <Video size={18} /> },
    { to: '/staff/skill-gap', label: 'Skill Gap', icon: <ClipboardList size={18} /> },
    { to: '/staff/notifications', label: 'Notifications', icon: <Mail size={18} /> },
    { to: '/staff/reports', label: 'Reports & Analytics', icon: <BarChart3 size={18} /> },
    ...(isSuperAdmin
      ? [
          { to: '/admin', label: 'Admin Panel', icon: <ShieldCheck size={18} /> },
          { to: '/admin/company-requirements', label: 'Role Requirements', icon: <ClipboardList size={18} /> },
        ]
>>>>>>> divya/main
      : []),
  ];

  return (
<<<<<<< HEAD
    <div
      style={{
        display: 'flex',
        minHeight: '100vh',
        backgroundColor: 'var(--surface-app-bg, #F4F5FB)',
      }}
    >
=======
    <div className="cp-portal-shell">
>>>>>>> divya/main
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.5)',
            backdropFilter: 'blur(2px)',
            zIndex: 40,
          }}
        />
      )}

<<<<<<< HEAD
      {/* Deep Indigo Sidebar */}
      <aside
        style={{
          width: '252px',
          background: 'linear-gradient(180deg, #1E1B4B 0%, #272262 55%, #312E81 100%)',
          color: '#FFFFFF',
          display: 'flex',
          flexDirection: 'column',
          position: sidebarOpen ? 'fixed' : 'sticky',
          top: 0,
          left: 0,
          height: '100vh',
          zIndex: sidebarOpen ? 50 : 20,
          flexShrink: 0,
          boxShadow: '4px 0 24px rgba(30, 27, 75, 0.12)',
        }}
        className={sidebarOpen ? '' : 'cp-staff-sidebar-desktop'}
=======
      {/* Deep Indigo Fixed Sidebar */}
      <aside
        style={{
          width: '252px',
          minWidth: '252px',
          background: 'linear-gradient(180deg, #1E1B4B 0%, #272262 55%, #312E81 100%)',
          color: '#FFFFFF',
          position: sidebarOpen ? 'fixed' : 'relative',
          top: 0,
          left: 0,
          bottom: sidebarOpen ? 0 : undefined,
          height: sidebarOpen ? '100dvh' : '100%',
          zIndex: sidebarOpen ? 50 : 20,
          boxShadow: '4px 0 24px rgba(30, 27, 75, 0.12)',
        }}
        className={`cp-portal-sidebar ${sidebarOpen ? '' : 'cp-staff-sidebar-desktop'}`}
>>>>>>> divya/main
      >
        {/* Brand Header */}
        <div
          style={{
            padding: '1.25rem 1.25rem 1rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div
              style={{
                width: '38px',
                height: '38px',
                borderRadius: '10px',
                background: 'linear-gradient(135deg, #6366F1 0%, #8B5CF6 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 4px 12px rgba(99, 102, 241, 0.4)',
              }}
            >
              <GraduationCap size={20} color="#FFFFFF" />
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: '1.0625rem', letterSpacing: '-0.02em', color: '#FFFFFF' }}>
                CareerPilot <span style={{ color: '#A5B4FC', fontWeight: 600 }}>AI</span>
              </div>
              <div style={{ fontSize: '0.6875rem', color: 'rgba(224, 231, 255, 0.7)' }}>
                {isSuperAdmin ? 'Admin & Staff Suite' : 'Staff Portal'}
              </div>
            </div>
          </div>

          {sidebarOpen && (
            <button
              onClick={() => setSidebarOpen(false)}
              style={{
                background: 'rgba(255,255,255,0.1)',
                border: 'none',
                borderRadius: '8px',
                padding: '0.35rem',
                cursor: 'pointer',
                color: '#FFFFFF',
                display: 'flex',
              }}
              aria-label="Close sidebar"
            >
              <X size={18} />
            </button>
          )}
        </div>

        {/* Navigation Links */}
        <nav
<<<<<<< HEAD
          style={{
            padding: '1rem 0.75rem',
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            gap: '0.25rem',
            overflowY: 'auto',
=======
          className="cp-portal-sidebar-nav"
          style={{
            padding: '1rem 0.75rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.25rem',
>>>>>>> divya/main
          }}
        >
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setSidebarOpen(false)}
              style={({ isActive }) => ({
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                padding: '0.65rem 0.9rem',
                borderRadius: '10px',
                fontSize: '0.875rem',
                fontWeight: isActive ? 600 : 500,
                textDecoration: 'none',
                color: isActive ? '#FFFFFF' : 'rgba(224, 231, 255, 0.78)',
                background: isActive
                  ? 'linear-gradient(90deg, #5B4FE9 0%, #7C3AED 100%)'
                  : 'transparent',
                boxShadow: isActive ? '0 4px 12px rgba(91, 79, 233, 0.35)' : 'none',
                transition: 'all 0.15s ease',
              })}
            >
              {item.icon}
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        {/* Bottom Portal Badge + Logout */}
        <div style={{ padding: '0.875rem', borderTop: '1px solid rgba(255, 255, 255, 0.08)' }}>
          <div
            style={{
              background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.28) 0%, rgba(124, 58, 237, 0.35) 100%)',
              border: '1px solid rgba(165, 180, 252, 0.25)',
              borderRadius: '12px',
              padding: '0.875rem',
              marginBottom: '0.75rem',
              textAlign: 'center',
            }}
          >
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.375rem', fontSize: '0.8125rem', fontWeight: 700, color: '#FFFFFF' }}>
              <Sparkles size={14} color="#FDE68A" />
              <span>{isSuperAdmin ? 'Admin Control' : 'Staff Portal'}</span>
            </div>
            <div style={{ fontSize: '0.72rem', color: 'rgba(224, 231, 255, 0.8)', marginTop: '0.2rem' }}>
              Guide the Future
            </div>
          </div>

          <button
            onClick={handleLogout}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.5rem',
              padding: '0.55rem 0.75rem',
              backgroundColor: 'rgba(255, 255, 255, 0.08)',
              border: '1px solid rgba(255, 255, 255, 0.14)',
              borderRadius: '10px',
              color: '#FCA5A5',
              fontSize: '0.8125rem',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            <LogOut size={15} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Wrapper */}
<<<<<<< HEAD
      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
        {/* Top Bar */}
        <header
          style={{
            height: '64px',
            backgroundColor: '#FFFFFF',
            borderBottom: '1px solid var(--surface-divider, #E6E8F0)',
            padding: '0 clamp(1rem, 2vw, 1.75rem)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1rem',
            position: 'sticky',
            top: 0,
            zIndex: 15,
          }}
        >
=======
      <div className="cp-portal-main-column">
        {/* Fixed Top Bar */}
        <header className="cp-portal-header">
>>>>>>> divya/main
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flex: 1, maxWidth: '420px' }}>
            <button
              onClick={() => setSidebarOpen(true)}
              className="cp-mobile-sidebar-toggle"
              aria-label="Open staff navigation menu"
              style={{
                background: '#F4F5FB',
                border: '1px solid #E6E8F0',
                borderRadius: '8px',
                padding: '0.4rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                color: '#312E81',
              }}
            >
              <Menu size={20} />
            </button>

            <div style={{ position: 'relative', flex: 1 }}>
              <Search
                size={16}
                color="#94A3B8"
                style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }}
              />
              <input
                type="text"
                value={headerSearch}
                onChange={(e) => setHeaderSearch(e.target.value)}
                onKeyDown={handleHeaderSearchKeyDown}
                placeholder={searchPlaceholder}
                style={{
                  width: '100%',
                  padding: '0.5rem 0.875rem 0.5rem 2.25rem',
                  borderRadius: '10px',
                  border: '1px solid #E6E8F0',
                  backgroundColor: '#F8FAFC',
                  fontSize: '0.8125rem',
                  color: '#1E293B',
                  outline: 'none',
                }}
              />
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.875rem' }}>
            <button
<<<<<<< HEAD
              onClick={() => navigate('/staff/submissions')}
              title="Pending Submissions"
=======
              onClick={() => navigate('/staff/notifications')}
              title="Notifications"
              aria-label="View notifications"
>>>>>>> divya/main
              style={{
                width: '38px',
                height: '38px',
                borderRadius: '10px',
                border: '1px solid #E6E8F0',
                backgroundColor: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                color: '#475569',
                position: 'relative',
              }}
            >
              <Bell size={18} />
            </button>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.625rem',
                padding: '0.3rem 0.625rem 0.3rem 0.35rem',
                borderRadius: '999px',
                backgroundColor: '#F4F5FB',
                border: '1px solid #E6E8F0',
              }}
            >
              <div
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, #5B4FE9 0%, #7C3AED 100%)',
                  color: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 700,
                  fontSize: '0.8125rem',
                }}
              >
                {(user?.name || 'S').charAt(0).toUpperCase()}
              </div>
              <div className="cp-header-user-meta" style={{ lineHeight: 1.2 }}>
                <div style={{ fontSize: '0.8125rem', fontWeight: 600, color: '#1E293B' }}>
                  {user?.name}
                </div>
                <div style={{ fontSize: '0.6875rem', fontWeight: 600, color: '#5B4FE9' }}>
                  {isSuperAdmin ? 'Super Admin' : 'Staff'}
                </div>
              </div>
            </div>
          </div>
        </header>

<<<<<<< HEAD
        <main style={{ flex: 1, padding: 'clamp(1rem, 2vw, 1.75rem)' }}>
=======
        <main className="cp-portal-scroll">
>>>>>>> divya/main
          {children}
        </main>
      </div>

      <style>{`
        @media (max-width: 768px) {
          .cp-staff-sidebar-desktop {
            display: none !important;
          }
          .cp-mobile-sidebar-toggle {
            display: flex !important;
          }
          .cp-header-user-meta {
            display: none !important;
          }
        }
        @media (min-width: 769px) {
          .cp-mobile-sidebar-toggle {
            display: none !important;
          }
        }
      `}</style>
    </div>
  );
};
