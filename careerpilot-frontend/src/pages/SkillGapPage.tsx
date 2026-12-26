import { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { AlertCircle, ArrowRight, FileText, ListChecks, RefreshCw } from 'lucide-react';
import { apiClient } from '../api/client';
import { ComprehensiveSkillGapPanel } from '../components/ComprehensiveSkillGapPanel';
import './SkillGapPage.css';

type Classification = 'INFERRED' | 'REQUIRES_VERIFICATION';

interface StudentProfile {
  targetCompanyId?: number | null;
  targetCompanyName?: string | null;
  targetCompanyRoleId?: number | null;
  targetCompanyRoleName?: string | null;
}

interface SkillGapItem {
  id: number;
  skillName: string;
  requirementType: string;
  importance: number;
  sourceType: string;
  source?: string | null;
  sourceReference: string;
  reviewStatus: string;
  reviewedByName?: string | null;
  reviewedAt?: string | null;
  classification: Classification;
  explanation: string;
}

interface SkillGapAnalysis {
  id: number;
  companyName: string;
  roleName: string;
  resumeId: number;
  resumeFilename: string;
  analysisMethod: string;
  createdAt: string;
  items: SkillGapItem[];
}

function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as { message?: string; detail?: string } | undefined;
    return data?.message || data?.detail || 'We could not load the skill comparison. Try again.';
  }
  return 'We could not load the skill comparison. Try again.';
}

function classificationLabel(classification: Classification): string {
  return classification === 'INFERRED' ? 'Mentioned in resume' : 'Needs verification';
}

export function SkillGapPage() {
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [analysis, setAnalysis] = useState<SkillGapAnalysis | null>(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [pageError, setPageError] = useState('');
  const [actionMessage, setActionMessage] = useState('');

  const loadPage = useCallback(async () => {
    setLoading(true);
    setPageError('');
    try {
      const [profileResponse, analysisResponse] = await Promise.all([
        apiClient.get<StudentProfile>('/students/me'),
        apiClient.get<SkillGapAnalysis>('/students/me/skill-gap-analyses/latest').catch((error: unknown) => {
          if (axios.isAxiosError(error) && error.response?.status === 404) {
            return null;
          }
          throw error;
        }),
      ]);
      setProfile(profileResponse.data);
      setAnalysis(analysisResponse?.data ?? null);
    } catch (error) {
      console.error('Failed to load skill gap page', error);
      setPageError(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadPage();
  }, [loadPage]);

  const generateAnalysis = async () => {
    setGenerating(true);
    setPageError('');
    setActionMessage('');
    try {
      const response = await apiClient.post<SkillGapAnalysis>('/students/me/skill-gap-analyses');
      setAnalysis(response.data);
      setActionMessage('Your comparison has been saved.');
    } catch (error) {
      console.error('Failed to generate skill gap comparison', error);
      setPageError(getErrorMessage(error));
    } finally {
      setGenerating(false);
    }
  };

  const hasSelectedRole = Boolean(profile?.targetCompanyId && profile.targetCompanyRoleId);
  const hasInferred = analysis?.items.some((item) => item.classification === 'INFERRED') ?? false;
  const hasVerification = analysis?.items.some((item) => item.classification === 'REQUIRES_VERIFICATION') ?? false;

  if (loading) {
    return (
      <main className="cp-skill-gap-page" aria-busy="true" aria-label="Loading skill comparison">
        <div className="cp-skill-gap-skeleton cp-skill-gap-skeleton-heading" />
        <div className="cp-skill-gap-skeleton cp-skill-gap-skeleton-panel" />
        <div className="cp-skill-gap-skeleton cp-skill-gap-skeleton-panel" />
      </main>
    );
  }

  return (
    <main className="cp-skill-gap-page">
      <header className="cp-skill-gap-header">
        <div>
          <p className="cp-skill-gap-eyebrow">Preparation workspace</p>
          <h1>Skill gap comparison</h1>
          <p className="cp-skill-gap-intro">
            Compare reviewed role requirements with mentions in your latest readable resume.
          </p>
        </div>
        <div className="cp-skill-gap-header-icon" aria-hidden="true">
          <ListChecks size={24} />
        </div>
      </header>

      <ComprehensiveSkillGapPanel />

      {pageError && (
        <div className="cp-skill-gap-alert cp-skill-gap-alert-error" role="alert">
          <AlertCircle size={20} aria-hidden="true" />
          <div className="cp-skill-gap-alert-content">
            <p>{pageError}</p>
            <button type="button" className="cp-skill-gap-text-button" onClick={() => void loadPage()}>
              <RefreshCw size={15} aria-hidden="true" />
              Retry
            </button>
            <div className="cp-skill-gap-recovery-links">
              <Link to="/profile">Review your target role</Link>
              <Link to="/resume-analysis">Manage your resume</Link>
            </div>
          </div>
        </div>
      )}

      {actionMessage && (
        <div className="cp-skill-gap-alert cp-skill-gap-alert-success" role="status">
          {actionMessage}
        </div>
      )}

      {!profile && !pageError && (
        <section className="cp-skill-gap-panel">
          <h2>Profile information unavailable</h2>
          <p>Reload the page to try again, or open your profile to check your target role.</p>
          <Link className="cp-skill-gap-link" to="/profile">
            Open profile <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </section>
      )}

      {profile && !hasSelectedRole && (
        <section className="cp-skill-gap-panel cp-skill-gap-setup">
          <div className="cp-skill-gap-panel-icon" aria-hidden="true"><FileText size={22} /></div>
          <div>
            <h2>Select a target role first</h2>
            <p>Choose a company and one of its active roles in your profile. The comparison uses that role's approved requirements.</p>
            <Link className="cp-skill-gap-link" to="/profile">
              Set up target role <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </section>
      )}

      {profile && hasSelectedRole && !analysis && (
        <section className="cp-skill-gap-panel cp-skill-gap-empty">
          <div className="cp-skill-gap-panel-icon" aria-hidden="true"><ListChecks size={22} /></div>
          <h2>No comparison saved yet</h2>
          <p>
            Generate a comparison for <strong>{profile.targetCompanyName}</strong> · <strong>{profile.targetCompanyRoleName}</strong>.
            It uses the latest successfully extracted resume and reviewed role requirements.
          </p>
          <button
            type="button"
            className="cp-skill-gap-primary-button"
            onClick={() => void generateAnalysis()}
            disabled={generating}
          >
            {generating ? 'Comparing…' : 'Generate comparison'}
          </button>
          <p className="cp-skill-gap-footnote">
            No hiring or readiness score is calculated. Resume mentions are not independently verified.
          </p>
        </section>
      )}

      {analysis && (
        <>
          <section className="cp-skill-gap-summary">
            <div>
              <p className="cp-skill-gap-eyebrow">Saved comparison</p>
              <h2>{analysis.roleName}</h2>
              <p>{analysis.companyName} <span aria-hidden="true">·</span> Resume: {analysis.resumeFilename}</p>
            </div>
            <div className="cp-skill-gap-summary-meta">
              <span>Rule-based comparison</span>
              <time dateTime={analysis.createdAt}>{new Date(analysis.createdAt).toLocaleString()}</time>
            </div>
          </section>

          <div className="cp-skill-gap-notice" role="note">
            A resume mention is only an indication, not proof of skill. A missing mention needs verification and does not mean you lack the skill.
          </div>

          {analysis.items.length === 0 ? (
            <section className="cp-skill-gap-panel cp-skill-gap-empty">
              <h2>No reviewed requirements in this comparison</h2>
              <p>Ask a Super Admin to add and review role requirements, then generate a new comparison.</p>
            </section>
          ) : (
            <section className="cp-skill-gap-results" aria-label="Skill comparison results">
              {hasInferred && (
                <div className="cp-skill-gap-group">
                  <h2>Mentioned in your resume</h2>
                  {analysis.items.filter((item) => item.classification === 'INFERRED').map((item) => (
                    <SkillRequirementCard key={item.id} item={item} />
                  ))}
                </div>
              )}
              {hasVerification && (
                <div className="cp-skill-gap-group">
                  <h2>Needs verification</h2>
                  {analysis.items.filter((item) => item.classification === 'REQUIRES_VERIFICATION').map((item) => (
                    <SkillRequirementCard key={item.id} item={item} />
                  ))}
                </div>
              )}
            </section>
          )}

          <div className="cp-skill-gap-actions">
            {!hasSelectedRole && (
              <p>Your current target role is not set. This saved comparison remains tied to the role shown above.</p>
            )}
            <button
              type="button"
              className="cp-skill-gap-primary-button"
              onClick={() => void generateAnalysis()}
              disabled={generating || !hasSelectedRole}
              title={!hasSelectedRole ? 'Choose a target role in your profile to generate a new comparison.' : undefined}
            >
              {generating ? 'Comparing…' : 'Generate new comparison'}
            </button>
          </div>
        </>
      )}
    </main>
  );
}

function SkillRequirementCard({ item }: { item: SkillGapItem }) {
  return (
    <article className="cp-skill-gap-item">
      <div className="cp-skill-gap-item-header">
        <div>
          <h3>{item.skillName}</h3>
          <p>
            {item.requirementType.replaceAll('_', ' ').toLowerCase()} requirement
            <span aria-hidden="true"> · </span>
            Importance {item.importance}/5
          </p>
        </div>
        <span className={`cp-skill-gap-status ${item.classification === 'INFERRED' ? 'is-mentioned' : 'needs-verification'}`}>
          {classificationLabel(item.classification)}
        </span>
      </div>
      <p className="cp-skill-gap-explanation">{item.explanation}</p>
      <dl className="cp-skill-gap-provenance">
        <div>
          <dt>Source category</dt>
          <dd>{item.sourceType.replaceAll('_', ' ').toLowerCase()}</dd>
        </div>
        <div>
          <dt>Requirement source</dt>
          <dd>{item.source || 'Not specified'}</dd>
        </div>
        <div>
          <dt>Reference</dt>
          <dd>{item.sourceReference}</dd>
        </div>
        <div>
          <dt>Review status</dt>
          <dd>{item.reviewStatus.toLowerCase()}</dd>
        </div>
        <div>
          <dt>Reviewed by</dt>
          <dd>{item.reviewedByName || 'Reviewer not recorded'}</dd>
        </div>
        <div>
          <dt>Review date</dt>
          <dd>{item.reviewedAt ? new Date(item.reviewedAt).toLocaleDateString() : 'Not recorded'}</dd>
        </div>
      </dl>
    </article>
  );
}
