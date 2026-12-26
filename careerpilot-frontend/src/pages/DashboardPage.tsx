import React, { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { apiClient } from '../api/client';
import { ResumeUpload } from '../components/ResumeUpload';
<<<<<<< HEAD
import { Target, FileText, CheckCircle2, ArrowRight, BookOpen, Sparkles, Code2, ListTodo } from 'lucide-react';
=======
import { Target, FileText, CheckCircle2, ArrowRight, BookOpen, Sparkles, Code2, ListTodo, ShieldCheck, Bell } from 'lucide-react';
>>>>>>> divya/main

interface StudentProfile {
  id: number;
  name: string;
  email: string;
  college?: string;
  department?: string;
  targetCompanyId?: number | null;
  targetCompanyName?: string | null;
}

interface LatestResume {
  id: number;
  fileName: string;
  fileSize: number;
  extractedTextSnippet?: string;
  createdAt?: string;
}

export const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [latestResume, setLatestResume] = useState<LatestResume | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshDashboard = async () => {
    try {
      const [profileRes, resumeRes] = await Promise.allSettled([
        apiClient.get('/students/me'),
        apiClient.get('/resumes/latest'),
      ]);

      if (profileRes.status === 'fulfilled') {
        setProfile(profileRes.value.data);
      }
      if (resumeRes.status === 'fulfilled') {
        setLatestResume(resumeRes.value.data);
      }
    } catch (e) {
      console.error('Failed to load dashboard data', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let ignore = false;
    const load = async () => {
      try {
        const [profileRes, resumeRes] = await Promise.allSettled([
          apiClient.get('/students/me'),
          apiClient.get('/resumes/latest'),
        ]);

        if (!ignore) {
          if (profileRes.status === 'fulfilled') {
            setProfile(profileRes.value.data);
          }
          if (resumeRes.status === 'fulfilled') {
            setLatestResume(resumeRes.value.data);
          }
        }
      } catch (e) {
        console.error('Failed to load dashboard data', e);
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };
    load();
    return () => {
      ignore = true;
    };
  }, []);

  if (user?.role === 'SUPER_ADMIN') {
    return <Navigate to="/admin" replace />;
  }

  if (user?.role === 'STAFF') {
    return <Navigate to="/staff/dashboard" replace />;
  }

  return (
    <div className="cp-container" style={{ margin: '1.5rem auto 3rem auto' }}>
      {/* Header Banner */}
      <div
        style={{
          backgroundColor: 'var(--surface-card, #FFFFFF)',
          borderRadius: 'var(--radius-lg, 8px)',
          border: '1px solid var(--surface-divider, #E5E7EB)',
          padding: '1.5rem',
          boxShadow: 'var(--shadow-sm, 0 1px 2px rgba(0,0,0,0.05))',
          marginBottom: '1.5rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem',
        }}
      >
        <div>
          <span
            style={{
              fontSize: '0.8125rem',
              fontWeight: 600,
              color: 'var(--color-primary-600, #1D4ED8)',
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
            }}
          >
            Student Command Center
          </span>
          <h1
            style={{
              fontSize: 'clamp(1.35rem, 3vw, 1.75rem)',
              fontWeight: 700,
              color: 'var(--color-neutral-900, #18181B)',
              margin: '0.25rem 0',
            }}
          >
            Welcome back, {user?.name || 'Student'} 👋
          </h1>
          <p style={{ margin: 0, color: 'var(--color-neutral-600, #52525B)', fontSize: '0.9375rem' }}>
            Follow your structured placement preparation path from target selection to mock interview mastery.
          </p>
        </div>

        <Link
          to="/profile"
          className="cp-btn-mobile-full"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.4rem',
            padding: '0.45rem 1rem',
            minHeight: '38px',
            backgroundColor: 'var(--color-primary-500, #2563EB)',
            color: '#FFFFFF',
            textDecoration: 'none',
            borderRadius: 'var(--radius-md, 6px)',
            fontWeight: 500,
            fontSize: '0.8125rem',
          }}
        >
          Edit Profile <ArrowRight size={15} />
        </Link>
      </div>

      {/* Grid of Core Modules - Reflows to single column on mobile */}
      <div className="cp-grid-3col" style={{ marginBottom: '1.5rem' }}>
        {/* Module 1: Target Company */}
        <div
          style={{
            backgroundColor: 'var(--surface-card, #FFFFFF)',
            borderRadius: 'var(--radius-lg, 8px)',
            border: '1px solid var(--surface-divider, #E5E7EB)',
            padding: '1.25rem',
            boxShadow: 'var(--shadow-sm, 0 1px 2px rgba(0,0,0,0.05))',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
              <div
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: 'var(--radius-md, 6px)',
                  backgroundColor: 'var(--color-primary-50, #EEF4FF)',
                  color: 'var(--color-primary-600, #1D4ED8)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Target size={20} />
              </div>
              <h2 style={{ fontSize: '1.125rem', fontWeight: 600, margin: 0 }}>Target Company</h2>
            </div>

            {loading ? (
              <p style={{ color: 'var(--color-neutral-500, #71717A)', fontSize: '0.875rem' }}>Loading target company...</p>
            ) : profile?.targetCompanyName ? (
              <div
                style={{
                  backgroundColor: 'var(--color-success-50, #ECFDF5)',
                  border: '1px solid var(--color-success-100, #D1FAE5)',
                  padding: '1rem',
                  borderRadius: 'var(--radius-md, 6px)',
                  marginBottom: '1rem',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--color-success-700, #047857)', fontWeight: 600 }}>
                  <CheckCircle2 size={18} />
                  <span>Target Selected</span>
                </div>
                <div style={{ fontSize: '1.25rem', fontWeight: 700, marginTop: '0.25rem', color: 'var(--color-neutral-900, #18181B)' }}>
                  {profile.targetCompanyName}
                </div>
              </div>
            ) : (
              <div
                style={{
                  backgroundColor: 'var(--color-warning-50, #FFFBEB)',
                  border: '1px solid var(--color-warning-100, #FEF3C7)',
                  padding: '1rem',
                  borderRadius: 'var(--radius-md, 6px)',
                  marginBottom: '1rem',
                }}
              >
                <div style={{ color: 'var(--color-warning-700, #B45309)', fontWeight: 600, fontSize: '0.875rem' }}>
                  No target company chosen
                </div>
                <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.8125rem', color: 'var(--color-neutral-600, #52525B)' }}>
                  Selecting a company allows AI gap analysis to benchmark against real hiring criteria.
                </p>
              </div>
            )}
          </div>

          <Link
            to="/profile"
            style={{
              color: 'var(--color-primary-600, #1D4ED8)',
              fontWeight: 500,
              fontSize: '0.8125rem',
              textDecoration: 'none',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.25rem',
              minHeight: '36px',
            }}
          >
            Manage target in profile →
          </Link>
        </div>

        {/* Module 2: Resume Management */}
        <div
          style={{
            backgroundColor: 'var(--surface-card, #FFFFFF)',
            borderRadius: 'var(--radius-lg, 8px)',
            border: '1px solid var(--surface-divider, #E5E7EB)',
            padding: '1.25rem',
            boxShadow: 'var(--shadow-sm, 0 1px 2px rgba(0,0,0,0.05))',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
              <div
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: 'var(--radius-md, 6px)',
                  backgroundColor: 'var(--color-primary-50, #EEF4FF)',
                  color: 'var(--color-primary-600, #1D4ED8)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <FileText size={20} />
              </div>
              <h2 style={{ fontSize: '1.125rem', fontWeight: 600, margin: 0 }}>Resume Status</h2>
            </div>

            {latestResume ? (
              <div
                style={{
                  backgroundColor: 'var(--color-neutral-50, #FAFAFA)',
                  border: '1px solid var(--surface-divider, #E5E7EB)',
                  padding: '1rem',
                  borderRadius: 'var(--radius-md, 6px)',
                  marginBottom: '1rem',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--color-success-700, #047857)', fontWeight: 600 }}>
                  <CheckCircle2 size={16} />
                  <span>Latest Upload Active</span>
                </div>
                <div style={{ fontSize: '0.9375rem', fontWeight: 600, marginTop: '0.25rem' }}>
                  {latestResume.fileName}
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--color-neutral-500, #71717A)', marginTop: '0.25rem' }}>
                  File size: {(latestResume.fileSize / 1024).toFixed(1)} KB
                </div>
                <Link
                  to="/resume-analysis"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.25rem',
                    fontSize: '0.8125rem',
                    color: 'var(--color-primary-600, #1D4ED8)',
                    fontWeight: 600,
                    textDecoration: 'none',
                    marginTop: '0.75rem',
                    minHeight: '36px',
                  }}
                >
                  View Full Resume Analysis & Score →
                </Link>
              </div>
            ) : (
              <div style={{ marginBottom: '1rem' }}>
                <p style={{ color: 'var(--color-neutral-600, #52525B)', fontSize: '0.875rem', margin: '0 0 0.5rem 0' }}>
                  Upload your latest PDF resume to begin extraction and skill evaluation.
                </p>
                <Link
                  to="/resume-analysis"
                  style={{
                    fontSize: '0.8125rem',
                    color: 'var(--color-primary-600, #1D4ED8)',
                    fontWeight: 600,
                    textDecoration: 'none',
                    display: 'inline-flex',
                    alignItems: 'center',
                    minHeight: '36px',
                  }}
                >
                  Preview Resume Analysis →
                </Link>
              </div>
            )}
          </div>

          <ResumeUpload onUploadSuccess={() => refreshDashboard()} />
        </div>

        {/* Module 3: Placement Pipeline */}
        <div
          style={{
            backgroundColor: 'var(--surface-card, #FFFFFF)',
            borderRadius: 'var(--radius-lg, 8px)',
            border: '1px solid var(--surface-divider, #E5E7EB)',
            padding: '1.25rem',
            boxShadow: 'var(--shadow-sm, 0 1px 2px rgba(0,0,0,0.05))',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
            <div
              style={{
                width: '36px',
                height: '36px',
                borderRadius: 'var(--radius-md, 6px)',
                backgroundColor: 'var(--color-primary-50, #EEF4FF)',
                color: 'var(--color-primary-600, #1D4ED8)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Sparkles size={20} />
            </div>
            <h2 style={{ fontSize: '1.125rem', fontWeight: 600, margin: 0 }}>Preparation Journey</h2>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {[
              { step: '1. Target Company', done: !!profile?.targetCompanyId, note: profile?.targetCompanyName || 'Pending' },
              { step: '2. Resume Upload', done: !!latestResume, note: latestResume ? 'Extracted' : 'Upload PDF' },
              { step: '3. Skill Gap Analysis', done: false, note: 'Phase 6' },
              { step: '4. Learning Roadmap', done: false, note: 'Phase 6' },
              { step: '5. AI Mock Interview', done: false, note: 'Phase 7' },
            ].map((item, idx) => (
              <div
                key={idx}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '0.5rem 0.75rem',
                  borderRadius: 'var(--radius-sm, 4px)',
                  backgroundColor: item.done ? 'var(--color-success-50, #ECFDF5)' : 'var(--color-neutral-50, #FAFAFA)',
                  border: `1px solid ${item.done ? 'var(--color-success-100, #D1FAE5)' : 'var(--surface-divider, #E5E7EB)'}`,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  {item.done ? (
                    <CheckCircle2 size={16} color="var(--color-success-600, #059669)" />
                  ) : (
                    <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--color-neutral-400, #A1A1AA)' }} />
                  )}
                  <span style={{ fontSize: '0.875rem', fontWeight: 500, color: 'var(--color-neutral-800, #27272A)' }}>
                    {item.step}
                  </span>
                </div>
                <span style={{ fontSize: '0.75rem', color: 'var(--color-neutral-500, #71717A)', fontWeight: 500 }}>
                  {item.note}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Student Coding Practice & LeetCode Section */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: '1.25rem',
          marginBottom: '1.5rem',
        }}
      >
        <div
          style={{
            backgroundColor: 'var(--surface-card, #FFFFFF)',
            borderRadius: 'var(--radius-lg, 8px)',
            border: '1px solid var(--surface-divider, #E5E7EB)',
            padding: '1.25rem',
            boxShadow: 'var(--shadow-sm, 0 1px 2px rgba(0,0,0,0.05))',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.875rem' }}>
            <div
              style={{
                width: '44px',
                height: '44px',
                borderRadius: 'var(--radius-md, 6px)',
                backgroundColor: 'rgba(245, 158, 11, 0.12)',
                color: '#D97706',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <Code2 size={24} />
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 600, color: 'var(--color-neutral-900, #18181B)' }}>
<<<<<<< HEAD
                My LeetCode Profile
              </h3>
              <p style={{ margin: '0.2rem 0 0 0', color: 'var(--color-neutral-500, #71717A)', fontSize: '0.8125rem' }}>
                Submit profile URL, track verification, and view verified solve counts.
=======
                My Coding Profiles
              </h3>
              <p style={{ margin: '0.2rem 0 0 0', color: 'var(--color-neutral-500, #71717A)', fontSize: '0.8125rem' }}>
                Link LeetCode, GeeksforGeeks & HackerRank profiles and track history.
>>>>>>> divya/main
              </p>
            </div>
          </div>
          <Link
<<<<<<< HEAD
            to="/leetcode-profile"
=======
            to="/coding-profiles"
>>>>>>> divya/main
            style={{
              padding: '0.5rem 0.875rem',
              borderRadius: 'var(--radius-md, 6px)',
              backgroundColor: 'var(--color-neutral-900, #18181B)',
              color: '#FFFFFF',
              textDecoration: 'none',
              fontSize: '0.8125rem',
              fontWeight: 500,
              whiteSpace: 'nowrap',
            }}
          >
<<<<<<< HEAD
            Manage Profile →
=======
            Manage Profiles →
>>>>>>> divya/main
          </Link>
        </div>

        <div
          style={{
            backgroundColor: 'var(--surface-card, #FFFFFF)',
            borderRadius: 'var(--radius-lg, 8px)',
            border: '1px solid var(--surface-divider, #E5E7EB)',
            padding: '1.25rem',
            boxShadow: 'var(--shadow-sm, 0 1px 2px rgba(0,0,0,0.05))',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.875rem' }}>
            <div
              style={{
                width: '44px',
                height: '44px',
                borderRadius: 'var(--radius-md, 6px)',
                backgroundColor: 'rgba(59, 130, 246, 0.12)',
                color: '#2563EB',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <ListTodo size={24} />
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 600, color: 'var(--color-neutral-900, #18181B)' }}>
                Assigned Coding Tasks
              </h3>
              <p style={{ margin: '0.2rem 0 0 0', color: 'var(--color-neutral-500, #71717A)', fontSize: '0.8125rem' }}>
                View problems assigned by faculty, submit solutions, and track status.
              </p>
            </div>
          </div>
          <Link
            to="/coding-assignments"
            style={{
              padding: '0.5rem 0.875rem',
              borderRadius: 'var(--radius-md, 6px)',
              backgroundColor: 'var(--color-primary-600, #2563EB)',
              color: '#FFFFFF',
              textDecoration: 'none',
              fontSize: '0.8125rem',
              fontWeight: 500,
              whiteSpace: 'nowrap',
            }}
          >
            View Tasks →
          </Link>
        </div>
<<<<<<< HEAD
=======

        <div
          style={{
            backgroundColor: 'var(--surface-card, #FFFFFF)',
            borderRadius: 'var(--radius-lg, 8px)',
            border: '1px solid var(--surface-divider, #E5E7EB)',
            padding: '1.25rem',
            boxShadow: 'var(--shadow-sm, 0 1px 2px rgba(0,0,0,0.05))',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.875rem' }}>
            <div
              style={{
                width: '44px',
                height: '44px',
                borderRadius: 'var(--radius-md, 6px)',
                backgroundColor: 'rgba(124, 58, 237, 0.12)',
                color: '#7C3AED',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <ShieldCheck size={24} />
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 600, color: 'var(--color-neutral-900, #18181B)' }}>
                Mock Interviews & Assessments
              </h3>
              <p style={{ margin: '0.2rem 0 0 0', color: 'var(--color-neutral-500, #71717A)', fontSize: '0.8125rem' }}>
                Take timed Technical, Aptitude, Coding, and HR rounds with consent-based proctoring.
              </p>
            </div>
          </div>
          <Link
            to="/assessments"
            style={{
              padding: '0.5rem 0.875rem',
              borderRadius: 'var(--radius-md, 6px)',
              backgroundColor: '#5B4FE9',
              color: '#FFFFFF',
              textDecoration: 'none',
              fontSize: '0.8125rem',
              fontWeight: 500,
              whiteSpace: 'nowrap',
            }}
          >
            Open Rounds →
          </Link>
        </div>

        <div
          style={{
            backgroundColor: 'var(--surface-card, #FFFFFF)',
            borderRadius: 'var(--radius-lg, 8px)',
            border: '1px solid var(--surface-divider, #E5E7EB)',
            padding: '1.25rem',
            boxShadow: 'var(--shadow-sm, 0 1px 2px rgba(0,0,0,0.05))',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.875rem' }}>
            <div
              style={{
                width: '44px',
                height: '44px',
                borderRadius: 'var(--radius-md, 6px)',
                backgroundColor: 'rgba(16, 185, 129, 0.12)',
                color: '#059669',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <Bell size={24} />
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 600, color: 'var(--color-neutral-900, #18181B)' }}>
                Notification History
              </h3>
              <p style={{ margin: '0.2rem 0 0 0', color: 'var(--color-neutral-500, #71717A)', fontSize: '0.8125rem' }}>
                Review task alerts, approaching deadlines, feedback, and study material assignments.
              </p>
            </div>
          </div>
          <Link
            to="/notifications"
            style={{
              padding: '0.5rem 0.875rem',
              borderRadius: 'var(--radius-md, 6px)',
              backgroundColor: '#059669',
              color: '#FFFFFF',
              textDecoration: 'none',
              fontSize: '0.8125rem',
              fontWeight: 500,
              whiteSpace: 'nowrap',
            }}
          >
            View Alerts →
          </Link>
        </div>
>>>>>>> divya/main
      </div>

      {/* Design System Banner */}
      <div
        style={{
          backgroundColor: 'var(--color-neutral-900, #18181B)',
          color: '#FFFFFF',
          borderRadius: 'var(--radius-lg, 8px)',
          padding: '1.25rem 1.5rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <BookOpen size={28} color="var(--color-primary-400, #60A5FA)" style={{ flexShrink: 0 }} />
          <div>
            <h3 style={{ margin: 0, fontSize: '1.0625rem', fontWeight: 600 }}>Explore Design System Tokens</h3>
            <p style={{ margin: '0.25rem 0 0 0', color: 'var(--color-neutral-400, #A1A1AA)', fontSize: '0.8125rem' }}>
              Inspect colors, typography, surfaces, elevation, and accessibility compliance.
            </p>
          </div>
        </div>
        <Link
          to="/design-system"
          className="cp-btn-mobile-full"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '0.45rem 1rem',
            minHeight: '38px',
            backgroundColor: 'var(--color-primary-500, #2563EB)',
            color: '#FFFFFF',
            textDecoration: 'none',
            borderRadius: 'var(--radius-md, 6px)',
            fontWeight: 500,
            fontSize: '0.8125rem',
          }}
        >
          View Design Tokens
        </Link>
      </div>
    </div>
  );
};
