import React, { useEffect, useState, useCallback } from 'react';
import axios from 'axios';
import { apiClient } from '../api/client';
import { StaffLayout } from '../components/StaffLayout';
import type { CodingProfile, CodingProfileSnapshot } from '../types/advanced';
import {
  Code2,
  CheckCircle2,
  AlertTriangle,
  Clock,
  ExternalLink,
  Plus,
  FileDown,
  Search,
  TrendingUp,
  RefreshCw,
  X,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';

const PLATFORM_LABELS: Record<string, { label: string; color: string; bg: string }> = {
  LEETCODE: { label: 'LeetCode', color: '#B45309', bg: '#FFFBEB' },
  GITHUB: { label: 'GitHub', color: '#0F172A', bg: '#E2E8F0' },
  GEEKSFORGEEKS: { label: 'GeeksforGeeks', color: '#047857', bg: '#ECFDF5' },
  HACKERRANK: { label: 'HackerRank', color: '#065F46', bg: '#D1FAE5' },
};

function getErr(err: unknown, fallback: string) {
  if (axios.isAxiosError<{ message?: string }>(err)) {
    return err.response?.data?.message || fallback;
  }
  return fallback;
}

export const StaffCodingProfilesPage: React.FC = () => {
  const [profiles, setProfiles] = useState<CodingProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [platformFilter, setPlatformFilter] = useState<'ALL' | 'LEETCODE' | 'GITHUB' | 'GEEKSFORGEEKS' | 'HACKERRANK'>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'SUBMITTED' | 'VERIFIED' | 'NEEDS_CORRECTION'>('ALL');
  const [search, setSearch] = useState('');
  const [syncingKey, setSyncingKey] = useState<string | null>(null);

  // History Drawer / Modal
  const [historyProfile, setHistoryProfile] = useState<CodingProfile | null>(null);
  const [snapshots, setSnapshots] = useState<CodingProfileSnapshot[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  // Verify Modal
  const [verifyTarget, setVerifyTarget] = useState<CodingProfile | null>(null);
  const [verifyStatus, setVerifyStatus] = useState<'VERIFIED' | 'NEEDS_CORRECTION'>('VERIFIED');
  const [verifyFeedback, setVerifyFeedback] = useState('');
  const [savingVerify, setSavingVerify] = useState(false);

  // Snapshot Modal
  const [snapTarget, setSnapTarget] = useState<CodingProfile | null>(null);
  const [snapForm, setSnapForm] = useState({
    easySolved: '',
    mediumSolved: '',
    hardSolved: '',
    totalSolved: '',
    contestRating: '',
    globalRank: '',
    score: '',
    badgesCount: '',
    activeDays: '',
    activitySummary: '',
    notes: '',
  });
  const [savingSnap, setSavingSnap] = useState(false);

  const loadOverview = useCallback(async () => {
    try {
      setLoading(true);
      const res = await apiClient.get<CodingProfile[]>('/staff/coding-profiles/overview');
      setProfiles(res.data);
      setError(null);
    } catch (err) {
      setError(getErr(err, 'Failed to load coding profiles overview.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadOverview();
  }, [loadOverview]);

  const openHistory = async (profile: CodingProfile) => {
    setHistoryProfile(profile);
    setLoadingHistory(true);
    try {
      const res = await apiClient.get<CodingProfileSnapshot[]>(
        `/staff/coding-profiles/students/${profile.studentId}/${profile.platform}/snapshots`
      );
      setSnapshots(res.data);
    } catch {
      setSnapshots([]);
      setError('Could not load progress history snapshots for this profile.');
    } finally {
      setLoadingHistory(false);
    }
  };

  const openVerify = (profile: CodingProfile) => {
    setVerifyTarget(profile);
    setVerifyStatus(profile.status === 'NEEDS_CORRECTION' ? 'NEEDS_CORRECTION' : 'VERIFIED');
    setVerifyFeedback(profile.staffFeedback || '');
  };

  const handleVerifySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!verifyTarget) return;
    try {
      setSavingVerify(true);
      setError(null);
      await apiClient.put(
        `/staff/coding-profiles/students/${verifyTarget.studentId}/${verifyTarget.platform}/verify`,
        {
          status: verifyStatus,
          staffFeedback: verifyFeedback.trim() || undefined,
        }
      );
      setSuccess(`Updated verification status for ${verifyTarget.studentName} (${verifyTarget.platform}).`);
      setVerifyTarget(null);
      await loadOverview();
    } catch (err) {
      setError(getErr(err, 'Failed to update verification status.'));
    } finally {
      setSavingVerify(false);
    }
  };

  const openSnapshot = (profile: CodingProfile) => {
    setSnapTarget(profile);
    setSnapForm({
      easySolved: profile.easySolved != null ? String(profile.easySolved) : '',
      mediumSolved: profile.mediumSolved != null ? String(profile.mediumSolved) : '',
      hardSolved: profile.hardSolved != null ? String(profile.hardSolved) : '',
      totalSolved: profile.totalSolved != null ? String(profile.totalSolved) : '',
      contestRating: profile.contestRating != null ? String(profile.contestRating) : '',
      globalRank: profile.globalRank != null ? String(profile.globalRank) : '',
      score: profile.score != null ? String(profile.score) : '',
      badgesCount: profile.badgesCount != null ? String(profile.badgesCount) : '',
      activeDays: profile.activeDays != null ? String(profile.activeDays) : '',
      activitySummary: profile.activitySummary || '',
      notes: '',
    });
  };

  const handleSnapshotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!snapTarget) return;
    try {
      setSavingSnap(true);
      setError(null);
      const optionalNumber = (value: string) => value.trim() ? Number(value) : undefined;
      await apiClient.post(
        `/staff/coding-profiles/students/${snapTarget.studentId}/${snapTarget.platform}/snapshots`,
        {
          easySolved: optionalNumber(snapForm.easySolved),
          mediumSolved: optionalNumber(snapForm.mediumSolved),
          hardSolved: optionalNumber(snapForm.hardSolved),
          totalSolved: optionalNumber(snapForm.totalSolved),
          contestRating: optionalNumber(snapForm.contestRating),
          globalRank: optionalNumber(snapForm.globalRank),
          score: optionalNumber(snapForm.score),
          badgesCount: optionalNumber(snapForm.badgesCount),
          activeDays: optionalNumber(snapForm.activeDays),
          activitySummary: snapForm.activitySummary.trim() || undefined,
          notes: snapForm.notes.trim() || undefined,
        }
      );
      setSuccess(`Recorded progress snapshot for ${snapTarget.studentName} (${snapTarget.platform}).`);
      setSnapTarget(null);
      await loadOverview();
      if (historyProfile && historyProfile.id === snapTarget.id) {
        await openHistory(snapTarget);
      }
    } catch (err) {
      setError(getErr(err, 'Failed to record progress snapshot.'));
    } finally {
      setSavingSnap(false);
    }
  };

  const syncStudent = async (profile: CodingProfile) => {
    const key = `${profile.studentId}-${profile.platform}`;
    try {
      setSyncingKey(key);
      setError(null);
      await apiClient.post(`/staff/coding-profiles/students/${profile.studentId}/${profile.platform}/sync`);
      setSuccess(`Refreshed ${profile.platform} stats for ${profile.studentName}.`);
      await loadOverview();
    } catch (err) {
      setError(getErr(err, `Failed to refresh ${profile.platform} stats.`));
      await loadOverview();
    } finally {
      setSyncingKey(null);
    }
  };

  const exportStudentReport = async (studentId: number, format: 'pdf' | 'excel') => {
    try {
      const res = await apiClient.get(`/staff/reports/students/${studentId}/export-${format}`, {
        responseType: 'blob',
      });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement('a');
      a.href = url;
      a.download = `student-${studentId}-report.${format === 'pdf' ? 'pdf' : 'xlsx'}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch {
      setError(`Failed to download ${format.toUpperCase()} report for this student.`);
    }
  };

  const filtered = profiles.filter((p) => {
    if (platformFilter !== 'ALL' && p.platform !== platformFilter) return false;
    if (statusFilter !== 'ALL' && p.status !== statusFilter) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      p.studentName.toLowerCase().includes(q) ||
      p.studentEmail.toLowerCase().includes(q) ||
      (p.username && p.username.toLowerCase().includes(q)) ||
      p.platform.toLowerCase().includes(q)
    );
  });

  const stats = {
    total: profiles.length,
    verified: profiles.filter((p) => p.status === 'VERIFIED').length,
    pending: profiles.filter((p) => p.status === 'SUBMITTED').length,
    totalSolved: profiles.some((profile) => profile.totalSolved != null)
      ? profiles.reduce((acc, profile) => acc + (profile.totalSolved ?? 0), 0)
      : null,
  };

  const chartData = [...snapshots].reverse().map((s) => ({
    date: new Date(s.snapshotDate).toLocaleDateString(),
    total: s.totalSolved,
  }));

  return (
    <StaffLayout searchPlaceholder="Search student coding profile...">
      <div style={{ maxWidth: '1280px', margin: '0 auto' }}>
        <div style={{ marginBottom: '1.25rem' }}>
          <h1 style={{ fontSize: 'clamp(1.375rem, 2.2vw, 1.75rem)', fontWeight: 800, color: '#1E1B4B', margin: 0 }}>
            Multi-Platform Coding Profiles
          </h1>
          <p style={{ margin: '0.25rem 0 0', color: '#64748B', fontSize: '0.875rem' }}>
            Monitor, verify, and record authorized progress snapshots across LeetCode, GeeksforGeeks, and HackerRank for your supervised students.
          </p>
        </div>

        {error && (
          <div role="alert" style={alertBox('#FEF2F2', '#B91C1C')}>
            {error}
          </div>
        )}
        {success && (
          <div role="status" style={alertBox('#ECFDF5', '#047857')}>
            {success}
          </div>
        )}

        {/* KPI Cards */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: '0.9rem',
            marginBottom: '1.25rem',
          }}
        >
          <KpiCard label="Linked Profiles" value={stats.total} color="#5B4FE9" />
          <KpiCard label="Verified Profiles" value={stats.verified} color="#059669" />
          <KpiCard label="Pending Review" value={stats.pending} color="#D97706" />
          <KpiCard label="Total Problems Solved" value={stats.totalSolved ?? '—'} color="#1E293B" />
        </div>

        {/* Filters */}
        <div
          style={{
            display: 'flex',
            gap: '0.65rem',
            flexWrap: 'wrap',
            alignItems: 'center',
            background: '#FFFFFF',
            border: '1px solid #E6E8F0',
            borderRadius: '12px',
            padding: '0.75rem 1rem',
            marginBottom: '1rem',
          }}
        >
          <div style={{ position: 'relative', flex: '1 1 220px' }}>
            <Search size={15} color="#94A3B8" style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)' }} />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search student name, email, or handle..."
              style={{ ...inp, paddingLeft: '2rem' }}
            />
          </div>
          <select value={platformFilter} onChange={(e) => setPlatformFilter(e.target.value as typeof platformFilter)} style={{ ...inp, width: 'auto' }}>
            <option value="ALL">All Platforms</option>
            <option value="LEETCODE">LeetCode</option>
            <option value="GITHUB">GitHub</option>
            <option value="GEEKSFORGEEKS">GeeksforGeeks</option>
            <option value="HACKERRANK">HackerRank</option>
          </select>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)} style={{ ...inp, width: 'auto' }}>
            <option value="ALL">All Statuses</option>
            <option value="SUBMITTED">Submitted</option>
            <option value="VERIFIED">Verified</option>
            <option value="NEEDS_CORRECTION">Needs Correction</option>
          </select>
        </div>

        {/* Table */}
        <div style={{ background: '#FFFFFF', border: '1px solid #E6E8F0', borderRadius: '14px', overflow: 'hidden' }}>
          {loading ? (
            <div style={{ padding: '2.5rem', textAlign: 'center', color: '#64748B' }}>Loading coding profiles...</div>
          ) : filtered.length === 0 ? (
            <div style={{ padding: '2.5rem', textAlign: 'center', color: '#64748B' }}>
              <Code2 size={32} color="#94A3B8" style={{ margin: '0 auto 0.5rem' }} />
              <div>No linked coding profiles match your filters yet.</div>
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8125rem' }}>
                <thead>
                  <tr style={{ background: '#F8FAFC', textAlign: 'left', color: '#475569' }}>
                    <th style={th}>Student</th>
                    <th style={th}>Platform</th>
                    <th style={th}>Solved (E / M / H)</th>
                    <th style={th}>Rating / Score</th>
                    <th style={th}>Status</th>
                    <th style={th}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((p) => {
                    const meta = PLATFORM_LABELS[p.platform] || { label: p.platform, color: '#334155', bg: '#F1F5F9' };
                    return (
                      <tr key={p.id} style={{ borderTop: '1px solid #E2E8F0' }}>
                        <td style={td}>
                          <strong>{p.studentName}</strong>
                          <div style={{ fontSize: '0.72rem', color: '#64748B' }}>{p.studentEmail}</div>
                        </td>
                        <td style={td}>
                          <span style={{ display: 'inline-block', padding: '0.2rem 0.55rem', borderRadius: '999px', fontSize: '0.7rem', fontWeight: 700, background: meta.bg, color: meta.color }}>
                            {meta.label}
                          </span>
                          <div style={{ marginTop: '0.25rem' }}>
                            <a href={p.profileUrl} target="_blank" rel="noreferrer" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.2rem', color: '#4F46E5', fontSize: '0.72rem', textDecoration: 'none' }}>
                              {p.username || 'Open profile'} <ExternalLink size={11} />
                            </a>
                          </div>
                        </td>
                        <td style={td}>
                          {p.platform === 'GITHUB' ? (
                            <>
                              <strong>{p.reposCount ?? p.totalSolved} repos</strong>
                              <div style={{ fontSize: '0.72rem', color: '#64748B' }}>
                                {p.totalStars ?? '—'} stars · {p.followersCount ?? '—'} followers
                              </div>
                              {p.topLanguages && (
                                <div style={{ fontSize: '0.7rem', color: '#475569' }}>{p.topLanguages}</div>
                              )}
                            </>
                          ) : (
                            <>
                              <strong>{p.totalSolved ?? '—'}</strong>{' '}
                              <span style={{ fontSize: '0.72rem', color: '#64748B' }}>
                                ({p.easySolved ?? '—'} / {p.mediumSolved ?? '—'} / {p.hardSolved ?? '—'})
                              </span>
                              {p.activeDays != null && (
                                <div style={{ fontSize: '0.7rem', color: '#64748B' }}>{p.activeDays} active days</div>
                              )}
                            </>
                          )}
                          {p.lastSyncAttemptAt && (
                            <div style={{ fontSize: '0.68rem', color: '#64748B' }}>
                              Last sync attempt: {new Date(p.lastSyncAttemptAt).toLocaleString()} ({p.lastSyncStatus})
                            </div>
                          )}
                          {p.lastSyncedAt && (
                            <div style={{ fontSize: '0.68rem', color: '#64748B' }}>
                              Last successful sync: {new Date(p.lastSyncedAt).toLocaleDateString()}
                            </div>
                          )}
                          <div style={{ fontSize: '0.68rem', color: '#64748B' }}>
                            Statistics source: {p.latestSource === 'OFFICIAL_API'
                              ? 'Official API'
                              : p.latestSource === 'AUTHORIZED_SYNC'
                                ? 'Approved API'
                                : p.latestSource === 'STUDENT_REPORTED'
                                  ? 'Student-reported'
                                  : p.latestSource === 'MANUAL'
                                    ? 'Staff-entered'
                                    : 'No statistics recorded'}
                          </div>
                        </td>
                        <td style={td}>
                          {p.contestRating != null ? `Rating: ${p.contestRating}` : p.score != null ? `Score: ${p.score}` : '-'}
                          {p.badgesCount != null && <div style={{ fontSize: '0.7rem', color: '#64748B' }}>{p.badgesCount} badges</div>}
                        </td>
                        <td style={td}>
                          <span
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '0.25rem',
                              padding: '0.2rem 0.5rem',
                              borderRadius: '999px',
                              fontSize: '0.7rem',
                              fontWeight: 700,
                              background: p.status === 'VERIFIED' ? '#ECFDF5' : p.status === 'NEEDS_CORRECTION' ? '#FEF2F2' : '#EEF2FF',
                              color: p.status === 'VERIFIED' ? '#047857' : p.status === 'NEEDS_CORRECTION' ? '#B91C1C' : '#4338CA',
                            }}
                          >
                            {p.status === 'VERIFIED' ? <CheckCircle2 size={11} /> : p.status === 'NEEDS_CORRECTION' ? <AlertTriangle size={11} /> : <Clock size={11} />}
                            {p.status}
                          </span>
                        </td>
                        <td style={td}>
                          <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
                            {p.authorizedSyncSupported && (
                              <button
                                onClick={() => void syncStudent(p)}
                                disabled={syncingKey === `${p.studentId}-${p.platform}`}
                                style={miniBtn}
                              >
                                <RefreshCw size={11} /> {syncingKey === `${p.studentId}-${p.platform}` ? '...' : 'Refresh'}
                              </button>
                            )}
                            <button onClick={() => openVerify(p)} style={miniBtn}>Verify</button>
                            <button onClick={() => openSnapshot(p)} style={miniBtn}><Plus size={11} /> Log Stats</button>
                            <button onClick={() => void openHistory(p)} style={miniBtn}><TrendingUp size={11} /> History</button>
                            <button onClick={() => void exportStudentReport(p.studentId, 'pdf')} style={miniBtn}><FileDown size={11} /> PDF</button>
                            <button onClick={() => void exportStudentReport(p.studentId, 'excel')} style={miniBtn}>XLSX</button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* History Modal */}
        {historyProfile && (
          <div style={modalBackdrop}>
            <div style={{ ...modalBox, maxWidth: '720px' }}>
              <div style={modalHeader}>
                <h2 style={{ margin: 0, fontSize: '1.1rem' }}>
                  {historyProfile.studentName} — {historyProfile.platform} Progress History
                </h2>
                <button onClick={() => setHistoryProfile(null)} style={miniBtn}><X size={14} /></button>
              </div>
              {loadingHistory ? (
                <div style={{ padding: '1.5rem', textAlign: 'center', color: '#64748B' }}>Loading snapshots...</div>
              ) : snapshots.length === 0 ? (
                <div style={{ padding: '1.5rem', textAlign: 'center', color: '#64748B' }}>No snapshots recorded yet.</div>
              ) : (
                <>
                  <div style={{ height: '220px', marginBottom: '1rem' }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                        <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                        <YAxis tick={{ fontSize: 11 }} />
                        <Tooltip />
                        <Area type="monotone" dataKey="total" stroke="#5B4FE9" fill="#EEF2FF" name="Total Solved" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                  <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.78rem' }}>
                      <thead>
                        <tr style={{ background: '#F8FAFC', textAlign: 'left' }}>
                          <th style={th}>Date</th>
                          <th style={th}>E / M / H</th>
                          <th style={th}>Total</th>
                          <th style={th}>Rating</th>
                          <th style={th}>Source</th>
                          <th style={th}>Notes</th>
                        </tr>
                      </thead>
                      <tbody>
                        {snapshots.map((s) => (
                          <tr key={s.id} style={{ borderTop: '1px solid #E2E8F0' }}>
                            <td style={td}>{new Date(s.snapshotDate).toLocaleString()}</td>
                            <td style={td}>{s.easySolved ?? '—'} / {s.mediumSolved ?? '—'} / {s.hardSolved ?? '—'}</td>
                            <td style={{ ...td, fontWeight: 700 }}>{s.totalSolved ?? '—'}</td>
                            <td style={td}>{s.contestRating ?? '-'}</td>
                            <td style={td}>{s.source}</td>
                            <td style={td}>{s.notes || '-'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        {/* Verify Modal */}
        {verifyTarget && (
          <div style={modalBackdrop}>
            <form onSubmit={handleVerifySubmit} style={{ ...modalBox, maxWidth: '480px', display: 'grid', gap: '0.75rem' }}>
              <div style={modalHeader}>
                <h2 style={{ margin: 0, fontSize: '1.05rem' }}>Verify {verifyTarget.platform} Profile</h2>
                <button type="button" onClick={() => setVerifyTarget(null)} style={miniBtn}><X size={14} /></button>
              </div>
              <div style={{ fontSize: '0.8125rem', color: '#475569' }}>
                <strong>{verifyTarget.studentName}</strong> ·{' '}
                <a href={verifyTarget.profileUrl} target="_blank" rel="noreferrer" style={{ color: '#4F46E5' }}>
                  Open Profile
                </a>
              </div>
              <select value={verifyStatus} onChange={(e) => setVerifyStatus(e.target.value as 'VERIFIED' | 'NEEDS_CORRECTION')} style={inp}>
                <option value="VERIFIED">Verified</option>
                <option value="NEEDS_CORRECTION">Needs Correction</option>
              </select>
              <textarea
                rows={3}
                placeholder="Staff feedback (optional)"
                value={verifyFeedback}
                onChange={(e) => setVerifyFeedback(e.target.value)}
                style={inp}
              />
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                <button type="button" onClick={() => setVerifyTarget(null)} style={miniBtn}>Cancel</button>
                <button type="submit" disabled={savingVerify} style={primaryBtn}>
                  {savingVerify ? 'Saving...' : 'Save Decision'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Log Snapshot Modal */}
        {snapTarget && (
          <div style={modalBackdrop}>
            <form onSubmit={handleSnapshotSubmit} style={{ ...modalBox, maxWidth: '540px', display: 'grid', gap: '0.7rem' }}>
              <div style={modalHeader}>
                <h2 style={{ margin: 0, fontSize: '1.05rem' }}>
                  Log {snapTarget.platform} Snapshot — {snapTarget.studentName}
                </h2>
                <button type="button" onClick={() => setSnapTarget(null)} style={miniBtn}><X size={14} /></button>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.5rem' }}>
                <label style={lbl}>Easy <input type="number" min={0} value={snapForm.easySolved} onChange={(e) => setSnapForm({ ...snapForm, easySolved: e.target.value })} style={inp} /></label>
                <label style={lbl}>Medium <input type="number" min={0} value={snapForm.mediumSolved} onChange={(e) => setSnapForm({ ...snapForm, mediumSolved: e.target.value })} style={inp} /></label>
                <label style={lbl}>Hard <input type="number" min={0} value={snapForm.hardSolved} onChange={(e) => setSnapForm({ ...snapForm, hardSolved: e.target.value })} style={inp} /></label>
                <label style={lbl}>Total Solved <input type="number" min={0} value={snapForm.totalSolved} onChange={(e) => setSnapForm({ ...snapForm, totalSolved: e.target.value })} style={inp} /></label>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.5rem' }}>
                <label style={lbl}>Contest Rating <input type="number" step="0.1" value={snapForm.contestRating} onChange={(e) => setSnapForm({ ...snapForm, contestRating: e.target.value })} style={inp} /></label>
                <label style={lbl}>Score / Points <input type="number" value={snapForm.score} onChange={(e) => setSnapForm({ ...snapForm, score: e.target.value })} style={inp} /></label>
                <label style={lbl}>Global Rank <input type="number" value={snapForm.globalRank} onChange={(e) => setSnapForm({ ...snapForm, globalRank: e.target.value })} style={inp} /></label>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                <label style={lbl}>Badges Count <input type="number" value={snapForm.badgesCount} onChange={(e) => setSnapForm({ ...snapForm, badgesCount: e.target.value })} style={inp} /></label>
                <label style={lbl}>Active Days <input type="number" value={snapForm.activeDays} onChange={(e) => setSnapForm({ ...snapForm, activeDays: e.target.value })} style={inp} /></label>
              </div>
              <input placeholder="Activity summary (optional)" value={snapForm.activitySummary} onChange={(e) => setSnapForm({ ...snapForm, activitySummary: e.target.value })} style={inp} />
              <textarea rows={2} placeholder="Notes (optional)" value={snapForm.notes} onChange={(e) => setSnapForm({ ...snapForm, notes: e.target.value })} style={inp} />
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                <button type="button" onClick={() => setSnapTarget(null)} style={miniBtn}>Cancel</button>
                <button type="submit" disabled={savingSnap} style={primaryBtn}>
                  {savingSnap ? 'Saving...' : 'Save Snapshot'}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </StaffLayout>
  );
};

const KpiCard: React.FC<{ label: string; value: number | string; color: string }> = ({ label, value, color }) => (
  <div style={{ background: '#FFFFFF', border: '1px solid #E6E8F0', borderRadius: '12px', padding: '1rem' }}>
    <div style={{ fontSize: '0.75rem', fontWeight: 600, color: '#64748B' }}>{label}</div>
    <div style={{ fontSize: '1.5rem', fontWeight: 800, color, marginTop: '0.2rem' }}>{value}</div>
  </div>
);

const alertBox = (bg: string, color: string): React.CSSProperties => ({
  background: bg,
  color,
  padding: '0.7rem 1rem',
  borderRadius: '8px',
  marginBottom: '1rem',
  fontSize: '0.85rem',
});
const inp: React.CSSProperties = { width: '100%', padding: '0.45rem 0.65rem', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '0.8125rem' };
const lbl: React.CSSProperties = { fontSize: '0.75rem', fontWeight: 600, color: '#334155', display: 'grid', gap: '0.2rem' };
const th: React.CSSProperties = { padding: '0.65rem 0.7rem', fontWeight: 600 };
const td: React.CSSProperties = { padding: '0.65rem 0.7rem', color: '#334155' };
const miniBtn: React.CSSProperties = { display: 'inline-flex', alignItems: 'center', gap: '0.2rem', padding: '0.25rem 0.5rem', borderRadius: '6px', border: '1px solid #CBD5E1', background: '#FFFFFF', color: '#1E293B', fontSize: '0.72rem', fontWeight: 600, cursor: 'pointer' };
const primaryBtn: React.CSSProperties = { background: '#5B4FE9', color: '#FFFFFF', border: 'none', borderRadius: '8px', padding: '0.45rem 0.95rem', fontWeight: 600, fontSize: '0.8125rem', cursor: 'pointer' };
const modalBackdrop: React.CSSProperties = { position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.55)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem', zIndex: 60 };
const modalBox: React.CSSProperties = { background: '#FFFFFF', borderRadius: '14px', width: '100%', maxHeight: '88vh', overflowY: 'auto', padding: '1.35rem' };
const modalHeader: React.CSSProperties = { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' };
