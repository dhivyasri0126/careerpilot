import React, { useEffect, useState, useCallback } from 'react';
import axios from 'axios';
import { apiClient } from '../api/client';
import type { CodingProfile, CodingProfileSnapshot } from '../types/advanced';
import {
  Code2,
  CheckCircle2,
  Clock,
  AlertTriangle,
  ExternalLink,
  RefreshCw,
  Plus,
  TrendingUp,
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

const PLATFORMS = [
  { key: 'LEETCODE', label: 'LeetCode', placeholder: 'https://leetcode.com/u/your_username/', color: '#F59E0B', autoHint: 'Auto-syncs via public GraphQL' },
  { key: 'GITHUB', label: 'GitHub', placeholder: 'https://github.com/your_username', color: '#0F172A', autoHint: 'Auto-syncs via official REST API' },
  { key: 'GEEKSFORGEEKS', label: 'GeeksforGeeks', placeholder: 'https://www.geeksforgeeks.org/user/your_username/', color: '#10B981', autoHint: 'Manual stats; no official public stats API' },
  { key: 'HACKERRANK', label: 'HackerRank', placeholder: 'https://www.hackerrank.com/profile/your_username', color: '#059669', autoHint: 'Manual stats; official API is for HackerRank for Work' },
] as const;

type PlatformKey = typeof PLATFORMS[number]['key'];

function getError(err: unknown, fallback: string): string {
  if (axios.isAxiosError<{ message?: string }>(err)) {
    return err.response?.data?.message || fallback;
  }
  return fallback;
}

function formatStatsSource(source?: string | null): string {
  switch (source) {
    case 'OFFICIAL_API':
      return 'Official API sync';
    case 'AUTHORIZED_SYNC':
      return 'Approved API sync';
    case 'STUDENT_REPORTED':
      return 'Student-reported';
    case 'MANUAL':
      return 'Staff-entered';
    default:
      return 'No statistics recorded';
  }
}

export const StudentCodingProfilesPage: React.FC = () => {
  const [profiles, setProfiles] = useState<CodingProfile[]>([]);
  const [selectedPlatform, setSelectedPlatform] = useState<PlatformKey>('LEETCODE');
  const [snapshots, setSnapshots] = useState<CodingProfileSnapshot[]>([]);
  const [urlInputs, setUrlInputs] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState<string | null>(null);
  const [syncing, setSyncing] = useState<string | null>(null);
  const [showSnapshotForm, setShowSnapshotForm] = useState(false);
  const [snapForm, setSnapForm] = useState({
    easySolved: '',
    mediumSolved: '',
    hardSolved: '',
    totalSolved: '',
    contestRating: '',
    score: '',
    badgesCount: '',
    activeDays: '',
    globalRank: '',
    notes: '',
  });
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const loadProfiles = useCallback(async () => {
    try {
      setLoading(true);
      const res = await apiClient.get<CodingProfile[]>('/students/coding-profiles');
      setProfiles(res.data);
      const nextInputs: Record<string, string> = {};
      res.data.forEach((p) => {
        nextInputs[p.platform] = p.profileUrl;
      });
      setUrlInputs((prev) => ({ ...prev, ...nextInputs }));
      setError(null);
    } catch (err) {
      setError(getError(err, 'Failed to load coding profiles.'));
    } finally {
      setLoading(false);
    }
  }, []);

  const loadSnapshots = useCallback(async (platform: PlatformKey) => {
    try {
      const res = await apiClient.get<CodingProfileSnapshot[]>(`/students/coding-profiles/${platform}/snapshots`);
      setSnapshots(res.data);
    } catch {
      setSnapshots([]);
    }
  }, []);

  useEffect(() => {
    void loadProfiles();
  }, [loadProfiles]);

  useEffect(() => {
    void loadSnapshots(selectedPlatform);
  }, [selectedPlatform, loadSnapshots]);

  const handleLink = async (platform: PlatformKey) => {
    const profileUrl = (urlInputs[platform] || '').trim();
    if (!profileUrl) {
      setError(`Enter your ${platform} profile URL.`);
      return;
    }
    try {
      setSaving(platform);
      setError(null);
      setSuccess(null);
      const { data: linkedProfile } = await apiClient.post<CodingProfile>('/students/coding-profiles', { platform, profileUrl });
      const initialSyncError = ['FAILED', 'RATE_LIMITED', 'UNAVAILABLE'].includes(linkedProfile.lastSyncStatus ?? '')
        ? linkedProfile.lastSyncError
        : undefined;
      setSuccess(linkedProfile.lastSyncStatus === 'SYNCED'
        ? `${platform} profile connected and synchronized.`
        : `${platform} profile connected. ${linkedProfile.authorizedSyncSupported
          ? 'Automatic statistics are available through the configured authorized provider.'
          : 'Automatic statistics are unavailable; add a self-reported snapshot when you have stats.'}`);
      setSelectedPlatform(platform);
      await Promise.all([loadProfiles(), loadSnapshots(platform)]);
      if (initialSyncError) {
        setError(`Profile connected, but the initial sync did not finish: ${initialSyncError}`);
      }
    } catch (err) {
      setError(getError(err, `Failed to link ${platform} profile.`));
    } finally {
      setSaving(null);
    }
  };

  const handleSync = async (platform: PlatformKey) => {
    try {
      setSyncing(platform);
      setError(null);
      setSuccess(null);
      await apiClient.post(`/students/coding-profiles/${platform}/sync`);
      setSuccess(`${platform} stats synced successfully!`);
      await Promise.all([loadProfiles(), loadSnapshots(platform)]);
    } catch (err) {
      const message = getError(err, `Automatic sync failed for ${platform}. Previous statistics were kept.`);
      await Promise.all([loadProfiles(), loadSnapshots(platform)]);
      setError(message);
    } finally {
      setSyncing(null);
    }
  };

  const handleRecordSnapshot = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setError(null);
      setSuccess(null);
      const optionalNumber = (value: string) => value.trim() ? Number(value) : undefined;
      await apiClient.post(`/students/coding-profiles/${selectedPlatform}/snapshots`, {
        easySolved: optionalNumber(snapForm.easySolved),
        mediumSolved: optionalNumber(snapForm.mediumSolved),
        hardSolved: optionalNumber(snapForm.hardSolved),
        totalSolved: optionalNumber(snapForm.totalSolved),
        contestRating: optionalNumber(snapForm.contestRating),
        score: optionalNumber(snapForm.score),
        badgesCount: optionalNumber(snapForm.badgesCount),
        activeDays: optionalNumber(snapForm.activeDays),
        globalRank: optionalNumber(snapForm.globalRank),
        notes: snapForm.notes || undefined,
      });
      setShowSnapshotForm(false);
      setSuccess(`Progress snapshot saved for ${selectedPlatform}.`);
      await Promise.all([loadProfiles(), loadSnapshots(selectedPlatform)]);
    } catch (err) {
      setError(getError(err, 'Failed to record progress snapshot.'));
    }
  };

  const chartData = [...snapshots].reverse().map((s) => ({
    date: new Date(s.snapshotDate).toLocaleDateString(),
    total: s.totalSolved,
    easy: s.easySolved,
    medium: s.mediumSolved,
    hard: s.hardSolved,
  }));

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: 'clamp(1.375rem, 2vw, 1.75rem)', fontWeight: 700, color: '#18181B', margin: 0 }}>
          Coding Profiles
        </h1>
        <p style={{ margin: '0.25rem 0 0', color: '#52525B', fontSize: '0.875rem' }}>
          Connect LeetCode, GitHub, GeeksforGeeks, and HackerRank once. Supported platforms auto-sync every 6 hours and on manual refresh.
        </p>
      </div>

      {error && (
        <div role="alert" style={{ padding: '0.75rem 1rem', background: '#FEF2F2', color: '#B91C1C', border: '1px solid #FECACA', borderRadius: '8px', marginBottom: '1rem', fontSize: '0.875rem' }}>
          {error}
        </div>
      )}
      {success && (
        <div role="status" style={{ padding: '0.75rem 1rem', background: '#ECFDF5', color: '#047857', border: '1px solid #A7F3D0', borderRadius: '8px', marginBottom: '1rem', fontSize: '0.875rem' }}>
          {success}
        </div>
      )}

      {loading ? (
        <div style={{ padding: '2rem', textAlign: 'center', color: '#64748B' }}>Loading coding profiles...</div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
          {PLATFORMS.map((p) => {
            const prof = profiles.find((item) => item.platform === p.key);
            const isSelected = selectedPlatform === p.key;
            return (
              <div
                key={p.key}
                onClick={() => setSelectedPlatform(p.key)}
                style={{
                  background: '#FFFFFF',
                  border: isSelected ? '2px solid #5B4FE9' : '1px solid #E6E8F0',
                  borderRadius: '14px',
                  padding: '1.25rem',
                  cursor: 'pointer',
                  boxShadow: '0 2px 8px rgba(15, 23, 42, 0.04)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Code2 size={18} color={p.color} />
                    <div>
                      <span style={{ fontWeight: 700, fontSize: '1rem', color: '#1E293B', display: 'block' }}>{p.label}</span>
                      <span style={{ fontSize: '0.68rem', color: '#64748B' }}>{p.autoHint}</span>
                    </div>
                  </div>
                  {prof ? (
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.25rem',
                        fontSize: '0.75rem',
                        fontWeight: 600,
                        padding: '0.2rem 0.55rem',
                        borderRadius: '999px',
                        background: prof.status === 'VERIFIED' ? '#ECFDF5' : prof.status === 'NEEDS_CORRECTION' ? '#FEF2F2' : '#EEF2FF',
                        color: prof.status === 'VERIFIED' ? '#047857' : prof.status === 'NEEDS_CORRECTION' ? '#B91C1C' : '#4338CA',
                      }}
                    >
                      {prof.status === 'VERIFIED' ? <CheckCircle2 size={12} /> : prof.status === 'NEEDS_CORRECTION' ? <AlertTriangle size={12} /> : <Clock size={12} />}
                      {prof.status}
                    </span>
                  ) : (
                    <span style={{ fontSize: '0.75rem', color: '#64748B' }}>Not linked</span>
                  )}
                </div>

                <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.75rem' }} onClick={(e) => e.stopPropagation()}>
                  <input
                    type="text"
                    value={urlInputs[p.key] || ''}
                    onChange={(e) => setUrlInputs((prev) => ({ ...prev, [p.key]: e.target.value }))}
                    placeholder={`${p.placeholder} or username`}
                    style={{
                      flex: 1,
                      padding: '0.45rem 0.65rem',
                      borderRadius: '8px',
                      border: '1px solid #CBD5E1',
                      fontSize: '0.8125rem',
                    }}
                  />
                  <button
                    onClick={() => void handleLink(p.key)}
                    disabled={saving === p.key}
                    style={{
                      background: '#5B4FE9',
                      color: '#FFFFFF',
                      border: 'none',
                      borderRadius: '8px',
                      padding: '0.45rem 0.85rem',
                      fontSize: '0.8125rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    {saving === p.key ? '...' : 'Save'}
                  </button>
                </div>

                {prof && (
                  <>
                    {p.key === 'GITHUB' ? (
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.5rem', marginBottom: '0.65rem', textAlign: 'center' }}>
                        <div style={{ background: '#F8FAFC', borderRadius: '8px', padding: '0.45rem' }}>
                          <div style={{ fontSize: '1rem', fontWeight: 700, color: '#0F172A' }}>{prof.reposCount ?? prof.totalSolved ?? '—'}</div>
                          <div style={{ fontSize: '0.68rem', color: '#64748B' }}>Repos</div>
                        </div>
                        <div style={{ background: '#FFFBEB', borderRadius: '8px', padding: '0.45rem' }}>
                          <div style={{ fontSize: '1rem', fontWeight: 700, color: '#B45309' }}>{prof.totalStars ?? prof.score ?? '—'}</div>
                          <div style={{ fontSize: '0.68rem', color: '#B45309' }}>Stars</div>
                        </div>
                        <div style={{ background: '#EEF2FF', borderRadius: '8px', padding: '0.45rem' }}>
                          <div style={{ fontSize: '1rem', fontWeight: 700, color: '#4338CA' }}>{prof.followersCount ?? '—'}</div>
                          <div style={{ fontSize: '0.68rem', color: '#4338CA' }}>Followers</div>
                        </div>
                      </div>
                    ) : (
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.5rem', marginBottom: '0.75rem', textAlign: 'center' }}>
                        <div style={{ background: '#F8FAFC', borderRadius: '8px', padding: '0.45rem' }}>
                          <div style={{ fontSize: '1rem', fontWeight: 700, color: '#0F172A' }}>{prof.totalSolved ?? '—'}</div>
                          <div style={{ fontSize: '0.68rem', color: '#64748B' }}>Total</div>
                        </div>
                        <div style={{ background: '#ECFDF5', borderRadius: '8px', padding: '0.45rem' }}>
                          <div style={{ fontSize: '1rem', fontWeight: 700, color: '#047857' }}>{prof.easySolved ?? '—'}</div>
                          <div style={{ fontSize: '0.68rem', color: '#047857' }}>Easy</div>
                        </div>
                        <div style={{ background: '#FFFBEB', borderRadius: '8px', padding: '0.45rem' }}>
                          <div style={{ fontSize: '1rem', fontWeight: 700, color: '#B45309' }}>{prof.mediumSolved ?? '—'}</div>
                          <div style={{ fontSize: '0.68rem', color: '#B45309' }}>Med</div>
                        </div>
                        <div style={{ background: '#FEF2F2', borderRadius: '8px', padding: '0.45rem' }}>
                          <div style={{ fontSize: '1rem', fontWeight: 700, color: '#B91C1C' }}>{prof.hardSolved ?? '—'}</div>
                          <div style={{ fontSize: '0.68rem', color: '#B91C1C' }}>Hard</div>
                        </div>
                      </div>
                    )}

                    {prof.topLanguages && (
                      <div style={{ fontSize: '0.72rem', color: '#334155', marginBottom: '0.45rem' }}>
                        <strong>Top Languages:</strong> {prof.topLanguages}
                      </div>
                    )}

                    {prof.lastSyncAttemptAt && (
                      <div style={{ fontSize: '0.7rem', color: '#64748B', marginBottom: '0.45rem' }}>
                        Last sync attempt: {new Date(prof.lastSyncAttemptAt).toLocaleString()} ({prof.lastSyncStatus || 'UNKNOWN'})
                      </div>
                    )}

                    {prof.lastSyncedAt && (
                      <div style={{ fontSize: '0.7rem', color: '#64748B', marginBottom: '0.45rem' }}>
                        Last successful sync: {new Date(prof.lastSyncedAt).toLocaleString()}
                      </div>
                    )}

                    <div style={{ fontSize: '0.7rem', color: '#64748B', marginBottom: '0.45rem' }}>
                      Statistics source: {formatStatsSource(prof.latestSource)}
                    </div>

                    {prof.lastSyncError && prof.lastSyncStatus !== 'SYNCED' && (
                      <div style={{ fontSize: '0.72rem', background: ['FAILED', 'RATE_LIMITED', 'UNAVAILABLE'].includes(prof.lastSyncStatus ?? '') ? '#FEF2F2' : '#F8FAFC', color: ['FAILED', 'RATE_LIMITED', 'UNAVAILABLE'].includes(prof.lastSyncStatus ?? '') ? '#B91C1C' : '#475569', border: `1px solid ${['FAILED', 'RATE_LIMITED', 'UNAVAILABLE'].includes(prof.lastSyncStatus ?? '') ? '#FECACA' : '#E2E8F0'}`, borderRadius: '6px', padding: '0.35rem 0.55rem', marginBottom: '0.5rem' }}>
                        {prof.lastSyncError}
                      </div>
                    )}

                    {(prof.contestRating != null || prof.globalRank != null || prof.score != null || prof.badgesCount != null || prof.activeDays != null) && (
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', fontSize: '0.72rem', color: '#475569', marginBottom: '0.6rem' }}>
                        {prof.contestRating != null && <span><strong>Rating:</strong> {prof.contestRating}</span>}
                        {prof.globalRank != null && <span><strong>Rank:</strong> #{prof.globalRank}</span>}
                        {prof.score != null && <span><strong>Score:</strong> {prof.score}</span>}
                        {prof.badgesCount != null && <span><strong>Badges:</strong> {prof.badgesCount}</span>}
                        {prof.activeDays != null && <span><strong>Active Days:</strong> {prof.activeDays}</span>}
                      </div>
                    )}

                    {prof.activitySummary && (
                      <div style={{ fontSize: '0.72rem', color: '#64748B', marginBottom: '0.55rem' }}>
                        {prof.activitySummary}
                      </div>
                    )}

                    {prof.staffFeedback && (
                      <div style={{ fontSize: '0.72rem', background: '#FFFBEB', color: '#92400E', border: '1px solid #FDE68A', borderRadius: '6px', padding: '0.35rem 0.55rem', marginBottom: '0.55rem' }}>
                        <strong>Staff feedback:</strong> {prof.staffFeedback}
                      </div>
                    )}

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.75rem', color: '#475569' }} onClick={(e) => e.stopPropagation()}>
                      <a href={prof.profileUrl} target="_blank" rel="noreferrer" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', color: '#4F46E5', textDecoration: 'none' }}>
                        Open Profile <ExternalLink size={12} />
                      </a>
                      {prof.authorizedSyncSupported ? (
                        <button
                          onClick={() => void handleSync(p.key)}
                          disabled={syncing === p.key}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.3rem',
                            background: '#EEF2FF',
                            color: '#4338CA',
                            border: 'none',
                            borderRadius: '6px',
                            padding: '0.3rem 0.6rem',
                            fontWeight: 600,
                            cursor: 'pointer',
                          }}
                        >
                          <RefreshCw size={12} /> {syncing === p.key ? 'Syncing...' : 'Sync Stats'}
                        </button>
                      ) : (
                        <span style={{ color: '#64748B', fontStyle: 'italic' }}>Manual/self-reported stats</span>
                      )}
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Selected Platform History & Chart */}
      <div style={{ background: '#FFFFFF', border: '1px solid #E6E8F0', borderRadius: '14px', padding: '1.25rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <TrendingUp size={18} color="#5B4FE9" />
            <h2 style={{ margin: 0, fontSize: '1.0625rem', fontWeight: 700, color: '#1E293B' }}>
              {selectedPlatform} Progress History
            </h2>
          </div>
          <button
            onClick={() => setShowSnapshotForm((v) => !v)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.35rem',
              background: '#5B4FE9',
              color: '#FFFFFF',
              border: 'none',
              borderRadius: '8px',
              padding: '0.45rem 0.85rem',
              fontSize: '0.8125rem',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            <Plus size={14} /> Log Progress Update
          </button>
        </div>

        {showSnapshotForm && (
          <form onSubmit={handleRecordSnapshot} style={{ background: '#F8FAFC', padding: '1rem', borderRadius: '10px', border: '1px solid #E2E8F0', marginBottom: '1rem' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '0.75rem', marginBottom: '0.75rem' }}>
              <label style={{ fontSize: '0.75rem', fontWeight: 600 }}>Easy
                <input type="number" min={0} value={snapForm.easySolved} onChange={(e) => setSnapForm({ ...snapForm, easySolved: e.target.value })} style={inputStyle} />
              </label>
              <label style={{ fontSize: '0.75rem', fontWeight: 600 }}>Medium
                <input type="number" min={0} value={snapForm.mediumSolved} onChange={(e) => setSnapForm({ ...snapForm, mediumSolved: e.target.value })} style={inputStyle} />
              </label>
              <label style={{ fontSize: '0.75rem', fontWeight: 600 }}>Hard
                <input type="number" min={0} value={snapForm.hardSolved} onChange={(e) => setSnapForm({ ...snapForm, hardSolved: e.target.value })} style={inputStyle} />
              </label>
              <label style={{ fontSize: '0.75rem', fontWeight: 600 }}>Total Solved
                <input type="number" min={0} value={snapForm.totalSolved} onChange={(e) => setSnapForm({ ...snapForm, totalSolved: e.target.value })} style={inputStyle} />
              </label>
              <label style={{ fontSize: '0.75rem', fontWeight: 600 }}>Contest Rating
                <input type="number" step="0.1" value={snapForm.contestRating} onChange={(e) => setSnapForm({ ...snapForm, contestRating: e.target.value })} style={inputStyle} />
              </label>
              <label style={{ fontSize: '0.75rem', fontWeight: 600 }}>Score / Points
                <input type="number" value={snapForm.score} onChange={(e) => setSnapForm({ ...snapForm, score: e.target.value })} style={inputStyle} />
              </label>
              <label style={{ fontSize: '0.75rem', fontWeight: 600 }}>Badges
                <input type="number" min={0} value={snapForm.badgesCount} onChange={(e) => setSnapForm({ ...snapForm, badgesCount: e.target.value })} style={inputStyle} />
              </label>
              <label style={{ fontSize: '0.75rem', fontWeight: 600 }}>Active Days
                <input type="number" value={snapForm.activeDays} onChange={(e) => setSnapForm({ ...snapForm, activeDays: e.target.value })} style={inputStyle} />
              </label>
              <label style={{ fontSize: '0.75rem', fontWeight: 600 }}>Rank
                <input type="number" min={1} value={snapForm.globalRank} onChange={(e) => setSnapForm({ ...snapForm, globalRank: e.target.value })} style={inputStyle} />
              </label>
            </div>
            <div style={{ fontSize: '0.72rem', color: '#64748B', marginBottom: '0.75rem' }}>
              Enter only values you have verified. Leave unknown statistics blank.
            </div>
            <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
              <button type="button" onClick={() => setShowSnapshotForm(false)} style={{ padding: '0.4rem 0.85rem', borderRadius: '6px', border: '1px solid #CBD5E1', background: '#FFFFFF', cursor: 'pointer' }}>Cancel</button>
              <button type="submit" style={{ padding: '0.4rem 0.85rem', borderRadius: '6px', border: 'none', background: '#059669', color: '#FFFFFF', fontWeight: 600, cursor: 'pointer' }}>Save Snapshot</button>
            </div>
          </form>
        )}

        {chartData.length > 0 ? (
          <div style={{ height: '240px', marginBottom: '1rem' }}>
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
        ) : (
          <div style={{ padding: '1.5rem', textAlign: 'center', color: '#64748B', fontSize: '0.875rem' }}>
            No progress snapshots recorded for {selectedPlatform} yet. Link your profile and sync or log an update above.
          </div>
        )}

        {snapshots.length > 0 && (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8125rem' }}>
              <thead>
                <tr style={{ background: '#F8FAFC', textAlign: 'left', color: '#475569' }}>
                  <th style={thStyle}>Date</th>
                  <th style={thStyle}>Easy</th>
                  <th style={thStyle}>Medium</th>
                  <th style={thStyle}>Hard</th>
                  <th style={thStyle}>Total</th>
                  <th style={thStyle}>Rating</th>
                  <th style={thStyle}>Active Days</th>
                  <th style={thStyle}>Source</th>
                </tr>
              </thead>
              <tbody>
                {snapshots.map((s) => (
                  <tr key={s.id} style={{ borderTop: '1px solid #E2E8F0' }}>
                    <td style={tdStyle}>{new Date(s.snapshotDate).toLocaleString()}</td>
                    <td style={tdStyle}>{s.easySolved ?? '—'}</td>
                    <td style={tdStyle}>{s.mediumSolved ?? '—'}</td>
                    <td style={tdStyle}>{s.hardSolved ?? '—'}</td>
                    <td style={{ ...tdStyle, fontWeight: 700 }}>{s.totalSolved ?? '—'}</td>
                    <td style={tdStyle}>{s.contestRating ?? '-'}</td>
                    <td style={tdStyle}>{s.activeDays ?? '-'}</td>
                    <td style={tdStyle}>{s.source}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

const inputStyle: React.CSSProperties = {
  display: 'block',
  width: '100%',
  marginTop: '0.25rem',
  padding: '0.4rem 0.6rem',
  borderRadius: '6px',
  border: '1px solid #CBD5E1',
  fontSize: '0.8125rem',
};
const thStyle: React.CSSProperties = { padding: '0.6rem 0.75rem', fontWeight: 600 };
const tdStyle: React.CSSProperties = { padding: '0.6rem 0.75rem', color: '#334155' };
