import React, { useEffect, useState, useCallback } from 'react';
import axios from 'axios';
import { apiClient } from '../api/client';
import type { ManagedMaterial, MaterialProgressRecord } from '../types/advanced';
import type { LearningCatalog } from '../types/learning';
import type { StaffStudentSummary } from '../types/staff';
import { Upload, Users, Eye, Download } from 'lucide-react';

interface Props {
  catalog: LearningCatalog | null;
  onUploaded: () => void;
}

export const StaffMaterialsManager: React.FC<Props> = ({ catalog, onUploaded }) => {
  const [materials, setMaterials] = useState<ManagedMaterial[]>([]);
  const [students, setStudents] = useState<StaffStudentSummary[]>([]);
  const [topicId, setTopicId] = useState<number>(0);
  const [title, setTitle] = useState('');
  const [resourceType, setResourceType] = useState('PDF');
  const [subject, setSubject] = useState('');
  const [difficulty, setDifficulty] = useState('BEGINNER');
  const [skillTag, setSkillTag] = useState('');
  const [description, setDescription] = useState('');
  const [externalUrl, setExternalUrl] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [assignModal, setAssignModal] = useState<ManagedMaterial | null>(null);
  const [assignStudentIds, setAssignStudentIds] = useState<number[]>([]);
  const [assignBatch, setAssignBatch] = useState('');
  const [assignDueDate, setAssignDueDate] = useState('');
  const [assignNotes, setAssignNotes] = useState('');
  const [progressList, setProgressList] = useState<MaterialProgressRecord[] | null>(null);
  const [progressTitle, setProgressTitle] = useState('');
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const topics = (catalog?.categories ?? []).flatMap((c) =>
    c.topics.map((t) => ({ id: t.id, label: `${c.name} → ${t.name}` }))
  );

  const load = useCallback(async () => {
    try {
      const [mRes, sRes] = await Promise.all([
        apiClient.get<ManagedMaterial[]>('/materials'),
        apiClient.get<{ content: StaffStudentSummary[] }>('/staff/students?size=100'),
      ]);
      setMaterials(mRes.data);
      setStudents(sRes.data.content);
    } catch {
      // Non-blocking
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topicId) {
      setErr('Select a topic first.');
      return;
    }
    setErr(null);
    setMsg(null);
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('topicId', String(topicId));
      fd.append('title', title.trim());
      fd.append('resourceType', resourceType);
      if (subject.trim()) fd.append('subject', subject.trim());
      fd.append('difficulty', difficulty);
      if (skillTag.trim()) fd.append('skillTag', skillTag.trim());
      if (description.trim()) fd.append('description', description.trim());
      if (externalUrl.trim()) fd.append('externalUrl', externalUrl.trim());
      if (file) fd.append('file', file);

      await apiClient.post('/staff/materials/upload', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setTitle('');
      setDescription('');
      setExternalUrl('');
      setSkillTag('');
      setFile(null);
      setMsg('Learning material uploaded successfully.');
      await load();
      onUploaded();
    } catch (error) {
      if (axios.isAxiosError<{ message?: string }>(error)) {
        setErr(error.response?.data?.message || 'Upload failed.');
      } else {
        setErr('Upload failed.');
      }
    } finally {
      setUploading(false);
    }
  };

  const handleAssign = async () => {
    if (!assignModal) return;
    try {
      const res = await apiClient.post<{ assignedCount: number }>(`/staff/materials/${assignModal.id}/assign`, {
        studentIds: assignStudentIds.length > 0 ? assignStudentIds : undefined,
        targetBatch: assignBatch.trim() || undefined,
        dueDate: assignDueDate ? new Date(assignDueDate).toISOString() : undefined,
        notes: assignNotes.trim() || undefined,
      });
      setMsg(`Assigned "${assignModal.title}" to ${res.data.assignedCount} student(s) and queued email notifications.`);
      setAssignModal(null);
      setAssignStudentIds([]);
      setAssignBatch('');
      setAssignDueDate('');
      setAssignNotes('');
    } catch {
      setErr('Failed to assign material.');
    }
  };

  const viewProgress = async (m: ManagedMaterial) => {
    try {
      const res = await apiClient.get<MaterialProgressRecord[]>(`/staff/materials/${m.id}/progress`);
      setProgressTitle(m.title);
      setProgressList(res.data);
    } catch {
      setErr('Failed to load material progress.');
    }
  };

  const downloadFile = async (m: ManagedMaterial) => {
    const res = await apiClient.get(`/materials/${m.id}/download`, { responseType: 'blob' });
    const url = window.URL.createObjectURL(new Blob([res.data]));
    const a = document.createElement('a');
    a.href = url;
    a.download = m.originalFilename || 'material';
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div style={{ background: '#FFFFFF', border: '1px solid #E6E8F0', borderRadius: '14px', padding: '1.25rem', marginBottom: '1.5rem' }}>
      <h2 style={{ margin: '0 0 0.75rem', fontSize: '1.05rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
        <Upload size={17} color="#5B4FE9" /> Upload, Organize & Assign Study Materials
      </h2>
      {err && <div role="alert" style={{ background: '#FEF2F2', color: '#B91C1C', padding: '0.6rem 0.85rem', borderRadius: '8px', marginBottom: '0.75rem', fontSize: '0.8125rem' }}>{err}</div>}
      {msg && <div role="status" style={{ background: '#ECFDF5', color: '#047857', padding: '0.6rem 0.85rem', borderRadius: '8px', marginBottom: '0.75rem', fontSize: '0.8125rem' }}>{msg}</div>}

      <form onSubmit={handleUpload} style={{ display: 'grid', gap: '0.65rem', marginBottom: '1rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.5rem' }}>
          <select required value={topicId} onChange={(e) => setTopicId(Number(e.target.value))} style={inp}>
            <option value={0}>Select topic...</option>
            {topics.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}
          </select>
          <input required placeholder="Material title" value={title} onChange={(e) => setTitle(e.target.value)} style={inp} />
          <select value={resourceType} onChange={(e) => setResourceType(e.target.value)} style={inp}>
            <option value="PDF">PDF</option>
            <option value="NOTE">Notes</option>
            <option value="VIDEO">Video</option>
            <option value="LINK">Link</option>
            <option value="CODING">Coding Resource</option>
            <option value="INTERVIEW">Interview Prep</option>
          </select>
          <select value={difficulty} onChange={(e) => setDifficulty(e.target.value)} style={inp}>
            <option value="BEGINNER">Beginner</option>
            <option value="INTERMEDIATE">Intermediate</option>
            <option value="ADVANCED">Advanced</option>
          </select>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.5rem' }}>
          <input placeholder="Subject (optional)" value={subject} onChange={(e) => setSubject(e.target.value)} style={inp} />
          <input placeholder="Skill tag (e.g. DP, SQL)" value={skillTag} onChange={(e) => setSkillTag(e.target.value)} style={inp} />
          <input placeholder="HTTPS URL (or upload file)" value={externalUrl} onChange={(e) => setExternalUrl(e.target.value)} style={inp} />
          <input type="file" onChange={(e) => setFile(e.target.files?.[0] || null)} style={inp} />
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <input placeholder="Short description (optional)" value={description} onChange={(e) => setDescription(e.target.value)} style={{ ...inp, flex: 1 }} />
          <button type="submit" disabled={uploading} style={{ background: '#5B4FE9', color: '#FFFFFF', border: 'none', borderRadius: '8px', padding: '0.5rem 1rem', fontWeight: 600, fontSize: '0.8125rem', cursor: 'pointer' }}>
            {uploading ? 'Uploading...' : 'Upload Material'}
          </button>
        </div>
      </form>

      {/* Recent materials with assign & progress */}
      <div style={{ maxHeight: '280px', overflowY: 'auto', border: '1px solid #E2E8F0', borderRadius: '10px' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.78rem' }}>
          <thead>
            <tr style={{ background: '#F8FAFC', textAlign: 'left', color: '#475569' }}>
              <th style={th}>Title</th>
              <th style={th}>Topic / Skill</th>
              <th style={th}>Difficulty</th>
              <th style={th}>Type</th>
              <th style={th}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {materials.slice(0, 20).map((m) => (
              <tr key={m.id} style={{ borderTop: '1px solid #E2E8F0' }}>
                <td style={td}><strong>{m.title}</strong></td>
                <td style={td}>{m.topicName}{m.skillTag ? ` • ${m.skillTag}` : ''}</td>
                <td style={td}>{m.difficulty}</td>
                <td style={td}>{m.resourceType}</td>
                <td style={td}>
                  <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
                    {m.hasUploadedFile && (
                      <button type="button" onClick={() => void downloadFile(m)} style={miniBtn}><Download size={11} /> File</button>
                    )}
                    <button type="button" onClick={() => setAssignModal(m)} style={miniBtn}><Users size={11} /> Assign</button>
                    <button type="button" onClick={() => void viewProgress(m)} style={miniBtn}><Eye size={11} /> Progress</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {assignModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.55)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem', zIndex: 60 }}>
          <div style={{ background: '#FFFFFF', borderRadius: '14px', maxWidth: '560px', width: '100%', padding: '1.25rem' }}>
            <h3 style={{ margin: '0 0 0.75rem' }}>Assign "{assignModal.title}"</h3>
            <input placeholder="Target batch year (optional)" value={assignBatch} onChange={(e) => setAssignBatch(e.target.value)} style={{ ...inp, marginBottom: '0.5rem' }} />
            <input type="datetime-local" value={assignDueDate} onChange={(e) => setAssignDueDate(e.target.value)} style={{ ...inp, marginBottom: '0.5rem' }} />
            <input placeholder="Assignment notes (optional)" value={assignNotes} onChange={(e) => setAssignNotes(e.target.value)} style={{ ...inp, marginBottom: '0.65rem' }} />
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', maxHeight: '180px', overflowY: 'auto', marginBottom: '0.9rem' }}>
              {students.map((st) => (
                <label key={st.studentId} style={{ fontSize: '0.75rem', border: '1px solid #CBD5E1', borderRadius: '999px', padding: '0.2rem 0.6rem', display: 'inline-flex', alignItems: 'center', gap: '0.25rem', cursor: 'pointer' }}>
                  <input type="checkbox" checked={assignStudentIds.includes(st.studentId)} onChange={(e) => setAssignStudentIds((prev) => e.target.checked ? [...prev, st.studentId] : prev.filter((id) => id !== st.studentId))} />
                  {st.name}
                </label>
              ))}
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
              <button onClick={() => setAssignModal(null)} style={miniBtn}>Cancel</button>
              <button onClick={() => void handleAssign()} style={{ background: '#5B4FE9', color: '#FFFFFF', border: 'none', borderRadius: '6px', padding: '0.4rem 0.85rem', fontWeight: 600, fontSize: '0.8rem', cursor: 'pointer' }}>Assign & Email</button>
            </div>
          </div>
        </div>
      )}

      {progressList && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.55)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem', zIndex: 60 }}>
          <div style={{ background: '#FFFFFF', borderRadius: '14px', maxWidth: '640px', width: '100%', padding: '1.25rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
              <h3 style={{ margin: 0 }}>Progress — {progressTitle}</h3>
              <button onClick={() => setProgressList(null)} style={miniBtn}>Close</button>
            </div>
            {progressList.length === 0 ? (
              <div style={{ fontSize: '0.85rem', color: '#64748B' }}>Not assigned to any supervised student yet.</div>
            ) : (
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8rem' }}>
                <thead>
                  <tr style={{ background: '#F8FAFC', textAlign: 'left' }}>
                    <th style={th}>Student</th>
                    <th style={th}>Status</th>
                    <th style={th}>Accesses</th>
                  </tr>
                </thead>
                <tbody>
                  {progressList.map((p) => (
                    <tr key={p.studentId} style={{ borderTop: '1px solid #E2E8F0' }}>
                      <td style={td}>{p.studentName} ({p.studentEmail})</td>
                      <td style={td}>{p.status}</td>
                      <td style={td}>{p.accessCount}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

const inp: React.CSSProperties = { width: '100%', padding: '0.45rem 0.65rem', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '0.8rem' };
const th: React.CSSProperties = { padding: '0.5rem 0.65rem', fontWeight: 600 };
const td: React.CSSProperties = { padding: '0.5rem 0.65rem', color: '#334155' };
const miniBtn: React.CSSProperties = { display: 'inline-flex', alignItems: 'center', gap: '0.2rem', padding: '0.25rem 0.5rem', borderRadius: '6px', border: '1px solid #CBD5E1', background: '#FFFFFF', fontSize: '0.72rem', fontWeight: 600, cursor: 'pointer' };
