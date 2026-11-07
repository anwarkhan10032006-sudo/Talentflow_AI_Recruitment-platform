import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Briefcase,
  PlusCircle,
  Search,
  Filter,
  MapPin,
  Clock,
  Users,
  ChevronRight,
  Edit3,
  PauseCircle,
  PlayCircle,
  XCircle,
  CheckCircle2,
  Loader2,
  X,
  Building2,
  DollarSign,
} from 'lucide-react';
import recruiterService from '../../services/recruiterService';
import { useToast } from '../../components/ui/Toast';

export default function OpenPositionsPage() {
  const { addToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filter States
  const [statusFilter, setStatusFilter] = useState('All');
  const [departmentFilter, setDepartmentFilter] = useState('All');
  const [search, setSearch] = useState('');

  // Create / Edit Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingJob, setEditingJob] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    title: '',
    company: '',
    department: 'Engineering',
    description: '',
    responsibilities: '',
    requiredSkills: '',
    preferredSkills: '',
    eligibleBranches: 'Computer Science, Information Technology',
    minCGPA: 7.5,
    cgpaRequirementMode: 'preferred',
    cgpaScale: '10.0',
    maxBacklogs: 0,
    minExperience: 1,
    maxExperience: 5,
    salaryMin: 8,
    salaryMax: 16,
    currency: 'INR',
    period: 'LPA',
    workMode: 'Hybrid',
    jobType: 'Full-time',
    city: 'Bengaluru',
    state: 'Karnataka',
    closingDate: '',
    status: 'Active',
  });

  useEffect(() => {
    fetchJobs();
    if (searchParams.get('action') === 'new') {
      handleOpenCreate();
    }
  }, [statusFilter, departmentFilter]);

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const res = await recruiterService.getJobs({
        status: statusFilter,
        department: departmentFilter,
        search,
      });
      setJobs(res.data.jobs || []);
    } catch (err) {
      console.error('Error fetching jobs:', err);
      addToast('Failed to load job postings.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenCreate = () => {
    setEditingJob(null);
    setForm({
      title: '',
      company: '',
      department: 'Engineering',
      description: '',
      responsibilities: 'Build scalable full-stack features.\nCollaborate across engineering and design teams.',
      requiredSkills: 'JavaScript, React, Node.js, Git',
      preferredSkills: 'TypeScript, MongoDB, Docker',
      eligibleBranches: 'Computer Science, Information Technology',
      minCGPA: 7.5,
      cgpaRequirementMode: 'preferred',
      cgpaScale: '10.0',
      maxBacklogs: 0,
      minExperience: 1,
      maxExperience: 5,
      salaryMin: 8,
      salaryMax: 16,
      currency: 'INR',
      period: 'LPA',
      workMode: 'Hybrid',
      jobType: 'Full-time',
      city: 'Bengaluru',
      state: 'Karnataka',
      closingDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
      status: 'Active',
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (job) => {
    setEditingJob(job);
    setForm({
      title: job.title || '',
      company: job.company || '',
      department: job.department || 'Engineering',
      description: job.description || '',
      responsibilities: job.responsibilities?.join('\n') || '',
      requiredSkills: job.requiredSkills?.join(', ') || '',
      preferredSkills: job.preferredSkills?.join(', ') || '',
      eligibleBranches: job.eligibleBranches?.join(', ') || '',
      minCGPA: job.minCGPA || 0,
      cgpaRequirementMode: job.cgpaRequirementMode || 'preferred',
      cgpaScale: job.cgpaScale || '10.0',
      maxBacklogs: job.maxBacklogs || 0,
      minExperience: job.minExperience || 0,
      maxExperience: job.maxExperience || 10,
      salaryMin: job.salary?.min || 0,
      salaryMax: job.salary?.max || 0,
      currency: job.salary?.currency || 'INR',
      period: job.salary?.period || 'LPA',
      workMode: job.workMode || 'Hybrid',
      jobType: job.jobType || 'Full-time',
      city: job.location?.city || 'Bengaluru',
      state: job.location?.state || 'Karnataka',
      closingDate: job.closingDate ? new Date(job.closingDate).toISOString().slice(0, 10) : '',
      status: job.status || 'Active',
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.description.trim() || !form.closingDate) {
      addToast('Please fill in title, description, and closing date.', 'error');
      return;
    }

    const payload = {
      title: form.title.trim(),
      company: form.company.trim(),
      department: form.department,
      description: form.description.trim(),
      responsibilities: form.responsibilities.split('\n').map((r) => r.trim()).filter(Boolean),
      requiredSkills: form.requiredSkills.split(',').map((s) => s.trim()).filter(Boolean),
      preferredSkills: form.preferredSkills.split(',').map((s) => s.trim()).filter(Boolean),
      eligibleBranches: form.eligibleBranches.split(',').map((b) => b.trim()).filter(Boolean),
      minCGPA: Number(form.minCGPA) || 0,
      cgpaRequirementMode: form.cgpaRequirementMode || 'preferred',
      cgpaScale: form.cgpaScale || '10.0',
      maxBacklogs: Number(form.maxBacklogs) || 0,
      minExperience: Number(form.minExperience) || 0,
      maxExperience: Number(form.maxExperience) || 10,
      salary: {
        min: Number(form.salaryMin) || 0,
        max: Number(form.salaryMax) || 0,
        currency: form.currency,
        period: form.period,
      },
      location: {
        city: form.city,
        state: form.state,
        country: 'India',
      },
      workMode: form.workMode,
      jobType: form.jobType,
      closingDate: new Date(form.closingDate),
      status: form.status,
    };

    try {
      setSubmitting(true);
      if (editingJob) {
        await recruiterService.updateJob(editingJob._id, payload);
        addToast(`Job "${payload.title}" updated successfully!`, 'success');
      } else {
        await recruiterService.createJob(payload);
        addToast(`Job position "${payload.title}" published!`, 'success');
      }
      setIsModalOpen(false);
      fetchJobs();
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to save job.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleStatus = async (jobId, newStatus) => {
    try {
      await recruiterService.updateJobStatus(jobId, newStatus);
      addToast(`Job status changed to ${newStatus}.`, 'info');
      setJobs((prev) =>
        prev.map((j) => (j._id === jobId ? { ...j, status: newStatus } : j))
      );
    } catch (err) {
      addToast('Failed to update status.', 'error');
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* ─── HEADER BANNER ─────────────────────────────────────────────────── */}
      <div className="bg-white p-6 sm:p-8 rounded-2xl border border-tf-border shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-tf-soft-purple text-tf-purple text-xs font-semibold mb-2.5 border border-tf-purple-border">
            <Briefcase className="w-3.5 h-3.5" /> Requisition Management
          </div>
          <h1 className="text-2xl font-black text-tf-text-primary tracking-tight">Open Positions</h1>
          <p className="text-xs text-tf-text-secondary mt-1">
            Publish jobs, manage applicant pipelines, review ATS requirements, and toggle requisition visibility.
          </p>
        </div>

        <button
          onClick={handleOpenCreate}
          className="px-5 py-2.5 bg-tf-purple hover:bg-tf-purple-deep text-white text-xs font-bold rounded-xl shadow-md transition-all flex items-center gap-2 self-start md:self-auto hover:-translate-y-0.5"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Create New Requisition</span>
        </button>
      </div>

      {/* ─── FILTERS ───────────────────────────────────────────────────────── */}
      <div className="bg-white p-4 rounded-2xl border border-tf-border shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-2 w-full sm:w-auto flex-wrap">
          <span className="text-[11px] font-bold text-tf-text-muted uppercase tracking-wider">Status:</span>
          {['All', 'Active', 'Paused', 'Closed', 'Draft'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                statusFilter === st
                  ? 'bg-tf-purple text-white shadow-xs'
                  : 'bg-tf-bg-secondary text-tf-text-secondary hover:text-tf-text-primary'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-tf-text-muted absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search positions..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && fetchJobs()}
            className="w-full pl-9 pr-3 py-1.5 rounded-xl border border-tf-border text-xs outline-none focus:border-tf-purple bg-tf-bg-primary/50 text-tf-text-primary"
          />
        </div>
      </div>

      {/* ─── JOB REQUISITION LIST ───────────────────────────────────────────── */}
      {loading ? (
        <div className="min-h-[40vh] flex flex-col items-center justify-center space-y-3">
          <Loader2 className="w-8 h-8 text-tf-purple animate-spin" />
          <p className="text-xs font-semibold text-tf-text-secondary">Loading job requisitions...</p>
        </div>
      ) : jobs.length === 0 ? (
        <div className="p-16 text-center bg-white rounded-2xl border border-tf-border space-y-3">
          <Briefcase className="w-12 h-12 text-tf-text-muted mx-auto" />
          <h3 className="text-base font-bold text-tf-text-primary">No job requisitions found</h3>
          <p className="text-xs text-tf-text-secondary max-w-sm mx-auto">
            You haven't posted any jobs under this status yet. Click below to create your first requisition.
          </p>
          <button
            onClick={handleOpenCreate}
            className="px-4 py-2 bg-tf-purple text-white rounded-xl text-xs font-bold hover:bg-tf-purple-deep"
          >
            Create Job Now
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {jobs.map((job) => (
            <div
              key={job._id}
              className="p-5 sm:p-6 bg-white rounded-2xl border border-tf-border hover:border-tf-purple/40 shadow-xs hover:shadow-md transition-all flex flex-col lg:flex-row lg:items-center justify-between gap-5"
            >
              {/* Left: Requisition Details */}
              <div className="space-y-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <Link
                    to={`/recruiter/jobs/${job._id}`}
                    className="text-base font-bold text-tf-text-primary hover:text-tf-purple transition-colors"
                  >
                    {job.title}
                  </Link>
                  <span
                    className={`text-[10px] px-2.5 py-0.5 rounded-full font-bold border ${
                      job.status === 'Active'
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : job.status === 'Paused'
                        ? 'bg-amber-50 text-amber-700 border-amber-200'
                        : job.status === 'Closed'
                        ? 'bg-rose-50 text-rose-700 border-rose-200'
                        : 'bg-gray-100 text-gray-700 border-gray-200'
                    }`}
                  >
                    {job.status}
                  </span>
                  <span className="text-[10px] px-2 py-0.5 rounded-md bg-tf-soft-purple text-tf-purple font-semibold border border-tf-purple-border">
                    {job.jobType}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-3 text-xs text-tf-text-muted">
                  <span className="flex items-center gap-1"><Building2 className="w-3.5 h-3.5 text-tf-purple" /> {job.company}</span>
                  <span>•</span>
                  <span>{job.department}</span>
                  <span>•</span>
                  <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {job.location?.city || 'Bengaluru'} ({job.workMode})</span>
                  <span>•</span>
                  <span>₹{job.salary?.min} - {job.salary?.max} {job.salary?.period || 'LPA'}</span>
                  <span>•</span>
                  <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5 text-amber-500" /> Closes {new Date(job.closingDate).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })}</span>
                </div>

                {/* Required Skills Badges */}
                <div className="flex flex-wrap gap-1 pt-1">
                  {job.requiredSkills?.slice(0, 6).map((skill) => (
                    <span key={skill} className="px-2 py-0.5 rounded bg-tf-bg-secondary text-tf-text-secondary text-[10px] font-semibold">
                      {skill}
                    </span>
                  ))}
                  {job.requiredSkills?.length > 6 && (
                    <span className="px-1.5 py-0.5 text-[10px] text-tf-text-muted">
                      +{job.requiredSkills.length - 6} more
                    </span>
                  )}
                </div>
              </div>

              {/* Right: Metrics & Actions */}
              <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row items-start sm:items-center gap-4 shrink-0 border-t lg:border-t-0 pt-3 lg:pt-0 border-tf-border">
                {/* Pipeline Stats Counters */}
                <div className="grid grid-cols-4 gap-2 text-center bg-tf-bg-secondary/60 p-2.5 rounded-xl border border-tf-border w-full sm:w-auto">
                  <div className="px-2">
                    <span className="block text-xs font-black text-tf-text-primary">{job.stats?.totalApplicants || job.applicantsCount || 0}</span>
                    <span className="text-[10px] text-tf-text-muted">Applicants</span>
                  </div>
                  <div className="px-2 border-l border-tf-border">
                    <span className="block text-xs font-black text-emerald-600">{job.stats?.shortlisted || 0}</span>
                    <span className="text-[10px] text-tf-text-muted">Shortlist</span>
                  </div>
                  <div className="px-2 border-l border-tf-border">
                    <span className="block text-xs font-black text-purple-600">{job.stats?.interviews || 0}</span>
                    <span className="text-[10px] text-tf-text-muted">Interview</span>
                  </div>
                  <div className="px-2 border-l border-tf-border">
                    <span className="block text-xs font-black text-amber-600">{job.stats?.offers || 0}</span>
                    <span className="text-[10px] text-tf-text-muted">Offers</span>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                  <button
                    onClick={() => handleOpenEdit(job)}
                    className="p-2 border border-tf-border hover:bg-tf-bg-secondary text-tf-text-secondary rounded-xl text-xs font-semibold transition-colors"
                    title="Edit Requisition"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>

                  {job.status === 'Active' ? (
                    <button
                      onClick={() => handleToggleStatus(job._id, 'Paused')}
                      className="px-2.5 py-1.5 border border-amber-200 text-amber-700 hover:bg-amber-50 rounded-xl text-xs font-bold transition-colors"
                      title="Pause applications"
                    >
                      Pause
                    </button>
                  ) : job.status === 'Paused' ? (
                    <button
                      onClick={() => handleToggleStatus(job._id, 'Active')}
                      className="px-2.5 py-1.5 border border-emerald-200 text-emerald-700 hover:bg-emerald-50 rounded-xl text-xs font-bold transition-colors"
                      title="Reopen applications"
                    >
                      Resume
                    </button>
                  ) : null}

                  <Link
                    to={`/recruiter/jobs/${job._id}`}
                    className="px-4 py-2 bg-tf-purple hover:bg-tf-purple-deep text-white text-xs font-bold rounded-xl shadow-xs transition-colors flex items-center gap-1"
                  >
                    <span>Manage Pipeline</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ─── CREATE / EDIT JOB REQUISITION MODAL ────────────────────────────── */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              onClick={() => setIsModalOpen(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-xs cursor-pointer"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.15, ease: 'easeOut' }}
              className="relative z-10 bg-white rounded-2xl p-6 sm:p-7 max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl space-y-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between pb-3 border-b border-tf-border">
                <div className="flex items-center gap-2">
                  <Briefcase className="w-4 h-4 text-tf-purple" />
                  <h3 className="font-bold text-base text-tf-text-primary">
                    {editingJob ? 'Edit Requisition' : 'Create New Requisition'}
                  </h3>
                </div>
                <button onClick={() => setIsModalOpen(false)} className="p-1 rounded-lg hover:bg-slate-200">
                  <X className="w-5 h-5 text-tf-text-muted" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4 text-xs">
                <div>
                  <label className="block font-bold text-tf-text-primary mb-1">Job Title *</label>
                  <input
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="e.g. Senior Backend Engineer (Node.js & Microservices)"
                    className="w-full px-3 py-2 rounded-xl border border-tf-border outline-none focus:border-tf-purple"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-tf-text-primary mb-1">Department</label>
                    <input
                      type="text"
                      value={form.department}
                      onChange={(e) => setForm({ ...form, department: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-tf-border outline-none focus:border-tf-purple"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-tf-text-primary mb-1">Work Mode</label>
                    <select
                      value={form.workMode}
                      onChange={(e) => setForm({ ...form, workMode: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-tf-border outline-none focus:border-tf-purple bg-white"
                    >
                      <option value="Hybrid">Hybrid</option>
                      <option value="Remote">Remote</option>
                      <option value="Onsite">Onsite</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-tf-text-primary mb-1">City</label>
                    <input
                      type="text"
                      value={form.city}
                      onChange={(e) => setForm({ ...form, city: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-tf-border outline-none focus:border-tf-purple"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-tf-text-primary mb-1">Closing Date *</label>
                    <input
                      type="date"
                      required
                      value={form.closingDate}
                      onChange={(e) => setForm({ ...form, closingDate: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-tf-border outline-none focus:border-tf-purple"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-tf-text-primary mb-1">Required Skills (Comma-Separated) *</label>
                  <input
                    type="text"
                    required
                    value={form.requiredSkills}
                    onChange={(e) => setForm({ ...form, requiredSkills: e.target.value })}
                    placeholder="JavaScript, React, Node.js, Git, SQL"
                    className="w-full px-3 py-2 rounded-xl border border-tf-border outline-none focus:border-tf-purple"
                  />
                </div>

                <div>
                  <label className="block font-bold text-tf-text-primary mb-1">Job Description *</label>
                  <textarea
                    rows={3}
                    required
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    placeholder="Outline key objectives, product domain, and mission..."
                    className="w-full p-2.5 rounded-xl border border-tf-border outline-none focus:border-tf-purple"
                  />
                </div>

                <div>
                  <label className="block font-bold text-tf-text-primary mb-1">Responsibilities (One per line)</label>
                  <textarea
                    rows={2}
                    value={form.responsibilities}
                    onChange={(e) => setForm({ ...form, responsibilities: e.target.value })}
                    placeholder="Deliver clean architecture..."
                    className="w-full p-2.5 rounded-xl border border-tf-border outline-none focus:border-tf-purple"
                  />
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block font-bold text-tf-text-primary mb-1">Min Exp (Yrs)</label>
                    <input
                      type="number"
                      value={form.minExperience}
                      onChange={(e) => setForm({ ...form, minExperience: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-tf-border outline-none focus:border-tf-purple"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-tf-text-primary mb-1">Salary Min (LPA)</label>
                    <input
                      type="number"
                      value={form.salaryMin}
                      onChange={(e) => setForm({ ...form, salaryMin: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-tf-border outline-none focus:border-tf-purple"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-tf-text-primary mb-1">Salary Max (LPA)</label>
                    <input
                      type="number"
                      value={form.salaryMax}
                      onChange={(e) => setForm({ ...form, salaryMax: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-tf-border outline-none focus:border-tf-purple"
                    />
                  </div>
                </div>

                {/* Academic Screening Configuration (Part 3) */}
                <div className="p-3 bg-tf-bg-secondary/40 rounded-xl border border-tf-border space-y-2">
                  <span className="text-[10px] font-bold text-tf-text-muted uppercase tracking-wider block">
                    Academic Screening & CGPA Preferences
                  </span>
                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <label className="block font-bold text-tf-text-primary mb-1">Min CGPA / Grade</label>
                      <input
                        type="number"
                        step="0.1"
                        min="0"
                        value={form.minCGPA}
                        onChange={(e) => setForm({ ...form, minCGPA: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl border border-tf-border outline-none focus:border-tf-purple bg-white"
                        placeholder="e.g. 7.5"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-tf-text-primary mb-1">Grading Scale</label>
                      <select
                        value={form.cgpaScale}
                        onChange={(e) => setForm({ ...form, cgpaScale: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl border border-tf-border outline-none focus:border-tf-purple bg-white"
                      >
                        <option value="10.0">10.0 Scale</option>
                        <option value="4.0">4.0 Scale</option>
                        <option value="100">100% Percentage</option>
                      </select>
                    </div>
                    <div>
                      <label className="block font-bold text-tf-text-primary mb-1">Requirement Mode</label>
                      <select
                        value={form.cgpaRequirementMode}
                        onChange={(e) => setForm({ ...form, cgpaRequirementMode: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl border border-tf-border outline-none focus:border-tf-purple bg-white font-medium"
                      >
                        <option value="preferred">Preferred (Recommended)</option>
                        <option value="required">Required (Recruiter Flag)</option>
                        <option value="not_required">Not Required</option>
                      </select>
                    </div>
                  </div>
                  <p className="text-[10px] text-tf-text-muted">
                    Note: CGPA serves as a recruiter screening filter and will never automatically block candidate applications.
                  </p>
                </div>

                <div className="flex justify-end gap-2 pt-3 border-t border-tf-border">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2 border border-tf-border rounded-xl font-semibold hover:bg-tf-bg-secondary"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-5 py-2 bg-tf-purple hover:bg-tf-purple-deep text-white font-bold rounded-xl shadow-md flex items-center gap-1.5"
                  >
                    {submitting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null}
                    <span>{editingJob ? 'Save Changes' : 'Publish Position'}</span>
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
