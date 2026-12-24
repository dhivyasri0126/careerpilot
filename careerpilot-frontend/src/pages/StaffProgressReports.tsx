import React, { useEffect, useState, useCallback } from 'react';
import { apiClient } from '../api/client';
import type { AdvancedStaffReport } from '../types/advanced';
import { StaffLayout } from '../components/StaffLayout';
import { Download, AlertTriangle, Trophy, FileSpreadsheet, FileText } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';

const PIE_COLORS = ['#10B981', '#F59E0B', '#EF4444'];

export const StaffProgressReports: React.FC = () => {
  const [report, setReport] = useState<AdvancedStaffReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [department, setDepartment] = useState('');
  const [graduationYear, setGraduationYear] = useState('');
  const [exporting, setExporting] = useState<string | null>(null);

  const fetchReports = useCallback(async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (department.trim()) params.append('department', department.trim());
      if (graduationYear) params.append('graduationYear', graduationYear);
      const res = await apiClient.get<AdvancedStaffReport>(`/staff/reports/advanced?${params.toString()}`);
      setReport(res.data);
      setError(null);
    } catch {
      setError('Failed to fetch advanced progress reports.');
    } finally {
      setLoading(false);
    }
  }, [department, graduationYear]);

  useEffect(() => {
    void fetchReports();
  }, [fetchReports]);

  const exportFile = async (type: 'csv' | 'pdf' | 'excel') => {
    try {
      setExporting(type);
      const params = new URLSearchParams();
      if (department.trim()) params.append('department', department.trim());
      if (graduationYear) params.append('graduationYear', graduationYear);
      const endpoint = type === 'csv' ? '/staff/reports/export-csv' : `/staff/reports/export-${type}`;
      const ext = type === 'excel' ? 'xlsx' : type;
      const res = await apiClient.get(`${endpoint}?${params.toString()}`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.download = `careerpilot-report.${ext}`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch {
      setError(`Failed to export ${type.toUpperCase()} report.`);
    } finally {
      setExporting(null);
    }
  };

  const exportStudent = async (studentId: number, type: 'pdf' | 'excel') => {
    try {
      setError(null);
      const res = await apiClient.get(`/staff/reports/students/${studentId}/export-${type}`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.download = `student-${studentId}-report.${type === 'pdf' ? 'pdf' : 'xlsx'}`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch {
      setError(`Failed to download ${type.toUpperCase()} report for this student.`);
    }
  };

  const diffData = report
    ? [
        { name: 'Easy', value: report.difficultyBreakdown.EASY ?? 0 },
        { name: 'Medium', value: report.difficultyBreakdown.MEDIUM ?? 0 },
        { name: 'Hard', value: report.difficultyBreakdown.HARD ?? 0 },
      ]
    : [];

  const platformData = report
    ? Object.entries(report.platformTotals).map(([name, value]) => ({ name, solved: value }))
    : [];

  return (
    <StaffLayout>
      <div style={{ maxWidth: '1280px', margin: '0 auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.25rem' }}>
          <div>
            <h1 style={{ fontSize: 'clamp(1.375rem, 2vw, 1.75rem)', fontWeight: 700, margin: 0, color: '#18181B' }}>
              Advanced Reports & Analytics
            </h1>
            <p style={{ margin: '0.25rem 0 0', fontSize: '0.875rem', color: '#52525B' }}>
              Batch-wise, department-wise, and individual analytics with downloadable PDF, Excel, and CSV reports.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <button onClick={() => void exportFile('pdf')} disabled={!!exporting} style={btn('#5B4FE9', '#FFFFFF')}>
              <FileText size={14} /> {exporting === 'pdf' ? 'Generating...' : 'PDF'}
            </button>
            <button onClick={() => void exportFile('excel')} disabled={!!exporting} style={btn('#059669', '#FFFFFF')}>
              <FileSpreadsheet size={14} /> {exporting === 'excel' ? 'Generating...' : 'Excel (.xlsx)'}
            </button>
            <button onClick={() => void exportFile('csv')} disabled={!!exporting} style={btn('#FFFFFF', '#1E293B')}>
              <Download size={14} /> CSV
            </button>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
          <input placeholder="Filter Department (e.g. CSE)" value={department} onChange={(e) => setDepartment(e.target.value)} style={inp} />
          <input placeholder="Filter Batch (e.g. 2026)" value={graduationYear} onChange={(e) => setGraduationYear(e.target.value)} style={inp} />
        </div>

        {error && <div role="alert" style={{ background: '#FEF2F2', color: '#B91C1C', padding: '0.7rem 1rem', borderRadius: '8px', marginBottom: '1rem' }}>{error}</div>}

        {loading || !report ? (
          <div style={{ padding: '2rem', textAlign: 'center', color: '#64748B' }}>Loading analytics...</div>
        ) : (
          <>
            {/* KPI Row */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '0.9rem', marginBottom: '1.25rem' }}>
              <Kpi label="Students" value={String(report.totalStudents)} />
              <Kpi label="Coding Solved" value={String(report.totalCodingSolved)} />
              <Kpi label="Avg Task %" value={`${report.avgTaskCompletionRate}%`} />
              <Kpi label="Overdue Tasks" value={String(report.totalOverdueTasks)} color="#DC2626" />
              <Kpi label="Avg Aptitude" value={report.avgAptitudeScore != null ? `${report.avgAptitudeScore}%` : 'N/A'} />
              <Kpi label="Avg Interview" value={report.avgInterviewScore != null ? `${report.avgInterviewScore}%` : 'N/A'} />
            </div>

            {/* Charts */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '1rem', marginBottom: '1.25rem' }}>
              <div style={card}>
                <h2 style={cardTitle}>Problems Solved by Platform</h2>
                <div style={{ height: '240px' }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={platformData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                      <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                      <YAxis tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Bar dataKey="solved" fill="#5B4FE9" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div style={card}>
                <h2 style={cardTitle}>Difficulty Breakdown</h2>
                <div style={{ height: '240px' }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={diffData} dataKey="value" nameKey="name" innerRadius={50} outerRadius={85} label>
                        {diffData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                      </Pie>
                      <Tooltip />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {report.departmentBreakdown.length > 0 && (
                <div style={card}>
                  <h2 style={cardTitle}>Department Comparison (Avg Coding Solved)</h2>
                  <div style={{ height: '240px' }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={report.departmentBreakdown}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                        <XAxis dataKey="groupKey" tick={{ fontSize: 11 }} />
                        <YAxis tick={{ fontSize: 11 }} />
                        <Tooltip />
                        <Bar dataKey="avgCodingSolved" name="Avg Coding" fill="#10B981" />
                        <Bar dataKey="avgTaskCompletionRate" name="Avg Task %" fill="#3B82F6" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              )}

              {report.batchBreakdown.length > 0 && (
                <div style={card}>
                  <h2 style={cardTitle}>Batch Comparison</h2>
                  <div style={{ height: '240px' }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={report.batchBreakdown}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                        <XAxis dataKey="groupKey" tick={{ fontSize: 11 }} />
                        <YAxis tick={{ fontSize: 11 }} />
                        <Tooltip />
                        <Bar dataKey="avgCodingSolved" name="Avg Coding" fill="#6366F1" />
                        <Bar dataKey="studentsNeedingGuidance" name="Need Guidance" fill="#EF4444" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              )}
            </div>

            {/* Top Performers & Needs Guidance */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '1rem', marginBottom: '1.25rem' }}>
              <div style={card}>
                <h3 style={{ ...cardTitle, display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <Trophy size={16} color="#F59E0B" /> Top Performers
                </h3>
                {report.topPerformers.length === 0 ? (
                  <p style={{ color: '#64748B', fontSize: '0.85rem' }}>No ranked data yet.</p>
                ) : (
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8rem' }}>
                    <tbody>
                      {report.topPerformers.map((s) => (
                        <tr key={s.studentId} style={{ borderTop: '1px solid #E2E8F0' }}>
                          <td style={td}><strong>{s.studentName}</strong></td>
                          <td style={td}>{s.totalCodingSolved} solved</td>
                          <td style={{ ...td, fontWeight: 700, color: '#047857' }}>{s.overallScore}%</td>
                          <td style={td}>
                            <button onClick={() => void exportStudent(s.studentId, 'pdf')} style={miniBtn}>PDF</button>{' '}
                            <button onClick={() => void exportStudent(s.studentId, 'excel')} style={miniBtn}>XLSX</button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>

              <div style={card}>
                <h3 style={{ ...cardTitle, display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <AlertTriangle size={16} color="#DC2626" /> Students Requiring Improvement
                </h3>
                {report.studentsNeedingGuidance.length === 0 ? (
                  <p style={{ color: '#047857', fontSize: '0.85rem' }}>No students currently flagged for guidance.</p>
                ) : (
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8rem' }}>
                    <tbody>
                      {report.studentsNeedingGuidance.map((s) => (
                        <tr key={s.studentId} style={{ borderTop: '1px solid #E2E8F0' }}>
                          <td style={td}><strong>{s.studentName}</strong></td>
                          <td style={{ ...td, color: '#B91C1C' }}>{s.overdueTasks} overdue</td>
                          <td style={td}>{s.overallScore != null ? `${s.overallScore}%` : '-'}</td>
                          <td style={td}>
                            <button onClick={() => void exportStudent(s.studentId, 'pdf')} style={miniBtn}>PDF</button>{' '}
                            <button onClick={() => void exportStudent(s.studentId, 'excel')} style={miniBtn}>XLSX</button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>

            {/* Complete Supervised Students Table */}
            <div style={card}>
              <h3 style={cardTitle}>All Supervised Students ({report.allStudents.length})</h3>
              {report.allStudents.length === 0 ? (
                <p style={{ color: '#64748B', fontSize: '0.85rem' }}>No students match the current filters.</p>
              ) : (
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8rem' }}>
                    <thead>
                      <tr style={{ background: '#F8FAFC', textAlign: 'left', color: '#475569' }}>
                        <th style={td}><strong>Student</strong></th>
                        <th style={td}><strong>Dept / Batch</strong></th>
                        <th style={td}><strong>Coding</strong></th>
                        <th style={td}><strong>Task %</strong></th>
                        <th style={td}><strong>Aptitude</strong></th>
                        <th style={td}><strong>Interview</strong></th>
                        <th style={td}><strong>Overall</strong></th>
                        <th style={td}><strong>Export</strong></th>
                      </tr>
                    </thead>
                    <tbody>
                      {report.allStudents.map((s) => (
                        <tr key={s.studentId} style={{ borderTop: '1px solid #E2E8F0' }}>
                          <td style={td}><strong>{s.studentName}</strong></td>
                          <td style={td}>{s.department || 'N/A'} / {s.graduationYear || '-'}</td>
                          <td style={td}>{s.totalCodingSolved}</td>
                          <td style={td}>{s.taskCompletionRate}%</td>
                          <td style={td}>{s.aptitudeScore != null ? `${s.aptitudeScore}%` : 'N/A'}</td>
                          <td style={td}>{s.interviewScore != null ? `${s.interviewScore}%` : 'N/A'}</td>
                          <td style={{ ...td, fontWeight: 700 }}>{s.overallScore != null ? `${s.overallScore}%` : '-'}</td>
                          <td style={td}>
                            <button onClick={() => void exportStudent(s.studentId, 'pdf')} style={miniBtn}>PDF</button>{' '}
                            <button onClick={() => void exportStudent(s.studentId, 'excel')} style={miniBtn}>XLSX</button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </StaffLayout>
  );
};

const Kpi: React.FC<{ label: string; value: string; color?: string }> = ({ label, value, color = '#0F172A' }) => (
  <div style={{ background: '#FFFFFF', border: '1px solid #E6E8F0', borderRadius: '12px', padding: '1rem' }}>
    <div style={{ fontSize: '0.75rem', color: '#64748B', fontWeight: 600 }}>{label}</div>
    <div style={{ fontSize: '1.5rem', fontWeight: 800, color, marginTop: '0.2rem' }}>{value}</div>
  </div>
);

const card: React.CSSProperties = { background: '#FFFFFF', border: '1px solid #E6E8F0', borderRadius: '14px', padding: '1.25rem' };
const cardTitle: React.CSSProperties = { margin: '0 0 0.75rem', fontSize: '0.95rem', fontWeight: 700, color: '#1E293B' };
const inp: React.CSSProperties = { padding: '0.45rem 0.75rem', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '0.8125rem', minWidth: '180px' };
const td: React.CSSProperties = { padding: '0.5rem 0.55rem', color: '#334155' };
const miniBtn: React.CSSProperties = { padding: '0.2rem 0.45rem', borderRadius: '5px', border: '1px solid #CBD5E1', background: '#FFFFFF', fontSize: '0.7rem', fontWeight: 600, cursor: 'pointer' };
const btn = (bg: string, color: string): React.CSSProperties => ({
  display: 'inline-flex',
  alignItems: 'center',
  gap: '0.35rem',
  background: bg,
  color,
  border: bg === '#FFFFFF' ? '1px solid #CBD5E1' : 'none',
  borderRadius: '8px',
  padding: '0.5rem 0.9rem',
  fontWeight: 600,
  fontSize: '0.8125rem',
  cursor: 'pointer',
});
