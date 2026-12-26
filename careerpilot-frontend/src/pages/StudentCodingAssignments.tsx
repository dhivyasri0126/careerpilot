import React, { useEffect, useState } from 'react';
import { apiClient } from '../api/client';
import type { StudentAssignment } from '../types/staff';
import {
  Code2,
  Calendar,
  ExternalLink,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Send,
  X,
  AlertCircle,
} from 'lucide-react';

export const StudentCodingAssignments: React.FC = () => {
  const [assignments, setAssignments] = useState<StudentAssignment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Submission Modal
  const [submitModalOpen, setSubmitModalOpen] = useState(false);
  const [selectedAssignment, setSelectedAssignment] = useState<StudentAssignment | null>(null);
  const [submissionUrl, setSubmissionUrl] = useState('');
<<<<<<< HEAD
=======
  const [solutionText, setSolutionText] = useState('');
>>>>>>> divya/main
  const [notesOrEvidence, setNotesOrEvidence] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const fetchAssignments = async () => {
    try {
      setLoading(true);
      const res = await apiClient.get<StudentAssignment[]>('/students/assignments');
      setAssignments(res.data);
      setError(null);
    } catch (err: unknown) {
      console.error('Failed to load assignments', err);
      setError('Failed to fetch assigned coding tasks.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAssignments();
  }, []);

  const openSubmitModal = (assignment: StudentAssignment) => {
    setSelectedAssignment(assignment);
    setSubmissionUrl(assignment.latestSubmissionUrl || '');
<<<<<<< HEAD
=======
    setSolutionText(assignment.latestSolutionText || '');
>>>>>>> divya/main
    setNotesOrEvidence(assignment.latestNotesOrEvidence || '');
    setModalError(null);
    setSubmitModalOpen(true);
  };

  const handleSolutionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAssignment) return;
    setModalError(null);

    const trimmedUrl = submissionUrl.trim();
<<<<<<< HEAD
    if (!trimmedUrl.startsWith('https://')) {
=======
    const trimmedSolution = solutionText.trim();
    if (!trimmedUrl && !trimmedSolution) {
      setModalError('Provide a submission HTTPS link or paste your solution/code below.');
      return;
    }
    if (trimmedUrl && !trimmedUrl.startsWith('https://')) {
>>>>>>> divya/main
      setModalError('Submission URL must use HTTPS (e.g. https://leetcode.com/submissions/detail/... or your public repo link)');
      return;
    }

    try {
      setSubmitting(true);
      await apiClient.post(`/students/assignments/${selectedAssignment.id}/submit`, {
<<<<<<< HEAD
        submissionUrl: trimmedUrl,
=======
        submissionUrl: trimmedUrl || undefined,
        solutionText: trimmedSolution || undefined,
>>>>>>> divya/main
        notesOrEvidence: notesOrEvidence.trim() || undefined,
      });

      setSubmitModalOpen(false);
      setSuccessMsg('Assignment submitted successfully! Your coordinator will review it.');
      fetchAssignments();
      setTimeout(() => setSuccessMsg(null), 4000);
    } catch (err: unknown) {
      console.error('Failed to submit assignment', err);
      const apiErr = err as { response?: { data?: { message?: string } } };
      setModalError(apiErr.response?.data?.message || 'Failed to submit problem solution.');
    } finally {
      setSubmitting(false);
    }
  };

  const renderStatusBadge = (status: string) => {
    switch (status) {
      case 'APPROVED':
        return (
          <span style={badge('var(--color-success-50, #ECFDF5)', 'var(--color-success-700, #047857)')}>
            <CheckCircle2 size={12} style={{ marginRight: '4px' }} /> Approved
          </span>
        );
      case 'SUBMITTED':
        return (
          <span style={badge('var(--color-primary-50, #EEF4FF)', 'var(--color-primary-700, #1E40AF)')}>
            <Clock size={12} style={{ marginRight: '4px' }} /> Submitted
          </span>
        );
      case 'NEEDS_CORRECTION':
        return (
          <span style={badge('var(--color-danger-50, #FEF2F2)', 'var(--color-danger-700, #B91C1C)')}>
            <AlertTriangle size={12} style={{ marginRight: '4px' }} /> Needs Fix
          </span>
        );
      case 'OVERDUE':
        return (
          <span style={badge('var(--color-danger-50, #FEF2F2)', 'var(--color-danger-700, #B91C1C)')}>
            <AlertCircle size={12} style={{ marginRight: '4px' }} /> Overdue
          </span>
        );
      default:
        return (
          <span style={badge('var(--color-neutral-100, #F4F4F5)', 'var(--color-neutral-700, #3F3F46)')}>
            Assigned
          </span>
        );
    }
  };

  return (
    <div className="cp-container" style={{ margin: '1.5rem auto 3rem auto', maxWidth: '980px' }}>
      <div style={{ marginBottom: '1.75rem' }}>
        <h1 style={{ fontSize: 'clamp(1.5rem, 2.5vw, 1.875rem)', fontWeight: 700, color: 'var(--color-neutral-900, #18181B)', margin: 0 }}>
          Assigned Coding Tasks
        </h1>
        <p style={{ margin: '0.25rem 0 0 0', color: 'var(--color-neutral-600, #52525B)', fontSize: '0.875rem' }}>
<<<<<<< HEAD
          Complete your curated LeetCode assignments, submit solution URLs, and review feedback from placement mentors.
=======
          Complete your LeetCode, GeeksforGeeks, HackerRank, and custom assignments, submit solution links or code, and review staff feedback.
>>>>>>> divya/main
        </p>
      </div>

      {error && (
        <div role="alert" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem 1rem', backgroundColor: 'var(--color-danger-50, #FEF2F2)', color: 'var(--color-danger-700, #B91C1C)', borderRadius: '6px', marginBottom: '1.25rem', fontSize: '0.875rem' }}>
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {successMsg && (
        <div role="status" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem 1rem', backgroundColor: 'var(--color-success-50, #ECFDF5)', color: 'var(--color-success-700, #047857)', borderRadius: '6px', marginBottom: '1.25rem', fontSize: '0.875rem' }}>
          <CheckCircle2 size={18} />
          <span>{successMsg}</span>
        </div>
      )}

      {loading ? (
        <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--color-neutral-500, #71717A)' }}>
          Loading your assigned coding tasks...
        </div>
      ) : assignments.length === 0 ? (
        <div
          style={{
            textAlign: 'center',
            padding: '3.5rem 1.5rem',
            backgroundColor: 'var(--surface-card, #FFFFFF)',
            border: '1px solid var(--surface-divider, #E5E7EB)',
            borderRadius: '8px',
          }}
        >
          <Code2 size={40} style={{ color: 'var(--color-neutral-400, #A1A1AA)', margin: '0 auto 1rem auto' }} />
          <h3 style={{ margin: '0 0 0.5rem 0', color: 'var(--color-neutral-800, #27272A)' }}>No Coding Tasks Assigned Yet</h3>
          <p style={{ margin: 0, color: 'var(--color-neutral-600, #52525B)', fontSize: '0.875rem' }}>
            Your placement coordinator has not assigned any practice problems yet. Check back soon!
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {assignments.map((assignment) => (
            <div
              key={assignment.id}
              style={{
                backgroundColor: 'var(--surface-card, #FFFFFF)',
                border: '1px solid var(--surface-divider, #E5E7EB)',
                borderRadius: 'var(--radius-lg, 8px)',
                padding: '1.25rem',
                boxShadow: 'var(--shadow-sm, 0 1px 2px rgba(0,0,0,0.05))',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '0.5rem' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <h3 style={{ margin: 0, fontSize: '1.125rem', fontWeight: 600, color: 'var(--color-neutral-900, #18181B)' }}>
                      {assignment.title}
                    </h3>
                    <span
                      style={{
                        padding: '0.15rem 0.5rem',
                        borderRadius: '4px',
                        fontSize: '0.6875rem',
                        fontWeight: 700,
                        backgroundColor:
                          assignment.difficulty === 'EASY'
                            ? 'var(--color-success-50, #ECFDF5)'
                            : assignment.difficulty === 'MEDIUM'
                            ? 'var(--color-warning-50, #FFFBEB)'
                            : 'var(--color-danger-50, #FEF2F2)',
                        color:
                          assignment.difficulty === 'EASY'
                            ? 'var(--color-success-700, #047857)'
                            : assignment.difficulty === 'MEDIUM'
                            ? 'var(--color-warning-700, #B45309)'
                            : 'var(--color-danger-700, #B91C1C)',
                      }}
                    >
                      {assignment.difficulty}
                    </span>
                    <span style={{ fontSize: '0.75rem', color: 'var(--color-neutral-500, #71717A)', backgroundColor: 'var(--surface-sidebar, #F8FAFC)', padding: '0.15rem 0.5rem', borderRadius: '4px' }}>
                      {assignment.topic}
                    </span>
<<<<<<< HEAD
=======
                    <span style={{ fontSize: '0.6875rem', fontWeight: 700, color: '#4338CA', backgroundColor: '#EEF2FF', padding: '0.15rem 0.5rem', borderRadius: '4px' }}>
                      {assignment.platform || 'LEETCODE'}
                    </span>
                    {assignment.assignmentType === 'CUSTOM' && (
                      <span style={{ fontSize: '0.6875rem', fontWeight: 700, color: '#7C3AED', backgroundColor: '#F5F3FF', padding: '0.15rem 0.5rem', borderRadius: '4px' }}>
                        CUSTOM
                      </span>
                    )}
>>>>>>> divya/main
                  </div>
                </div>

                <div>{renderStatusBadge(assignment.status)}</div>
              </div>

              {assignment.description && (
                <p style={{ margin: '0 0 0.75rem 0', fontSize: '0.875rem', color: 'var(--color-neutral-600, #52525B)' }}>
                  {assignment.description}
                </p>
              )}

<<<<<<< HEAD
              {/* Problem Link and Due Date */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', flexWrap: 'wrap', fontSize: '0.8125rem', marginBottom: '1rem' }}>
                <a
                  href={assignment.problemUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.25rem',
                    color: 'var(--color-primary-600, #1D4ED8)',
                    fontWeight: 600,
                    textDecoration: 'none',
                  }}
                >
                  <Code2 size={16} />
                  <span>Solve on LeetCode</span>
                  <ExternalLink size={12} />
                </a>
=======
              {assignment.expectedOutcomes && (
                <div style={{ margin: '0 0 0.75rem 0', fontSize: '0.8125rem', color: '#334155', backgroundColor: '#F8FAFC', border: '1px solid #E2E8F0', padding: '0.5rem 0.75rem', borderRadius: '6px' }}>
                  <strong>Expected Outcomes:</strong> {assignment.expectedOutcomes}
                </div>
              )}

              {/* Problem Link and Due Date */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', flexWrap: 'wrap', fontSize: '0.8125rem', marginBottom: '1rem' }}>
                {assignment.problemUrl && (
                  <a
                    href={assignment.problemUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.25rem',
                      color: 'var(--color-primary-600, #1D4ED8)',
                      fontWeight: 600,
                      textDecoration: 'none',
                    }}
                  >
                    <Code2 size={16} />
                    <span>
                      {assignment.platform === 'GEEKSFORGEEKS'
                        ? 'Solve on GeeksforGeeks'
                        : assignment.platform === 'HACKERRANK'
                        ? 'Solve on HackerRank'
                        : assignment.platform === 'CUSTOM'
                        ? 'Open Task Reference'
                        : 'Solve on LeetCode'}
                    </span>
                    <ExternalLink size={12} />
                  </a>
                )}
>>>>>>> divya/main

                {assignment.dueDate && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: 'var(--color-neutral-500, #71717A)' }}>
                    <Calendar size={14} />
                    <span>Due: {new Date(assignment.dueDate).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}</span>
                  </div>
                )}
              </div>

              {/* Review Feedback Banner if present */}
              {assignment.latestReviewFeedback && (
                <div style={{ padding: '0.75rem', backgroundColor: 'var(--color-primary-50, #EEF4FF)', border: '1px solid var(--color-primary-100, #D9E6FF)', borderRadius: '6px', fontSize: '0.8125rem', color: 'var(--color-primary-800, #1E40AF)', marginBottom: '0.75rem' }}>
                  <strong>Staff Reviewer Feedback:</strong> {assignment.latestReviewFeedback}
                </div>
              )}

              {/* Action Bar */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--surface-divider, #E5E7EB)', paddingTop: '0.75rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--color-neutral-500, #71717A)' }}>
<<<<<<< HEAD
                  {assignment.latestSubmissionUrl ? (
=======
                  {assignment.latestSubmissionUrl || assignment.latestSolutionText ? (
>>>>>>> divya/main
                    <span>Last submitted: {new Date(assignment.latestCompletedAt || '').toLocaleDateString()}</span>
                  ) : (
                    <span>Not submitted yet</span>
                  )}
                </div>

                <button
                  onClick={() => openSubmitModal(assignment)}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.375rem',
                    padding: '0.4rem 0.875rem',
                    backgroundColor: assignment.status === 'APPROVED' ? '#FFFFFF' : 'var(--color-primary-600, #1D4ED8)',
                    color: assignment.status === 'APPROVED' ? 'var(--color-neutral-700, #3F3F46)' : '#FFFFFF',
                    border: assignment.status === 'APPROVED' ? '1px solid var(--surface-divider, #E5E7EB)' : 'none',
                    borderRadius: '6px',
                    fontWeight: 600,
                    fontSize: '0.8125rem',
                    cursor: 'pointer',
                  }}
                >
                  <Send size={13} />
<<<<<<< HEAD
                  <span>{assignment.latestSubmissionUrl ? 'Resubmit / Edit Solution' : 'Submit Problem Solution'}</span>
=======
                  <span>{assignment.latestSubmissionUrl || assignment.latestSolutionText ? 'Resubmit / Edit Solution' : 'Submit Solution'}</span>
>>>>>>> divya/main
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Submit Solution Modal */}
      {submitModalOpen && selectedAssignment && (
        <div style={modalBackdrop}>
          <div style={modalBox}>
            <div style={modalHeader}>
              <div>
                <h3 style={{ margin: 0, fontSize: '1.125rem', fontWeight: 600 }}>Submit Solution</h3>
                <div style={{ fontSize: '0.8125rem', color: 'var(--color-neutral-500, #71717A)', marginTop: '0.25rem' }}>
                  {selectedAssignment.title} ({selectedAssignment.difficulty})
                </div>
              </div>
              <button onClick={() => setSubmitModalOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSolutionSubmit} style={{ padding: '1.25rem' }}>
              {modalError && (
                <div role="alert" style={{ padding: '0.5rem 0.75rem', backgroundColor: 'var(--color-danger-50, #FEF2F2)', color: 'var(--color-danger-700, #B91C1C)', borderRadius: '4px', marginBottom: '1rem', fontSize: '0.8125rem' }}>
                  {modalError}
                </div>
              )}

              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: '0.375rem' }}>
<<<<<<< HEAD
                  Submission or Solution URL (HTTPS) *
                </label>
                <input
                  type="url"
                  placeholder="https://leetcode.com/submissions/detail/... or GitHub solution link"
                  value={submissionUrl}
                  onChange={(e) => setSubmissionUrl(e.target.value)}
                  required
                  style={{ width: '100%', padding: '0.5rem 0.75rem', border: '1px solid var(--surface-divider, #E5E7EB)', borderRadius: '6px', fontSize: '0.875rem' }}
                />
                <span style={{ fontSize: '0.6875rem', color: 'var(--color-neutral-500, #71717A)', marginTop: '0.25rem', display: 'block' }}>
                  Provide your public LeetCode submission link or GitHub solution permalink.
                </span>
              </div>

=======
                  Submission or Solution URL (HTTPS, optional if pasting solution)
                </label>
                <input
                  type="url"
                  placeholder="https://leetcode.com/submissions/detail/... or GitHub link"
                  value={submissionUrl}
                  onChange={(e) => setSubmissionUrl(e.target.value)}
                  style={{ width: '100%', padding: '0.5rem 0.75rem', border: '1px solid var(--surface-divider, #E5E7EB)', borderRadius: '6px', fontSize: '0.875rem' }}
                />
                <span style={{ fontSize: '0.6875rem', color: 'var(--color-neutral-500, #71717A)', marginTop: '0.25rem', display: 'block' }}>
                  Provide a link to your accepted submission/repo, or paste your solution below.
                </span>
              </div>

              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: '0.375rem' }}>
                  Solution / Code (Optional if URL provided)
                </label>
                <textarea
                  rows={5}
                  placeholder="Paste your solution code or structured write-up here..."
                  value={solutionText}
                  onChange={(e) => setSolutionText(e.target.value)}
                  style={{ width: '100%', padding: '0.5rem 0.75rem', border: '1px solid var(--surface-divider, #E5E7EB)', borderRadius: '6px', fontSize: '0.8125rem', fontFamily: 'monospace' }}
                />
              </div>

>>>>>>> divya/main
              <div style={{ marginBottom: '1.25rem' }}>
                <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: '0.375rem' }}>
                  Evidence & Implementation Notes (Optional)
                </label>
                <textarea
                  rows={3}
                  placeholder="e.g. Solved with Hash Map in O(N) time and O(N) space. All 63 test cases passed in 2ms..."
                  value={notesOrEvidence}
                  onChange={(e) => setNotesOrEvidence(e.target.value)}
                  style={{ width: '100%', padding: '0.5rem 0.75rem', border: '1px solid var(--surface-divider, #E5E7EB)', borderRadius: '6px', fontSize: '0.875rem' }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
                <button
                  type="button"
                  onClick={() => setSubmitModalOpen(false)}
                  style={{ padding: '0.5rem 1rem', borderRadius: '6px', border: '1px solid var(--surface-divider, #E5E7EB)', background: '#FFFFFF', cursor: 'pointer' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  style={{
                    padding: '0.5rem 1rem',
                    borderRadius: '6px',
                    border: 'none',
                    backgroundColor: 'var(--color-primary-600, #1D4ED8)',
                    color: '#FFFFFF',
                    fontWeight: 600,
                    cursor: submitting ? 'not-allowed' : 'pointer',
                  }}
                >
                  {submitting ? 'Submitting...' : 'Submit Work'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

const badge = (bg: string, color: string): React.CSSProperties => ({
  display: 'inline-flex',
  alignItems: 'center',
  padding: '0.2rem 0.5rem',
  borderRadius: '999px',
  fontSize: '0.6875rem',
  fontWeight: 600,
  backgroundColor: bg,
  color: color,
});

const modalBackdrop: React.CSSProperties = {
  position: 'fixed',
  inset: 0,
  backgroundColor: 'rgba(0, 0, 0, 0.5)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  zIndex: 100,
  padding: '1rem',
};

const modalBox: React.CSSProperties = {
  backgroundColor: '#FFFFFF',
  borderRadius: '8px',
  width: '100%',
  maxWidth: '500px',
  boxShadow: 'var(--shadow-xl, 0 20px 25px rgba(0,0,0,0.15))',
};

const modalHeader: React.CSSProperties = {
  padding: '1.25rem',
  borderBottom: '1px solid var(--surface-divider, #E5E7EB)',
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
};
