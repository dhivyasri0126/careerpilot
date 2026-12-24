import React, { useEffect, useState, useCallback } from 'react';
import axios from 'axios';
import { apiClient } from '../api/client';
import { ResumeUpload } from '../components/ResumeUpload';
import {
  FileText,
  Upload,
  Download,
  Sparkles,
  AlertTriangle,
  CheckCircle2,
  Lightbulb,
  History,
  X,
  Info,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';

interface LatestResume {
  id: number;
  originalFilename?: string;
  fileName?: string;
  fileSizeBytes?: number;
  fileSize?: number;
  extractedTextStatus?: string;
  analysisStatus?: string;
  createdAt?: string;
}

interface ResumeAnalysisResult {
  id: number;
  resumeId: number;
  originalFilename: string;
  versionNumber: number;
  overallScore: number;
  atsScore: number;
  wordCount: number;
  analysisProvider: string;
  summary: string;
  disclaimer: string;
  skillsDetected: string[];
  missingCriticalSkills: string[];
  sectionScores: Record<string, number>;
  educationFeedback: string;
  experienceFeedback: string;
  projectsFeedback: string;
  certificationsFeedback: string;
  formattingFeedback: string;
  atsFeedback: string;
  grammarSuggestions: string[];
  jobDescription?: string;
  jdMatchScore?: number;
  jdMatchedKeywords: string[];
  jdMissingKeywords: string[];
  recommendations: string[];
  analyzedAt: string;
}

interface ResumeHistoryItem {
  resumeId: number;
  originalFilename: string;
  versionNumber: number;
  fileSizeBytes: number;
  extractedTextStatus: string;
  analysisStatus: string;
  overallScore?: number;
  atsScore?: number;
  jdMatchScore?: number;
  uploadedAt: string;
  analyzedAt?: string;
}

function getErrMsg(err: unknown, fallback: string) {
  if (axios.isAxiosError<{ message?: string; detail?: string }>(err)) {
    return err.response?.data?.message || err.response?.data?.detail || fallback;
  }
  return fallback;
}

export const ResumeAnalysisPage: React.FC = () => {
  const [resume, setResume] = useState<LatestResume | null>(null);
  const [analysis, setAnalysis] = useState<ResumeAnalysisResult | null>(null);
  const [history, setHistory] = useState<ResumeHistoryItem[]>([]);
  const [jobDescription, setJobDescription] = useState('');
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const [latestRes, histRes] = await Promise.allSettled([
        apiClient.get<LatestResume>('/resumes/latest'),
        apiClient.get<ResumeHistoryItem[]>('/resumes/history'),
      ]);
      const latest = latestRes.status === 'fulfilled' ? latestRes.value.data : null;
      setResume(latest);
      setHistory(histRes.status === 'fulfilled' ? histRes.value.data : []);
      if (latest?.id) {
        try {
          const aRes = await apiClient.get<ResumeAnalysisResult>(`/resumes/${latest.id}/analysis`);
          setAnalysis(aRes.data);
          if (aRes.data.jobDescription) setJobDescription(aRes.data.jobDescription);
        } catch {
          setAnalysis(null);
        }
      } else {
        setAnalysis(null);
      }
      setError(null);
    } catch {
      setError('Failed to load resume workspace.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const runAnalysis = async (targetResumeId?: number) => {
    const id = targetResumeId ?? resume?.id;
    if (!id) return;
    try {
      setAnalyzing(true);
      setError(null);
      setSuccess(null);
      const res = await apiClient.post<ResumeAnalysisResult>(`/resumes/${id}/analyze`, {
        jobDescription: jobDescription.trim() || undefined,
      });
      setAnalysis(res.data);
      setSuccess(`Evaluation complete for ${res.data.originalFilename} (v${res.data.versionNumber}).`);
      const histRes = await apiClient.get<ResumeHistoryItem[]>('/resumes/history');
      setHistory(histRes.data);
    } catch (err) {
      setError(getErrMsg(err, 'Could not analyze this resume. Ensure it is a text-based PDF.'));
    } finally {
      setAnalyzing(false);
    }
  };

  const viewHistoryAnalysis = async (resumeId: number) => {
    try {
      setError(null);
      const res = await apiClient.get<ResumeAnalysisResult>(`/resumes/${resumeId}/analysis`);
      setAnalysis(res.data);
    } catch {
      void runAnalysis(resumeId);
    }
  };

  const handleDownload = async () => {
    if (!resume?.id) return;
    try {
      setDownloading(true);
      const res = await apiClient.get(`/resumes/${resume.id}/download`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement('a');
      a.href = url;
      a.download = resume.originalFilename || resume.fileName || 'resume.pdf';
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch {
      setError('Could not download resume file.');
    } finally {
      setDownloading(false);
    }
  };

  const chartData = analysis
    ? Object.entries(analysis.sectionScores).map(([key, value]) => ({
        section: key.replace(/([A-Z])/g, ' $1').replace(/^./, (c) => c.toUpperCase()),
        score: Number(value),
      }))
    : [];

  return (
    <div style={{ maxWidth: '1220px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.25rem' }}>
        <div>
          <h1 style={{ fontSize: 'clamp(1.375rem, 2vw, 1.75rem)', fontWeight: 700, margin: 0, color: '#18181B' }}>
            Advanced Resume Evaluation
          </h1>
          <p style={{ margin: '0.25rem 0 0', fontSize: '0.875rem', color: '#52525B' }}>
            Structured scoring, ATS structure estimate, job-description matching, grammar feedback, and version comparison.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          {resume && (
            <button onClick={() => void handleDownload()} disabled={downloading} style={btn('#FFFFFF', '#1E293B')}>
              <Download size={14} /> {downloading ? 'Downloading...' : 'Download PDF'}
            </button>
          )}
          <button onClick={() => setShowUploadModal(true)} style={btn('#1E1B4B', '#FFFFFF')}>
            <Upload size={14} /> Upload Resume
          </button>
        </div>
      </div>

      {error && <div role="alert" style={banner('#FEF2F2', '#B91C1C', '#FECACA')}>{error}</div>}
      {success && <div role="status" style={banner('#ECFDF5', '#047857', '#A7F3D0')}>{success}</div>}

      {loading ? (
        <div style={{ padding: '2.5rem', textAlign: 'center', color: '#64748B' }}>Loading resume workspace...</div>
      ) : !resume ? (
        <div style={{ background: '#FFFFFF', border: '1px solid #E6E8F0', borderRadius: '14px', padding: '3rem 1.5rem', textAlign: 'center' }}>
          <FileText size={40} color="#94A3B8" style={{ margin: '0 auto 0.75rem' }} />
          <h2 style={{ margin: '0 0 0.4rem', fontSize: '1.1rem', color: '#1E293B' }}>No resume uploaded yet</h2>
          <p style={{ margin: '0 0 1rem', fontSize: '0.875rem', color: '#64748B' }}>
            Upload a text-based PDF resume to receive detailed scoring, skill-gap checks, ATS structure estimates, and recommendations.
          </p>
          <button onClick={() => setShowUploadModal(true)} style={btn('#5B4FE9', '#FFFFFF')}>
            <Upload size={14} /> Upload Your First Resume
          </button>
        </div>
      ) : (
        <>
          {/* Analyze Controls + Job Description Matcher */}
          <div style={card}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '0.75rem' }}>
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.95rem', color: '#0F172A' }}>
                  Latest: {resume.originalFilename || resume.fileName}
                </div>
                <div style={{ fontSize: '0.75rem', color: '#64748B' }}>
                  Status: {resume.analysisStatus || 'NOT_ANALYZED'} · Text Extraction: {resume.extractedTextStatus || 'COMPLETED'}
                </div>
              </div>
              <button onClick={() => void runAnalysis()} disabled={analyzing} style={btn('#5B4FE9', '#FFFFFF')}>
                <Sparkles size={14} /> {analyzing ? 'Evaluating...' : analysis ? 'Re-Run Evaluation' : 'Run Evaluation'}
              </button>
            </div>
            <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: '#334155', marginBottom: '0.35rem' }}>
              Optional: Paste a Job Description to compute keyword match
            </label>
            <textarea
              rows={3}
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              placeholder="Paste target role requirements here (e.g., Java, Spring Boot, PostgreSQL, Docker, REST API, AWS)..."
              style={{ width: '100%', padding: '0.55rem 0.75rem', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '0.8125rem' }}
            />
          </div>

          {analysis && (
            <>
              {/* Disclaimer */}
              <div style={{ ...banner('#EEF2FF', '#312E81', '#C7D2FE'), display: 'flex', alignItems: 'flex-start', gap: '0.5rem' }}>
                <Info size={16} style={{ flexShrink: 0, marginTop: '0.1rem' }} />
                <span>{analysis.disclaimer}</span>
              </div>

              {/* KPI Row */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.9rem', marginBottom: '1.25rem' }}>
                <ScoreCard label="Overall Resume Score" value={`${analysis.overallScore}/100`} color="#5B4FE9" />
                <ScoreCard label="Est. ATS Structure" value={`${analysis.atsScore}/100`} color="#059669" />
                <ScoreCard
                  label="JD Keyword Match"
                  value={analysis.jdMatchScore != null ? `${analysis.jdMatchScore}%` : 'No JD'}
                  color="#D97706"
                />
                <ScoreCard label="Skills Identified" value={String(analysis.skillsDetected.length)} color="#0F172A" />
                <ScoreCard label="Word Count" value={String(analysis.wordCount)} color="#475569" />
              </div>

              {/* Section Chart & Skills */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '1rem', marginBottom: '1.25rem' }}>
                <div style={card}>
                  <h2 style={cardTitle}>Section-by-Section Scores</h2>
                  <div style={{ height: '240px' }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                        <XAxis dataKey="section" tick={{ fontSize: 11 }} />
                        <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                        <Tooltip />
                        <Bar dataKey="score" fill="#5B4FE9" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div style={card}>
                  <h2 style={cardTitle}>Skills Assessment</h2>
                  <div style={{ marginBottom: '0.85rem' }}>
                    <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#047857', marginBottom: '0.35rem' }}>
                      Detected Technical Skills ({analysis.skillsDetected.length})
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
                      {analysis.skillsDetected.length === 0 ? (
                        <span style={{ fontSize: '0.8rem', color: '#64748B' }}>None detected.</span>
                      ) : (
                        analysis.skillsDetected.map((s) => <span key={s} style={chip('#ECFDF5', '#047857')}>{s}</span>)
                      )}
                    </div>
                  </div>
                  <div>
                    <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#B45309', marginBottom: '0.35rem' }}>
                      Missing / Recommended Skills ({analysis.missingCriticalSkills.length})
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
                      {analysis.missingCriticalSkills.length === 0 ? (
                        <span style={{ fontSize: '0.8rem', color: '#047857' }}>All baseline skills covered!</span>
                      ) : (
                        analysis.missingCriticalSkills.map((s) => <span key={s} style={chip('#FFFBEB', '#B45309')}>{s}</span>)
                      )}
                    </div>
                  </div>
                  {analysis.jdMatchScore != null && (
                    <div style={{ marginTop: '0.9rem', paddingTop: '0.75rem', borderTop: '1px solid #E2E8F0' }}>
                      <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#334155', marginBottom: '0.3rem' }}>
                        JD Keywords Missing ({analysis.jdMissingKeywords.length})
                      </div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
                        {analysis.jdMissingKeywords.map((k) => <span key={k} style={chip('#FEF2F2', '#B91C1C')}>{k}</span>)}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Detailed Qualitative Feedback */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1rem', marginBottom: '1.25rem' }}>
                <FeedbackCard title="Education" body={analysis.educationFeedback} />
                <FeedbackCard title="Experience & Internships" body={analysis.experienceFeedback} />
                <FeedbackCard title="Projects & Relevance" body={analysis.projectsFeedback} />
                <FeedbackCard title="Certifications" body={analysis.certificationsFeedback} />
                <FeedbackCard title="Formatting & Readability" body={analysis.formattingFeedback} />
                <FeedbackCard title="ATS Structure Feedback" body={analysis.atsFeedback} />
              </div>

              {/* Grammar & Recommendations */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '1rem', marginBottom: '1.25rem' }}>
                <div style={card}>
                  <h2 style={{ ...cardTitle, display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <AlertTriangle size={16} color="#D97706" /> Grammar & Content Suggestions
                  </h2>
                  <ul style={{ margin: 0, paddingLeft: '1.15rem', fontSize: '0.84rem', color: '#334155', display: 'grid', gap: '0.45rem' }}>
                    {analysis.grammarSuggestions.map((g, i) => <li key={i}>{g}</li>)}
                  </ul>
                </div>

                <div style={card}>
                  <h2 style={{ ...cardTitle, display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <Lightbulb size={16} color="#5B4FE9" /> Placement Prep Recommendations
                  </h2>
                  <ul style={{ margin: 0, paddingLeft: '1.15rem', fontSize: '0.84rem', color: '#334155', display: 'grid', gap: '0.45rem' }}>
                    {analysis.recommendations.map((r, i) => <li key={i}>{r}</li>)}
                  </ul>
                </div>
              </div>
            </>
          )}

          {/* Version History */}
          {history.length > 0 && (
            <div style={card}>
              <h2 style={{ ...cardTitle, display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <History size={16} color="#334155" /> Resume Version History ({history.length})
              </h2>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8125rem' }}>
                  <thead>
                    <tr style={{ background: '#F8FAFC', textAlign: 'left', color: '#475569' }}>
                      <th style={th}>Version</th>
                      <th style={th}>File</th>
                      <th style={th}>Uploaded</th>
                      <th style={th}>Overall</th>
                      <th style={th}>Est. ATS</th>
                      <th style={th}>JD Match</th>
                      <th style={th}>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {history.map((h) => (
                      <tr key={h.resumeId} style={{ borderTop: '1px solid #E2E8F0' }}>
                        <td style={td}><strong>v{h.versionNumber}</strong></td>
                        <td style={td}>{h.originalFilename}</td>
                        <td style={td}>{new Date(h.uploadedAt).toLocaleDateString()}</td>
                        <td style={{ ...td, fontWeight: 700 }}>{h.overallScore != null ? `${h.overallScore}/100` : '—'}</td>
                        <td style={td}>{h.atsScore != null ? `${h.atsScore}/100` : '—'}</td>
                        <td style={td}>{h.jdMatchScore != null ? `${h.jdMatchScore}%` : '—'}</td>
                        <td style={td}>
                          <button
                            onClick={() => void viewHistoryAnalysis(h.resumeId)}
                            style={{ padding: '0.25rem 0.6rem', borderRadius: '6px', border: '1px solid #CBD5E1', background: '#FFFFFF', fontSize: '0.75rem', fontWeight: 600, cursor: 'pointer' }}
                          >
                            {h.analysisStatus === 'COMPLETED' ? 'View' : 'Evaluate'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}

      {/* Upload Modal */}
      {showUploadModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.55)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem', zIndex: 60 }}>
          <div style={{ background: '#FFFFFF', borderRadius: '14px', maxWidth: '520px', width: '100%', padding: '1.35rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.9rem' }}>
              <h2 style={{ margin: 0, fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <CheckCircle2 size={18} color="#5B4FE9" /> Upload Resume PDF
              </h2>
              <button onClick={() => setShowUploadModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                <X size={18} />
              </button>
            </div>
            <ResumeUpload
              onUploadSuccess={() => {
                setShowUploadModal(false);
                void loadData();
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
};

const ScoreCard: React.FC<{ label: string; value: string; color: string }> = ({ label, value, color }) => (
  <div style={{ background: '#FFFFFF', border: '1px solid #E6E8F0', borderRadius: '12px', padding: '1rem' }}>
    <div style={{ fontSize: '0.72rem', fontWeight: 600, color: '#64748B' }}>{label}</div>
    <div style={{ fontSize: '1.45rem', fontWeight: 800, color, marginTop: '0.2rem' }}>{value}</div>
  </div>
);

const FeedbackCard: React.FC<{ title: string; body: string }> = ({ title, body }) => (
  <div style={{ background: '#FFFFFF', border: '1px solid #E6E8F0', borderRadius: '12px', padding: '1rem' }}>
    <h3 style={{ margin: '0 0 0.4rem', fontSize: '0.9rem', fontWeight: 700, color: '#1E1B4B' }}>{title}</h3>
    <p style={{ margin: 0, fontSize: '0.82rem', color: '#475569', lineHeight: 1.55 }}>{body}</p>
  </div>
);

const card: React.CSSProperties = { background: '#FFFFFF', border: '1px solid #E6E8F0', borderRadius: '14px', padding: '1.25rem', marginBottom: '1.15rem' };
const cardTitle: React.CSSProperties = { margin: '0 0 0.75rem', fontSize: '0.95rem', fontWeight: 700, color: '#1E293B' };
const banner = (bg: string, color: string, border: string): React.CSSProperties => ({ background: bg, color, border: `1px solid ${border}`, padding: '0.7rem 0.95rem', borderRadius: '10px', marginBottom: '1rem', fontSize: '0.82rem' });
const chip = (bg: string, color: string): React.CSSProperties => ({ padding: '0.2rem 0.55rem', borderRadius: '999px', fontSize: '0.72rem', fontWeight: 600, background: bg, color });
const th: React.CSSProperties = { padding: '0.6rem 0.7rem', fontWeight: 600 };
const td: React.CSSProperties = { padding: '0.6rem 0.7rem', color: '#334155' };
const btn = (bg: string, color: string): React.CSSProperties => ({
  display: 'inline-flex',
  alignItems: 'center',
  gap: '0.4rem',
  background: bg,
  color,
  border: bg === '#FFFFFF' ? '1px solid #CBD5E1' : 'none',
  borderRadius: '8px',
  padding: '0.5rem 0.95rem',
  fontWeight: 600,
  fontSize: '0.8125rem',
  cursor: 'pointer',
});
