import React, { useEffect, useState } from 'react';
<<<<<<< HEAD
import axios from 'axios';
import { Link } from 'react-router-dom';
import { apiClient } from '../api/client';
import type {
  LeetCodeProgressSnapshot,
  LeetCodeSubmissionActivity,
  StaffLeetCodeRefreshResponse,
  StaffStudentSummary,
} from '../types/staff';
import { StaffLayout } from '../components/StaffLayout';
import { LeetCodeDailyActivityChart } from '../components/LeetCodeDailyActivityChart';
import { ExternalLink, Search, Code2, Target, TrendingUp, ArrowUpRight, AlertCircle, RefreshCw, Activity } from 'lucide-react';
=======
import { Link } from 'react-router-dom';
import { apiClient } from '../api/client';
import type { StaffStudentSummary, LeetCodeProgressSnapshot } from '../types/staff';
import { StaffLayout } from '../components/StaffLayout';
import { ExternalLink, Search, Code2, Target, TrendingUp, ArrowUpRight, AlertCircle } from 'lucide-react';
>>>>>>> divya/main

export const LeetCodeTracking: React.FC = () => {
  const [students, setStudents] = useState<StaffStudentSummary[]>([]);
  const [selectedStudentId, setSelectedStudentId] = useState<number | null>(null);
<<<<<<< HEAD
  const [snapshotState, setSnapshotState] = useState<{
    studentId: number;
    snapshots: LeetCodeProgressSnapshot[];
    loading: boolean;
  } | null>(null);
  const [activityState, setActivityState] = useState<{
    studentId: number;
    submissions: LeetCodeSubmissionActivity[];
    loading: boolean;
    error: string | null;
  } | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [refreshError, setRefreshError] = useState<string | null>(null);
  const [refreshSuccess, setRefreshSuccess] = useState<string | null>(null);
=======
  const [snapshots, setSnapshots] = useState<LeetCodeProgressSnapshot[]>([]);
  const [loadingSnapshots, setLoadingSnapshots] = useState(false);
>>>>>>> divya/main

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [targetFilter, setTargetFilter] = useState<'all' | 'met' | 'unmet'>('all');

  useEffect(() => {
    let ignore = false;
    const fetchTracking = async () => {
      try {
        setLoading(true);
        const res = await apiClient.get<{ content: StaffStudentSummary[] }>('/staff/students?size=100');
        if (!ignore) {
          setStudents(res.data.content);
          if (res.data.content.length > 0) {
            setSelectedStudentId(res.data.content[0].studentId);
          }
          setError(null);
        }
      } catch (err: unknown) {
        if (!ignore) {
          console.error('Failed to load tracking data', err);
          setError('Failed to fetch LeetCode tracking data.');
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    fetchTracking();
    return () => {
      ignore = true;
    };
  }, []);

<<<<<<< HEAD
=======
  useEffect(() => {
    if (!selectedStudentId) return;
    let ignore = false;
    const loadSnapshots = async () => {
      try {
        setLoadingSnapshots(true);
        const res = await apiClient.get<LeetCodeProgressSnapshot[]>(`/staff/students/${selectedStudentId}/snapshots`);
        if (!ignore) {
          setSnapshots(res.data);
        }
      } catch {
        if (!ignore) {
          setSnapshots([]);
        }
      } finally {
        if (!ignore) {
          setLoadingSnapshots(false);
        }
      }
    };
    loadSnapshots();
    return () => {
      ignore = true;
    };
  }, [selectedStudentId]);

>>>>>>> divya/main
  const filteredStudents = students.filter((s) => {
    if (targetFilter === 'met' && !s.meetingTarget) return false;
    if (targetFilter === 'unmet' && s.meetingTarget) return false;
    const q = searchTerm.trim().toLowerCase();
    if (!q) return true;
    return (
      s.name.toLowerCase().includes(q) ||
      s.email.toLowerCase().includes(q) ||
      (s.leetcodeUsername && s.leetcodeUsername.toLowerCase().includes(q))
    );
  });

  const selectedStudent =
    students.find((s) => s.studentId === selectedStudentId) ||
    filteredStudents[0] ||
    null;
<<<<<<< HEAD
  const activeStudentId = selectedStudent?.studentId ?? null;

  useEffect(() => {
    if (!activeStudentId) return;

    let ignore = false;
    const loadStudentProgress = async () => {
      const [snapshotsResult, activityResult] = await Promise.allSettled([
        apiClient.get<LeetCodeProgressSnapshot[]>(`/staff/students/${activeStudentId}/snapshots`),
        apiClient.get<LeetCodeSubmissionActivity[]>(`/staff/students/${activeStudentId}/leetcode/activity`),
      ]);

      if (ignore) return;

      setSnapshotState({
        studentId: activeStudentId,
        snapshots: snapshotsResult.status === 'fulfilled' ? snapshotsResult.value.data : [],
        loading: false,
      });
      setActivityState({
        studentId: activeStudentId,
        submissions: activityResult.status === 'fulfilled' ? activityResult.value.data : [],
        loading: false,
        error: activityResult.status === 'rejected'
          ? 'Recent activity could not be loaded. Use Refresh LeetCode Status to retry.'
          : null,
      });
    };

    loadStudentProgress();
    return () => {
      ignore = true;
    };
  }, [activeStudentId]);

  const snapshots = snapshotState?.studentId === activeStudentId ? snapshotState.snapshots : [];
  const loadingSnapshots = activeStudentId !== null
    && (snapshotState?.studentId !== activeStudentId || snapshotState?.loading === true);
  const activity = activityState?.studentId === activeStudentId ? activityState.submissions : [];
  const loadingActivity = activeStudentId !== null
    && (activityState?.studentId !== activeStudentId || activityState?.loading === true);
  const activityError = activityState?.studentId === activeStudentId ? activityState.error : null;

  const handleRefreshLeetCodeStatus = async () => {
    if (!selectedStudent) return;

    setRefreshing(true);
    setRefreshError(null);
    setRefreshSuccess(null);
    try {
      const response = await apiClient.post<StaffLeetCodeRefreshResponse>(
        `/staff/students/${selectedStudent.studentId}/leetcode/refresh`,
      );
      const { snapshot, recentActivity } = response.data;

      setStudents((current) => current.map((student) => (
        student.studentId === selectedStudent.studentId
          ? {
              ...student,
              easySolved: snapshot.easySolved,
              mediumSolved: snapshot.mediumSolved,
              hardSolved: snapshot.hardSolved,
              totalSolved: snapshot.totalSolved,
              totalSubmissions: snapshot.totalSubmissions,
              contestRating: snapshot.contestRating,
              lastSnapshotDate: snapshot.snapshotDate,
              lastSnapshotSource: snapshot.source,
              meetingTarget: Boolean(student.targetProblems && snapshot.totalSolved >= student.targetProblems),
            }
          : student
      )));
      setSnapshotState((current) => ({
        studentId: selectedStudent.studentId,
        snapshots: [
          snapshot,
          ...(current?.studentId === selectedStudent.studentId ? current.snapshots : [])
            .filter((item) => item.id !== snapshot.id),
        ],
        loading: false,
      }));
      setActivityState({
        studentId: selectedStudent.studentId,
        submissions: recentActivity,
        loading: false,
        error: null,
      });
      setRefreshSuccess(`LeetCode status refreshed for ${selectedStudent.name}.`);
    } catch (err: unknown) {
      console.error('Failed to refresh student LeetCode status', err);
      setRefreshError(getApiErrorMessage(err, 'Could not refresh this LeetCode profile. Please retry.'));
    } finally {
      setRefreshing(false);
    }
  };
=======
>>>>>>> divya/main

  // Chronological snapshots for chart
  const chartSnapshots = [...snapshots].reverse().slice(-8);
  const maxSolved = Math.max(10, ...chartSnapshots.map((s) => s.totalSolved || 0));

  return (
    <StaffLayout searchPlaceholder="Search student LeetCode handle...">
      <div style={{ maxWidth: '1240px', margin: '0 auto' }}>
        {/* Header */}
        <div style={{ marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h1 style={{ fontSize: 'clamp(1.375rem, 2.2vw, 1.75rem)', fontWeight: 800, color: '#1E1B4B', margin: 0 }}>
              LeetCode Progress Tracker
            </h1>
            <p style={{ margin: '0.25rem 0 0 0', color: '#64748B', fontSize: '0.875rem' }}>
              Select an assigned student to inspect their solved counts, historical snapshots, and target attainment.
            </p>
          </div>

          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <button onClick={() => setTargetFilter('all')} style={filterPill(targetFilter === 'all')}>
              All ({students.length})
            </button>
            <button onClick={() => setTargetFilter('met')} style={filterPill(targetFilter === 'met')}>
              Meeting Target
            </button>
            <button onClick={() => setTargetFilter('unmet')} style={filterPill(targetFilter === 'unmet')}>
              Below Target
            </button>
          </div>
        </div>

        {loading ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: '#64748B', backgroundColor: '#FFFFFF', borderRadius: '16px', border: '1px solid #E6E8F0' }}>
            Loading LeetCode tracking data...
          </div>
        ) : error ? (
          <div role="alert" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '1rem', backgroundColor: '#FEF2F2', border: '1px solid #FECACA', color: '#B91C1C', borderRadius: '12px' }}>
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        ) : students.length === 0 ? (
          <div style={{ padding: '3rem', textAlign: 'center', backgroundColor: '#FFFFFF', borderRadius: '16px', border: '1px solid #E6E8F0', color: '#64748B' }}>
            No assigned students found yet. Ask your Super Admin to assign students to your account.
          </div>
        ) : (
          /* Master-Detail Split View (Matches Reference Screen 5) */
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'minmax(260px, 320px) 1fr',
              gap: '1.25rem',
              alignItems: 'start',
            }}
            className="cp-lc-split-grid"
          >
            {/* Left Student Selector List */}
            <div
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: '16px',
                border: '1px solid #E6E8F0',
                padding: '1rem',
                boxShadow: '0 2px 10px rgba(30, 27, 75, 0.04)',
              }}
            >
              <div style={{ position: 'relative', marginBottom: '0.875rem' }}>
                <Search size={15} color="#94A3B8" style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)' }} />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Filter student..."
                  style={{ width: '100%', padding: '0.5rem 0.75rem 0.5rem 2rem', borderRadius: '10px', border: '1px solid #E6E8F0', fontSize: '0.8125rem', backgroundColor: '#F8FAFC' }}
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.375rem', maxHeight: '540px', overflowY: 'auto' }}>
                {filteredStudents.map((s) => {
                  const isSelected = selectedStudent?.studentId === s.studentId;
                  return (
                    <button
                      key={s.studentId}
                      onClick={() => setSelectedStudentId(s.studentId)}
                      style={{
                        width: '100%',
                        textAlign: 'left',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '0.625rem',
                        padding: '0.65rem 0.75rem',
                        borderRadius: '12px',
                        border: isSelected ? '1px solid #C7D2FE' : '1px solid transparent',
                        backgroundColor: isSelected ? '#EEF2FF' : 'transparent',
                        cursor: 'pointer',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', minWidth: 0 }}>
                        <div
                          style={{
                            width: '34px',
                            height: '34px',
                            borderRadius: '50%',
                            background: isSelected ? 'linear-gradient(135deg, #5B4FE9 0%, #7C3AED 100%)' : '#E2E8F0',
                            color: isSelected ? '#FFFFFF' : '#334155',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontWeight: 700,
                            fontSize: '0.8125rem',
                            flexShrink: 0,
                          }}
                        >
                          {s.name.charAt(0).toUpperCase()}
                        </div>
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontWeight: 600, fontSize: '0.84375rem', color: '#1E1B4B', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {s.name}
                          </div>
                          <div style={{ fontSize: '0.72rem', color: '#64748B', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {s.leetcodeUsername ? `@${s.leetcodeUsername}` : s.department || 'No handle'}
                          </div>
                        </div>
                      </div>
                      <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#4F46E5', backgroundColor: '#FFFFFF', padding: '0.2rem 0.5rem', borderRadius: '999px', border: '1px solid #E0E7FF', flexShrink: 0 }}>
                        {s.totalSolved || 0}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right Selected Student Detail & Progress */}
            {selectedStudent && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                {/* Selected Student Banner */}
                <div
                  style={{
                    backgroundColor: '#FFFFFF',
                    borderRadius: '16px',
                    border: '1px solid #E6E8F0',
                    padding: '1.25rem 1.5rem',
                    boxShadow: '0 2px 10px rgba(30, 27, 75, 0.04)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '1rem',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.875rem' }}>
                    <div
                      style={{
                        width: '48px',
                        height: '48px',
                        borderRadius: '14px',
                        background: 'linear-gradient(135deg, #5B4FE9 0%, #7C3AED 100%)',
                        color: '#FFFFFF',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 800,
                        fontSize: '1.25rem',
                      }}
                    >
                      {selectedStudent.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <h2 style={{ margin: 0, fontSize: '1.125rem', fontWeight: 800, color: '#1E1B4B' }}>
                        {selectedStudent.name}
                      </h2>
                      <div style={{ fontSize: '0.8125rem', color: '#64748B', marginTop: '0.15rem' }}>
                        {selectedStudent.department || 'Student'} {selectedStudent.graduationYear ? `· ${selectedStudent.graduationYear}` : ''} · {selectedStudent.email}
                      </div>
                    </div>
                  </div>

<<<<<<< HEAD
                  <div style={{ display: 'flex', gap: '0.625rem', flexWrap: 'wrap', alignItems: 'center' }}>
                    <div style={{ width: '100%', color: 'var(--color-neutral-500, #71717A)', fontSize: '0.75rem', textAlign: 'right' }}>
                      Last updated: {selectedStudent.lastSnapshotDate
                        ? new Date(selectedStudent.lastSnapshotDate).toLocaleString()
                        : 'Not refreshed yet'}
                    </div>
                    <button
                      type="button"
                      onClick={handleRefreshLeetCodeStatus}
                      disabled={refreshing || !selectedStudent.leetcodeUsername}
                      aria-busy={refreshing}
                      title={selectedStudent.leetcodeUsername
                        ? 'Fetch the latest public LeetCode profile and recent submissions'
                        : 'This student has not linked a LeetCode username'}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '0.375rem',
                        minHeight: '44px',
                        padding: '0.5rem 0.875rem',
                        border: '1px solid var(--color-primary-600, #1D4ED8)',
                        borderRadius: 'var(--radius-md, 6px)',
                        backgroundColor: refreshing || !selectedStudent.leetcodeUsername
                          ? 'var(--color-primary-100, #D9E6FF)'
                          : 'var(--color-primary-600, #1D4ED8)',
                        color: refreshing || !selectedStudent.leetcodeUsername
                          ? 'var(--color-primary-700, #1E40AF)'
                          : 'var(--surface-card, #FFFFFF)',
                        fontSize: '0.8125rem',
                        fontWeight: 600,
                        cursor: refreshing || !selectedStudent.leetcodeUsername ? 'not-allowed' : 'pointer',
                      }}
                    >
                      <RefreshCw
                        size={15}
                        aria-hidden="true"
                        className={refreshing ? 'cp-refreshing-icon' : undefined}
                      />
                      {refreshing ? 'Refreshing…' : 'Refresh LeetCode Status'}
                    </button>
=======
                  <div style={{ display: 'flex', gap: '0.625rem', flexWrap: 'wrap' }}>
>>>>>>> divya/main
                    {selectedStudent.leetcodeUrl && (
                      <a
                        href={selectedStudent.leetcodeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.375rem',
                          padding: '0.5rem 0.875rem',
                          borderRadius: '10px',
                          border: '1px solid #E6E8F0',
                          backgroundColor: '#F8FAFC',
                          color: '#312E81',
                          fontSize: '0.8125rem',
                          fontWeight: 600,
                          textDecoration: 'none',
                        }}
                      >
                        <span>View LeetCode</span>
                        <ExternalLink size={14} />
                      </a>
                    )}
                    <Link
                      to={`/staff/students/${selectedStudent.studentId}`}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.375rem',
                        padding: '0.5rem 0.875rem',
                        borderRadius: '10px',
                        background: 'linear-gradient(135deg, #5B4FE9 0%, #7C3AED 100%)',
                        color: '#FFFFFF',
                        fontSize: '0.8125rem',
                        fontWeight: 600,
                        textDecoration: 'none',
                      }}
                    >
                      <span>Full Student Profile</span>
                      <ArrowUpRight size={14} />
                    </Link>
                  </div>
                </div>

<<<<<<< HEAD
                {refreshError && (
                  <div role="alert" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem 1rem', border: '1px solid var(--color-danger-100, #FEE2E2)', borderRadius: 'var(--radius-md, 6px)', backgroundColor: 'var(--color-danger-50, #FEF2F2)', color: 'var(--color-danger-700, #B91C1C)', fontSize: '0.8125rem' }}>
                    <AlertCircle size={16} />
                    <span>{refreshError}</span>
                  </div>
                )}
                {refreshSuccess && (
                  <div role="status" aria-live="polite" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem 1rem', border: '1px solid var(--color-success-100, #D1FAE5)', borderRadius: 'var(--radius-md, 6px)', backgroundColor: 'var(--color-success-50, #ECFDF5)', color: 'var(--color-success-700, #047857)', fontSize: '0.8125rem' }}>
                    <Activity size={16} />
                    <span>{refreshSuccess}</span>
                  </div>
                )}
                {!selectedStudent.leetcodeUsername && (
                  <div role="status" style={{ padding: '0.75rem 1rem', borderRadius: 'var(--radius-md, 6px)', backgroundColor: 'var(--surface-app-bg, #F8FAFC)', color: 'var(--color-neutral-600, #52525B)', fontSize: '0.8125rem' }}>
                    This student has not linked a public LeetCode profile yet. Ask them to submit their username before refreshing.
                  </div>
                )}

                {/* Current public LeetCode statistics */}
=======
                {/* 4 Difficulty Stat Cards (Matches Reference Screen 5) */}
>>>>>>> divya/main
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '1rem' }}>
                  <MetricBox label="Total Solved" value={selectedStudent.totalSolved || 0} color="#5B4FE9" bg="#EEF2FF" icon={<Code2 size={18} color="#5B4FE9" />} />
                  <MetricBox label="Easy" value={selectedStudent.easySolved || 0} color="#059669" bg="#ECFDF5" icon={<TrendingUp size={18} color="#059669" />} />
                  <MetricBox label="Medium" value={selectedStudent.mediumSolved || 0} color="#D97706" bg="#FFFBEB" icon={<Target size={18} color="#D97706" />} />
                  <MetricBox label="Hard" value={selectedStudent.hardSolved || 0} color="#DC2626" bg="#FEF2F2" icon={<Target size={18} color="#DC2626" />} />
<<<<<<< HEAD
                  <MetricBox label="Total Submissions" value={selectedStudent.totalSubmissions ?? 'Unavailable'} color="var(--color-neutral-800, #27272A)" bg="var(--surface-app-bg, #F8FAFC)" icon={<Activity size={18} color="var(--color-neutral-700, #3F3F46)" />} />
                  <MetricBox label="Contest Rating" value={selectedStudent.contestRating != null ? selectedStudent.contestRating.toFixed(1) : 'Unavailable'} color="var(--color-neutral-800, #27272A)" bg="var(--surface-app-bg, #F8FAFC)" icon={<Target size={18} color="var(--color-neutral-700, #3F3F46)" />} />
                </div>

                <LeetCodeDailyActivityChart
                  submissions={activity}
                  loading={loadingActivity}
                  error={activityError}
                />

=======
                </div>

>>>>>>> divya/main
                {/* Progress Over Time Chart */}
                <div
                  style={{
                    backgroundColor: '#FFFFFF',
                    borderRadius: '16px',
                    border: '1px solid #E6E8F0',
                    padding: '1.5rem',
                    boxShadow: '0 2px 10px rgba(30, 27, 75, 0.04)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                    <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 700, color: '#1E1B4B' }}>
                      Progress Over Time (Snapshots)
                    </h3>
                    <span style={{ fontSize: '0.78rem', fontWeight: 600, color: '#64748B' }}>
                      Target: {selectedStudent.targetProblems || 0} problems
                    </span>
                  </div>

                  {loadingSnapshots ? (
                    <div style={{ padding: '2rem', textAlign: 'center', color: '#64748B' }}>Loading snapshot trend...</div>
                  ) : chartSnapshots.length === 0 ? (
                    <div style={{ padding: '2rem', textAlign: 'center', color: '#64748B', backgroundColor: '#F8FAFC', borderRadius: '12px' }}>
                      No progress snapshots recorded for this student yet. Open Full Student Profile to record or verify snapshots.
                    </div>
                  ) : (
                    <div style={{ display: 'flex', alignItems: 'flex-end', gap: '0.75rem', height: '180px', paddingTop: '1rem' }}>
                      {chartSnapshots.map((snap) => {
                        const pct = Math.max(8, Math.round(((snap.totalSolved || 0) / maxSolved) * 100));
                        return (
                          <div key={snap.id} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.35rem', height: '100%', justifyContent: 'flex-end' }}>
                            <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#4F46E5' }}>{snap.totalSolved}</span>
                            <div
                              style={{
                                width: '100%',
                                maxWidth: '42px',
                                height: `${pct}%`,
                                background: 'linear-gradient(180deg, #5B4FE9 0%, #8B5CF6 100%)',
                                borderRadius: '8px 8px 4px 4px',
                                transition: 'height 0.25s ease',
                              }}
                              title={`${snap.totalSolved} solved (${snap.source})`}
                            />
                            <span style={{ fontSize: '0.6875rem', color: '#64748B' }}>
                              {new Date(snap.snapshotDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <style>{`
<<<<<<< HEAD
        @keyframes cp-refresh-spin {
          to { transform: rotate(360deg); }
        }
        .cp-refreshing-icon {
          animation: cp-refresh-spin 1s linear infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .cp-refreshing-icon {
            animation: none;
          }
        }
=======
>>>>>>> divya/main
        @media (max-width: 900px) {
          .cp-lc-split-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </StaffLayout>
  );
};

<<<<<<< HEAD
const MetricBox: React.FC<{ label: string; value: React.ReactNode; color: string; bg: string; icon: React.ReactNode }> = ({ label, value, color, bg, icon }) => (
=======
const MetricBox: React.FC<{ label: string; value: number; color: string; bg: string; icon: React.ReactNode }> = ({ label, value, color, bg, icon }) => (
>>>>>>> divya/main
  <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E6E8F0', borderRadius: '14px', padding: '1rem', boxShadow: '0 2px 8px rgba(30,27,75,0.03)' }}>
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
      <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#64748B' }}>{label}</span>
      <span style={{ width: '30px', height: '30px', borderRadius: '8px', backgroundColor: bg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{icon}</span>
    </div>
    <div style={{ fontSize: '1.5rem', fontWeight: 800, color }}>{value}</div>
  </div>
);

const filterPill = (active: boolean): React.CSSProperties => ({
  padding: '0.45rem 0.875rem',
  borderRadius: '999px',
  border: active ? 'none' : '1px solid #E6E8F0',
  background: active ? 'linear-gradient(135deg, #5B4FE9 0%, #7C3AED 100%)' : '#FFFFFF',
  color: active ? '#FFFFFF' : '#475569',
  fontSize: '0.8125rem',
  fontWeight: 600,
  cursor: 'pointer',
});
<<<<<<< HEAD

function getApiErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError<{ message?: unknown; detail?: unknown; title?: unknown } | string>(error)) {
    const response = error.response;
    const payload = response?.data;
    if (typeof payload === 'string' && payload.trim()) return payload;
    if (payload && typeof payload === 'object') {
      for (const value of [payload.message, payload.detail, payload.title]) {
        if (typeof value === 'string' && value.trim()) return value;
      }
    }

    if (!response) return 'Could not connect to CareerPilot. Check your connection and retry.';
    if (response.status === 401) {
      return 'Your staff session has expired. Sign in again, then retry the refresh.';
    }
    if (response.status === 403) {
      return "You do not have permission to refresh this student's LeetCode profile.";
    }
    if (response.status === 404) {
      return 'The refresh endpoint or linked LeetCode profile was not found. Check that the backend is up to date and the student has a linked profile.';
    }
    if (response.status === 502 || response.status === 503) {
      return 'LeetCode is temporarily unavailable. Please retry in a moment.';
    }
  }
  return fallback;
}
=======
>>>>>>> divya/main
