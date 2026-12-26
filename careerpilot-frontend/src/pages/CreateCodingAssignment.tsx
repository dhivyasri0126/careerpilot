<<<<<<< HEAD
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiClient } from '../api/client';
import type { StaffStudentSummary } from '../types/staff';
import { StaffLayout } from '../components/StaffLayout';
import { PlusCircle, AlertCircle, CheckCircle2 } from 'lucide-react';
=======
import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiClient } from '../api/client';
import type { CodingAssignment, StaffStudentSummary } from '../types/staff';
import { StaffLayout } from '../components/StaffLayout';
import { PlusCircle, AlertCircle, CheckCircle2, CalendarClock, Pencil, X } from 'lucide-react';
>>>>>>> divya/main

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
<<<<<<< HEAD
];

export const CreateCodingAssignment: React.FC = () => {
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [problemUrl, setProblemUrl] = useState('');
=======
  'SQL & DBMS',
  'System Design',
  'Aptitude',
  'Communication / HR',
];

const PLATFORM_OPTIONS = [
  { value: 'LEETCODE', label: 'LeetCode', placeholder: 'https://leetcode.com/problems/two-sum/' },
  { value: 'GEEKSFORGEEKS', label: 'GeeksforGeeks', placeholder: 'https://www.geeksforgeeks.org/problems/...' },
  { value: 'HACKERRANK', label: 'HackerRank', placeholder: 'https://www.hackerrank.com/challenges/...' },
  { value: 'CUSTOM', label: 'Custom Assignment', placeholder: 'Optional HTTPS reference URL' },
] as const;

type PlatformValue = typeof PLATFORM_OPTIONS[number]['value'];

function toLocalDateTimeInput(iso?: string): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export const CreateCodingAssignment: React.FC = () => {
  const navigate = useNavigate();

  const [tab, setTab] = useState<'create' | 'manage'>('create');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [platform, setPlatform] = useState<PlatformValue>('LEETCODE');
  const [assignmentType, setAssignmentType] = useState<'CODING_PROBLEM' | 'CUSTOM'>('CODING_PROBLEM');
  const [problemUrl, setProblemUrl] = useState('');
  const [expectedOutcomes, setExpectedOutcomes] = useState('');
>>>>>>> divya/main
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

<<<<<<< HEAD
=======
  // Existing assignments list & edit modal
  const [existing, setExisting] = useState<CodingAssignment[]>([]);
  const [loadingList, setLoadingList] = useState(false);
  const [editing, setEditing] = useState<CodingAssignment | null>(null);
  const [editDueDate, setEditDueDate] = useState('');
  const [editTitle, setEditTitle] = useState('');
  const [editExpectedOutcomes, setEditExpectedOutcomes] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);

>>>>>>> divya/main
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

<<<<<<< HEAD
=======
  const loadExisting = useCallback(async () => {
    try {
      setLoadingList(true);
      const res = await apiClient.get<CodingAssignment[]>('/staff/assignments');
      setExisting(res.data);
    } catch {
      // non-blocking
    } finally {
      setLoadingList(false);
    }
  }, []);

>>>>>>> divya/main
  useEffect(() => {
    const fetchStudents = async () => {
      try {
        const res = await apiClient.get<{ content: StaffStudentSummary[] }>('/staff/students?size=100');
        setAssignedStudents(res.data.content);
      } catch (err) {
        console.error('Failed to load students for assignment selector', err);
      }
    };
<<<<<<< HEAD
    fetchStudents();
  }, []);
=======
    void fetchStudents();
    void loadExisting();
  }, [loadExisting]);
>>>>>>> divya/main

  const toggleStudent = (id: number) => {
    setSelectedStudentIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

<<<<<<< HEAD
=======
  const handlePlatformChange = (next: PlatformValue) => {
    setPlatform(next);
    setAssignmentType(next === 'CUSTOM' ? 'CUSTOM' : 'CODING_PROBLEM');
  };

>>>>>>> divya/main
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

<<<<<<< HEAD
    // Validate problem URL
    if (!problemUrl.startsWith('https://leetcode.com/problems/') && !problemUrl.startsWith('https://www.leetcode.com/problems/')) {
      setError('Problem URL must be a valid HTTPS LeetCode problem URL (e.g. https://leetcode.com/problems/two-sum/)');
=======
    const trimmedUrl = problemUrl.trim();
    if (platform !== 'CUSTOM' && !trimmedUrl) {
      setError(`Provide a valid HTTPS ${platform} problem URL, or switch platform to Custom Assignment.`);
      return;
    }
    if (trimmedUrl && !trimmedUrl.startsWith('https://')) {
      setError('Problem/reference URL must use HTTPS.');
>>>>>>> divya/main
      return;
    }

    try {
      setLoading(true);
      await apiClient.post('/staff/assignments', {
        title: title.trim(),
        description: description.trim() || undefined,
<<<<<<< HEAD
        problemUrl: problemUrl.trim(),
=======
        problemUrl: trimmedUrl || undefined,
        platform,
        assignmentType,
        expectedOutcomes: expectedOutcomes.trim() || undefined,
>>>>>>> divya/main
        difficulty,
        topic,
        targetBatch: targetBatch.trim() || undefined,
        dueDate: dueDate ? new Date(dueDate).toISOString() : undefined,
        requiredProblemsCount: Number(requiredProblemsCount),
        notes: notes.trim() || undefined,
        studentIds: assignMode === 'SPECIFIC' ? selectedStudentIds : undefined,
      });

<<<<<<< HEAD
      setSuccess('Coding assignment created and distributed successfully!');
=======
      setSuccess('Assignment created, distributed, and email notifications queued!');
      setTitle('');
      setDescription('');
      setProblemUrl('');
      setExpectedOutcomes('');
      setNotes('');
      setDueDate('');
      await loadExisting();
>>>>>>> divya/main
      setTimeout(() => {
        navigate('/staff/submissions');
      }, 1200);
    } catch (err: unknown) {
      console.error('Failed to create assignment', err);
      const apiErr = err as { response?: { data?: { message?: string } } };
<<<<<<< HEAD
      setError(apiErr.response?.data?.message || 'Failed to create coding assignment. Check your inputs.');
=======
      setError(apiErr.response?.data?.message || 'Failed to create assignment. Check your inputs.');
>>>>>>> divya/main
    } finally {
      setLoading(false);
    }
  };

<<<<<<< HEAD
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
=======
  const openEditModal = (a: CodingAssignment) => {
    setEditing(a);
    setEditTitle(a.title);
    setEditDueDate(toLocalDateTimeInput(a.dueDate));
    setEditExpectedOutcomes(a.expectedOutcomes || '');
    setEditDescription(a.description || '');
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    try {
      setSavingEdit(true);
      setError(null);
      await apiClient.put(`/staff/assignments/${editing.id}`, {
        title: editTitle.trim(),
        description: editDescription.trim() || undefined,
        problemUrl: editing.problemUrl || undefined,
        platform: editing.platform,
        assignmentType: editing.assignmentType,
        expectedOutcomes: editExpectedOutcomes.trim() || undefined,
        difficulty: editing.difficulty,
        topic: editing.topic,
        targetBatch: editing.targetBatch || undefined,
        dueDate: editDueDate ? new Date(editDueDate).toISOString() : undefined,
        requiredProblemsCount: editing.requiredProblemsCount,
        notes: editing.notes || undefined,
      });
      setEditing(null);
      setSuccess('Assignment updated! If the deadline changed, students are notified by email.');
      await loadExisting();
    } catch (err: unknown) {
      const apiErr = err as { response?: { data?: { message?: string } } };
      setError(apiErr.response?.data?.message || 'Failed to update assignment.');
    } finally {
      setSavingEdit(false);
    }
  };

  const activePlatformMeta = PLATFORM_OPTIONS.find((p) => p.value === platform) || PLATFORM_OPTIONS[0];

  return (
    <StaffLayout>
      <div style={{ maxWidth: '960px', margin: '0 auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.25rem' }}>
          <div>
            <h1 style={{ fontSize: 'clamp(1.375rem, 2vw, 1.75rem)', fontWeight: 700, color: 'var(--color-neutral-900, #18181B)', margin: 0 }}>
              Staff Task Assignment
            </h1>
            <p style={{ margin: '0.25rem 0 0 0', color: 'var(--color-neutral-600, #52525B)', fontSize: '0.875rem' }}>
              Assign LeetCode, GeeksforGeeks, HackerRank, or custom tasks with deadlines, expected outcomes, and automatic email alerts.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button type="button" onClick={() => setTab('create')} style={tabBtn(tab === 'create')}>
              Create Task
            </button>
            <button type="button" onClick={() => setTab('manage')} style={tabBtn(tab === 'manage')}>
              Manage & Deadlines ({existing.length})
            </button>
          </div>
        </div>

        {error && (
          <div role="alert" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem 1rem', backgroundColor: 'var(--color-danger-50, #FEF2F2)', color: 'var(--color-danger-700, #B91C1C)', borderRadius: '6px', marginBottom: '1.25rem', fontSize: '0.875rem' }}>
>>>>>>> divya/main
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        {success && (
<<<<<<< HEAD
          <div role="status" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem 1rem', backgroundColor: 'var(--color-success-50, #ECFDF5)', color: 'var(--color-success-700, #047857)', borderRadius: '6px', marginBottom: '1.5rem', fontSize: '0.875rem' }}>
=======
          <div role="status" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem 1rem', backgroundColor: 'var(--color-success-50, #ECFDF5)', color: 'var(--color-success-700, #047857)', borderRadius: '6px', marginBottom: '1.25rem', fontSize: '0.875rem' }}>
>>>>>>> divya/main
            <CheckCircle2 size={18} />
            <span>{success}</span>
          </div>
        )}

<<<<<<< HEAD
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
=======
        {tab === 'create' ? (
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
            {/* Platform & Type Row */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem', marginBottom: '1.25rem' }}>
              <div>
                <label style={labelStyle}>Platform / Source *</label>
                <select
                  value={platform}
                  onChange={(e) => handlePlatformChange(e.target.value as PlatformValue)}
                  style={inputStyle}
                >
                  {PLATFORM_OPTIONS.map((p) => (
                    <option key={p.value} value={p.value}>{p.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label style={labelStyle}>Assignment Type *</label>
                <select
                  value={assignmentType}
                  onChange={(e) => setAssignmentType(e.target.value as 'CODING_PROBLEM' | 'CUSTOM')}
                  style={inputStyle}
                >
                  <option value="CODING_PROBLEM">Coding Problem</option>
                  <option value="CUSTOM">Custom Task / Mini-Project</option>
                </select>
              </div>
            </div>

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
                <label style={labelStyle}>
                  {platform === 'CUSTOM' ? 'Reference URL (Optional HTTPS)' : `${activePlatformMeta.label} Problem URL *`}
                </label>
                <input
                  type="url"
                  placeholder={activePlatformMeta.placeholder}
                  value={problemUrl}
                  onChange={(e) => setProblemUrl(e.target.value)}
                  required={platform !== 'CUSTOM'}
                  style={inputStyle}
                />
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
                <select value={topic} onChange={(e) => setTopic(e.target.value)} style={inputStyle}>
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
                  onChange={(e) => setRequiredProblemsCount(parseInt(e.target.value, 10) || 1)}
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

            {/* Expected Outcomes */}
            <div style={{ marginBottom: '1.25rem' }}>
              <label style={labelStyle}>Expected Outcomes (Optional)</label>
              <textarea
                rows={2}
                placeholder="e.g. O(N) time solution, clean code comments, and edge-case test explanation."
                value={expectedOutcomes}
                onChange={(e) => setExpectedOutcomes(e.target.value)}
                style={inputStyle}
              />
            </div>

            {/* Description & Instructions */}
            <div style={{ marginBottom: '1.25rem' }}>
              <label style={labelStyle}>Instructions & Context (Optional)</label>
              <textarea
                rows={3}
                placeholder="Describe the assignment requirements and evaluation criteria..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                style={inputStyle}
              />
            </div>

            {/* Optional Notes */}
            <div style={{ marginBottom: '1.25rem' }}>
              <label style={labelStyle}>Staff Notes / Hints (Optional)</label>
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
              <div style={{ display: 'flex', gap: '1rem', marginBottom: '0.75rem', flexWrap: 'wrap' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', fontSize: '0.875rem', cursor: 'pointer' }}>
                  <input type="radio" name="assignMode" checked={assignMode === 'ALL'} onChange={() => setAssignMode('ALL')} />
                  <span>All My Assigned Students ({assignedStudents.length})</span>
                </label>

                <label style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', fontSize: '0.875rem', cursor: 'pointer' }}>
                  <input type="radio" name="assignMode" checked={assignMode === 'SPECIFIC'} onChange={() => setAssignMode('SPECIFIC')} />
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
                        <input type="checkbox" checked={selectedStudentIds.includes(s.studentId)} onChange={() => toggleStudent(s.studentId)} />
                      </label>
                    ))
                  )}
                </div>
              )}
            </div>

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
                <span>{loading ? 'Creating...' : 'Publish & Assign Task'}</span>
              </button>
            </div>
          </form>
        ) : (
          <div style={{ background: '#FFFFFF', border: '1px solid #E5E7EB', borderRadius: '12px', overflow: 'hidden' }}>
            {loadingList ? (
              <div style={{ padding: '2rem', textAlign: 'center', color: '#64748B' }}>Loading assignments...</div>
            ) : existing.length === 0 ? (
              <div style={{ padding: '2rem', textAlign: 'center', color: '#64748B' }}>No assignments created yet.</div>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8125rem' }}>
                  <thead>
                    <tr style={{ background: '#F8FAFC', textAlign: 'left', color: '#475569' }}>
                      <th style={th}>Task</th>
                      <th style={th}>Platform</th>
                      <th style={th}>Due Date</th>
                      <th style={th}>Progress</th>
                      <th style={th}>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {existing.map((a) => (
                      <tr key={a.id} style={{ borderTop: '1px solid #E2E8F0' }}>
                        <td style={td}>
                          <strong>{a.title}</strong>
                          <div style={{ fontSize: '0.72rem', color: '#64748B' }}>{a.topic} · {a.difficulty}</div>
                        </td>
                        <td style={td}>
                          <span style={{ padding: '0.15rem 0.5rem', borderRadius: '999px', fontSize: '0.7rem', fontWeight: 700, background: '#EEF2FF', color: '#4338CA' }}>
                            {a.platform || 'LEETCODE'}
                          </span>
                        </td>
                        <td style={td}>
                          {a.dueDate ? (
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                              <CalendarClock size={13} color="#64748B" />
                              {new Date(a.dueDate).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}
                            </span>
                          ) : (
                            'No deadline'
                          )}
                        </td>
                        <td style={td}>
                          {a.completedCount}/{a.assignedCount} done · {a.pendingReviewCount} review
                          {a.overdueCount > 0 && (
                            <span style={{ color: '#B91C1C', fontWeight: 600 }}> · {a.overdueCount} overdue</span>
                          )}
                        </td>
                        <td style={td}>
                          <button
                            type="button"
                            onClick={() => openEditModal(a)}
                            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', padding: '0.3rem 0.65rem', borderRadius: '6px', border: '1px solid #CBD5E1', background: '#FFFFFF', fontSize: '0.75rem', fontWeight: 600, cursor: 'pointer' }}
                          >
                            <Pencil size={12} /> Edit Deadline
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Edit Assignment / Deadline Modal */}
        {editing && (
          <div style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.55)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem', zIndex: 60 }}>
            <form onSubmit={handleSaveEdit} style={{ background: '#FFFFFF', borderRadius: '14px', maxWidth: '520px', width: '100%', padding: '1.35rem', display: 'grid', gap: '0.75rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h2 style={{ margin: 0, fontSize: '1.05rem' }}>Edit Assignment & Deadline</h2>
                <button type="button" onClick={() => setEditing(null)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}><X size={18} /></button>
              </div>
              <p style={{ margin: 0, fontSize: '0.78rem', color: '#64748B' }}>
                Changing the deadline automatically queues an email notification to assigned students.
              </p>
              <label style={labelStyle}>Title *
                <input required value={editTitle} onChange={(e) => setEditTitle(e.target.value)} style={inputStyle} />
              </label>
              <label style={labelStyle}>Deadline
                <input type="datetime-local" value={editDueDate} onChange={(e) => setEditDueDate(e.target.value)} style={inputStyle} />
              </label>
              <label style={labelStyle}>Expected Outcomes
                <textarea rows={2} value={editExpectedOutcomes} onChange={(e) => setEditExpectedOutcomes(e.target.value)} style={inputStyle} />
              </label>
              <label style={labelStyle}>Description
                <textarea rows={2} value={editDescription} onChange={(e) => setEditDescription(e.target.value)} style={inputStyle} />
              </label>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                <button type="button" onClick={() => setEditing(null)} style={{ padding: '0.45rem 0.9rem', borderRadius: '6px', border: '1px solid #CBD5E1', background: '#FFFFFF', cursor: 'pointer' }}>Cancel</button>
                <button type="submit" disabled={savingEdit} style={{ padding: '0.45rem 1rem', borderRadius: '6px', border: 'none', background: '#5B4FE9', color: '#FFFFFF', fontWeight: 600, cursor: 'pointer' }}>
                  {savingEdit ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        )}
>>>>>>> divya/main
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
<<<<<<< HEAD
=======

const tabBtn = (active: boolean): React.CSSProperties => ({
  padding: '0.45rem 0.9rem',
  borderRadius: '8px',
  border: active ? '1px solid #5B4FE9' : '1px solid #CBD5E1',
  background: active ? '#5B4FE9' : '#FFFFFF',
  color: active ? '#FFFFFF' : '#334155',
  fontWeight: 600,
  fontSize: '0.8125rem',
  cursor: 'pointer',
});

const th: React.CSSProperties = { padding: '0.65rem 0.75rem', fontWeight: 600 };
const td: React.CSSProperties = { padding: '0.65rem 0.75rem', color: '#334155' };
>>>>>>> divya/main
