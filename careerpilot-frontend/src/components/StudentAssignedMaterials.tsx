import React, { useEffect, useState, useCallback } from 'react';
import { apiClient } from '../api/client';
import type { ManagedMaterial } from '../types/advanced';
import { BookmarkCheck, Download, ExternalLink, CheckCircle2 } from 'lucide-react';

export const StudentAssignedMaterials: React.FC = () => {
  const [materials, setMaterials] = useState<ManagedMaterial[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const res = await apiClient.get<ManagedMaterial[]>('/students/materials/assigned');
      setMaterials(res.data);
      setError(null);
    } catch {
      setMaterials([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const mark = async (resourceId: number, status?: 'IN_PROGRESS' | 'COMPLETED', incrementAccess = false) => {
    try {
      setError(null);
      await apiClient.post(`/students/materials/${resourceId}/progress`, {
        status,
        incrementAccess,
      });
      await load();
    } catch {
      setError('Could not update material progress. Please try again.');
    }
  };

  const downloadFile = async (m: ManagedMaterial) => {
    try {
      setError(null);
      await mark(m.id, undefined, true);
      const res = await apiClient.get(`/materials/${m.id}/download`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement('a');
      a.href = url;
      a.download = m.originalFilename || 'material';
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch {
      setError(`Could not download "${m.title}". Please try again.`);
    }
  };

  if (loading || materials.length === 0) return null;

  return (
    <div style={{ background: '#FFFFFF', border: '1px solid #C7D2FE', borderRadius: '14px', padding: '1.15rem', marginBottom: '1.5rem' }}>
      <h2 style={{ margin: '0 0 0.75rem', fontSize: '1rem', fontWeight: 700, color: '#312E81', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
        <BookmarkCheck size={18} color="#5B4FE9" /> Assigned Learning Materials ({materials.length})
      </h2>
      {error && (
        <div role="alert" style={{ background: '#FEF2F2', color: '#B91C1C', padding: '0.5rem 0.75rem', borderRadius: '8px', marginBottom: '0.75rem', fontSize: '0.8rem' }}>
          {error}
        </div>
      )}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '0.75rem' }}>
        {materials.map((m) => (
          <div key={m.id} style={{ border: '1px solid #E2E8F0', borderRadius: '10px', padding: '0.85rem', background: '#F8FAFC' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', marginBottom: '0.25rem' }}>
              <span style={{ color: '#4338CA', fontWeight: 700 }}>{m.resourceType} • {m.difficulty}</span>
              <span style={{ color: m.progressStatus === 'COMPLETED' ? '#047857' : '#64748B', fontWeight: 700 }}>{m.progressStatus}</span>
            </div>
            <div style={{ fontWeight: 700, fontSize: '0.875rem', color: '#0F172A' }}>{m.title}</div>
            <div style={{ fontSize: '0.75rem', color: '#475569', marginTop: '0.2rem' }}>{m.topicName}{m.skillTag ? ` • ${m.skillTag}` : ''}</div>
            {m.assignmentNotes && <div style={{ fontSize: '0.72rem', color: '#64748B', marginTop: '0.3rem' }}>{m.assignmentNotes}</div>}
            <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', marginTop: '0.6rem' }}>
              {m.hasUploadedFile && (
                <button onClick={() => void downloadFile(m)} style={btn}>
                  <Download size={12} /> Download
                </button>
              )}
              {m.url && (
                <a href={m.url} target="_blank" rel="noreferrer" onClick={() => void mark(m.id, undefined, true)} style={{ ...btn, textDecoration: 'none' }}>
                  <ExternalLink size={12} /> Open
                </a>
              )}
              {m.progressStatus !== 'COMPLETED' && (
                <button onClick={() => void mark(m.id, 'COMPLETED', false)} style={{ ...btn, background: '#ECFDF5', color: '#047857', borderColor: '#A7F3D0' }}>
                  <CheckCircle2 size={12} /> Complete
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const btn: React.CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: '0.25rem',
  padding: '0.3rem 0.6rem',
  borderRadius: '6px',
  border: '1px solid #CBD5E1',
  background: '#FFFFFF',
  color: '#1E293B',
  fontSize: '0.72rem',
  fontWeight: 600,
  cursor: 'pointer',
};
