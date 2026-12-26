import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiClient } from '../api/client';
import { useAuth } from '../context/AuthContext';
import type { StaffDashboardSummary } from '../types/staff';
import { StaffLayout } from '../components/StaffLayout';
import {
  Users,
  CheckCircle2,
  AlertCircle,
  Code2,
  Clock,
  Target,
  ArrowRight,
  PlusCircle,
  FileText,
  BarChart2,
  Calendar,
<<<<<<< HEAD
=======
  Video,
  Mail,
  ClipboardList,
>>>>>>> divya/main
} from 'lucide-react';

export const StaffDashboard: React.FC = () => {
  const { user } = useAuth();
  const [summary, setSummary] = useState<StaffDashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let ignore = false;
    const fetchSummary = async () => {
      try {
        setLoading(true);
        const res = await apiClient.get<StaffDashboardSummary>('/staff/overview');
        if (!ignore) {
          setSummary(res.data);
          setError(null);
        }
      } catch (err: unknown) {
        if (!ignore) {
          console.error('Failed to load staff summary', err);
          setError('Failed to fetch staff dashboard metrics. Please ensure you are authorized as staff.');
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    fetchSummary();
    return () => {
      ignore = true;
    };
  }, []);

  const kpiCards = summary
    ? [
        {
          title: 'Total Assigned Students',
          value: summary.totalAssignedStudents,
          subtext: `${summary.profileNotSubmittedCount} pending profile`,
          icon: <Users size={22} color="#5B4FE9" />,
          bg: '#EEF2FF',
          accent: '#5B4FE9',
        },
        {
          title: 'LeetCode Profiles',
          value: summary.profileSubmittedCount,
          subtext: `${summary.totalAssignedStudents > 0 ? Math.round((summary.profileSubmittedCount / summary.totalAssignedStudents) * 100) : 0}% linked`,
          icon: <CheckCircle2 size={22} color="#059669" />,
          bg: '#ECFDF5',
          accent: '#059669',
        },
        {
          title: 'Meeting Targets',
          value: summary.studentsMeetingTarget,
          subtext: 'On track for placement',
          icon: <Target size={22} color="#D97706" />,
          bg: '#FFFBEB',
          accent: '#D97706',
        },
        {
          title: 'Pending Submissions',
          value: summary.pendingSubmissions,
          subtext: `${summary.totalOverdueAssignments} overdue tasks`,
          icon: <Clock size={22} color="#DC2626" />,
          bg: '#FEF2F2',
          accent: '#DC2626',
        },
      ]
    : [];

  const completionPct = summary ? Math.min(100, Math.round(summary.overallCompletionRate)) : 0;
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (completionPct / 100) * circumference;

  return (
    <StaffLayout searchPlaceholder="Search students or tasks...">
      <div style={{ maxWidth: '1240px', margin: '0 auto' }}>
        {/* Greeting Header (Matches Reference Screen 2) */}
        <div
          style={{
            marginBottom: '1.5rem',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '1rem',
          }}
        >
          <div>
            <h1 style={{ fontSize: 'clamp(1.375rem, 2.2vw, 1.75rem)', fontWeight: 800, color: '#1E1B4B', margin: 0 }}>
              Welcome back, {user?.name || 'Coordinator'}!
            </h1>
            <p style={{ margin: '0.25rem 0 0 0', color: '#64748B', fontSize: '0.875rem' }}>
              Here's an overview of your assigned students' placement preparation and LeetCode progress.
            </p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.375rem',
                padding: '0.5rem 0.875rem',
                borderRadius: '10px',
                backgroundColor: '#EEF2FF',
                color: '#4F46E5',
                fontSize: '0.8125rem',
                fontWeight: 600,
              }}
            >
              <Calendar size={14} />
              <span>Active Cohort</span>
            </span>
            <Link
              to="/staff/assignments/create"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
                background: 'linear-gradient(135deg, #5B4FE9 0%, #7C3AED 100%)',
                color: '#FFFFFF',
                textDecoration: 'none',
                padding: '0.55rem 1.125rem',
                borderRadius: '10px',
                fontSize: '0.875rem',
                fontWeight: 600,
                boxShadow: '0 4px 12px rgba(91, 79, 233, 0.25)',
              }}
            >
              <PlusCircle size={16} />
              <span>Assign Coding Task</span>
            </Link>
          </div>
        </div>

        {/* Loading / Error */}
        {loading && (
          <div style={{ padding: '3rem', textAlign: 'center', color: '#64748B', backgroundColor: '#FFFFFF', borderRadius: '16px', border: '1px solid #E6E8F0' }}>
            Loading dashboard overview...
          </div>
        )}

        {error && !loading && (
          <div role="alert" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '1rem 1.25rem', backgroundColor: '#FEF2F2', border: '1px solid #FECACA', borderRadius: '12px', color: '#B91C1C', marginBottom: '1.5rem' }}>
            <AlertCircle size={20} />
            <span>{error}</span>
          </div>
        )}

        {!loading && summary && (
          <>
            {/* 4-Column KPI Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.125rem', marginBottom: '1.5rem' }}>
              {kpiCards.map((card, idx) => (
                <div
                  key={idx}
                  style={{
                    backgroundColor: '#FFFFFF',
                    borderRadius: '16px',
                    border: '1px solid #E6E8F0',
                    padding: '1.25rem',
                    boxShadow: '0 2px 10px rgba(30, 27, 75, 0.04)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '1rem',
                  }}
                >
                  <div
                    style={{
                      width: '48px',
                      height: '48px',
                      borderRadius: '14px',
                      backgroundColor: card.bg,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    {card.icon}
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: '0.78rem', fontWeight: 600, color: '#64748B', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {card.title}
                    </div>
                    <div style={{ fontSize: '1.625rem', fontWeight: 800, color: '#1E1B4B', lineHeight: 1.2, margin: '0.15rem 0' }}>
                      {card.value}
                    </div>
                    <div style={{ fontSize: '0.72rem', fontWeight: 600, color: card.accent }}>
                      {card.subtext}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* 2-Column Analytics & Quick Actions */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '1.25rem', marginBottom: '1.5rem' }}>
              {/* Left: Donut Chart Card */}
              <div style={{ backgroundColor: '#FFFFFF', borderRadius: '16px', border: '1px solid #E6E8F0', padding: '1.5rem', boxShadow: '0 2px 10px rgba(30, 27, 75, 0.04)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                  <h2 style={{ fontSize: '1.0625rem', fontWeight: 700, color: '#1E1B4B', margin: 0 }}>
                    Assignment Statistics
                  </h2>
                  <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#5B4FE9', backgroundColor: '#EEF2FF', padding: '0.25rem 0.625rem', borderRadius: '999px' }}>
                    {summary.totalAssignedProblems} Total Tasks
                  </span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-around', flexWrap: 'wrap', gap: '1.5rem' }}>
                  <div style={{ position: 'relative', width: '140px', height: '140px' }}>
                    <svg width="140" height="140" viewBox="0 0 140 140">
                      <circle cx="70" cy="70" r={radius} fill="none" stroke="#EEF2FF" strokeWidth="14" />
                      <circle
                        cx="70"
                        cy="70"
                        r={radius}
                        fill="none"
                        stroke="url(#cpDonutGrad)"
                        strokeWidth="14"
                        strokeLinecap="round"
                        strokeDasharray={circumference}
                        strokeDashoffset={dashOffset}
                        transform="rotate(-90 70 70)"
                      />
                      <defs>
                        <linearGradient id="cpDonutGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                          <stop offset="0%" stopColor="#5B4FE9" />
                          <stop offset="100%" stopColor="#8B5CF6" />
                        </linearGradient>
                      </defs>
                    </svg>
                    <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                      <span style={{ fontSize: '1.5rem', fontWeight: 800, color: '#1E1B4B' }}>{completionPct}%</span>
                      <span style={{ fontSize: '0.7rem', color: '#64748B', fontWeight: 600 }}>Completed</span>
                    </div>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', minWidth: '170px' }}>
                    <LegendRow color="#5B4FE9" label="Approved" value={summary.totalApprovedSubmissions} />
                    <LegendRow color="#F59E0B" label="Pending Review" value={summary.pendingSubmissions} />
                    <LegendRow color="#EF4444" label="Overdue" value={summary.totalOverdueAssignments} />
                  </div>
                </div>
              </div>

              {/* Right: Cohort Health & Quick Links */}
              <div style={{ backgroundColor: '#FFFFFF', borderRadius: '16px', border: '1px solid #E6E8F0', padding: '1.5rem', boxShadow: '0 2px 10px rgba(30, 27, 75, 0.04)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div>
                  <h2 style={{ fontSize: '1.0625rem', fontWeight: 700, color: '#1E1B4B', margin: '0 0 1rem 0' }}>
                    Profile Verification & Quick Actions
                  </h2>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '1.25rem' }}>
                    <div style={{ padding: '0.875rem', borderRadius: '12px', backgroundColor: '#ECFDF5', border: '1px solid #D1FAE5' }}>
                      <div style={{ fontSize: '0.75rem', fontWeight: 600, color: '#047857' }}>Profiles Submitted</div>
                      <div style={{ fontSize: '1.375rem', fontWeight: 800, color: '#065F46' }}>{summary.profileSubmittedCount}</div>
                    </div>
                    <div style={{ padding: '0.875rem', borderRadius: '12px', backgroundColor: '#FFFBEB', border: '1px solid #FEF3C7' }}>
                      <div style={{ fontSize: '0.75rem', fontWeight: 600, color: '#B45309' }}>Not Submitted</div>
                      <div style={{ fontSize: '1.375rem', fontWeight: 800, color: '#92400E' }}>{summary.profileNotSubmittedCount}</div>
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <ActionLink to="/staff/submissions" icon={<FileText size={16} color="#5B4FE9" />} label="Review Pending Submissions" />
<<<<<<< HEAD
                  <ActionLink to="/staff/students" icon={<Users size={16} color="#059669" />} label="Manage Assigned Students" />
                  <ActionLink to="/staff/tracking" icon={<Code2 size={16} color="#7C3AED" />} label="LeetCode Progress Monitor" />
                  <ActionLink to="/staff/reports" icon={<BarChart2 size={16} color="#0284C7" />} label="Export Placement Reports" />
=======
                  <ActionLink to="/staff/coding-profiles" icon={<Code2 size={16} color="#7C3AED" />} label="Multi-Platform Coding Profiles" />
                  <ActionLink to="/staff/assessments" icon={<Video size={16} color="#059669" />} label="Mock Interviews & Assessments" />
                  <ActionLink to="/staff/skill-gap" icon={<ClipboardList size={16} color="#D97706" />} label="Skill Gap Comparison" />
                  <ActionLink to="/staff/notifications" icon={<Mail size={16} color="#DC2626" />} label="Email Notifications & Templates" />
                  <ActionLink to="/staff/reports" icon={<BarChart2 size={16} color="#0284C7" />} label="Export Placement Reports (PDF/XLSX)" />
>>>>>>> divya/main
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </StaffLayout>
  );
};

const LegendRow: React.FC<{ color: string; label: string; value: number }> = ({ color, label, value }) => (
  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem', fontSize: '0.8125rem' }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
      <span style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: color }} />
      <span style={{ color: '#475569', fontWeight: 500 }}>{label}</span>
    </div>
    <span style={{ fontWeight: 700, color: '#1E1B4B' }}>{value}</span>
  </div>
);

const ActionLink: React.FC<{ to: string; icon: React.ReactNode; label: string }> = ({ to, icon, label }) => (
  <Link
    to={to}
    style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0.625rem 0.875rem',
      backgroundColor: '#F8FAFC',
      borderRadius: '10px',
      border: '1px solid #E6E8F0',
      textDecoration: 'none',
      color: '#1E293B',
      fontSize: '0.8125rem',
      fontWeight: 600,
    }}
  >
    <span style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
      {icon}
      {label}
    </span>
    <ArrowRight size={15} color="#64748B" />
  </Link>
);
