import React, { useEffect, useState, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { apiClient } from '../api/client';
import type {
  CodeExecutionResponse,
  CodeSubmissionHistoryItem,
  RoomSignal,
  StudentAttemptSession,
  StudentQuestion,
} from '../types/advanced';
import {
  ShieldCheck,
  Video,
  AlertTriangle,
  Clock,
  Send,
  Play,
  CheckCircle2,
  MessageSquare,
  History,
} from 'lucide-react';

const STARTER_CODE: Record<'JAVA' | 'PYTHON', string> = {
  JAVA: `import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your solution here\n    }\n}\n`,
  PYTHON: `# Write your solution here\nimport sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Process input\n\nif __name__ == '__main__':\n    solve()\n`,
};

export const TakeAssessmentPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const assessmentId = Number(id);

  const [session, setSession] = useState<StudentAttemptSession | null>(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const [leftTab, setLeftTab] = useState<'problem' | 'chat' | 'history'>('problem');
  const [consentChecked, setConsentChecked] = useState(false);
  const [screenConsentChecked, setScreenConsentChecked] = useState(false);
  const [starting, setStarting] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [runningCode, setRunningCode] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [warning, setWarning] = useState<string | null>(null);
  const [saveNotice, setSaveNotice] = useState<string | null>(null);
  const [remainingSeconds, setRemainingSeconds] = useState<number | null>(null);
  const [screenActive, setScreenActive] = useState(false);

  const [drafts, setDrafts] = useState<Record<number, { selectedOption?: string; answerText?: string; codeSubmission?: string; codeLanguage?: string }>>({});
  const [execResult, setExecResult] = useState<CodeExecutionResponse | null>(null);
  const [subHistory, setSubHistory] = useState<CodeSubmissionHistoryItem[]>([]);

  const [roomMessages, setRoomMessages] = useState<RoomSignal[]>([]);
  const [chatInput, setChatInput] = useState('');
  const cursorRef = useRef(0);
  const streamRef = useRef<MediaStream | null>(null);
  const peerRef = useRef<RTCPeerConnection | null>(null);

  const stopScreenShare = useCallback(() => {
    peerRef.current?.close();
    peerRef.current = null;
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setScreenActive(false);
  }, []);

  useEffect(() => () => stopScreenShare(), [stopScreenShare]);

  const handleSubmitAssessment = useCallback(async (auto = false) => {
    try {
      setSubmitting(true);
      await apiClient.post(`/students/assessments/${assessmentId}/submit?auto=${auto}`);
      stopScreenShare();
      navigate('/assessments');
    } catch {
      setError('Failed to submit assessment.');
    } finally {
      setSubmitting(false);
    }
  }, [assessmentId, navigate, stopScreenShare]);

  const startWebRtcShare = useCallback(async (attemptId: number, stream: MediaStream) => {
    const pc = new RTCPeerConnection({ iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] });
    peerRef.current = pc;
    stream.getTracks().forEach((track) => pc.addTrack(track, stream));
    pc.onicecandidate = (ev) => {
      if (ev.candidate) {
        void apiClient.post(`/interview-rooms/${attemptId}/signals`, {
          signalType: 'ICE',
          payload: JSON.stringify(ev.candidate),
        });
      }
    };
    const offer = await pc.createOffer();
    await pc.setLocalDescription(offer);
    await apiClient.post(`/interview-rooms/${attemptId}/signals`, {
      signalType: 'OFFER',
      payload: JSON.stringify(offer),
    });
  }, []);

  const startSession = async () => {
    if (!consentChecked) {
      setError('Please accept the proctoring & privacy consent disclosure to begin.');
      return;
    }
    setError(null);
    let stream: MediaStream | null = null;
    let screenConsented = false;

    if (screenConsentChecked && navigator.mediaDevices?.getDisplayMedia) {
      try {
        stream = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: false });
        streamRef.current = stream;
        setScreenActive(true);
        screenConsented = true;
        stream.getVideoTracks()[0]?.addEventListener('ended', () => {
          setScreenActive(false);
          void apiClient.post(`/students/assessments/${assessmentId}/proctoring-events`, {
            eventType: 'SCREEN_SHARE_STOPPED',
            severity: 'WARNING',
            details: 'Student stopped sharing screen.',
          });
        });
      } catch {
        setError('Screen sharing permission was declined or unavailable.');
        return;
      }
    }

    try {
      setStarting(true);
      const res = await apiClient.post<StudentAttemptSession>(`/students/assessments/${assessmentId}/start`, {
        proctoringConsentGiven: consentChecked,
        screenShareConsented: screenConsented,
      });
      setSession(res.data);
      const initialDrafts: typeof drafts = {};
      res.data.questions.forEach((q) => {
        const existing = res.data.answers.find((a) => a.questionId === q.id);
        const rawLang = existing?.codeLanguage?.toUpperCase();
        const lang: 'JAVA' | 'PYTHON' = rawLang === 'PYTHON' ? 'PYTHON' : 'JAVA';
        initialDrafts[q.id] = {
          selectedOption: existing?.selectedOption,
          answerText: existing?.answerText,
          codeLanguage: lang,
          codeSubmission: existing?.codeSubmission || (q.questionType === 'CODING' ? STARTER_CODE[lang] || STARTER_CODE.JAVA : ''),
        };
      });
      setDrafts(initialDrafts);
      if (res.data.expiresAt) {
        setRemainingSeconds(Math.max(0, Math.floor((new Date(res.data.expiresAt).getTime() - Date.now()) / 1000)));
      }
      if (stream) {
        void startWebRtcShare(res.data.attemptId, stream);
      }
    } catch (err) {
      stopScreenShare();
      setError(axios.isAxiosError<{ message?: string }>(err) ? err.response?.data?.message || 'Could not start session.' : 'Could not start session.');
    } finally {
      setStarting(false);
    }
  };

  // Timer countdown
  useEffect(() => {
    if (!session || session.status !== 'IN_PROGRESS' || remainingSeconds === null) return;
    if (remainingSeconds <= 0) {
      void handleSubmitAssessment(true);
      return;
    }
    const timer = setInterval(() => setRemainingSeconds((prev) => (prev !== null ? Math.max(0, prev - 1) : null)), 1000);
    return () => clearInterval(timer);
  }, [session, remainingSeconds, handleSubmitAssessment]);

  // WebRTC answer/ICE + Live Chat polling
  useEffect(() => {
    if (!session) return;
    const interval = setInterval(async () => {
      try {
        const res = await apiClient.get<RoomSignal[]>(`/interview-rooms/${session.attemptId}/signals?afterId=${cursorRef.current}`);
        for (const sig of res.data) {
          cursorRef.current = Math.max(cursorRef.current, sig.id);
          if (sig.signalType === 'CHAT') {
            setRoomMessages((prev) => [...prev, sig]);
          } else if (sig.signalType === 'ANSWER' && sig.senderRole !== 'STUDENT' && peerRef.current) {
            await peerRef.current.setRemoteDescription(new RTCSessionDescription(JSON.parse(sig.payload)));
          } else if (sig.signalType === 'ICE' && sig.senderRole !== 'STUDENT' && peerRef.current) {
            await peerRef.current.addIceCandidate(new RTCIceCandidate(JSON.parse(sig.payload)));
          }
        }
      } catch {
        // ignore transient poll failure
      }
    }, 1500);
    return () => clearInterval(interval);
  }, [session]);

  // Proctoring listeners
  useEffect(() => {
    if (!session || session.status !== 'IN_PROGRESS' || !session.proctoringEnabled) return;
    const report = async (eventType: string, details: string) => {
      try {
        const res = await apiClient.post<{ tabSwitchCount: number; autoSubmitted: boolean }>(
          `/students/assessments/${assessmentId}/proctoring-events`,
          { eventType, details }
        );
        if (eventType === 'TAB_SWITCH') {
          setWarning(`Tab switch detected (${res.data.tabSwitchCount}/${session.tabSwitchLimit}).`);
          setSession((prev) => (prev ? { ...prev, tabSwitchCount: res.data.tabSwitchCount } : prev));
        }
        if (res.data.autoSubmitted) {
          stopScreenShare();
          navigate('/assessments');
        }
      } catch {
        // ignore
      }
    };
    const onVis = () => { if (document.hidden) void report('TAB_SWITCH', 'Tab hidden'); };
    const onBlur = () => { void report('WINDOW_BLUR', 'Window blurred'); };
    document.addEventListener('visibilitychange', onVis);
    window.addEventListener('blur', onBlur);
    return () => {
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('blur', onBlur);
    };
  }, [session, assessmentId, navigate, stopScreenShare]);

  const activeQuestion: StudentQuestion | undefined = session?.questions[activeIdx];

  const loadCodeHistory = useCallback(async (qId: number) => {
    try {
      const res = await apiClient.get<CodeSubmissionHistoryItem[]>(
        `/students/assessments/${assessmentId}/questions/${qId}/submissions`
      );
      setSubHistory(res.data);
    } catch {
      setSubHistory([]);
    }
  }, [assessmentId]);

  useEffect(() => {
    if (session && activeQuestion?.questionType === 'CODING') {
      void loadCodeHistory(activeQuestion.id);
    }
  }, [session, activeQuestion, loadCodeHistory]);

  const saveAnswer = async (q: StudentQuestion, next: { selectedOption?: string; answerText?: string; codeSubmission?: string; codeLanguage?: string }) => {
    setDrafts((prev) => ({ ...prev, [q.id]: next }));
    try {
      await apiClient.put(`/students/assessments/${assessmentId}/answers`, {
        questionId: q.id,
        ...next,
      });
      setSaveNotice(`Saved Q${q.sequenceNo}`);
      setTimeout(() => setSaveNotice(null), 1500);
    } catch {
      setError('Failed to save answer.');
    }
  };

  const runOrSubmitCode = async (mode: 'RUN' | 'SUBMIT') => {
    if (!activeQuestion) return;
    const draft = drafts[activeQuestion.id] || {};
    const language = (draft.codeLanguage || 'JAVA').toUpperCase();
    const sourceCode = draft.codeSubmission || '';
    if (!sourceCode.trim()) {
      setError('Write some code before running.');
      return;
    }
    try {
      setRunningCode(true);
      setError(null);
      setExecResult(null);
      const res = await apiClient.post<CodeExecutionResponse>(`/students/assessments/${assessmentId}/code/run`, {
        questionId: activeQuestion.id,
        language,
        sourceCode,
        mode,
      });
      setExecResult(res.data);
      void loadCodeHistory(activeQuestion.id);
    } catch (err) {
      setError(axios.isAxiosError<{ message?: string }>(err) ? err.response?.data?.message || 'Execution request failed.' : 'Execution request failed.');
    } finally {
      setRunningCode(false);
    }
  };

  const sendChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session || !chatInput.trim()) return;
    await apiClient.post(`/interview-rooms/${session.attemptId}/signals`, {
      signalType: 'CHAT',
      payload: chatInput.trim(),
    });
    setChatInput('');
  };

  const formatTimer = (sec: number) => `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;

  if (!session) {
    return (
      <div style={{ maxWidth: '680px', margin: '2rem auto', background: '#FFFFFF', border: '1px solid #E6E8F0', borderRadius: '14px', padding: '1.75rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem', color: '#4F46E5' }}>
          <ShieldCheck size={22} />
          <h1 style={{ margin: 0, fontSize: '1.35rem', fontWeight: 700, color: '#0F172A' }}>Proctoring & Screen-Share Consent</h1>
        </div>
        <p style={{ fontSize: '0.875rem', color: '#475569', lineHeight: 1.6 }}>
          Before entering this coding assessment / mock interview room, confirm your consent:
        </p>
        <ul style={{ fontSize: '0.85rem', color: '#334155', lineHeight: 1.7 }}>
          <li>Your answers, sandboxed code runs, and countdown timer are recorded.</li>
          <li>Tab-switch events and focus changes are logged when proctoring is enabled.</li>
          <li>Optional live WebRTC screen sharing requires your explicit browser permission.</li>
        </ul>
        {error && <div role="alert" style={{ padding: '0.7rem', background: '#FEF2F2', color: '#B91C1C', borderRadius: '8px', marginBottom: '0.9rem', fontSize: '0.82rem' }}>{error}</div>}
        <label style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.7rem', fontSize: '0.85rem', cursor: 'pointer' }}>
          <input type="checkbox" checked={consentChecked} onChange={(e) => setConsentChecked(e.target.checked)} />
          <span>I explicitly consent to activity monitoring during this session.</span>
        </label>
        <label style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.25rem', fontSize: '0.85rem', cursor: 'pointer' }}>
          <input type="checkbox" checked={screenConsentChecked} onChange={(e) => setScreenConsentChecked(e.target.checked)} />
          <span>Share my screen with the interviewer via WebRTC (browser prompt will appear).</span>
        </label>
        <div style={{ display: 'flex', gap: '0.6rem', justifyContent: 'flex-end' }}>
          <button onClick={() => navigate('/assessments')} style={{ padding: '0.5rem 1rem', borderRadius: '8px', border: '1px solid #CBD5E1', background: '#FFFFFF', cursor: 'pointer' }}>Cancel</button>
          <button onClick={() => void startSession()} disabled={starting} style={{ padding: '0.5rem 1.2rem', borderRadius: '8px', border: 'none', background: '#5B4FE9', color: '#FFFFFF', fontWeight: 600, cursor: 'pointer' }}>
            {starting ? 'Starting...' : 'Consent & Enter Room'}
          </button>
        </div>
      </div>
    );
  }

  const draft = activeQuestion ? drafts[activeQuestion.id] || {} : {};
  let mcqOptions: string[] = [];
  if (activeQuestion?.questionType === 'MCQ' && activeQuestion.optionsJson) {
    try {
      const parsed = JSON.parse(activeQuestion.optionsJson);
      if (Array.isArray(parsed)) mcqOptions = parsed.map(String);
    } catch {
      mcqOptions = activeQuestion.optionsJson.split(',').map((s) => s.trim());
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: 'calc(100dvh - 100px)', minHeight: '560px', gap: '0.65rem' }}>
      {/* Top Session Bar */}
      <div style={{ background: '#1E1B4B', color: '#FFFFFF', borderRadius: '10px', padding: '0.65rem 1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', flexShrink: 0 }}>
        <div>
          <strong style={{ fontSize: '0.95rem' }}>{session.title}</strong>
          <span style={{ fontSize: '0.72rem', color: '#C7D2FE', marginLeft: '0.6rem' }}>
            {session.roundType} · Tabs: {session.tabSwitchCount}/{session.tabSwitchLimit}
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          {saveNotice && <span style={{ fontSize: '0.72rem', color: '#6EE7B7' }}>{saveNotice}</span>}
          {screenActive && (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.72rem', background: '#059669', padding: '0.2rem 0.55rem', borderRadius: '999px' }}>
              <Video size={12} /> Sharing Screen
            </span>
          )}
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', fontWeight: 700, fontSize: '0.9rem', background: remainingSeconds !== null && remainingSeconds < 300 ? '#DC2626' : '#4338CA', padding: '0.25rem 0.65rem', borderRadius: '6px' }}>
            <Clock size={14} /> {remainingSeconds !== null ? formatTimer(remainingSeconds) : '--:--'}
          </span>
          <button onClick={() => void handleSubmitAssessment(false)} disabled={submitting} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', background: '#10B981', color: '#FFFFFF', border: 'none', borderRadius: '6px', padding: '0.38rem 0.8rem', fontWeight: 600, fontSize: '0.8rem', cursor: 'pointer' }}>
            <Send size={13} /> Finish & Submit
          </button>
        </div>
      </div>

      {warning && <div role="alert" style={{ background: '#FFFBEB', color: '#B45309', padding: '0.45rem 0.8rem', borderRadius: '8px', fontSize: '0.78rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}><AlertTriangle size={14} /> {warning}</div>}
      {error && <div role="alert" style={{ background: '#FEF2F2', color: '#B91C1C', padding: '0.45rem 0.8rem', borderRadius: '8px', fontSize: '0.78rem' }}>{error}</div>}

      {/* Question Switcher Tabs */}
      <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap', flexShrink: 0 }}>
        {session.questions.map((q, idx) => (
          <button
            key={q.id}
            onClick={() => { setActiveIdx(idx); setExecResult(null); setLeftTab('problem'); }}
            style={{
              padding: '0.32rem 0.7rem',
              borderRadius: '6px',
              border: idx === activeIdx ? '1px solid #5B4FE9' : '1px solid #CBD5E1',
              background: idx === activeIdx ? '#5B4FE9' : '#FFFFFF',
              color: idx === activeIdx ? '#FFFFFF' : '#334155',
              fontSize: '0.76rem',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Q{q.sequenceNo}: {q.title || q.questionType} ({q.marks}m)
          </button>
        ))}
      </div>

      {/* LeetCode-Style Split Screen */}
      {activeQuestion && (
        <div style={{ flex: 1, minHeight: 0, display: 'grid', gridTemplateColumns: 'minmax(280px, 44%) 1fr', gap: '0.75rem' }}>
          {/* LEFT PANEL: Problem, Sample Cases, Chat, History */}
          <div style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            <div style={{ display: 'flex', borderBottom: '1px solid #E2E8F0', padding: '0.4rem 0.6rem', gap: '0.35rem' }}>
              <button onClick={() => setLeftTab('problem')} style={subTab(leftTab === 'problem')}>Problem</button>
              <button onClick={() => setLeftTab('history')} style={subTab(leftTab === 'history')}><History size={12} /> History</button>
              <button onClick={() => setLeftTab('chat')} style={subTab(leftTab === 'chat')}><MessageSquare size={12} /> Live Chat</button>
            </div>
            <div style={{ flex: 1, overflowY: 'auto', padding: '1rem', fontSize: '0.84rem', color: '#1E293B' }}>
              {leftTab === 'problem' && (
                <>
                  <h2 style={{ margin: '0 0 0.35rem', fontSize: '1.05rem', fontWeight: 700 }}>
                    Q{activeQuestion.sequenceNo}. {activeQuestion.title || activeQuestion.topic || activeQuestion.questionType}
                  </h2>
                  <div style={{ fontSize: '0.72rem', color: '#64748B', marginBottom: '0.75rem' }}>
                    {activeQuestion.questionType} · {activeQuestion.marks} marks
                    {activeQuestion.questionType === 'CODING' && ` · ${activeQuestion.timeLimitMs ?? 2000}ms · ${activeQuestion.memoryLimitMb ?? 256}MB`}
                  </div>
                  <p style={{ whiteSpace: 'pre-wrap', lineHeight: 1.6, margin: '0 0 0.85rem' }}>{activeQuestion.questionText}</p>
                  {activeQuestion.inputFormat && <div style={specBox}><strong>Input Format</strong><div style={{ whiteSpace: 'pre-wrap' }}>{activeQuestion.inputFormat}</div></div>}
                  {activeQuestion.outputFormat && <div style={specBox}><strong>Output Format</strong><div style={{ whiteSpace: 'pre-wrap' }}>{activeQuestion.outputFormat}</div></div>}
                  {activeQuestion.constraintsText && <div style={specBox}><strong>Constraints</strong><div style={{ whiteSpace: 'pre-wrap', fontFamily: 'monospace', fontSize: '0.76rem' }}>{activeQuestion.constraintsText}</div></div>}
                  {(activeQuestion.sampleTestCases ?? []).length > 0 && (
                    <div style={{ marginTop: '0.75rem' }}>
                      <strong style={{ fontSize: '0.8rem' }}>Sample Test Cases</strong>
                      {(activeQuestion.sampleTestCases ?? []).map((tc, i) => (
                        <div key={i} style={{ marginTop: '0.45rem', background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '8px', padding: '0.55rem', fontFamily: 'monospace', fontSize: '0.75rem' }}>
                          <div><strong>Example {i + 1} Input:</strong><pre style={{ margin: '0.2rem 0' }}>{tc.inputData}</pre></div>
                          <div><strong>Expected Output:</strong><pre style={{ margin: '0.2rem 0' }}>{tc.expectedOutput}</pre></div>
                        </div>
                      ))}
                    </div>
                  )}
                  {session.instructions && <div style={{ ...specBox, marginTop: '0.85rem', background: '#EEF2FF' }}><strong>Instructions</strong><div>{session.instructions}</div></div>}
                </>
              )}

              {leftTab === 'history' && (
                <div style={{ display: 'grid', gap: '0.5rem' }}>
                  {subHistory.length === 0 ? (
                    <div style={{ color: '#64748B' }}>No code runs or submissions yet for this question.</div>
                  ) : (
                    subHistory.map((h) => (
                      <div key={h.id} style={{ border: '1px solid #E2E8F0', borderRadius: '8px', padding: '0.55rem', fontSize: '0.76rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700 }}>
                          <span style={{ color: h.status === 'ACCEPTED' ? '#047857' : '#B91C1C' }}>{h.status}</span>
                          <span>{h.submissionMode} · {h.language}</span>
                        </div>
                        <div style={{ color: '#64748B', marginTop: '0.15rem' }}>
                          Passed {h.passedCount}/{h.totalCount} · Score {h.score} · {new Date(h.createdAt).toLocaleTimeString()}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {leftTab === 'chat' && (
                <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
                  <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.4rem', marginBottom: '0.5rem' }}>
                    {roomMessages.map((m) => (
                      <div key={m.id} style={{ background: m.senderRole === 'STUDENT' ? '#EEF2FF' : '#F1F5F9', padding: '0.45rem 0.65rem', borderRadius: '8px', fontSize: '0.78rem' }}>
                        <strong>{m.senderName}:</strong> {m.payload}
                      </div>
                    ))}
                  </div>
                  <form onSubmit={sendChat} style={{ display: 'flex', gap: '0.4rem' }}>
                    <input value={chatInput} onChange={(e) => setChatInput(e.target.value)} placeholder="Ask interviewer..." style={{ flex: 1, padding: '0.45rem 0.65rem', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '0.8rem' }} />
                    <button type="submit" style={{ padding: '0.45rem 0.85rem', borderRadius: '6px', border: 'none', background: '#5B4FE9', color: '#FFFFFF', fontWeight: 600, cursor: 'pointer' }}>Send</button>
                  </form>
                </div>
              )}
            </div>
          </div>

          {/* RIGHT PANEL: Code Editor / Answer Area + Console */}
          <div style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            {activeQuestion.questionType === 'CODING' ? (
              <>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.5rem 0.8rem', borderBottom: '1px solid #E2E8F0', background: '#F8FAFC', flexWrap: 'wrap', gap: '0.5rem' }}>
                  <select
                    value={(draft.codeLanguage || 'JAVA').toUpperCase()}
                    onChange={(e) => {
                      const nextLang = e.target.value as 'JAVA' | 'PYTHON';
                      setDrafts((prev) => ({
                        ...prev,
                        [activeQuestion.id]: {
                          ...draft,
                          codeLanguage: nextLang,
                          codeSubmission: prev[activeQuestion.id]?.codeSubmission || STARTER_CODE[nextLang],
                        },
                      }));
                    }}
                    style={{ padding: '0.3rem 0.6rem', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '0.78rem', fontWeight: 600 }}
                  >
                    <option value="JAVA">Java</option>
                    <option value="PYTHON">Python 3</option>
                  </select>

                  <div style={{ display: 'flex', gap: '0.45rem' }}>
                    {session.codeExecutorConfigured === false && (
                      <span style={{ fontSize: '0.68rem', color: '#B45309', alignSelf: 'center' }}>Code executor not configured</span>
                    )}
                    <button onClick={() => void runOrSubmitCode('RUN')} disabled={runningCode} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', padding: '0.38rem 0.8rem', borderRadius: '6px', border: '1px solid #CBD5E1', background: '#FFFFFF', color: '#0F172A', fontWeight: 600, fontSize: '0.78rem', cursor: 'pointer' }}>
                      <Play size={13} /> {runningCode ? 'Running...' : 'Run Code'}
                    </button>
                    <button onClick={() => void runOrSubmitCode('SUBMIT')} disabled={runningCode} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', padding: '0.38rem 0.9rem', borderRadius: '6px', border: 'none', background: '#059669', color: '#FFFFFF', fontWeight: 600, fontSize: '0.78rem', cursor: 'pointer' }}>
                      <CheckCircle2 size={13} /> Submit
                    </button>
                  </div>
                </div>

                <textarea
                  value={draft.codeSubmission || ''}
                  onChange={(e) => setDrafts((prev) => ({ ...prev, [activeQuestion.id]: { ...draft, codeSubmission: e.target.value } }))}
                  onBlur={(e) => void saveAnswer(activeQuestion, { ...draft, codeSubmission: e.target.value, codeLanguage: draft.codeLanguage || 'JAVA' })}
                  spellCheck={false}
                  style={{ flex: 1, minHeight: '220px', resize: 'none', border: 'none', padding: '0.9rem', fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace', fontSize: '0.84rem', background: '#0F172A', color: '#E2E8F0', outline: 'none', lineHeight: 1.55 }}
                />

                {/* Results Console */}
                <div style={{ borderTop: '1px solid #334155', background: '#111827', color: '#E5E7EB', padding: '0.7rem 0.9rem', maxHeight: '190px', overflowY: 'auto', fontSize: '0.78rem' }}>
                  <div style={{ fontWeight: 700, marginBottom: '0.35rem', color: '#94A3B8' }}>Console & Test Results</div>
                  {!execResult ? (
                    <div style={{ color: '#64748B' }}>Click "Run Code" to test against sample cases, or "Submit" to evaluate against all hidden & sample cases.</div>
                  ) : (
                    <>
                      <div style={{ fontWeight: 700, color: execResult.status === 'ACCEPTED' ? '#34D399' : '#F87171', marginBottom: '0.3rem' }}>
                        {execResult.status} — {execResult.message}
                        {execResult.executionTimeMs != null && ` (${execResult.executionTimeMs}ms)`}
                      </div>
                      {execResult.stderr && execResult.stderr.trim() !== execResult.message.trim() && (
                        <pre style={{ margin: '0.3rem 0', background: '#1F2937', color: '#FCA5A5', padding: '0.45rem', borderRadius: '6px', whiteSpace: 'pre-wrap' }}>{execResult.stderr}</pre>
                      )}
                      {execResult.sampleResults.map((sr) => (
                        <div key={sr.caseNumber} style={{ marginTop: '0.35rem', background: '#1F2937', padding: '0.45rem', borderRadius: '6px' }}>
                          <strong style={{ color: sr.passed ? '#34D399' : '#F87171' }}>
                            Sample Case {sr.caseNumber}: {sr.passed ? 'PASSED' : 'FAILED'}
                          </strong>
                          <div style={{ fontSize: '0.72rem', color: '#CBD5E1', marginTop: '0.15rem' }}>
                            Expected: <code>{sr.expectedOutput}</code> · Got: <code>{sr.actualOutput}</code>
                          </div>
                        </div>
                      ))}
                    </>
                  )}
                </div>
              </>
            ) : activeQuestion.questionType === 'MCQ' ? (
              <div style={{ padding: '1.25rem', display: 'grid', gap: '0.55rem' }}>
                {mcqOptions.map((opt) => (
                  <label key={opt} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.65rem 0.85rem', borderRadius: '8px', border: draft.selectedOption === opt ? '1.5px solid #5B4FE9' : '1px solid #E2E8F0', background: draft.selectedOption === opt ? '#EEF2FF' : '#FFFFFF', cursor: 'pointer', fontSize: '0.875rem' }}>
                    <input type="radio" name={`q-${activeQuestion.id}`} checked={draft.selectedOption === opt} onChange={() => void saveAnswer(activeQuestion, { ...draft, selectedOption: opt })} />
                    <span>{opt}</span>
                  </label>
                ))}
              </div>
            ) : (
              <textarea
                value={draft.answerText || ''}
                onChange={(e) => setDrafts((prev) => ({ ...prev, [activeQuestion.id]: { ...draft, answerText: e.target.value } }))}
                onBlur={(e) => void saveAnswer(activeQuestion, { ...draft, answerText: e.target.value })}
                placeholder="Write your response here..."
                style={{ flex: 1, border: 'none', padding: '1rem', fontSize: '0.875rem', outline: 'none', resize: 'none' }}
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
};

const subTab = (active: boolean): React.CSSProperties => ({
  display: 'inline-flex',
  alignItems: 'center',
  gap: '0.25rem',
  padding: '0.3rem 0.65rem',
  borderRadius: '6px',
  border: 'none',
  background: active ? '#EEF2FF' : 'transparent',
  color: active ? '#4338CA' : '#64748B',
  fontWeight: 600,
  fontSize: '0.75rem',
  cursor: 'pointer',
});

const specBox: React.CSSProperties = {
  background: '#F8FAFC',
  border: '1px solid #E2E8F0',
  borderRadius: '8px',
  padding: '0.6rem 0.75rem',
  marginBottom: '0.55rem',
  fontSize: '0.8rem',
};
