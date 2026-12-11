import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Bookmark,
  CalendarDays,
  Download,
  Eye,
  FileText,
  Search,
  UserRound,
  X,
} from 'lucide-react';
import {
  downloadMaterial,
  fetchMaterialFile,
  fetchStudentMaterials,
  type StudyMaterial,
  type StudyMaterialType,
} from '../../api/materials';

const MATERIAL_TYPES: Array<{ value: StudyMaterialType | 'ALL'; label: string }> = [
  { value: 'ALL', label: 'All Types' },
  { value: 'NOTES', label: 'Notes' },
  { value: 'TUTORIAL', label: 'Tutorials' },
  { value: 'PRACTICE_SET', label: 'Practice Sets' },
  { value: 'REFERENCE', label: 'Reference Links' },
];

const formatBytes = (bytes: number): string => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const formatUploadDate = (value: string): string => {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? 'Upload date unavailable'
    : new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(date);
};

export const StudentStudyMaterialsSection: React.FC = () => {
  const [materials, setMaterials] = useState<StudyMaterial[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const [materialType, setMaterialType] = useState<StudyMaterialType | 'ALL'>('ALL');
  const [sort, setSort] = useState<'newest' | 'title'>('newest');
  const [bookmarksOnly, setBookmarksOnly] = useState(false);
  const [bookmarks, setBookmarks] = useState<Set<number>>(new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [previewMaterial, setPreviewMaterial] = useState<StudyMaterial | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewError, setPreviewError] = useState<string | null>(null);
  const previewTriggerRef = useRef<HTMLButtonElement | null>(null);
  const previewDialogRef = useRef<HTMLElement | null>(null);
  const previewCloseRef = useRef<HTMLButtonElement | null>(null);

  const loadMaterials = useCallback(async (
    search: string,
    subject: string,
    type: StudyMaterialType | 'ALL',
  ) => {
    try {
      const data = await fetchStudentMaterials(
        search,
        subject || undefined,
        type === 'ALL' ? undefined : type,
      );
      setMaterials(data);
      setCategories((current) => [...new Set([...current, ...data.map((material) => material.category)])].sort());
    } catch (requestError: unknown) {
      console.error('Failed to load published study materials', requestError);
      setError('Study materials could not be loaded. Check your connection and try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void Promise.resolve().then(() => loadMaterials('', '', 'ALL'));
  }, [loadMaterials]);

  useEffect(() => {
    if (!previewMaterial) return undefined;

    if (previewMaterial.fileType.toUpperCase() !== 'PDF') return undefined;

    let active = true;
    let objectUrl: string | null = null;
    void fetchMaterialFile(previewMaterial.id)
      .then((file) => {
        if (!active) return;
        objectUrl = URL.createObjectURL(file);
        setPreviewUrl(objectUrl);
      })
      .catch((requestError: unknown) => {
        console.error('Failed to preview study material', requestError);
        if (active) setPreviewError('Preview could not be loaded. Download the file to open it.');
      })
      .finally(() => {
        if (active) setPreviewLoading(false);
      });

    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [previewMaterial]);

  const closePreview = useCallback(() => {
    setPreviewMaterial(null);
    setPreviewUrl(null);
    requestAnimationFrame(() => previewTriggerRef.current?.focus());
  }, []);

  useEffect(() => {
    if (!previewMaterial) return undefined;
    previewCloseRef.current?.focus();
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closePreview();
        return;
      }
      if (event.key !== 'Tab') return;

      const focusable = previewDialogRef.current?.querySelectorAll<HTMLElement>(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
      );
      if (!focusable?.length) {
        event.preventDefault();
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [closePreview, previewMaterial]);

  const visibleMaterials = [...materials]
    .filter((material) => !bookmarksOnly || bookmarks.has(material.id))
    .sort((left, right) => sort === 'title'
      ? left.title.localeCompare(right.title)
      : right.createdAt.localeCompare(left.createdAt));

  const toggleBookmark = (id: number) => {
    setBookmarks((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleSearch = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setError(null);
    void loadMaterials(query, category, materialType);
  };

  const handleDownload = async (material: StudyMaterial) => {
    setActionError(null);
    try {
      await downloadMaterial(material.id, material.fileName);
    } catch (requestError: unknown) {
      console.error('Failed to download study material', requestError);
      setActionError(`Could not download "${material.title}". Please retry.`);
    }
  };

  const openPreview = (material: StudyMaterial, trigger: HTMLButtonElement) => {
    previewTriggerRef.current = trigger;
    setPreviewUrl(null);
    setPreviewError(null);
    setPreviewLoading(material.fileType.toUpperCase() === 'PDF');
    setPreviewMaterial(material);
  };

  return (
    <section
      aria-labelledby="staff-materials-heading"
      style={{
        padding: '1.25rem',
        marginBottom: '1rem',
        border: '1px solid var(--surface-divider, #E6E8F0)',
        borderRadius: 'var(--radius-xl, 12px)',
        backgroundColor: 'var(--surface-card, #FFFFFF)',
        boxShadow: 'var(--shadow-sm, 0 1px 2px rgba(0,0,0,0.05))',
      }}
    >
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1rem' }}>
        <div>
          <h2 id="staff-materials-heading" style={{ margin: 0, color: 'var(--color-neutral-900, #18181B)', fontSize: '1.125rem' }}>
            Staff-uploaded materials
          </h2>
          <p style={{ margin: '0.25rem 0 0', color: 'var(--color-neutral-600, #52525B)', fontSize: '0.8125rem' }}>
            Published notes and practice files shared by your staff.
          </p>
        </div>
        <button
          type="button"
          aria-pressed={bookmarksOnly}
          onClick={() => setBookmarksOnly((current) => !current)}
          style={{
            minHeight: '40px',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.4rem',
            padding: '0.45rem 0.75rem',
            border: '1px solid var(--surface-divider, #E6E8F0)',
            borderRadius: 'var(--radius-md, 6px)',
            backgroundColor: bookmarksOnly ? 'var(--color-primary-50, #EEF2FF)' : 'var(--surface-card, #FFFFFF)',
            color: 'var(--color-primary-700, #4338CA)',
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          <Bookmark size={16} fill={bookmarksOnly ? 'currentColor' : 'none'} aria-hidden="true" />
          My Bookmarks
        </button>
      </header>

      <form className="cp-study-material-filter" onSubmit={handleSearch} style={{ display: 'grid', gridTemplateColumns: 'minmax(200px, 1fr) repeat(3, minmax(130px, auto)) auto', gap: '0.625rem', marginBottom: '1rem' }}>
        <label style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
          <Search size={16} aria-hidden="true" style={{ position: 'absolute', left: '0.75rem', color: 'var(--color-neutral-500, #71717A)' }} />
          <span className="cp-sr-only">Search published materials</span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search materials..."
            style={{ width: '100%', minHeight: '42px', padding: '0.5rem 0.75rem 0.5rem 2.25rem', border: '1px solid var(--surface-divider, #E6E8F0)', borderRadius: 'var(--radius-md, 6px)' }}
          />
        </label>
        <label>
          <span className="cp-sr-only">Filter by subject</span>
          <select
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            style={{ width: '100%', minHeight: '42px', padding: '0.5rem 0.75rem', border: '1px solid var(--surface-divider, #E6E8F0)', borderRadius: 'var(--radius-md, 6px)', backgroundColor: '#FFFFFF' }}
          >
            <option value="">All Subjects</option>
            {categories.map((subject) => <option key={subject} value={subject}>{subject}</option>)}
          </select>
        </label>
        <label>
          <span className="cp-sr-only">Filter by material type</span>
          <select
            value={materialType}
            onChange={(event) => setMaterialType(event.target.value as StudyMaterialType | 'ALL')}
            style={{ width: '100%', minHeight: '42px', padding: '0.5rem 0.75rem', border: '1px solid var(--surface-divider, #E6E8F0)', borderRadius: 'var(--radius-md, 6px)', backgroundColor: '#FFFFFF' }}
          >
            {MATERIAL_TYPES.map((type) => <option key={type.value} value={type.value}>{type.label}</option>)}
          </select>
        </label>
        <label>
          <span className="cp-sr-only">Sort materials</span>
          <select
            value={sort}
            onChange={(event) => setSort(event.target.value as typeof sort)}
            style={{ width: '100%', minHeight: '42px', padding: '0.5rem 0.75rem', border: '1px solid var(--surface-divider, #E6E8F0)', borderRadius: 'var(--radius-md, 6px)', backgroundColor: '#FFFFFF' }}
          >
            <option value="newest">Newest First</option>
            <option value="title">Title A-Z</option>
          </select>
        </label>
        <button
          type="submit"
          disabled={loading}
          style={{ minHeight: '42px', padding: '0.5rem 0.9rem', border: 0, borderRadius: 'var(--radius-md, 6px)', background: 'var(--cp-brand-gradient, linear-gradient(135deg, #5B4FE9 0%, #7C3AED 100%))', color: '#FFFFFF', fontWeight: 700, cursor: loading ? 'wait' : 'pointer' }}
        >
          Search
        </button>
      </form>

      {actionError && (
        <div role="alert" style={{ marginBottom: '0.75rem', padding: '0.65rem 0.8rem', border: '1px solid var(--color-danger-100, #FEE2E2)', borderRadius: 'var(--radius-md, 6px)', backgroundColor: 'var(--color-danger-50, #FEF2F2)', color: 'var(--color-danger-700, #B91C1C)' }}>
          {actionError}
        </div>
      )}
      {error && (
        <div role="alert" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem', padding: '0.75rem', border: '1px solid var(--color-danger-100, #FEE2E2)', borderRadius: 'var(--radius-md, 6px)', backgroundColor: 'var(--color-danger-50, #FEF2F2)', color: 'var(--color-danger-700, #B91C1C)' }}>
          <span>{error}</span>
          <button type="button" onClick={() => { setLoading(true); setError(null); void loadMaterials(query, category, materialType); }} style={{ color: 'inherit', fontWeight: 700, background: 'transparent', border: 0, cursor: 'pointer' }}>Retry</button>
        </div>
      )}

      {loading ? (
        <div role="status" style={{ minHeight: '96px', display: 'grid', placeItems: 'center', color: 'var(--color-neutral-600, #52525B)' }}>
          Loading published materials…
        </div>
      ) : error ? null : visibleMaterials.length === 0 ? (
        <div style={{ minHeight: '120px', display: 'grid', placeItems: 'center', alignContent: 'center', gap: '0.4rem', color: 'var(--color-neutral-600, #52525B)', textAlign: 'center' }}>
          <FileText size={24} aria-hidden="true" />
          <strong>{bookmarksOnly ? 'No bookmarked materials yet' : 'No published materials found'}</strong>
          <span style={{ fontSize: '0.8125rem' }}>Try changing your filters or check back when staff publishes new materials.</span>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: '0.625rem' }}>
          {visibleMaterials.map((material) => {
            const bookmarked = bookmarks.has(material.id);
            return (
              <article
                key={material.id}
                className="cp-study-material-card"
                style={{
                  display: 'grid',
                  gridTemplateColumns: '52px minmax(0, 1fr) minmax(180px, 240px) auto',
                  alignItems: 'center',
                  gap: '0.75rem',
                  padding: '0.75rem',
                  border: '1px solid var(--surface-divider, #E6E8F0)',
                  borderRadius: 'var(--radius-md, 6px)',
                  backgroundColor: 'var(--surface-card, #FFFFFF)',
                }}
              >
                <span aria-hidden="true" style={{ width: '46px', height: '46px', display: 'grid', placeItems: 'center', borderRadius: '10px', backgroundColor: 'var(--color-primary-50, #EEF2FF)', color: 'var(--color-primary-700, #4338CA)' }}>
                  <FileText size={24} />
                </span>
                <div style={{ minWidth: 0 }}>
                  <h3 style={{ margin: 0, color: 'var(--color-neutral-900, #18181B)', fontSize: '0.95rem', overflowWrap: 'anywhere' }}>
                    {material.title}
                  </h3>
                  {material.description && (
                    <p style={{ margin: '0.25rem 0', color: 'var(--color-neutral-600, #52525B)', fontSize: '0.8rem' }}>{material.description}</p>
                  )}
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem', marginTop: '0.35rem' }}>
                    <span style={metadataBadgeStyle}>{material.category}</span>
                    <span style={metadataBadgeStyle}>{MATERIAL_TYPES.find((type) => type.value === material.materialType)?.label ?? material.materialType}</span>
                    <span style={metadataBadgeStyle}>{material.fileType} · {formatBytes(material.fileSize)}</span>
                  </div>
                </div>
                <div className="cp-study-material-owner" style={{ display: 'grid', gap: '0.3rem', color: 'var(--color-neutral-600, #52525B)', fontSize: '0.75rem' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                    <UserRound size={14} aria-hidden="true" />
                    Uploaded by {material.uploadedByName}
                  </span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                    <CalendarDays size={14} aria-hidden="true" />
                    {formatUploadDate(material.createdAt)}
                  </span>
                </div>
                <div className="cp-study-material-actions" style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                  <button
                    type="button"
                    onClick={(event) => openPreview(material, event.currentTarget)}
                    aria-label={`View ${material.title}`}
                    title="View material"
                    style={actionButtonStyle}
                  >
                    <Eye size={16} aria-hidden="true" />
                    <span>View</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDownload(material)}
                    aria-label={`Download ${material.title}`}
                    title="Download material"
                    style={actionButtonStyle}
                  >
                    <Download size={16} aria-hidden="true" />
                    <span>Download</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleBookmark(material.id)}
                    aria-label={bookmarked ? `Remove bookmark for ${material.title}` : `Bookmark ${material.title}`}
                    aria-pressed={bookmarked}
                    title={bookmarked ? 'Remove bookmark' : 'Bookmark'}
                    style={{ ...iconButtonStyle, color: bookmarked ? 'var(--color-primary-700, #4338CA)' : 'var(--color-neutral-600, #52525B)' }}
                  >
                    <Bookmark size={17} fill={bookmarked ? 'currentColor' : 'none'} aria-hidden="true" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {previewMaterial && (
        <div
          role="presentation"
          onClick={(event) => {
            if (event.target === event.currentTarget) closePreview();
          }}
          style={{ position: 'fixed', inset: 0, zIndex: 100, display: 'grid', placeItems: 'center', padding: '1rem', backgroundColor: 'rgba(24, 24, 27, 0.55)' }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="material-preview-title"
            ref={previewDialogRef}
            style={{ width: 'min(900px, 100%)', maxHeight: '90vh', display: 'flex', flexDirection: 'column', overflow: 'hidden', borderRadius: 'var(--radius-xl, 12px)', backgroundColor: '#FFFFFF', boxShadow: 'var(--shadow-xl, 0 20px 25px rgba(0,0,0,0.15))' }}
          >
            <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', padding: '0.85rem 1rem', borderBottom: '1px solid var(--surface-divider, #E6E8F0)' }}>
              <div>
                <h2 id="material-preview-title" style={{ margin: 0, color: 'var(--color-neutral-900, #18181B)', fontSize: '1rem' }}>{previewMaterial.title}</h2>
                <p style={{ margin: '0.2rem 0 0', color: 'var(--color-neutral-600, #52525B)', fontSize: '0.75rem' }}>
                  {previewMaterial.category} · {previewMaterial.fileType} · Uploaded by {previewMaterial.uploadedByName}
                </p>
              </div>
              <button ref={previewCloseRef} type="button" onClick={closePreview} aria-label="Close preview" style={iconButtonStyle}>
                <X size={18} aria-hidden="true" />
              </button>
            </header>
            <div style={{ minHeight: '240px', overflow: 'auto', padding: '1rem' }}>
              {previewLoading ? (
                <div role="status" style={{ minHeight: '240px', display: 'grid', placeItems: 'center', color: 'var(--color-neutral-600, #52525B)' }}>Loading preview…</div>
              ) : previewError ? (
                <div role="alert" style={{ color: 'var(--color-danger-700, #B91C1C)' }}>{previewError}</div>
              ) : previewMaterial.fileType.toUpperCase() === 'PDF' && previewUrl ? (
                <iframe title={`Preview of ${previewMaterial.title}`} src={previewUrl} style={{ width: '100%', height: '65vh', border: '1px solid var(--surface-divider, #E6E8F0)', borderRadius: 'var(--radius-md, 6px)' }} />
              ) : (
                <div style={{ minHeight: '240px', display: 'grid', placeItems: 'center', alignContent: 'center', gap: '0.5rem', color: 'var(--color-neutral-700, #3F3F46)', textAlign: 'center' }}>
                  <FileText size={32} aria-hidden="true" />
                  <strong>{previewMaterial.fileName}</strong>
                  <span style={{ fontSize: '0.8125rem' }}>An in-browser preview is not available for this document type. Download it to view the full file.</span>
                </div>
              )}
            </div>
            <footer style={{ display: 'flex', justifyContent: 'flex-end', padding: '0.75rem 1rem', borderTop: '1px solid var(--surface-divider, #E6E8F0)' }}>
              <button type="button" onClick={() => void handleDownload(previewMaterial)} style={primaryActionStyle}>
                <Download size={16} aria-hidden="true" /> Download
              </button>
            </footer>
          </section>
        </div>
      )}
      <style>{`
        .cp-sr-only { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0,0,0,0); white-space: nowrap; border: 0; }
        @media (max-width: 760px) {
          .cp-study-material-filter { grid-template-columns: 1fr 1fr !important; }
          .cp-study-material-filter > label:first-child { grid-column: 1 / -1; }
          .cp-study-material-card { grid-template-columns: 44px minmax(0, 1fr) !important; }
          .cp-study-material-owner { grid-column: 2; }
          .cp-study-material-actions { grid-column: 1 / -1; justify-content: flex-end; }
        }
      `}</style>
    </section>
  );
};

const metadataBadgeStyle: React.CSSProperties = {
  padding: '0.2rem 0.45rem',
  borderRadius: '999px',
  backgroundColor: 'var(--color-primary-50, #EEF2FF)',
  color: 'var(--color-primary-700, #4338CA)',
  fontSize: '0.68rem',
  fontWeight: 600,
};

const actionButtonStyle: React.CSSProperties = {
  minHeight: '44px',
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '0.3rem',
  padding: '0.35rem 0.5rem',
  border: '1px solid var(--surface-divider, #E6E8F0)',
  borderRadius: 'var(--radius-md, 6px)',
  backgroundColor: '#FFFFFF',
  color: 'var(--color-primary-700, #4338CA)',
  fontSize: '0.75rem',
  fontWeight: 600,
  cursor: 'pointer',
};

const iconButtonStyle: React.CSSProperties = {
  width: '44px',
  height: '44px',
  display: 'inline-grid',
  placeItems: 'center',
  border: '1px solid var(--surface-divider, #E6E8F0)',
  borderRadius: 'var(--radius-md, 6px)',
  backgroundColor: '#FFFFFF',
  color: 'var(--color-neutral-700, #3F3F46)',
  cursor: 'pointer',
};

const primaryActionStyle: React.CSSProperties = {
  minHeight: '42px',
  display: 'inline-flex',
  alignItems: 'center',
  gap: '0.4rem',
  padding: '0.5rem 0.9rem',
  border: 0,
  borderRadius: 'var(--radius-md, 6px)',
  background: 'var(--cp-brand-gradient, linear-gradient(135deg, #5B4FE9 0%, #7C3AED 100%))',
  color: '#FFFFFF',
  fontWeight: 700,
  cursor: 'pointer',
};
