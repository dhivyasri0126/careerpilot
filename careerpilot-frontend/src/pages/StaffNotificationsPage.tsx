import React, { useEffect, useState, useCallback } from 'react';
import { apiClient } from '../api/client';
import { StaffLayout } from '../components/StaffLayout';
import { useAuth } from '../context/AuthContext';
import type { EmailTemplate, MailConfigStatus, NotificationLog } from '../types/advanced';
import { Mail, Play, Save, RefreshCw, Send, AlertTriangle, CheckCircle2 } from 'lucide-react';

export const StaffNotificationsPage: React.FC = () => {
  const { user } = useAuth();
  const isSuperAdmin = user?.role === 'SUPER_ADMIN';

  const [history, setHistory] = useState<NotificationLog[]>([]);
  const [templates, setTemplates] = useState<EmailTemplate[]>([]);
  const [mailStatus, setMailStatus] = useState<MailConfigStatus | null>(null);
  const [editing, setEditing] = useState<EmailTemplate | null>(null);
  const [loading, setLoading] = useState(true);
  const [retryingId, setRetryingId] = useState<number | null>(null);
  const [testEmail, setTestEmail] = useState(user?.email || '');
  const [sendingTest, setSendingTest] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<'history' | 'templates'>('history');

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const [hRes, tRes, sRes] = await Promise.all([
        apiClient.get<{ content: NotificationLog[] }>('/staff/notifications/history?size=50'),
        apiClient.get<EmailTemplate[]>('/staff/notifications/templates'),
        apiClient.get<MailConfigStatus>('/staff/notifications/status'),
      ]);
      setHistory(hRes.data.content);
      setTemplates(tRes.data);
      setMailStatus(sRes.data);
      setError(null);
    } catch {
      setError('Failed to load notification data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const runReminders = async () => {
    try {
      setError(null);
      const res = await apiClient.post<{ remindersSent: number; retriedCount?: number }>('/staff/notifications/reminders/run');
      setStatusMsg(
        `Reminder scan complete: queued ${res.data.remindersSent} reminder(s), retried ${res.data.retriedCount ?? 0} pending email(s).`
      );
      await load();
    } catch {
      setError('Failed to run deadline reminders.');
    }
  };

  const retryEntry = async (id: number) => {
    try {
      setRetryingId(id);
      setError(null);
      const res = await apiClient.post<NotificationLog>(`/staff/notifications/${id}/retry`);
      setStatusMsg(`Retry finished with status: ${res.data.status}.`);
      await load();
    } catch {
      setError('Failed to retry email delivery.');
    } finally {
      setRetryingId(null);
    }
  };

  const handleSendTest = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSendingTest(true);
      setError(null);
      setStatusMsg(null);
      const res = await apiClient.post<NotificationLog>('/staff/notifications/test', {
        email: testEmail.trim() || undefined,
      });
      if (res.data.status === 'SENT') {
        setStatusMsg(`Test email accepted by SMTP relay for ${res.data.recipientEmail}. Check your inbox/spam folder.`);
      } else {
        setError(`Test email ended with status ${res.data.status}: ${res.data.errorMessage || res.data.deliveryNote || 'Check SMTP configuration.'}`);
      }
      await load();
    } catch {
      setError('Failed to send diagnostic test email.');
    } finally {
      setSendingTest(false);
    }
  };

  const saveTemplate = async (e: React.FormEvent) => {
    if (!editing) return;
    e.preventDefault();
    try {
      await apiClient.put(`/staff/notifications/templates/${editing.id}`, {
        name: editing.name,
        subjectTemplate: editing.subjectTemplate,
        bodyTemplate: editing.bodyTemplate,
        description: editing.description,
        enabled: editing.enabled,
      });
      setStatusMsg(`Template "${editing.code}" updated.`);
      setEditing(null);
      await load();
    } catch {
      setError('Failed to save template. Only Super Admins can modify email templates.');
    }
  };

  const badgeStyle = (status: NotificationLog['status']) => {
    if (status === 'SENT') return { bg: '#ECFDF5', color: '#047857' };
    if (status === 'FAILED') return { bg: '#FEF2F2', color: '#B91C1C' };
    if (status === 'PENDING_RETRY') return { bg: '#FFFBEB', color: '#B45309' };
    if (status === 'SKIPPED') return { bg: '#F1F5F9', color: '#475569' };
    return { bg: '#EEF2FF', color: '#4338CA' };
  };

  return (
    <StaffLayout>
      <div style={{ maxWidth: '1240px', margin: '0 auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1rem' }}>
          <div>
            <h1 style={{ fontSize: 'clamp(1.375rem, 2vw, 1.75rem)', fontWeight: 700, margin: 0, color: '#18181B' }}>
              Automated Email Notifications
            </h1>
            <p style={{ margin: '0.25rem 0 0', fontSize: '0.875rem', color: '#52525B' }}>
              Track queued, pending-retry, SMTP-accepted, skipped, and failed emails. Verify SMTP configuration and manage templates.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <button onClick={() => void load()} style={{ ...tabBtn(false), display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
              <RefreshCw size={14} /> Refresh
            </button>
            <button
              onClick={() => void runReminders()}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', background: '#5B4FE9', color: '#FFFFFF', border: 'none', borderRadius: '8px', padding: '0.5rem 1rem', fontWeight: 600, fontSize: '0.8125rem', cursor: 'pointer' }}
            >
              <Play size={14} /> Run Reminders & Retries
            </button>
          </div>
        </div>

        {/* SMTP Health & Diagnostic Test Card */}
        {mailStatus && (
          <div
            style={{
              background: mailStatus.enabled && mailStatus.issues.length === 0 ? '#ECFDF5' : '#FFFBEB',
              border: `1px solid ${mailStatus.enabled && mailStatus.issues.length === 0 ? '#A7F3D0' : '#FDE68A'}`,
              borderRadius: '12px',
              padding: '0.9rem 1.1rem',
              marginBottom: '1rem',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '0.9rem',
            }}
          >
            <div style={{ fontSize: '0.8125rem', color: '#1E293B', maxWidth: '640px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontWeight: 700, marginBottom: '0.2rem' }}>
                {mailStatus.enabled && mailStatus.issues.length === 0 ? (
                  <><CheckCircle2 size={16} color="#047857" /> SMTP Configured ({mailStatus.smtpHost}:{mailStatus.smtpPort})</>
                ) : (
                  <><AlertTriangle size={16} color="#B45309" /> Outbound Email Attention Needed</>
                )}
              </div>
              <div style={{ color: '#475569' }}>
                From: <strong>{mailStatus.fromName} &lt;{mailStatus.fromAddress}&gt;</strong> · Timezone: <strong>{mailStatus.timezone}</strong>
              </div>
              {mailStatus.issues.length > 0 && (
                <ul style={{ margin: '0.35rem 0 0', paddingLeft: '1.1rem', color: '#92400E', fontSize: '0.78rem' }}>
                  {mailStatus.issues.map((issue) => (
                    <li key={issue}>{issue}</li>
                  ))}
                </ul>
              )}
            </div>

            <form onSubmit={handleSendTest} style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
              <input
                type="email"
                value={testEmail}
                onChange={(e) => setTestEmail(e.target.value)}
                placeholder="test-recipient@example.com"
                style={{ ...inp, width: '220px' }}
              />
              <button
                type="submit"
                disabled={sendingTest}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', padding: '0.48rem 0.9rem', borderRadius: '8px', border: 'none', background: '#1E1B4B', color: '#FFFFFF', fontWeight: 600, fontSize: '0.8rem', cursor: sendingTest ? 'not-allowed' : 'pointer' }}
              >
                <Send size={13} /> {sendingTest ? 'Sending...' : 'Send Test'}
              </button>
            </form>
          </div>
        )}

        {statusMsg && <div role="status" style={{ background: '#ECFDF5', color: '#047857', border: '1px solid #A7F3D0', padding: '0.7rem 1rem', borderRadius: '8px', marginBottom: '1rem', fontSize: '0.85rem' }}>{statusMsg}</div>}
        {error && <div role="alert" style={{ background: '#FEF2F2', color: '#B91C1C', border: '1px solid #FECACA', padding: '0.7rem 1rem', borderRadius: '8px', marginBottom: '1rem', fontSize: '0.85rem' }}>{error}</div>}

        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
          <button onClick={() => setTab('history')} style={tabBtn(tab === 'history')}>Notification History ({history.length})</button>
          <button onClick={() => setTab('templates')} style={tabBtn(tab === 'templates')}>Email Templates ({templates.length})</button>
        </div>

        {tab === 'history' ? (
          <div style={{ background: '#FFFFFF', border: '1px solid #E6E8F0', borderRadius: '14px', overflow: 'hidden' }}>
            {loading ? (
              <div style={{ padding: '2rem', textAlign: 'center', color: '#64748B', fontSize: '0.875rem' }}>
                Loading notification history...
              </div>
            ) : history.length === 0 ? (
              <div style={{ padding: '2rem', textAlign: 'center', color: '#64748B', fontSize: '0.875rem' }}>
                <Mail size={24} style={{ marginBottom: '0.5rem' }} />
                <div>No emails logged yet. Notifications appear automatically when tasks, materials, or assessments are assigned.</div>
              </div>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8rem' }}>
                  <thead>
                    <tr style={{ background: '#F8FAFC', textAlign: 'left', color: '#475569' }}>
                      <th style={th}>Date</th>
                      <th style={th}>Recipient</th>
                      <th style={th}>Template</th>
                      <th style={th}>Subject & Delivery Details</th>
                      <th style={th}>Status</th>
                      <th style={th}>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {history.map((n) => {
                      const st = badgeStyle(n.status);
                      const canRetry = n.status === 'FAILED' || n.status === 'PENDING_RETRY' || n.status === 'SKIPPED';
                      return (
                        <tr key={n.id} style={{ borderTop: '1px solid #E2E8F0' }}>
                          <td style={td}>
                            {new Date(n.createdAt).toLocaleString()}
                            {n.sentAt && (
                              <div style={{ fontSize: '0.68rem', color: '#047857' }}>
                                SMTP: {new Date(n.sentAt).toLocaleTimeString()}
                              </div>
                            )}
                          </td>
                          <td style={td}>
                            <strong>{n.recipientName || 'User'}</strong>
                            <div style={{ fontSize: '0.72rem', color: '#64748B' }}>{n.recipientEmail}</div>
                          </td>
                          <td style={td}>
                            <code>{n.templateCode}</code>
                            <div style={{ fontSize: '0.68rem', color: '#64748B' }}>
                              Attempts: {n.attemptCount ?? 0}/{n.maxAttempts ?? 3}
                            </div>
                          </td>
                          <td style={{ ...td, maxWidth: '340px' }}>
                            <div style={{ fontWeight: 600, color: '#0F172A' }}>{n.subject}</div>
                            {n.deliveryNote && (
                              <div style={{ fontSize: '0.72rem', color: '#475569', marginTop: '0.15rem' }}>{n.deliveryNote}</div>
                            )}
                            {n.errorMessage && (
                              <div style={{ fontSize: '0.72rem', color: '#B91C1C', marginTop: '0.15rem' }}>{n.errorMessage}</div>
                            )}
                          </td>
                          <td style={td}>
                            <span style={{ padding: '0.2rem 0.55rem', borderRadius: '999px', fontSize: '0.7rem', fontWeight: 700, background: st.bg, color: st.color }}>
                              {n.status === 'SENT' ? 'SMTP ACCEPTED' : n.status.replace('_', ' ')}
                            </span>
                            {n.nextRetryAt && (
                              <div style={{ fontSize: '0.68rem', color: '#B45309', marginTop: '0.2rem' }}>
                                Retry: {new Date(n.nextRetryAt).toLocaleTimeString()}
                              </div>
                            )}
                          </td>
                          <td style={td}>
                            {canRetry ? (
                              <button
                                onClick={() => void retryEntry(n.id)}
                                disabled={retryingId === n.id}
                                style={{ padding: '0.28rem 0.65rem', borderRadius: '6px', border: '1px solid #CBD5E1', background: '#FFFFFF', color: '#1E293B', fontSize: '0.72rem', fontWeight: 600, cursor: 'pointer' }}
                              >
                                {retryingId === n.id ? '...' : 'Retry'}
                              </button>
                            ) : (
                              <span style={{ fontSize: '0.72rem', color: '#94A3B8' }}>—</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        ) : (
          <div style={{ display: 'grid', gap: '1rem' }}>
            {templates.map((t) => (
              <div key={t.id} style={{ background: '#FFFFFF', border: '1px solid #E6E8F0', borderRadius: '12px', padding: '1rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                  <div>
                    <strong style={{ fontSize: '0.95rem' }}>{t.name}</strong>{' '}
                    <code style={{ fontSize: '0.72rem', background: '#EEF2FF', color: '#4338CA', padding: '0.1rem 0.4rem', borderRadius: '4px' }}>{t.code}</code>
                  </div>
                  {isSuperAdmin && (
                    <button onClick={() => setEditing(t)} style={{ padding: '0.3rem 0.7rem', borderRadius: '6px', border: '1px solid #5B4FE9', background: '#EEF2FF', color: '#4338CA', fontSize: '0.75rem', fontWeight: 600, cursor: 'pointer' }}>
                      Edit Template
                    </button>
                  )}
                </div>
                <div style={{ fontSize: '0.8rem', color: '#475569' }}><strong>Subject:</strong> {t.subjectTemplate}</div>
                <pre style={{ fontSize: '0.75rem', background: '#F8FAFC', padding: '0.6rem', borderRadius: '6px', whiteSpace: 'pre-wrap', margin: '0.4rem 0 0' }}>{t.bodyTemplate}</pre>
              </div>
            ))}
          </div>
        )}

        {editing && (
          <div style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.55)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem', zIndex: 60 }}>
            <form onSubmit={saveTemplate} style={{ background: '#FFFFFF', borderRadius: '14px', maxWidth: '640px', width: '100%', padding: '1.5rem', display: 'grid', gap: '0.75rem' }}>
              <h2 style={{ margin: 0, fontSize: '1.1rem' }}>Edit Template: {editing.code}</h2>
              <input required value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} style={inp} />
              <input required value={editing.subjectTemplate} onChange={(e) => setEditing({ ...editing, subjectTemplate: e.target.value })} style={inp} />
              <textarea required rows={8} value={editing.bodyTemplate} onChange={(e) => setEditing({ ...editing, bodyTemplate: e.target.value })} style={inp} />
              <label style={{ display: 'inline-flex', gap: '0.4rem', alignItems: 'center', fontSize: '0.85rem' }}>
                <input type="checkbox" checked={editing.enabled} onChange={(e) => setEditing({ ...editing, enabled: e.target.checked })} /> Enabled
              </label>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                <button type="button" onClick={() => setEditing(null)} style={{ padding: '0.45rem 0.9rem', borderRadius: '8px', border: '1px solid #CBD5E1', background: '#FFFFFF', cursor: 'pointer' }}>Cancel</button>
                <button type="submit" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', padding: '0.45rem 1rem', borderRadius: '8px', border: 'none', background: '#5B4FE9', color: '#FFFFFF', fontWeight: 600, cursor: 'pointer' }}><Save size={14} /> Save</button>
              </div>
            </form>
          </div>
        )}
      </div>
    </StaffLayout>
  );
};

const th: React.CSSProperties = { padding: '0.65rem 0.75rem', fontWeight: 600 };
const td: React.CSSProperties = { padding: '0.65rem 0.75rem', color: '#334155', verticalAlign: 'top' };
const inp: React.CSSProperties = { width: '100%', padding: '0.5rem 0.7rem', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '0.8125rem' };
const tabBtn = (active: boolean): React.CSSProperties => ({
  padding: '0.45rem 0.95rem',
  borderRadius: '8px',
  border: active ? '1px solid #5B4FE9' : '1px solid #CBD5E1',
  background: active ? '#5B4FE9' : '#FFFFFF',
  color: active ? '#FFFFFF' : '#334155',
  fontWeight: 600,
  fontSize: '0.8125rem',
  cursor: 'pointer',
});
