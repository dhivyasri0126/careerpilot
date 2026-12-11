import React, { useCallback, useEffect, useState } from 'react';
import {
  fetchStaffMaterials,
  uploadStaffMaterial,
  updateStaffMaterial,
  togglePublishMaterial,
  deleteStaffMaterial,
  downloadMaterial,
  type StudyMaterial,
  type StudyMaterialType,
} from '../../api/materials';
import { Upload, FileText, Trash2, Edit2, Download, Eye, EyeOff, Plus, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const ALLOWED_ACCEPT = '.pdf,.ppt,.pptx,.doc,.docx';
const CATEGORIES = ['DSA', 'System Design', 'DBMS', 'OS', 'CN', 'Aptitude', 'Interview Prep', 'General'];
const MATERIAL_TYPES: Array<{ value: StudyMaterialType; label: string }> = [
  { value: 'NOTES', label: 'Notes' },
  { value: 'TUTORIAL', label: 'Tutorial' },
  { value: 'PRACTICE_SET', label: 'Practice Set' },
  { value: 'REFERENCE', label: 'Reference' },
];
const MAX_FILE_SIZE_BYTES = 25 * 1024 * 1024;

const formatBytes = (bytes: number): string => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

export const StaffStudyMaterialsSection: React.FC = () => {
  const { user } = useAuth();
  const [materials, setMaterials] = useState<StudyMaterial[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('DSA');
  const [materialType, setMaterialType] = useState<StudyMaterialType>('NOTES');
  const [tags, setTags] = useState('');
  const [published, setPublished] = useState(true);
  const [file, setFile] = useState<File | null>(null);
  const [pdfPreviewUrl, setPdfPreviewUrl] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const isSuperAdmin = user?.role === 'SUPER_ADMIN';

  useEffect(() => {
    if (!pdfPreviewUrl) return undefined;
    return () => URL.revokeObjectURL(pdfPreviewUrl);
  }, [pdfPreviewUrl]);

  const loadMaterials = useCallback(async () => {
    try {
      const data = await fetchStaffMaterials();
      setMaterials(data);
    } catch {
      setError('Failed to load study materials.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void Promise.resolve().then(loadMaterials);
  }, [loadMaterials]);

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setDescription('');
    setCategory('DSA');
    setMaterialType('NOTES');
    setTags('');
    setPublished(true);
    setFile(null);
    setPdfPreviewUrl(null);
    setShowForm(false);
  };

  const startEdit = (m: StudyMaterial) => {
    setEditingId(m.id);
    setTitle(m.title);
    setDescription(m.description || '');
    setCategory(m.category);
    setMaterialType(m.materialType);
    setTags(m.tags.join(', '));
    setPublished(m.published);
    setFile(null);
    setPdfPreviewUrl(null);
    setShowForm(true);
  };

  const handleFileChange = (selectedFile: File | null) => {
    setFile(selectedFile);
    setPdfPreviewUrl(
      selectedFile && selectedFile.name.toLowerCase().endsWith('.pdf')
        ? URL.createObjectURL(selectedFile)
        : null,
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!title.trim()) {
      setError('Title is required.');
      return;
    }
    if (editingId === null && file && file.size > MAX_FILE_SIZE_BYTES) {
      setError('File size exceeds the 25 MB limit.');
      return;
    }

    setSubmitting(true);
    try {
      if (editingId !== null) {
        await updateStaffMaterial(editingId, {
          title: title.trim(),
          description: description.trim() || undefined,
          category,
          materialType,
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
        formData.append('materialType', materialType);
        if (tags.trim()) formData.append('tags', tags.trim());
        formData.append('published', String(published));
        await uploadStaffMaterial(formData);
        setSuccess(published ? 'Study material published.' : 'Study material saved as a draft.');
      }
      resetForm();
      setLoading(true);
      await loadMaterials();
    } catch (err: unknown) {
      const responseData = typeof err === 'object' && err !== null && 'response' in err
        ? (err as { response?: { data?: unknown } }).response?.data
        : undefined;
      const apiMessage = typeof responseData === 'object' && responseData !== null
        ? ('message' in responseData && typeof responseData.message === 'string'
          ? responseData.message
          : 'detail' in responseData && typeof responseData.detail === 'string'
            ? responseData.detail
            : undefined)
        : undefined;
      setError(apiMessage || 'Failed to save study material. Please retry.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleTogglePublish = async (m: StudyMaterial) => {
    setError(null);
    try {
      await togglePublishMaterial(m.id, !m.published);
      setSuccess(m.published ? 'Study material unpublished.' : 'Study material published.');
      setLoading(true);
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
      setLoading(true);
      await loadMaterials();
    } catch {
      setError('Failed to delete study material.');
    }
  };

  const handleDownload = async (material: StudyMaterial) => {
    setError(null);
    try {
      await downloadMaterial(material.id, material.fileName, true);
    } catch {
      setError('Could not download this study material. Please retry.');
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
            background: showForm ? 'var(--color-neutral-100, #F4F4F5)' : 'var(--cp-brand-gradient, linear-gradient(135deg, #5B4FE9 0%, #7C3AED 100%))',
            color: showForm ? 'var(--color-neutral-800, #27272A)' : '#FFFFFF',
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
        <div role="status" style={{ padding: '0.75rem 1rem', borderRadius: '8px', backgroundColor: 'var(--color-success-50, #ECFDF5)', color: 'var(--color-success-700, #047857)', border: '1px solid var(--color-success-100, #D1FAE5)', marginBottom: '1rem', fontSize: '0.875rem' }}>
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
            <div>
              <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: '0.35rem' }}>Material type *</label>
              <select
                value={materialType}
                onChange={(e) => setMaterialType(e.target.value as StudyMaterialType)}
                style={{ width: '100%', padding: '0.55rem 0.75rem', borderRadius: '8px', border: '1px solid #CBD5E1' }}
              >
                {MATERIAL_TYPES.map((type) => (
                  <option key={type.value} value={type.value}>{type.label}</option>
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
                  aria-describedby="study-material-file-guidance"
                  onChange={(e) => handleFileChange(e.target.files?.[0] || null)}
                  style={{ width: '100%' }}
                />
                <small id="study-material-file-guidance" style={{ display: 'block', marginTop: '0.3rem', color: 'var(--color-neutral-600, #52525B)' }}>
                  PDF, PPT, PPTX, DOC or DOCX · Maximum 25 MB
                </small>
              </div>
            )}
          </div>

          {file && (
            <div style={{ display: 'grid', gap: '0.5rem', padding: '0.75rem', borderRadius: '10px', border: '1px solid var(--surface-divider, #E6E8F0)', backgroundColor: '#FFFFFF' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--color-neutral-700, #3F3F46)', fontSize: '0.8125rem' }}>
                <FileText size={17} color="var(--color-primary-600, #4F46E5)" aria-hidden="true" />
                <strong>{file.name}</strong>
                <span>({formatBytes(file.size)})</span>
              </div>
              {pdfPreviewUrl ? (
                <iframe title={`Preview of ${file.name}`} src={pdfPreviewUrl} style={{ width: '100%', height: '280px', border: '1px solid var(--surface-divider, #E6E8F0)', borderRadius: '8px' }} />
              ) : (
                <p style={{ margin: 0, color: 'var(--color-neutral-600, #52525B)', fontSize: '0.8125rem' }}>
                  A browser preview is not available for this document type. Students can download it after publication.
                </p>
              )}
            </div>
          )}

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
                background: 'var(--cp-brand-gradient, linear-gradient(135deg, #5B4FE9 0%, #7C3AED 100%))',
                color: '#FFFFFF',
                fontWeight: 600,
                cursor: submitting ? 'not-allowed' : 'pointer',
              }}
            >
              <Upload size={16} />
              {submitting ? 'Publishing…' : editingId !== null ? 'Update Material' : published ? 'Publish Material' : 'Save Draft'}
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
                    {m.category} · {MATERIAL_TYPES.find((type) => type.value === m.materialType)?.label ?? m.materialType} · {m.fileType} · {formatBytes(m.fileSize)}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: '#64748B', marginTop: '0.2rem' }}>
                    Uploaded by {m.uploadedByName} · {new Date(m.createdAt).toLocaleString()}
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <button type="button" onClick={() => void handleDownload(m)} title="Download" aria-label={`Download ${m.title}`} style={{ padding: '0.45rem', borderRadius: '8px', border: '1px solid #E2E8F0', background: '#FFFFFF', cursor: 'pointer' }}>
                  <Download size={15} color="#0284C7" />
                </button>
                {(isSuperAdmin || m.uploadedById === user?.id) && (
                  <>
                    <button type="button" onClick={() => void handleTogglePublish(m)} title={m.published ? 'Unpublish' : 'Publish'} aria-label={`${m.published ? 'Unpublish' : 'Publish'} ${m.title}`} style={{ padding: '0.45rem', borderRadius: '8px', border: '1px solid #E2E8F0', background: '#FFFFFF', cursor: 'pointer' }}>
                      {m.published ? <EyeOff size={15} color="#475569" /> : <Eye size={15} color="#059669" />}
                    </button>
                    <button type="button" onClick={() => startEdit(m)} title="Edit" aria-label={`Edit ${m.title}`} style={{ padding: '0.45rem', borderRadius: '8px', border: '1px solid #E2E8F0', background: '#FFFFFF', cursor: 'pointer' }}>
                      <Edit2 size={15} color="#4F46E5" />
                    </button>
                    <button type="button" onClick={() => void handleDelete(m.id)} title="Delete" aria-label={`Delete ${m.title}`} style={{ padding: '0.45rem', borderRadius: '8px', border: '1px solid #FECACA', background: '#FEF2F2', cursor: 'pointer' }}>
                      <Trash2 size={15} color="#DC2626" />
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};
