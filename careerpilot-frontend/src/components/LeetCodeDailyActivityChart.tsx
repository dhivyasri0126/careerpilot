import React, { useMemo, useState } from 'react';
import { Activity, CheckCircle2, XCircle } from 'lucide-react';
import type { LeetCodeSubmissionActivity } from '../types/staff';

interface ActivityProblem {
  titleSlug: string;
  title: string;
  difficulty: string;
  attempts: number;
  accepted: number;
}

interface ActivityDay {
  key: string;
  date: Date;
  submissions: number;
  accepted: number;
  unsuccessful: number;
  attemptedProblems: number;
  problems: ActivityProblem[];
}

interface LeetCodeDailyActivityChartProps {
  submissions: LeetCodeSubmissionActivity[];
  loading: boolean;
  error?: string | null;
}

const DAYS_TO_DISPLAY = 14;

export const LeetCodeDailyActivityChart: React.FC<LeetCodeDailyActivityChartProps> = ({
  submissions,
  loading,
  error,
}) => {
  const [todayDate] = useState(() => new Date());
  const days = useMemo(() => buildActivityDays(submissions, todayDate), [submissions, todayDate]);
  const todayKey = getLocalDateKey(todayDate);
  const [selectedDayKey, setSelectedDayKey] = useState(todayKey);
  const selectedDay = days.find((day) => day.key === selectedDayKey) ?? days[days.length - 1];
  const todayActivity = days[days.length - 1];
  const maxSubmissions = Math.max(1, ...days.map((day) => day.submissions));

  return (
    <section
      aria-labelledby="leetcode-daily-activity-title"
      style={{
        backgroundColor: 'var(--surface-card, #FFFFFF)',
        border: '1px solid var(--surface-divider, #E5E7EB)',
        borderRadius: 'var(--radius-lg, 8px)',
        padding: '1.25rem',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem', flexWrap: 'wrap' }}>
        <div>
          <h3 id="leetcode-daily-activity-title" style={{ margin: 0, fontSize: '1rem', fontWeight: 700, color: 'var(--color-neutral-900, #18181B)' }}>
            Daily LeetCode activity
          </h3>
          <p style={{ margin: '0.25rem 0 0', color: 'var(--color-neutral-600, #52525B)', fontSize: '0.8125rem' }}>
            Recent tracked submissions · last {DAYS_TO_DISPLAY} days
          </p>
        </div>
        <div aria-live="polite" style={{ color: 'var(--color-neutral-600, #52525B)', fontSize: '0.8125rem' }}>
          {loading ? 'Updating activity…' : `${todayActivity.attemptedProblems} problems attempted today`}
        </div>
      </div>

      <div
        role="group"
        aria-label="Daily submissions. Focus or hover a day to inspect its problems."
        style={{
          display: 'flex',
          alignItems: 'flex-end',
          gap: '0.5rem',
          minHeight: '176px',
          marginTop: '1.25rem',
          padding: '0.5rem 0.25rem 0',
          overflowX: 'auto',
        }}
      >
        {days.map((day) => {
          const height = day.submissions === 0
            ? 3
            : Math.max(8, Math.round((day.submissions / maxSubmissions) * 112));
          const summary = `${day.submissions} submissions, ${day.accepted} accepted, ${day.unsuccessful} unsuccessful, ${day.attemptedProblems} distinct problems`;
          const problemTitles = day.problems.length
            ? day.problems.map((problem) => `${problem.title} (${problem.difficulty})`).join(', ')
            : 'No tracked problems';
          const isSelected = selectedDay?.key === day.key;

          return (
            <button
              key={day.key}
              type="button"
              onMouseEnter={() => setSelectedDayKey(day.key)}
              onFocus={() => setSelectedDayKey(day.key)}
              onClick={() => setSelectedDayKey(day.key)}
              aria-label={`${day.date.toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })}: ${summary}`}
              title={`${summary}. ${problemTitles}`}
              style={{
                display: 'flex',
                flex: '1 0 34px',
                minWidth: '34px',
                minHeight: '44px',
                flexDirection: 'column',
                justifyContent: 'flex-end',
                alignItems: 'center',
                gap: '0.375rem',
                padding: '0.25rem 0.125rem',
                border: `1px solid ${isSelected ? 'var(--color-primary-300, #93C5FD)' : 'transparent'}`,
                borderRadius: 'var(--radius-md, 6px)',
                background: isSelected ? 'var(--color-primary-50, #EEF4FF)' : 'transparent',
                cursor: 'pointer',
              }}
            >
              <span style={{ fontSize: '0.6875rem', color: 'var(--color-neutral-600, #52525B)', fontVariantNumeric: 'tabular-nums' }}>
                {day.submissions}
              </span>
              <span
                aria-hidden="true"
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'flex-end',
                  width: '100%',
                  maxWidth: '28px',
                  height: `${height}px`,
                  overflow: 'hidden',
                  borderRadius: '5px 5px 2px 2px',
                  backgroundColor: 'var(--color-neutral-100, #F4F4F5)',
                }}
              >
                {day.unsuccessful > 0 && (
                  <span style={{ height: `${(day.unsuccessful / day.submissions) * 100}%`, minHeight: '2px', backgroundColor: 'var(--color-danger-500, #EF4444)' }} />
                )}
                {day.accepted > 0 && (
                  <span style={{ height: `${(day.accepted / day.submissions) * 100}%`, minHeight: '2px', backgroundColor: 'var(--color-success-500, #10B981)' }} />
                )}
              </span>
              <span style={{ fontSize: '0.625rem', lineHeight: 1.1, whiteSpace: 'nowrap', color: isSelected ? 'var(--color-primary-700, #1E40AF)' : 'var(--color-neutral-500, #71717A)' }}>
                {day.date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
              </span>
            </button>
          );
        })}
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', marginTop: '0.75rem', color: 'var(--color-neutral-600, #52525B)', fontSize: '0.75rem' }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.375rem' }}>
          <CheckCircle2 size={14} color="var(--color-success-600, #059669)" /> Accepted submissions
        </span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.375rem' }}>
          <XCircle size={14} color="var(--color-danger-600, #DC2626)" /> Unsuccessful submissions
        </span>
      </div>

      <p style={{ margin: '0.75rem 0 0', color: 'var(--color-neutral-500, #71717A)', fontSize: '0.75rem', lineHeight: 1.5 }}>
        LeetCode exposes a limited recent-submission list. Activity shown here is collected during refreshes and is not a complete historical export; refresh periodically to extend tracking.
      </p>

      {error && (
        <div role="alert" style={{ marginTop: '0.75rem', color: 'var(--color-danger-700, #B91C1C)', fontSize: '0.8125rem' }}>
          {error}
        </div>
      )}

      <div
        aria-live="polite"
        aria-atomic="true"
        style={{
          marginTop: '1rem',
          padding: '0.875rem',
          backgroundColor: 'var(--surface-app-bg, #F8FAFC)',
          borderRadius: 'var(--radius-md, 6px)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.625rem' }}>
          <Activity size={16} color="var(--color-primary-600, #1D4ED8)" />
          <strong style={{ color: 'var(--color-neutral-900, #18181B)', fontSize: '0.8125rem' }}>
            {selectedDay.date.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}
          </strong>
          <span style={{ color: 'var(--color-neutral-600, #52525B)', fontSize: '0.75rem' }}>
            · {selectedDay.attemptedProblems} problems · {selectedDay.accepted} accepted · {selectedDay.unsuccessful} unsuccessful
          </span>
        </div>
        {selectedDay.problems.length === 0 ? (
          <p style={{ margin: 0, color: 'var(--color-neutral-600, #52525B)', fontSize: '0.8125rem' }}>
            No tracked submission activity for this day.
          </p>
        ) : (
          <ul style={{ margin: 0, paddingLeft: '1.125rem', display: 'grid', gap: '0.375rem', color: 'var(--color-neutral-700, #3F3F46)', fontSize: '0.8125rem' }}>
            {selectedDay.problems.map((problem) => (
              <li key={`${selectedDay.key}-${problem.titleSlug}`}>
                <span>{problem.title}</span>
                <span style={{ color: 'var(--color-neutral-500, #71717A)' }}>
                  {' '}· {problem.difficulty} · {problem.attempts} {problem.attempts === 1 ? 'attempt' : 'attempts'}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
};

function buildActivityDays(submissions: LeetCodeSubmissionActivity[], today: Date): ActivityDay[] {
  const dates = Array.from({ length: DAYS_TO_DISPLAY }, (_, index) => {
    const date = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    date.setDate(date.getDate() - (DAYS_TO_DISPLAY - index - 1));
    return date;
  });
  const uniqueSubmissions = new Map<string, LeetCodeSubmissionActivity>();
  submissions.forEach((submission) => uniqueSubmissions.set(submission.submissionId, submission));
  const grouped = new Map<string, ActivityDay>();

  dates.forEach((date) => {
    const key = getLocalDateKey(date);
    grouped.set(key, {
      key,
      date,
      submissions: 0,
      accepted: 0,
      unsuccessful: 0,
      attemptedProblems: 0,
      problems: [],
    });
  });

  for (const submission of uniqueSubmissions.values()) {
    const submittedAt = new Date(submission.submittedAt);
    const day = grouped.get(getLocalDateKey(submittedAt));
    if (!day) continue;

    day.submissions += 1;
    const accepted = submission.status.toLowerCase() === 'accepted';
    if (accepted) day.accepted += 1;
    else day.unsuccessful += 1;

    const existingProblem = day.problems.find((problem) => problem.titleSlug === submission.titleSlug);
    if (existingProblem) {
      existingProblem.attempts += 1;
      if (accepted) existingProblem.accepted += 1;
    } else {
      day.problems.push({
        titleSlug: submission.titleSlug,
        title: submission.title,
        difficulty: submission.difficulty,
        attempts: 1,
        accepted: accepted ? 1 : 0,
      });
    }
  }

  for (const day of grouped.values()) {
    day.attemptedProblems = day.problems.length;
  }

  return [...grouped.values()];
}

function getLocalDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}
