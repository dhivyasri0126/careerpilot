import React, { useEffect, useState } from 'react';
import {
  fetchStaffMaterials,
  uploadStaffMaterial,
  updateStaffMaterial,
  togglePublishMaterial,
  deleteStaffMaterial,
  downloadMaterial,
  type StudyMaterial,
} from '../../api/materials';
import { Upload, FileText, Trash2, Edit2, Download, Eye, EyeOff, Plus, X } from 'lucide-react';

const ALLOWED_ACCEPT = '.pdf,.ppt,.pptx,.doc,.docx';
const CATEGORIES = ['DSA', 'System Design', 'DBMS', 'OS', 'CN', 'Aptitude', 'Interview Prep', 'General'];

const formatBytes = (bytes: number): string => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

export const StaffStudyMaterialsSection: React.FC = () => {
  const [materials, setMaterials] = useState<StudyMaterial[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('DSA');
  const [tags, setTags] = useState('');
  const [published, setPublished] = useState(true);
  const [file, setFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const loadMaterials = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchStaffMaterials();
      setMaterials(data);
    } catch {
      setError('Failed to load study materials.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMaterials();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setDescription('');
    setCategory('DSA');
    setTags('');
    setPublished(true);
    setFile(null);
    setShowForm(false);
  };

  const startEdit = (m: StudyMaterial) => {
    setEditingId(m.id);
    setTitle(m.title);
    setDescription(m.description || '');
    setCategory(m.category);
    setTags(m.tags.join(', '));
    setPublished(m.published);
    setFile(null);
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!title.trim()) {
      setError('Title is required.');
      return;
    }

    setSubmitting(true);
    try {
      if (editingId !== null) {
        await updateStaffMaterial(editingId, {
          title: title.trim(),
          description: description.trim() || undefined,
          category,
          tags: tags.trim() || undefined,
          published,
        });
        setSuccess('Study material updated.');
      } else {
        if (!file) {
          setError('Please select a PDF, PPT, PPTX, DOC, or DOCX file.');
          setSubmitting(false);
          return;
        }
        const formData = new FormData();
        formData.append('file', file);
        formData.append('title', title.trim());
        if (description.trim()) formData.append('description', description.trim());
        formData.append('category', category);
        if (tags.trim()) formData.append('tags', tags.trim());
        formData.append('published', String(published));
        await uploadStaffMaterial(formData);
        setSuccess('Study material uploaded.');
      }
      resetForm();
      await loadMaterials();
    } catch (err: unknown) {
      const apiErr = err as { response?: { data?: { message?: string } } };
      setError(apiErr.response?.data?.message || 'Failed to save study material.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleTogglePublish = async (m: StudyMaterial) => {
    setError(null);
    try {
      await togglePublishMaterial(m.id, !m.published);
      await loadMaterials();
    } catch {
      setError('Failed to update publish status.');
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Delete this study material?')) return;
    setError(null);
    try {
      await deleteStaffMaterial(id);
      setSuccess('Study material deleted.');
      await loadMaterials();
    } catch {
      setError('Failed to delete study material.');
    }
  };

  return (
    <section
      style={{
        backgroundColor: '#FFFFFF',
        border: '1px solid #E2E8F0',
        borderRadius: '14px',
        padding: '1.5rem',
        marginBottom: '1.5rem',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1rem' }}>
        <div>
          <h2 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 700, color: '#0F172A' }}>
            Study Materials (Files)
          </h2>
          <p style={{ margin: '0.25rem 0 0', fontSize: '0.875rem', color: '#64748B' }}>
            Upload PDF, PPT, PPTX, DOC, or DOCX study materials for students.
          </p>
        </div>
        <button
          type="button"
          onClick={() => (showForm ? resetForm() : setShowForm(true))}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.4rem',
            padding: '0.6rem 1rem',
            borderRadius: '10px',
            border: 'none',
            background: showForm ? '#E2E8F0' : 'linear-gradient(135deg, #0284C7 0%, #06B6D4 100%)',
            color: showForm ? '#0F172A' : '#FFFFFF',
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          {showForm ? <X size={16} /> : <Plus size={16} />}
          {showForm ? 'Cancel' : 'Upload Material'}
        </button>
      </div>

      {error && (
        <div role="alert" style={{ padding: '0.75rem 1rem', borderRadius: '8px', backgroundColor: '#FEF2F2', color: '#B91C1C', border: '1px solid #FECACA', marginBottom: '1rem', fontSize: '0.875rem' }}>
          {error}
        </div>
      )}
      {success && (
        <div style={{ padding: '0.75rem 1rem', borderRadius: '8px', backgroundColor: '#ECFEFF', color: '#0E7490', border: '1px solid #A5F3FC', marginBottom: '1rem', fontSize: '0.875rem' }}>
          {success}
        </div>
      )}

      {showForm && (
        <form onSubmit={handleSubmit} style={{ backgroundColor: '#F8FAFC', padding: '1.25rem', borderRadius: '12px', border: '1px solid #E2E8F0', marginBottom: '1.25rem', display: 'grid', gap: '0.875rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.875rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: '0.35rem' }}>Title *</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Dynamic Programming Patterns"
                style={{ width: '100%', padding: '0.55rem 0.75rem', borderRadius: '8px', border: '1px solid #CBD5E1' }}
                required
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: '0.35rem' }}>Category *</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                style={{ width: '100%', padding: '0.55rem 0.75rem', borderRadius: '8px', border: '1px solid #CBD5E1' }}
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: '0.35rem' }}>Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
              placeholder="Brief overview of what this material covers..."
              style={{ width: '100%', padding: '0.55rem 0.75rem', borderRadius: '8px', border: '1px solid #CBD5E1' }}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.875rem', alignItems: 'center' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: '0.35rem' }}>Tags (comma-separated)</label>
              <input
                type="text"
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                placeholder="dp, arrays, interview"
                style={{ width: '100%', padding: '0.55rem 0.75rem', borderRadius: '8px', border: '1px solid #CBD5E1' }}
              />
            </div>
            {editingId === null && (
              <div>
                <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: '0.35rem' }}>File (PDF, PPT, PPTX, DOC, DOCX) *</label>
                <input
                  type="file"
                  accept={ALLOWED_ACCEPT}
                  onChange={(e) => setFile(e.target.files?.[0] || null)}
                  style={{ width: '100%' }}
                />
              </div>
            )}
          </div>

          <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem', fontWeight: 500 }}>
            <input type="checkbox" checked={published} onChange={(e) => setPublished(e.target.checked)} />
            Publish immediately for students
          </label>

          <div>
            <button
              type="submit"
              disabled={submitting}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                padding: '0.6rem 1.25rem',
                borderRadius: '8px',
                border: 'none',
                background: '#0284C7',
                color: '#FFFFFF',
                fontWeight: 600,
                cursor: submitting ? 'not-allowed' : 'pointer',
              }}
            >
              <Upload size={16} />
              {submitting ? 'Saving...' : editingId !== null ? 'Update Material' : 'Upload Material'}
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <p style={{ color: '#64748B', fontSize: '0.875rem' }}>Loading study materials...</p>
      ) : materials.length === 0 ? (
        <p style={{ color: '#64748B', fontSize: '0.875rem' }}>No study materials uploaded yet.</p>
      ) : (
        <div style={{ display: 'grid', gap: '0.75rem' }}>
          {materials.map((m) => (
            <div
              key={m.id}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '0.75rem',
                padding: '0.875rem 1rem',
                borderRadius: '10px',
                border: '1px solid #E2E8F0',
                backgroundColor: '#FFFFFF',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem', flex: '1 1 260px' }}>
                <FileText size={20} color="#0284C7" style={{ marginTop: '0.15rem', flexShrink: 0 }} />
                <div>
                  <div style={{ fontWeight: 700, color: '#0F172A', fontSize: '0.9375rem' }}>
                    {m.title}{' '}
                    <span style={{ fontSize: '0.72rem', padding: '0.15rem 0.5rem', borderRadius: '999px', backgroundColor: m.published ? '#DCFCE7' : '#F1F5F9', color: m.published ? '#166534' : '#475569', marginLeft: '0.4rem' }}>
                      {m.published ? 'Published' : 'Draft'}
                    </span>
                  </div>
                  {m.description && <div style={{ fontSize: '0.8125rem', color: '#475569', marginTop: '0.2rem' }}>{m.description}</div>}
                  <div style={{ fontSize: '0.75rem', color: '#64748B', marginTop: '0.25rem' }}>
                    {m.category} · {m.fileType} · {formatBytes(m.fileSize)} · {m.fileName}
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <button type="button" onClick={() => downloadMaterial(m.id, m.fileName, true)} title="Download" style={{ padding: '0.45rem', borderRadius: '8px', border: '1px solid #E2E8F0', background: '#FFFFFF', cursor: 'pointer' }}>
                  <Download size={15} color="#0284C7" />
                </button>
                <button type="button" onClick={() => handleTogglePublish(m)} title={m.published ? 'Unpublish' : 'Publish'} style={{ padding: '0.45rem', borderRadius: '8px', border: '1px solid #E2E8F0', background: '#FFFFFF', cursor: 'pointer' }}>
                  {m.published ? <EyeOff size={15} color="#475569" /> : <Eye size={15} color="#059669" />}
                </button>
                <button type="button" onClick={() => startEdit(m)} title="Edit" style={{ padding: '0.45rem', borderRadius: '8px', border: '1px solid #E2E8F0', background: '#FFFFFF', cursor: 'pointer' }}>
                  <Edit2 size={15} color="#0284C7" />
                </button>
                <button type="button" onClick={() => handleDelete(m.id)} title="Delete" style={{ padding: '0.45rem', borderRadius: '8px', border: '1px solid #FECACA', background: '#FEF2F2', cursor: 'pointer' }}>
                  <Trash2 size={15} color="#DC2626" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};
