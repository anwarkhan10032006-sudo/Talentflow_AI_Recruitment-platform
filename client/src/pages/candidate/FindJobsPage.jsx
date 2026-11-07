import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  MapPin,
  Building,
  Briefcase,
  DollarSign,
  Calendar,
  Filter,
  Bookmark,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Clock,
  Target,
  ShieldCheck,
  GraduationCap,
  Award,
  X,
  ArrowRight,
  ExternalLink,
  ChevronDown,
  Loader2,
  Sparkles,
} from 'lucide-react';
import { candidateService } from '../../services/candidateService';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../components/ui/Toast';

export default function FindJobsPage() {
  const { user } = useAuth();
  const { addToast } = useToast();

  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedJob, setSelectedJob] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);

  // Filters state
  const [search, setSearch] = useState('');
  const [company, setCompany] = useState('');
  const [location, setLocation] = useState('');
  const [workMode, setWorkMode] = useState('All');
  const [department, setDepartment] = useState('All');
  const [jobType, setJobType] = useState('All');
  const [experience, setExperience] = useState('');
  const [salary, setSalary] = useState('');
  const [maxSalary, setMaxSalary] = useState('');
  const [deadline, setDeadline] = useState('');
  const [skills, setSkills] = useState('');

  // Application modal & candidate note
  const [applyModalOpen, setApplyModalOpen] = useState(false);
  const [candidateNote, setCandidateNote] = useState('');
  const [applying, setApplying] = useState(false);

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const params = {};
      if (search) params.search = search;
      if (company) params.company = company;
      if (location) params.location = location;
      if (workMode !== 'All') params.workMode = workMode;
      if (department !== 'All') params.department = department;
      if (jobType !== 'All') params.jobType = jobType;
      if (experience) params.experience = experience;
      if (salary) params.salary = salary;
      if (maxSalary) params.maxSalary = maxSalary;
      if (deadline) params.deadline = deadline;
      if (skills) params.skills = skills;

      const res = await candidateService.getJobs(params);
      setJobs(res.data.jobs);
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to load jobs', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchJobs();
    }, 250);
    return () => clearTimeout(timer);
  }, [search, company, location, workMode, department, jobType, experience, salary, maxSalary, deadline, skills]);

  const handleOpenDetails = async (jobId) => {
    try {
      setDetailsLoading(true);
      const res = await candidateService.getJobById(jobId);
      setSelectedJob(res.data.job);
    } catch (err) {
      addToast('Failed to load job details', 'error');
    } finally {
      setDetailsLoading(false);
    }
  };

  const handleSaveToggle = async (job) => {
    try {
      if (job.isSaved) {
        await candidateService.unsaveJob(job._id);
        addToast('Removed from saved jobs', 'info');
      } else {
        await candidateService.saveJob(job._id);
        addToast('Job saved to your shortlist!', 'success');
      }
      // Update local state
      setJobs((prev) =>
        prev.map((j) => (j._id === job._id ? { ...j, isSaved: !j.isSaved } : j))
      );
      if (selectedJob && selectedJob._id === job._id) {
        setSelectedJob((prev) => ({ ...prev, isSaved: !prev.isSaved }));
      }
    } catch (err) {
      addToast(err.response?.data?.message || 'Could not update saved job', 'error');
    }
  };

  const handleApplySubmit = async (e) => {
    e.preventDefault();
    if (!selectedJob) return;
    try {
      setApplying(true);
      const res = await candidateService.apply(selectedJob._id, candidateNote);
      addToast('Application submitted successfully!', 'success');
      setApplyModalOpen(false);
      setCandidateNote('');

      // Refresh job state
      setJobs((prev) =>
        prev.map((j) =>
          j._id === selectedJob._id
            ? { ...j, hasApplied: true, applicationStatus: 'Applied', applicantsCount: (j.applicantsCount || 0) + 1 }
            : j
        )
      );
      setSelectedJob((prev) => ({
        ...prev,
        hasApplied: true,
        applicationStatus: 'Applied',
        applicantsCount: (prev.applicantsCount || 0) + 1,
      }));
    } catch (err) {
      addToast(err.response?.data?.message || 'Application submission failed', 'error');
    } finally {
      setApplying(false);
    }
  };

  const clearFilters = () => {
    setSearch('');
    setCompany('');
    setLocation('');
    setWorkMode('All');
    setDepartment('All');
    setJobType('All');
    setExperience('');
    setSalary('');
    setMaxSalary('');
    setDeadline('');
    setSkills('');
  };

  return (
    <div className="space-y-6">
      {/* ─── HEADER & MAIN SEARCH BAR ─────────────────────────────────────── */}
      <div className="bg-white p-6 rounded-2xl border border-tf-border shadow-xs">
        <div className="max-w-3xl mb-4">
          <h1 className="text-2xl font-black text-tf-text-primary tracking-tight">Find Your Next Role</h1>
          <p className="text-xs text-tf-text-secondary mt-1">
            Discover opportunities that match your skills, experience and career goals.
          </p>
        </div>

        {/* Search input grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="relative md:col-span-1">
            <Search className="w-4 h-4 text-tf-text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Job title, keywords, or department..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-tf-border text-xs focus:ring-2 focus:ring-tf-purple/20 focus:border-tf-purple outline-none"
            />
          </div>

          <div className="relative">
            <Building className="w-4 h-4 text-tf-text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Filter by company name..."
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-tf-border text-xs focus:ring-2 focus:ring-tf-purple/20 focus:border-tf-purple outline-none"
            />
          </div>

          <div className="relative">
            <MapPin className="w-4 h-4 text-tf-text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="City or location..."
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-tf-border text-xs focus:ring-2 focus:ring-tf-purple/20 focus:border-tf-purple outline-none"
            />
          </div>
        </div>

        {/* Secondary filters row */}
        <div className="mt-4 pt-4 border-t border-tf-border/60 flex flex-wrap items-center gap-3 text-xs">
          {/* Work Mode */}
          <div className="flex items-center gap-1.5">
            <span className="font-semibold text-tf-text-muted">Work Mode:</span>
            <select
              value={workMode}
              onChange={(e) => setWorkMode(e.target.value)}
              className="px-2.5 py-1.5 rounded-lg border border-tf-border bg-white text-xs text-tf-text-secondary focus:border-tf-purple outline-none"
            >
              <option value="All">All Modes</option>
              <option value="Remote">Remote</option>
              <option value="Hybrid">Hybrid</option>
              <option value="Onsite">Onsite</option>
            </select>
          </div>

          {/* Department */}
          <div className="flex items-center gap-1.5">
            <span className="font-semibold text-tf-text-muted">Department:</span>
            <select
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="px-2.5 py-1.5 rounded-lg border border-tf-border bg-white text-xs text-tf-text-secondary focus:border-tf-purple outline-none"
            >
              <option value="All">All Departments</option>
              <option value="Core Product Engineering">Core Engineering</option>
              <option value="User Experience & Web">Web & UX</option>
              <option value="Cloud Platform & Infrastructure">Cloud & Infra</option>
              <option value="Applied AI Research">AI Research</option>
              <option value="Emerging Talent Program">Campus & Graduate</option>
            </select>
          </div>

          {/* Job Type */}
          <div className="flex items-center gap-1.5">
            <span className="font-semibold text-tf-text-muted">Job Type:</span>
            <select
              value={jobType}
              onChange={(e) => setJobType(e.target.value)}
              className="px-2.5 py-1.5 rounded-lg border border-tf-border bg-white text-xs text-tf-text-secondary focus:border-tf-purple outline-none"
            >
              <option value="All">All Types</option>
              <option value="Full-time">Full-time</option>
              <option value="Part-time">Part-time</option>
              <option value="Internship">Internship</option>
              <option value="Contract">Contract</option>
            </select>
          </div>

          {/* Min Salary */}
          <div className="flex items-center gap-1.5">
            <span className="font-semibold text-tf-text-muted">Min Salary:</span>
            <input
              type="number"
              placeholder="e.g. 10 (LPA)"
              value={salary}
              onChange={(e) => setSalary(e.target.value)}
              className="w-24 px-2 py-1.5 rounded-lg border border-tf-border text-xs focus:border-tf-purple outline-none"
            />
          </div>

          {/* Max Salary */}
          <div className="flex items-center gap-1.5">
            <span className="font-semibold text-tf-text-muted">Max Salary:</span>
            <input
              type="number"
              placeholder="e.g. 25 (LPA)"
              value={maxSalary}
              onChange={(e) => setMaxSalary(e.target.value)}
              className="w-24 px-2 py-1.5 rounded-lg border border-tf-border text-xs focus:border-tf-purple outline-none"
            />
          </div>

          {/* Deadline Filter */}
          <div className="flex items-center gap-1.5">
            <span className="font-semibold text-tf-text-muted">Closing Before:</span>
            <input
              type="date"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              className="px-2 py-1 rounded-lg border border-tf-border text-xs focus:border-tf-purple outline-none"
            />
          </div>

          {/* Skills filter */}
          <div className="flex items-center gap-1.5">
            <span className="font-semibold text-tf-text-muted">Skills:</span>
            <input
              type="text"
              placeholder="e.g. React, Python"
              value={skills}
              onChange={(e) => setSkills(e.target.value)}
              className="w-32 px-2 py-1.5 rounded-lg border border-tf-border text-xs focus:border-tf-purple outline-none"
            />
          </div>

          {(search || company || location || workMode !== 'All' || department !== 'All' || jobType !== 'All' || salary || maxSalary || deadline || skills) && (
            <button
              onClick={clearFilters}
              className="text-xs font-bold text-tf-error hover:underline ml-auto"
            >
              Reset Filters
            </button>
          )}
        </div>
      </div>

      {/* ─── JOB CARDS LIST ─────────────────────────────────────────────────── */}
      <div className="space-y-4">
        <div className="flex items-center justify-between text-xs text-tf-text-muted">
          <span>Showing {jobs.length} open position{jobs.length === 1 ? '' : 's'}</span>
          <span>Match score shown per position</span>
        </div>

        {loading ? (
          <div className="p-12 text-center bg-white rounded-2xl border border-tf-border">
            <Loader2 className="w-8 h-8 text-tf-purple animate-spin mx-auto mb-2" />
            <p className="text-xs text-tf-text-secondary">Searching open positions…</p>
          </div>
        ) : jobs.length === 0 ? (
          <div className="p-12 text-center bg-white rounded-2xl border border-tf-border">
            <Briefcase className="w-10 h-10 text-tf-text-muted mx-auto mb-3" />
            <h3 className="text-sm font-bold text-tf-text-primary">No jobs matched your filter criteria</h3>
            <p className="text-xs text-tf-text-secondary mt-1">Try broadening your keywords or removing salary restrictions.</p>
            <button
              onClick={clearFilters}
              className="mt-4 px-4 py-2 bg-tf-purple text-white text-xs font-semibold rounded-xl"
            >
              Clear All Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {jobs.map((job) => {
              const daysLeft = Math.ceil((new Date(job.closingDate) - new Date()) / (1000 * 60 * 60 * 24));
              const isExpired = !job.isAccepting;

              return (
                <div
                  key={job._id}
                  className="p-6 bg-white rounded-2xl border border-tf-border hover:border-tf-purple-border hover:shadow-md transition-all flex flex-col justify-between"
                >
                  <div>
                    {/* Top row: Company, Date badge, Save bookmark */}
                    <div className="flex items-start justify-between gap-4 mb-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-tf-purple">{job.company}</span>
                          <span className="text-xs text-tf-text-disabled">•</span>
                          <span className="text-xs text-tf-text-muted">{job.department}</span>
                        </div>
                        <h2 className="text-lg font-bold text-tf-text-primary mt-1 hover:text-tf-purple transition-colors cursor-pointer" onClick={() => handleOpenDetails(job._id)}>
                          {job.title}
                        </h2>
                      </div>

                      <div className="flex items-center gap-2">
                        {/* Bookmark Button */}
                        <button
                          onClick={() => handleSaveToggle(job)}
                          className={`p-2 rounded-xl border transition-colors ${
                            job.isSaved
                              ? 'bg-tf-soft-purple text-tf-purple border-tf-purple-border'
                              : 'border-tf-border text-tf-text-muted hover:bg-tf-bg-secondary'
                          }`}
                          title={job.isSaved ? 'Unsave job' : 'Save job to shortlist'}
                        >
                          <Bookmark className="w-4 h-4" fill={job.isSaved ? 'currentColor' : 'none'} />
                        </button>
                      </div>
                    </div>

                    {/* Metadata chips */}
                    <div className="flex flex-wrap items-center gap-3 text-xs text-tf-text-secondary my-3">
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-tf-text-muted" />
                        {job.location?.city || 'Bengaluru'} ({job.workMode})
                      </span>
                      <span>•</span>
                      <span className="flex items-center gap-1">
                        <Briefcase className="w-3.5 h-3.5 text-tf-text-muted" />
                        {job.jobType}
                      </span>
                      <span>•</span>
                      <span className="flex items-center gap-1 font-semibold text-tf-text-primary">
                        <DollarSign className="w-3.5 h-3.5 text-tf-text-muted" />
                        ₹{job.salary?.min} - {job.salary?.max} {job.salary?.period}
                      </span>
                      <span>•</span>
                      <span className="flex items-center gap-1 text-tf-text-muted">
                        <Clock className="w-3.5 h-3.5" />
                        {isExpired ? (
                          <span className="text-tf-error font-semibold">Closed</span>
                        ) : daysLeft <= 3 ? (
                          <span className="text-amber-600 font-semibold">{daysLeft} days left</span>
                        ) : (
                          <span>Closes in {daysLeft} days</span>
                        )}
                      </span>
                    </div>

                    {/* Excerpt */}
                    <p className="text-xs text-tf-text-secondary line-clamp-2 leading-relaxed mb-4">
                      {job.description}
                    </p>

                    {/* Skills pills */}
                    <div className="flex flex-wrap gap-1.5 mb-4">
                      {job.requiredSkills?.map((skill) => (
                        <span
                          key={skill}
                          className="text-[11px] font-medium px-2.5 py-1 rounded-lg bg-tf-bg-secondary text-tf-text-secondary"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Bottom action row: Match score, Eligibility, Details button, Apply button */}
                  <div className="pt-4 border-t border-tf-border/60 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      {job.matchScore !== null && job.matchScore !== undefined ? (
                        <div className="flex items-center gap-1.5 text-xs font-bold text-tf-purple bg-tf-soft-purple px-2.5 py-1 rounded-lg border border-tf-purple-border">
                          <Target className="w-3.5 h-3.5" />
                          <span>{job.matchScore}% Fit Score</span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1.5 text-xs font-semibold text-tf-text-muted bg-tf-bg-secondary px-2.5 py-1 rounded-lg border border-tf-border">
                          <Target className="w-3.5 h-3.5 text-tf-text-muted" />
                          <span>Resume Required for Fit Score</span>
                        </div>
                      )}

                      {job.eligibility && (
                        <EligibilityBadge status={job.eligibility.status} />
                      )}
                    </div>

                    <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                      <button
                        onClick={() => handleOpenDetails(job._id)}
                        className="px-4 py-2 border border-tf-border hover:bg-tf-bg-secondary text-tf-text-primary rounded-xl text-xs font-semibold transition-colors"
                      >
                        View Full Details
                      </button>

                      {job.hasApplied ? (
                        <span className="px-4 py-2 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-xl text-xs font-bold flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Applied ({job.applicationStatus})
                        </span>
                      ) : isExpired ? (
                        <button
                          disabled
                          className="px-4 py-2 bg-gray-100 text-gray-400 rounded-xl text-xs font-semibold cursor-not-allowed"
                        >
                          Applications Closed
                        </button>
                      ) : (
                        <button
                          onClick={() => {
                            setSelectedJob(job);
                            setApplyModalOpen(true);
                          }}
                          className="px-5 py-2 bg-tf-purple hover:bg-tf-purple-deep text-white rounded-xl text-xs font-bold shadow transition-all"
                        >
                          Apply Directly
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ─── DEDICATED JOB DETAILS MODAL ─────────────────────────────────────── */}
      <AnimatePresence>
        {selectedJob && !applyModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="bg-white rounded-2xl border border-tf-border shadow-2xl max-w-3xl w-full max-h-[90vh] flex flex-col overflow-hidden"
            >
              {/* Header */}
              <div className="p-6 border-b border-tf-border flex items-start justify-between gap-4 bg-tf-bg-primary/50">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-tf-purple">{selectedJob.company}</span>
                    <span className="text-xs text-tf-text-disabled">•</span>
                    <span className="text-xs text-tf-text-muted">{selectedJob.department}</span>
                  </div>
                  <h2 className="text-xl font-extrabold text-tf-text-primary mt-1">{selectedJob.title}</h2>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-tf-text-secondary mt-2">
                    <span>{selectedJob.location?.city} ({selectedJob.workMode})</span>
                    <span>•</span>
                    <span>{selectedJob.jobType}</span>
                    <span>•</span>
                    <span className="font-semibold text-tf-text-primary">
                      ₹{selectedJob.salary?.min} - {selectedJob.salary?.max} {selectedJob.salary?.period}
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => setSelectedJob(null)}
                  className="p-1.5 rounded-lg text-tf-text-muted hover:text-tf-text-primary hover:bg-tf-bg-secondary"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Scrollable details content */}
              <div className="p-6 overflow-y-auto space-y-6 text-xs text-tf-text-secondary leading-relaxed">
                {/* ── 1. Technical Skill Match Section (Independent of CGPA) ── */}
                <div className="p-4 rounded-xl bg-tf-bg-primary border border-tf-border space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-tf-text-primary text-sm flex items-center gap-1.5">
                      <Target className="w-4 h-4 text-tf-purple" />
                      Technical Skill Match
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-black bg-tf-soft-purple text-tf-purple border border-tf-purple-border">
                      {selectedJob.skillMatch?.percentage ?? selectedJob.criteriaScores?.technicalSkills ?? 0}% Match
                    </span>
                  </div>

                  {/* Progress bar */}
                  <div className="w-full bg-tf-bg-secondary rounded-full h-2 overflow-hidden border border-tf-border">
                    <div
                      className="bg-tf-purple h-2 rounded-full transition-all duration-500"
                      style={{ width: `${selectedJob.skillMatch?.percentage ?? selectedJob.criteriaScores?.technicalSkills ?? 0}%` }}
                    />
                  </div>

                  {/* Matched vs Missing skills */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    <div>
                      <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider block mb-1">
                        Matched Skills ({selectedJob.matchedSkills?.length || 0})
                      </span>
                      <div className="flex flex-wrap gap-1">
                        {selectedJob.matchedSkills && selectedJob.matchedSkills.length > 0 ? (
                          selectedJob.matchedSkills.map((s, idx) => (
                            <span key={idx} className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10px] font-semibold flex items-center gap-1">
                              <CheckCircle2 className="w-3 h-3 text-emerald-600" /> {s}
                            </span>
                          ))
                        ) : (
                          <span className="text-[10px] text-tf-text-muted italic">None yet evidenced in active resume</span>
                        )}
                      </div>
                    </div>

                    <div>
                      <span className="text-[10px] font-bold text-amber-700 uppercase tracking-wider block mb-1">
                        Skills Not Evidenced ({selectedJob.missingSkills?.length || 0})
                      </span>
                      <div className="flex flex-wrap gap-1">
                        {selectedJob.missingSkills && selectedJob.missingSkills.length > 0 ? (
                          selectedJob.missingSkills.map((s, idx) => (
                            <span key={idx} className="px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 border border-amber-200 text-[10px] font-semibold flex items-center gap-1">
                              <AlertCircle className="w-3 h-3 text-amber-600" /> {s}
                            </span>
                          ))
                        ) : (
                          <span className="text-[10px] text-emerald-600 font-semibold">All required skills evidenced!</span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* ── 2. Academic Screening Section (Non-blocking Recruiter Preference) ── */}
                <div className="p-4 rounded-xl bg-tf-bg-primary border border-tf-border space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-tf-text-primary text-sm flex items-center gap-1.5">
                      <GraduationCap className="w-4 h-4 text-tf-purple" />
                      Academic Screening
                    </span>
                    {selectedJob.academicScreening && (
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                        selectedJob.academicScreening.academicEligibilityStatus === 'Meets Requirement'
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                          : selectedJob.academicScreening.academicEligibilityStatus === 'Below Requirement'
                          ? 'bg-amber-50 text-amber-800 border-amber-200'
                          : selectedJob.academicScreening.academicEligibilityStatus === 'Needs Verification'
                          ? 'bg-purple-50 text-purple-800 border-purple-200'
                          : 'bg-blue-50 text-blue-800 border-blue-200'
                      }`}>
                        {selectedJob.academicScreening.academicEligibilityStatus}
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-[11px]">
                    <div className="p-2.5 bg-white border border-tf-border rounded-lg">
                      <span className="text-tf-text-muted block text-[10px]">Resume CGPA / GPA</span>
                      <span className="font-bold text-tf-text-primary">
                        {selectedJob.academicScreening?.rawAcademicGrade || (selectedJob.academicScreening?.cgpaValue ? `${selectedJob.academicScreening.cgpaValue}/${selectedJob.academicScreening.cgpaScale}` : 'Not Mentioned')}
                      </span>
                    </div>

                    <div className="p-2.5 bg-white border border-tf-border rounded-lg">
                      <span className="text-tf-text-muted block text-[10px]">Role Requirement</span>
                      <span className="font-bold text-tf-text-primary">
                        {selectedJob.minCGPA ? `${selectedJob.minCGPA} / ${selectedJob.cgpaScale || '10.0'}` : 'Not Required'}
                        <span className="text-[10px] font-normal text-tf-text-muted ml-1">
                          ({selectedJob.cgpaRequirementMode || 'preferred'})
                        </span>
                      </span>
                    </div>

                    <div className="p-2.5 bg-white border border-tf-border rounded-lg col-span-2 sm:col-span-1">
                      <span className="text-tf-text-muted block text-[10px]">Candidate Degree / Branch</span>
                      <span className="font-bold text-tf-text-primary truncate block">
                        {selectedJob.academicScreening?.degree || 'Degree'} {selectedJob.academicScreening?.branch ? `(${selectedJob.academicScreening.branch})` : ''}
                      </span>
                    </div>
                  </div>

                  {/* Contextual Encouragement Message */}
                  {selectedJob.academicScreening?.message && (
                    <div className={`p-2.5 rounded-lg text-[11px] leading-relaxed flex items-start gap-2 ${
                      selectedJob.academicScreening.academicEligibilityStatus === 'Meets Requirement'
                        ? 'bg-emerald-50/70 border border-emerald-200/60 text-emerald-900'
                        : 'bg-indigo-50/70 border border-indigo-200/60 text-indigo-900'
                    }`}>
                      <Sparkles className="w-4 h-4 text-tf-purple shrink-0 mt-0.5" />
                      <span>{selectedJob.academicScreening.message}</span>
                    </div>
                  )}
                </div>

                {/* ── 3. Non-Academic Eligibility (Branch, Backlogs, Experience) ── */}
                {selectedJob.eligibility?.details && (
                  <div className="p-3 rounded-xl bg-tf-bg-secondary/40 border border-tf-border space-y-2">
                    <span className="text-[10px] uppercase font-bold text-tf-text-muted block">
                      Non-Academic Eligibility Check
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                      {selectedJob.eligibility.details.map((d, i) => (
                        <div
                          key={i}
                          className={`text-[11px] p-2 rounded-lg font-medium ${
                            d.startsWith('✓')
                              ? 'bg-emerald-50 text-emerald-800'
                              : d.startsWith('✗')
                              ? 'bg-red-50 text-red-800'
                              : 'bg-amber-50 text-amber-800'
                          }`}
                        >
                          {d}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* ── Key Dates & Timeline ── */}
                <div className="grid grid-cols-3 gap-3 p-3 rounded-xl bg-tf-bg-secondary/50 border border-tf-border text-center">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-tf-text-muted">Opening Date</span>
                    <p className="font-semibold text-tf-text-primary mt-0.5">
                      {new Date(selectedJob.openingDate).toLocaleDateString()}
                    </p>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-tf-text-muted">Closing Date</span>
                    <p className="font-semibold text-tf-text-primary mt-0.5">
                      {new Date(selectedJob.closingDate).toLocaleDateString()}
                    </p>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-tf-text-muted">Expected Joining</span>
                    <p className="font-semibold text-tf-text-primary mt-0.5">
                      {selectedJob.expectedJoiningDate
                        ? new Date(selectedJob.expectedJoiningDate).toLocaleDateString()
                        : 'Immediate'}
                    </p>
                  </div>
                </div>

                {/* ── Full Description ── */}
                <div>
                  <h4 className="text-sm font-bold text-tf-text-primary mb-1.5">Role Overview</h4>
                  <p className="whitespace-pre-line">{selectedJob.description}</p>
                </div>

                {/* ── Responsibilities ── */}
                {selectedJob.responsibilities?.length > 0 && (
                  <div>
                    <h4 className="text-sm font-bold text-tf-text-primary mb-1.5">Key Responsibilities</h4>
                    <ul className="list-disc list-inside space-y-1">
                      {selectedJob.responsibilities.map((r, i) => (
                        <li key={i}>{r}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* ── Skills & Requirements ── */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <h4 className="text-sm font-bold text-tf-text-primary mb-1.5">Required Technical Skills</h4>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedJob.requiredSkills?.map((s) => (
                        <span key={s} className="px-2.5 py-1 rounded-md bg-tf-soft-purple text-tf-purple font-semibold text-[11px]">
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                  {selectedJob.preferredSkills?.length > 0 && (
                    <div>
                      <h4 className="text-sm font-bold text-tf-text-primary mb-1.5">Preferred Skills</h4>
                      <div className="flex flex-wrap gap-1.5">
                        {selectedJob.preferredSkills.map((s) => (
                          <span key={s} className="px-2.5 py-1 rounded-md bg-tf-bg-secondary text-tf-text-secondary font-medium text-[11px]">
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* ── Academic Eligibility Criteria ── */}
                <div>
                  <h4 className="text-sm font-bold text-tf-text-primary mb-2">Eligibility Criteria</h4>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
                    <div className="p-2.5 bg-white border border-tf-border rounded-lg">
                      <span className="text-tf-text-muted block text-[10px]">Min CGPA</span>
                      <span className="font-bold text-tf-text-primary">{selectedJob.minCGPA || 'None'}</span>
                    </div>
                    <div className="p-2.5 bg-white border border-tf-border rounded-lg">
                      <span className="text-tf-text-muted block text-[10px]">Max Backlogs</span>
                      <span className="font-bold text-tf-text-primary">{selectedJob.maxBacklogs ?? 'Any'}</span>
                    </div>
                    <div className="p-2.5 bg-white border border-tf-border rounded-lg">
                      <span className="text-tf-text-muted block text-[10px]">Experience</span>
                      <span className="font-bold text-tf-text-primary">{selectedJob.minExperience} - {selectedJob.maxExperience} yrs</span>
                    </div>
                    <div className="p-2.5 bg-white border border-tf-border rounded-lg">
                      <span className="text-tf-text-muted block text-[10px]">Total Applicants</span>
                      <span className="font-bold text-tf-text-primary">{selectedJob.applicantsCount || 0} candidates</span>
                    </div>
                  </div>
                  {selectedJob.eligibleBranches?.length > 0 && (
                    <p className="text-[11px] text-tf-text-muted mt-2">
                      <strong>Eligible Branches:</strong> {selectedJob.eligibleBranches.join(', ')}
                    </p>
                  )}
                </div>
              </div>

              {/* Footer action bar */}
              <div className="p-4 border-t border-tf-border bg-white flex items-center justify-between">
                <button
                  onClick={() => handleSaveToggle(selectedJob)}
                  className={`px-4 py-2 border rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                    selectedJob.isSaved
                      ? 'bg-tf-soft-purple text-tf-purple border-tf-purple-border'
                      : 'border-tf-border hover:bg-tf-bg-secondary'
                  }`}
                >
                  <Bookmark className="w-3.5 h-3.5" fill={selectedJob.isSaved ? 'currentColor' : 'none'} />
                  <span>{selectedJob.isSaved ? 'Saved in Shortlist' : 'Save Requisition'}</span>
                </button>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setSelectedJob(null)}
                    className="px-4 py-2 border border-tf-border hover:bg-tf-bg-secondary text-xs font-semibold rounded-xl"
                  >
                    Close
                  </button>

                  {selectedJob.hasApplied ? (
                    <span className="px-5 py-2 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-xl text-xs font-bold flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4" />
                      Already Applied ({selectedJob.applicationStatus})
                    </span>
                  ) : !selectedJob.isAccepting ? (
                    <button disabled className="px-5 py-2 bg-gray-100 text-gray-400 rounded-xl text-xs font-semibold">
                      Applications Closed
                    </button>
                  ) : selectedJob.eligibility?.status === 'Not Eligible' ? (
                    <div className="flex flex-col items-end gap-1">
                      <button disabled className="px-5 py-2 bg-red-50 text-red-400 border border-red-200 rounded-xl text-xs font-semibold cursor-not-allowed">
                        Not Eligible to Apply
                      </button>
                      <span className="text-[10px] text-red-500">You do not meet the eligibility criteria for this position.</span>
                    </div>
                  ) : (
                    <button
                      onClick={() => setApplyModalOpen(true)}
                      className="px-6 py-2 bg-tf-purple hover:bg-tf-purple-deep text-white font-bold text-xs rounded-xl shadow transition-all"
                    >
                      Apply Now
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ─── DIRECT APPLICATION CONFIRMATION MODAL ───────────────────────────── */}
      <AnimatePresence>
        {applyModalOpen && selectedJob && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl border border-tf-border shadow-2xl max-w-md w-full p-6 relative"
            >
              <h3 className="text-base font-bold text-tf-text-primary">Confirm Your Application</h3>
              <p className="text-xs text-tf-text-secondary mt-1">
                You are applying for <strong>{selectedJob.title}</strong> at <strong>{selectedJob.company}</strong>.
              </p>

              <form onSubmit={handleApplySubmit} className="mt-4 space-y-3.5">
                <div>
                  <label className="block text-xs font-semibold text-tf-text-primary mb-1">
                    Candidate Note to Recruiter (Optional)
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Highlight your key achievements or why you are a great fit..."
                    value={candidateNote}
                    onChange={(e) => setCandidateNote(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-tf-border text-xs focus:ring-2 focus:ring-tf-purple/20 focus:border-tf-purple outline-none resize-none"
                  />
                </div>

                <div className="p-3 rounded-xl bg-tf-bg-secondary text-xs text-tf-text-secondary space-y-1">
                  <div className="flex justify-between">
                    <span>Active Profile:</span>
                    <strong className="text-tf-text-primary">{user?.fullName}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span>Fit Score:</span>
                    <strong className="text-tf-purple">{selectedJob.matchScore ? `${selectedJob.matchScore}%` : 'Resume Required'}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span>Resume Version:</span>
                    <strong className="text-tf-text-primary">Active Version Submitted</strong>
                  </div>
                </div>

                <div className="pt-2 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setApplyModalOpen(false)}
                    className="px-4 py-2 border border-tf-border rounded-xl text-xs font-semibold text-tf-text-secondary hover:bg-tf-bg-secondary"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={applying}
                    className="px-5 py-2 bg-tf-purple hover:bg-tf-purple-deep text-white font-bold text-xs rounded-xl shadow flex items-center gap-1.5 disabled:opacity-60"
                  >
                    {applying ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null}
                    <span>Submit Application</span>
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

function EligibilityBadge({ status }) {
  if (status === 'Eligible') {
    return (
      <span className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1">
        <ShieldCheck className="w-3.5 h-3.5" />
        Eligible
      </span>
    );
  }
  if (status === 'Not Eligible') {
    return (
      <span className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-red-50 text-red-700 border border-red-200 flex items-center gap-1">
        <AlertCircle className="w-3.5 h-3.5" />
        Ineligible
      </span>
    );
  }
  return (
    <span className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-amber-50 text-amber-700 border border-amber-200 flex items-center gap-1">
      <HelpCircle className="w-3.5 h-3.5" />
      Info Missing
    </span>
  );
}
