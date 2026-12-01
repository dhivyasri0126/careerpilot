import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { apiClient } from '../api/client';
import type { StaffProgressReport } from '../types/staff';
import { StaffLayout } from '../components/StaffLayout';
import {
  Download,
  AlertTriangle,
  Filter,
} from 'lucide-react';

export const StaffProgressReports: React.FC = () => {
  const [report, setReport] = useState<StaffProgressReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [department, setDepartment] = useState('');
  const [graduationYear, setGraduationYear] = useState('');
  const [exporting, setExporting] = useState(false);

  const fetchReports = useCallback(async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (department.trim()) params.append('department', department.trim());
      if (graduationYear) params.append('graduationYear', graduationYear);

      const res = await apiClient.get<StaffProgressReport>(`/staff/reports?${params.toString()}`);
      setReport(res.data);
      setError(null);
    } catch (err: unknown) {
      console.error('Failed to load reports', err);
      setError('Failed to fetch progress reports.');
    } finally {
      setLoading(false);
    }
  }, [department, graduationYear]);

  useEffect(() => {
    fetchReports();
  }, [fetchReports]);

  const handleExportCsv = async () => {
    try {
      setExporting(true);
      const params = new URLSearchParams();
      if (department.trim()) params.append('department', department.trim());
      if (graduationYear) params.append('graduationYear', graduationYear);

      const res = await apiClient.get(`/staff/reports/export-csv?${params.toString()}`, {
        responseType: 'blob',
      });

      const blob = new Blob([res.data], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'careerpilot-student-progress-report.csv');
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Failed to export CSV', err);
      alert('Failed to export CSV report.');
    } finally {
      setExporting(false);
    }
  };

  return (
    <StaffLayout>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        {/* Header */}
        <div style={{ marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h1 style={{ fontSize: 'clamp(1.375rem, 2vw, 1.75rem)', fontWeight: 700, color: 'var(--color-neutral-900, #18181B)', margin: 0 }}>
              Batch Progress & Readiness Reports
            </h1>
            <p style={{ margin: '0.25rem 0 0 0', color: 'var(--color-neutral-600, #52525B)', fontSize: '0.875rem' }}>
              Aggregate coding metrics, difficulty breakdown, assignment completion rates, and CSV exports.
            </p>
          </div>

          <button
            onClick={handleExportCsv}
            disabled={exporting || loading}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.5rem',
              backgroundColor: '#FFFFFF',
              color: 'var(--color-neutral-800, #27272A)',
              border: '1px solid var(--surface-divider, #E5E7EB)',
              padding: '0.5rem 1rem',
              borderRadius: 'var(--radius-md, 6px)',
              fontWeight: 600,
              fontSize: '0.875rem',
              cursor: exporting || loading ? 'not-allowed' : 'pointer',
              boxShadow: 'var(--shadow-sm, 0 1px 2px rgba(0,0,0,0.05))',
            }}
          >
            <Download size={16} />
            <span>{exporting ? 'Generating CSV...' : 'Export to CSV'}</span>
          </button>
        </div>

        {error && (
          <div role="alert" style={{ padding: '0.75rem 1rem', backgroundColor: 'var(--color-danger-50, #FEF2F2)', color: 'var(--color-danger-700, #B91C1C)', borderRadius: '6px', marginBottom: '1.5rem', fontSize: '0.875rem' }}>
            {error}
          </div>
        )}

        {/* Filter Bar */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            backgroundColor: '#FFFFFF',
            border: '1px solid var(--surface-divider, #E5E7EB)',
            borderRadius: '8px',
            padding: '1rem',
            marginBottom: '1.5rem',
            flexWrap: 'wrap',
            gap: '0.75rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--color-neutral-600, #52525B)', fontSize: '0.875rem', fontWeight: 600 }}>
            <Filter size={16} /> Filters:
          </div>

          <input
            type="text"
            placeholder="Department (e.g. CSE)"
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
            style={{
              flex: '0 1 180px',
              padding: '0.45rem 0.75rem',
              border: '1px solid var(--surface-divider, #E5E7EB)',
              borderRadius: '6px',
              fontSize: '0.875rem',
            }}
          />

          <input
            type="number"
            placeholder="Class Year (e.g. 2026)"
            value={graduationYear}
            onChange={(e) => setGraduationYear(e.target.value)}
            style={{
              flex: '0 1 160px',
              padding: '0.45rem 0.75rem',
              border: '1px solid var(--surface-divider, #E5E7EB)',
              borderRadius: '6px',
              fontSize: '0.875rem',
            }}
          />
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--color-neutral-500, #71717A)' }}>
            Compiling progress reports...
          </div>
        ) : report ? (
          <>
            {/* Top Aggregate Summary Cards */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                gap: '1rem',
                marginBottom: '2rem',
              }}
            >
              <div style={cardStyle}>
                <span style={labelStyle}>Total Solved In Batch</span>
                <div style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--color-neutral-900, #18181B)' }}>
                  {report.totalSolvedProblems}
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--color-neutral-500, #71717A)', marginTop: '0.25rem' }}>
                  Avg {report.averageProblemsSolved} problems per candidate
                </div>
              </div>

              <div style={cardStyle}>
                <span style={labelStyle}>Overall Task Completion</span>
                <div style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--color-primary-600, #1D4ED8)' }}>
                  {report.overallCompletionRate}%
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--color-neutral-500, #71717A)', marginTop: '0.25rem' }}>
                  {report.overdueAssignmentsTotal} assignments overdue
                </div>
              </div>

              <div style={cardStyle}>
                <span style={labelStyle}>Difficulty Solved Ratio</span>
                <div style={{ fontSize: '1.125rem', fontWeight: 700, marginTop: '0.25rem' }}>
                  <span style={{ color: 'var(--color-success-600, #059669)' }}>{report.totalEasySolved} Easy</span> •{' '}
                  <span style={{ color: 'var(--color-warning-600, #D97706)' }}>{report.totalMediumSolved} Medium</span> •{' '}
                  <span style={{ color: 'var(--color-danger-600, #DC2626)' }}>{report.totalHardSolved} Hard</span>
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--color-neutral-500, #71717A)', marginTop: '0.375rem' }}>
                  Verified snapshots
                </div>
              </div>

              <div style={cardStyle}>
                <span style={labelStyle}>Candidates Needing Support</span>
                <div style={{ fontSize: '1.75rem', fontWeight: 700, color: report.studentsNeedingSupport.length > 0 ? 'var(--color-danger-600, #DC2626)' : 'var(--color-success-600, #059669)' }}>
                  {report.studentsNeedingSupport.length}
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--color-neutral-500, #71717A)', marginTop: '0.25rem' }}>
                  {report.totalAssignedStudents > 0 ? Math.round((report.studentsNeedingSupport.length / report.totalAssignedStudents) * 100) : 0}% of cohort
                </div>
              </div>
            </div>

            {/* Students Needing Additional Support Section */}
            {report.studentsNeedingSupport.length > 0 && (
              <div
                style={{
                  backgroundColor: 'var(--surface-card, #FFFFFF)',
                  border: '1px solid var(--color-danger-100, #FEE2E2)',
                  borderRadius: 'var(--radius-lg, 8px)',
                  padding: '1.5rem',
                  marginBottom: '2rem',
                  boxShadow: 'var(--shadow-sm, 0 1px 2px rgba(0,0,0,0.05))',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
                  <AlertTriangle size={20} color="var(--color-danger-600, #DC2626)" />
                  <h3 style={{ margin: 0, fontSize: '1.0625rem', fontWeight: 600, color: 'var(--color-danger-700, #B91C1C)' }}>
                    Students Requiring Additional Support & Follow-up ({report.studentsNeedingSupport.length})
                  </h3>
                </div>
                <p style={{ margin: '0 0 1rem 0', fontSize: '0.8125rem', color: 'var(--color-neutral-600, #52525B)' }}>
                  These candidates have either invalid profile URLs, multiple overdue tasks, or completion rates below 50%.
                </p>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '0.75rem' }}>
                  {report.studentsNeedingSupport.map((s) => (
                    <div
                      key={s.studentId}
                      style={{
                        padding: '0.875rem',
                        backgroundColor: 'var(--color-danger-50, #FEF2F2)',
                        border: '1px solid var(--color-danger-100, #FEE2E2)',
                        borderRadius: '6px',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                      }}
                    >
                      <div>
                        <div style={{ fontWeight: 600, fontSize: '0.875rem', color: 'var(--color-neutral-900, #18181B)' }}>
                          {s.name}
                        </div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--color-neutral-500, #71717A)' }}>
                          {s.email}
                        </div>
                        <div style={{ fontSize: '0.6875rem', color: 'var(--color-danger-700, #B91C1C)', marginTop: '0.25rem' }}>
                          {s.profileStatus === 'NEEDS_CORRECTION'
                            ? 'Profile URL needs fix'
                            : s.overdueCount > 0
                            ? `${s.overdueCount} overdue assignment(s)`
                            : `${s.assignmentCompletionRate}% completion rate`}
                        </div>
                      </div>

                      <Link
                        to={`/staff/students/${s.studentId}`}
                        style={{
                          padding: '0.35rem 0.65rem',
                          backgroundColor: '#FFFFFF',
                          border: '1px solid var(--surface-divider, #E5E7EB)',
                          borderRadius: '4px',
                          color: 'var(--color-primary-600, #1D4ED8)',
                          textDecoration: 'none',
                          fontSize: '0.75rem',
                          fontWeight: 600,
                        }}
                      >
                        Open Profile
                      </Link>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Complete Cohort Table */}
            <div
              style={{
                backgroundColor: 'var(--surface-card, #FFFFFF)',
                border: '1px solid var(--surface-divider, #E5E7EB)',
                borderRadius: 'var(--radius-lg, 8px)',
                overflow: 'hidden',
                boxShadow: 'var(--shadow-sm, 0 1px 2px rgba(0,0,0,0.05))',
              }}
            >
              <div style={{ padding: '1.25rem', borderBottom: '1px solid var(--surface-divider, #E5E7EB)' }}>
                <h3 style={{ margin: 0, fontSize: '1.0625rem', fontWeight: 600, color: 'var(--color-neutral-900, #18181B)' }}>
                  All Monitored Candidates ({report.students.length})
                </h3>
              </div>

              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.875rem' }}>
                  <thead>
                    <tr style={{ backgroundColor: 'var(--surface-sidebar, #F8FAFC)', borderBottom: '1px solid var(--surface-divider, #E5E7EB)' }}>
                      <th style={th}>Candidate</th>
                      <th style={th}>Dept / Year</th>
                      <th style={th}>Total Solved</th>
                      <th style={th}>Easy / Med / Hard</th>
                      <th style={th}>Target Attainment</th>
                      <th style={th}>Tasks Completed</th>
                      <th style={{ ...th, textAlign: 'right' }}>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {report.students.map((s) => (
                      <tr key={s.studentId} style={{ borderBottom: '1px solid var(--surface-divider, #E5E7EB)' }}>
                        <td style={td}>
                          <div style={{ fontWeight: 600 }}>{s.name}</div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--color-neutral-500, #71717A)' }}>{s.email}</div>
                        </td>

                        <td style={td}>
                          {s.department || '—'} / {s.graduationYear || '—'}
                        </td>

                        <td style={td}>
                          <span style={{ fontWeight: 700 }}>{s.totalSolved || 0}</span>
                        </td>

                        <td style={td}>
                          <span style={{ color: 'var(--color-success-600, #059669)', fontWeight: 600 }}>{s.easySolved || 0}E</span> /{' '}
                          <span style={{ color: 'var(--color-warning-600, #D97706)', fontWeight: 600 }}>{s.mediumSolved || 0}M</span> /{' '}
                          <span style={{ color: 'var(--color-danger-600, #DC2626)', fontWeight: 600 }}>{s.hardSolved || 0}H</span>
                        </td>

                        <td style={td}>
                          <div style={{ fontSize: '0.75rem', marginBottom: '0.2rem' }}>
                            {s.totalSolved || 0} of {s.targetProblems || 0} target
                          </div>
                          {s.meetingTarget ? (
                            <span style={{ fontSize: '0.6875rem', color: 'var(--color-success-700, #047857)', fontWeight: 600 }}>
                              ✓ Target Met
                            </span>
                          ) : (
                            <span style={{ fontSize: '0.6875rem', color: 'var(--color-neutral-500, #71717A)' }}>
                              In Progress
                            </span>
                          )}
                        </td>

                        <td style={td}>
                          <div>{s.completedCount} / {s.assignedCount} tasks</div>
                          <div style={{ fontSize: '0.6875rem', color: 'var(--color-neutral-500, #71717A)' }}>
                            {s.assignmentCompletionRate}% completion
                          </div>
                        </td>

                        <td style={{ ...td, textAlign: 'right' }}>
                          <Link
                            to={`/staff/students/${s.studentId}`}
                            style={{
                              padding: '0.3rem 0.6rem',
                              border: '1px solid var(--surface-divider, #E5E7EB)',
                              borderRadius: '4px',
                              color: 'var(--color-primary-600, #1D4ED8)',
                              textDecoration: 'none',
                              fontSize: '0.75rem',
                              fontWeight: 600,
                              backgroundColor: '#FFFFFF',
                            }}
                          >
                            Details
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        ) : null}
      </div>
    </StaffLayout>
  );
};

const cardStyle: React.CSSProperties = {
  backgroundColor: 'var(--surface-card, #FFFFFF)',
  border: '1px solid var(--surface-divider, #E5E7EB)',
  borderRadius: 'var(--radius-lg, 8px)',
  padding: '1.25rem',
  boxShadow: 'var(--shadow-sm, 0 1px 2px rgba(0,0,0,0.05))',
};

const labelStyle: React.CSSProperties = {
  fontSize: '0.75rem',
  fontWeight: 600,
  textTransform: 'uppercase',
  color: 'var(--color-neutral-500, #71717A)',
  marginBottom: '0.375rem',
  display: 'block',
};

const th: React.CSSProperties = {
  padding: '0.75rem 1rem',
  fontWeight: 600,
  fontSize: '0.75rem',
  color: 'var(--color-neutral-600, #52525B)',
  textTransform: 'uppercase',
  letterSpacing: '0.05em',
};

const td: React.CSSProperties = {
  padding: '0.875rem 1rem',
  verticalAlign: 'middle',
};
