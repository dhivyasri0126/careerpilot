import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import axios from 'axios';
import { AlertCircle, Check, ClipboardList, Pencil, Plus, X } from 'lucide-react';
import { apiClient } from '../api/client';
import { StaffLayout } from '../components/StaffLayout';
import './CompanyRoleRequirementsAdminPage.css';

const sourceTypes = ['OFFICIAL', 'ADMIN_MAINTAINED', 'EXTERNAL', 'AI_INFERRED'] as const;
type SourceType = (typeof sourceTypes)[number];
type ReviewAction = 'APPROVE' | 'REJECT';

interface Requirement {
  id: number;
  skillName: string;
  requirementType: 'REQUIRED' | 'PREFERRED';
  importance: number;
  source?: string | null;
  sourceType: SourceType | 'UNSPECIFIED';
  sourceReference: string;
  reviewStatus: 'PENDING' | 'APPROVED' | 'REJECTED';
  reviewedByName?: string | null;
  reviewedAt?: string | null;
}

interface CompanyRole {
  id: number;
  name: string;
  description?: string | null;
  status: string;
  skillRequirements: Requirement[];
}

interface Company {
  id: number;
  name: string;
  status: string;
  roles: CompanyRole[];
}

interface RequirementForm {
  skillName: string;
  requirementType: 'REQUIRED' | 'PREFERRED';
  importance: string;
  sourceType: SourceType;
  source: string;
  sourceReference: string;
}

const emptyRequirement: RequirementForm = {
  skillName: '',
  requirementType: 'REQUIRED',
  importance: '3',
  sourceType: 'OFFICIAL',
  source: '',
  sourceReference: '',
};

function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as { message?: string; detail?: string } | undefined;
    return data?.message || data?.detail || 'The request could not be completed. Try again.';
  }
  return 'The request could not be completed. Try again.';
}

export function CompanyRoleRequirementsAdminPage() {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [selectedCompanyId, setSelectedCompanyId] = useState('');
  const [selectedRoleId, setSelectedRoleId] = useState('');
  const [roleName, setRoleName] = useState('');
  const [roleDescription, setRoleDescription] = useState('');
  const [requirementForm, setRequirementForm] = useState<RequirementForm>(emptyRequirement);
  const [editingRequirementId, setEditingRequirementId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const loadCompanies = useCallback(async () => {
    setError('');
    try {
      const response = await apiClient.get<Company[]>('/companies');
      const activeCompanies = response.data.filter((company) => company.status === 'ACTIVE');
      setCompanies(activeCompanies);
      setSelectedCompanyId((current) => {
        const selected = activeCompanies.some((company) => String(company.id) === current);
        return selected ? current : String(activeCompanies[0]?.id ?? '');
      });
      setSelectedRoleId((current) => {
        const roleExists = activeCompanies.some((company) =>
          company.roles?.some((role) => role.status === 'ACTIVE' && String(role.id) === current),
        );
        return roleExists
          ? current
          : String(activeCompanies[0]?.roles?.find((role) => role.status === 'ACTIVE')?.id ?? '');
      });
    } catch (loadError) {
      console.error('Failed to load companies and roles', loadError);
      setError(getErrorMessage(loadError));
    } finally {
      setLoading(false);
    }
  }, []);

  const retryLoad = () => {
    setLoading(true);
    void loadCompanies();
  };

  useEffect(() => {
    void loadCompanies();
  }, [loadCompanies]);

  const selectedCompany = companies.find((company) => String(company.id) === selectedCompanyId);
  const activeRoles = useMemo(
    () => selectedCompany?.roles?.filter((role) => role.status === 'ACTIVE') ?? [],
    [selectedCompany],
  );
  const selectedRole = activeRoles.find((role) => String(role.id) === selectedRoleId) ?? activeRoles[0];
  const requirements = selectedRole?.skillRequirements ?? [];

  const selectCompany = (companyId: string) => {
    const company = companies.find((item) => String(item.id) === companyId);
    setSelectedCompanyId(companyId);
    setSelectedRoleId(String(company?.roles?.find((role) => role.status === 'ACTIVE')?.id ?? ''));
    cancelEdit();
  };

  const createRole = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedCompanyId || !roleName.trim()) return;
    setSaving(true);
    setError('');
    setNotice('');
    try {
      const response = await apiClient.post<CompanyRole>(`/admin/companies/${selectedCompanyId}/roles`, {
        name: roleName.trim(),
        description: roleDescription.trim() || null,
      });
      setSelectedRoleId(String(response.data.id));
      setRoleName('');
      setRoleDescription('');
      setNotice(`Role "${response.data.name}" added.`);
      await loadCompanies();
      setSelectedRoleId(String(response.data.id));
    } catch (saveError) {
      console.error('Failed to create company role', saveError);
      setError(getErrorMessage(saveError));
    } finally {
      setSaving(false);
    }
  };

  const saveRequirement = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedRole || !requirementForm.skillName.trim() || !requirementForm.sourceReference.trim()) return;
    setSaving(true);
    setError('');
    setNotice('');
    const payload = {
      skillName: requirementForm.skillName.trim(),
      requirementType: requirementForm.requirementType,
      importance: Number(requirementForm.importance),
      sourceType: requirementForm.sourceType,
      source: requirementForm.source.trim() || null,
      sourceReference: requirementForm.sourceReference.trim(),
    };
    try {
      if (editingRequirementId) {
        await apiClient.put(`/admin/company-role-requirements/${editingRequirementId}`, payload);
        setNotice('Requirement updated and returned to pending review.');
      } else {
        await apiClient.post(`/admin/company-roles/${selectedRole.id}/requirements`, payload);
        setNotice('Requirement added and sent for review.');
      }
      cancelEdit();
      await loadCompanies();
    } catch (saveError) {
      console.error('Failed to save role requirement', saveError);
      setError(getErrorMessage(saveError));
    } finally {
      setSaving(false);
    }
  };

  const reviewRequirement = async (requirementId: number, action: ReviewAction) => {
    setSaving(true);
    setError('');
    setNotice('');
    try {
      await apiClient.patch(`/admin/company-role-requirements/${requirementId}/review`, { action });
      setNotice(action === 'APPROVE' ? 'Requirement approved.' : 'Requirement rejected.');
      await loadCompanies();
    } catch (reviewError) {
      console.error('Failed to review role requirement', reviewError);
      setError(getErrorMessage(reviewError));
    } finally {
      setSaving(false);
    }
  };

  function cancelEdit() {
    setEditingRequirementId(null);
    setRequirementForm(emptyRequirement);
  }

  const beginEdit = (requirement: Requirement) => {
    setEditingRequirementId(requirement.id);
    setRequirementForm({
      skillName: requirement.skillName,
      requirementType: requirement.requirementType,
      importance: String(requirement.importance),
      sourceType: requirement.sourceType === 'UNSPECIFIED' ? 'ADMIN_MAINTAINED' : requirement.sourceType,
      source: requirement.source ?? '',
      sourceReference: requirement.sourceReference ?? '',
    });
  };

  return (
    <StaffLayout>
      <main className="cp-requirements-admin">
        <header className="cp-requirements-header">
          <div className="cp-requirements-icon" aria-hidden="true"><ClipboardList size={23} /></div>
          <div>
            <p className="cp-requirements-eyebrow">Super Admin</p>
            <h1>Company role requirements</h1>
            <p>Maintain source-attributed skills and review each requirement before students can compare it.</p>
          </div>
        </header>

        {error && (
          <div className="cp-requirements-message is-error" role="alert">
            <AlertCircle size={18} />
            <span>{error}</span>
            {companies.length > 0 && (
              <button type="button" className="cp-requirements-retry" onClick={retryLoad}>Retry</button>
            )}
          </div>
        )}
        {notice && <div className="cp-requirements-message is-success" role="status">{notice}</div>}

        {loading ? (
          <div className="cp-requirements-loading" role="status">Loading companies and roles…</div>
        ) : companies.length === 0 ? (
          <section className="cp-requirements-card">
            {error ? (
              <>
                <h2>Company data unavailable</h2>
                <p>Retry loading the company catalog before managing roles.</p>
                <button type="button" className="cp-requirements-primary" onClick={retryLoad}>Retry loading</button>
              </>
            ) : (
              <>
                <h2>No active companies available</h2>
                <p>Create or activate a company in the Admin Panel before adding its roles.</p>
              </>
            )}
          </section>
        ) : (
          <>
            <section className="cp-requirements-card cp-requirements-context">
              <label>
                <span>Company</span>
                <select value={selectedCompanyId} onChange={(event) => selectCompany(event.target.value)}>
                  {companies.map((company) => <option key={company.id} value={company.id}>{company.name}</option>)}
                </select>
              </label>
              <label>
                <span>Active role</span>
                <select
                  value={selectedRole?.id ?? ''}
                  onChange={(event) => {
                    setSelectedRoleId(event.target.value);
                    cancelEdit();
                  }}
                  disabled={activeRoles.length === 0}
                >
                  {activeRoles.length === 0 && <option value="">No active roles</option>}
                  {activeRoles.map((role) => <option key={role.id} value={role.id}>{role.name}</option>)}
                </select>
              </label>
            </section>

            {selectedCompanyId && (
              <section className="cp-requirements-card">
                <h2><Plus size={19} aria-hidden="true" /> Add a company role</h2>
                <form className="cp-requirements-role-form" onSubmit={(event) => void createRole(event)}>
                  <label>
                    <span>Role name</span>
                    <input value={roleName} onChange={(event) => setRoleName(event.target.value)} maxLength={255} required />
                  </label>
                  <label>
                    <span>Description <small>(optional)</small></span>
                    <input value={roleDescription} onChange={(event) => setRoleDescription(event.target.value)} maxLength={2000} />
                  </label>
                  <button type="submit" className="cp-requirements-primary" disabled={saving || !roleName.trim()}>
                    {saving ? 'Saving…' : 'Add role'}
                  </button>
                </form>
              </section>
            )}

            {selectedRole && (
              <section className="cp-requirements-card">
                <div className="cp-requirements-section-heading">
                  <div>
                    <h2>{editingRequirementId ? 'Edit requirement' : `Requirements for ${selectedRole.name}`}</h2>
                    <p>Only approved requirements with a source category and reference are used in student comparisons.</p>
                  </div>
                  {editingRequirementId && (
                    <button type="button" className="cp-requirements-cancel" onClick={cancelEdit}>
                      <X size={16} aria-hidden="true" /> Cancel edit
                    </button>
                  )}
                </div>

                <form className="cp-requirements-form" onSubmit={(event) => void saveRequirement(event)}>
                  <label>
                    <span>Skill name</span>
                    <input
                      value={requirementForm.skillName}
                      onChange={(event) => setRequirementForm({ ...requirementForm, skillName: event.target.value })}
                      maxLength={100}
                      required
                    />
                  </label>
                  <label>
                    <span>Requirement type</span>
                    <select
                      value={requirementForm.requirementType}
                      onChange={(event) => setRequirementForm({ ...requirementForm, requirementType: event.target.value as RequirementForm['requirementType'] })}
                    >
                      <option value="REQUIRED">Required</option>
                      <option value="PREFERRED">Preferred</option>
                    </select>
                  </label>
                  <label>
                    <span>Importance (1–5)</span>
                    <select
                      value={requirementForm.importance}
                      onChange={(event) => setRequirementForm({ ...requirementForm, importance: event.target.value })}
                    >
                      {[1, 2, 3, 4, 5].map((value) => <option key={value} value={value}>{value}</option>)}
                    </select>
                  </label>
                  <label>
                    <span>Source category</span>
                    <select
                      value={requirementForm.sourceType}
                      onChange={(event) => setRequirementForm({ ...requirementForm, sourceType: event.target.value as SourceType })}
                    >
                      {sourceTypes.map((sourceType) => (
                        <option key={sourceType} value={sourceType}>{sourceType.replaceAll('_', ' ')}</option>
                      ))}
                    </select>
                  </label>
                  <label>
                    <span>Source name <small>(optional)</small></span>
                    <input
                      value={requirementForm.source}
                      onChange={(event) => setRequirementForm({ ...requirementForm, source: event.target.value })}
                      maxLength={100}
                    />
                  </label>
                  <label className="cp-requirements-reference">
                    <span>Source reference <small>(URL, document, or citation)</small></span>
                    <input
                      value={requirementForm.sourceReference}
                      onChange={(event) => setRequirementForm({ ...requirementForm, sourceReference: event.target.value })}
                      maxLength={2000}
                      required
                    />
                  </label>
                  <div className="cp-requirements-submit">
                    <button type="submit" className="cp-requirements-primary" disabled={saving || !requirementForm.skillName.trim() || !requirementForm.sourceReference.trim()}>
                      {saving ? 'Saving…' : editingRequirementId ? 'Save changes' : 'Add for review'}
                    </button>
                  </div>
                </form>
              </section>
            )}

            <section className="cp-requirements-list" aria-label="Role requirements">
              <h2>Review queue and requirements</h2>
              {requirements.length === 0 ? (
                <div className="cp-requirements-card cp-requirements-empty">
                  <h3>No requirements for this role yet</h3>
                  <p>Add a sourced requirement above. It will remain pending until reviewed.</p>
                </div>
              ) : requirements.map((requirement) => (
                <article className="cp-requirement-card" key={requirement.id}>
                  <div className="cp-requirement-title-row">
                    <div>
                      <h3>{requirement.skillName}</h3>
                      <p>{requirement.requirementType.toLowerCase()} · Importance {requirement.importance}/5</p>
                    </div>
                    <span className={`cp-requirement-status is-${requirement.reviewStatus.toLowerCase()}`}>
                      {requirement.reviewStatus.toLowerCase()}
                    </span>
                  </div>
                  <dl className="cp-requirement-provenance">
                    <div><dt>Source category</dt><dd>{requirement.sourceType.replaceAll('_', ' ').toLowerCase()}</dd></div>
                    <div><dt>Source</dt><dd>{requirement.source || 'Not specified'}</dd></div>
                    <div className="cp-requirement-reference"><dt>Reference</dt><dd>{requirement.sourceReference || 'Missing reference'}</dd></div>
                  </dl>
                  <div className="cp-requirement-actions">
                    {requirement.reviewStatus === 'PENDING' && (
                      <>
                        <button type="button" className="cp-requirements-approve" disabled={saving} onClick={() => void reviewRequirement(requirement.id, 'APPROVE')}>
                          <Check size={16} aria-hidden="true" /> Approve
                        </button>
                        <button type="button" className="cp-requirements-reject" disabled={saving} onClick={() => void reviewRequirement(requirement.id, 'REJECT')}>
                          <X size={16} aria-hidden="true" /> Reject
                        </button>
                      </>
                    )}
                    <button type="button" className="cp-requirements-edit" disabled={saving} onClick={() => beginEdit(requirement)}>
                      <Pencil size={15} aria-hidden="true" /> Edit
                    </button>
                  </div>
                  {requirement.reviewedByName && (
                    <p className="cp-requirement-review-meta">
                      Reviewed by {requirement.reviewedByName}
                      {requirement.reviewedAt ? ` on ${new Date(requirement.reviewedAt).toLocaleDateString()}` : ''}
                    </p>
                  )}
                </article>
              ))}
            </section>
          </>
        )}
      </main>
    </StaffLayout>
  );
}
