import React, { useEffect, useState, useCallback } from 'react';
import { apiClient } from '../api/client';
import { StaffLayout } from '../components/StaffLayout';
import type { StudentComprehensiveAnalysis } from '../types/advanced';
import { AlertTriangle, FileDown } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';

export const StaffSkillGapComparisonPage: React.FC = () => {
  const [rows, setRows] = useState<StudentComprehensiveAnalysis[]>([]);
  const [selected, setSelected] = useState<StudentComprehensiveAnalysis | null>(null);
  const [department, setDepartment] = useState('');
  const [graduationYear, setGraduationYear] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (department.trim()) params.append('department', department.trim());
      if (graduationYear) params.append('graduationYear', graduationYear);
      const res = await apiClient.get<StudentComprehensiveAnalysis[]>(`/staff/skill-gap/comparison?${params.toString()}`);
      setRows(res.data);
      setError(null);
    } catch {
      setError('Failed to load student skill gap comparison.');
    } finally {
      setLoading(false);
    }
  }, [department, graduationYear]);

  useEffect(() => {
    void load();
  }, [load]);

  const downloadStudentReport = async (studentId: number, format: 'pdf' | 'excel') => {
    try {
      setError(null);
      const res = await apiClient.get(`/staff/reports/students/${studentId}/export-${format}`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement('a');
      a.href = url;
      a.download = `student-${studentId}-report.${format === 'pdf' ? 'pdf' : 'xlsx'}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch {
      setError(`Failed to export ${format.toUpperCase()} report for this student.`);
    }
  };

  const chartData = rows.slice(0, 12).map((r) => ({
    name: r.studentName.split(' ')[0],
    Coding: r.codingScore ?? 0,
    Tasks: r.taskCompletionRate,
    Aptitude: r.aptitudeScore ?? 0,
    Technical: r.technicalScore ?? 0,
    Interview: r.interviewScore ?? 0,
  }));

  return (
    <StaffLayout>
      <div style={{ maxWidth: '1260px', margin: '0 auto' }}>
        <div style={{ marginBottom: '1.25rem' }}>
          <h1 style={{ fontSize: 'clamp(1.375rem, 2vw, 1.75rem)', fontWeight: 700, margin: 0, color: '#18181B' }}>
            Student Skill Gap Comparison
          </h1>
          <p style={{ margin: '0.25rem 0 0', fontSize: '0.875rem', color: '#52525B' }}>
            Compare supervised students across coding, aptitude, technical knowledge, and interview rounds to spot who needs extra guidance.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
          <input placeholder="Filter Department" value={department} onChange={(e) => setDepartment(e.target.value)} style={inp} />
          <input placeholder="Filter Batch (e.g. 2026)" value={graduationYear} onChange={(e) => setGraduationYear(e.target.value)} style={inp} />
        </div>

        {error && <div role="alert" style={{ background: '#FEF2F2', color: '#B91C1C', padding: '0.7rem 1rem', borderRadius: '8px', marginBottom: '1rem' }}>{error}</div>}

        {chartData.length > 0 && (
          <div style={{ background: '#FFFFFF', border: '1px solid #E6E8F0', borderRadius: '14px', padding: '1.25rem', marginBottom: '1.25rem' }}>
            <h2 style={{ margin: '0 0 0.75rem', fontSize: '1rem', fontWeight: 700 }}>Multi-Dimension Readiness Comparison</h2>
            <div style={{ height: '280px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="Coding" fill="#5B4FE9" />
                  <Bar dataKey="Tasks" fill="#10B981" />
                  <Bar dataKey="Aptitude" fill="#F59E0B" />
                  <Bar dataKey="Technical" fill="#3B82F6" />
                  <Bar dataKey="Interview" fill="#EC4899" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        <div style={{ background: '#FFFFFF', border: '1px solid #E6E8F0', borderRadius: '14px', overflow: 'hidden' }}>
          {loading ? (
            <div style={{ padding: '2rem', textAlign: 'center', color: '#64748B' }}>Analyzing students...</div>
          ) : rows.length === 0 ? (
            <div style={{ padding: '2rem', textAlign: 'center', color: '#64748B' }}>No supervised students match your filter.</div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8125rem' }}>
                <thead>
                  <tr style={{ background: '#F8FAFC', textAlign: 'left', color: '#475569' }}>
                    <th style={th}>Student</th>
                    <th style={th}>Coding Solved</th>
                    <th style={th}>Task %</th>
                    <th style={th}>Aptitude</th>
                    <th style={th}>Technical</th>
                    <th style={th}>Interview</th>
                    <th style={th}>Overall</th>
                    <th style={th}>Status</th>
                    <th style={th}>Reports</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.studentId} style={{ borderTop: '1px solid #E2E8F0', cursor: 'pointer' }} onClick={() => setSelected(r)}>
                      <td style={td}>
                        <strong>{r.studentName}</strong>
                        <div style={{ fontSize: '0.72rem', color: '#64748B' }}>{r.department || 'N/A'} • {r.graduationYear || '-'}</div>
                      </td>
                      <td style={td}>{r.totalCodingSolved} <span style={{ fontSize: '0.7rem', color: '#64748B' }}>(LC:{r.leetcodeSolved} GFG:{r.gfgSolved} HR:{r.hackerrankSolved})</span></td>
                      <td style={td}>{r.taskCompletionRate}%</td>
                      <td style={td}>{r.aptitudeScore != null ? `${r.aptitudeScore}%` : 'N/A'}</td>
                      <td style={td}>{r.technicalScore != null ? `${r.technicalScore}%` : 'N/A'}</td>
                      <td style={td}>{r.interviewScore != null ? `${r.interviewScore}%` : 'N/A'}</td>
                      <td style={{ ...td, fontWeight: 700 }}>{r.overallScore != null ? `${r.overallScore}%` : '-'}</td>
                      <td style={td}>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', padding: '0.2rem 0.5rem', borderRadius: '999px', fontSize: '0.7rem', fontWeight: 700, background: r.needsGuidance ? '#FEF2F2' : r.readinessLevel === 'STRONG' ? '#ECFDF5' : '#EEF2FF', color: r.needsGuidance ? '#B91C1C' : r.readinessLevel === 'STRONG' ? '#047857' : '#4338CA' }}>
                          {r.needsGuidance && <AlertTriangle size={11} />}
                          {r.readinessLevel}
                        </span>
                      </td>
                      <td style={td} onClick={(e) => e.stopPropagation()}>
                        <div style={{ display: 'flex', gap: '0.35rem' }}>
                          <button onClick={() => void downloadStudentReport(r.studentId, 'pdf')} style={miniBtn}><FileDown size={12} /> PDF</button>
                          <button onClick={() => void downloadStudentReport(r.studentId, 'excel')} style={miniBtn}><FileDown size={12} /> XLSX</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {selected && (
          <div style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.55)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem', zIndex: 60 }}>
            <div style={{ background: '#FFFFFF', borderRadius: '14px', maxWidth: '680px', width: '100%', maxHeight: '85vh', overflowY: 'auto', padding: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                <h2 style={{ margin: 0, fontSize: '1.15rem' }}>{selected.studentName} — Weak Areas & Recommendations</h2>
                <button onClick={() => setSelected(null)} style={miniBtn}>Close</button>
              </div>
              {selected.weakAreas.length > 0 && (
                <div style={{ marginBottom: '0.75rem' }}>
                  <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#475569', marginBottom: '0.35rem' }}>Weak Areas</div>
                  <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                    {selected.weakAreas.map((w) => (
                      <span key={w} style={{ background: '#FEF2F2', color: '#B91C1C', padding: '0.2rem 0.55rem', borderRadius: '999px', fontSize: '0.72rem', fontWeight: 600 }}>
                        {w}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              {selected.missingSkills.length > 0 && (
                <div style={{ marginBottom: '0.75rem' }}>
                  <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#475569', marginBottom: '0.35rem' }}>Missing Skills</div>
                  <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                    {selected.missingSkills.map((sk) => (
                      <span key={sk} style={{ background: '#FFFBEB', color: '#B45309', padding: '0.2rem 0.55rem', borderRadius: '999px', fontSize: '0.72rem', fontWeight: 600 }}>
                        {sk}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              {selected.recommendations.length === 0 ? (
                <p style={{ color: '#047857', fontSize: '0.875rem' }}>No significant skill gaps detected from currently recorded data.</p>
              ) : (
                <div style={{ display: 'grid', gap: '0.65rem' }}>
                  {selected.recommendations.map((rec, i) => (
                    <div key={i} style={{ border: '1px solid #E2E8F0', borderRadius: '8px', padding: '0.75rem', fontSize: '0.8125rem' }}>
                      <div style={{ fontWeight: 700, color: rec.severity === 'HIGH' ? '#B91C1C' : '#B45309' }}>[{rec.severity}] {rec.area}</div>
                      <div style={{ color: '#475569', marginTop: '0.2rem' }}>{rec.reason}</div>
                      <div style={{ color: '#0F172A', marginTop: '0.2rem' }}><strong>Action:</strong> {rec.recommendation}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </StaffLayout>
  );
};

const inp: React.CSSProperties = { padding: '0.45rem 0.7rem', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '0.8125rem', minWidth: '180px' };
const th: React.CSSProperties = { padding: '0.65rem 0.7rem', fontWeight: 600 };
const td: React.CSSProperties = { padding: '0.65rem 0.7rem', color: '#334155' };
const miniBtn: React.CSSProperties = { display: 'inline-flex', alignItems: 'center', gap: '0.2rem', padding: '0.25rem 0.5rem', borderRadius: '6px', border: '1px solid #CBD5E1', background: '#FFFFFF', fontSize: '0.7rem', fontWeight: 600, cursor: 'pointer' };
