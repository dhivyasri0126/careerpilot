import React, { useEffect, useState } from 'react';
import { fetchStudentMaterials, downloadMaterial, type StudyMaterial } from '../../api/materials';
import { FileText, Download, Search } from 'lucide-react';

const CATEGORIES = ['All', 'DSA', 'System Design', 'DBMS', 'OS', 'CN', 'Aptitude', 'Interview Prep', 'General'];

const formatBytes = (bytes: number): string => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

export const StudentStudyMaterialsSection: React.FC = () => {
  const [materials, setMaterials] = useState<StudyMaterial[]>([]);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadMaterials = async (q?: string, cat?: string) => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchStudentMaterials(q, cat === 'All' ? undefined : cat);
      setMaterials(data);
    } catch {
      setError('Failed to load study materials.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMaterials(query, category);
  }, [category]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    loadMaterials(query, category);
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
      <div style={{ marginBottom: '1rem' }}>
        <h2 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 700, color: '#0F172A' }}>
          Study Materials
        </h2>
        <p style={{ margin: '0.25rem 0 0', fontSize: '0.875rem', color: '#64748B' }}>
          Browse, search, and download published study materials from your staff.
        </p>
      </div>

      <form onSubmit={handleSearch} style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1.25rem' }}>
        <div style={{ position: 'relative', flex: '1 1 240px' }}>
          <Search size={16} color="#64748B" style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)' }} />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by title, description, or tag..."
            style={{ width: '100%', padding: '0.55rem 0.75rem 0.55rem 2.25rem', borderRadius: '8px', border: '1px solid #CBD5E1' }}
          />
        </div>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          style={{ padding: '0.55rem 0.75rem', borderRadius: '8px', border: '1px solid #CBD5E1' }}
        >
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        <button
          type="submit"
          style={{
            padding: '0.55rem 1.1rem',
            borderRadius: '8px',
            border: 'none',
            background: 'linear-gradient(135deg, #0284C7 0%, #06B6D4 100%)',
            color: '#FFFFFF',
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          Search
        </button>
      </form>

      {error && (
        <div role="alert" style={{ padding: '0.75rem 1rem', borderRadius: '8px', backgroundColor: '#FEF2F2', color: '#B91C1C', border: '1px solid #FECACA', marginBottom: '1rem', fontSize: '0.875rem' }}>
          {error}
        </div>
      )}

      {loading ? (
        <p style={{ color: '#64748B', fontSize: '0.875rem' }}>Loading study materials...</p>
      ) : materials.length === 0 ? (
        <p style={{ color: '#64748B', fontSize: '0.875rem' }}>No published study materials found.</p>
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
                backgroundColor: '#F8FAFC',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem', flex: '1 1 260px' }}>
                <FileText size={20} color="#0284C7" style={{ marginTop: '0.15rem', flexShrink: 0 }} />
                <div>
                  <div style={{ fontWeight: 700, color: '#0F172A', fontSize: '0.9375rem' }}>{m.title}</div>
                  {m.description && <div style={{ fontSize: '0.8125rem', color: '#475569', marginTop: '0.2rem' }}>{m.description}</div>}
                  <div style={{ fontSize: '0.75rem', color: '#64748B', marginTop: '0.25rem' }}>
                    {m.category} · {m.fileType} · {formatBytes(m.fileSize)} · Uploaded by {m.uploadedByName}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => downloadMaterial(m.id, m.fileName, false)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  padding: '0.5rem 0.9rem',
                  borderRadius: '8px',
                  border: '1px solid #BAE6FD',
                  background: '#E0F2FE',
                  color: '#0369A1',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                <Download size={15} />
                Download
              </button>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};
