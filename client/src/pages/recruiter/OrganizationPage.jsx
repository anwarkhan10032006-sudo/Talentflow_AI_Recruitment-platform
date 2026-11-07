import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Building2,
  Users,
  UserPlus,
  Mail,
  Shield,
  Layers,
  Copy,
  Trash2,
  ExternalLink,
  Edit,
  Check,
  X,
  AlertCircle,
  Briefcase,
  Sparkles,
  Search,
  CheckCircle2,
  Calendar,
  UserCheck,
} from 'lucide-react';
import recruiterService from '../../services/recruiterService';
import { useToast } from '../../components/ui/Toast';

export default function OrganizationPage() {
  const { addToast } = useToast();

  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('employees'); // employees, invitations, teams, convert
  const [orgData, setOrgData] = useState(null);
  const [employees, setEmployees] = useState([]);
  const [teams, setTeams] = useState([]);
  const [invitations, setInvitations] = useState([]);

  // Search in employee directory
  const [empSearch, setEmpSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('All');

  // Edit Org Profile Modal
  const [editOrgModal, setEditOrgModal] = useState(false);
  const [orgForm, setOrgForm] = useState({
    name: '',
    industry: '',
    size: '',
    website: '',
    city: '',
    state: '',
    country: '',
  });
  const [savingOrg, setSavingOrg] = useState(false);

  // Invite Employee Modal
  const [inviteModal, setInviteModal] = useState(false);
  const [inviteForm, setInviteForm] = useState({
    fullName: '',
    email: '',
    department: 'Engineering',
    designation: 'Software Engineer',
    role: 'member',
  });
  const [inviting, setInviting] = useState(false);
  const [createdInviteLink, setCreatedInviteLink] = useState('');

  // Create Team Modal
  const [teamModal, setTeamModal] = useState(false);
  const [teamForm, setTeamForm] = useState({
    name: '',
    department: 'Engineering',
    description: '',
    leaderId: '',
    memberIds: [],
  });
  const [creatingTeam, setCreatingTeam] = useState(false);

  // Convert Candidate Modal
  const [convertModal, setConvertModal] = useState(false);
  const [acceptedCandidates, setAcceptedCandidates] = useState([]);
  const [convertForm, setConvertForm] = useState({
    applicationId: '',
    department: 'Engineering',
    jobTitle: 'Software Engineer',
    level: 'Mid-Level',
  });
  const [converting, setConverting] = useState(false);

  // Load Organization Data
  const loadOrg = useCallback(async () => {
    try {
      setLoading(true);
      const res = await recruiterService.getOrganization();
      if (res.data?.success) {
        setOrgData(res.data.organization);
        setEmployees(res.data.employees || []);
        setTeams(res.data.teams || []);
        setInvitations(res.data.invitations || []);

        if (res.data.organization) {
          setOrgForm({
            name: res.data.organization.name || '',
            industry: res.data.organization.industry || '',
            size: res.data.organization.size || '',
            website: res.data.organization.website || '',
            city: res.data.organization.location?.city || '',
            state: res.data.organization.location?.state || '',
            country: res.data.organization.location?.country || '',
          });
        }
      }
    } catch (err) {
      console.error('Failed to load organization profile:', err);
      addToast('Failed to load organization workspace.', 'error');
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    loadOrg();
  }, [loadOrg]);

  // Load Accepted Candidates for Conversion
  const openConvertModal = async () => {
    try {
      const res = await recruiterService.getCandidates({ stage: 'Accepted' });
      if (res.data?.success) {
        setAcceptedCandidates(res.data.candidates || []);
        if (res.data.candidates?.length > 0) {
          setConvertForm((prev) => ({
            ...prev,
            applicationId: res.data.candidates[0]._id,
            jobTitle: res.data.candidates[0].job?.title || 'Software Engineer',
            department: res.data.candidates[0].job?.department || 'Engineering',
          }));
        }
      }
    } catch (e) {
      console.error(e);
    }
    setConvertModal(true);
  };

  // Update Org Profile
  const handleUpdateOrg = async (e) => {
    e.preventDefault();
    try {
      setSavingOrg(true);
      const payload = {
        name: orgForm.name,
        industry: orgForm.industry,
        size: orgForm.size,
        website: orgForm.website,
        location: {
          city: orgForm.city,
          state: orgForm.state,
          country: orgForm.country,
        },
      };

      const res = await recruiterService.updateOrganization(payload);
      if (res.data?.success) {
        addToast('Organization details updated!', 'success');
        setOrgData(res.data.organization);
        setEditOrgModal(false);
      }
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to update organization.', 'error');
    } finally {
      setSavingOrg(false);
    }
  };

  // Submit Employee Invitation
  const handleInviteSubmit = async (e) => {
    e.preventDefault();
    try {
      setInviting(true);
      const res = await recruiterService.inviteEmployee(inviteForm);
      if (res.data?.success) {
        addToast(`Invitation generated for ${inviteForm.email}!`, 'success');
        setCreatedInviteLink(res.data.invitation.invitationLink);
        await loadOrg();
      }
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to invite employee.', 'error');
    } finally {
      setInviting(false);
    }
  };

  // Revoke Invitation
  const handleRevokeInvitation = async (id) => {
    if (!window.confirm('Are you sure you want to revoke this invitation?')) return;
    try {
      const res = await recruiterService.revokeInvitation(id);
      if (res.data?.success) {
        addToast('Invitation revoked.', 'success');
        await loadOrg();
      }
    } catch (err) {
      addToast('Failed to revoke invitation.', 'error');
    }
  };

  // Create Team
  const handleCreateTeamSubmit = async (e) => {
    e.preventDefault();
    try {
      setCreatingTeam(true);
      const res = await recruiterService.createTeam(teamForm);
      if (res.data?.success) {
        addToast(`Team "${teamForm.name}" created!`, 'success');
        setTeamModal(false);
        setTeamForm({
          name: '',
          department: 'Engineering',
          description: '',
          leaderId: '',
          memberIds: [],
        });
        await loadOrg();
      }
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to create team.', 'error');
    } finally {
      setCreatingTeam(false);
    }
  };

  // Convert Candidate
  const handleConvertSubmit = async (e) => {
    e.preventDefault();
    if (!convertForm.applicationId) {
      addToast('Please select a candidate to convert.', 'error');
      return;
    }
    try {
      setConverting(true);
      const res = await recruiterService.convertCandidateToEmployee(convertForm);
      if (res.data?.success) {
        addToast(res.data.message || 'Candidate converted to employee!', 'success');
        setConvertModal(false);
        await loadOrg();
      }
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to convert candidate.', 'error');
    } finally {
      setConverting(false);
    }
  };

  // Filter Employees
  const filteredEmployees = employees.filter((emp) => {
    const nameMatch =
      emp.fullName?.toLowerCase().includes(empSearch.toLowerCase()) ||
      emp.email?.toLowerCase().includes(empSearch.toLowerCase());
    const deptMatch =
      deptFilter === 'All' || emp.employeeProfile?.department === deptFilter;
    return nameMatch && deptMatch;
  });

  const departmentsList = [
    'All',
    ...new Set(employees.map((e) => e.employeeProfile?.department).filter(Boolean)),
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* ─── ORG PROFILE HEADER CARD ─────────────────────────────────────── */}
      <div className="bg-white rounded-2xl border border-tf-border p-6 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-tf-soft-purple text-tf-purple border border-tf-purple-border flex items-center justify-center font-black text-xl shrink-0 shadow-xs">
              <Building2 className="w-7 h-7" />
            </div>
            <div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <h1 className="text-xl sm:text-2xl font-black text-tf-text-primary tracking-tight">
                  {orgData?.name || 'TalentFlow Organization'}
                </h1>
                <span className="px-2.5 py-0.5 rounded-full bg-tf-soft-purple text-tf-purple text-xs font-bold border border-tf-purple-border">
                  Enterprise Workspace
                </span>
              </div>
              <p className="text-xs text-tf-text-muted mt-1">
                {orgData?.industry || 'Technology'} • {orgData?.size || '50-250 Employees'} •{' '}
                {orgData?.location?.city || 'Bengaluru'}, {orgData?.location?.country || 'India'}
                {orgData?.website && (
                  <span className="ml-2 font-medium text-tf-purple">
                    <a href={orgData.website} target="_blank" rel="noreferrer" className="hover:underline">
                      {orgData.website}
                    </a>
                  </span>
                )}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => setEditOrgModal(true)}
              className="px-3.5 py-2 border border-tf-border rounded-xl text-xs font-bold text-tf-text-secondary hover:text-tf-text-primary hover:bg-tf-bg-secondary transition-colors"
            >
              <Edit className="w-3.5 h-3.5 inline mr-1 text-tf-purple" />
              Edit Profile
            </button>
            <button
              onClick={openConvertModal}
              className="px-3.5 py-2 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-xl text-xs font-bold hover:bg-emerald-100 transition-colors"
            >
              <UserCheck className="w-3.5 h-3.5 inline mr-1" />
              Convert Hired Candidate
            </button>
            <button
              onClick={() => {
                setCreatedInviteLink('');
                setInviteModal(true);
              }}
              className="px-4 py-2 bg-tf-purple hover:bg-tf-purple-deep text-white text-xs font-bold rounded-xl shadow-xs transition-colors"
            >
              <UserPlus className="w-3.5 h-3.5 inline mr-1" />
              Invite Employee
            </button>
          </div>
        </div>

        {/* Stats Strip */}
        <div className="grid grid-cols-3 gap-3 mt-6 pt-5 border-t border-tf-border">
          <div className="p-3 bg-tf-bg-secondary/60 rounded-xl border border-tf-border">
            <span className="text-[11px] font-bold text-tf-text-muted">Total Verified Members</span>
            <p className="text-xl font-black text-tf-text-primary mt-0.5">{employees.length}</p>
          </div>
          <div className="p-3 bg-indigo-50/60 rounded-xl border border-indigo-100">
            <span className="text-[11px] font-bold text-indigo-700">Departments & Teams</span>
            <p className="text-xl font-black text-indigo-700 mt-0.5">{teams.length}</p>
          </div>
          <div className="p-3 bg-amber-50/60 rounded-xl border border-amber-100">
            <span className="text-[11px] font-bold text-amber-700">Pending Token Invitations</span>
            <p className="text-xl font-black text-amber-700 mt-0.5">{invitations.length}</p>
          </div>
        </div>
      </div>

      {/* ─── TABS NAVIGATION ──────────────────────────────────────────────── */}
      <div className="flex items-center gap-2 border-b border-tf-border pb-2">
        <button
          onClick={() => setActiveTab('employees')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'employees'
              ? 'bg-tf-purple text-white shadow-xs'
              : 'text-tf-text-secondary hover:text-tf-text-primary hover:bg-tf-bg-secondary'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Employee Directory ({employees.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('invitations')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'invitations'
              ? 'bg-tf-purple text-white shadow-xs'
              : 'text-tf-text-secondary hover:text-tf-text-primary hover:bg-tf-bg-secondary'
          }`}
        >
          <Mail className="w-4 h-4" />
          <span>Pending Invitations ({invitations.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('teams')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'teams'
              ? 'bg-tf-purple text-white shadow-xs'
              : 'text-tf-text-secondary hover:text-tf-text-primary hover:bg-tf-bg-secondary'
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>Teams & Departments ({teams.length})</span>
        </button>
      </div>

      {/* ─── TAB 1: EMPLOYEES DIRECTORY ──────────────────────────────────── */}
      {activeTab === 'employees' && (
        <div className="bg-white rounded-2xl border border-tf-border p-5 shadow-xs">
          {/* Search & Filter */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 mb-5">
            <div className="relative w-full sm:w-80">
              <Search className="w-4 h-4 text-tf-text-muted absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search employees by name, email..."
                value={empSearch}
                onChange={(e) => setEmpSearch(e.target.value)}
                className="w-full pl-9 pr-3.5 py-2 text-xs rounded-xl border border-tf-border focus:border-tf-purple outline-none"
              />
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <span className="text-xs font-bold text-tf-text-secondary">Department:</span>
              <select
                value={deptFilter}
                onChange={(e) => setDeptFilter(e.target.value)}
                className="px-3 py-1.5 rounded-xl border border-tf-border text-xs font-bold text-tf-text-secondary bg-white outline-none focus:border-tf-purple"
              >
                {departmentsList.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-tf-bg-secondary text-tf-text-muted font-bold uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="py-3 px-4">Member</th>
                  <th className="py-3 px-4">Designation</th>
                  <th className="py-3 px-4">Department</th>
                  <th className="py-3 px-4">System Roles</th>
                  <th className="py-3 px-4">Joined Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-tf-border">
                {filteredEmployees.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="py-8 text-center text-tf-text-muted font-medium">
                      No matching employees found in organization directory.
                    </td>
                  </tr>
                ) : (
                  filteredEmployees.map((emp) => (
                    <tr key={emp._id} className="hover:bg-tf-bg-secondary/40">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-tf-soft-purple text-tf-purple font-bold text-xs flex items-center justify-center shrink-0 border border-tf-purple-border">
                            {emp.avatar ? (
                              <img src={emp.avatar} alt="" className="w-full h-full rounded-full object-cover" />
                            ) : (
                              emp.fullName?.charAt(0) || 'U'
                            )}
                          </div>
                          <div>
                            <p className="font-bold text-tf-text-primary">{emp.fullName}</p>
                            <p className="text-[10px] text-tf-text-muted">{emp.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 font-bold text-tf-text-secondary">
                        {emp.employeeProfile?.jobTitle || 'Staff Member'}
                      </td>
                      <td className="py-3 px-4 text-tf-text-secondary font-medium">
                        {emp.employeeProfile?.department || 'General'}
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-1 flex-wrap">
                          {emp.roles?.map((r) => (
                            <span
                              key={r}
                              className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-tf-soft-purple text-tf-purple border border-tf-purple-border capitalize"
                            >
                              {r}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-tf-text-muted">
                        {emp.createdAt ? new Date(emp.createdAt).toLocaleDateString() : '-'}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ─── TAB 2: PENDING INVITATIONS ──────────────────────────────────── */}
      {activeTab === 'invitations' && (
        <div className="bg-white rounded-2xl border border-tf-border p-5 shadow-xs">
          <div className="flex items-center justify-between pb-3 border-b border-tf-border mb-4">
            <h2 className="text-sm font-bold text-tf-text-primary flex items-center gap-2">
              <Mail className="w-4 h-4 text-tf-purple" />
              <span>Cryptographic Token Invitations</span>
            </h2>
            <button
              onClick={() => {
                setCreatedInviteLink('');
                setInviteModal(true);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-tf-purple text-white text-xs font-bold rounded-xl"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Create Invitation</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-tf-bg-secondary text-tf-text-muted font-bold uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="py-2.5 px-3">Invitee Email</th>
                  <th className="py-2.5 px-3">Designation</th>
                  <th className="py-2.5 px-3">Department</th>
                  <th className="py-2.5 px-3">Role</th>
                  <th className="py-2.5 px-3">Expires At</th>
                  <th className="py-2.5 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-tf-border">
                {invitations.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="py-8 text-center text-tf-text-muted">
                      No pending employee invitations.
                    </td>
                  </tr>
                ) : (
                  invitations.map((inv) => (
                    <tr key={inv._id} className="hover:bg-tf-bg-secondary/40">
                      <td className="py-3 px-3 font-bold text-tf-text-primary">{inv.email}</td>
                      <td className="py-3 px-3">{inv.designation}</td>
                      <td className="py-3 px-3">{inv.department}</td>
                      <td className="py-3 px-3">
                        <span className="px-2 py-0.5 rounded bg-tf-soft-purple text-tf-purple font-bold text-[10px]">
                          {inv.role}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-tf-text-muted">
                        {inv.expiresAt ? new Date(inv.expiresAt).toLocaleDateString() : '7 days'}
                      </td>
                      <td className="py-3 px-3 text-right">
                        <button
                          onClick={() => handleRevokeInvitation(inv._id)}
                          className="px-2.5 py-1 text-rose-600 hover:bg-rose-50 rounded-lg text-xs font-bold transition-colors inline-flex items-center gap-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Revoke</span>
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ─── TAB 3: TEAMS & DEPARTMENTS ──────────────────────────────────── */}
      {activeTab === 'teams' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-tf-text-primary">Teams & Functional Units</h2>
            <button
              onClick={() => setTeamModal(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-tf-purple text-white text-xs font-bold rounded-xl shadow-xs"
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Create Team</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {teams.length === 0 ? (
              <div className="col-span-full bg-white p-8 rounded-2xl border border-tf-border text-center text-tf-text-muted">
                <Layers className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                <p className="font-bold text-tf-text-primary">No teams created yet</p>
                <p className="text-xs text-tf-text-muted mt-1">
                  Organize employees into teams and assign project responsibilities.
                </p>
              </div>
            ) : (
              teams.map((t) => (
                <div key={t._id} className="bg-white rounded-2xl border border-tf-border p-5 shadow-xs flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="px-2 py-0.5 rounded bg-tf-soft-purple text-tf-purple text-[10px] font-bold border border-tf-purple-border">
                        {t.department}
                      </span>
                      <span className="text-xs font-bold text-tf-text-muted">
                        {t.members?.length || 0} members
                      </span>
                    </div>

                    <h3 className="text-base font-bold text-tf-text-primary mt-2">{t.name}</h3>
                    <p className="text-xs text-tf-text-muted mt-1 leading-relaxed">
                      {t.description || 'No description provided.'}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-tf-border flex items-center justify-between text-xs">
                    <span className="text-tf-text-muted">Leader:</span>
                    <span className="font-bold text-tf-text-primary">
                      {t.leader?.fullName || 'Unassigned'}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* ─── INVITE EMPLOYEE MODAL ────────────────────────────────────────── */}
      <AnimatePresence>
        {inviteModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-md bg-white rounded-2xl border border-tf-border p-6 shadow-2xl space-y-4"
            >
              <div className="flex items-center justify-between pb-3 border-b border-tf-border">
                <h3 className="text-base font-bold text-tf-text-primary">Invite Employee Member</h3>
                <button
                  onClick={() => setInviteModal(false)}
                  className="p-1 rounded-lg text-tf-text-muted hover:bg-tf-bg-secondary"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {createdInviteLink ? (
                <div className="space-y-4 text-xs">
                  <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-200 text-emerald-900">
                    <p className="font-bold flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      Invitation Token Generated!
                    </p>
                    <p className="text-[11px] text-emerald-700 mt-1">
                      Share this one-time link with the new team member to register:
                    </p>
                    <div className="flex items-center gap-2 mt-2">
                      <input
                        type="text"
                        readOnly
                        value={createdInviteLink}
                        className="w-full px-2.5 py-1.5 bg-white border border-emerald-300 rounded-lg text-xs select-all outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard.writeText(createdInviteLink);
                          addToast('Invitation link copied to clipboard!', 'success');
                        }}
                        className="px-3 py-1.5 bg-emerald-600 text-white font-bold rounded-lg hover:bg-emerald-700 transition-colors shrink-0"
                      >
                        Copy
                      </button>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setInviteModal(false)}
                    className="w-full py-2 bg-tf-bg-secondary hover:bg-tf-border text-tf-text-primary font-bold rounded-xl"
                  >
                    Close
                  </button>
                </div>
              ) : (
                <form onSubmit={handleInviteSubmit} className="space-y-3.5 text-xs">
                  <div>
                    <label className="block font-bold text-tf-text-secondary mb-1">Full Name</label>
                    <input
                      type="text"
                      placeholder="e.g. Maya Sharma"
                      value={inviteForm.fullName}
                      onChange={(e) => setInviteForm({ ...inviteForm, fullName: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-tf-border outline-none focus:border-tf-purple"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-tf-text-secondary mb-1">Corporate Email *</label>
                    <input
                      type="email"
                      required
                      placeholder="member@company.com"
                      value={inviteForm.email}
                      onChange={(e) => setInviteForm({ ...inviteForm, email: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-tf-border outline-none focus:border-tf-purple"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-bold text-tf-text-secondary mb-1">Department</label>
                      <input
                        type="text"
                        value={inviteForm.department}
                        onChange={(e) => setInviteForm({ ...inviteForm, department: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl border border-tf-border outline-none focus:border-tf-purple"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-tf-text-secondary mb-1">Designation</label>
                      <input
                        type="text"
                        value={inviteForm.designation}
                        onChange={(e) => setInviteForm({ ...inviteForm, designation: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl border border-tf-border outline-none focus:border-tf-purple"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-bold text-tf-text-secondary mb-1">Role Permission</label>
                    <select
                      value={inviteForm.role}
                      onChange={(e) => setInviteForm({ ...inviteForm, role: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-tf-border outline-none focus:border-tf-purple font-medium"
                    >
                      <option value="member">Regular Employee Member</option>
                      <option value="admin">Recruiter / Talent Admin</option>
                    </select>
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-2 border-t border-tf-border">
                    <button
                      type="button"
                      onClick={() => setInviteModal(false)}
                      className="px-4 py-2 border border-tf-border rounded-xl font-bold text-tf-text-secondary hover:bg-tf-bg-secondary"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={inviting}
                      className="px-5 py-2 bg-tf-purple hover:bg-tf-purple-deep text-white font-bold rounded-xl shadow-xs transition-colors disabled:opacity-50"
                    >
                      {inviting ? 'Generating...' : 'Send Invitation'}
                    </button>
                  </div>
                </form>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ─── CONVERT CANDIDATE MODAL ─────────────────────────────────────── */}
      <AnimatePresence>
        {convertModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-md bg-white rounded-2xl border border-tf-border p-6 shadow-2xl space-y-4"
            >
              <div className="flex items-center justify-between pb-3 border-b border-tf-border">
                <div className="flex items-center gap-2">
                  <UserCheck className="w-5 h-5 text-emerald-600" />
                  <h3 className="text-base font-bold text-tf-text-primary">Convert Candidate to Employee</h3>
                </div>
                <button
                  onClick={() => setConvertModal(false)}
                  className="p-1 rounded-lg text-tf-text-muted hover:bg-tf-bg-secondary"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {acceptedCandidates.length === 0 ? (
                <div className="py-6 text-center text-tf-text-muted text-xs">
                  <AlertCircle className="w-8 h-8 text-amber-500 mx-auto mb-2" />
                  <p className="font-bold text-tf-text-primary">No Accepted Candidates Found</p>
                  <p className="mt-1">
                    Candidates must have an <strong>Accepted</strong> offer stage before converting to an organization employee.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleConvertSubmit} className="space-y-4 text-xs">
                  <div>
                    <label className="block font-bold text-tf-text-secondary mb-1">
                      Select Accepted Candidate *
                    </label>
                    <select
                      required
                      value={convertForm.applicationId}
                      onChange={(e) => {
                        const sel = acceptedCandidates.find((c) => c._id === e.target.value);
                        setConvertForm({
                          ...convertForm,
                          applicationId: e.target.value,
                          jobTitle: sel?.job?.title || convertForm.jobTitle,
                          department: sel?.job?.department || convertForm.department,
                        });
                      }}
                      className="w-full px-3 py-2 rounded-xl border border-tf-border outline-none focus:border-tf-purple"
                    >
                      {acceptedCandidates.map((c) => (
                        <option key={c._id} value={c._id}>
                          {c.candidate?.fullName} ({c.job?.title})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-bold text-tf-text-secondary mb-1">Assigned Title</label>
                      <input
                        type="text"
                        value={convertForm.jobTitle}
                        onChange={(e) => setConvertForm({ ...convertForm, jobTitle: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl border border-tf-border outline-none"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-tf-text-secondary mb-1">Department</label>
                      <input
                        type="text"
                        value={convertForm.department}
                        onChange={(e) => setConvertForm({ ...convertForm, department: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl border border-tf-border outline-none"
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-2 border-t border-tf-border">
                    <button
                      type="button"
                      onClick={() => setConvertModal(false)}
                      className="px-4 py-2 border border-tf-border rounded-xl font-bold text-tf-text-secondary hover:bg-tf-bg-secondary"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={converting}
                      className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-xs transition-colors disabled:opacity-50"
                    >
                      {converting ? 'Converting...' : 'Convert to Employee'}
                    </button>
                  </div>
                </form>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ─── CREATE TEAM MODAL ────────────────────────────────────────────── */}
      <AnimatePresence>
        {teamModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-md bg-white rounded-2xl border border-tf-border p-6 shadow-2xl space-y-4"
            >
              <div className="flex items-center justify-between pb-3 border-b border-tf-border">
                <h3 className="text-base font-bold text-tf-text-primary">Create New Team</h3>
                <button
                  onClick={() => setTeamModal(false)}
                  className="p-1 rounded-lg text-tf-text-muted hover:bg-tf-bg-secondary"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleCreateTeamSubmit} className="space-y-3.5 text-xs">
                <div>
                  <label className="block font-bold text-tf-text-secondary mb-1">Team Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Core Infrastructure Team"
                    value={teamForm.name}
                    onChange={(e) => setTeamForm({ ...teamForm, name: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-tf-border outline-none focus:border-tf-purple"
                  />
                </div>

                <div>
                  <label className="block font-bold text-tf-text-secondary mb-1">Department</label>
                  <input
                    type="text"
                    value={teamForm.department}
                    onChange={(e) => setTeamForm({ ...teamForm, department: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-tf-border outline-none focus:border-tf-purple"
                  />
                </div>

                <div>
                  <label className="block font-bold text-tf-text-secondary mb-1">Team Description</label>
                  <textarea
                    rows={2}
                    placeholder="Focus area, responsibilities..."
                    value={teamForm.description}
                    onChange={(e) => setTeamForm({ ...teamForm, description: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-tf-border outline-none focus:border-tf-purple"
                  />
                </div>

                <div>
                  <label className="block font-bold text-tf-text-secondary mb-1">Team Leader</label>
                  <select
                    value={teamForm.leaderId}
                    onChange={(e) => setTeamForm({ ...teamForm, leaderId: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-tf-border outline-none focus:border-tf-purple"
                  >
                    <option value="">-- Select Team Leader --</option>
                    {employees.map((emp) => (
                      <option key={emp._id} value={emp._id}>
                        {emp.fullName} ({emp.email})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center justify-end gap-2 pt-2 border-t border-tf-border">
                  <button
                    type="button"
                    onClick={() => setTeamModal(false)}
                    className="px-4 py-2 border border-tf-border rounded-xl font-bold text-tf-text-secondary hover:bg-tf-bg-secondary"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={creatingTeam}
                    className="px-5 py-2 bg-tf-purple hover:bg-tf-purple-deep text-white font-bold rounded-xl shadow-xs transition-colors disabled:opacity-50"
                  >
                    {creatingTeam ? 'Creating...' : 'Create Team'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ─── EDIT ORG PROFILE MODAL ───────────────────────────────────────── */}
      <AnimatePresence>
        {editOrgModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-md bg-white rounded-2xl border border-tf-border p-6 shadow-2xl space-y-4"
            >
              <div className="flex items-center justify-between pb-3 border-b border-tf-border">
                <h3 className="text-base font-bold text-tf-text-primary">Edit Organization Profile</h3>
                <button
                  onClick={() => setEditOrgModal(false)}
                  className="p-1 rounded-lg text-tf-text-muted hover:bg-tf-bg-secondary"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleUpdateOrg} className="space-y-3.5 text-xs">
                <div>
                  <label className="block font-bold text-tf-text-secondary mb-1">Company Name</label>
                  <input
                    type="text"
                    value={orgForm.name}
                    onChange={(e) => setOrgForm({ ...orgForm, name: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-tf-border outline-none focus:border-tf-purple"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-tf-text-secondary mb-1">Industry</label>
                    <input
                      type="text"
                      value={orgForm.industry}
                      onChange={(e) => setOrgForm({ ...orgForm, industry: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-tf-border outline-none focus:border-tf-purple"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-tf-text-secondary mb-1">Company Size</label>
                    <select
                      value={orgForm.size}
                      onChange={(e) => setOrgForm({ ...orgForm, size: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-tf-border outline-none focus:border-tf-purple font-medium"
                    >
                      <option value="1-10 Employees">1-10 Employees</option>
                      <option value="11-50 Employees">11-50 Employees</option>
                      <option value="51-200 Employees">51-200 Employees</option>
                      <option value="201-500 Employees">201-500 Employees</option>
                      <option value="500+ Employees">500+ Employees</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-tf-text-secondary mb-1">Official Website</label>
                  <input
                    type="url"
                    value={orgForm.website}
                    onChange={(e) => setOrgForm({ ...orgForm, website: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-tf-border outline-none focus:border-tf-purple"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-tf-text-secondary mb-1">City</label>
                    <input
                      type="text"
                      value={orgForm.city}
                      onChange={(e) => setOrgForm({ ...orgForm, city: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-tf-border outline-none focus:border-tf-purple"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-tf-text-secondary mb-1">Country</label>
                    <input
                      type="text"
                      value={orgForm.country}
                      onChange={(e) => setOrgForm({ ...orgForm, country: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-tf-border outline-none focus:border-tf-purple"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 pt-2 border-t border-tf-border">
                  <button
                    type="button"
                    onClick={() => setEditOrgModal(false)}
                    className="px-4 py-2 border border-tf-border rounded-xl font-bold text-tf-text-secondary hover:bg-tf-bg-secondary"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={savingOrg}
                    className="px-5 py-2 bg-tf-purple hover:bg-tf-purple-deep text-white font-bold rounded-xl shadow-xs transition-colors disabled:opacity-50"
                  >
                    {savingOrg ? 'Saving...' : 'Save Profile'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
