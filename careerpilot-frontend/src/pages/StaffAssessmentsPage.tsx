import React, { useEffect, useState, useCallback, useRef } from 'react';
import axios from 'axios';
import { apiClient } from '../api/client';
import { StaffLayout } from '../components/StaffLayout';
import type {
  AssessmentSummary,
  AttemptDetail,
  CodingTestCase,
  CodeSubmissionHistoryItem,
  RoomSignal,
  StaffQuestion,
} from '../types/advanced';
import type { StaffStudentSummary } from '../types/staff';
import {
  Plus,
  Users,
  Eye,
  Send,
  AlertTriangle,
  CheckCircle2,
  Trash2,
  CalendarClock,
  Video,
  X,
  MessageSquare,
} from 'lucide-react';

function errMsg(err: unknown, fallback: string) {
  if (axios.isAxiosError<{ message?: string }>(err)) {
    return err.response?.data?.message || fallback;
  }
  return fallback;
}

const emptyTestCase = (sample: boolean): CodingTestCase => ({
  inputData: '',
  expectedOutput: '',
  sample,
  explanation: '',
});

export const StaffAssessmentsPage: React.FC = () => {
  const [assessments, setAssessments] = useState<AssessmentSummary[]>([]);
  const [students, setStudents] = useState<StaffStudentSummary[]>([]);
  const [selected, setSelected] = useState<AssessmentSummary | null>(null);
  const [questions, setQuestions] = useState<StaffQuestion[]>([]);
  const [attempts, setAttempts] = useState<AttemptDetail[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [createForm, setCreateForm] = useState({
    title: '',
    description: '',
    assessmentType: 'ASSESSMENT',
    roundType: 'CODING',
    instructions: '',
    evaluationCriteria: '',
    durationMinutes: 45,
    scheduledStart: '',
    scheduledEnd: '',
    proctoringEnabled: true,
    screenShareRequired: false,
    tabSwitchLimit: 3,
  });

  // Visual Question & Test-Case Builder (zero raw JSON required!)
  const [qForm, setQForm] = useState({
    questionType: 'CODING' as 'MCQ' | 'CODING' | 'SHORT_ANSWER' | 'BEHAVIORAL',
    title: '',
    questionText: '',
    inputFormat: '',
    outputFormat: '',
    constraintsText: '',
    timeLimitMs: 2000,
    memoryLimitMb: 256,
    topic: 'Arrays',
    marks: 10,
    correctAnswer: '',
    evaluationRubric: '',
  });
  const [mcqOptions, setMcqOptions] = useState<string[]>(['', '', '', '']);
  const [testCases, setTestCases] = useState<CodingTestCase[]>([emptyTestCase(true), emptyTestCase(false)]);
  const [showPreview, setShowPreview] = useState(false);

  const [assignStudentIds, setAssignStudentIds] = useState<number[]>([]);
  const [assignBatch, setAssignBatch] = useState('');

  // Reschedule modal
  const [rescheduleOpen, setRescheduleOpen] = useState(false);
  const [rescheduleStart, setRescheduleStart] = useState('');
  const [rescheduleEnd, setRescheduleEnd] = useState('');

  // Evaluation Modal with Rubric & Private Notes
  const [evaluating, setEvaluating] = useState<AttemptDetail | null>(null);
  const [evalScores, setEvalScores] = useState<Record<number, { score: number; feedback: string }>>({});
  const [overallFeedback, setOverallFeedback] = useState('');
  const [privateNotes, setPrivateNotes] = useState('');
  const [scoreApproach, setScoreApproach] = useState('');
  const [scoreCorrectness, setScoreCorrectness] = useState('');
  const [scoreEfficiency, setScoreEfficiency] = useState('');
  const [scoreCommunication, setScoreCommunication] = useState('');
  const [timeComplexity, setTimeComplexity] = useState('');
  const [spaceComplexity, setSpaceComplexity] = useState('');
  const [studentCodeSubs, setStudentCodeSubs] = useState<CodeSubmissionHistoryItem[]>([]);

  // Live Interview Monitor (WebRTC screen-share receiver + chat)
  const [liveAttempt, setLiveAttempt] = useState<AttemptDetail | null>(null);
  const [roomMessages, setRoomMessages] = useState<RoomSignal[]>([]);
  const [chatInput, setChatInput] = useState('');
  const remoteVideoRef = useRef<HTMLVideoElement | null>(null);
  const peerRef = useRef<RTCPeerConnection | null>(null);
  const cursorRef = useRef(0);

  const loadAll = useCallback(async () => {
    try {
      setLoading(true);
      const [aRes, sRes] = await Promise.all([
        apiClient.get<AssessmentSummary[]>('/staff/assessments'),
        apiClient.get<{ content: StaffStudentSummary[] }>('/staff/students?size=100'),
      ]);
      setAssessments(aRes.data);
      setStudents(sRes.data.content);
    } catch (err) {
      setError(errMsg(err, 'Failed to load assessments.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const selectAssessment = async (a: AssessmentSummary) => {
    setSelected(a);
    setError(null);
    setSuccess(null);
    try {
      const [qRes, attRes] = await Promise.all([
        apiClient.get<StaffQuestion[]>(`/staff/assessments/${a.id}/questions`),
        apiClient.get<AttemptDetail[]>(`/staff/assessments/${a.id}/attempts`),
      ]);
      setQuestions(qRes.data);
      setAttempts(attRes.data);
    } catch (err) {
      setError(errMsg(err, 'Failed to load assessment details.'));
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setError(null);
      const res = await apiClient.post<AssessmentSummary>('/staff/assessments', {
        ...createForm,
        durationMinutes: Number(createForm.durationMinutes),
        tabSwitchLimit: Number(createForm.tabSwitchLimit),
        scheduledStart: createForm.scheduledStart ? new Date(createForm.scheduledStart).toISOString() : undefined,
        scheduledEnd: createForm.scheduledEnd ? new Date(createForm.scheduledEnd).toISOString() : undefined,
      });
      setSuccess(`Created "${res.data.title}". Add questions using the visual builder below and assign students.`);
      setCreateForm({ ...createForm, title: '', description: '', instructions: '', evaluationCriteria: '', scheduledStart: '', scheduledEnd: '' });
      await loadAll();
      await selectAssessment(res.data);
    } catch (err) {
      setError(errMsg(err, 'Failed to create assessment.'));
    }
  };

  const handleAddQuestion = async (e: React.FormEvent) => {
    if (!selected) return;
    e.preventDefault();
    try {
      setError(null);
      const cleanedCases = qForm.questionType === 'CODING'
        ? testCases.filter((tc) => tc.inputData.trim() !== '' || tc.expectedOutput.trim() !== '')
        : [];
      const cleanedOptions = qForm.questionType === 'MCQ'
        ? mcqOptions.map((o) => o.trim()).filter(Boolean)
        : [];

      if (qForm.questionType === 'CODING' && cleanedCases.length === 0) {
        setError('Add at least one sample or hidden test case with input and expected output.');
        return;
      }

      await apiClient.post(`/staff/assessments/${selected.id}/questions`, {
        questionType: qForm.questionType,
        title: qForm.title.trim() || undefined,
        questionText: qForm.questionText.trim(),
        inputFormat: qForm.inputFormat.trim() || undefined,
        outputFormat: qForm.outputFormat.trim() || undefined,
        constraintsText: qForm.constraintsText.trim() || undefined,
        timeLimitMs: Number(qForm.timeLimitMs) || 2000,
        memoryLimitMb: Number(qForm.memoryLimitMb) || 256,
        topic: qForm.topic.trim() || undefined,
        marks: Number(qForm.marks),
        optionsJson: cleanedOptions.length > 0 ? JSON.stringify(cleanedOptions) : undefined,
        correctAnswer: qForm.questionType === 'MCQ' ? qForm.correctAnswer.trim() || undefined : undefined,
        testCases: cleanedCases.length > 0 ? cleanedCases : undefined,
        evaluationRubric: qForm.evaluationRubric.trim() || undefined,
      });
      setSuccess('Question added successfully!');
      setQForm({ ...qForm, title: '', questionText: '', inputFormat: '', outputFormat: '', constraintsText: '', correctAnswer: '', evaluationRubric: '' });
      setTestCases([emptyTestCase(true), emptyTestCase(false)]);
      setMcqOptions(['', '', '', '']);
      setShowPreview(false);
      await selectAssessment(selected);
      await loadAll();
    } catch (err) {
      setError(errMsg(err, 'Failed to add question.'));
    }
  };

  const handleAssign = async () => {
    if (!selected) return;
    try {
      setError(null);
      const res = await apiClient.post<{ assignedCount: number }>(`/staff/assessments/${selected.id}/assign`, {
        studentIds: assignStudentIds.length > 0 ? assignStudentIds : undefined,
        targetBatch: assignBatch.trim() || undefined,
      });
      setSuccess(`Assigned to ${res.data.assignedCount} student(s) and queued email notifications.`);
      await loadAll();
    } catch (err) {
      setError(errMsg(err, 'Failed to assign students.'));
    }
  };

  const handleStatusChange = async (nextStatus: AssessmentSummary['status']) => {
    if (!selected) return;
    try {
      const res = await apiClient.put<AssessmentSummary>(`/staff/assessments/${selected.id}/status`, { status: nextStatus });
      setSelected(res.data);
      setSuccess(`Status updated to ${nextStatus}.`);
      await loadAll();
    } catch (err) {
      setError(errMsg(err, 'Failed to update status.'));
    }
  };

  const handleReschedule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    try {
      const res = await apiClient.put<AssessmentSummary>(`/staff/assessments/${selected.id}/schedule`, {
        scheduledStart: rescheduleStart ? new Date(rescheduleStart).toISOString() : undefined,
        scheduledEnd: rescheduleEnd ? new Date(rescheduleEnd).toISOString() : undefined,
      });
      setSelected(res.data);
      setRescheduleOpen(false);
      setSuccess('Schedule updated and reschedule emails queued for assigned students.');
      await loadAll();
    } catch (err) {
      setError(errMsg(err, 'Failed to reschedule.'));
    }
  };

  const handlePublish = async () => {
    if (!selected) return;
    try {
      const res = await apiClient.post<{ studentsNotified: number }>(`/staff/assessments/${selected.id}/publish-results`);
      setSuccess(`Results published! Queued feedback emails for ${res.data.studentsNotified} student(s).`);
      await loadAll();
      await selectAssessment({ ...selected, resultsPublished: true, status: 'COMPLETED' });
    } catch (err) {
      setError(errMsg(err, 'Failed to publish results.'));
    }
  };

  const openEvaluation = async (attempt: AttemptDetail) => {
    setEvaluating(attempt);
    const next: Record<number, { score: number; feedback: string }> = {};
    attempt.answers.forEach((a) => {
      next[a.id] = { score: a.score ?? 0, feedback: a.staffFeedback ?? '' };
    });
    setEvalScores(next);
    setOverallFeedback(attempt.overallFeedback ?? '');
    setPrivateNotes(attempt.privateStaffNotes ?? '');
    setScoreApproach(attempt.scoreApproach != null ? String(attempt.scoreApproach) : '');
    setScoreCorrectness(attempt.scoreCorrectness != null ? String(attempt.scoreCorrectness) : '');
    setScoreEfficiency(attempt.scoreEfficiency != null ? String(attempt.scoreEfficiency) : '');
    setScoreCommunication(attempt.scoreCommunication != null ? String(attempt.scoreCommunication) : '');
    setTimeComplexity(attempt.timeComplexity ?? '');
    setSpaceComplexity(attempt.spaceComplexity ?? '');
    if (selected) {
      try {
        const subRes = await apiClient.get<CodeSubmissionHistoryItem[]>(
          `/staff/assessments/${selected.id}/students/${attempt.studentId}/code-submissions`
        );
        setStudentCodeSubs(subRes.data);
      } catch {
        setStudentCodeSubs([]);
      }
    }
  };

  const submitEvaluation = async () => {
    if (!evaluating || !selected) return;
    try {
      await apiClient.put(`/staff/assessments/attempts/${evaluating.id}/evaluate`, {
        overallFeedback,
        privateStaffNotes: privateNotes || undefined,
        scoreApproach: scoreApproach ? Number(scoreApproach) : undefined,
        scoreCorrectness: scoreCorrectness ? Number(scoreCorrectness) : undefined,
        scoreEfficiency: scoreEfficiency ? Number(scoreEfficiency) : undefined,
        scoreCommunication: scoreCommunication ? Number(scoreCommunication) : undefined,
        timeComplexity: timeComplexity || undefined,
        spaceComplexity: spaceComplexity || undefined,
        answers: evaluating.answers.filter((answer) => !answer.autoGraded).map((a) => ({
          answerId: a.id,
          score: Number(evalScores[a.id]?.score ?? 0),
          staffFeedback: evalScores[a.id]?.feedback || undefined,
        })),
      });
      setEvaluating(null);
      setSuccess('Evaluation, rubric scores, and private notes saved.');
      await selectAssessment(selected);
    } catch (err) {
      setError(errMsg(err, 'Failed to save evaluation.'));
    }
  };

  // WebRTC Live Screen-Share Observer + Chat Polling
  const closeLiveMonitor = () => {
    peerRef.current?.close();
    peerRef.current = null;
    setLiveAttempt(null);
    setRoomMessages([]);
    cursorRef.current = 0;
  };

  useEffect(() => {
    if (!liveAttempt) return;
    const pc = new RTCPeerConnection({ iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] });
    peerRef.current = pc;

    pc.ontrack = (ev) => {
      if (remoteVideoRef.current && ev.streams[0]) {
        remoteVideoRef.current.srcObject = ev.streams[0];
      }
    };
    pc.onicecandidate = (ev) => {
      if (ev.candidate) {
        void apiClient.post(`/interview-rooms/${liveAttempt.id}/signals`, {
          signalType: 'ICE',
          payload: JSON.stringify(ev.candidate),
        });
      }
    };

    const interval = setInterval(async () => {
      try {
        const res = await apiClient.get<RoomSignal[]>(
          `/interview-rooms/${liveAttempt.id}/signals?afterId=${cursorRef.current}`
        );
        for (const sig of res.data) {
          cursorRef.current = Math.max(cursorRef.current, sig.id);
          if (sig.signalType === 'CHAT') {
            setRoomMessages((prev) => [...prev, sig]);
          } else if (sig.signalType === 'OFFER' && sig.senderRole === 'STUDENT') {
            const desc = JSON.parse(sig.payload) as RTCSessionDescriptionInit;
            await pc.setRemoteDescription(new RTCSessionDescription(desc));
            const answer = await pc.createAnswer();
            await pc.setLocalDescription(answer);
            await apiClient.post(`/interview-rooms/${liveAttempt.id}/signals`, {
              signalType: 'ANSWER',
              payload: JSON.stringify(answer),
            });
          } else if (sig.signalType === 'ICE' && sig.senderRole === 'STUDENT') {
            const cand = JSON.parse(sig.payload) as RTCIceCandidateInit;
            await pc.addIceCandidate(new RTCIceCandidate(cand));
          }
        }
      } catch {
        // transient polling error ignored
      }
    }, 1500);

    return () => {
      clearInterval(interval);
      pc.close();
      peerRef.current = null;
    };
  }, [liveAttempt]);

  const sendRoomChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!liveAttempt || !chatInput.trim()) return;
    await apiClient.post(`/interview-rooms/${liveAttempt.id}/signals`, {
      signalType: 'CHAT',
      payload: chatInput.trim(),
    });
    setChatInput('');
  };

  return (
    <StaffLayout>
      <div style={{ maxWidth: '1280px', margin: '0 auto' }}>
        <div style={{ marginBottom: '1.25rem' }}>
          <h1 style={{ fontSize: 'clamp(1.375rem, 2vw, 1.75rem)', fontWeight: 700, color: '#18181B', margin: 0 }}>
            Mock Interviews & Coding Assessments
          </h1>
          <p style={{ margin: '0.25rem 0 0', color: '#52525B', fontSize: '0.875rem' }}>
            Visual question & test-case builder (sample vs hidden), scheduling with email alerts, live screen-share monitoring, and rubric evaluations.
          </p>
        </div>

        {error && <div role="alert" style={alertStyle('#FEF2F2', '#B91C1C')}>{error}</div>}
        {success && <div role="status" style={alertStyle('#ECFDF5', '#047857')}>{success}</div>}

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '1.25rem', marginBottom: '1.5rem' }}>
          <form onSubmit={handleCreate} style={cardStyle}>
            <h2 style={{ margin: '0 0 0.9rem', fontSize: '1rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <Plus size={16} color="#5B4FE9" /> Create Session / Assessment
            </h2>
            <div style={{ display: 'grid', gap: '0.6rem' }}>
              <input required placeholder="Title (e.g. Live Coding Round — Arrays & DP)" value={createForm.title} onChange={(e) => setCreateForm({ ...createForm, title: e.target.value })} style={inp} />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.5rem' }}>
                <select value={createForm.assessmentType} onChange={(e) => setCreateForm({ ...createForm, assessmentType: e.target.value })} style={inp}>
                  <option value="ASSESSMENT">Assessment</option>
                  <option value="MOCK_INTERVIEW">Mock Interview</option>
                </select>
                <select value={createForm.roundType} onChange={(e) => setCreateForm({ ...createForm, roundType: e.target.value })} style={inp}>
                  <option value="CODING">Coding</option>
                  <option value="TECHNICAL">Technical</option>
                  <option value="APTITUDE">Aptitude</option>
                  <option value="HR">HR</option>
                </select>
                <input type="number" min={5} value={createForm.durationMinutes} onChange={(e) => setCreateForm({ ...createForm, durationMinutes: Number(e.target.value) })} placeholder="Minutes" style={inp} />
              </div>
              <textarea rows={2} placeholder="Description & instructions for students" value={createForm.instructions} onChange={(e) => setCreateForm({ ...createForm, instructions: e.target.value })} style={inp} />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                <label style={lbl}>Start Window <input type="datetime-local" value={createForm.scheduledStart} onChange={(e) => setCreateForm({ ...createForm, scheduledStart: e.target.value })} style={inp} /></label>
                <label style={lbl}>End Window <input type="datetime-local" value={createForm.scheduledEnd} onChange={(e) => setCreateForm({ ...createForm, scheduledEnd: e.target.value })} style={inp} /></label>
              </div>
              <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', fontSize: '0.78rem', alignItems: 'center' }}>
                <label style={{ display: 'inline-flex', gap: '0.3rem', alignItems: 'center' }}>
                  <input type="checkbox" checked={createForm.proctoringEnabled} onChange={(e) => setCreateForm({ ...createForm, proctoringEnabled: e.target.checked })} /> Proctoring
                </label>
                <label style={{ display: 'inline-flex', gap: '0.3rem', alignItems: 'center' }}>
                  <input type="checkbox" checked={createForm.screenShareRequired} onChange={(e) => setCreateForm({ ...createForm, screenShareRequired: e.target.checked })} /> Screen Share
                </label>
                <label style={{ display: 'inline-flex', gap: '0.3rem', alignItems: 'center' }}>
                  Tab Limit: <input type="number" min={1} max={20} value={createForm.tabSwitchLimit} onChange={(e) => setCreateForm({ ...createForm, tabSwitchLimit: Number(e.target.value) })} style={{ width: '54px', padding: '0.2rem', borderRadius: '6px', border: '1px solid #CBD5E1' }} />
                </label>
              </div>
              <button type="submit" style={primaryBtn}>Create</button>
            </div>
          </form>

          <div style={cardStyle}>
            <h2 style={{ margin: '0 0 0.9rem', fontSize: '1rem', fontWeight: 700 }}>Your Sessions ({assessments.length})</h2>
            {loading ? (
              <div style={{ color: '#64748B', fontSize: '0.875rem' }}>Loading...</div>
            ) : assessments.length === 0 ? (
              <div style={{ color: '#64748B', fontSize: '0.875rem' }}>No sessions created yet.</div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', maxHeight: '340px', overflowY: 'auto' }}>
                {assessments.map((a) => (
                  <button
                    key={a.id}
                    onClick={() => void selectAssessment(a)}
                    style={{
                      textAlign: 'left',
                      background: selected?.id === a.id ? '#EEF2FF' : '#F8FAFC',
                      border: selected?.id === a.id ? '1.5px solid #5B4FE9' : '1px solid #E2E8F0',
                      borderRadius: '10px',
                      padding: '0.65rem 0.85rem',
                      cursor: 'pointer',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <strong style={{ fontSize: '0.875rem', color: '#0F172A' }}>{a.title}</strong>
                      <span style={{ fontSize: '0.68rem', fontWeight: 700, color: '#4338CA' }}>{a.status}</span>
                    </div>
                    <div style={{ fontSize: '0.72rem', color: '#64748B', marginTop: '0.15rem' }}>
                      {a.assessmentType.replace('_', ' ')} · {a.roundType} · {a.durationMinutes}m · {a.questionCount} Qs · {a.assignedCount} assigned
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {selected && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div style={cardStyle}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1rem' }}>
                <div>
                  <h2 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 700 }}>{selected.title}</h2>
                  <p style={{ margin: '0.2rem 0 0', fontSize: '0.78rem', color: '#64748B' }}>
                    {selected.assessmentType} · {selected.roundType} · {selected.totalMarks} marks · {selected.resultsPublished ? 'Results Published' : 'Results Hidden'}
                  </p>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
                  <button type="button" onClick={() => setRescheduleOpen(true)} style={{ ...miniBtn, padding: '0.4rem 0.7rem' }}>
                    <CalendarClock size={13} /> Reschedule
                  </button>
                  <select value={selected.status} onChange={(e) => void handleStatusChange(e.target.value as AssessmentSummary['status'])} style={{ ...inp, width: 'auto' }}>
                    <option value="DRAFT">DRAFT</option>
                    <option value="SCHEDULED">SCHEDULED</option>
                    <option value="LIVE">LIVE</option>
                    <option value="COMPLETED">COMPLETED</option>
                    <option value="ARCHIVED">ARCHIVED</option>
                  </select>
                  <button onClick={() => void handlePublish()} style={{ ...primaryBtn, background: '#059669', display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                    <Send size={14} /> Publish Feedback
                  </button>
                </div>
              </div>

              {/* Assign Students */}
              <div style={{ background: '#F8FAFC', padding: '0.85rem', borderRadius: '10px', border: '1px solid #E2E8F0', marginBottom: '1.25rem' }}>
                <div style={{ fontWeight: 600, fontSize: '0.8rem', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                  <Users size={14} /> Assign Supervised Students (emails sent automatically after save)
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.5rem' }}>
                  <input placeholder="Batch year (optional, e.g. 2026)" value={assignBatch} onChange={(e) => setAssignBatch(e.target.value)} style={{ ...inp, width: '210px' }} />
                  <button onClick={() => void handleAssign()} style={primaryBtn}>Assign & Notify</button>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
                  {students.map((st) => (
                    <label key={st.studentId} style={{ fontSize: '0.75rem', background: '#FFFFFF', border: '1px solid #CBD5E1', borderRadius: '999px', padding: '0.2rem 0.6rem', display: 'inline-flex', alignItems: 'center', gap: '0.3rem', cursor: 'pointer' }}>
                      <input
                        type="checkbox"
                        checked={assignStudentIds.includes(st.studentId)}
                        onChange={(e) => setAssignStudentIds((prev) => e.target.checked ? [...prev, st.studentId] : prev.filter((id) => id !== st.studentId))}
                      />
                      {st.name}
                    </label>
                  ))}
                </div>
              </div>

              {/* Visual Coding / Question Builder (No Raw JSON!) */}
              <form onSubmit={handleAddQuestion} style={{ display: 'grid', gap: '0.65rem', background: '#FAFBFF', border: '1px solid #DDE3F5', borderRadius: '12px', padding: '1rem', marginBottom: '1rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <strong style={{ fontSize: '0.9rem', color: '#1E1B4B' }}>Add Question ({questions.length} added)</strong>
                  <button type="button" onClick={() => setShowPreview((v) => !v)} style={miniBtn}>
                    <Eye size={12} /> {showPreview ? 'Hide Preview' : 'Preview Student View'}
                  </button>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '0.5rem' }}>
                  <select value={qForm.questionType} onChange={(e) => setQForm({ ...qForm, questionType: e.target.value as typeof qForm.questionType })} style={inp}>
                    <option value="CODING">Coding Problem</option>
                    <option value="MCQ">MCQ</option>
                    <option value="SHORT_ANSWER">Short Answer</option>
                    <option value="BEHAVIORAL">Behavioral / HR</option>
                  </select>
                  <input placeholder="Topic (e.g. Arrays, DP)" value={qForm.topic} onChange={(e) => setQForm({ ...qForm, topic: e.target.value })} style={inp} />
                  <input type="number" min={0} value={qForm.marks} onChange={(e) => setQForm({ ...qForm, marks: Number(e.target.value) })} placeholder="Marks" style={inp} />
                  {qForm.questionType === 'CODING' && (
                    <>
                      <input type="number" min={500} value={qForm.timeLimitMs} onChange={(e) => setQForm({ ...qForm, timeLimitMs: Number(e.target.value) })} placeholder="Time limit (ms)" style={inp} />
                      <input type="number" min={32} value={qForm.memoryLimitMb} onChange={(e) => setQForm({ ...qForm, memoryLimitMb: Number(e.target.value) })} placeholder="Memory (MB)" style={inp} />
                    </>
                  )}
                </div>

                {qForm.questionType === 'CODING' && (
                  <input placeholder="Question Title (e.g. Two Sum)" value={qForm.title} onChange={(e) => setQForm({ ...qForm, title: e.target.value })} style={inp} />
                )}
                <textarea required rows={3} placeholder="Problem description / question text" value={qForm.questionText} onChange={(e) => setQForm({ ...qForm, questionText: e.target.value })} style={inp} />

                {qForm.questionType === 'CODING' && (
                  <>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                      <textarea rows={2} placeholder="Input format (e.g. First line N, second line N integers)" value={qForm.inputFormat} onChange={(e) => setQForm({ ...qForm, inputFormat: e.target.value })} style={inp} />
                      <textarea rows={2} placeholder="Output format (e.g. Print a single integer)" value={qForm.outputFormat} onChange={(e) => setQForm({ ...qForm, outputFormat: e.target.value })} style={inp} />
                    </div>
                    <textarea rows={2} placeholder="Constraints (e.g. 1 <= N <= 10^5, -10^9 <= A[i] <= 10^9)" value={qForm.constraintsText} onChange={(e) => setQForm({ ...qForm, constraintsText: e.target.value })} style={inp} />

                    {/* Visual Test-Case Builder */}
                    <div style={{ borderTop: '1px solid #E2E8F0', paddingTop: '0.65rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                        <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#1E293B' }}>
                          Test Cases (Sample cases are visible to students; Hidden cases stay strictly on backend)
                        </span>
                        <div style={{ display: 'flex', gap: '0.4rem' }}>
                          <button type="button" onClick={() => setTestCases((p) => [...p, emptyTestCase(true)])} style={miniBtn}>
                            <Plus size={11} /> Sample Case
                          </button>
                          <button type="button" onClick={() => setTestCases((p) => [...p, emptyTestCase(false)])} style={{ ...miniBtn, background: '#FEF2F2', color: '#B91C1C', borderColor: '#FECACA' }}>
                            <Plus size={11} /> Hidden Case
                          </button>
                        </div>
                      </div>

                      <div style={{ display: 'grid', gap: '0.55rem' }}>
                        {testCases.map((tc, idx) => (
                          <div key={idx} style={{ background: '#FFFFFF', border: `1px solid ${tc.sample ? '#A7F3D0' : '#FECACA'}`, borderRadius: '8px', padding: '0.65rem' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                              <span style={{ fontSize: '0.7rem', fontWeight: 700, padding: '0.15rem 0.5rem', borderRadius: '999px', background: tc.sample ? '#ECFDF5' : '#FEF2F2', color: tc.sample ? '#047857' : '#B91C1C' }}>
                                {tc.sample ? `SAMPLE #${idx + 1} (Visible)` : `HIDDEN #${idx + 1} (Private)`}
                              </span>
                              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                                <label style={{ fontSize: '0.72rem', display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                                  <input type="checkbox" checked={tc.sample} onChange={(e) => setTestCases((prev) => prev.map((item, i) => i === idx ? { ...item, sample: e.target.checked } : item))} />
                                  Visible Sample
                                </label>
                                {testCases.length > 1 && (
                                  <button type="button" onClick={() => setTestCases((prev) => prev.filter((_, i) => i !== idx))} style={{ background: 'none', border: 'none', color: '#B91C1C', cursor: 'pointer' }} aria-label="Remove test case">
                                    <Trash2 size={14} />
                                  </button>
                                )}
                              </div>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                              <textarea rows={2} placeholder="Input (stdin)" value={tc.inputData} onChange={(e) => setTestCases((prev) => prev.map((item, i) => i === idx ? { ...item, inputData: e.target.value } : item))} style={{ ...inp, fontFamily: 'monospace', fontSize: '0.76rem' }} />
                              <textarea rows={2} placeholder="Expected output (stdout)" value={tc.expectedOutput} onChange={(e) => setTestCases((prev) => prev.map((item, i) => i === idx ? { ...item, expectedOutput: e.target.value } : item))} style={{ ...inp, fontFamily: 'monospace', fontSize: '0.76rem' }} />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </>
                )}

                {qForm.questionType === 'MCQ' && (
                  <div style={{ display: 'grid', gap: '0.45rem' }}>
                    <div style={{ fontSize: '0.78rem', fontWeight: 600 }}>Options & Correct Answer</div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.45rem' }}>
                      {mcqOptions.map((opt, idx) => (
                        <input key={idx} placeholder={`Option ${idx + 1}`} value={opt} onChange={(e) => setMcqOptions((prev) => prev.map((o, i) => i === idx ? e.target.value : o))} style={inp} />
                      ))}
                    </div>
                    <input placeholder="Exact text of correct option" value={qForm.correctAnswer} onChange={(e) => setQForm({ ...qForm, correctAnswer: e.target.value })} style={inp} />
                  </div>
                )}

                {showPreview && (
                  <div style={{ background: '#FFFFFF', border: '1px dashed #5B4FE9', borderRadius: '8px', padding: '0.85rem', fontSize: '0.8125rem' }}>
                    <div style={{ fontSize: '0.7rem', fontWeight: 700, color: '#5B4FE9', marginBottom: '0.3rem' }}>STUDENT PREVIEW (Hidden test cases excluded)</div>
                    <strong>{qForm.title || 'Untitled Question'}</strong> ({qForm.marks} marks · {qForm.topic})
                    <p style={{ whiteSpace: 'pre-wrap', margin: '0.35rem 0' }}>{qForm.questionText}</p>
                    {qForm.constraintsText && <div style={{ fontSize: '0.76rem', color: '#475569' }}><strong>Constraints:</strong> {qForm.constraintsText}</div>}
                    {qForm.questionType === 'CODING' && testCases.filter((tc) => tc.sample).map((tc, i) => (
                      <div key={i} style={{ marginTop: '0.4rem', background: '#F8FAFC', padding: '0.45rem', borderRadius: '6px', fontFamily: 'monospace', fontSize: '0.74rem' }}>
                        <div><strong>Sample {i + 1} Input:</strong> {tc.inputData}</div>
                        <div><strong>Expected:</strong> {tc.expectedOutput}</div>
                      </div>
                    ))}
                  </div>
                )}

                <button type="submit" style={{ ...primaryBtn, justifySelf: 'start' }}>Save Question</button>
              </form>

              {questions.length > 0 && (
                <div style={{ display: 'grid', gap: '0.45rem' }}>
                  {questions.map((q) => {
                    const sampleCount = (q.testCases ?? []).filter((t) => t.sample).length;
                    const hiddenCount = (q.testCases ?? []).filter((t) => !t.sample).length;
                    return (
                      <div key={q.id} style={{ padding: '0.6rem 0.8rem', background: '#F8FAFC', borderRadius: '8px', fontSize: '0.8rem', border: '1px solid #E2E8F0' }}>
                        <strong>Q{q.sequenceNo} [{q.questionType}] {q.title ? `— ${q.title}` : ''} ({q.marks}m)</strong>
                        {q.questionType === 'CODING' && (
                          <span style={{ marginLeft: '0.5rem', fontSize: '0.7rem', color: '#475569' }}>
                            ({sampleCount} sample / {hiddenCount} hidden · {q.timeLimitMs ?? 2000}ms · {q.memoryLimitMb ?? 256}MB)
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Attempts & Live Room Monitor */}
            <div style={cardStyle}>
              <h3 style={{ margin: '0 0 0.75rem', fontSize: '1rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <Eye size={16} color="#5B4FE9" /> Student Attempts, Live Monitoring & Evaluation ({attempts.length})
              </h3>
              {attempts.length === 0 ? (
                <div style={{ color: '#64748B', fontSize: '0.875rem' }}>No student attempts yet.</div>
              ) : (
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8rem' }}>
                    <thead>
                      <tr style={{ background: '#F8FAFC', textAlign: 'left', color: '#475569' }}>
                        <th style={th}>Student</th>
                        <th style={th}>Status</th>
                        <th style={th}>Consent</th>
                        <th style={th}>Tab Switches</th>
                        <th style={th}>Alerts</th>
                        <th style={th}>Score</th>
                        <th style={th}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {attempts.map((att) => (
                        <tr key={att.id} style={{ borderTop: '1px solid #E2E8F0' }}>
                          <td style={td}><strong>{att.studentName}</strong><br /><span style={{ fontSize: '0.7rem', color: '#64748B' }}>{att.studentEmail}</span></td>
                          <td style={td}>
                            {att.answers.length > 0 && att.answers.every((answer) => answer.autoGraded)
                              ? 'AUTO-GRADED'
                              : att.status}
                          </td>
                          <td style={td}>{att.proctoringConsentGiven ? <CheckCircle2 size={14} color="#059669" /> : '-'} {att.screenShareConsented ? '(Screen)' : ''}</td>
                          <td style={{ ...td, color: att.tabSwitchCount > 0 ? '#DC2626' : '#334155', fontWeight: att.tabSwitchCount > 0 ? 700 : 400 }}>{att.tabSwitchCount}</td>
                          <td style={td}>{att.suspiciousEventsCount > 0 ? <span style={{ color: '#B45309', display: 'inline-flex', alignItems: 'center', gap: '0.2rem' }}><AlertTriangle size={13} /> {att.suspiciousEventsCount}</span> : '0'}</td>
                          <td style={td}>{att.totalScore ?? 0} / {att.totalMarks}</td>
                          <td style={td}>
                            <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
                              <button onClick={() => setLiveAttempt(att)} style={{ ...miniBtn, color: '#047857', borderColor: '#A7F3D0', background: '#ECFDF5' }}>
                                <Video size={12} /> Live Room
                              </button>
                              {att.status !== 'IN_PROGRESS' && att.answers.some((answer) => !answer.autoGraded) && (
                                <button onClick={() => void openEvaluation(att)} style={{ ...miniBtn, color: '#4338CA', borderColor: '#C7D2FE', background: '#EEF2FF' }}>
                                  Review
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Reschedule Modal */}
        {rescheduleOpen && selected && (
          <div style={modalBackdrop}>
            <form onSubmit={handleReschedule} style={{ ...modalBox, maxWidth: '460px', display: 'grid', gap: '0.75rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h2 style={{ margin: 0, fontSize: '1.05rem' }}>Reschedule "{selected.title}"</h2>
                <button type="button" onClick={() => setRescheduleOpen(false)} style={miniBtn}><X size={14} /></button>
              </div>
              <p style={{ margin: 0, fontSize: '0.78rem', color: '#64748B' }}>Assigned students will automatically receive a reschedule email with the new time and join link.</p>
              <label style={lbl}>New Start Time <input type="datetime-local" required value={rescheduleStart} onChange={(e) => setRescheduleStart(e.target.value)} style={inp} /></label>
              <label style={lbl}>New End Time <input type="datetime-local" value={rescheduleEnd} onChange={(e) => setRescheduleEnd(e.target.value)} style={inp} /></label>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                <button type="button" onClick={() => setRescheduleOpen(false)} style={miniBtn}>Cancel</button>
                <button type="submit" style={primaryBtn}>Save & Notify Students</button>
              </div>
            </form>
          </div>
        )}

        {/* Live Interview Monitor Modal */}
        {liveAttempt && (
          <div style={modalBackdrop}>
            <div style={{ ...modalBox, maxWidth: '960px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                <h2 style={{ margin: 0, fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <Video size={18} color="#059669" /> Live Room — {liveAttempt.studentName} ({liveAttempt.status})
                </h2>
                <button onClick={closeLiveMonitor} style={miniBtn}><X size={14} /> Close</button>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1.6fr 1fr', gap: '1rem' }}>
                <div style={{ background: '#0F172A', borderRadius: '10px', minHeight: '280px', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', position: 'relative' }}>
                  <video ref={remoteVideoRef} autoPlay playsInline style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                  <span style={{ position: 'absolute', bottom: '8px', left: '10px', fontSize: '0.7rem', color: '#E2E8F0', background: 'rgba(15,23,42,0.7)', padding: '0.2rem 0.5rem', borderRadius: '6px' }}>
                    WebRTC Screen Share Feed (appears when student shares screen with consent)
                  </span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '0.75rem', height: '300px' }}>
                  <div style={{ fontWeight: 700, fontSize: '0.8rem', marginBottom: '0.4rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                    <MessageSquare size={14} color="#5B4FE9" /> Live Chat
                  </div>
                  <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.4rem', marginBottom: '0.5rem' }}>
                    {roomMessages.map((m) => (
                      <div key={m.id} style={{ background: m.senderRole === 'STUDENT' ? '#F1F5F9' : '#EEF2FF', padding: '0.4rem 0.6rem', borderRadius: '8px', fontSize: '0.78rem' }}>
                        <strong>{m.senderName}:</strong> {m.payload}
                      </div>
                    ))}
                  </div>
                  <form onSubmit={sendRoomChat} style={{ display: 'flex', gap: '0.4rem' }}>
                    <input value={chatInput} onChange={(e) => setChatInput(e.target.value)} placeholder="Message student..." style={inp} />
                    <button type="submit" style={primaryBtn}>Send</button>
                  </form>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Evaluation Modal with Rubric & Private Staff Notes */}
        {evaluating && (
          <div style={modalBackdrop}>
            <div style={{ ...modalBox, maxWidth: '800px' }}>
              <h2 style={{ margin: '0 0 0.75rem', fontSize: '1.15rem' }}>Evaluate — {evaluating.studentName}</h2>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '0.5rem', background: '#F8FAFC', padding: '0.75rem', borderRadius: '8px', border: '1px solid #E2E8F0', marginBottom: '0.85rem' }}>
                <label style={lbl}>Approach (0-10) <input type="number" min={0} max={10} step="0.5" value={scoreApproach} onChange={(e) => setScoreApproach(e.target.value)} style={inp} /></label>
                <label style={lbl}>Correctness (0-10) <input type="number" min={0} max={10} step="0.5" value={scoreCorrectness} onChange={(e) => setScoreCorrectness(e.target.value)} style={inp} /></label>
                <label style={lbl}>Efficiency (0-10) <input type="number" min={0} max={10} step="0.5" value={scoreEfficiency} onChange={(e) => setScoreEfficiency(e.target.value)} style={inp} /></label>
                <label style={lbl}>Communication (0-10) <input type="number" min={0} max={10} step="0.5" value={scoreCommunication} onChange={(e) => setScoreCommunication(e.target.value)} style={inp} /></label>
                <label style={lbl}>Time Complexity <input placeholder="e.g. O(N)" value={timeComplexity} onChange={(e) => setTimeComplexity(e.target.value)} style={inp} /></label>
                <label style={lbl}>Space Complexity <input placeholder="e.g. O(1)" value={spaceComplexity} onChange={(e) => setSpaceComplexity(e.target.value)} style={inp} /></label>
              </div>

              {studentCodeSubs.length > 0 && (
                <div style={{ marginBottom: '0.85rem', fontSize: '0.76rem' }}>
                  <strong>Compiler Submission History ({studentCodeSubs.length}):</strong>{' '}
                  {studentCodeSubs.slice(0, 5).map((s) => `${s.language} ${s.submissionMode}: ${s.status} (${s.passedCount}/${s.totalCount})`).join(' · ')}
                </div>
              )}

              <div style={{ display: 'grid', gap: '0.65rem', marginBottom: '0.85rem' }}>
                {evaluating.answers.filter((answer) => !answer.autoGraded).map((a) => (
                  <div key={a.id} style={{ border: '1px solid #E2E8F0', borderRadius: '8px', padding: '0.7rem', fontSize: '0.8rem' }}>
                    <div style={{ fontWeight: 600 }}>{a.questionText} ({a.maxMarks} marks)</div>
                    <pre style={{ margin: '0.35rem 0', background: '#F8FAFC', padding: '0.5rem', borderRadius: '6px', whiteSpace: 'pre-wrap', fontSize: '0.75rem' }}>
                      {a.selectedOption || a.answerText || a.codeSubmission || '(no response)'}
                    </pre>
                    <div style={{ display: 'grid', gridTemplateColumns: '100px 1fr', gap: '0.5rem' }}>
                      <input type="number" min={0} max={a.maxMarks} step="0.5" value={evalScores[a.id]?.score ?? 0} onChange={(e) => setEvalScores({ ...evalScores, [a.id]: { ...evalScores[a.id], score: Number(e.target.value) } })} style={inp} />
                      <input placeholder="Question feedback (visible after publish)" value={evalScores[a.id]?.feedback ?? ''} onChange={(e) => setEvalScores({ ...evalScores, [a.id]: { ...evalScores[a.id], feedback: e.target.value } })} style={inp} />
                    </div>
                  </div>
                ))}
              </div>

              <label style={{ ...lbl, marginBottom: '0.6rem' }}>Overall Feedback (sent to student when published)
                <textarea rows={2} value={overallFeedback} onChange={(e) => setOverallFeedback(e.target.value)} style={inp} />
              </label>
              <label style={{ ...lbl, marginBottom: '0.85rem' }}>Private Staff Notes (NEVER shown to student)
                <textarea rows={2} value={privateNotes} onChange={(e) => setPrivateNotes(e.target.value)} style={{ ...inp, background: '#FFFBEB' }} />
              </label>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                <button onClick={() => setEvaluating(null)} style={miniBtn}>Cancel</button>
                <button onClick={() => void submitEvaluation()} style={primaryBtn}>Save Evaluation</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </StaffLayout>
  );
};

const cardStyle: React.CSSProperties = { background: '#FFFFFF', border: '1px solid #E6E8F0', borderRadius: '14px', padding: '1.25rem' };
const inp: React.CSSProperties = { width: '100%', padding: '0.45rem 0.65rem', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '0.8125rem' };
const lbl: React.CSSProperties = { fontSize: '0.72rem', fontWeight: 600, color: '#334155', display: 'grid', gap: '0.2rem' };
const primaryBtn: React.CSSProperties = { background: '#5B4FE9', color: '#FFFFFF', border: 'none', borderRadius: '8px', padding: '0.48rem 0.95rem', fontWeight: 600, fontSize: '0.8125rem', cursor: 'pointer' };
const miniBtn: React.CSSProperties = { display: 'inline-flex', alignItems: 'center', gap: '0.25rem', padding: '0.28rem 0.55rem', borderRadius: '6px', border: '1px solid #CBD5E1', background: '#FFFFFF', color: '#1E293B', fontSize: '0.72rem', fontWeight: 600, cursor: 'pointer' };
const alertStyle = (bg: string, color: string): React.CSSProperties => ({ background: bg, color, padding: '0.65rem 0.9rem', borderRadius: '8px', marginBottom: '1rem', fontSize: '0.85rem' });
const th: React.CSSProperties = { padding: '0.6rem 0.7rem', fontWeight: 600 };
const td: React.CSSProperties = { padding: '0.6rem 0.7rem', color: '#334155' };
const modalBackdrop: React.CSSProperties = { position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.55)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem', zIndex: 60 };
const modalBox: React.CSSProperties = { background: '#FFFFFF', borderRadius: '14px', width: '100%', maxHeight: '90vh', overflowY: 'auto', padding: '1.35rem' };
