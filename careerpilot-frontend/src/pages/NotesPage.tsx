import React, { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { BookOpen, ExternalLink, FileText, Search, Video } from 'lucide-react';
import { apiClient } from '../api/client';
import type { LearningCatalog, LearningResource } from '../types/learning';

const pageStyle: React.CSSProperties = {
  maxWidth: '1120px',
  margin: '0 auto',
  color: 'var(--color-neutral-900, #18181B)',
};

const cardStyle: React.CSSProperties = {
  padding: '1rem',
  backgroundColor: 'var(--surface-card, #FFFFFF)',
  border: '1px solid var(--surface-divider, #E5E7EB)',
  borderRadius: 'var(--radius-lg, 8px)',
};

function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError<{ message?: string; detail?: string }>(error)) {
    return error.response?.data?.detail || error.response?.data?.message || 'Could not load learning resources.';
  }
  return error instanceof Error ? error.message : 'Could not load learning resources.';
}

function getResourceIcon(type: LearningResource['resourceType']) {
  if (type === 'VIDEO') return Video;
  return type === 'PDF' || type === 'NOTE' ? FileText : ExternalLink;
}

export const NotesPage: React.FC = () => {
  const [catalog, setCatalog] = useState<LearningCatalog | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<number | 'all'>('all');
  const [query, setQuery] = useState('');

  const loadCatalog = async () => {
    try {
      const response = await apiClient.get<LearningCatalog>('/learning/catalog');
      setCatalog(response.data);
      setError(null);
    } catch (requestError: unknown) {
      console.error('Failed to load the learning catalog', requestError);
      setError(getErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadCatalog();
  }, []);

  const visibleCategories = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return (catalog?.categories ?? [])
      .filter((category) => selectedCategory === 'all' || category.id === selectedCategory)
      .map((category) => ({
        ...category,
        topics: category.topics
          .map((topic) => ({
            ...topic,
            resources: topic.resources.filter((resource) => {
              if (!normalizedQuery) return true;
              return [
                resource.title,
                resource.sourceName,
                resource.description,
                topic.name,
              ].some((value) => value?.toLowerCase().includes(normalizedQuery));
            }),
          }))
          .filter((topic) => topic.resources.length > 0),
      }))
      .filter((category) => category.topics.length > 0);
  }, [catalog, query, selectedCategory]);

  const resourceCount = visibleCategories.reduce(
    (total, category) => total + category.topics.reduce((topicTotal, topic) => topicTotal + topic.resources.length, 0),
    0
  );

  return (
    <div style={pageStyle}>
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
            Notes & learning links
          </h1>
        </div>
        <p style={{ margin: 0, color: 'var(--color-neutral-600, #52525B)', lineHeight: 1.55 }}>
          Study resources shared by your staff, grouped by subject and topic.
        </p>
      </header>

      <section
        aria-label="Find learning resources"
        style={{
          ...cardStyle,
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1fr) auto',
          gap: '0.75rem',
          alignItems: 'center',
          marginBottom: '1.25rem',
        }}
      >
        <label style={{ position: 'relative', display: 'block' }}>
          <Search
            aria-hidden="true"
            size={17}
            style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-neutral-500, #71717A)' }}
          />
          <span className="cp-sr-only">Search notes and providers</span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search notes or providers"
            style={{
              width: '100%',
              minHeight: '44px',
              padding: '0.6rem 0.75rem 0.6rem 2.4rem',
              border: '1px solid var(--surface-divider, #E5E7EB)',
              borderRadius: 'var(--radius-md, 6px)',
              color: 'var(--color-neutral-900, #18181B)',
              backgroundColor: 'var(--surface-card, #FFFFFF)',
            }}
          />
        </label>
        <span aria-live="polite" style={{ color: 'var(--color-neutral-600, #52525B)', fontSize: '0.875rem' }}>
          {resourceCount} {resourceCount === 1 ? 'resource' : 'resources'}
        </span>
      </section>

      {catalog && catalog.categories.length > 0 && (
        <nav aria-label="Filter by subject" style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1.25rem' }}>
          <button
            type="button"
            aria-pressed={selectedCategory === 'all'}
            onClick={() => setSelectedCategory('all')}
            className="cp-notes-filter"
          >
            All subjects
          </button>
          {catalog.categories.map((category) => (
            <button
              key={category.id}
              type="button"
              aria-pressed={selectedCategory === category.id}
              onClick={() => setSelectedCategory(category.id)}
              className="cp-notes-filter"
            >
              {category.name}
            </button>
          ))}
        </nav>
      )}

      {loading ? (
        <div role="status" style={{ ...cardStyle, color: 'var(--color-neutral-600, #52525B)' }}>
          Loading your learning resources…
        </div>
      ) : error ? (
        <div role="alert" style={{ ...cardStyle, borderColor: 'var(--color-danger-100, #FEE2E2)' }}>
          <p style={{ margin: '0 0 0.75rem', color: 'var(--color-danger-700, #B91C1C)' }}>{error}</p>
          <button
            type="button"
            onClick={() => {
              setLoading(true);
              void loadCatalog();
            }}
            className="cp-notes-retry"
          >
            Try again
          </button>
        </div>
      ) : visibleCategories.length === 0 ? (
        <div style={{ ...cardStyle, padding: '2.5rem 1.25rem', textAlign: 'center' }}>
          <BookOpen size={26} aria-hidden="true" color="var(--color-neutral-500, #71717A)" />
          <h2 style={{ margin: '0.75rem 0 0.35rem', fontSize: '1.1rem' }}>
            {query ? 'No matching resources' : 'No notes have been shared yet'}
          </h2>
          <p style={{ margin: 0, color: 'var(--color-neutral-600, #52525B)' }}>
            {query ? 'Try another topic or provider name.' : 'Staff-shared learning links will appear here.'}
          </p>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: '1.25rem' }}>
          {visibleCategories.map((category) => (
            <section key={category.id} aria-labelledby={`notes-category-${category.id}`}>
              <div style={{ marginBottom: '0.65rem' }}>
                <h2 id={`notes-category-${category.id}`} style={{ margin: 0, fontSize: '1.15rem' }}>
                  {category.name}
                </h2>
                {category.description && (
                  <p style={{ margin: '0.25rem 0 0', color: 'var(--color-neutral-600, #52525B)', fontSize: '0.875rem' }}>
                    {category.description}
                  </p>
                )}
              </div>
              <div style={{ display: 'grid', gap: '0.75rem' }}>
                {category.topics.map((topic) => (
                  <div key={topic.id} style={cardStyle}>
                    <h3 style={{ margin: '0 0 0.75rem', fontSize: '1rem' }}>{topic.name}</h3>
                    <ul style={{ listStyle: 'none', display: 'grid', gap: '0.65rem' }}>
                      {topic.resources.map((resource) => {
                        const Icon = getResourceIcon(resource.resourceType);
                        return (
                          <li
                            key={resource.id}
                            style={{
                              display: 'flex',
                              alignItems: 'flex-start',
                              justifyContent: 'space-between',
                              gap: '1rem',
                              paddingTop: '0.65rem',
                              borderTop: '1px solid var(--surface-divider, #E5E7EB)',
                            }}
                          >
                            <div style={{ display: 'flex', gap: '0.65rem', minWidth: 0 }}>
                              <Icon size={18} aria-hidden="true" style={{ flexShrink: 0, marginTop: '0.1rem', color: 'var(--color-primary-700, #1E40AF)' }} />
                              <div style={{ minWidth: 0 }}>
                                <div style={{ fontWeight: 600, overflowWrap: 'anywhere' }}>{resource.title}</div>
                                <div style={{ marginTop: '0.15rem', color: 'var(--color-neutral-600, #52525B)', fontSize: '0.8125rem' }}>
                                  {resource.sourceName} · {resource.resourceType}
                                </div>
                                {resource.description && (
                                  <p style={{ margin: '0.35rem 0 0', color: 'var(--color-neutral-600, #52525B)', fontSize: '0.875rem', lineHeight: 1.5 }}>
                                    {resource.description}
                                  </p>
                                )}
                              </div>
                            </div>
                            <a
                              href={resource.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label={`Open ${resource.title} on ${resource.sourceName} in a new tab`}
                              className="cp-notes-open-link"
                            >
                              Open source <ExternalLink size={15} aria-hidden="true" />
                            </a>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
      <style>{`
        .cp-notes-filter, .cp-notes-retry {
          min-height: 44px;
          padding: 0.55rem 0.85rem;
          border: 1px solid var(--surface-divider, #E5E7EB);
          border-radius: var(--radius-md, 6px);
          background: var(--surface-card, #FFFFFF);
          color: var(--color-neutral-800, #27272A);
          font: inherit;
          cursor: pointer;
        }
        .cp-notes-filter[aria-pressed="true"] {
          border-color: var(--color-primary-600, #1D4ED8);
          background: var(--color-primary-50, #EEF4FF);
          color: var(--color-primary-800, #1E40AF);
          font-weight: 600;
        }
        .cp-notes-open-link {
          min-height: 44px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 0.35rem;
          flex-shrink: 0;
          color: var(--color-primary-700, #1E40AF);
          font-weight: 600;
          font-size: 0.875rem;
          text-decoration: none;
        }
        .cp-notes-open-link:hover { text-decoration: underline; }
        .cp-notes-filter:hover, .cp-notes-retry:hover { border-color: var(--color-primary-500, #3B82F6); }
        .cp-sr-only {
          position: absolute;
          width: 1px;
          height: 1px;
          padding: 0;
          margin: -1px;
          overflow: hidden;
          clip: rect(0, 0, 0, 0);
          white-space: nowrap;
          border: 0;
        }
        @media (max-width: 640px) {
          .cp-notes-open-link { white-space: nowrap; font-size: 0.8125rem; }
        }
      `}</style>
    </div>
  );
};
