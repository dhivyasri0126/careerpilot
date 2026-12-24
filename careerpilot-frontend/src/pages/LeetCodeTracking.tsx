import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiClient } from '../api/client';
import type { StaffStudentSummary, LeetCodeProgressSnapshot } from '../types/staff';
import { StaffLayout } from '../components/StaffLayout';
import { ExternalLink, Search, Code2, Target, TrendingUp, ArrowUpRight, AlertCircle } from 'lucide-react';

export const LeetCodeTracking: React.FC = () => {
  const [students, setStudents] = useState<StaffStudentSummary[]>([]);
  const [selectedStudentId, setSelectedStudentId] = useState<number | null>(null);
  const [snapshots, setSnapshots] = useState<LeetCodeProgressSnapshot[]>([]);
  const [loadingSnapshots, setLoadingSnapshots] = useState(false);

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

                  <div style={{ display: 'flex', gap: '0.625rem', flexWrap: 'wrap' }}>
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

                {/* 4 Difficulty Stat Cards (Matches Reference Screen 5) */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '1rem' }}>
                  <MetricBox label="Total Solved" value={selectedStudent.totalSolved || 0} color="#5B4FE9" bg="#EEF2FF" icon={<Code2 size={18} color="#5B4FE9" />} />
                  <MetricBox label="Easy" value={selectedStudent.easySolved || 0} color="#059669" bg="#ECFDF5" icon={<TrendingUp size={18} color="#059669" />} />
                  <MetricBox label="Medium" value={selectedStudent.mediumSolved || 0} color="#D97706" bg="#FFFBEB" icon={<Target size={18} color="#D97706" />} />
                  <MetricBox label="Hard" value={selectedStudent.hardSolved || 0} color="#DC2626" bg="#FEF2F2" icon={<Target size={18} color="#DC2626" />} />
                </div>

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
        @media (max-width: 900px) {
          .cp-lc-split-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </StaffLayout>
  );
};

const MetricBox: React.FC<{ label: string; value: number; color: string; bg: string; icon: React.ReactNode }> = ({ label, value, color, bg, icon }) => (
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
