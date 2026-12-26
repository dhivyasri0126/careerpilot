import React, { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { BookOpen, ExternalLink, Pencil, Plus, Trash2 } from 'lucide-react';
import { apiClient } from '../api/client';
import { StaffLayout } from '../components/StaffLayout';
<<<<<<< HEAD
import { StaffStudyMaterialsSection } from '../components/materials/StaffStudyMaterialsSection';
=======
import { StaffMaterialsManager } from '../components/StaffMaterialsManager';
>>>>>>> divya/main
import { useAuth } from '../context/AuthContext';
import type {
  LearningCatalog,
  LearningResource,
  LearningResourcePayload,
} from '../types/learning';

const emptyForm: LearningResourcePayload = {
  topicId: 0,
  title: '',
  resourceType: 'LINK',
  url: '',
  sourceName: '',
  description: '',
};

const resourceTypes = ['LINK', 'VIDEO', 'PDF', 'NOTE'] as const;

function isLearningResourceType(value: string): value is LearningResourcePayload['resourceType'] {
  return resourceTypes.some((type) => type === value);
}

function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError<{ detail?: string; message?: string }>(error)) {
    return error.response?.data?.detail || error.response?.data?.message || 'Could not save this resource.';
  }
  return error instanceof Error ? error.message : 'Could not save this resource.';
}

function flattenResources(catalog: LearningCatalog | null): LearningResource[] {
  return (catalog?.categories ?? []).flatMap((category) =>
    category.topics.flatMap((topic) => topic.resources)
  );
}

export const StaffNotes: React.FC = () => {
  const { user } = useAuth();
  const [catalog, setCatalog] = useState<LearningCatalog | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<LearningResourcePayload>(emptyForm);

  const resources = useMemo(() => flattenResources(catalog), [catalog]);
  const isSuperAdmin = user?.role === 'SUPER_ADMIN';

  const loadCatalog = async () => {
    try {
      const response = await apiClient.get<LearningCatalog>('/learning/catalog');
      setCatalog(response.data);
      setError(null);
    } catch (requestError: unknown) {
      console.error('Failed to load staff learning resources', requestError);
      setError(getErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadCatalog();
  }, []);

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
  };

  const startEditing = (resource: LearningResource) => {
    setForm({
      topicId: resource.topicId,
      title: resource.title,
      resourceType: resource.resourceType,
      url: resource.url,
      sourceName: resource.sourceName,
      description: resource.description ?? '',
    });
    setEditingId(resource.id);
    setError(null);
    setSuccess(null);
    document.getElementById('staff-notes-title')?.focus();
  };

  const saveResource = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setSuccess(null);
    setSaving(true);
    try {
      if (editingId === null) {
        await apiClient.post('/staff/learning-resources', form);
        setSuccess('Resource link published.');
      } else {
        await apiClient.put(`/staff/learning-resources/${editingId}`, form);
        setSuccess('Resource link updated.');
      }
      resetForm();
      await loadCatalog();
    } catch (requestError: unknown) {
      console.error('Failed to save a learning resource', requestError);
      setError(getErrorMessage(requestError));
    } finally {
      setSaving(false);
    }
  };

  const deleteResource = async (resource: LearningResource) => {
    if (!window.confirm(`Remove "${resource.title}" from the Notes catalog?`)) return;
    setError(null);
    setSuccess(null);
    try {
      await apiClient.delete(`/staff/learning-resources/${resource.id}`);
      if (editingId === resource.id) resetForm();
      setSuccess('Resource link removed.');
      await loadCatalog();
    } catch (requestError: unknown) {
      console.error('Failed to remove a learning resource', requestError);
      setError(getErrorMessage(requestError));
    }
  };

  const topics = catalog?.categories.flatMap((category) =>
    category.topics.map((topic) => ({
      ...topic,
      categoryName: category.name,
    }))
  ) ?? [];

  return (
    <StaffLayout>
      <div style={{ maxWidth: '1120px', margin: '0 auto', color: 'var(--color-neutral-900, #18181B)' }}>
<<<<<<< HEAD
        <StaffStudyMaterialsSection />
=======
>>>>>>> divya/main
        <header style={{ marginBottom: '1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.4rem' }}>
            <div
              aria-hidden="true"
              style={{
                width: '40px',
                height: '40px',
                display: 'grid',
                placeItems: 'center',
                borderRadius: 'var(--radius-md, 6px)',
                color: 'var(--color-primary-700, #1E40AF)',
                backgroundColor: 'var(--color-primary-50, #EEF4FF)',
              }}
            >
              <BookOpen size={21} />
            </div>
            <h1 style={{ margin: 0, fontSize: 'clamp(1.4rem, 3vw, 1.8rem)', lineHeight: 1.2 }}>
              Notes and learning links
            </h1>
          </div>
          <p style={{ margin: 0, color: 'var(--color-neutral-600, #52525B)', lineHeight: 1.55 }}>
            Share trusted resources with students. You can update or remove links you published.
          </p>
        </header>

        {error && (
          <div role="alert" style={messageStyle('error')}>
            {error}
            {!catalog && (
              <button
                type="button"
                onClick={() => {
                  setLoading(true);
                  void loadCatalog();
                }}
                className="cp-staff-notes-secondary"
                style={{ marginLeft: '0.75rem' }}
              >
                Retry loading
              </button>
            )}
          </div>
        )}
        {success && (
          <div role="status" style={messageStyle('success')}>
            {success}
          </div>
        )}

<<<<<<< HEAD
=======
        <StaffMaterialsManager catalog={catalog} onUploaded={() => void loadCatalog()} />

>>>>>>> divya/main
        <form onSubmit={saveResource} style={panelStyle}>
          <h2 id="staff-notes-title" tabIndex={-1} style={{ margin: '0 0 1rem', fontSize: '1.05rem' }}>
            {editingId === null ? 'Publish a resource link' : 'Edit resource link'}
          </h2>
          <div className="cp-staff-notes-form-grid">
            <label style={fieldStyle}>
              Topic
              <select
                required
                value={form.topicId || ''}
                onChange={(event) => setForm((current) => ({ ...current, topicId: Number(event.target.value) }))}
                style={inputStyle}
              >
                <option value="" disabled>Select a topic</option>
                {catalog?.categories.map((category) => (
                  <optgroup key={category.id} label={category.name}>
                    {category.topics.map((topic) => (
                      <option key={topic.id} value={topic.id}>{topic.name}</option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </label>
            <label style={fieldStyle}>
              Resource title
              <input
                id="staff-notes-title"
                required
                maxLength={255}
                value={form.title}
                onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))}
                placeholder="e.g. W3Schools: JavaScript Arrays"
                style={inputStyle}
              />
            </label>
            <label style={fieldStyle}>
              Provider
              <input
                required
                maxLength={100}
                value={form.sourceName}
                onChange={(event) => setForm((current) => ({ ...current, sourceName: event.target.value }))}
                placeholder="e.g. GeeksforGeeks"
                style={inputStyle}
              />
            </label>
            <label style={fieldStyle}>
              Resource type
              <select
                value={form.resourceType}
                onChange={(event) => {
                  const resourceType = event.target.value;
                  if (isLearningResourceType(resourceType)) {
                    setForm((current) => ({ ...current, resourceType }));
                  }
                }}
                style={inputStyle}
              >
                <option value="LINK">Article / link</option>
                <option value="VIDEO">Video</option>
                <option value="PDF">PDF</option>
                <option value="NOTE">Notes</option>
              </select>
            </label>
            <label className="cp-staff-notes-url" style={fieldStyle}>
              Source URL
              <input
                required
                type="url"
                pattern="https://.*"
                value={form.url}
                onChange={(event) => setForm((current) => ({ ...current, url: event.target.value }))}
                placeholder="https://..."
                style={inputStyle}
              />
              <span style={{ fontSize: '0.75rem', color: 'var(--color-neutral-600, #52525B)' }}>
                Use an HTTPS link; students will open it in a new tab.
              </span>
            </label>
            <label className="cp-staff-notes-description" style={fieldStyle}>
              Description <span style={{ fontWeight: 400 }}>(optional)</span>
              <textarea
                maxLength={2000}
                rows={3}
                value={form.description}
                onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))}
                placeholder="What should students learn from this resource?"
                style={{ ...inputStyle, resize: 'vertical' }}
              />
            </label>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem', marginTop: '1rem' }}>
            <button type="submit" disabled={saving || loading || topics.length === 0} className="cp-staff-notes-primary">
              <Plus size={16} aria-hidden="true" />
              {saving ? 'Saving…' : editingId === null ? 'Publish link' : 'Save changes'}
            </button>
            {editingId !== null && (
              <button type="button" onClick={resetForm} className="cp-staff-notes-secondary">
                Cancel edit
              </button>
            )}
          </div>
          {!loading && topics.length === 0 && (
            <p style={{ margin: '0.75rem 0 0', color: 'var(--color-danger-700, #B91C1C)' }}>
              Topics are unavailable, so a link cannot be published yet.
            </p>
          )}
        </form>

        <section aria-labelledby="staff-notes-published-heading" style={{ marginTop: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: '0.75rem', marginBottom: '0.75rem' }}>
            <h2 id="staff-notes-published-heading" style={{ margin: 0, fontSize: '1.1rem' }}>Published resources</h2>
            <span style={{ color: 'var(--color-neutral-600, #52525B)', fontSize: '0.875rem' }}>{resources.length} total</span>
          </div>
          {loading ? (
            <div role="status" style={panelStyle}>Loading published resources…</div>
          ) : error && !catalog ? (
            <div style={panelStyle}>Published resources are unavailable until the catalog loads.</div>
          ) : resources.length === 0 ? (
            <div style={{ ...panelStyle, textAlign: 'center', padding: '2rem 1rem' }}>
              <p style={{ margin: 0, color: 'var(--color-neutral-600, #52525B)' }}>
                No links yet. Publish a resource above to make it available in the student Notes area.
              </p>
            </div>
          ) : (
            <div style={{ display: 'grid', gap: '0.65rem' }}>
              {resources.map((resource) => {
                const canManage = isSuperAdmin || resource.createdByUserId === user?.id;
                return (
                  <article key={resource.id} style={panelStyle}>
                    <div className="cp-staff-notes-resource-row">
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontWeight: 600, overflowWrap: 'anywhere' }}>{resource.title}</div>
                        <div style={{ marginTop: '0.2rem', color: 'var(--color-neutral-600, #52525B)', fontSize: '0.8125rem' }}>
                          {resource.categoryName} / {resource.topicName} · {resource.sourceName}
                        </div>
                        {resource.description && (
                          <p style={{ margin: '0.35rem 0 0', color: 'var(--color-neutral-600, #52525B)', fontSize: '0.875rem' }}>
                            {resource.description}
                          </p>
                        )}
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '0.35rem' }}>
                        <a href={resource.url} target="_blank" rel="noopener noreferrer" className="cp-staff-notes-action">
                          Preview <ExternalLink size={14} aria-hidden="true" />
                        </a>
                        {canManage && (
                          <>
                            <button type="button" onClick={() => startEditing(resource)} className="cp-staff-notes-action" aria-label={`Edit ${resource.title}`}>
                              <Pencil size={15} aria-hidden="true" /> Edit
                            </button>
                            <button type="button" onClick={() => void deleteResource(resource)} className="cp-staff-notes-action cp-staff-notes-delete" aria-label={`Remove ${resource.title}`}>
                              <Trash2 size={15} aria-hidden="true" /> Remove
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
      <style>{`
        .cp-staff-notes-form-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 0.9rem;
        }
        .cp-staff-notes-url, .cp-staff-notes-description { grid-column: 1 / -1; }
        .cp-staff-notes-primary, .cp-staff-notes-secondary, .cp-staff-notes-action {
          min-height: 44px;
          display: inline-flex;
          justify-content: center;
          align-items: center;
          gap: 0.4rem;
          padding: 0.55rem 0.8rem;
          border: 1px solid var(--surface-divider, #E5E7EB);
          border-radius: var(--radius-md, 6px);
          background: var(--surface-card, #FFFFFF);
          color: var(--color-neutral-800, #27272A);
          font: inherit;
          font-size: 0.875rem;
          font-weight: 600;
          text-decoration: none;
          cursor: pointer;
        }
        .cp-staff-notes-primary {
          border-color: var(--color-primary-600, #1D4ED8);
          background: var(--color-primary-600, #1D4ED8);
          color: #FFFFFF;
        }
        .cp-staff-notes-primary:disabled { opacity: 0.6; cursor: not-allowed; }
        .cp-staff-notes-primary:not(:disabled):hover { background: var(--color-primary-700, #1E40AF); }
        .cp-staff-notes-action:hover, .cp-staff-notes-secondary:hover { border-color: var(--color-primary-500, #3B82F6); }
        .cp-staff-notes-delete { color: var(--color-danger-700, #B91C1C); }
        .cp-staff-notes-resource-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 1rem;
        }
        @media (max-width: 700px) {
          .cp-staff-notes-form-grid { grid-template-columns: 1fr; }
          .cp-staff-notes-url, .cp-staff-notes-description { grid-column: auto; }
          .cp-staff-notes-resource-row { align-items: flex-start; flex-direction: column; }
        }
      `}</style>
    </StaffLayout>
  );
};

const panelStyle: React.CSSProperties = {
  padding: '1rem',
  border: '1px solid var(--surface-divider, #E5E7EB)',
  borderRadius: 'var(--radius-lg, 8px)',
  backgroundColor: 'var(--surface-card, #FFFFFF)',
};

const fieldStyle: React.CSSProperties = {
  display: 'grid',
  gap: '0.35rem',
  color: 'var(--color-neutral-800, #27272A)',
  fontWeight: 600,
  fontSize: '0.875rem',
};

const inputStyle: React.CSSProperties = {
  width: '100%',
  minHeight: '44px',
  padding: '0.6rem 0.75rem',
  border: '1px solid var(--surface-divider, #E5E7EB)',
  borderRadius: 'var(--radius-md, 6px)',
  backgroundColor: 'var(--surface-card, #FFFFFF)',
  color: 'var(--color-neutral-900, #18181B)',
  font: 'inherit',
  fontWeight: 400,
};

function messageStyle(kind: 'error' | 'success'): React.CSSProperties {
  return {
    ...panelStyle,
    marginBottom: '0.75rem',
    color: kind === 'error' ? 'var(--color-danger-700, #B91C1C)' : 'var(--color-success-700, #047857)',
    backgroundColor: kind === 'error' ? 'var(--color-danger-50, #FEF2F2)' : 'var(--color-success-50, #ECFDF5)',
  };
}
