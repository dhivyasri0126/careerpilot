import React, { useEffect, useState, useCallback } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { apiClient } from '../api/client';
import type { StaffStudentSummary } from '../types/staff';
import { StaffLayout } from '../components/StaffLayout';
import {
  Search,
  ExternalLink,
  CheckCircle2,
  AlertTriangle,
  Clock,
  UserPlus,
  X,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
} from 'lucide-react';

function getApiErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError<{ message?: string; error?: string }>(error)) {
    const message = error.response?.data?.message || error.response?.data?.error;
    if (message?.trim()) return message;
  }
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}

export const StaffStudents: React.FC = () => {
  const [students, setStudents] = useState<StaffStudentSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [search, setSearch] = useState('');
  const [department, setDepartment] = useState('');
  const [graduationYear, setGraduationYear] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState('');

  // Pagination
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);

  // Assign Student Modal
  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [availableStudents, setAvailableStudents] = useState<Array<{ id: number; name: string; email: string; department?: string }>>([]);
  const [selectedStudentIds, setSelectedStudentIds] = useState<number[]>([]);
  const [assigning, setAssigning] = useState(false);
  const [loadingAvailable, setLoadingAvailable] = useState(false);
  const [availableStudentsError, setAvailableStudentsError] = useState<string | null>(null);

  const fetchStudents = useCallback(async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (search.trim()) params.append('search', search.trim());
      if (department.trim()) params.append('department', department.trim());
      if (graduationYear) params.append('graduationYear', graduationYear);
      params.append('page', String(page));
      params.append('size', '10');

      const res = await apiClient.get<{
        content: StaffStudentSummary[];
        totalPages: number;
        totalElements: number;
      }>(`/staff/students?${params.toString()}`);

      let list = res.data.content;
      if (statusFilter) {
        list = list.filter((s) => s.profileStatus === statusFilter);
      }

      setStudents(list);
      setTotalPages(res.data.totalPages);
      setTotalElements(res.data.totalElements);
      setError(null);
    } catch (err: unknown) {
      console.error('Failed to load students', err);
      setError(getApiErrorMessage(err, 'Could not load your assigned students. Please retry.'));
    } finally {
      setLoading(false);
    }
  }, [search, department, graduationYear, page, statusFilter]);

  useEffect(() => {
    fetchStudents();
  }, [fetchStudents]);

  const openAssignModal = async () => {
    setAssignModalOpen(true);
    setLoadingAvailable(true);
    setAvailableStudents([]);
    setAvailableStudentsError(null);
    try {
      const res = await apiClient.get<Array<{ id: number; name: string; email: string; department?: string }>>('/staff/students/available');
      setAvailableStudents(res.data);
      setSelectedStudentIds([]);
    } catch (err: unknown) {
      console.error('Failed to fetch available students', err);
      setAvailableStudentsError(getApiErrorMessage(err, 'Could not load available students. Please retry.'));
    } finally {
      setLoadingAvailable(false);
    }
  };

  const handleAssignStudents = async () => {
    if (selectedStudentIds.length === 0) return;
    try {
      setAssigning(true);
      await apiClient.post('/staff/students/assign', { studentIds: selectedStudentIds });
      setAssignModalOpen(false);
      setError(null);
      await fetchStudents();
    } catch (err: unknown) {
      console.error('Failed to assign students', err);
      setAvailableStudentsError(getApiErrorMessage(err, 'Could not assign these students. Please try again.'));
    } finally {
      setAssigning(false);
    }
  };

  const toggleStudentSelection = (id: number) => {
    setSelectedStudentIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const renderStatusBadge = (status: string) => {
    switch (status) {
      case 'VERIFIED':
        return (
          <span style={badgeStyle('var(--color-success-50, #ECFDF5)', 'var(--color-success-700, #047857)')}>
            <CheckCircle2 size={12} style={{ marginRight: '4px' }} /> Verified
          </span>
        );
      case 'SUBMITTED':
        return (
          <span style={badgeStyle('var(--color-primary-50, #EEF4FF)', 'var(--color-primary-700, #1E40AF)')}>
            <Clock size={12} style={{ marginRight: '4px' }} /> Submitted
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
          <span style={badgeStyle('var(--color-neutral-100, #F4F4F5)', 'var(--color-neutral-600, #52525B)')}>
            Not Submitted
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
              My Assigned Students
            </h1>
            <p style={{ margin: '0.25rem 0 0 0', color: 'var(--color-neutral-600, #52525B)', fontSize: '0.875rem' }}>
              Track LeetCode activity, review profiles, and monitor task completion for your students.
            </p>
          </div>
          <button
            onClick={openAssignModal}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.5rem',
              backgroundColor: 'var(--color-primary-600, #1D4ED8)',
              color: '#FFFFFF',
              padding: '0.5rem 1rem',
              borderRadius: 'var(--radius-md, 6px)',
              border: 'none',
              fontWeight: 600,
              fontSize: '0.875rem',
              cursor: 'pointer',
            }}
          >
            <UserPlus size={16} />
            <span>Assign Students</span>
          </button>
        </div>

        {error && (
          <div role="alert" style={{ padding: '0.75rem 1rem', backgroundColor: 'var(--color-danger-50, #FEF2F2)', color: 'var(--color-danger-700, #B91C1C)', borderRadius: '6px', marginBottom: '1rem', fontSize: '0.875rem' }}>
            {error}
          </div>
        )}

        {/* Search & Filters */}
        <div
          style={{
            backgroundColor: 'var(--surface-card, #FFFFFF)',
            border: '1px solid var(--surface-divider, #E5E7EB)',
            borderRadius: 'var(--radius-lg, 8px)',
            padding: '1rem',
            marginBottom: '1.5rem',
            display: 'flex',
            flexWrap: 'wrap',
            gap: '0.75rem',
            alignItems: 'center',
          }}
        >
          {/* Search Box */}
          <div style={{ flex: '1 1 240px', position: 'relative' }}>
            <Search size={16} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-neutral-400, #A1A1AA)' }} />
            <input
              type="text"
              placeholder="Search by student name or email..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(0);
              }}
              style={{
                width: '100%',
                padding: '0.5rem 0.75rem 0.5rem 2.25rem',
                border: '1px solid var(--surface-divider, #E5E7EB)',
                borderRadius: 'var(--radius-md, 6px)',
                fontSize: '0.875rem',
                outline: 'none',
              }}
            />
          </div>

          {/* Department Filter */}
          <input
            type="text"
            placeholder="Department (e.g. CSE)"
            value={department}
            onChange={(e) => {
              setDepartment(e.target.value);
              setPage(0);
            }}
            style={{
              flex: '0 1 180px',
              padding: '0.5rem 0.75rem',
              border: '1px solid var(--surface-divider, #E5E7EB)',
              borderRadius: 'var(--radius-md, 6px)',
              fontSize: '0.875rem',
            }}
          />

          {/* Batch / Graduation Year Filter */}
          <input
            type="number"
            placeholder="Batch / Year (e.g. 2026)"
            value={graduationYear}
            onChange={(e) => {
              setGraduationYear(e.target.value);
              setPage(0);
            }}
            style={{
              flex: '0 1 160px',
              padding: '0.5rem 0.75rem',
              border: '1px solid var(--surface-divider, #E5E7EB)',
              borderRadius: 'var(--radius-md, 6px)',
              fontSize: '0.875rem',
            }}
          />

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            style={{
              flex: '0 1 170px',
              padding: '0.5rem 0.75rem',
              border: '1px solid var(--surface-divider, #E5E7EB)',
              borderRadius: 'var(--radius-md, 6px)',
              fontSize: '0.875rem',
              backgroundColor: '#FFFFFF',
            }}
          >
            <option value="">All Profile Statuses</option>
            <option value="VERIFIED">Verified</option>
            <option value="SUBMITTED">Submitted</option>
            <option value="NEEDS_CORRECTION">Needs Correction</option>
            <option value="NOT_SUBMITTED">Not Submitted</option>
          </select>
        </div>

        {/* Students Table */}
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
              Loading assigned students...
            </div>
          ) : students.length === 0 ? (
            <div style={{ padding: '3rem 1.5rem', textAlign: 'center' }}>
              <AlertCircle size={36} style={{ color: 'var(--color-neutral-400, #A1A1AA)', margin: '0 auto 0.75rem auto' }} />
              <div style={{ fontWeight: 600, color: 'var(--color-neutral-800, #27272A)' }}>
                {totalElements === 0 && !search.trim() && !department.trim() && !graduationYear && !statusFilter
                  ? 'No students are assigned to your account yet'
                  : 'No students match your query'}
              </div>
              <div style={{ fontSize: '0.8125rem', color: 'var(--color-neutral-500, #71717A)', marginTop: '0.25rem' }}>
                {totalElements === 0 && !search.trim() && !department.trim() && !graduationYear && !statusFilter
                  ? 'Assign registered students to your account to view their LeetCode progress and details.'
                  : 'Try adjusting the search or filters.'}
              </div>
              {totalElements === 0 && !search.trim() && !department.trim() && !graduationYear && !statusFilter && (
                <button
                  type="button"
                  onClick={openAssignModal}
                  style={{
                    marginTop: '1rem',
                    minHeight: '44px',
                    padding: '0.625rem 1rem',
                    border: 0,
                    borderRadius: 'var(--radius-md, 6px)',
                    backgroundColor: 'var(--color-primary-600, #1D4ED8)',
                    color: '#FFFFFF',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  Assign students
                </button>
              )}
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.875rem' }}>
                <thead>
                  <tr style={{ backgroundColor: 'var(--surface-sidebar, #F8FAFC)', borderBottom: '1px solid var(--surface-divider, #E5E7EB)' }}>
                    <th style={thStyle}>Student</th>
                    <th style={thStyle}>Department & Batch</th>
                    <th style={thStyle}>LeetCode Profile</th>
                    <th style={thStyle}>Solved (E / M / H)</th>
                    <th style={thStyle}>Tasks & Target</th>
                    <th style={{ ...thStyle, textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map((student) => (
                    <tr
                      key={student.studentId}
                      style={{
                        borderBottom: '1px solid var(--surface-divider, #E5E7EB)',
                        transition: 'background-color 0.15s ease',
                      }}
                    >
                      {/* Name & Email */}
                      {/* Name & Email */}
                      <td style={tdStyle}>
                        <Link
                          to={`/staff/students/${student.studentId}`}
                          style={{ textDecoration: 'none', color: 'inherit', display: 'flex', alignItems: 'center', gap: '0.625rem' }}
                        >
                          <div
                            style={{
                              width: '34px',
                              height: '34px',
                              borderRadius: '50%',
                              background: 'linear-gradient(135deg, #EEF2FF 0%, #E0E7FF 100%)',
                              color: '#4F46E5',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontWeight: 700,
                              fontSize: '0.8125rem',
                              flexShrink: 0,
                            }}
                          >
                            {student.name.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <div style={{ fontWeight: 600, color: '#1E1B4B' }}>
                              {student.name}
                            </div>
                            <div style={{ fontSize: '0.75rem', color: '#64748B' }}>
                              {student.email}
                            </div>
                          </div>
                        </Link>
                      </td>

                      {/* Department & Batch */}
                      <td style={tdStyle}>
                        <div>{student.department || '—'}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--color-neutral-500, #71717A)' }}>
                          {student.graduationYear ? `Class of ${student.graduationYear}` : 'Year unspecified'}
                        </div>
                      </td>

                      {/* LeetCode Profile (Clickable Status opens Student Detail) */}
                      <td style={tdStyle}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                          <Link
                            to={`/staff/students/${student.studentId}`}
                            style={{ textDecoration: 'none' }}
                            title="Click to view full student details"
                          >
                            {renderStatusBadge(student.profileStatus)}
                          </Link>
                        </div>
                        {student.leetcodeUrl ? (
                          <a
                            href={student.leetcodeUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '0.25rem',
                              color: 'var(--color-primary-600, #1D4ED8)',
                              textDecoration: 'none',
                              fontSize: '0.75rem',
                              fontWeight: 500,
                            }}
                          >
                            <span>{student.leetcodeUsername || 'LeetCode'}</span>
                            <ExternalLink size={12} />
                          </a>
                        ) : (
                          <span style={{ fontSize: '0.75rem', color: 'var(--color-neutral-400, #A1A1AA)' }}>
                            No URL submitted
                          </span>
                        )}
                      </td>

                      {/* Solved Problems */}
                      <td style={tdStyle}>
                        <div style={{ fontWeight: 700, color: 'var(--color-neutral-900, #18181B)' }}>
                          {student.totalSolved || 0} Total
                        </div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--color-neutral-500, #71717A)' }}>
                          <span style={{ color: 'var(--color-success-600, #059669)' }}>{student.easySolved || 0}E</span> /{' '}
                          <span style={{ color: 'var(--color-warning-600, #D97706)' }}>{student.mediumSolved || 0}M</span> /{' '}
                          <span style={{ color: 'var(--color-danger-600, #DC2626)' }}>{student.hardSolved || 0}H</span>
                        </div>
                      </td>

                      {/* Tasks & Target */}
                      <td style={tdStyle}>
                        <div style={{ fontSize: '0.8125rem' }}>
                          {student.completedCount} / {student.assignedCount} tasks completed
                        </div>
                        <div style={{ display: 'flex', gap: '0.375rem', marginTop: '0.25rem' }}>
                          <Link
                            to={`/staff/students/${student.studentId}`}
                            style={{ textDecoration: 'none' }}
                            title="Click to view full student details"
                          >
                            {student.meetingTarget ? (
                              <span style={badgeStyle('var(--color-success-50, #ECFDF5)', 'var(--color-success-700, #047857)')}>
                                Target Met
                              </span>
                            ) : student.needsSupport ? (
                              <span style={badgeStyle('var(--color-danger-50, #FEF2F2)', 'var(--color-danger-700, #B91C1C)')}>
                                Needs Support
                              </span>
                            ) : (
                              <span style={badgeStyle('var(--color-neutral-100, #F4F4F5)', 'var(--color-neutral-600, #52525B)')}>
                                In Progress
                              </span>
                            )}
                          </Link>
                        </div>
                      </td>

                      {/* Actions */}
                      <td style={{ ...tdStyle, textAlign: 'right' }}>
                        <Link
                          to={`/staff/students/${student.studentId}`}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.375rem',
                            padding: '0.375rem 0.75rem',
                            backgroundColor: '#FFFFFF',
                            border: '1px solid var(--surface-divider, #E5E7EB)',
                            borderRadius: 'var(--radius-md, 6px)',
                            color: 'var(--color-primary-600, #1D4ED8)',
                            textDecoration: 'none',
                            fontWeight: 600,
                            fontSize: '0.75rem',
                          }}
                        >
                          View Detail →
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination Controls */}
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
                Showing page {page + 1} of {totalPages} ({totalElements} total students)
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

        {/* Assign Students Modal */}
        {assignModalOpen && (
          <div
            style={{
              position: 'fixed',
              inset: 0,
              backgroundColor: 'rgba(0, 0, 0, 0.5)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 100,
              padding: '1rem',
            }}
          >
            <div
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: '8px',
                width: '100%',
                maxWidth: '520px',
                maxHeight: '90vh',
                display: 'flex',
                flexDirection: 'column',
                boxShadow: 'var(--shadow-xl, 0 20px 25px rgba(0,0,0,0.15))',
              }}
            >
              {/* Modal Header */}
              <div
                style={{
                  padding: '1.25rem',
                  borderBottom: '1px solid var(--surface-divider, #E5E7EB)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <h3 style={{ margin: 0, fontSize: '1.125rem', fontWeight: 600, color: 'var(--color-neutral-900, #18181B)' }}>
                  Assign Students to Your Account
                </h3>
                <button
                  onClick={() => setAssignModalOpen(false)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-neutral-500, #71717A)' }}
                >
                  <X size={20} />
                </button>
              </div>

              {/* Modal Body */}
              <div style={{ padding: '1.25rem', overflowY: 'auto', flex: 1 }}>
                <p style={{ margin: '0 0 1rem 0', fontSize: '0.875rem', color: 'var(--color-neutral-600, #52525B)' }}>
                  Select students from the registered candidate catalog to allocate them to your management queue.
                </p>

                {loadingAvailable ? (
                  <div role="status" style={{ textAlign: 'center', padding: '2rem 1rem', color: 'var(--color-neutral-500, #71717A)', fontSize: '0.875rem' }}>
                    Loading available student accounts...
                  </div>
                ) : availableStudentsError ? (
                  <div role="alert" style={{ textAlign: 'center', padding: '1rem', color: 'var(--color-danger-700, #B91C1C)', fontSize: '0.875rem' }}>
                    <p>{availableStudentsError}</p>
                    <button
                      type="button"
                      onClick={openAssignModal}
                      style={{ minHeight: '44px', padding: '0.5rem 0.875rem', cursor: 'pointer' }}
                    >
                      Retry
                    </button>
                  </div>
                ) : availableStudents.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '2rem 1rem', color: 'var(--color-neutral-500, #71717A)', fontSize: '0.875rem' }}>
                    No available student accounts to assign. Check that students have registered with the STUDENT role.
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    {availableStudents.map((s) => {
                      const isSelected = selectedStudentIds.includes(s.id);
                      return (
                        <div
                          key={s.id}
                          onClick={() => toggleStudentSelection(s.id)}
                          style={{
                            padding: '0.75rem',
                            border: `1px solid ${isSelected ? 'var(--color-primary-600, #1D4ED8)' : 'var(--surface-divider, #E5E7EB)'}`,
                            backgroundColor: isSelected ? 'var(--color-primary-50, #EEF4FF)' : '#FFFFFF',
                            borderRadius: '6px',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                          }}
                        >
                          <div>
                            <div style={{ fontWeight: 600, fontSize: '0.875rem', color: 'var(--color-neutral-900, #18181B)' }}>
                              {s.name}
                            </div>
                            <div style={{ fontSize: '0.75rem', color: 'var(--color-neutral-500, #71717A)' }}>
                              {s.email} {s.department ? `• ${s.department}` : ''}
                            </div>
                          </div>
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => {}}
                            style={{ width: '16px', height: '16px', cursor: 'pointer' }}
                          />
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Modal Footer */}
              <div
                style={{
                  padding: '1rem 1.25rem',
                  borderTop: '1px solid var(--surface-divider, #E5E7EB)',
                  display: 'flex',
                  justifyContent: 'flex-end',
                  gap: '0.75rem',
                }}
              >
                <button
                  onClick={() => setAssignModalOpen(false)}
                  style={{
                    padding: '0.5rem 1rem',
                    border: '1px solid var(--surface-divider, #E5E7EB)',
                    borderRadius: '6px',
                    backgroundColor: '#FFFFFF',
                    color: 'var(--color-neutral-700, #3F3F46)',
                    fontWeight: 600,
                    fontSize: '0.875rem',
                    cursor: 'pointer',
                  }}
                >
                  Cancel
                </button>
                <button
                  onClick={handleAssignStudents}
                  disabled={assigning || loadingAvailable || availableStudentsError !== null || selectedStudentIds.length === 0}
                  style={{
                    padding: '0.5rem 1rem',
                    border: 'none',
                    borderRadius: '6px',
                    backgroundColor: 'var(--color-primary-600, #1D4ED8)',
                    color: '#FFFFFF',
                    fontWeight: 600,
                    fontSize: '0.875rem',
                    cursor: assigning || loadingAvailable || availableStudentsError !== null || selectedStudentIds.length === 0 ? 'not-allowed' : 'pointer',
                    opacity: assigning || loadingAvailable || availableStudentsError !== null || selectedStudentIds.length === 0 ? 0.6 : 1,
                  }}
                >
                  {assigning ? 'Assigning...' : `Assign (${selectedStudentIds.length}) Students`}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </StaffLayout>
  );
};

const thStyle: React.CSSProperties = {
  padding: '0.75rem 1rem',
  fontWeight: 600,
  fontSize: '0.75rem',
  color: 'var(--color-neutral-600, #52525B)',
  textTransform: 'uppercase',
  letterSpacing: '0.05em',
};

const tdStyle: React.CSSProperties = {
  padding: '0.875rem 1rem',
  verticalAlign: 'middle',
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
