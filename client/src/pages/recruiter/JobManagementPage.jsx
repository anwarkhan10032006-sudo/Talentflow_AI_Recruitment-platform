import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Briefcase,
  ArrowLeft,
  Users,
  CheckCircle2,
  Calendar,
  Award,
  ChevronRight,
  Filter,
  Search,
  Sparkles,
  ExternalLink,
  Clock,
  MapPin,
  DollarSign,
  Edit3,
  PauseCircle,
  PlayCircle,
  XCircle,
  FileText,
  AlertCircle,
  ArrowRight,
  Send,
  Kanban,
  ListFilter,
  Eye,
  Check,
  X,
} from 'lucide-react';
import recruiterService from '../../services/recruiterService';
import { useToast } from '../../components/ui/Toast';

// Pipeline stage definitions
const STAGES = [
  { key: 'Applied', label: 'Applied', color: 'bg-blue-50 text-blue-700 border-blue-200' },
  { key: 'Shortlisted', label: 'Shortlisted', color: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
  { key: 'Screening', label: 'Screening', color: 'bg-amber-50 text-amber-700 border-amber-200' },
  { key: 'Interview', label: 'Interview', color: 'bg-purple-50 text-purple-700 border-purple-200' },
  { key: 'Offer', label: 'Offer Extended', color: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  { key: 'Accepted', label: 'Hired / Accepted', color: 'bg-teal-50 text-teal-800 border-teal-300 font-bold' },
  { key: 'Rejected', label: 'Archived / Rejected', color: 'bg-rose-50 text-rose-700 border-rose-200' },
  { key: 'Withdrawn', label: 'Withdrawn', color: 'bg-slate-100 text-slate-600 border-slate-200' },
];

export default function JobManagementPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToast } = useToast();

  const [loading, setLoading] = useState(true);
  const [job, setJob] = useState(null);
  const [pipeline, setPipeline] = useState({
    Applied: [],
    Shortlisted: [],
    Screening: [],
    Interview: [],
    Offer: [],
    Accepted: [],
    Rejected: [],
    Withdrawn: [],
  });
  const [totalApplicants, setTotalApplicants] = useState(0);

  // View mode: 'kanban' or 'list'
  const [viewMode, setViewMode] = useState('kanban');
  const [searchQuery, setSearchQuery] = useState('');
  const [eligibilityFilter, setEligibilityFilter] = useState('All');

  // Modals
  const [transitionModalApp, setTransitionModalApp] = useState(null);
  const [targetStage, setTargetStage] = useState('');
  const [stageNote, setStageNote] = useState('');
  const [submittingStage, setSubmittingStage] = useState(false);

  const [editJobModalOpen, setEditJobModalOpen] = useState(false);
  const [editFormData, setEditFormData] = useState({});
  const [savingJob, setSavingJob] = useState(false);

  // Load Job Details & Pipeline
  const loadJob = useCallback(async () => {
    try {
      setLoading(true);
      const res = await recruiterService.getJobDetail(id);
      if (res.data?.success) {
        setJob(res.data.job);
        setPipeline(res.data.pipeline || {});
        setTotalApplicants(res.data.totalApplicants || 0);
        setEditFormData({
          title: res.data.job.title,
          department: res.data.job.department,
          description: res.data.job.description,
          workMode: res.data.job.workMode,
          jobType: res.data.job.jobType,
          closingDate: res.data.job.closingDate ? res.data.job.closingDate.slice(0, 10) : '',
          minCGPA: res.data.job.minCGPA || 0,
          cgpaRequirementMode: res.data.job.cgpaRequirementMode || 'preferred',
          cgpaScale: res.data.job.cgpaScale || '10.0',
          maxBacklogs: res.data.job.maxBacklogs || 0,
          minExperience: res.data.job.minExperience || 0,
          maxExperience: res.data.job.maxExperience || 10,
          requiredSkills: (res.data.job.requiredSkills || []).join(', '),
          preferredSkills: (res.data.job.preferredSkills || []).join(', '),
          salaryMin: res.data.job.salary?.min || 0,
          salaryMax: res.data.job.salary?.max || 0,
        });
      }
    } catch (err) {
      console.error('Failed to load job details:', err);
      addToast(err.response?.data?.message || 'Failed to load position pipeline.', 'error');
    } finally {
      setLoading(false);
    }
  }, [id, addToast]);

  useEffect(() => {
    loadJob();
  }, [loadJob]);

  // Handle Quick Status Toggle
  const handleStatusChange = async (newStatus) => {
    try {
      const res = await recruiterService.updateJobStatus(job._id, newStatus);
      if (res.data?.success) {
        addToast(`Job status changed to ${newStatus}.`, 'success');
        setJob((prev) => ({ ...prev, status: newStatus }));
      }
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to update job status.', 'error');
    }
  };

  // Stage Transition Logic
  const openStageModal = (app, defaultStage = '') => {
    setTransitionModalApp(app);
    setTargetStage(defaultStage || app.status || 'Shortlisted');
    setStageNote('');
  };

  const handleStageSubmit = async (e) => {
    e.preventDefault();
    if (!transitionModalApp || !targetStage) return;

    try {
      setSubmittingStage(true);
      const res = await recruiterService.updateApplicationStage(
        transitionModalApp._id,
        targetStage,
        stageNote
      );

      if (res.data?.success) {
        addToast(`Candidate moved to ${targetStage} stage!`, 'success');
        setTransitionModalApp(null);
        await loadJob();
      }
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to update candidate stage.', 'error');
    } finally {
      setSubmittingStage(false);
    }
  };

  // Edit Job Requisition Form Submit
  const handleEditJobSubmit = async (e) => {
    e.preventDefault();
    try {
      setSavingJob(true);
      const payload = {
        title: editFormData.title,
        department: editFormData.department,
        description: editFormData.description,
        workMode: editFormData.workMode,
        jobType: editFormData.jobType,
        closingDate: editFormData.closingDate,
        minCGPA: Number(editFormData.minCGPA),
        cgpaRequirementMode: editFormData.cgpaRequirementMode || 'preferred',
        cgpaScale: editFormData.cgpaScale || '10.0',
        maxBacklogs: Number(editFormData.maxBacklogs),
        minExperience: Number(editFormData.minExperience),
        maxExperience: Number(editFormData.maxExperience),
        requiredSkills: editFormData.requiredSkills.split(',').map((s) => s.trim()).filter(Boolean),
        preferredSkills: editFormData.preferredSkills.split(',').map((s) => s.trim()).filter(Boolean),
        salary: {
          min: Number(editFormData.salaryMin),
          max: Number(editFormData.salaryMax),
          currency: 'INR',
          period: 'LPA',
        },
      };

      const res = await recruiterService.updateJob(job._id, payload);
      if (res.data?.success) {
        addToast('Job requisition updated successfully!', 'success');
        setJob(res.data.job);
        setEditJobModalOpen(false);
      }
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to update job details.', 'error');
    } finally {
      setSavingJob(false);
    }
  };

  // Quick Resume Preview
  const handlePreviewResume = async (applicationId) => {
    try {
      await recruiterService.previewCandidateResume(applicationId);
    } catch (err) {
      addToast('Failed to open candidate resume snapshot.', 'error');
    }
  };

  // All applicants flattened for list view
  const allApplicants = Object.entries(pipeline).flatMap(([stage, apps]) =>
    apps.map((app) => ({ ...app, currentStage: stage }))
  );

  const filteredApplicants = allApplicants.filter((app) => {
    const nameMatch =
      app.candidate?.fullName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.candidate?.email?.toLowerCase().includes(searchQuery.toLowerCase());
    const eligMatch =
      eligibilityFilter === 'All' || app.eligibility?.status === eligibilityFilter;
    return nameMatch && eligMatch;
  });

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3">
        <div className="w-10 h-10 border-3 border-tf-purple/30 border-t-tf-purple rounded-full animate-spin" />
        <p className="text-sm font-semibold text-tf-text-secondary">Loading Requisition Pipeline...</p>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="text-center py-16">
        <AlertCircle className="w-12 h-12 text-rose-500 mx-auto mb-3" />
        <h2 className="text-lg font-bold text-tf-text-primary">Position Not Found</h2>
        <p className="text-xs text-tf-text-muted mt-1">This job requisition does not exist or access is restricted.</p>
        <Link
          to="/recruiter/jobs"
          className="mt-4 inline-flex items-center gap-2 px-4 py-2 bg-tf-purple text-white text-xs font-bold rounded-xl"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Positions
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* ─── TOP BREADCRUMB & BACK BUTTON ─────────────────────────────────── */}
      <div className="flex items-center justify-between">
        <Link
          to="/recruiter/jobs"
          className="inline-flex items-center gap-2 text-xs font-bold text-tf-text-secondary hover:text-tf-purple transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Open Positions</span>
        </Link>

        {/* View mode switcher */}
        <div className="flex items-center bg-tf-bg-secondary p-1 rounded-xl border border-tf-border">
          <button
            onClick={() => setViewMode('kanban')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              viewMode === 'kanban'
                ? 'bg-white text-tf-purple shadow-xs'
                : 'text-tf-text-muted hover:text-tf-text-primary'
            }`}
          >
            <Kanban className="w-3.5 h-3.5" />
            <span>Pipeline Board</span>
          </button>
          <button
            onClick={() => setViewMode('list')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              viewMode === 'list'
                ? 'bg-white text-tf-purple shadow-xs'
                : 'text-tf-text-muted hover:text-tf-text-primary'
            }`}
          >
            <ListFilter className="w-3.5 h-3.5" />
            <span>Ranked Table ({totalApplicants})</span>
          </button>
        </div>
      </div>

      {/* ─── REQUISITION HEADER HERO CARD ─────────────────────────────────── */}
      <div className="bg-white rounded-2xl border border-tf-border p-6 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="text-xl sm:text-2xl font-black text-tf-text-primary tracking-tight">
                {job.title}
              </h1>
              <span
                className={`px-3 py-0.5 rounded-full text-xs font-bold border ${
                  job.status === 'Active'
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : job.status === 'Paused'
                    ? 'bg-amber-50 text-amber-700 border-amber-200'
                    : 'bg-slate-100 text-slate-700 border-slate-300'
                }`}
              >
                ● {job.status}
              </span>
            </div>

            <div className="flex items-center gap-4 mt-2.5 flex-wrap text-xs font-medium text-tf-text-muted">
              <span className="flex items-center gap-1 text-tf-text-secondary font-bold">
                <Briefcase className="w-3.5 h-3.5 text-tf-purple" />
                {job.department || 'Engineering'}
              </span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-tf-text-muted" />
                {job.location?.city || 'Bengaluru'}, {job.workMode || 'Hybrid'}
              </span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <DollarSign className="w-3.5 h-3.5 text-tf-text-muted" />
                {job.salary?.min ? `₹${job.salary.min} - ${job.salary.max} LPA` : 'Competitive'}
              </span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-tf-text-muted" />
                Closes {job.closingDate ? new Date(job.closingDate).toLocaleDateString() : 'Open'}
              </span>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => setEditJobModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-tf-border rounded-xl text-xs font-bold text-tf-text-secondary hover:text-tf-text-primary hover:bg-tf-bg-secondary transition-colors"
            >
              <Edit3 className="w-3.5 h-3.5 text-tf-purple" />
              <span>Edit Details</span>
            </button>

            {job.status === 'Active' ? (
              <button
                onClick={() => handleStatusChange('Paused')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-amber-200 bg-amber-50 rounded-xl text-xs font-bold text-amber-700 hover:bg-amber-100 transition-colors"
              >
                <PauseCircle className="w-3.5 h-3.5" />
                <span>Pause Requisition</span>
              </button>
            ) : (
              <button
                onClick={() => handleStatusChange('Active')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-emerald-200 bg-emerald-50 rounded-xl text-xs font-bold text-emerald-700 hover:bg-emerald-100 transition-colors"
              >
                <PlayCircle className="w-3.5 h-3.5" />
                <span>Publish Active</span>
              </button>
            )}

            {job.status !== 'Closed' && (
              <button
                onClick={() => handleStatusChange('Closed')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-rose-200 text-rose-600 rounded-xl text-xs font-bold hover:bg-rose-50 transition-colors"
              >
                <XCircle className="w-3.5 h-3.5" />
                <span>Close Requisition</span>
              </button>
            )}
          </div>
        </div>

        {/* Pipeline Counter Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mt-6 pt-5 border-t border-tf-border">
          <div className="p-3 bg-tf-bg-secondary/60 rounded-xl border border-tf-border">
            <p className="text-[11px] font-bold text-tf-text-muted">Total Applicants</p>
            <p className="text-xl font-black text-tf-text-primary mt-1">{totalApplicants}</p>
          </div>
          <div className="p-3 bg-emerald-50/60 rounded-xl border border-emerald-100">
            <p className="text-[11px] font-bold text-emerald-700">Eligible Candidates</p>
            <p className="text-xl font-black text-emerald-700 mt-1">
              {allApplicants.filter((a) => a.eligibility?.status === 'Eligible').length}
            </p>
          </div>
          <div className="p-3 bg-indigo-50/60 rounded-xl border border-indigo-100">
            <p className="text-[11px] font-bold text-indigo-700">Shortlisted</p>
            <p className="text-xl font-black text-indigo-700 mt-1">
              {pipeline.Shortlisted?.length || 0}
            </p>
          </div>
          <div className="p-3 bg-purple-50/60 rounded-xl border border-purple-100">
            <p className="text-[11px] font-bold text-purple-700">In Interview</p>
            <p className="text-xl font-black text-purple-700 mt-1">
              {pipeline.Interview?.length || 0}
            </p>
          </div>
          <div className="p-3 bg-teal-50/60 rounded-xl border border-teal-100">
            <p className="text-[11px] font-bold text-teal-800">Offers / Hired</p>
            <p className="text-xl font-black text-teal-800 mt-1">
              {(pipeline.Offer?.length || 0) + (pipeline.Accepted?.length || 0)}
            </p>
          </div>
        </div>
      </div>

      {/* ─── KANBAN PIPELINE VIEW ─────────────────────────────────────────── */}
      {viewMode === 'kanban' ? (
        <div className="overflow-x-auto pb-4">
          <div className="flex items-start gap-4 min-w-[1300px]">
            {STAGES.map((col) => {
              const candidatesInStage = pipeline[col.key] || [];

              return (
                <div
                  key={col.key}
                  className="w-80 shrink-0 bg-tf-bg-secondary/50 rounded-2xl border border-tf-border p-3.5 flex flex-col max-h-[75vh]"
                >
                  {/* Column Header */}
                  <div className="flex items-center justify-between pb-3 border-b border-tf-border mb-3">
                    <span className={`text-xs font-bold px-2.5 py-1 rounded-lg border ${col.color}`}>
                      {col.label}
                    </span>
                    <span className="w-5 h-5 rounded-full bg-white border border-tf-border text-[11px] font-bold text-tf-text-secondary flex items-center justify-center shadow-xs">
                      {candidatesInStage.length}
                    </span>
                  </div>

                  {/* Candidate Cards List */}
                  <div className="flex-1 overflow-y-auto space-y-2.5 pr-1">
                    {candidatesInStage.length === 0 ? (
                      <div className="p-6 text-center border-2 border-dashed border-tf-border/80 rounded-xl text-tf-text-muted text-xs">
                        No candidates in this stage
                      </div>
                    ) : (
                      candidatesInStage.map((app) => {
                        const score = app.matchScore || 0;
                        const scoreColor =
                          score >= 85
                            ? 'text-emerald-700 bg-emerald-50 border-emerald-200'
                            : score >= 70
                            ? 'text-tf-purple bg-tf-soft-purple border-tf-purple-border'
                            : 'text-amber-700 bg-amber-50 border-amber-200';

                        return (
                          <div
                            key={app._id}
                            className="bg-white rounded-xl border border-tf-border p-3.5 shadow-xs hover:border-tf-purple/40 hover:shadow-sm transition-all"
                          >
                            {/* Card Top: Candidate Info */}
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex items-center gap-2">
                                <div className="w-8 h-8 rounded-full bg-tf-soft-purple text-tf-purple font-bold text-xs flex items-center justify-center shrink-0 border border-tf-purple-border overflow-hidden">
                                  {app.candidate?.avatar ? (
                                    <img
                                      src={app.candidate.avatar}
                                      alt={app.candidate.fullName}
                                      className="w-full h-full object-cover"
                                    />
                                  ) : (
                                    app.candidate?.fullName?.charAt(0) || 'C'
                                  )}
                                </div>
                                <div>
                                  <Link
                                    to={`/recruiter/candidates/${app._id}`}
                                    className="text-xs font-bold text-tf-text-primary hover:text-tf-purple leading-tight block truncate max-w-[130px]"
                                  >
                                    {app.candidate?.fullName}
                                  </Link>
                                  <p className="text-[10px] text-tf-text-muted truncate max-w-[130px]">
                                    {app.candidate?.email}
                                  </p>
                                </div>
                              </div>

                              {/* ATS Match Pill */}
                              <span
                                className={`text-[11px] font-black px-2 py-0.5 rounded-md border ${scoreColor}`}
                              >
                                {score}% Fit
                              </span>
                            </div>

                            {/* Eligibility & Experience */}
                            <div className="flex items-center gap-2 mt-2.5 text-[10px] font-semibold">
                              <span
                                className={`px-2 py-0.5 rounded-full ${
                                  app.eligibility?.status === 'Eligible'
                                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                    : 'bg-rose-50 text-rose-700 border border-rose-200'
                                }`}
                              >
                                {app.eligibility?.status || 'Eligible'}
                              </span>
                              <span className="text-tf-text-muted">
                                {app.candidate?.experienceYears || 0} yrs exp
                              </span>
                            </div>

                            {/* Skills Evidenced tags */}
                            {app.candidate?.skills?.length > 0 && (
                              <div className="flex items-center gap-1 mt-2 flex-wrap">
                                {app.candidate.skills.slice(0, 3).map((s, idx) => (
                                  <span
                                    key={idx}
                                    className="text-[9px] font-medium px-1.5 py-0.5 bg-tf-bg-secondary rounded text-tf-text-secondary"
                                  >
                                    {s}
                                  </span>
                                ))}
                                {app.candidate.skills.length > 3 && (
                                  <span className="text-[9px] text-tf-text-muted">
                                    +{app.candidate.skills.length - 3}
                                  </span>
                                )}
                              </div>
                            )}

                            {/* Action Buttons */}
                            <div className="flex items-center justify-between gap-1.5 mt-3 pt-2.5 border-t border-tf-border text-[11px]">
                              {app.resumeSubmitted?.fileName && (
                                <button
                                  onClick={() => handlePreviewResume(app._id)}
                                  className="text-tf-text-muted hover:text-tf-purple flex items-center gap-1"
                                  title="Preview submitted resume snapshot"
                                >
                                  <FileText className="w-3 h-3" />
                                  <span>Resume</span>
                                </button>
                              )}

                              <div className="flex items-center gap-1 ml-auto">
                                <Link
                                  to={`/recruiter/candidates/${app._id}`}
                                  className="px-2 py-1 bg-tf-bg-secondary hover:bg-tf-soft-purple hover:text-tf-purple text-tf-text-secondary font-bold rounded-lg transition-colors"
                                  title="View Full Evaluation Dossier"
                                >
                                  Dossier
                                </Link>

                                {col.key !== 'Accepted' && col.key !== 'Withdrawn' && (
                                  <button
                                    onClick={() => openStageModal(app)}
                                    className="px-2 py-1 bg-tf-purple text-white font-bold rounded-lg hover:bg-tf-purple-deep transition-colors flex items-center gap-0.5"
                                    title="Move Candidate Stage"
                                  >
                                    <span>Move</span>
                                    <ArrowRight className="w-2.5 h-2.5" />
                                  </button>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        /* ─── RANKED APPLICANTS TABLE VIEW ───────────────────────────────── */
        <div className="bg-white rounded-2xl border border-tf-border p-5 shadow-xs">
          {/* Search & Filter Bar */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 mb-5">
            <div className="relative w-full sm:w-80">
              <Search className="w-4 h-4 text-tf-text-muted absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search candidates by name, email..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3.5 py-2 text-xs rounded-xl border border-tf-border focus:border-tf-purple focus:ring-1 focus:ring-tf-purple outline-none"
              />
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <span className="text-xs font-bold text-tf-text-secondary">Eligibility:</span>
              <select
                value={eligibilityFilter}
                onChange={(e) => setEligibilityFilter(e.target.value)}
                className="px-3 py-1.5 rounded-xl border border-tf-border text-xs font-bold text-tf-text-secondary bg-white outline-none focus:border-tf-purple"
              >
                <option value="All">All Applicants</option>
                <option value="Eligible">Eligible Only</option>
                <option value="Ineligible">Ineligible Only</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-tf-bg-secondary text-tf-text-muted font-bold uppercase tracking-wider text-[10px] border-y border-tf-border">
                <tr>
                  <th className="py-3 px-4">Candidate</th>
                  <th className="py-3 px-4">Current Stage</th>
                  <th className="py-3 px-4">ATS Match Score</th>
                  <th className="py-3 px-4">Eligibility</th>
                  <th className="py-3 px-4">Experience</th>
                  <th className="py-3 px-4">Applied Date</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-tf-border">
                {filteredApplicants.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="text-center py-8 text-tf-text-muted font-medium">
                      No matching candidates found in this position.
                    </td>
                  </tr>
                ) : (
                  filteredApplicants.map((app) => {
                    const score = app.matchScore || 0;
                    return (
                      <tr key={app._id} className="hover:bg-tf-bg-secondary/40 transition-colors">
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2.5">
                            <div className="w-7 h-7 rounded-full bg-tf-soft-purple text-tf-purple font-bold text-xs flex items-center justify-center shrink-0 border border-tf-purple-border">
                              {app.candidate?.fullName?.charAt(0) || 'C'}
                            </div>
                            <div>
                              <p className="font-bold text-tf-text-primary">{app.candidate?.fullName}</p>
                              <p className="text-[10px] text-tf-text-muted">{app.candidate?.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-tf-soft-purple text-tf-purple border border-tf-purple-border">
                            {app.currentStage}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <span className="font-black text-tf-purple text-sm">{score}%</span>
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              app.eligibility?.status === 'Eligible'
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : 'bg-rose-50 text-rose-700 border border-rose-200'
                            }`}
                          >
                            {app.eligibility?.status || 'Eligible'}
                          </span>
                        </td>
                        <td className="py-3 px-4 font-medium text-tf-text-secondary">
                          {app.candidate?.experienceYears || 0} years
                        </td>
                        <td className="py-3 px-4 text-tf-text-muted font-medium">
                          {app.appliedDate ? new Date(app.appliedDate).toLocaleDateString() : '-'}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => openStageModal(app, app.currentStage)}
                              className="px-2.5 py-1 bg-tf-bg-secondary hover:bg-tf-soft-purple hover:text-tf-purple font-bold rounded-lg text-[11px] transition-colors"
                            >
                              Transition
                            </button>
                            <Link
                              to={`/recruiter/candidates/${app._id}`}
                              className="px-2.5 py-1 bg-tf-purple text-white font-bold rounded-lg text-[11px] hover:bg-tf-purple-deep transition-colors"
                            >
                              View Dossier
                            </Link>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ─── STAGE TRANSITION MODAL ───────────────────────────────────────── */}
      <AnimatePresence>
        {transitionModalApp && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-md bg-white rounded-2xl border border-tf-border p-6 shadow-2xl space-y-4"
            >
              <div className="flex items-center justify-between pb-3 border-b border-tf-border">
                <div>
                  <h3 className="text-base font-bold text-tf-text-primary">Transition Candidate Stage</h3>
                  <p className="text-xs text-tf-text-muted mt-0.5">
                    Candidate: <strong className="text-tf-text-primary">{transitionModalApp.candidate?.fullName}</strong>
                  </p>
                </div>
                <button
                  onClick={() => setTransitionModalApp(null)}
                  className="p-1 rounded-lg text-tf-text-muted hover:bg-tf-bg-secondary"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleStageSubmit} className="space-y-4 text-xs">
                <div>
                  <label className="block font-bold text-tf-text-secondary mb-1.5">Target Pipeline Stage</label>
                  <select
                    value={targetStage}
                    onChange={(e) => setTargetStage(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-tf-border font-bold text-tf-text-primary outline-none focus:border-tf-purple"
                  >
                    <option value="Applied">Applied</option>
                    <option value="Shortlisted">Shortlisted</option>
                    <option value="Screening">Screening Assessment</option>
                    <option value="Interview">Interview Round</option>
                    <option value="Offer">Extend Formal Offer</option>
                    <option value="Accepted">Hired / Accepted</option>
                    <option value="Rejected">Rejected</option>
                    <option value="Withdrawn">Withdrawn</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-tf-text-secondary mb-1.5">
                    Evaluation Note / Reason (Logged in audit trail)
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Enter stage evaluation notes or rationale..."
                    value={stageNote}
                    onChange={(e) => setStageNote(e.target.value)}
                    className="w-full p-3 rounded-xl border border-tf-border outline-none focus:border-tf-purple"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-2 border-t border-tf-border">
                  <button
                    type="button"
                    onClick={() => setTransitionModalApp(null)}
                    className="px-4 py-2 border border-tf-border rounded-xl font-bold text-tf-text-secondary hover:bg-tf-bg-secondary"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submittingStage}
                    className="px-5 py-2 bg-tf-purple hover:bg-tf-purple-deep text-white font-bold rounded-xl shadow-xs transition-colors flex items-center gap-1.5 disabled:opacity-50"
                  >
                    {submittingStage ? (
                      'Updating...'
                    ) : (
                      <>
                        <span>Confirm Transition</span>
                        <Check className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ─── EDIT REQUISITION MODAL ───────────────────────────────────────── */}
      <AnimatePresence>
        {editJobModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-2xl bg-white rounded-2xl border border-tf-border p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between pb-3 border-b border-tf-border">
                <h3 className="text-base font-bold text-tf-text-primary">Edit Job Requisition</h3>
                <button
                  onClick={() => setEditJobModalOpen(false)}
                  className="p-1 rounded-lg text-tf-text-muted hover:bg-tf-bg-secondary"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleEditJobSubmit} className="space-y-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-bold text-tf-text-secondary mb-1">Job Title *</label>
                    <input
                      type="text"
                      required
                      value={editFormData.title || ''}
                      onChange={(e) => setEditFormData({ ...editFormData, title: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-tf-border outline-none focus:border-tf-purple"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-tf-text-secondary mb-1">Department</label>
                    <input
                      type="text"
                      value={editFormData.department || ''}
                      onChange={(e) => setEditFormData({ ...editFormData, department: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-tf-border outline-none focus:border-tf-purple"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block font-bold text-tf-text-secondary mb-1">Work Mode</label>
                    <select
                      value={editFormData.workMode || 'Hybrid'}
                      onChange={(e) => setEditFormData({ ...editFormData, workMode: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-tf-border outline-none focus:border-tf-purple font-medium"
                    >
                      <option value="Onsite">Onsite</option>
                      <option value="Hybrid">Hybrid</option>
                      <option value="Remote">Remote</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-bold text-tf-text-secondary mb-1">Job Type</label>
                    <select
                      value={editFormData.jobType || 'Full-time'}
                      onChange={(e) => setEditFormData({ ...editFormData, jobType: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-tf-border outline-none focus:border-tf-purple font-medium"
                    >
                      <option value="Full-time">Full-time</option>
                      <option value="Part-time">Part-time</option>
                      <option value="Internship">Internship</option>
                      <option value="Contract">Contract</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-bold text-tf-text-secondary mb-1">Closing Date</label>
                    <input
                      type="date"
                      value={editFormData.closingDate || ''}
                      onChange={(e) => setEditFormData({ ...editFormData, closingDate: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-tf-border outline-none focus:border-tf-purple"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block font-bold text-tf-text-secondary mb-1">Min Salary (LPA)</label>
                    <input
                      type="number"
                      value={editFormData.salaryMin || 0}
                      onChange={(e) => setEditFormData({ ...editFormData, salaryMin: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-tf-border outline-none focus:border-tf-purple"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-tf-text-secondary mb-1">Max Salary (LPA)</label>
                    <input
                      type="number"
                      value={editFormData.salaryMax || 0}
                      onChange={(e) => setEditFormData({ ...editFormData, salaryMax: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-tf-border outline-none focus:border-tf-purple"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block font-bold text-tf-text-secondary mb-1">Min CGPA / Grade</label>
                    <input
                      type="number"
                      step="0.1"
                      min="0"
                      value={editFormData.minCGPA || 0}
                      onChange={(e) => setEditFormData({ ...editFormData, minCGPA: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-tf-border outline-none focus:border-tf-purple"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-tf-text-secondary mb-1">Grading Scale</label>
                    <select
                      value={editFormData.cgpaScale || '10.0'}
                      onChange={(e) => setEditFormData({ ...editFormData, cgpaScale: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-tf-border outline-none focus:border-tf-purple font-medium"
                    >
                      <option value="10.0">10.0 Scale</option>
                      <option value="4.0">4.0 Scale</option>
                      <option value="100">100% Percentage</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-bold text-tf-text-secondary mb-1">Requirement Mode</label>
                    <select
                      value={editFormData.cgpaRequirementMode || 'preferred'}
                      onChange={(e) => setEditFormData({ ...editFormData, cgpaRequirementMode: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-tf-border outline-none focus:border-tf-purple font-medium"
                    >
                      <option value="preferred">Preferred</option>
                      <option value="required">Required</option>
                      <option value="not_required">Not Required</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-tf-text-secondary mb-1">Required Skills (comma separated)</label>
                  <input
                    type="text"
                    value={editFormData.requiredSkills || ''}
                    onChange={(e) => setEditFormData({ ...editFormData, requiredSkills: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-tf-border outline-none focus:border-tf-purple"
                    placeholder="e.g. JavaScript, React, Node.js"
                  />
                </div>

                <div>
                  <label className="block font-bold text-tf-text-secondary mb-1">Job Description</label>
                  <textarea
                    rows={4}
                    value={editFormData.description || ''}
                    onChange={(e) => setEditFormData({ ...editFormData, description: e.target.value })}
                    className="w-full p-3 rounded-xl border border-tf-border outline-none focus:border-tf-purple"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-2 border-t border-tf-border">
                  <button
                    type="button"
                    onClick={() => setEditJobModalOpen(false)}
                    className="px-4 py-2 border border-tf-border rounded-xl font-bold text-tf-text-secondary hover:bg-tf-bg-secondary"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={savingJob}
                    className="px-5 py-2 bg-tf-purple hover:bg-tf-purple-deep text-white font-bold rounded-xl shadow-xs transition-colors disabled:opacity-50"
                  >
                    {savingJob ? 'Saving...' : 'Save Requisition'}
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
