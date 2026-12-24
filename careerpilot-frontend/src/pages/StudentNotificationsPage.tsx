import React, { useEffect, useState, useCallback } from 'react';
import { apiClient } from '../api/client';
import type { NotificationLog } from '../types/advanced';
import { Bell, Mail, RefreshCw, AlertCircle, CheckCircle2, Clock } from 'lucide-react';

export const StudentNotificationsPage: React.FC = () => {
  const [notifications, setNotifications] = useState<NotificationLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadNotifications = useCallback(async () => {
    try {
      setLoading(true);
      const res = await apiClient.get<NotificationLog[]>('/students/notifications');
      setNotifications(res.data);
      setError(null);
    } catch {
      setError('Failed to load your notifications. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadNotifications();
  }, [loadNotifications]);

  const statusBadge = (status: NotificationLog['status']) => {
    if (status === 'SENT') {
      return { bg: '#ECFDF5', color: '#047857', icon: <CheckCircle2 size={12} /> };
    }
    if (status === 'FAILED') {
      return { bg: '#FEF2F2', color: '#B91C1C', icon: <AlertCircle size={12} /> };
    }
    return { bg: '#EEF2FF', color: '#4338CA', icon: <Clock size={12} /> };
  };

  return (
    <div style={{ maxWidth: '960px', margin: '0 auto' }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem',
          marginBottom: '1.5rem',
        }}
      >
        <div>
          <h1
            style={{
              fontSize: 'clamp(1.375rem, 2vw, 1.75rem)',
              fontWeight: 700,
              color: '#18181B',
              margin: 0,
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
            }}
          >
            <Bell size={22} color="#5B4FE9" />
            Notifications
          </h1>
          <p style={{ margin: '0.25rem 0 0', fontSize: '0.875rem', color: '#52525B' }}>
            History of automated updates for tasks, approaching deadlines, assessments, results, and study materials.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadNotifications()}
          disabled={loading}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.4rem',
            padding: '0.5rem 0.9rem',
            borderRadius: '8px',
            border: '1px solid #CBD5E1',
            background: '#FFFFFF',
            color: '#1E293B',
            fontSize: '0.8125rem',
            fontWeight: 600,
            cursor: loading ? 'not-allowed' : 'pointer',
          }}
        >
          <RefreshCw size={14} /> Refresh
        </button>
      </div>

      {error && (
        <div
          role="alert"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '0.75rem 1rem',
            background: '#FEF2F2',
            color: '#B91C1C',
            border: '1px solid #FECACA',
            borderRadius: '10px',
            marginBottom: '1rem',
            fontSize: '0.875rem',
          }}
        >
          <AlertCircle size={16} />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div style={{ padding: '3rem', textAlign: 'center', color: '#64748B', fontSize: '0.875rem' }}>
          Loading notifications...
        </div>
      ) : notifications.length === 0 ? (
        <div
          style={{
            background: '#FFFFFF',
            border: '1px solid #E6E8F0',
            borderRadius: '14px',
            padding: '3rem 1.5rem',
            textAlign: 'center',
            color: '#64748B',
          }}
        >
          <Mail size={36} color="#94A3B8" style={{ margin: '0 auto 0.75rem' }} />
          <h2 style={{ margin: '0 0 0.35rem', fontSize: '1.05rem', color: '#1E293B' }}>No notifications yet</h2>
          <p style={{ margin: 0, fontSize: '0.875rem' }}>
            You will see task assignments, deadline reminders, scheduled assessments, feedback, and study material alerts here.
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {notifications.map((n) => {
            const badge = statusBadge(n.status);
            return (
              <article
                key={n.id}
                style={{
                  background: '#FFFFFF',
                  border: '1px solid #E6E8F0',
                  borderRadius: '12px',
                  padding: '1rem 1.15rem',
                  boxShadow: '0 1px 4px rgba(15, 23, 42, 0.04)',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    flexWrap: 'wrap',
                    gap: '0.5rem',
                    marginBottom: '0.4rem',
                  }}
                >
                  <div>
                    <h3 style={{ margin: 0, fontSize: '0.95rem', fontWeight: 700, color: '#0F172A' }}>
                      {n.subject}
                    </h3>
                    <div style={{ fontSize: '0.75rem', color: '#64748B', marginTop: '0.15rem' }}>
                      {new Date(n.createdAt).toLocaleString()} ·{' '}
                      <code
                        style={{
                          fontSize: '0.7rem',
                          background: '#F1F5F9',
                          padding: '0.1rem 0.35rem',
                          borderRadius: '4px',
                        }}
                      >
                        {n.templateCode}
                      </code>
                    </div>
                  </div>
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.25rem',
                      padding: '0.2rem 0.55rem',
                      borderRadius: '999px',
                      fontSize: '0.7rem',
                      fontWeight: 700,
                      background: badge.bg,
                      color: badge.color,
                    }}
                  >
                    {badge.icon}
                    {n.status}
                  </span>
                </div>
                <p
                  style={{
                    margin: '0.5rem 0 0',
                    fontSize: '0.84rem',
                    color: '#334155',
                    whiteSpace: 'pre-wrap',
                    lineHeight: 1.5,
                  }}
                >
                  {n.body}
                </p>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
