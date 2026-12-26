import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard,
  Code2,
  Terminal,
  FileSearch,
<<<<<<< HEAD
=======
  ListChecks,
>>>>>>> divya/main
  BookOpen,
  User,
  LogOut,
  Menu,
  X,
  GraduationCap,
  ChevronLeft,
  ChevronRight,
  Search,
  Sparkles,
<<<<<<< HEAD
=======
  ShieldCheck,
  Bell,
>>>>>>> divya/main
} from 'lucide-react';

interface StudentLayoutProps {
  children: React.ReactNode;
}

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
<<<<<<< HEAD
  { to: '/leetcode-profile', label: 'My LeetCode', icon: Code2 },
  { to: '/coding-assignments', label: 'Coding Tasks', icon: Terminal },
  { to: '/notes', label: 'Study Materials', icon: BookOpen },
  { to: '/resume-analysis', label: 'Resume Analysis', icon: FileSearch },
=======
  { to: '/coding-profiles', label: 'Coding Profiles', icon: Code2 },
  { to: '/coding-assignments', label: 'Coding Tasks', icon: Terminal },
  { to: '/assessments', label: 'Assessments', icon: ShieldCheck },
  { to: '/notes', label: 'Study Materials', icon: BookOpen },
  { to: '/resume-analysis', label: 'Resume Analysis', icon: FileSearch },
  { to: '/skill-gap', label: 'Skill Gap', icon: ListChecks },
  { to: '/notifications', label: 'Notifications', icon: Bell },
>>>>>>> divya/main
  { to: '/profile', label: 'Profile', icon: User },
];

export const StudentLayout: React.FC<StudentLayoutProps> = ({ children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const handleLogout = async () => {
    setMobileOpen(false);
    await logout();
    navigate('/login');
  };

  const sidebarWidth = collapsed ? '72px' : '248px';

  return (
<<<<<<< HEAD
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: 'var(--surface-app-bg, #F4F5FB)' }}>
=======
    <div className="cp-portal-shell">
>>>>>>> divya/main
      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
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
        className={mobileOpen ? 'cp-student-sidebar-mobile-open' : 'cp-student-sidebar'}
=======
      {/* Deep Indigo Fixed Sidebar */}
      <aside
        className={`cp-portal-sidebar ${mobileOpen ? 'cp-student-sidebar-mobile-open' : 'cp-student-sidebar'}`}
>>>>>>> divya/main
        style={{
          width: sidebarWidth,
          minWidth: sidebarWidth,
          background: 'linear-gradient(180deg, #1E1B4B 0%, #272262 55%, #312E81 100%)',
          color: '#FFFFFF',
<<<<<<< HEAD
          display: 'flex',
          flexDirection: 'column',
          flexShrink: 0,
          transition: 'width 0.2s ease',
          overflow: 'hidden',
          position: 'fixed',
          top: 0,
          left: 0,
          height: '100vh',
          zIndex: 20,
=======
          transition: 'width 0.2s ease',
>>>>>>> divya/main
          boxShadow: '4px 0 24px rgba(30, 27, 75, 0.12)',
        }}
      >
        {/* Brand Header */}
        <div
          style={{
            padding: collapsed ? '1.125rem 0.5rem' : '1.25rem 1rem 1rem',
            borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: collapsed ? 'center' : 'space-between',
            gap: '0.5rem',
          }}
        >
          {!collapsed && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', overflow: 'hidden' }}>
              <div
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '10px',
                  background: 'linear-gradient(135deg, #6366F1 0%, #8B5CF6 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  boxShadow: '0 4px 12px rgba(99, 102, 241, 0.4)',
                }}
              >
                <GraduationCap size={18} color="#FFFFFF" />
              </div>
              <div style={{ overflow: 'hidden' }}>
                <div style={{ fontWeight: 700, fontSize: '1rem', color: '#FFFFFF', whiteSpace: 'nowrap' }}>
                  CareerPilot <span style={{ color: '#A5B4FC', fontWeight: 600 }}>AI</span>
                </div>
                <div style={{ fontSize: '0.6875rem', color: 'rgba(224, 231, 255, 0.7)' }}>
                  Student Portal
                </div>
              </div>
            </div>
          )}

          <button
            onClick={() => setCollapsed(!collapsed)}
            className="cp-student-collapse-btn"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            style={{
              background: 'rgba(255, 255, 255, 0.1)',
              border: '1px solid rgba(255, 255, 255, 0.14)',
              borderRadius: '8px',
              width: '28px',
              height: '28px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              color: '#E0E7FF',
              flexShrink: 0,
            }}
          >
            {collapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
          </button>

          {mobileOpen && (
            <button
              onClick={() => setMobileOpen(false)}
              className="cp-student-close-btn"
              style={{ background: 'rgba(255,255,255,0.1)', border: 'none', borderRadius: '8px', padding: '0.35rem', cursor: 'pointer', color: '#FFFFFF' }}
            >
              <X size={18} />
            </button>
          )}
        </div>

        {/* Nav Items */}
<<<<<<< HEAD
        <nav style={{ flex: 1, padding: '1rem 0.625rem', display: 'flex', flexDirection: 'column', gap: '4px', overflowY: 'auto' }}>
=======
        <nav className="cp-portal-sidebar-nav" style={{ padding: '1rem 0.625rem', display: 'flex', flexDirection: 'column', gap: '4px' }}>
>>>>>>> divya/main
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => setMobileOpen(false)}
              title={collapsed ? label : undefined}
              style={({ isActive }) => ({
                display: 'flex',
                alignItems: 'center',
                gap: collapsed ? 0 : '0.75rem',
                padding: collapsed ? '0.65rem' : '0.625rem 0.875rem',
                borderRadius: '10px',
                fontSize: '0.875rem',
                fontWeight: isActive ? 600 : 500,
                textDecoration: 'none',
                color: isActive ? '#FFFFFF' : 'rgba(224, 231, 255, 0.78)',
                background: isActive ? 'linear-gradient(90deg, #5B4FE9 0%, #7C3AED 100%)' : 'transparent',
                boxShadow: isActive ? '0 4px 12px rgba(91, 79, 233, 0.35)' : 'none',
                transition: 'all 0.15s ease',
                whiteSpace: 'nowrap',
                justifyContent: collapsed ? 'center' : 'flex-start',
              })}
            >
              <Icon size={18} style={{ flexShrink: 0 }} />
              {!collapsed && <span>{label}</span>}
            </NavLink>
          ))}
        </nav>

        {/* Bottom Portal Badge + Logout */}
        <div style={{ padding: collapsed ? '0.75rem 0.5rem' : '0.875rem', borderTop: '1px solid rgba(255, 255, 255, 0.08)' }}>
          {!collapsed && (
            <div
              style={{
                background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.28) 0%, rgba(124, 58, 237, 0.35) 100%)',
                border: '1px solid rgba(165, 180, 252, 0.25)',
                borderRadius: '12px',
                padding: '0.75rem',
                marginBottom: '0.75rem',
                textAlign: 'center',
              }}
            >
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.8125rem', fontWeight: 700, color: '#FFFFFF' }}>
                <Sparkles size={14} color="#FDE68A" />
                <span>Placement Prep</span>
              </div>
              <div style={{ fontSize: '0.7rem', color: 'rgba(224, 231, 255, 0.8)', marginTop: '0.15rem' }}>
                Keep Growing Every Day
              </div>
            </div>
          )}

          <button
            onClick={handleLogout}
            title={collapsed ? 'Logout' : undefined}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: collapsed ? 0 : '0.5rem',
              padding: '0.55rem',
              backgroundColor: 'rgba(255, 255, 255, 0.08)',
              border: '1px solid rgba(255, 255, 255, 0.14)',
              borderRadius: '10px',
              color: '#FCA5A5',
              fontSize: '0.8125rem',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            <LogOut size={15} style={{ flexShrink: 0 }} />
            {!collapsed && <span>Sign Out</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
<<<<<<< HEAD
      <div
        className="cp-student-main-content"
        style={{
          flex: 1,
          minWidth: 0,
          display: 'flex',
          flexDirection: 'column',
          marginLeft: sidebarWidth,
          transition: 'margin-left 0.2s ease',
        }}
      >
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
        <header className="cp-portal-header">
>>>>>>> divya/main
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flex: 1, maxWidth: '420px' }}>
            <button
              onClick={() => setMobileOpen(true)}
              className="cp-student-mobile-bar"
              aria-label="Open navigation menu"
              style={{
                background: '#F4F5FB',
                border: '1px solid #E6E8F0',
                borderRadius: '8px',
                padding: '0.4rem',
                display: 'flex',
                alignItems: 'center',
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
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && searchQuery.trim()) {
                    navigate('/notes');
                  }
                }}
                placeholder="Search study materials, tasks..."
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

<<<<<<< HEAD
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
            <div className="cp-student-header-meta" style={{ lineHeight: 1.2 }}>
              <div style={{ fontSize: '0.8125rem', fontWeight: 600, color: '#1E293B' }}>
                {user?.name}
              </div>
              <div style={{ fontSize: '0.6875rem', fontWeight: 600, color: '#5B4FE9' }}>
                Student
=======
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <button
              type="button"
              onClick={() => navigate('/notifications')}
              aria-label="View notifications"
              title="Notifications"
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
              <div className="cp-student-header-meta" style={{ lineHeight: 1.2 }}>
                <div style={{ fontSize: '0.8125rem', fontWeight: 600, color: '#1E293B' }}>
                  {user?.name}
                </div>
                <div style={{ fontSize: '0.6875rem', fontWeight: 600, color: '#5B4FE9' }}>
                  Student
                </div>
>>>>>>> divya/main
              </div>
            </div>
          </div>
        </header>

<<<<<<< HEAD
        <main style={{ flex: 1, padding: 'clamp(1rem, 2vw, 1.75rem)', overflowX: 'hidden' }}>
=======
        <main className="cp-portal-scroll">
>>>>>>> divya/main
          {children}
        </main>
      </div>

      <style>{`
        @media (max-width: 768px) {
<<<<<<< HEAD
          .cp-student-main-content {
            margin-left: 0 !important;
          }
=======
>>>>>>> divya/main
          .cp-student-sidebar {
            display: none !important;
          }
          .cp-student-mobile-bar {
            display: flex !important;
          }
          .cp-student-collapse-btn {
            display: none !important;
          }
          .cp-student-header-meta {
            display: none !important;
          }
          .cp-student-sidebar-mobile-open {
            display: flex !important;
            flex-direction: column;
            position: fixed !important;
            top: 0;
            left: 0;
            bottom: 0;
            width: 248px !important;
            min-width: 248px !important;
            z-index: 50;
<<<<<<< HEAD
            height: 100vh;
=======
            height: 100dvh !important;
>>>>>>> divya/main
          }
        }
        @media (min-width: 769px) {
          .cp-student-mobile-bar {
            display: none !important;
          }
          .cp-student-close-btn {
            display: none !important;
          }
          .cp-student-sidebar {
            display: flex !important;
          }
        }
      `}</style>
    </div>
  );
};
