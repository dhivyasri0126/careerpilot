import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiClient } from '../api/client';
import type { AttemptDetail, StudentAssessmentListItem } from '../types/advanced';
import { Clock, ShieldCheck, Video, Play, Award, CheckCircle2 } from 'lucide-react';

export const StudentAssessmentsPage: React.FC = () => {
  const navigate = useNavigate();
  const [items, setItems] = useState<StudentAssessmentListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedResult, setSelectedResult] = useState<AttemptDetail | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const res = await apiClient.get<StudentAssessmentListItem[]>('/students/assessments');
        setItems(res.data);
      } catch {
        setError('Failed to load assigned assessments and mock interviews.');
      } finally {
        setLoading(false);
      }
    };
    void load();
  }, []);

  const viewResult = async (assessmentId: number) => {
    try {
      const res = await apiClient.get<AttemptDetail>(`/students/assessments/${assessmentId}/result`);
      setSelectedResult(res.data);
    } catch {
      setError('Could not load result details yet.');
    }
  };

  return (
    <div style={{ maxWidth: '1150px', margin: '0 auto' }}>
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: 'clamp(1.375rem, 2vw, 1.75rem)', fontWeight: 700, color: '#18181B', margin: 0 }}>
          Mock Interviews & Assessments
        </h1>
        <p style={{ margin: '0.25rem 0 0', color: '#52525B', fontSize: '0.875rem' }}>
          Complete scheduled Technical, Aptitude, Coding, and HR rounds. Proctoring and screen sharing always require your explicit consent.
        </p>
      </div>

      {error && (
        <div role="alert" style={{ padding: '0.75rem 1rem', background: '#FEF2F2', color: '#B91C1C', borderRadius: '8px', marginBottom: '1rem', fontSize: '0.875rem' }}>
          {error}
        </div>
      )}

      {loading ? (
        <div style={{ padding: '2rem', textAlign: 'center', color: '#64748B' }}>Loading assessments...</div>
      ) : items.length === 0 ? (
        <div style={{ background: '#FFFFFF', border: '1px solid #E6E8F0', borderRadius: '14px', padding: '2.5rem', textAlign: 'center', color: '#64748B' }}>
          No assessments or mock interviews have been assigned to you yet.
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '1rem' }}>
          {items.map((item) => {
            const done = ['SUBMITTED', 'AUTO_SUBMITTED', 'EVALUATED'].includes(item.attemptStatus);
            return (
              <div
                key={item.assessmentId}
                style={{
                  background: '#FFFFFF',
                  border: '1px solid #E6E8F0',
                  borderRadius: '14px',
                  padding: '1.25rem',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.75rem',
                  boxShadow: '0 2px 8px rgba(15, 23, 42, 0.04)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem' }}>
                  <div>
                    <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', marginBottom: '0.35rem' }}>
                      <span style={badgeStyle('#EEF2FF', '#4338CA')}>{item.assessmentType.replace('_', ' ')}</span>
                      <span style={badgeStyle('#F1F5F9', '#334155')}>{item.roundType}</span>
                    </div>
                    <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 700, color: '#0F172A' }}>{item.title}</h3>
                  </div>
                  <span style={badgeStyle(done ? '#ECFDF5' : '#FFFBEB', done ? '#047857' : '#B45309')}>
                    {item.attemptStatus.replace('_', ' ')}
                  </span>
                </div>

                {item.description && (
                  <p style={{ margin: 0, fontSize: '0.8125rem', color: '#475569' }}>{item.description}</p>
                )}

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', fontSize: '0.75rem', color: '#475569' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                    <Clock size={13} /> {item.durationMinutes} min
                  </span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                    <Award size={13} /> {item.totalMarks} marks
                  </span>
                  {item.proctoringEnabled && (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', color: '#4F46E5' }}>
                      <ShieldCheck size={13} /> Proctored (Consent)
                    </span>
                  )}
                  {item.screenShareRequired && (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', color: '#7C3AED' }}>
                      <Video size={13} /> Screen Share
                    </span>
                  )}
                </div>

                {item.resultsPublished && item.totalScore !== undefined && (
                  <div style={{ background: '#ECFDF5', borderRadius: '8px', padding: '0.6rem 0.75rem', fontSize: '0.8125rem', color: '#065F46' }}>
                    <strong>Score:</strong> {item.totalScore} / {item.totalMarks}
                    {item.overallFeedback && <div style={{ marginTop: '0.2rem' }}>{item.overallFeedback}</div>}
                  </div>
                )}

                <div style={{ marginTop: 'auto', display: 'flex', gap: '0.5rem' }}>
                  {!done ? (
                    <button
                      onClick={() => navigate(`/assessments/${item.assessmentId}/take`)}
                      style={{
                        flex: 1,
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '0.4rem',
                        background: '#5B4FE9',
                        color: '#FFFFFF',
                        border: 'none',
                        borderRadius: '8px',
                        padding: '0.55rem 0.9rem',
                        fontWeight: 600,
                        fontSize: '0.8125rem',
                        cursor: 'pointer',
                      }}
                    >
                      <Play size={14} /> {item.attemptStatus === 'IN_PROGRESS' ? 'Resume' : 'Start with Consent'}
                    </button>
                  ) : (
                    <button
                      onClick={() => void viewResult(item.assessmentId)}
                      style={{
                        flex: 1,
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '0.4rem',
                        background: '#F1F5F9',
                        color: '#1E293B',
                        border: '1px solid #CBD5E1',
                        borderRadius: '8px',
                        padding: '0.55rem 0.9rem',
                        fontWeight: 600,
                        fontSize: '0.8125rem',
                        cursor: 'pointer',
                      }}
                    >
                      <CheckCircle2 size={14} /> {item.resultsPublished ? 'View Results & Feedback' : 'Submitted (Pending Review)'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {selectedResult && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.55)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1rem',
            zIndex: 60,
          }}
        >
          <div style={{ background: '#FFFFFF', borderRadius: '14px', maxWidth: '720px', width: '100%', maxHeight: '85vh', overflowY: 'auto', padding: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h2 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 700 }}>{selectedResult.assessmentTitle} — Results</h2>
              <button onClick={() => setSelectedResult(null)} style={{ border: '1px solid #CBD5E1', background: '#FFFFFF', borderRadius: '6px', padding: '0.3rem 0.65rem', cursor: 'pointer' }}>Close</button>
            </div>
            <p style={{ fontSize: '0.875rem', color: '#334155', margin: '0 0 0.75rem' }}>
              <strong>Status:</strong> {selectedResult.status} | <strong>Tab Switches:</strong> {selectedResult.tabSwitchCount}
              {selectedResult.resultsPublished && (
                <> | <strong>Total Score:</strong> {selectedResult.totalScore ?? 0} / {selectedResult.totalMarks}</>
              )}
            </p>
            {selectedResult.resultsPublished && selectedResult.overallFeedback && (
              <div style={{ background: '#EEF2FF', padding: '0.75rem', borderRadius: '8px', marginBottom: '1rem', fontSize: '0.875rem' }}>
                <strong>Staff Feedback:</strong> {selectedResult.overallFeedback}
              </div>
            )}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {selectedResult.answers.map((a) => (
                <div key={a.id} style={{ border: '1px solid #E2E8F0', borderRadius: '8px', padding: '0.75rem', fontSize: '0.8125rem' }}>
                  <div style={{ fontWeight: 600, color: '#0F172A', marginBottom: '0.3rem' }}>{a.questionText}</div>
                  <div style={{ color: '#475569' }}>Your Answer: {a.selectedOption || a.answerText || a.codeSubmission || '(blank)'}</div>
                  {selectedResult.resultsPublished && (
                    <div style={{ marginTop: '0.3rem', color: '#047857' }}>
                      Score: {a.score ?? 0} / {a.maxMarks}
                      {a.staffFeedback && <span style={{ color: '#334155' }}> — {a.staffFeedback}</span>}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

function badgeStyle(bg: string, color: string): React.CSSProperties {
  return {
    display: 'inline-block',
    padding: '0.2rem 0.55rem',
    borderRadius: '999px',
    fontSize: '0.7rem',
    fontWeight: 700,
    background: bg,
    color,
  };
}
