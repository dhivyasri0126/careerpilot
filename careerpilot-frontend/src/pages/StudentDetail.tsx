import React, { useEffect, useState, useCallback } from 'react';
import axios from 'axios';
import { useParams, Link } from 'react-router-dom';
import { apiClient } from '../api/client';
import type { StaffStudentSummary, LeetCodeProgressSnapshot } from '../types/staff';
<<<<<<< HEAD
=======
import type { CodingProfile } from '../types/advanced';
>>>>>>> divya/main
import { StaffLayout } from '../components/StaffLayout';
import {
  ArrowLeft,
  ExternalLink,
  CheckCircle2,
  Plus,
  X,
<<<<<<< HEAD
=======
  FileDown,
  Code2,
>>>>>>> divya/main
} from 'lucide-react';

export const StudentDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [student, setStudent] = useState<StaffStudentSummary | null>(null);
  const [snapshots, setSnapshots] = useState<LeetCodeProgressSnapshot[]>([]);
<<<<<<< HEAD
=======
  const [codingProfiles, setCodingProfiles] = useState<CodingProfile[]>([]);
>>>>>>> divya/main
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [snapshotError, setSnapshotError] = useState<string | null>(null);

  // Verification Modal
  const [verifyModalOpen, setVerifyModalOpen] = useState(false);
  const [verifyStatus, setVerifyStatus] = useState<'VERIFIED' | 'NEEDS_CORRECTION'>('VERIFIED');
  const [staffFeedback, setStaffFeedback] = useState('');
  const [submittingVerify, setSubmittingVerify] = useState(false);

  // Snapshot Modal
  const [snapshotModalOpen, setSnapshotModalOpen] = useState(false);
  const [easySolved, setEasySolved] = useState(0);
  const [mediumSolved, setMediumSolved] = useState(0);
  const [hardSolved, setHardSolved] = useState(0);
  const [contestRating, setContestRating] = useState('');
  const [targetProblems, setTargetProblems] = useState(100);
  const [snapshotNotes, setSnapshotNotes] = useState('');
  const [submittingSnapshot, setSubmittingSnapshot] = useState(false);

  const fetchStudentData = useCallback(async () => {
    if (!id) return;
    try {
      setLoading(true);
<<<<<<< HEAD
      const [detailResult, snapshotsResult] = await Promise.allSettled([
        apiClient.get<StaffStudentSummary>(`/staff/students/${id}`),
        apiClient.get<LeetCodeProgressSnapshot[]>(`/staff/students/${id}/snapshots`),
=======
      const [detailResult, snapshotsResult, profilesResult] = await Promise.allSettled([
        apiClient.get<StaffStudentSummary>(`/staff/students/${id}`),
        apiClient.get<LeetCodeProgressSnapshot[]>(`/staff/students/${id}/snapshots`),
        apiClient.get<CodingProfile[]>(`/staff/coding-profiles/students/${id}`),
>>>>>>> divya/main
      ]);
      if (detailResult.status === 'rejected') {
        throw detailResult.reason;
      }
      const detail = detailResult.value.data;
      setStudent(detail);
      setSnapshotError(null);
      if (snapshotsResult.status === 'fulfilled') {
        setSnapshots(snapshotsResult.value.data);
      } else {
        console.error('Failed to load student progress history', snapshotsResult.reason);
        setSnapshots([]);
        setSnapshotError('Progress history could not be loaded. Student details are still available; retry the page to try again.');
      }
<<<<<<< HEAD
=======
      if (profilesResult.status === 'fulfilled') {
        setCodingProfiles(profilesResult.value.data);
      } else {
        setCodingProfiles([]);
      }
>>>>>>> divya/main

      if (detail) {
        setEasySolved(detail.easySolved || 0);
        setMediumSolved(detail.mediumSolved || 0);
        setHardSolved(detail.hardSolved || 0);
        if (detail.targetProblems) setTargetProblems(detail.targetProblems);
      }
      setError(null);
    } catch (err: unknown) {
      console.error('Failed to load student details', err);
      if (axios.isAxiosError(err) && err.response?.status === 403) {
        setError('You do not have access to this student. Ask an administrator to assign the student to your account.');
      } else if (axios.isAxiosError(err) && err.response?.status === 404) {
        setError('This student record could not be found. Return to My Students and refresh the list.');
      } else {
        setError('Could not load this student’s details. Check your connection and retry.');
      }
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchStudentData();
  }, [fetchStudentData]);

  const handleVerifySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id) return;
    try {
      setSubmittingVerify(true);
      await apiClient.put(`/staff/students/${id}/leetcode-profile/verify`, {
        status: verifyStatus,
        staffFeedback: staffFeedback.trim() || undefined,
      });
      setVerifyModalOpen(false);
      fetchStudentData();
    } catch (err) {
      console.error('Failed to update verification', err);
      alert('Failed to update profile verification status.');
    } finally {
      setSubmittingVerify(false);
    }
  };

  const handleSnapshotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id) return;
    try {
      setSubmittingSnapshot(true);
      await apiClient.post(`/staff/students/${id}/snapshots`, {
        easySolved: Number(easySolved),
        mediumSolved: Number(mediumSolved),
        hardSolved: Number(hardSolved),
        contestRating: contestRating ? parseFloat(contestRating) : undefined,
        targetProblems: Number(targetProblems),
        notes: snapshotNotes.trim() || undefined,
      });
      setSnapshotModalOpen(false);
      fetchStudentData();
    } catch (err) {
      console.error('Failed to record snapshot', err);
      alert('Failed to record progress snapshot.');
    } finally {
      setSubmittingSnapshot(false);
    }
  };

  return (
    <StaffLayout>
      <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
        {/* Back Link */}
        <Link
          to="/staff/students"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.5rem',
            color: 'var(--color-neutral-600, #52525B)',
            textDecoration: 'none',
            fontSize: '0.875rem',
            marginBottom: '1rem',
            fontWeight: 500,
          }}
        >
          <ArrowLeft size={16} /> Back to My Students
        </Link>

        {error && (
          <div role="alert" style={{ padding: '1rem', backgroundColor: 'var(--color-danger-50, #FEF2F2)', color: 'var(--color-danger-700, #B91C1C)', borderRadius: '8px', marginBottom: '1.5rem', fontSize: '0.875rem' }}>
            {error}
          </div>
        )}

        {loading ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--color-neutral-500, #71717A)' }}>
            Loading student details...
          </div>
        ) : student ? (
          <>
            {/* Header Card */}
            <div
              style={{
                backgroundColor: 'var(--surface-card, #FFFFFF)',
                border: '1px solid var(--surface-divider, #E5E7EB)',
                borderRadius: 'var(--radius-lg, 8px)',
                padding: '1.5rem',
                boxShadow: 'var(--shadow-sm, 0 1px 2px rgba(0,0,0,0.05))',
                marginBottom: '1.5rem',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '1rem',
              }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                  <h1 style={{ fontSize: '1.5rem', fontWeight: 700, margin: 0, color: 'var(--color-neutral-900, #18181B)' }}>
                    {student.name}
                  </h1>
                  {student.meetingTarget && (
                    <span style={{ padding: '0.2rem 0.6rem', backgroundColor: 'var(--color-success-50, #ECFDF5)', color: 'var(--color-success-700, #047857)', borderRadius: '999px', fontSize: '0.75rem', fontWeight: 600 }}>
                      Meeting Target
                    </span>
                  )}
                  {student.needsSupport && (
                    <span style={{ padding: '0.2rem 0.6rem', backgroundColor: 'var(--color-danger-50, #FEF2F2)', color: 'var(--color-danger-700, #B91C1C)', borderRadius: '999px', fontSize: '0.75rem', fontWeight: 600 }}>
                      Needs Support
                    </span>
                  )}
                </div>
                <div style={{ fontSize: '0.875rem', color: 'var(--color-neutral-600, #52525B)', marginTop: '0.25rem' }}>
                  {student.email} • {student.department || 'General'} • Class of {student.graduationYear || 'N/A'}
                </div>
              </div>

<<<<<<< HEAD
              <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
=======
              <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
                <button
                  onClick={async () => {
                    if (!id) return;
                    const res = await apiClient.get(`/staff/reports/students/${id}/export-pdf`, { responseType: 'blob' });
                    const url = window.URL.createObjectURL(new Blob([res.data]));
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = `student-${id}-report.pdf`;
                    document.body.appendChild(a);
                    a.click();
                    a.remove();
                    window.URL.revokeObjectURL(url);
                  }}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.4rem',
                    padding: '0.5rem 0.9rem',
                    backgroundColor: '#EEF2FF',
                    border: '1px solid #C7D2FE',
                    borderRadius: 'var(--radius-md, 6px)',
                    fontSize: '0.8125rem',
                    fontWeight: 600,
                    color: '#4338CA',
                    cursor: 'pointer',
                  }}
                >
                  <FileDown size={15} />
                  <span>PDF Report</span>
                </button>
                <button
                  onClick={async () => {
                    if (!id) return;
                    const res = await apiClient.get(`/staff/reports/students/${id}/export-excel`, { responseType: 'blob' });
                    const url = window.URL.createObjectURL(new Blob([res.data]));
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = `student-${id}-report.xlsx`;
                    document.body.appendChild(a);
                    a.click();
                    a.remove();
                    window.URL.revokeObjectURL(url);
                  }}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.4rem',
                    padding: '0.5rem 0.9rem',
                    backgroundColor: '#ECFDF5',
                    border: '1px solid #A7F3D0',
                    borderRadius: 'var(--radius-md, 6px)',
                    fontSize: '0.8125rem',
                    fontWeight: 600,
                    color: '#047857',
                    cursor: 'pointer',
                  }}
                >
                  <FileDown size={15} />
                  <span>Excel Report</span>
                </button>
>>>>>>> divya/main
                <button
                  onClick={() => setVerifyModalOpen(true)}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    padding: '0.5rem 1rem',
                    backgroundColor: '#FFFFFF',
                    border: '1px solid var(--surface-divider, #E5E7EB)',
                    borderRadius: 'var(--radius-md, 6px)',
                    fontSize: '0.875rem',
                    fontWeight: 600,
                    color: 'var(--color-neutral-800, #27272A)',
                    cursor: 'pointer',
                  }}
                >
                  <CheckCircle2 size={16} color="var(--color-primary-600, #1D4ED8)" />
                  <span>Verify Profile</span>
                </button>

                <button
                  onClick={() => setSnapshotModalOpen(true)}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    padding: '0.5rem 1rem',
                    backgroundColor: 'var(--color-primary-600, #1D4ED8)',
                    border: 'none',
                    borderRadius: 'var(--radius-md, 6px)',
                    fontSize: '0.875rem',
                    fontWeight: 600,
                    color: '#FFFFFF',
                    cursor: 'pointer',
                  }}
                >
                  <Plus size={16} />
                  <span>Log Snapshot</span>
                </button>
              </div>
            </div>

<<<<<<< HEAD
=======
            {/* Multi-Platform Coding Profiles Summary */}
            {codingProfiles.length > 0 && (
              <div style={{ marginBottom: '1.5rem' }}>
                <h2 style={{ fontSize: '0.95rem', fontWeight: 700, color: '#1E1B4B', margin: '0 0 0.75rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <Code2 size={16} color="#5B4FE9" /> Linked Coding Profiles
                </h2>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '0.75rem' }}>
                  {codingProfiles.map((cp) => (
                    <div
                      key={cp.id}
                      style={{
                        backgroundColor: '#FFFFFF',
                        border: '1px solid #E5E7EB',
                        borderRadius: '8px',
                        padding: '0.95rem 1rem',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                        <strong style={{ fontSize: '0.875rem', color: '#0F172A' }}>{cp.platform}</strong>
                        <span style={{ fontSize: '0.7rem', fontWeight: 700, color: cp.status === 'VERIFIED' ? '#047857' : cp.status === 'NEEDS_CORRECTION' ? '#B91C1C' : '#4338CA' }}>
                          {cp.status}
                        </span>
                      </div>
                      <div style={{ fontSize: '0.8125rem', color: '#334155', marginBottom: '0.35rem' }}>
                        <strong>{cp.totalSolved ?? '—'}</strong> solved ({cp.easySolved ?? '—'}E / {cp.mediumSolved ?? '—'}M / {cp.hardSolved ?? '—'}H)
                        {cp.contestRating != null && <span> · Rating {cp.contestRating}</span>}
                        {cp.score != null && <span> · Score {cp.score}</span>}
                      </div>
                      <a href={cp.profileUrl} target="_blank" rel="noopener noreferrer" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.75rem', color: '#4F46E5', textDecoration: 'none' }}>
                        {cp.username || cp.profileUrl} <ExternalLink size={11} />
                      </a>
                    </div>
                  ))}
                </div>
              </div>
            )}

>>>>>>> divya/main
            {/* Profile URL & Verification Status Banner */}
            <div
              style={{
                backgroundColor: 'var(--surface-card, #FFFFFF)',
                border: '1px solid var(--surface-divider, #E5E7EB)',
                borderRadius: 'var(--radius-lg, 8px)',
                padding: '1.25rem',
                marginBottom: '1.5rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '1rem',
              }}
            >
              <div>
                <div style={{ fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', color: 'var(--color-neutral-500, #71717A)', marginBottom: '0.25rem' }}>
                  Submitted LeetCode Profile
                </div>
                {student.leetcodeUrl ? (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <a
                      href={student.leetcodeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        fontSize: '0.9375rem',
                        fontWeight: 600,
                        color: 'var(--color-primary-600, #1D4ED8)',
                        textDecoration: 'none',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.25rem',
                      }}
                    >
                      <span>{student.leetcodeUrl}</span>
                      <ExternalLink size={14} />
                    </a>
                  </div>
                ) : (
                  <div style={{ fontSize: '0.875rem', color: 'var(--color-neutral-500, #71717A)' }}>
                    Student has not submitted their LeetCode profile URL yet.
                  </div>
                )}
                {student.profileStaffFeedback && (
                  <div style={{ marginTop: '0.5rem', fontSize: '0.8125rem', color: 'var(--color-danger-700, #B91C1C)', backgroundColor: 'var(--color-danger-50, #FEF2F2)', padding: '0.375rem 0.75rem', borderRadius: '4px' }}>
                    <strong>Feedback provided:</strong> {student.profileStaffFeedback}
                  </div>
                )}
              </div>

              <div style={{ textAlign: 'right' }}>
                <span
                  style={{
                    padding: '0.25rem 0.75rem',
                    borderRadius: '999px',
                    fontSize: '0.75rem',
                    fontWeight: 600,
                    backgroundColor:
                      student.profileStatus === 'VERIFIED'
                        ? 'var(--color-success-50, #ECFDF5)'
                        : student.profileStatus === 'NEEDS_CORRECTION'
                        ? 'var(--color-danger-50, #FEF2F2)'
                        : 'var(--color-warning-50, #FFFBEB)',
                    color:
                      student.profileStatus === 'VERIFIED'
                        ? 'var(--color-success-700, #047857)'
                        : student.profileStatus === 'NEEDS_CORRECTION'
                        ? 'var(--color-danger-700, #B91C1C)'
                        : 'var(--color-warning-700, #B45309)',
                  }}
                >
                  Status: {student.profileStatus}
                </span>
                {student.profileSubmittedAt && (
                  <div style={{ fontSize: '0.6875rem', color: 'var(--color-neutral-400, #A1A1AA)', marginTop: '0.25rem' }}>
                    Submitted: {new Date(student.profileSubmittedAt).toLocaleDateString()}
                  </div>
                )}
              </div>
            </div>

            {/* Current Stats Overview */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                gap: '1rem',
                marginBottom: '2rem',
              }}
            >
              <div style={statCardStyle}>
                <div style={statLabelStyle}>Total Solved</div>
                <div style={statValueStyle}>{student.totalSolved || 0}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--color-neutral-500, #71717A)', marginTop: '0.25rem' }}>
                  Target: {student.targetProblems || 0} problems
                </div>
              </div>

              <div style={statCardStyle}>
                <div style={statLabelStyle}>Easy / Medium / Hard</div>
                <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--color-neutral-900, #18181B)' }}>
                  <span style={{ color: 'var(--color-success-600, #059669)' }}>{student.easySolved || 0}</span> /{' '}
                  <span style={{ color: 'var(--color-warning-600, #D97706)' }}>{student.mediumSolved || 0}</span> /{' '}
                  <span style={{ color: 'var(--color-danger-600, #DC2626)' }}>{student.hardSolved || 0}</span>
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--color-neutral-500, #71717A)', marginTop: '0.25rem' }}>
                  Difficulty distribution
                </div>
              </div>

              <div style={statCardStyle}>
                <div style={statLabelStyle}>Contest Rating</div>
                <div style={statValueStyle}>{student.contestRating ? student.contestRating.toFixed(1) : 'Unranked'}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--color-neutral-500, #71717A)', marginTop: '0.25rem' }}>
                  {student.lastSnapshotSource === 'AUTOMATED' ? 'Synced from LeetCode' : 'Official contest score'}
                </div>
              </div>

              <div style={statCardStyle}>
                <div style={statLabelStyle}>Assignments Progress</div>
                <div style={statValueStyle}>
                  {student.completedCount} / {student.assignedCount}
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--color-neutral-500, #71717A)', marginTop: '0.25rem' }}>
                  {student.assignmentCompletionRate}% completion rate
                </div>
              </div>
            </div>

            {/* Historical Progress Snapshots Table */}
            <div
              style={{
                backgroundColor: 'var(--surface-card, #FFFFFF)',
                border: '1px solid var(--surface-divider, #E5E7EB)',
                borderRadius: 'var(--radius-lg, 8px)',
                overflow: 'hidden',
                boxShadow: 'var(--shadow-sm, 0 1px 2px rgba(0,0,0,0.05))',
              }}
            >
              <div
                style={{
                  padding: '1.25rem',
                  borderBottom: '1px solid var(--surface-divider, #E5E7EB)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <div>
                  <h3 style={{ margin: 0, fontSize: '1.0625rem', fontWeight: 600, color: 'var(--color-neutral-900, #18181B)' }}>
                    Progress Snapshot History
                  </h3>
                  <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.8125rem', color: 'var(--color-neutral-500, #71717A)' }}>
                    Audit trail of recorded LeetCode snapshots and progress compared with previous intervals.
                  </p>
                </div>
              </div>

              {snapshots.length === 0 ? (
                <div style={{ padding: '2.5rem', textAlign: 'center', color: 'var(--color-neutral-500, #71717A)', fontSize: '0.875rem' }}>
                  {snapshotError || 'No progress snapshots recorded yet. Use "Log Snapshot" to record the initial statistics.'}
                </div>
              ) : (
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.875rem' }}>
                    <thead>
                      <tr style={{ backgroundColor: 'var(--surface-sidebar, #F8FAFC)', borderBottom: '1px solid var(--surface-divider, #E5E7EB)' }}>
                        <th style={tableTh}>Date</th>
                        <th style={tableTh}>Total Solved</th>
                        <th style={tableTh}>Diff vs Previous</th>
                        <th style={tableTh}>Breakdown (E/M/H)</th>
                        <th style={tableTh}>Contest Rating</th>
                        <th style={tableTh}>Source / Recorder</th>
                        <th style={tableTh}>Notes</th>
                      </tr>
                    </thead>
                    <tbody>
                      {snapshots.map((snap) => (
                        <tr key={snap.id} style={{ borderBottom: '1px solid var(--surface-divider, #E5E7EB)' }}>
                          <td style={tableTd}>
                            <div style={{ fontWeight: 600 }}>{new Date(snap.snapshotDate).toLocaleDateString()}</div>
                            <div style={{ fontSize: '0.6875rem', color: 'var(--color-neutral-400, #A1A1AA)' }}>
                              {new Date(snap.snapshotDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </div>
                          </td>
                          <td style={tableTd}>
                            <span style={{ fontWeight: 700, fontSize: '1rem' }}>{snap.totalSolved}</span>
                          </td>
                          <td style={tableTd}>
                            {snap.diffTotal && snap.diffTotal > 0 ? (
                              <span style={{ color: 'var(--color-success-600, #059669)', fontWeight: 600 }}>
                                +{snap.diffTotal} solved
                              </span>
                            ) : snap.diffTotal && snap.diffTotal < 0 ? (
                              <span style={{ color: 'var(--color-danger-600, #DC2626)', fontWeight: 600 }}>
                                {snap.diffTotal}
                              </span>
                            ) : (
                              <span style={{ color: 'var(--color-neutral-400, #A1A1AA)' }}>No change</span>
                            )}
                          </td>
                          <td style={tableTd}>
                            <span style={{ color: 'var(--color-success-600, #059669)', fontWeight: 600 }}>{snap.easySolved}E</span> •{' '}
                            <span style={{ color: 'var(--color-warning-600, #D97706)', fontWeight: 600 }}>{snap.mediumSolved}M</span> •{' '}
                            <span style={{ color: 'var(--color-danger-600, #DC2626)', fontWeight: 600 }}>{snap.hardSolved}H</span>
                          </td>
                          <td style={tableTd}>{snap.contestRating ? snap.contestRating.toFixed(1) : '—'}</td>
                          <td style={tableTd}>
                            <span style={{ fontSize: '0.75rem', padding: '0.15rem 0.5rem', backgroundColor: 'var(--color-neutral-100, #F4F4F5)', borderRadius: '4px' }}>
                              {snap.source}
                            </span>
                            <div style={{ fontSize: '0.6875rem', color: 'var(--color-neutral-500, #71717A)', marginTop: '2px' }}>
                              by {snap.recordedByName || 'Staff'}
                            </div>
                          </td>
                          <td style={{ ...tableTd, color: 'var(--color-neutral-600, #52525B)', fontStyle: snap.notes ? 'normal' : 'italic' }}>
                            {snap.notes || 'No notes'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        ) : null}

        {/* Verification Modal */}
        {verifyModalOpen && (
          <div style={modalBackdrop}>
            <div style={modalBox}>
              <div style={modalHeader}>
                <h3 style={{ margin: 0, fontSize: '1.125rem', fontWeight: 600 }}>Verify LeetCode Profile</h3>
                <button onClick={() => setVerifyModalOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                  <X size={20} />
                </button>
              </div>
              <form onSubmit={handleVerifySubmit} style={{ padding: '1.25rem' }}>
                <div style={{ marginBottom: '1rem' }}>
                  <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.5rem' }}>
                    Verification Decision
                  </label>
                  <select
                    value={verifyStatus}
                    onChange={(e) => setVerifyStatus(e.target.value as 'VERIFIED' | 'NEEDS_CORRECTION')}
                    style={{ width: '100%', padding: '0.5rem', borderRadius: '6px', border: '1px solid var(--surface-divider, #E5E7EB)' }}
                  >
                    <option value="VERIFIED">Approve & Verify (Valid LeetCode Account)</option>
                    <option value="NEEDS_CORRECTION">Request Correction (Invalid or Incorrect URL)</option>
                  </select>
                </div>

                <div style={{ marginBottom: '1.5rem' }}>
                  <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.5rem' }}>
                    Feedback for Student {verifyStatus === 'NEEDS_CORRECTION' ? '(Required)' : '(Optional)'}
                  </label>
                  <textarea
                    rows={3}
                    placeholder={
                      verifyStatus === 'NEEDS_CORRECTION'
                        ? 'Explain why the URL is incorrect (e.g. Broken link, 404 username, invalid protocol)...'
                        : 'Optional guidance or confirmation notes...'
                    }
                    value={staffFeedback}
                    onChange={(e) => setStaffFeedback(e.target.value)}
                    required={verifyStatus === 'NEEDS_CORRECTION'}
                    style={{ width: '100%', padding: '0.5rem', borderRadius: '6px', border: '1px solid var(--surface-divider, #E5E7EB)', fontSize: '0.875rem' }}
                  />
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
                  <button
                    type="button"
                    onClick={() => setVerifyModalOpen(false)}
                    style={{ padding: '0.5rem 1rem', borderRadius: '6px', border: '1px solid var(--surface-divider, #E5E7EB)', background: '#FFFFFF', cursor: 'pointer' }}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submittingVerify}
                    style={{ padding: '0.5rem 1rem', borderRadius: '6px', border: 'none', backgroundColor: 'var(--color-primary-600, #1D4ED8)', color: '#FFFFFF', fontWeight: 600, cursor: 'pointer' }}
                  >
                    {submittingVerify ? 'Updating...' : 'Save Decision'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Snapshot Modal */}
        {snapshotModalOpen && (
          <div style={modalBackdrop}>
            <div style={modalBox}>
              <div style={modalHeader}>
                <h3 style={{ margin: 0, fontSize: '1.125rem', fontWeight: 600 }}>Record Progress Snapshot</h3>
                <button onClick={() => setSnapshotModalOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                  <X size={20} />
                </button>
              </div>
              <form onSubmit={handleSnapshotSubmit} style={{ padding: '1.25rem' }}>
                <p style={{ margin: '0 0 1rem 0', fontSize: '0.8125rem', color: 'var(--color-neutral-600, #52525B)' }}>
                  Enter verified problem statistics from the student's LeetCode submission evidence or practice record.
                </p>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.75rem', marginBottom: '1rem' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, marginBottom: '0.25rem', color: 'var(--color-success-700, #047857)' }}>
                      Easy Solved
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={easySolved}
                      onChange={(e) => setEasySolved(parseInt(e.target.value) || 0)}
                      required
                      style={{ width: '100%', padding: '0.5rem', borderRadius: '6px', border: '1px solid var(--surface-divider, #E5E7EB)' }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, marginBottom: '0.25rem', color: 'var(--color-warning-700, #B45309)' }}>
                      Medium Solved
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={mediumSolved}
                      onChange={(e) => setMediumSolved(parseInt(e.target.value) || 0)}
                      required
                      style={{ width: '100%', padding: '0.5rem', borderRadius: '6px', border: '1px solid var(--surface-divider, #E5E7EB)' }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, marginBottom: '0.25rem', color: 'var(--color-danger-700, #B91C1C)' }}>
                      Hard Solved
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={hardSolved}
                      onChange={(e) => setHardSolved(parseInt(e.target.value) || 0)}
                      required
                      style={{ width: '100%', padding: '0.5rem', borderRadius: '6px', border: '1px solid var(--surface-divider, #E5E7EB)' }}
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '1rem' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: '0.25rem' }}>
                      Contest Rating (optional)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      placeholder="e.g. 1650.5"
                      value={contestRating}
                      onChange={(e) => setContestRating(e.target.value)}
                      style={{ width: '100%', padding: '0.5rem', borderRadius: '6px', border: '1px solid var(--surface-divider, #E5E7EB)' }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: '0.25rem' }}>
                      Target Target Problems
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={targetProblems}
                      onChange={(e) => setTargetProblems(parseInt(e.target.value) || 0)}
                      style={{ width: '100%', padding: '0.5rem', borderRadius: '6px', border: '1px solid var(--surface-divider, #E5E7EB)' }}
                    />
                  </div>
                </div>

                <div style={{ marginBottom: '1.25rem' }}>
                  <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: '0.25rem' }}>
                    Snapshot Notes / Verification Evidence
                  </label>
                  <textarea
                    rows={2}
                    placeholder="e.g. Verified via weekly contest submission or manual screening..."
                    value={snapshotNotes}
                    onChange={(e) => setSnapshotNotes(e.target.value)}
                    style={{ width: '100%', padding: '0.5rem', borderRadius: '6px', border: '1px solid var(--surface-divider, #E5E7EB)', fontSize: '0.875rem' }}
                  />
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
                  <button
                    type="button"
                    onClick={() => setSnapshotModalOpen(false)}
                    style={{ padding: '0.5rem 1rem', borderRadius: '6px', border: '1px solid var(--surface-divider, #E5E7EB)', background: '#FFFFFF', cursor: 'pointer' }}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submittingSnapshot}
                    style={{ padding: '0.5rem 1rem', borderRadius: '6px', border: 'none', backgroundColor: 'var(--color-primary-600, #1D4ED8)', color: '#FFFFFF', fontWeight: 600, cursor: 'pointer' }}
                  >
                    {submittingSnapshot ? 'Saving...' : 'Record Snapshot'}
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

const statCardStyle: React.CSSProperties = {
  backgroundColor: 'var(--surface-card, #FFFFFF)',
  border: '1px solid var(--surface-divider, #E5E7EB)',
  borderRadius: 'var(--radius-lg, 8px)',
  padding: '1.25rem',
  boxShadow: 'var(--shadow-sm, 0 1px 2px rgba(0,0,0,0.05))',
};

const statLabelStyle: React.CSSProperties = {
  fontSize: '0.75rem',
  fontWeight: 600,
  textTransform: 'uppercase',
  color: 'var(--color-neutral-500, #71717A)',
  marginBottom: '0.375rem',
};

const statValueStyle: React.CSSProperties = {
  fontSize: '1.5rem',
  fontWeight: 700,
  color: 'var(--color-neutral-900, #18181B)',
};

const tableTh: React.CSSProperties = {
  padding: '0.75rem 1rem',
  fontWeight: 600,
  fontSize: '0.75rem',
  color: 'var(--color-neutral-600, #52525B)',
  textTransform: 'uppercase',
  letterSpacing: '0.05em',
};

const tableTd: React.CSSProperties = {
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
  maxWidth: '480px',
  boxShadow: 'var(--shadow-xl, 0 20px 25px rgba(0,0,0,0.15))',
};

const modalHeader: React.CSSProperties = {
  padding: '1.25rem',
  borderBottom: '1px solid var(--surface-divider, #E5E7EB)',
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
};
