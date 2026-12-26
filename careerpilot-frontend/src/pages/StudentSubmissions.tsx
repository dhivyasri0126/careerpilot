import React, { useEffect, useState, useCallback } from 'react';
import { apiClient } from '../api/client';
import type { AssignmentSubmission } from '../types/staff';
import { StaffLayout } from '../components/StaffLayout';
import {
  FileCheck2,
  ExternalLink,
  CheckCircle2,
  AlertTriangle,
  Clock,
  X,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

export const StudentSubmissions: React.FC = () => {
  const [submissions, setSubmissions] = useState<AssignmentSubmission[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Review status filter
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);

  // Review Modal State
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [selectedSubmission, setSelectedSubmission] = useState<AssignmentSubmission | null>(null);
  const [reviewStatus, setReviewStatus] = useState<'APPROVED' | 'NEEDS_CORRECTION'>('APPROVED');
  const [reviewFeedback, setReviewFeedback] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const fetchSubmissions = useCallback(async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (statusFilter) params.append('reviewStatus', statusFilter);
      params.append('page', String(page));
      params.append('size', '12');

      const res = await apiClient.get<{
        content: AssignmentSubmission[];
        totalPages: number;
        totalElements: number;
      }>(`/staff/assignments/submissions?${params.toString()}`);

      setSubmissions(res.data.content);
      setTotalPages(res.data.totalPages);
      setTotalElements(res.data.totalElements);
      setError(null);
    } catch (err: unknown) {
      console.error('Failed to load submissions', err);
      setError('Failed to fetch student submissions.');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, page]);

  useEffect(() => {
    fetchSubmissions();
  }, [fetchSubmissions]);

  const openReviewModal = (submission: AssignmentSubmission) => {
    setSelectedSubmission(submission);
    setReviewStatus(submission.reviewStatus === 'NEEDS_CORRECTION' ? 'NEEDS_CORRECTION' : 'APPROVED');
    setReviewFeedback(submission.reviewFeedback || '');
    setReviewModalOpen(true);
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSubmission) return;

    try {
      setSubmittingReview(true);
      await apiClient.put(`/staff/assignments/submissions/${selectedSubmission.id}/review`, {
        reviewStatus,
        reviewFeedback: reviewFeedback.trim() || undefined,
      });

      setReviewModalOpen(false);
      fetchSubmissions();
    } catch (err) {
      console.error('Failed to submit review', err);
      alert('Failed to submit review decision.');
    } finally {
      setSubmittingReview(false);
    }
  };

  const renderReviewBadge = (status: string) => {
    switch (status) {
      case 'APPROVED':
        return (
          <span style={badgeStyle('var(--color-success-50, #ECFDF5)', 'var(--color-success-700, #047857)')}>
            <CheckCircle2 size={12} style={{ marginRight: '4px' }} /> Approved
          </span>
        );
      case 'NEEDS_CORRECTION':
        return (
          <span style={badgeStyle('var(--color-danger-50, #FEF2F2)', 'var(--color-danger-700, #B91C1C)')}>
            <AlertTriangle size={12} style={{ marginRight: '4px' }} /> Needs Fix
          </span>
        );
      default:
        return (
          <span style={badgeStyle('var(--color-warning-50, #FFFBEB)', 'var(--color-warning-700, #B45309)')}>
            <Clock size={12} style={{ marginRight: '4px' }} /> Pending Review
          </span>
        );
    }
  };

  return (
    <StaffLayout>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        {/* Header */}
        <div style={{ marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h1 style={{ fontSize: 'clamp(1.375rem, 2vw, 1.75rem)', fontWeight: 700, color: 'var(--color-neutral-900, #18181B)', margin: 0 }}>
              Student Submissions Review
            </h1>
            <p style={{ margin: '0.25rem 0 0 0', color: 'var(--color-neutral-600, #52525B)', fontSize: '0.875rem' }}>
              Inspect student solution links, verify problem completion evidence, and assign approval or correction status.
            </p>
          </div>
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
            justifyContent: 'space-between',
            backgroundColor: '#FFFFFF',
            border: '1px solid var(--surface-divider, #E5E7EB)',
            borderRadius: '8px',
            padding: '0.75rem 1rem',
            marginBottom: '1.5rem',
            flexWrap: 'wrap',
            gap: '0.75rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--color-neutral-600, #52525B)' }}>
              Status:
            </span>
            <button
              onClick={() => { setStatusFilter(''); setPage(0); }}
              style={filterTabStyle(statusFilter === '')}
            >
              All Submissions
            </button>
            <button
              onClick={() => { setStatusFilter('PENDING'); setPage(0); }}
              style={filterTabStyle(statusFilter === 'PENDING')}
            >
              Pending Review
            </button>
            <button
              onClick={() => { setStatusFilter('APPROVED'); setPage(0); }}
              style={filterTabStyle(statusFilter === 'APPROVED')}
            >
              Approved
            </button>
            <button
              onClick={() => { setStatusFilter('NEEDS_CORRECTION'); setPage(0); }}
              style={filterTabStyle(statusFilter === 'NEEDS_CORRECTION')}
            >
              Needs Correction
            </button>
          </div>

          <div style={{ fontSize: '0.8125rem', color: 'var(--color-neutral-500, #71717A)' }}>
            {totalElements} total submissions recorded
          </div>
        </div>

        {/* Submissions Table */}
        <div
          style={{
            backgroundColor: 'var(--surface-card, #FFFFFF)',
            border: '1px solid var(--surface-divider, #E5E7EB)',
            borderRadius: 'var(--radius-lg, 8px)',
            overflow: 'hidden',
            boxShadow: 'var(--shadow-sm, 0 1px 2px rgba(0,0,0,0.05))',
          }}
        >
          {loading ? (
            <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--color-neutral-500, #71717A)' }}>
              Loading submissions queue...
            </div>
          ) : submissions.length === 0 ? (
            <div style={{ padding: '3rem 1.5rem', textAlign: 'center' }}>
              <FileCheck2 size={36} style={{ color: 'var(--color-neutral-400, #A1A1AA)', margin: '0 auto 0.75rem auto' }} />
              <div style={{ fontWeight: 600, color: 'var(--color-neutral-800, #27272A)' }}>No submissions found</div>
              <div style={{ fontSize: '0.8125rem', color: 'var(--color-neutral-500, #71717A)', marginTop: '0.25rem' }}>
                When your assigned students complete and submit their coding assignments, their work will appear here.
              </div>
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.875rem' }}>
                <thead>
                  <tr style={{ backgroundColor: 'var(--surface-sidebar, #F8FAFC)', borderBottom: '1px solid var(--surface-divider, #E5E7EB)' }}>
                    <th style={th}>Student</th>
                    <th style={th}>Assignment & Topic</th>
                    <th style={th}>Solution Link</th>
                    <th style={th}>Submitted Date</th>
                    <th style={th}>Review Status</th>
                    <th style={th}>Feedback / Evidence</th>
                    <th style={{ ...th, textAlign: 'right' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {submissions.map((sub) => (
                    <tr key={sub.id} style={{ borderBottom: '1px solid var(--surface-divider, #E5E7EB)' }}>
                      <td style={td}>
                        <div style={{ fontWeight: 600, color: 'var(--color-neutral-900, #18181B)' }}>{sub.studentName}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--color-neutral-500, #71717A)' }}>{sub.studentEmail}</div>
                      </td>

                      <td style={td}>
                        <div style={{ fontWeight: 600, color: 'var(--color-neutral-900, #18181B)' }}>{sub.assignmentTitle}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--color-neutral-500, #71717A)' }}>
<<<<<<< HEAD
=======
                          {sub.platform && <span style={{ fontWeight: 700, color: '#4338CA', marginRight: '0.35rem' }}>{sub.platform}</span>}
>>>>>>> divya/main
                          {sub.topic} • <span style={{ fontWeight: 600 }}>{sub.difficulty}</span>
                        </div>
                      </td>

                      <td style={td}>
<<<<<<< HEAD
                        <a
                          href={sub.submissionUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.25rem',
                            color: 'var(--color-primary-600, #1D4ED8)',
                            textDecoration: 'none',
                            fontWeight: 500,
                            fontSize: '0.8125rem',
                          }}
                        >
                          <span>Open Solution</span>
                          <ExternalLink size={13} />
                        </a>
=======
                        {sub.submissionUrl ? (
                          <a
                            href={sub.submissionUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '0.25rem',
                              color: 'var(--color-primary-600, #1D4ED8)',
                              textDecoration: 'none',
                              fontWeight: 500,
                              fontSize: '0.8125rem',
                            }}
                          >
                            <span>Open Solution</span>
                            <ExternalLink size={13} />
                          </a>
                        ) : (
                          <span style={{ fontSize: '0.75rem', color: '#64748B' }}>
                            {sub.solutionText ? 'Inline Solution' : 'No link'}
                          </span>
                        )}
>>>>>>> divya/main
                      </td>

                      <td style={td}>
                        <div>{new Date(sub.completedAt).toLocaleDateString()}</div>
                        <div style={{ fontSize: '0.6875rem', color: 'var(--color-neutral-400, #A1A1AA)' }}>
                          {new Date(sub.completedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </div>
                      </td>

                      <td style={td}>
                        {renderReviewBadge(sub.reviewStatus)}
                      </td>

                      <td style={{ ...td, maxWidth: '240px' }}>
                        {sub.notesOrEvidence && (
                          <div style={{ fontSize: '0.75rem', color: 'var(--color-neutral-600, #52525B)', marginBottom: '0.25rem' }}>
                            <strong>Evidence:</strong> {sub.notesOrEvidence}
                          </div>
                        )}
                        {sub.reviewFeedback && (
                          <div style={{ fontSize: '0.75rem', color: 'var(--color-primary-700, #1E40AF)', backgroundColor: 'var(--color-primary-50, #EEF4FF)', padding: '0.25rem 0.5rem', borderRadius: '4px' }}>
                            <strong>Staff note:</strong> {sub.reviewFeedback}
                          </div>
                        )}
                      </td>

                      <td style={{ ...td, textAlign: 'right' }}>
                        <button
                          onClick={() => openReviewModal(sub)}
                          style={{
                            padding: '0.375rem 0.75rem',
                            backgroundColor: '#FFFFFF',
                            border: '1px solid var(--surface-divider, #E5E7EB)',
                            borderRadius: 'var(--radius-md, 6px)',
                            color: 'var(--color-primary-600, #1D4ED8)',
                            fontWeight: 600,
                            fontSize: '0.75rem',
                            cursor: 'pointer',
                          }}
                        >
                          Review Work
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '0.75rem 1rem',
                borderTop: '1px solid var(--surface-divider, #E5E7EB)',
                backgroundColor: 'var(--surface-sidebar, #F8FAFC)',
                fontSize: '0.8125rem',
                color: 'var(--color-neutral-600, #52525B)',
              }}
            >
              <div>
                Showing page {page + 1} of {totalPages}
              </div>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button
                  onClick={() => setPage((p) => Math.max(0, p - 1))}
                  disabled={page === 0}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.25rem',
                    padding: '0.375rem 0.625rem',
                    border: '1px solid var(--surface-divider, #E5E7EB)',
                    borderRadius: '4px',
                    backgroundColor: '#FFFFFF',
                    cursor: page === 0 ? 'not-allowed' : 'pointer',
                    opacity: page === 0 ? 0.5 : 1,
                  }}
                >
                  <ChevronLeft size={14} /> Prev
                </button>
                <button
                  onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                  disabled={page >= totalPages - 1}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.25rem',
                    padding: '0.375rem 0.625rem',
                    border: '1px solid var(--surface-divider, #E5E7EB)',
                    borderRadius: '4px',
                    backgroundColor: '#FFFFFF',
                    cursor: page >= totalPages - 1 ? 'not-allowed' : 'pointer',
                    opacity: page >= totalPages - 1 ? 0.5 : 1,
                  }}
                >
                  Next <ChevronRight size={14} />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Review Modal */}
        {reviewModalOpen && selectedSubmission && (
          <div style={modalBackdrop}>
            <div style={modalBox}>
              <div style={modalHeader}>
                <div>
                  <h3 style={{ margin: 0, fontSize: '1.125rem', fontWeight: 600 }}>Review Coding Submission</h3>
                  <div style={{ fontSize: '0.8125rem', color: 'var(--color-neutral-500, #71717A)', marginTop: '0.25rem' }}>
                    Candidate: {selectedSubmission.studentName} • {selectedSubmission.assignmentTitle}
                  </div>
                </div>
                <button onClick={() => setReviewModalOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleReviewSubmit} style={{ padding: '1.25rem' }}>
                <div style={{ marginBottom: '1rem', padding: '0.75rem', backgroundColor: 'var(--surface-sidebar, #F8FAFC)', borderRadius: '6px', border: '1px solid var(--surface-divider, #E5E7EB)' }}>
<<<<<<< HEAD
                  <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--color-neutral-500, #71717A)', marginBottom: '0.25rem' }}>
                    Submitted URL:
                  </div>
                  <a
                    href={selectedSubmission.submissionUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      fontSize: '0.875rem',
                      color: 'var(--color-primary-600, #1D4ED8)',
                      wordBreak: 'break-all',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.25rem',
                    }}
                  >
                    <span>{selectedSubmission.submissionUrl}</span>
                    <ExternalLink size={13} />
                  </a>
=======
                  {selectedSubmission.submissionUrl && (
                    <>
                      <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--color-neutral-500, #71717A)', marginBottom: '0.25rem' }}>
                        Submitted URL:
                      </div>
                      <a
                        href={selectedSubmission.submissionUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{
                          fontSize: '0.875rem',
                          color: 'var(--color-primary-600, #1D4ED8)',
                          wordBreak: 'break-all',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.25rem',
                        }}
                      >
                        <span>{selectedSubmission.submissionUrl}</span>
                        <ExternalLink size={13} />
                      </a>
                    </>
                  )}
                  {selectedSubmission.solutionText && (
                    <div style={{ marginTop: selectedSubmission.submissionUrl ? '0.65rem' : 0 }}>
                      <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--color-neutral-500, #71717A)', marginBottom: '0.25rem' }}>
                        Inline Solution / Code:
                      </div>
                      <pre style={{ margin: 0, padding: '0.6rem', background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '6px', fontSize: '0.78rem', whiteSpace: 'pre-wrap', maxHeight: '180px', overflowY: 'auto' }}>
                        {selectedSubmission.solutionText}
                      </pre>
                    </div>
                  )}
>>>>>>> divya/main
                  {selectedSubmission.notesOrEvidence && (
                    <div style={{ fontSize: '0.8125rem', color: 'var(--color-neutral-700, #3F3F46)', marginTop: '0.5rem' }}>
                      <strong>Student Evidence:</strong> {selectedSubmission.notesOrEvidence}
                    </div>
                  )}
                </div>

                <div style={{ marginBottom: '1rem' }}>
                  <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.5rem' }}>
                    Review Decision *
                  </label>
                  <select
                    value={reviewStatus}
                    onChange={(e) => setReviewStatus(e.target.value as 'APPROVED' | 'NEEDS_CORRECTION')}
                    style={{ width: '100%', padding: '0.5rem', borderRadius: '6px', border: '1px solid var(--surface-divider, #E5E7EB)' }}
                  >
                    <option value="APPROVED">Approve (Problem Solved Satisfactorily)</option>
                    <option value="NEEDS_CORRECTION">Request Correction (Incomplete, Failed, or Incorrect URL)</option>
                  </select>
                </div>

                <div style={{ marginBottom: '1.5rem' }}>
                  <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.5rem' }}>
                    Feedback for Candidate {reviewStatus === 'NEEDS_CORRECTION' ? '(Required)' : '(Optional)'}
                  </label>
                  <textarea
                    rows={3}
                    placeholder={
                      reviewStatus === 'NEEDS_CORRECTION'
                        ? 'State the reason for requesting correction (e.g. Test cases failed, wrong problem URL)...'
                        : 'Optional commendation or suggestions for alternative approaches...'
                    }
                    value={reviewFeedback}
                    onChange={(e) => setReviewFeedback(e.target.value)}
                    required={reviewStatus === 'NEEDS_CORRECTION'}
                    style={{ width: '100%', padding: '0.5rem', borderRadius: '6px', border: '1px solid var(--surface-divider, #E5E7EB)', fontSize: '0.875rem' }}
                  />
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
                  <button
                    type="button"
                    onClick={() => setReviewModalOpen(false)}
                    style={{ padding: '0.5rem 1rem', borderRadius: '6px', border: '1px solid var(--surface-divider, #E5E7EB)', background: '#FFFFFF', cursor: 'pointer' }}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submittingReview}
                    style={{
                      padding: '0.5rem 1rem',
                      borderRadius: '6px',
                      border: 'none',
                      backgroundColor: reviewStatus === 'APPROVED' ? 'var(--color-success-600, #059669)' : 'var(--color-danger-600, #DC2626)',
                      color: '#FFFFFF',
                      fontWeight: 600,
                      cursor: submittingReview ? 'not-allowed' : 'pointer',
                    }}
                  >
                    {submittingReview ? 'Submitting...' : reviewStatus === 'APPROVED' ? 'Approve Submission' : 'Request Correction'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </StaffLayout>
  );
};

const badgeStyle = (bg: string, color: string): React.CSSProperties => ({
  display: 'inline-flex',
  alignItems: 'center',
  padding: '0.2rem 0.5rem',
  borderRadius: '999px',
  fontSize: '0.6875rem',
  fontWeight: 600,
  backgroundColor: bg,
  color: color,
});

const filterTabStyle = (active: boolean): React.CSSProperties => ({
  padding: '0.375rem 0.75rem',
  border: active ? '1px solid var(--color-primary-600, #1D4ED8)' : '1px solid var(--surface-divider, #E5E7EB)',
  borderRadius: '6px',
  backgroundColor: active ? 'var(--color-primary-50, #EEF4FF)' : '#FFFFFF',
  color: active ? 'var(--color-primary-700, #1E40AF)' : 'var(--color-neutral-700, #3F3F46)',
  fontSize: '0.8125rem',
  fontWeight: active ? 600 : 500,
  cursor: 'pointer',
});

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
  maxWidth: '520px',
  boxShadow: 'var(--shadow-xl, 0 20px 25px rgba(0,0,0,0.15))',
};

const modalHeader: React.CSSProperties = {
  padding: '1.25rem',
  borderBottom: '1px solid var(--surface-divider, #E5E7EB)',
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
};
