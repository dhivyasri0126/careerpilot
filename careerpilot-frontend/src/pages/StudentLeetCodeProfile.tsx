import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { apiClient } from '../api/client';
import type { StudentLeetCodeProfile as ProfileType, LeetCodeProgressSnapshot } from '../types/staff';
import {
  Code2,
  CheckCircle2,
  AlertTriangle,
  Clock,
  ExternalLink,
  Edit2,
  AlertCircle,
  TrendingUp,
  RefreshCw,
} from 'lucide-react';

export const StudentLeetCodeProfile: React.FC = () => {
  const [profile, setProfile] = useState<ProfileType | null>(null);
  const [snapshots, setSnapshots] = useState<LeetCodeProgressSnapshot[]>([]);
  const [leetcodeUrl, setLeetcodeUrl] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const [profileRes, snapshotsRes] = await Promise.all([
        apiClient.get<ProfileType>('/students/leetcode/profile'),
        apiClient.get<LeetCodeProgressSnapshot[]>('/students/leetcode/snapshots'),
      ]);

      setProfile(profileRes.data);
      if (profileRes.data.leetcodeUrl) {
        setLeetcodeUrl(profileRes.data.leetcodeUrl);
      }
      setSnapshots(snapshotsRes.data);
      setError(null);
    } catch (err: unknown) {
      console.error('Failed to load LeetCode profile', err);
      setError('Failed to fetch your LeetCode profile data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    const trimmed = leetcodeUrl.trim();
    if (!trimmed.startsWith('https://leetcode.com/') && !trimmed.startsWith('https://www.leetcode.com/')) {
      setError('Please provide a valid HTTPS LeetCode profile URL (e.g. https://leetcode.com/u/your_username/ or https://leetcode.com/your_username)');
      return;
    }

    try {
      setSaving(true);
      const res = await apiClient.post<ProfileType>('/students/leetcode/profile', {
        leetcodeUrl: trimmed,
      });
      setProfile(res.data);
      setIsEditing(false);
      setSuccess('LeetCode profile URL saved successfully! Your placement coordinator will review and verify it.');
    } catch (err: unknown) {
      console.error('Failed to save profile URL', err);
      setError(getApiErrorMessage(err, 'Failed to submit profile URL. Please verify formatting.'));
    } finally {
      setSaving(false);
    }
  };

  const handleSync = async () => {
    setError(null);
    setSuccess(null);

    try {
      setSyncing(true);
      const response = await apiClient.post<LeetCodeProgressSnapshot>('/students/leetcode/sync');
      setSnapshots((current) => [
        response.data,
        ...current.filter((snapshot) => snapshot.id !== response.data.id),
      ]);
      setSuccess('Progress refreshed from your public LeetCode profile. Your staff coordinator can now see this snapshot.');
    } catch (err: unknown) {
      console.error('Failed to sync LeetCode progress', err);
      setError(getApiErrorMessage(err, 'Could not refresh LeetCode progress. Please try again later.'));
    } finally {
      setSyncing(false);
    }
  };

  const renderStatus = () => {
    if (!profile || profile.status === 'NOT_SUBMITTED') {
      return (
        <div style={statusBanner('var(--color-neutral-100, #F4F4F5)', 'var(--color-neutral-800, #27272A)', 'var(--surface-divider, #E5E7EB)')}>
          <Clock size={18} color="var(--color-neutral-500, #71717A)" />
          <div>
            <strong>Status: Not Submitted</strong>
            <p style={{ margin: '0.2rem 0 0 0', fontSize: '0.8125rem', color: 'var(--color-neutral-600, #52525B)' }}>
              Submit your public LeetCode handle so your mentors can verify your practice activity and assign coding challenges.
            </p>
          </div>
        </div>
      );
    }

    if (profile.status === 'SUBMITTED') {
      return (
        <div style={statusBanner('var(--color-primary-50, #EEF4FF)', 'var(--color-primary-800, #1E40AF)', 'var(--color-primary-100, #D9E6FF)')}>
          <Clock size={18} color="var(--color-primary-600, #1D4ED8)" />
          <div>
            <strong>Status: Submitted (Pending Verification)</strong>
            <p style={{ margin: '0.2rem 0 0 0', fontSize: '0.8125rem', color: 'var(--color-primary-700, #1E40AF)' }}>
              Your URL has been submitted. Your assigned staff coordinator will verify your handle shortly.
            </p>
          </div>
        </div>
      );
    }

    if (profile.status === 'VERIFIED') {
      return (
        <div style={statusBanner('var(--color-success-50, #ECFDF5)', 'var(--color-success-800, #065F46)', 'var(--color-success-100, #D1FAE5)')}>
          <CheckCircle2 size={18} color="var(--color-success-600, #059669)" />
          <div>
            <strong>Status: Verified ✓</strong>
            <p style={{ margin: '0.2rem 0 0 0', fontSize: '0.8125rem', color: 'var(--color-success-700, #047857)' }}>
              Your LeetCode profile is verified. Your progress snapshots and assignments are active.
            </p>
          </div>
        </div>
      );
    }

    if (profile.status === 'NEEDS_CORRECTION') {
      return (
        <div style={statusBanner('var(--color-danger-50, #FEF2F2)', 'var(--color-danger-800, #991B1B)', 'var(--color-danger-100, #FEE2E2)')}>
          <AlertTriangle size={18} color="var(--color-danger-600, #DC2626)" />
          <div>
            <strong>Status: Needs Correction</strong>
            <p style={{ margin: '0.2rem 0 0 0', fontSize: '0.8125rem', color: 'var(--color-danger-700, #B91C1C)' }}>
              Your staff coordinator requested a URL update. Please check the feedback below and update your link.
            </p>
            {profile.staffFeedback && (
              <div style={{ marginTop: '0.5rem', padding: '0.5rem', backgroundColor: '#FFFFFF', borderRadius: '4px', border: '1px solid var(--color-danger-200, #FECACA)', fontSize: '0.8125rem' }}>
                <strong>Staff Feedback:</strong> {profile.staffFeedback}
              </div>
            )}
          </div>
        </div>
      );
    }
  };

  const latestSnapshot = snapshots.length > 0 ? snapshots[0] : null;

  return (
    <div className="cp-container" style={{ margin: '1.5rem auto 3rem auto', maxWidth: '880px' }}>
      <div style={{ marginBottom: '1.75rem' }}>
        <h1 style={{ fontSize: 'clamp(1.5rem, 2.5vw, 1.875rem)', fontWeight: 700, color: 'var(--color-neutral-900, #18181B)', margin: 0 }}>
          My LeetCode Profile
        </h1>
        <p style={{ margin: '0.25rem 0 0 0', color: 'var(--color-neutral-600, #52525B)', fontSize: '0.875rem' }}>
          Connect your LeetCode account to enable coordinator verification, target tracking, and practice task assignments.
        </p>
      </div>

      {error && (
        <div role="alert" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem 1rem', backgroundColor: 'var(--color-danger-50, #FEF2F2)', color: 'var(--color-danger-700, #B91C1C)', borderRadius: '6px', marginBottom: '1.25rem', fontSize: '0.875rem' }}>
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div role="status" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem 1rem', backgroundColor: 'var(--color-success-50, #ECFDF5)', color: 'var(--color-success-700, #047857)', borderRadius: '6px', marginBottom: '1.25rem', fontSize: '0.875rem' }}>
          <CheckCircle2 size={18} />
          <span>{success}</span>
        </div>
      )}

      {loading ? (
        <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--color-neutral-500, #71717A)' }}>
          Loading profile status...
        </div>
      ) : (
        <>
          {/* Status Alert Banner */}
          <div style={{ marginBottom: '1.5rem' }}>{renderStatus()}</div>

          {/* Submission / Edit Card */}
          <div
            style={{
              backgroundColor: 'var(--surface-card, #FFFFFF)',
              border: '1px solid var(--surface-divider, #E5E7EB)',
              borderRadius: 'var(--radius-lg, 8px)',
              padding: '1.5rem',
              boxShadow: 'var(--shadow-sm, 0 1px 2px rgba(0,0,0,0.05))',
              marginBottom: '2rem',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Code2 size={20} color="var(--color-primary-600, #1D4ED8)" />
                <h3 style={{ margin: 0, fontSize: '1.0625rem', fontWeight: 600, color: 'var(--color-neutral-900, #18181B)' }}>
                  LeetCode Account Link
                </h3>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                {profile?.leetcodeUrl && !isEditing && (
                  <>
                    <button
                      type="button"
                      onClick={handleSync}
                      disabled={syncing || saving}
                      aria-label="Refresh progress from LeetCode"
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.375rem',
                        minHeight: '2.75rem',
                        padding: '0.375rem 0.75rem',
                        backgroundColor: 'var(--color-primary-600, #1D4ED8)',
                        border: '1px solid var(--color-primary-600, #1D4ED8)',
                        borderRadius: '6px',
                        fontSize: '0.8125rem',
                        fontWeight: 600,
                        color: '#FFFFFF',
                        cursor: syncing ? 'wait' : 'pointer',
                      }}
                    >
                      <RefreshCw size={14} aria-hidden="true" />
                      <span>{syncing ? 'Refreshing...' : 'Refresh progress'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsEditing(true)}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.375rem',
                        minHeight: '2.75rem',
                        padding: '0.375rem 0.75rem',
                        backgroundColor: '#FFFFFF',
                        border: '1px solid var(--surface-divider, #E5E7EB)',
                        borderRadius: '6px',
                        fontSize: '0.8125rem',
                        fontWeight: 600,
                        color: 'var(--color-neutral-700, #3F3F46)',
                        cursor: 'pointer',
                      }}
                    >
                      <Edit2 size={13} aria-hidden="true" />
                      <span>Edit URL</span>
                    </button>
                  </>
                )}
              </div>
            </div>

            {!profile?.leetcodeUrl || isEditing ? (
              <form onSubmit={handleSubmit}>
                <div style={{ marginBottom: '1rem' }}>
                  <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, color: 'var(--color-neutral-800, #27272A)', marginBottom: '0.375rem' }}>
                    Enter your LeetCode Profile URL *
                  </label>
                  <input
                    type="url"
                    placeholder="https://leetcode.com/u/your_username/"
                    value={leetcodeUrl}
                    onChange={(e) => setLeetcodeUrl(e.target.value)}
                    required
                    style={{
                      width: '100%',
                      padding: '0.625rem 0.75rem',
                      border: '1px solid var(--surface-divider, #E5E7EB)',
                      borderRadius: '6px',
                      fontSize: '0.875rem',
                      outline: 'none',
                    }}
                  />
                  <div style={{ fontSize: '0.75rem', color: 'var(--color-neutral-500, #71717A)', marginTop: '0.375rem' }}>
                    Format must be HTTPS and belong to leetcode.com (e.g. <code>https://leetcode.com/u/alex/</code>)
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '0.75rem' }}>
                  <button
                    type="submit"
                    disabled={saving || syncing}
                    style={{
                      padding: '0.625rem 1.25rem',
                      backgroundColor: 'var(--color-primary-600, #1D4ED8)',
                      color: '#FFFFFF',
                      border: 'none',
                      borderRadius: '6px',
                      fontWeight: 600,
                      fontSize: '0.875rem',
                      cursor: saving ? 'not-allowed' : 'pointer',
                    }}
                  >
                    {saving ? 'Submitting...' : profile?.leetcodeUrl ? 'Update Profile URL' : 'Submit LeetCode Profile'}
                  </button>

                  {isEditing && (
                    <button
                      type="button"
                      onClick={() => {
                        setIsEditing(false);
                        setLeetcodeUrl(profile?.leetcodeUrl || '');
                      }}
                      style={{
                        padding: '0.625rem 1rem',
                        backgroundColor: '#FFFFFF',
                        color: 'var(--color-neutral-700, #3F3F46)',
                        border: '1px solid var(--surface-divider, #E5E7EB)',
                        borderRadius: '6px',
                        fontWeight: 600,
                        fontSize: '0.875rem',
                        cursor: 'pointer',
                      }}
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </form>
            ) : (
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                  <a
                    href={profile.leetcodeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      fontSize: '1.0625rem',
                      fontWeight: 600,
                      color: 'var(--color-primary-600, #1D4ED8)',
                      textDecoration: 'none',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.375rem',
                    }}
                  >
                    <span>{profile.leetcodeUrl}</span>
                    <ExternalLink size={15} />
                  </a>
                </div>
                <div style={{ fontSize: '0.8125rem', color: 'var(--color-neutral-500, #71717A)', marginTop: '0.375rem' }}>
                  Username detected: <strong>{profile.leetcodeUsername}</strong> • Last updated: {new Date(profile.updatedAt || '').toLocaleDateString()}
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--color-neutral-500, #71717A)', marginTop: '0.375rem' }}>
                  Only public profile statistics are synced. CareerPilot never asks for your LeetCode password.
                </div>
              </div>
            )}
          </div>

          {/* Latest Progress Snapshot */}
          {latestSnapshot && (
            <div
              style={{
                backgroundColor: 'var(--surface-card, #FFFFFF)',
                border: '1px solid var(--surface-divider, #E5E7EB)',
                borderRadius: 'var(--radius-lg, 8px)',
                padding: '1.5rem',
                boxShadow: 'var(--shadow-sm, 0 1px 2px rgba(0,0,0,0.05))',
                marginBottom: '2rem',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <TrendingUp size={20} color="var(--color-success-600, #059669)" />
                  <h3 style={{ margin: 0, fontSize: '1.0625rem', fontWeight: 600, color: 'var(--color-neutral-900, #18181B)' }}>
                    Latest LeetCode Progress
                  </h3>
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--color-neutral-500, #71717A)' }}>
                  Updated {new Date(latestSnapshot.snapshotDate).toLocaleString()} · {latestSnapshot.source === 'AUTOMATED' ? 'Synced from LeetCode' : `Recorded by ${latestSnapshot.recordedByName || 'Staff'}`}
                </div>
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
                  gap: '1rem',
                  marginBottom: '1rem',
                }}
              >
                <div style={metricBox}>
                  <div style={metricLabel}>Total Solved</div>
                  <div style={metricValue}>{latestSnapshot.totalSolved}</div>
                  {latestSnapshot.diffTotal && latestSnapshot.diffTotal > 0 ? (
                    <div style={{ fontSize: '0.75rem', color: 'var(--color-success-600, #059669)', marginTop: '0.25rem', fontWeight: 600 }}>
                      +{latestSnapshot.diffTotal} since last snapshot
                    </div>
                  ) : null}
                </div>

                <div style={metricBox}>
                  <div style={{ ...metricLabel, color: 'var(--color-success-700, #047857)' }}>Easy Solved</div>
                  <div style={{ ...metricValue, color: 'var(--color-success-700, #047857)' }}>{latestSnapshot.easySolved}</div>
                </div>

                <div style={metricBox}>
                  <div style={{ ...metricLabel, color: 'var(--color-warning-700, #B45309)' }}>Medium Solved</div>
                  <div style={{ ...metricValue, color: 'var(--color-warning-700, #B45309)' }}>{latestSnapshot.mediumSolved}</div>
                </div>

                <div style={metricBox}>
                  <div style={{ ...metricLabel, color: 'var(--color-danger-700, #B91C1C)' }}>Hard Solved</div>
                  <div style={{ ...metricValue, color: 'var(--color-danger-700, #B91C1C)' }}>{latestSnapshot.hardSolved}</div>
                </div>

                <div style={metricBox}>
                  <div style={metricLabel}>Contest Rating</div>
                  <div style={metricValue}>{latestSnapshot.contestRating ? latestSnapshot.contestRating.toFixed(1) : 'Unranked'}</div>
                </div>
              </div>

              {latestSnapshot.notes && (
<<<<<<< HEAD
                <div style={{ fontSize: '0.8125rem', color: 'var(--color-neutral-600, #52525B)', backgroundColor: 'var(--color-neutral-50, #FAFAFA)', padding: '0.75rem', borderRadius: '6px' }}>
=======
                <div style={{ fontSize: '0.8125rem', color: 'var(--color-neutral-600, #52525B)', backgroundColor: 'var(--surface-sidebar, #F8FAFC)', padding: '0.75rem', borderRadius: '6px' }}>
>>>>>>> divya/main
                  <strong>Mentor Evaluation Note:</strong> {latestSnapshot.notes}
                </div>
              )}

              {profile?.leetcodeUrl && snapshots.length === 0 && (
                <div
                  role="status"
                  style={{
                    padding: '1.25rem',
                    marginBottom: '1.5rem',
                    border: '1px solid var(--surface-divider, #E5E7EB)',
                    borderRadius: 'var(--radius-lg, 8px)',
                    color: 'var(--color-neutral-600, #52525B)',
                    backgroundColor: 'var(--surface-card, #FFFFFF)',
                  }}
                >
                  No progress has been synced yet. Choose <strong>Refresh progress</strong> to fetch public statistics from your LeetCode account.
                </div>
              )}

              {snapshots.length > 0 && (
                <section
                  aria-labelledby="leetcode-snapshot-history"
                  style={{
                    backgroundColor: 'var(--surface-card, #FFFFFF)',
                    border: '1px solid var(--surface-divider, #E5E7EB)',
                    borderRadius: 'var(--radius-lg, 8px)',
                    padding: '1.25rem',
                  }}
                >
                  <h3 id="leetcode-snapshot-history" style={{ margin: '0 0 0.75rem', fontSize: '1rem', color: 'var(--color-neutral-900, #18181B)' }}>
                    Recent progress history
                  </h3>
                  <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
                    {snapshots.slice(0, 5).map((snapshot) => (
                      <li
                        key={snapshot.id}
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          flexWrap: 'wrap',
                          gap: '0.5rem',
                          padding: '0.75rem 0',
                          borderTop: '1px solid var(--surface-divider, #E5E7EB)',
                          fontSize: '0.8125rem',
                        }}
                      >
                        <time dateTime={snapshot.snapshotDate} style={{ color: 'var(--color-neutral-600, #52525B)' }}>
                          {new Date(snapshot.snapshotDate).toLocaleString()}
                        </time>
                        <span style={{ fontWeight: 600, color: 'var(--color-neutral-900, #18181B)' }}>
                          {snapshot.totalSolved} solved · {snapshot.easySolved}/{snapshot.mediumSolved}/{snapshot.hardSolved} E/M/H
                        </span>
                        <span style={{ color: 'var(--color-neutral-500, #71717A)' }}>
                          {snapshot.source === 'AUTOMATED' ? 'LeetCode sync' : 'Staff snapshot'}
                        </span>
                        {snapshot.diffTotal !== undefined && snapshot.diffTotal > 0 && (
                          <span style={{ color: 'var(--color-success-700, #047857)', fontWeight: 600 }}>
                            +{snapshot.diffTotal} since previous
                          </span>
                        )}
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
};

const getApiErrorMessage = (error: unknown, fallback: string): string => {
  if (axios.isAxiosError<{ detail?: string; message?: string }>(error)) {
    return error.response?.data?.detail || error.response?.data?.message || fallback;
  }
  return fallback;
};

const statusBanner = (bg: string, color: string, border: string): React.CSSProperties => ({
  display: 'flex',
  alignItems: 'flex-start',
  gap: '0.75rem',
  padding: '1rem',
  backgroundColor: bg,
  color: color,
  border: `1px solid ${border}`,
  borderRadius: '8px',
});

const metricBox: React.CSSProperties = {
<<<<<<< HEAD
  backgroundColor: 'var(--color-neutral-50, #FAFAFA)',
=======
  backgroundColor: 'var(--surface-sidebar, #F8FAFC)',
>>>>>>> divya/main
  border: '1px solid var(--surface-divider, #E5E7EB)',
  borderRadius: '6px',
  padding: '0.875rem',
};

const metricLabel: React.CSSProperties = {
  fontSize: '0.6875rem',
  fontWeight: 600,
  textTransform: 'uppercase',
  color: 'var(--color-neutral-500, #71717A)',
  marginBottom: '0.25rem',
};

const metricValue: React.CSSProperties = {
  fontSize: '1.25rem',
  fontWeight: 700,
  color: 'var(--color-neutral-900, #18181B)',
};
