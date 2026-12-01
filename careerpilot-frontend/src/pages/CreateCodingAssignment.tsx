import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiClient } from '../api/client';
import type { StaffStudentSummary } from '../types/staff';
import { StaffLayout } from '../components/StaffLayout';
import { PlusCircle, AlertCircle, CheckCircle2 } from 'lucide-react';

const TOPICS = [
  'Arrays',
  'Strings',
  'Two Pointers',
  'Sliding Window',
  'Linked Lists',
  'Binary Search',
  'Stack & Queue',
  'Trees & BST',
  'Graphs',
  'Dynamic Programming',
  'Backtracking',
  'Greedy',
  'Bit Manipulation',
  'Heap / Priority Queue',
];

export const CreateCodingAssignment: React.FC = () => {
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [problemUrl, setProblemUrl] = useState('');
  const [difficulty, setDifficulty] = useState<'EASY' | 'MEDIUM' | 'HARD'>('MEDIUM');
  const [topic, setTopic] = useState('Arrays');
  const [targetBatch, setTargetBatch] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [requiredProblemsCount, setRequiredProblemsCount] = useState(1);
  const [notes, setNotes] = useState('');

  // Student selection
  const [assignedStudents, setAssignedStudents] = useState<StaffStudentSummary[]>([]);
  const [assignMode, setAssignMode] = useState<'ALL' | 'SPECIFIC'>('ALL');
  const [selectedStudentIds, setSelectedStudentIds] = useState<number[]>([]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    const fetchStudents = async () => {
      try {
        const res = await apiClient.get<{ content: StaffStudentSummary[] }>('/staff/students?size=100');
        setAssignedStudents(res.data.content);
      } catch (err) {
        console.error('Failed to load students for assignment selector', err);
      }
    };
    fetchStudents();
  }, []);

  const toggleStudent = (id: number) => {
    setSelectedStudentIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    // Validate problem URL
    if (!problemUrl.startsWith('https://leetcode.com/problems/') && !problemUrl.startsWith('https://www.leetcode.com/problems/')) {
      setError('Problem URL must be a valid HTTPS LeetCode problem URL (e.g. https://leetcode.com/problems/two-sum/)');
      return;
    }

    try {
      setLoading(true);
      await apiClient.post('/staff/assignments', {
        title: title.trim(),
        description: description.trim() || undefined,
        problemUrl: problemUrl.trim(),
        difficulty,
        topic,
        targetBatch: targetBatch.trim() || undefined,
        dueDate: dueDate ? new Date(dueDate).toISOString() : undefined,
        requiredProblemsCount: Number(requiredProblemsCount),
        notes: notes.trim() || undefined,
        studentIds: assignMode === 'SPECIFIC' ? selectedStudentIds : undefined,
      });

      setSuccess('Coding assignment created and distributed successfully!');
      setTimeout(() => {
        navigate('/staff/submissions');
      }, 1200);
    } catch (err: unknown) {
      console.error('Failed to create assignment', err);
      const apiErr = err as { response?: { data?: { message?: string } } };
      setError(apiErr.response?.data?.message || 'Failed to create coding assignment. Check your inputs.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <StaffLayout>
      <div style={{ maxWidth: '800px', margin: '0 auto' }}>
        <div style={{ marginBottom: '1.5rem' }}>
          <h1 style={{ fontSize: 'clamp(1.375rem, 2vw, 1.75rem)', fontWeight: 700, color: 'var(--color-neutral-900, #18181B)', margin: 0 }}>
            Assign LeetCode Practice Task
          </h1>
          <p style={{ margin: '0.25rem 0 0 0', color: 'var(--color-neutral-600, #52525B)', fontSize: '0.875rem' }}>
            Curate targeted LeetCode problem tasks for your candidates, set deadlines, and monitor submissions.
          </p>
        </div>

        {error && (
          <div role="alert" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem 1rem', backgroundColor: 'var(--color-danger-50, #FEF2F2)', color: 'var(--color-danger-700, #B91C1C)', borderRadius: '6px', marginBottom: '1.5rem', fontSize: '0.875rem' }}>
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div role="status" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem 1rem', backgroundColor: 'var(--color-success-50, #ECFDF5)', color: 'var(--color-success-700, #047857)', borderRadius: '6px', marginBottom: '1.5rem', fontSize: '0.875rem' }}>
            <CheckCircle2 size={18} />
            <span>{success}</span>
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          style={{
            backgroundColor: 'var(--surface-card, #FFFFFF)',
            border: '1px solid var(--surface-divider, #E5E7EB)',
            borderRadius: 'var(--radius-lg, 8px)',
            padding: '1.5rem',
            boxShadow: 'var(--shadow-sm, 0 1px 2px rgba(0,0,0,0.05))',
          }}
        >
          {/* Assignment Title */}
          <div style={{ marginBottom: '1.25rem' }}>
            <label style={labelStyle}>Assignment Title *</label>
            <input
              type="text"
              placeholder="e.g. Week 3 Practice: Two Sum & Hash Maps"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              style={inputStyle}
            />
          </div>

          {/* Problem URL & Difficulty Row */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1rem', marginBottom: '1.25rem' }}>
            <div>
              <label style={labelStyle}>LeetCode Problem URL *</label>
              <input
                type="url"
                placeholder="https://leetcode.com/problems/two-sum/"
                value={problemUrl}
                onChange={(e) => setProblemUrl(e.target.value)}
                required
                style={inputStyle}
              />
              <span style={{ fontSize: '0.6875rem', color: 'var(--color-neutral-500, #71717A)', marginTop: '0.25rem', display: 'block' }}>
                Must be an HTTPS LeetCode problem URL
              </span>
            </div>

            <div>
              <label style={labelStyle}>Difficulty Level *</label>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value as 'EASY' | 'MEDIUM' | 'HARD')}
                style={inputStyle}
              >
                <option value="EASY">Easy</option>
                <option value="MEDIUM">Medium</option>
                <option value="HARD">Hard</option>
              </select>
            </div>
          </div>

          {/* Topic & Target Count Row */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1rem', marginBottom: '1.25rem' }}>
            <div>
              <label style={labelStyle}>Topic / Domain *</label>
              <select
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                style={inputStyle}
              >
                {TOPICS.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>

            <div>
              <label style={labelStyle}>Required Solved Count</label>
              <input
                type="number"
                min={1}
                value={requiredProblemsCount}
                onChange={(e) => setRequiredProblemsCount(parseInt(e.target.value) || 1)}
                style={inputStyle}
              />
            </div>
          </div>

          {/* Due Date & Batch Row */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1rem', marginBottom: '1.25rem' }}>
            <div>
              <label style={labelStyle}>Due Date & Time (Optional)</label>
              <input
                type="datetime-local"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                style={inputStyle}
              />
            </div>

            <div>
              <label style={labelStyle}>Target Batch / Class Year (Optional)</label>
              <input
                type="text"
                placeholder="e.g. 2026"
                value={targetBatch}
                onChange={(e) => setTargetBatch(e.target.value)}
                style={inputStyle}
              />
            </div>
          </div>

          {/* Description & Instructions */}
          <div style={{ marginBottom: '1.25rem' }}>
            <label style={labelStyle}>Instructions & Context (Optional)</label>
            <textarea
              rows={3}
              placeholder="e.g. Focus on O(N) time complexity solution with Hash Map rather than brute force O(N^2)..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              style={inputStyle}
            />
          </div>

          {/* Optional Notes */}
          <div style={{ marginBottom: '1.25rem' }}>
            <label style={labelStyle}>Staff Notes / Solution Hints (Optional)</label>
            <textarea
              rows={2}
              placeholder="e.g. Test edge cases with negative values or empty constraints."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              style={inputStyle}
            />
          </div>

          {/* Assignment Recipient Mode */}
          <div style={{ marginBottom: '1.5rem', padding: '1rem', backgroundColor: 'var(--surface-sidebar, #F8FAFC)', borderRadius: '6px', border: '1px solid var(--surface-divider, #E5E7EB)' }}>
            <label style={{ ...labelStyle, marginBottom: '0.75rem' }}>Assigned Recipients</label>
            <div style={{ display: 'flex', gap: '1rem', marginBottom: '0.75rem' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', fontSize: '0.875rem', cursor: 'pointer' }}>
                <input
                  type="radio"
                  name="assignMode"
                  checked={assignMode === 'ALL'}
                  onChange={() => setAssignMode('ALL')}
                />
                <span>All My Assigned Students ({assignedStudents.length})</span>
              </label>

              <label style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', fontSize: '0.875rem', cursor: 'pointer' }}>
                <input
                  type="radio"
                  name="assignMode"
                  checked={assignMode === 'SPECIFIC'}
                  onChange={() => setAssignMode('SPECIFIC')}
                />
                <span>Select Specific Students</span>
              </label>
            </div>

            {assignMode === 'SPECIFIC' && (
              <div style={{ maxHeight: '180px', overflowY: 'auto', border: '1px solid var(--surface-divider, #E5E7EB)', borderRadius: '6px', padding: '0.5rem', backgroundColor: '#FFFFFF' }}>
                {assignedStudents.length === 0 ? (
                  <div style={{ fontSize: '0.8125rem', color: 'var(--color-neutral-500, #71717A)', padding: '0.5rem' }}>
                    No students currently assigned to your account.
                  </div>
                ) : (
                  assignedStudents.map((s) => (
                    <label
                      key={s.studentId}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '0.375rem 0.5rem',
                        borderRadius: '4px',
                        fontSize: '0.8125rem',
                        cursor: 'pointer',
                        backgroundColor: selectedStudentIds.includes(s.studentId) ? 'var(--color-primary-50, #EEF4FF)' : 'transparent',
                      }}
                    >
                      <span>{s.name} ({s.email})</span>
                      <input
                        type="checkbox"
                        checked={selectedStudentIds.includes(s.studentId)}
                        onChange={() => toggleStudent(s.studentId)}
                      />
                    </label>
                  ))
                )}
              </div>
            )}
          </div>

          {/* Submit Button */}
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
            <button
              type="button"
              onClick={() => navigate('/staff/dashboard')}
              style={{
                padding: '0.625rem 1.25rem',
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
              type="submit"
              disabled={loading || (assignMode === 'SPECIFIC' && selectedStudentIds.length === 0)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
                padding: '0.625rem 1.25rem',
                border: 'none',
                borderRadius: '6px',
                backgroundColor: 'var(--color-primary-600, #1D4ED8)',
                color: '#FFFFFF',
                fontWeight: 600,
                fontSize: '0.875rem',
                cursor: loading ? 'not-allowed' : 'pointer',
                opacity: loading ? 0.7 : 1,
              }}
            >
              <PlusCircle size={16} />
              <span>{loading ? 'Creating Assignment...' : 'Publish & Assign Task'}</span>
            </button>
          </div>
        </form>
      </div>
    </StaffLayout>
  );
};

const labelStyle: React.CSSProperties = {
  display: 'block',
  fontSize: '0.8125rem',
  fontWeight: 600,
  color: 'var(--color-neutral-800, #27272A)',
  marginBottom: '0.375rem',
};

const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '0.5rem 0.75rem',
  border: '1px solid var(--surface-divider, #E5E7EB)',
  borderRadius: 'var(--radius-md, 6px)',
  fontSize: '0.875rem',
  outline: 'none',
  backgroundColor: '#FFFFFF',
};
