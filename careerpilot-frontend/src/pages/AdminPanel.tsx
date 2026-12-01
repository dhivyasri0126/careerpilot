import React, { useEffect, useState, useCallback } from 'react';
import axios from 'axios';
import { apiClient } from '../api/client';
import { StaffLayout } from '../components/StaffLayout';
import {
  Users,
  UserPlus,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  X,
  Link2,
  Search,
  UserCheck,
} from 'lucide-react';

interface AdminOverview {
  totalStaff: number;
  totalStudents: number;
  totalAssignments: number;
  assignedStudents: number;
  unassignedStudents: number;
}

interface AdminStaff {
  id: number;
  name: string;
  email: string;
  active: boolean;
  assignedStudentCount: number;
  createdAt: string;
}

interface AssignedStaffInfo {
  staffUserId: number;
  staffName: string;
  staffEmail: string;
}

interface AdminStudent {
  studentId: number;
  userId: number;
  name: string;
  email: string;
  college?: string;
  department?: string;
  graduationYear?: number;
  assignedStaff: AssignedStaffInfo[];
}

export const AdminPanel: React.FC = () => {
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [staffList, setStaffList] = useState<AdminStaff[]>([]);
  const [students, setStudents] = useState<AdminStudent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Assignment controls
  const [selectedStaffId, setSelectedStaffId] = useState<number | ''>('');
  const [selectedStudentIds, setSelectedStudentIds] = useState<number[]>([]);
  const [studentSearch, setStudentSearch] = useState('');
  const [assigning, setAssigning] = useState(false);

  // Create Staff Modal
  const [createStaffOpen, setCreateStaffOpen] = useState(false);
  const [newStaffName, setNewStaffName] = useState('');
  const [newStaffEmail, setNewStaffEmail] = useState('');
  const [newStaffPassword, setNewStaffPassword] = useState('');
  const [creatingStaff, setCreatingStaff] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const [overviewRes, staffRes, studentsRes] = await Promise.all([
        apiClient.get<AdminOverview>('/admin/overview'),
        apiClient.get<AdminStaff[]>('/admin/staff'),
        apiClient.get<AdminStudent[]>('/admin/students'),
      ]);
      setOverview(overviewRes.data);
      setStaffList(staffRes.data);
      setStudents(studentsRes.data);
      if (staffRes.data.length > 0 && selectedStaffId === '') {
        setSelectedStaffId(staffRes.data[0].id);
      }
      setError(null);
    } catch (err: unknown) {
      if (axios.isAxiosError<{ message?: string }>(err)) {
        setError(err.response?.data?.message || 'Failed to load admin management data.');
      } else {
        setError('Failed to load admin management data.');
      }
    } finally {
      setLoading(false);
    }
  }, [selectedStaffId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleAssign = async () => {
    if (!selectedStaffId || selectedStudentIds.length === 0) return;
    try {
      setAssigning(true);
      setError(null);
      const res = await apiClient.post<{ message: string }>('/admin/assignments', {
        staffUserId: Number(selectedStaffId),
        studentIds: selectedStudentIds,
      });
      setSuccessMsg(res.data.message);
      setSelectedStudentIds([]);
      await fetchData();
    } catch (err: unknown) {
      if (axios.isAxiosError<{ message?: string }>(err)) {
        setError(err.response?.data?.message || 'Could not assign selected students.');
      } else {
        setError('Could not assign selected students.');
      }
    } finally {
      setAssigning(false);
    }
  };

  const handleUnassign = async (staffUserId: number, studentId: number) => {
    try {
      setError(null);
      await apiClient.delete('/admin/assignments', {
        params: { staffUserId, studentId },
      });
      setSuccessMsg('Student unassigned from staff.');
      await fetchData();
    } catch (err: unknown) {
      if (axios.isAxiosError<{ message?: string }>(err)) {
        setError(err.response?.data?.message || 'Failed to unassign student.');
      } else {
        setError('Failed to unassign student.');
      }
    }
  };

  const handleCreateStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setCreatingStaff(true);
      setError(null);
      await apiClient.post('/admin/staff', {
        name: newStaffName,
        email: newStaffEmail,
        password: newStaffPassword,
      });
      setCreateStaffOpen(false);
      setNewStaffName('');
      setNewStaffEmail('');
      setNewStaffPassword('');
      setSuccessMsg('New staff account created successfully.');
      await fetchData();
    } catch (err: unknown) {
      if (axios.isAxiosError<{ message?: string }>(err)) {
        setError(err.response?.data?.message || 'Failed to create staff account.');
      } else {
        setError('Failed to create staff account.');
      }
    } finally {
      setCreatingStaff(false);
    }
  };

  const toggleStudent = (studentId: number) => {
    setSelectedStudentIds((prev) =>
      prev.includes(studentId) ? prev.filter((id) => id !== studentId) : [...prev, studentId]
    );
  };

  const filteredStudents = students.filter((s) => {
    const q = studentSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      s.name.toLowerCase().includes(q) ||
      s.email.toLowerCase().includes(q) ||
      (s.department && s.department.toLowerCase().includes(q))
    );
  });

  return (
    <StaffLayout searchPlaceholder="Search students or staff...">
      <div style={{ maxWidth: '1240px', margin: '0 auto' }}>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
          <div>
            <h1 style={{ fontSize: 'clamp(1.375rem, 2.2vw, 1.75rem)', fontWeight: 800, color: '#1E1B4B', margin: 0 }}>
              Admin Staff & Student Assignment
            </h1>
            <p style={{ margin: '0.25rem 0 0 0', color: '#64748B', fontSize: '0.875rem' }}>
              Assign students to placement staff coordinators so staff can monitor and guide their assigned cohort.
            </p>
          </div>
          <button
            onClick={() => setCreateStaffOpen(true)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.5rem',
              background: 'linear-gradient(135deg, #5B4FE9 0%, #7C3AED 100%)',
              color: '#FFFFFF',
              border: 'none',
              padding: '0.6rem 1.125rem',
              borderRadius: '10px',
              fontSize: '0.875rem',
              fontWeight: 600,
              cursor: 'pointer',
              boxShadow: '0 4px 12px rgba(91, 79, 233, 0.28)',
            }}
          >
            <UserPlus size={16} />
            <span>Create Staff Account</span>
          </button>
        </div>

        {error && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.875rem 1rem', backgroundColor: '#FEF2F2', border: '1px solid #FECACA', color: '#B91C1C', borderRadius: '12px', marginBottom: '1.25rem', fontSize: '0.875rem' }}>
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        {successMsg && (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.875rem 1rem', backgroundColor: '#ECFDF5', border: '1px solid #A7F3D0', color: '#047857', borderRadius: '12px', marginBottom: '1.25rem', fontSize: '0.875rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <CheckCircle2 size={18} />
              <span>{successMsg}</span>
            </div>
            <button onClick={() => setSuccessMsg(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#047857' }}>
              <X size={16} />
            </button>
          </div>
        )}

        {/* KPI Cards */}
        {overview && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
            <StatCard icon={<ShieldCheck size={20} color="#5B4FE9" />} bg="#EEF2FF" label="Total Staff" value={overview.totalStaff} />
            <StatCard icon={<Users size={20} color="#0284C7" />} bg="#E0F2FE" label="Total Students" value={overview.totalStudents} />
            <StatCard icon={<UserCheck size={20} color="#059669" />} bg="#ECFDF5" label="Assigned Students" value={overview.assignedStudents} />
            <StatCard icon={<AlertCircle size={20} color="#D97706" />} bg="#FFFBEB" label="Unassigned Students" value={overview.unassignedStudents} />
          </div>
        )}

        {/* Assignment Builder Card */}
        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E6E8F0', borderRadius: '16px', padding: '1.5rem', boxShadow: '0 2px 10px rgba(30, 27, 75, 0.04)', marginBottom: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
            <Link2 size={18} color="#5B4FE9" />
            <h2 style={{ margin: 0, fontSize: '1.0625rem', fontWeight: 700, color: '#1E1B4B' }}>
              Assign Students to Staff
            </h2>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1rem', alignItems: 'end', marginBottom: '1rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, color: '#475569', marginBottom: '0.375rem' }}>
                Select Staff Member
              </label>
              <select
                value={selectedStaffId}
                onChange={(e) => setSelectedStaffId(e.target.value ? Number(e.target.value) : '')}
                style={{ width: '100%', padding: '0.6rem 0.75rem', borderRadius: '10px', border: '1px solid #E6E8F0', fontSize: '0.875rem', backgroundColor: '#F8FAFC' }}
              >
                <option value="">-- Choose Staff --</option>
                {staffList.map((st) => (
                  <option key={st.id} value={st.id}>
                    {st.name} ({st.email}) — {st.assignedStudentCount} assigned
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, color: '#475569', marginBottom: '0.375rem' }}>
                Filter Students
              </label>
              <div style={{ position: 'relative' }}>
                <Search size={15} color="#94A3B8" style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)' }} />
                <input
                  type="text"
                  value={studentSearch}
                  onChange={(e) => setStudentSearch(e.target.value)}
                  placeholder="Search by name, email, or branch..."
                  style={{ width: '100%', padding: '0.6rem 0.75rem 0.6rem 2.1rem', borderRadius: '10px', border: '1px solid #E6E8F0', fontSize: '0.875rem' }}
                />
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button
                onClick={handleAssign}
                disabled={assigning || !selectedStaffId || selectedStudentIds.length === 0}
                style={{
                  padding: '0.625rem 1.25rem',
                  borderRadius: '10px',
                  border: 'none',
                  background: !selectedStaffId || selectedStudentIds.length === 0
                    ? '#CBD5E1'
                    : 'linear-gradient(135deg, #5B4FE9 0%, #7C3AED 100%)',
                  color: '#FFFFFF',
                  fontSize: '0.875rem',
                  fontWeight: 600,
                  cursor: !selectedStaffId || selectedStudentIds.length === 0 ? 'not-allowed' : 'pointer',
                }}
              >
                {assigning ? 'Assigning...' : `Assign Selected (${selectedStudentIds.length})`}
              </button>
            </div>
          </div>

          {/* Students Table with Checkbox & Staff Chips */}
          {loading ? (
            <div style={{ padding: '2rem', textAlign: 'center', color: '#64748B' }}>Loading students and staff...</div>
          ) : (
            <div style={{ overflowX: 'auto', border: '1px solid #E6E8F0', borderRadius: '12px' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.875rem' }}>
                <thead>
                  <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid #E6E8F0' }}>
                    <th style={{ padding: '0.75rem 1rem', width: '40px' }}>Select</th>
                    <th style={{ padding: '0.75rem 1rem', color: '#475569', fontWeight: 600 }}>Student</th>
                    <th style={{ padding: '0.75rem 1rem', color: '#475569', fontWeight: 600 }}>Branch & Batch</th>
                    <th style={{ padding: '0.75rem 1rem', color: '#475569', fontWeight: 600 }}>Assigned Staff</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredStudents.map((s) => (
                    <tr key={s.studentId} style={{ borderBottom: '1px solid #F1F5F9' }}>
                      <td style={{ padding: '0.75rem 1rem' }}>
                        <input
                          type="checkbox"
                          checked={selectedStudentIds.includes(s.studentId)}
                          onChange={() => toggleStudent(s.studentId)}
                        />
                      </td>
                      <td style={{ padding: '0.75rem 1rem' }}>
                        <div style={{ fontWeight: 600, color: '#1E1B4B' }}>{s.name}</div>
                        <div style={{ fontSize: '0.75rem', color: '#64748B' }}>{s.email}</div>
                      </td>
                      <td style={{ padding: '0.75rem 1rem', color: '#475569' }}>
                        {s.department || '—'} {s.graduationYear ? `· ${s.graduationYear}` : ''}
                      </td>
                      <td style={{ padding: '0.75rem 1rem' }}>
                        {s.assignedStaff.length === 0 ? (
                          <span style={{ fontSize: '0.75rem', padding: '0.2rem 0.6rem', borderRadius: '999px', backgroundColor: '#FFFBEB', color: '#B45309', fontWeight: 600 }}>
                            Unassigned
                          </span>
                        ) : (
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.375rem' }}>
                            {s.assignedStaff.map((st) => (
                              <span
                                key={st.staffUserId}
                                style={{
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '0.35rem',
                                  padding: '0.2rem 0.55rem',
                                  borderRadius: '999px',
                                  backgroundColor: '#EEF2FF',
                                  color: '#4338CA',
                                  fontSize: '0.75rem',
                                  fontWeight: 600,
                                }}
                              >
                                <span>{st.staffName}</span>
                                <button
                                  onClick={() => handleUnassign(st.staffUserId, s.studentId)}
                                  title="Unassign"
                                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#4338CA', display: 'flex', padding: 0 }}
                                >
                                  <X size={12} />
                                </button>
                              </span>
                            ))}
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Create Staff Modal */}
        {createStaffOpen && (
          <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(15, 23, 42, 0.5)', zIndex: 60, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
            <div style={{ backgroundColor: '#FFFFFF', borderRadius: '16px', width: '100%', maxWidth: '440px', padding: '1.5rem', boxShadow: '0 20px 45px rgba(30, 27, 75, 0.2)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h2 style={{ margin: 0, fontSize: '1.125rem', fontWeight: 700, color: '#1E1B4B' }}>Create Staff Account</h2>
                <button onClick={() => setCreateStaffOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748B' }}>
                  <X size={18} />
                </button>
              </div>
              <form onSubmit={handleCreateStaff} style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, color: '#475569', marginBottom: '0.25rem' }}>Full Name</label>
                  <input
                    type="text"
                    required
                    value={newStaffName}
                    onChange={(e) => setNewStaffName(e.target.value)}
                    placeholder="e.g. Dr. Sharma"
                    style={{ width: '100%', padding: '0.55rem 0.75rem', borderRadius: '8px', border: '1px solid #E6E8F0', fontSize: '0.875rem' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, color: '#475569', marginBottom: '0.25rem' }}>Email Address</label>
                  <input
                    type="email"
                    required
                    value={newStaffEmail}
                    onChange={(e) => setNewStaffEmail(e.target.value)}
                    placeholder="sharma@institution.edu"
                    style={{ width: '100%', padding: '0.55rem 0.75rem', borderRadius: '8px', border: '1px solid #E6E8F0', fontSize: '0.875rem' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, color: '#475569', marginBottom: '0.25rem' }}>Password</label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={newStaffPassword}
                    onChange={(e) => setNewStaffPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    style={{ width: '100%', padding: '0.55rem 0.75rem', borderRadius: '8px', border: '1px solid #E6E8F0', fontSize: '0.875rem' }}
                  />
                </div>
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.625rem', marginTop: '0.5rem' }}>
                  <button type="button" onClick={() => setCreateStaffOpen(false)} style={{ padding: '0.5rem 1rem', borderRadius: '8px', border: '1px solid #E6E8F0', backgroundColor: '#FFFFFF', cursor: 'pointer', fontSize: '0.875rem' }}>
                    Cancel
                  </button>
                  <button type="submit" disabled={creatingStaff} style={{ padding: '0.5rem 1.125rem', borderRadius: '8px', border: 'none', background: 'linear-gradient(135deg, #5B4FE9 0%, #7C3AED 100%)', color: '#FFFFFF', fontWeight: 600, cursor: 'pointer', fontSize: '0.875rem' }}>
                    {creatingStaff ? 'Creating...' : 'Create Staff'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </StaffLayout>
  );
};

const StatCard: React.FC<{ icon: React.ReactNode; bg: string; label: string; value: number }> = ({ icon, bg, label, value }) => (
  <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E6E8F0', borderRadius: '14px', padding: '1.125rem', display: 'flex', alignItems: 'center', gap: '0.875rem', boxShadow: '0 2px 8px rgba(30,27,75,0.04)' }}>
    <div style={{ width: '44px', height: '44px', borderRadius: '12px', backgroundColor: bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
      {icon}
    </div>
    <div>
      <div style={{ fontSize: '0.75rem', fontWeight: 600, color: '#64748B' }}>{label}</div>
      <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#1E1B4B' }}>{value}</div>
    </div>
  </div>
);
