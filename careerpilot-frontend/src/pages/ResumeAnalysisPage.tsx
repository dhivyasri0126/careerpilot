<<<<<<< HEAD
import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
=======
import React, { useEffect, useState, useCallback } from 'react';
import axios from 'axios';
>>>>>>> divya/main
import { apiClient } from '../api/client';
import { ResumeUpload } from '../components/ResumeUpload';
import {
  FileText,
  Upload,
  Download,
<<<<<<< HEAD
  CheckCircle2,
  AlertTriangle,
  Lightbulb,
  FolderGit2,
  User,
  Mail,
  GraduationCap,
  MapPin,
  ChevronRight,
  X,
  Loader2,
} from 'lucide-react';

interface LatestResume {
  id: number;
  fileName: string;
  fileSize: number;
  extractedTextSnippet?: string;
=======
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
>>>>>>> divya/main
  analysisStatus?: string;
  createdAt?: string;
}

<<<<<<< HEAD
interface StudentProfile {
  id: number;
  name: string;
  email: string;
  college?: string;
  department?: string;
  targetCompanyName?: string | null;
}

export const ResumeAnalysisPage: React.FC = () => {
  const { user } = useAuth();
  const [resume, setResume] = useState<LatestResume | null>(null);
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'extracted' | 'skills' | 'suggestions' | 'roles'>('extracted');
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [downloading, setDownloading] = useState(false);

  const fetchResumeData = async () => {
    setLoading(true);
    try {
      const [resRes, profRes] = await Promise.allSettled([
        apiClient.get('/resumes/latest'),
        apiClient.get('/students/me'),
      ]);

      if (resRes.status === 'fulfilled') {
        setResume(resRes.value.data);
      }
      if (profRes.status === 'fulfilled') {
        setProfile(profRes.value.data);
      }
    } catch (err) {
      console.error('Failed to load resume analysis', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let ignore = false;
    const load = async () => {
      try {
        const [resRes, profRes] = await Promise.allSettled([
          apiClient.get('/resumes/latest'),
          apiClient.get('/students/me'),
        ]);

        if (!ignore) {
          if (resRes.status === 'fulfilled') {
            setResume(resRes.value.data);
          }
          if (profRes.status === 'fulfilled') {
            setProfile(profRes.value.data);
          }
        }
      } catch (err) {
        console.error('Failed to load resume analysis', err);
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
=======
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
>>>>>>> divya/main

  const handleDownload = async () => {
    if (!resume?.id) return;
    try {
      setDownloading(true);
<<<<<<< HEAD
      const response = await apiClient.get(`/resumes/${resume.id}/download`, {
        responseType: 'blob',
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', resume.fileName || 'resume.pdf');
      document.body.appendChild(link);
      link.click();
      link.parentNode?.removeChild(link);
    } catch (e) {
      console.error('Download failed', e);
      alert('Could not download resume file.');
=======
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
>>>>>>> divya/main
    } finally {
      setDownloading(false);
    }
  };

<<<<<<< HEAD
  // Structured data matching the mockup source of truth
  const extractedInfo = {
    personal: {
      name: profile?.name || user?.name || 'Dhivyasri M',
      email: profile?.email || user?.email || 'dhivya@gmail.com',
      education: profile?.department ? `${profile.department} (2027)` : 'B.E. CSE (2027)',
      location: 'Coimbatore',
    },
    skills: [
      'Java',
      'Spring Boot',
      'React',
      'SQL',
      'MongoDB',
      'Git',
      'HTML',
      'CSS',
      'DSA',
      'Problem Solving',
    ],
    projects: [
      {
        title: 'HydroShield',
        subtitle: 'IoT + AI environmental monitoring',
        tags: ['IoT', 'Python', 'Sensors'],
        desc: 'Real-time environmental monitoring platform deployed with distributed telemetry ingestion.',
      },
      {
        title: 'Smart Parking System',
        subtitle: 'YOLOv8 + Web Application',
        tags: ['YOLOv8', 'Python', 'FastAPI', 'React'],
        desc: 'Computer vision based space occupancy detection with real-time dashboard analytics.',
      },
      {
        title: 'YumSpot',
        subtitle: 'Restaurant Booking Platform',
        tags: ['Spring Boot', 'React', 'PostgreSQL'],
        desc: 'Full-stack table reservation system with automated SMS confirmations and waitlist queueing.',
      },
    ],
  };

  const suggestionsList = [
    {
      id: 1,
      text: 'Add measurable achievements in projects',
      detail: 'Quantify outcomes (e.g. "reduced latency by 35%", "handled 1,000+ daily events") instead of listing only duties.',
      category: 'Impact',
    },
    {
      id: 2,
      text: 'Include relevant keywords for target roles',
      detail: 'Target backend engineering requisitions like REST API design, microservices, and database indexing.',
      category: 'Keywords',
    },
    {
      id: 3,
      text: 'Mention more technical skills (Docker, AWS)',
      detail: 'Industry job profiles frequently require containerization and foundational cloud deployment knowledge.',
      category: 'Skills',
    },
    {
      id: 4,
      text: 'Improve project descriptions with impact',
      detail: 'Format project bullets using the STAR (Situation, Task, Action, Result) methodology.',
      category: 'Structure',
    },
  ];

  const matchedRoles = [
    {
      role: 'Backend Developer Intern',
      company: 'Zoho',
      matchScore: 88,
      location: 'Chennai, India | Internship',
      tags: ['Java', 'Spring Boot', 'SQL', 'Microservices'],
    },
    {
      role: 'Software Engineer Intern',
      company: 'Google',
      matchScore: 85,
      location: 'Bangalore, India | Internship',
      tags: ['Java', 'Data Structures', 'System Design'],
    },
    {
      role: 'SDE Intern',
      company: 'Amazon',
      matchScore: 82,
      location: 'Bangalore, India | Internship',
      tags: ['Java', 'DSA', 'Distributed Systems'],
    },
  ];

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh', gap: '0.75rem', color: 'var(--color-neutral-600, #52525B)' }}>
        <Loader2 size={24} style={{ animation: 'spin 1s linear infinite' }} />
        <span>Loading resume analysis...</span>
      </div>
    );
  }

  return (
    <div className="cp-container" style={{ margin: '1.5rem auto 3.5rem auto' }}>
      {/* Top Breadcrumb & Page Header */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem',
          marginBottom: '1.5rem',
        }}
      >
        <div>
          <span style={{ fontSize: '0.8125rem', color: 'var(--color-neutral-500, #71717A)', fontWeight: 500 }}>
            Placement Preparation • Step 02
          </span>
          <h1
            style={{
              fontSize: 'clamp(1.5rem, 3.5vw, 1.875rem)',
              fontWeight: 700,
              color: 'var(--color-neutral-900, #18181B)',
              letterSpacing: '-0.02em',
              margin: '0.25rem 0 0 0',
            }}
          >
            Resume Analysis
          </h1>
        </div>

        {/* Top Header Actions */}
        <div className="cp-btn-group-mobile-stack" style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          <button
            onClick={() => setShowUploadModal(true)}
            className="cp-btn-mobile-full"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.4rem',
              padding: '0.45rem 0.9rem',
              minHeight: '38px',
              backgroundColor: 'var(--surface-main, #FFFFFF)',
              color: 'var(--color-neutral-700, #3F3F46)',
              border: '1px solid var(--surface-divider, #E5E7EB)',
              borderRadius: 'var(--radius-md, 6px)',
              fontWeight: 500,
              fontSize: '0.8125rem',
              cursor: 'pointer',
              boxShadow: 'var(--shadow-sm, 0 1px 2px rgba(0,0,0,0.05))',
            }}
          >
            <Upload size={15} />
            Re-upload
          </button>

          <button
            onClick={handleDownload}
            disabled={!resume || downloading}
            className="cp-btn-mobile-full"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.4rem',
              padding: '0.45rem 1rem',
              minHeight: '38px',
              backgroundColor: resume ? 'var(--color-primary-500, #2563EB)' : 'var(--color-neutral-300, #D4D4D8)',
              color: '#FFFFFF',
              border: 'none',
              borderRadius: 'var(--radius-md, 6px)',
              fontWeight: 600,
              fontSize: '0.8125rem',
              cursor: resume && !downloading ? 'pointer' : 'not-allowed',
              boxShadow: '0 1px 3px rgba(37, 99, 235, 0.2)',
            }}
          >
            <Download size={15} />
            {downloading ? 'Downloading...' : 'Download Report'}
=======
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
>>>>>>> divya/main
          </button>
        </div>
      </div>

<<<<<<< HEAD
      {/* Re-upload Modal */}
      {showUploadModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="upload-modal-title"
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 100,
            padding: '1rem',
          }}
          onClick={() => setShowUploadModal(false)}
        >
          <div
            className="cp-modal-dialog"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setShowUploadModal(false)}
              aria-label="Close modal"
              style={{
                position: 'absolute',
                top: '1rem',
                right: '1rem',
                background: 'transparent',
                border: 'none',
                cursor: 'pointer',
                color: 'var(--color-neutral-400, #A1A1AA)',
                minWidth: '44px',
                minHeight: '44px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <X size={20} />
            </button>
            <h2 id="upload-modal-title" style={{ fontSize: '1.25rem', fontWeight: 600, margin: '0 0 1rem 0' }}>
              Upload New PDF Resume
            </h2>
            <ResumeUpload
              onUploadSuccess={() => {
                setShowUploadModal(false);
                fetchResumeData();
=======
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
>>>>>>> divya/main
              }}
            />
          </div>
        </div>
      )}
<<<<<<< HEAD

      {loading && (
        <div
          role="status"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.625rem',
            padding: '0.625rem 1rem',
            backgroundColor: 'var(--color-primary-50, #EEF4FF)',
            border: '1px solid var(--color-primary-100, #D9E6FF)',
            borderRadius: 'var(--radius-md, 6px)',
            color: 'var(--color-primary-700, #1E40AF)',
            fontSize: '0.8125rem',
            fontWeight: 500,
            marginBottom: '1.5rem',
          }}
        >
          <Loader2 size={16} className="animate-spin" />
          <span>Synchronizing latest student resume records and evaluation benchmarks...</span>
        </div>
      )}

      {/* Top 2 Cards Row */}
      <div className="cp-grid-2col" style={{ marginBottom: '1.5rem' }}>
        {/* Card 1: Overall Resume Score */}
        <div
          style={{
            backgroundColor: 'var(--surface-card, #FFFFFF)',
            borderRadius: 'var(--radius-xl, 12px)',
            border: '1px solid var(--surface-divider, #E5E7EB)',
            padding: '1.25rem',
            boxShadow: 'var(--shadow-sm, 0 1px 2px rgba(0,0,0,0.05))',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
              <h2 style={{ fontSize: '1.125rem', fontWeight: 600, margin: 0, color: 'var(--color-neutral-900, #18181B)' }}>
                Overall Resume Score
              </h2>
              <span
                style={{
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  backgroundColor: 'var(--color-success-50, #ECFDF5)',
                  color: 'var(--color-success-700, #047857)',
                  padding: '3px 8px',
                  borderRadius: 'var(--radius-full, 999px)',
                  border: '1px solid var(--color-success-100, #D1FAE5)',
                }}
              >
                Benchmark Pass
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.75rem', marginBottom: '0.75rem' }}>
              <span
                style={{
                  fontSize: 'clamp(1.75rem, 3.5vw, 2.25rem)',
                  fontWeight: 800,
                  color: 'var(--color-success-500, #10B981)',
                  lineHeight: 1,
                  letterSpacing: '-0.02em',
                }}
              >
                82%
              </span>
              <span style={{ fontSize: '0.8125rem', color: 'var(--color-neutral-500, #71717A)', fontWeight: 500 }}>
                / 100 ATS Readiness
              </span>
            </div>

            {/* Semantic Progress Meter Bar */}
            <div
              style={{
                width: '100%',
                height: '8px',
                backgroundColor: 'var(--color-neutral-100, #F4F4F5)',
                borderRadius: '4px',
                overflow: 'hidden',
                marginBottom: '1rem',
              }}
            >
              <div
                style={{
                  width: '82%',
                  height: '100%',
                  backgroundColor: 'var(--color-success-500, #10B981)',
                  borderRadius: '4px',
                }}
              />
            </div>

            <p style={{ margin: 0, fontSize: '0.875rem', color: 'var(--color-neutral-600, #52525B)', lineHeight: 1.5 }}>
              Good resume. A few targeted improvements will strengthen ATS matching and technical impact.
            </p>
          </div>

          {/* Submetrics Breakdown */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(80px, 1fr))',
              gap: '0.5rem',
              marginTop: '1.25rem',
              paddingTop: '1rem',
              borderTop: '1px solid var(--surface-divider, #E5E7EB)',
            }}
          >
            <div>
              <div style={{ fontSize: '0.6875rem', color: 'var(--color-neutral-500, #71717A)' }}>Format & ATS</div>
              <div style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--color-neutral-900, #18181B)' }}>85%</div>
            </div>
            <div>
              <div style={{ fontSize: '0.6875rem', color: 'var(--color-neutral-500, #71717A)' }}>Role Keywords</div>
              <div style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--color-neutral-900, #18181B)' }}>80%</div>
            </div>
            <div>
              <div style={{ fontSize: '0.6875rem', color: 'var(--color-neutral-500, #71717A)' }}>Project Depth</div>
              <div style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--color-neutral-900, #18181B)' }}>82%</div>
            </div>
          </div>
        </div>

        {/* Card 2: Key Suggestions */}
        <div
          style={{
            backgroundColor: 'var(--surface-card, #FFFFFF)',
            borderRadius: 'var(--radius-xl, 12px)',
            border: '1px solid var(--surface-divider, #E5E7EB)',
            padding: '1.25rem',
            boxShadow: 'var(--shadow-sm, 0 1px 2px rgba(0,0,0,0.05))',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem' }}>
            <Lightbulb size={20} color="var(--color-warning-500, #F59E0B)" />
            <h2 style={{ fontSize: '1.125rem', fontWeight: 600, margin: 0, color: 'var(--color-neutral-900, #18181B)' }}>
              Suggestions
            </h2>
          </div>

          <ul
            style={{
              margin: 0,
              padding: 0,
              listStyle: 'none',
              display: 'flex',
              flexDirection: 'column',
              gap: '1rem',
              flex: 1,
            }}
          >
            {suggestionsList.map((sug) => (
              <li
                key={sug.id}
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '0.75rem',
                }}
              >
                <div
                  style={{
                    width: '8px',
                    height: '8px',
                    borderRadius: '50%',
                    backgroundColor: '#EF4444',
                    marginTop: '6px',
                    flexShrink: 0,
                  }}
                />
                <span
                  style={{
                    fontSize: '0.9375rem',
                    color: 'var(--color-neutral-800, #27272A)',
                    lineHeight: 1.45,
                    fontWeight: 500,
                  }}
                >
                  {sug.text}
                </span>
              </li>
            ))}
          </ul>

          <div
            style={{
              marginTop: '1.25rem',
              paddingTop: '1rem',
              borderTop: '1px solid var(--surface-divider, #E5E7EB)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <span style={{ fontSize: '0.8125rem', color: 'var(--color-neutral-500, #71717A)' }}>
              Targeting: {profile?.targetCompanyName || 'Top Product Enterprises'}
            </span>
            <button
              onClick={() => setActiveTab('suggestions')}
              style={{
                fontSize: '0.8125rem',
                color: 'var(--color-primary-600, #1D4ED8)',
                fontWeight: 600,
                background: 'transparent',
                border: 'none',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.25rem',
              }}
            >
              View detailed tips <ChevronRight size={14} />
            </button>
          </div>
        </div>
      </div>

      {/* Lower Section: Tab Navigation (Directly from Mockup Screen 3) */}
      <div
        style={{
          backgroundColor: 'var(--surface-card, #FFFFFF)',
          borderRadius: 'var(--radius-xl, 12px)',
          border: '1px solid var(--surface-divider, #E5E7EB)',
          boxShadow: 'var(--shadow-sm, 0 1px 2px rgba(0,0,0,0.05))',
          overflow: 'hidden',
        }}
      >
        {/* Tab Headers with Mobile Smooth Horizontal Scroll */}
        <div
          role="tablist"
          className="cp-tabs-scrollable"
          style={{
            borderBottom: '1px solid var(--surface-divider, #E5E7EB)',
            backgroundColor: 'var(--surface-app-bg, #F8FAFC)',
            padding: '0.5rem 1rem 0 1rem',
          }}
        >
          {[
            { id: 'extracted', label: 'Extracted Information' },
            { id: 'skills', label: 'Skills Analysis' },
            { id: 'suggestions', label: 'Suggestions' },
            { id: 'roles', label: 'Matched Roles' },
          ].map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTab(tab.id as typeof activeTab)}
                style={{
                  padding: '0.5rem 1rem',
                  minHeight: '38px',
                  fontSize: '0.8125rem',
                  fontWeight: isActive ? 600 : 500,
                  color: isActive ? '#FFFFFF' : 'var(--color-neutral-600, #52525B)',
                  backgroundColor: isActive ? 'var(--color-primary-500, #2563EB)' : 'transparent',
                  border: 'none',
                  borderRadius: 'var(--radius-md, 6px) var(--radius-md, 6px) 0 0',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease-in-out',
                  whiteSpace: 'nowrap',
                  flexShrink: 0,
                }}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Tab Content Body */}
        <div style={{ padding: 'clamp(1rem, 3vw, 2rem)' }}>
          {/* TAB 1: Extracted Information */}
          {activeTab === 'extracted' && (
            <div>
              {resume && (
                <div
                  style={{
                    backgroundColor: 'var(--color-primary-50, #EEF4FF)',
                    border: '1px solid var(--color-primary-100, #D9E6FF)',
                    borderRadius: 'var(--radius-md, 6px)',
                    padding: '0.75rem 1rem',
                    marginBottom: '1.75rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '0.5rem',
                    fontSize: '0.8125rem',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--color-primary-700, #1E40AF)' }}>
                    <FileText size={16} />
                    <span>Parsed from file: <strong>{resume.fileName}</strong> ({(resume.fileSize / 1024).toFixed(1)} KB)</span>
                  </div>
                  <span style={{ color: 'var(--color-primary-600, #1D4ED8)', fontWeight: 500 }}>
                    Status: Extracted & Verified
                  </span>
                </div>
              )}

              <div className="cp-grid-3col">
                {/* Column 1: Personal Information */}
                <div>
                  <h3
                    style={{
                      fontSize: '1rem',
                      fontWeight: 600,
                      color: 'var(--color-neutral-900, #18181B)',
                      marginBottom: '1.25rem',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                    }}
                  >
                    <User size={18} color="var(--color-primary-500, #2563EB)" />
                    Personal Information
                  </h3>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--color-neutral-500, #71717A)', marginBottom: '0.125rem' }}>Name</div>
                      <div style={{ fontSize: '0.9375rem', fontWeight: 600, color: 'var(--color-neutral-900, #18181B)' }}>
                        {extractedInfo.personal.name}
                      </div>
                    </div>

                    <div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--color-neutral-500, #71717A)', marginBottom: '0.125rem' }}>Email</div>
                      <div style={{ fontSize: '0.9375rem', color: 'var(--color-neutral-800, #27272A)', display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
                        <Mail size={14} color="var(--color-neutral-400, #A1A1AA)" />
                        {extractedInfo.personal.email}
                      </div>
                    </div>

                    <div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--color-neutral-500, #71717A)', marginBottom: '0.125rem' }}>Education</div>
                      <div style={{ fontSize: '0.9375rem', color: 'var(--color-neutral-800, #27272A)', display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
                        <GraduationCap size={14} color="var(--color-neutral-400, #A1A1AA)" />
                        {extractedInfo.personal.education}
                      </div>
                    </div>

                    <div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--color-neutral-500, #71717A)', marginBottom: '0.125rem' }}>Location</div>
                      <div style={{ fontSize: '0.9375rem', color: 'var(--color-neutral-800, #27272A)', display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
                        <MapPin size={14} color="var(--color-neutral-400, #A1A1AA)" />
                        {extractedInfo.personal.location}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Column 2: Skills */}
                <div>
                  <h3
                    style={{
                      fontSize: '1rem',
                      fontWeight: 600,
                      color: 'var(--color-neutral-900, #18181B)',
                      marginBottom: '1.25rem',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                    }}
                  >
                    <CheckCircle2 size={18} color="var(--color-success-500, #10B981)" />
                    Skills
                  </h3>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                    {extractedInfo.skills.map((skill) => (
                      <span
                        key={skill}
                        style={{
                          fontSize: '0.8125rem',
                          fontWeight: 500,
                          backgroundColor: 'var(--color-neutral-100, #F4F4F5)',
                          color: 'var(--color-neutral-800, #27272A)',
                          border: '1px solid var(--surface-divider, #E5E7EB)',
                          padding: '0.375rem 0.75rem',
                          borderRadius: 'var(--radius-md, 6px)',
                        }}
                      >
                        {skill}
                      </span>
                    ))}
                  </div>

                  <div style={{ marginTop: '1.5rem', padding: '1rem', backgroundColor: 'var(--surface-app-bg, #F8FAFC)', borderRadius: 'var(--radius-md, 6px)', border: '1px solid var(--surface-divider, #E5E7EB)' }}>
                    <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--color-neutral-700, #3F3F46)', marginBottom: '0.25rem' }}>
                      Skill Extraction Provenance
                    </div>
                    <p style={{ margin: 0, fontSize: '0.75rem', color: 'var(--color-neutral-500, #71717A)', lineHeight: 1.4 }}>
                      Skills are identified directly from raw text without hallucinating unverified proficiencies.
                    </p>
                  </div>
                </div>

                {/* Column 3: Projects */}
                <div>
                  <h3
                    style={{
                      fontSize: '1rem',
                      fontWeight: 600,
                      color: 'var(--color-neutral-900, #18181B)',
                      marginBottom: '1.25rem',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                    }}
                  >
                    <FolderGit2 size={18} color="var(--color-primary-500, #2563EB)" />
                    Projects
                  </h3>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    {extractedInfo.projects.map((proj) => (
                      <div
                        key={proj.title}
                        style={{
                          border: '1px solid var(--surface-divider, #E5E7EB)',
                          borderRadius: 'var(--radius-md, 6px)',
                          padding: '0.875rem',
                          backgroundColor: 'var(--surface-main, #FFFFFF)',
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                          <h4 style={{ fontSize: '0.9375rem', fontWeight: 600, margin: '0 0 0.125rem 0', color: 'var(--color-neutral-900, #18181B)' }}>
                            {proj.title}
                          </h4>
                        </div>
                        <p style={{ margin: '0 0 0.5rem 0', fontSize: '0.8125rem', color: 'var(--color-neutral-600, #52525B)' }}>
                          {proj.subtitle}
                        </p>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.375rem' }}>
                          {proj.tags.map((t) => (
                            <span
                              key={t}
                              style={{
                                fontSize: '0.6875rem',
                                color: 'var(--color-primary-700, #1E40AF)',
                                backgroundColor: 'var(--color-primary-50, #EEF4FF)',
                                padding: '1px 6px',
                                borderRadius: '4px',
                              }}
                            >
                              {t}
                            </span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: Skills Analysis */}
          {activeTab === 'skills' && (
            <div>
              <h3 style={{ fontSize: '1.125rem', fontWeight: 600, margin: '0 0 1rem 0' }}>
                Technical Competency Breakdown
              </h3>
              <p style={{ fontSize: '0.875rem', color: 'var(--color-neutral-600, #52525B)', marginBottom: '1.5rem' }}>
                Comparing demonstrated skills against backend engineering & full-stack placement benchmarks.
              </p>

              <div className="cp-grid-2col">
                {[
                  { domain: 'Core Computer Science', score: 85, skills: ['DSA', 'Problem Solving', 'OOP Concepts'] },
                  { domain: 'Backend Engineering', score: 80, skills: ['Java', 'Spring Boot', 'REST APIs', 'SQL'] },
                  { domain: 'Frontend Development', score: 75, skills: ['React', 'HTML5', 'CSS3', 'JavaScript'] },
                  { domain: 'Cloud & Infrastructure', score: 40, skills: ['Git (Foundational)', 'Missing: Docker, AWS, CI/CD'] },
                ].map((item) => (
                  <div
                    key={item.domain}
                    style={{
                      border: '1px solid var(--surface-divider, #E5E7EB)',
                      borderRadius: 'var(--radius-lg, 8px)',
                      padding: '1.25rem',
                      backgroundColor: 'var(--surface-app-bg, #F8FAFC)',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                      <span style={{ fontWeight: 600, fontSize: '0.9375rem' }}>{item.domain}</span>
                      <span style={{ fontWeight: 700, fontSize: '0.875rem', color: item.score >= 75 ? 'var(--color-success-600, #059669)' : 'var(--color-warning-600, #D97706)' }}>
                        {item.score}%
                      </span>
                    </div>

                    <div style={{ width: '100%', height: '6px', backgroundColor: 'var(--color-neutral-200, #E4E4E7)', borderRadius: '3px', overflow: 'hidden', marginBottom: '1rem' }}>
                      <div
                        style={{
                          width: `${item.score}%`,
                          height: '100%',
                          backgroundColor: item.score >= 75 ? 'var(--color-success-500, #10B981)' : 'var(--color-warning-500, #F59E0B)',
                          borderRadius: '3px',
                        }}
                      />
                    </div>

                    <ul style={{ margin: 0, paddingLeft: '1.125rem', fontSize: '0.8125rem', color: 'var(--color-neutral-600, #52525B)', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                      {item.skills.map((s) => (
                        <li key={s}>{s}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: Suggestions */}
          {activeTab === 'suggestions' && (
            <div>
              <h3 style={{ fontSize: '1.125rem', fontWeight: 600, margin: '0 0 1rem 0' }}>
                Actionable Resume Improvements
              </h3>
              <p style={{ fontSize: '0.875rem', color: 'var(--color-neutral-600, #52525B)', marginBottom: '1.5rem' }}>
                Concrete revisions that increase clarity, measurable impact, and ATS alignment.
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {suggestionsList.map((item) => (
                  <div
                    key={item.id}
                    style={{
                      border: '1px solid var(--surface-divider, #E5E7EB)',
                      borderRadius: 'var(--radius-lg, 8px)',
                      padding: '1.25rem',
                      display: 'flex',
                      gap: '1rem',
                      alignItems: 'flex-start',
                      backgroundColor: 'var(--surface-main, #FFFFFF)',
                    }}
                  >
                    <div
                      style={{
                        width: '32px',
                        height: '32px',
                        borderRadius: '50%',
                        backgroundColor: 'var(--color-warning-50, #FFFBEB)',
                        color: 'var(--color-warning-600, #D97706)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      <AlertTriangle size={18} />
                    </div>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                        <h4 style={{ margin: 0, fontSize: '0.9375rem', fontWeight: 600, color: 'var(--color-neutral-900, #18181B)' }}>
                          {item.text}
                        </h4>
                        <span
                          style={{
                            fontSize: '0.6875rem',
                            fontWeight: 600,
                            backgroundColor: 'var(--color-neutral-100, #F4F4F5)',
                            padding: '1px 6px',
                            borderRadius: '4px',
                            color: 'var(--color-neutral-600, #52525B)',
                          }}
                        >
                          {item.category}
                        </span>
                      </div>
                      <p style={{ margin: 0, fontSize: '0.8125rem', color: 'var(--color-neutral-600, #52525B)', lineHeight: 1.5 }}>
                        {item.detail}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 4: Matched Roles */}
          {activeTab === 'roles' && (
            <div>
              <h3 style={{ fontSize: '1.125rem', fontWeight: 600, margin: '0 0 1rem 0' }}>
                Target Company & Role Alignment
              </h3>
              <p style={{ fontSize: '0.875rem', color: 'var(--color-neutral-600, #52525B)', marginBottom: '1.5rem' }}>
                Alignment calculated by matching resume skills with verified industry hiring requirements.
              </p>

              <div className="cp-grid-3col">
                {matchedRoles.map((role) => (
                  <div
                    key={role.company + role.role}
                    style={{
                      border: '1px solid var(--surface-divider, #E5E7EB)',
                      borderRadius: 'var(--radius-xl, 12px)',
                      padding: '1.5rem',
                      backgroundColor: 'var(--surface-main, #FFFFFF)',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                        <div>
                          <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--color-primary-600, #1D4ED8)', textTransform: 'uppercase' }}>
                            {role.company}
                          </div>
                          <h4 style={{ fontSize: '1.0625rem', fontWeight: 600, margin: '0.125rem 0' }}>{role.role}</h4>
                          <span style={{ fontSize: '0.75rem', color: 'var(--color-neutral-500, #71717A)' }}>{role.location}</span>
                        </div>

                        <div
                          style={{
                            width: '48px',
                            height: '48px',
                            borderRadius: '50%',
                            border: '3px solid var(--color-success-500, #10B981)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontWeight: 700,
                            fontSize: '0.875rem',
                            color: 'var(--color-success-600, #059669)',
                          }}
                        >
                          {role.matchScore}%
                        </div>
                      </div>

                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.375rem', marginTop: '1rem' }}>
                        {role.tags.map((t) => (
                          <span
                            key={t}
                            style={{
                              fontSize: '0.75rem',
                              backgroundColor: 'var(--color-neutral-100, #F4F4F5)',
                              padding: '2px 8px',
                              borderRadius: '4px',
                              color: 'var(--color-neutral-700, #3F3F46)',
                            }}
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>

                    <button
                      style={{
                        marginTop: '1.25rem',
                        padding: '0.625rem 1rem',
                        minHeight: '44px',
                        backgroundColor: 'var(--color-primary-50, #EEF4FF)',
                        color: 'var(--color-primary-700, #1E40AF)',
                        border: '1px solid var(--color-primary-100, #D9E6FF)',
                        borderRadius: 'var(--radius-md, 6px)',
                        fontWeight: 600,
                        fontSize: '0.8125rem',
                        cursor: 'pointer',
                        width: '100%',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      View Role Benchmark
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
=======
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
>>>>>>> divya/main
