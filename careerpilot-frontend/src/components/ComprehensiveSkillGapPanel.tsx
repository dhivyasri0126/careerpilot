import React, { useEffect, useState } from 'react';
import { apiClient } from '../api/client';
import type { StudentComprehensiveAnalysis } from '../types/advanced';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';
import { AlertTriangle, Lightbulb } from 'lucide-react';

export const ComprehensiveSkillGapPanel: React.FC = () => {
  const [data, setData] = useState<StudentComprehensiveAnalysis | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiClient
      .get<StudentComprehensiveAnalysis>('/students/skill-gap/comprehensive')
      .then((res) => {
        setData(res.data);
        setError(null);
      })
      .catch(() => {
        setData(null);
        setError('Could not load comprehensive readiness metrics right now.');
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div style={{ background: '#FFFFFF', border: '1px solid #E6E8F0', borderRadius: '14px', padding: '1.25rem', marginBottom: '1.5rem', color: '#64748B', fontSize: '0.875rem' }}>
        Analyzing your coding, task, aptitude, technical, and interview performance...
      </div>
    );
  }

  if (error) {
    return (
      <div role="alert" style={{ background: '#FEF2F2', border: '1px solid #FECACA', borderRadius: '12px', padding: '0.9rem 1.15rem', marginBottom: '1.5rem', color: '#B91C1C', fontSize: '0.85rem' }}>
        {error}
      </div>
    );
  }

  if (!data) return null;

  const chartData = [
    { dim: 'Coding', score: data.codingScore ?? 0 },
    { dim: 'Tasks', score: data.taskCompletionRate },
    { dim: 'Aptitude', score: data.aptitudeScore ?? 0 },
    { dim: 'Technical', score: data.technicalScore ?? 0 },
    { dim: 'Coding Round', score: data.codingAssessmentScore ?? 0 },
    { dim: 'Interview', score: data.interviewScore ?? 0 },
  ];

  return (
    <div style={{ background: '#FFFFFF', border: '1px solid #E6E8F0', borderRadius: '14px', padding: '1.25rem', marginBottom: '1.5rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1rem' }}>
        <div>
          <h2 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700, color: '#0F172A' }}>
            Comprehensive Performance & Readiness Analysis
          </h2>
          <p style={{ margin: '0.2rem 0 0', fontSize: '0.8rem', color: '#64748B' }}>
            Combines coding profiles ({data.totalCodingSolved} solved), tasks ({data.completedTasks}/{data.assignedTasks}), aptitude, technical, and interview rounds.
          </p>
        </div>
        <span style={{ padding: '0.3rem 0.7rem', borderRadius: '999px', fontSize: '0.75rem', fontWeight: 700, background: data.readinessLevel === 'STRONG' ? '#ECFDF5' : data.readinessLevel === 'NEEDS_GUIDANCE' ? '#FEF2F2' : '#EEF2FF', color: data.readinessLevel === 'STRONG' ? '#047857' : data.readinessLevel === 'NEEDS_GUIDANCE' ? '#B91C1C' : '#4338CA' }}>
          {data.readinessLevel} {data.overallScore != null ? `(${data.overallScore}%)` : ''}
        </span>
      </div>

      <div style={{ height: '220px', marginBottom: '1rem' }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
            <XAxis dataKey="dim" tick={{ fontSize: 11 }} />
            <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
            <Tooltip />
            <Bar dataKey="score" fill="#5B4FE9" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {data.weakAreas.length > 0 && (
        <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap', marginBottom: '0.9rem' }}>
          {data.weakAreas.map((w) => (
            <span key={w} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', background: '#FEF2F2', color: '#B91C1C', padding: '0.2rem 0.6rem', borderRadius: '999px', fontSize: '0.72rem', fontWeight: 600 }}>
              <AlertTriangle size={11} /> {w}
            </span>
          ))}
        </div>
      )}

      {data.recommendations.length > 0 && (
        <div style={{ display: 'grid', gap: '0.55rem' }}>
          <div style={{ fontSize: '0.82rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.35rem', color: '#312E81' }}>
            <Lightbulb size={15} color="#F59E0B" /> Personalized Recommendations
          </div>
          {data.recommendations.map((r, i) => (
            <div key={i} style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '8px', padding: '0.65rem 0.85rem', fontSize: '0.8rem' }}>
              <strong>[{r.severity}] {r.area}:</strong> {r.reason} <span style={{ color: '#4338CA' }}>→ {r.recommendation}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
