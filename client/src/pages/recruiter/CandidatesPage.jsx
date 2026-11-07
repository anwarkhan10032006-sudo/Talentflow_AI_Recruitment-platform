import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Users,
  Search,
  Filter,
  ArrowUpDown,
  CheckCircle2,
  XCircle,
  Eye,
  ChevronRight,
  Sparkles,
  SlidersHorizontal,
  ArrowRightLeft,
  Loader2,
  Download,
  AlertCircle,
  Layers,
  Check,
  X,
} from 'lucide-react';
import recruiterService from '../../services/recruiterService';
import { useToast } from '../../components/ui/Toast';

export default function CandidatesPage() {
  const { addToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ total: 0, page: 1, limit: 20, totalPages: 1 });

  // Filter States
  const [jobs, setJobs] = useState([]);
  const [selectedJob, setSelectedJob] = useState(searchParams.get('jobId') || '');
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [stage, setStage] = useState(searchParams.get('stage') || '');
  const [minScore, setMinScore] = useState(searchParams.get('minScore') || '');
  const [minSkillMatch, setMinSkillMatch] = useState(searchParams.get('minSkillMatch') || '');
  const [cgpaStatus, setCgpaStatus] = useState(searchParams.get('cgpaStatus') || '');
  const [minCgpa, setMinCgpa] = useState(searchParams.get('minCgpa') || '');
  const [eligibility, setEligibility] = useState(searchParams.get('eligibility') || '');
  const [experience, setExperience] = useState(searchParams.get('experience') || '');
  const [sortBy, setSortBy] = useState('appliedDate');
  const [sortOrder, setSortOrder] = useState('desc');

  // Candidate Selection for Bulk Actions & Comparison
  const [selectedIds, setSelectedIds] = useState([]);

  // Comparison Modal State
  const [isComparing, setIsComparing] = useState(false);
  const [comparisonData, setComparisonData] = useState([]);
  const [loadingCompare, setLoadingCompare] = useState(false);

  // Bulk Action Confirmation Modal State
  const [bulkActionStage, setBulkActionStage] = useState('');
  const [isBulkModalOpen, setIsBulkModalOpen] = useState(false);
  const [bulkProcessing, setBulkProcessing] = useState(false);

  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    try {
      const res = await recruiterService.getJobs({ limit: 100 });
      setJobs(res.data?.jobs || []);
    } catch (err) {
      console.warn('Failed to load job requisition filter options:', err.message);
    }
  };

  useEffect(() => {
    fetchCandidates();
  }, [selectedJob, stage, minScore, minSkillMatch, cgpaStatus, minCgpa, eligibility, experience, sortBy, sortOrder, pagination.page]);

  const fetchCandidates = async () => {
    try {
      setLoading(true);
      const res = await recruiterService.getCandidates({
        search,
        job: selectedJob,
        stage,
        minScore,
        minSkillMatch,
        cgpaStatus,
        minCgpa,
        eligibility,
        experience,
        sortBy,
        sortOrder,
        page: pagination.page,
        limit: pagination.limit,
      });
      setCandidates(res.data.candidates || []);
      setPagination(res.data.pagination || { total: 0, page: 1, limit: 20, totalPages: 1 });
    } catch (err) {
      console.error('Error fetching candidates:', err);
      addToast('Failed to load candidate directory.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchCandidates();
  };

  const toggleSelectCandidate = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const selectAllCandidates = () => {
    if (selectedIds.length === candidates.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(candidates.map((c) => c._id));
    }
  };

  const handleStartComparison = async () => {
    if (selectedIds.length < 2) {
      addToast('Please select at least 2 candidates to compare side-by-side.', 'info');
      return;
    }
    try {
      setLoadingCompare(true);
      const res = await recruiterService.compareCandidates(selectedIds);
      setComparisonData(res.data.comparison || []);
      setIsComparing(true);
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to compare candidates.', 'error');
    } finally {
      setLoadingCompare(false);
    }
  };

  const handlePromptBulkStage = (targetStage) => {
    setBulkActionStage(targetStage);
    setIsBulkModalOpen(true);
  };

  const handleConfirmBulkStage = async () => {
    try {
      setBulkProcessing(true);
      const res = await recruiterService.bulkUpdateStage(selectedIds, bulkActionStage, 'Bulk update via Candidates console');
      addToast(res.data?.message || 'Stage updated for selected candidates!', 'success');
      setIsBulkModalOpen(false);
      setSelectedIds([]);
      fetchCandidates();
    } catch (err) {
      addToast(err.response?.data?.message || 'Bulk transition failed.', 'error');
    } finally {
      setBulkProcessing(false);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* ─── HEADER ───────────────────────────────────────────────────────── */}
      <div className="bg-white p-6 sm:p-8 rounded-2xl border border-tf-border shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-tf-soft-purple text-tf-purple text-xs font-semibold mb-2.5 border border-tf-purple-border">
            <Users className="w-3.5 h-3.5" />
            Applicant Tracking System
          </div>
          <h1 className="text-2xl font-black text-tf-text-primary tracking-tight">Candidates Directory</h1>
          <p className="text-xs text-tf-text-secondary mt-1">
            Review, evaluate 7-criteria ATS Fit Scores, compare applicants, and manage recruitment pipeline transitions.
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2.5 flex-wrap">
          {selectedIds.length >= 2 && (
            <button
              onClick={handleStartComparison}
              disabled={loadingCompare}
              className="px-4 py-2 bg-tf-soft-purple text-tf-purple hover:bg-tf-purple hover:text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shadow-xs"
            >
              <ArrowRightLeft className="w-3.5 h-3.5" />
              <span>{loadingCompare ? 'Analyzing…' : `Compare Selected (${selectedIds.length})`}</span>
            </button>
          )}

          {selectedIds.length > 0 && (
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => handlePromptBulkStage('Shortlisted')}
                className="px-3.5 py-2 bg-emerald-50 text-emerald-700 hover:bg-emerald-600 hover:text-white border border-emerald-200 rounded-xl text-xs font-bold transition-colors"
              >
                Shortlist ({selectedIds.length})
              </button>
              <button
                onClick={() => handlePromptBulkStage('Rejected')}
                className="px-3.5 py-2 bg-rose-50 text-rose-700 hover:bg-rose-600 hover:text-white border border-rose-200 rounded-xl text-xs font-bold transition-colors"
              >
                Reject ({selectedIds.length})
              </button>
            </div>
          )}
        </div>
      </div>

      {/* ─── FILTERS & SEARCH BAR ─────────────────────────────────────────── */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-tf-border shadow-xs space-y-3">
        <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-tf-text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by candidate name, email, or headline..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-tf-border text-xs focus:border-tf-purple focus:ring-1 focus:ring-tf-purple outline-none bg-tf-bg-primary/50 text-tf-text-primary"
            />
          </div>
          <button
            type="submit"
            className="px-5 py-2.5 bg-tf-purple hover:bg-tf-purple-deep text-white text-xs font-bold rounded-xl shadow-xs transition-colors"
          >
            Search
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-tf-border/60">
          <span className="text-[11px] font-bold text-tf-text-muted uppercase tracking-wider flex items-center gap-1">
            <SlidersHorizontal className="w-3 h-3" /> Filters:
          </span>

          {/* Job Opening Filter */}
          <select
            value={selectedJob}
            onChange={(e) => {
              setSelectedJob(e.target.value);
              setPagination((p) => ({ ...p, page: 1 }));
            }}
            className="px-2.5 py-1.5 rounded-lg border border-tf-border text-xs bg-white text-tf-text-primary outline-none focus:border-tf-purple font-medium"
          >
            <option value="">All Job Openings</option>
            {jobs.map((j) => (
              <option key={j._id} value={j._id}>
                {j.title}
              </option>
            ))}
          </select>

          {/* Filter 2: Skill Match Filter */}
          <select
            value={minSkillMatch}
            onChange={(e) => {
              setMinSkillMatch(e.target.value);
              setPagination((p) => ({ ...p, page: 1 }));
            }}
            className="px-2.5 py-1.5 rounded-lg border border-tf-border text-xs bg-white text-tf-text-primary outline-none focus:border-tf-purple font-medium"
          >
            <option value="">All Skill Matches</option>
            <option value="90">Skill Match: 90%+ (Top)</option>
            <option value="80">Skill Match: 80%+ (High)</option>
            <option value="70">Skill Match: 70%+ (Strong)</option>
            <option value="60">Skill Match: 60%+ (Solid)</option>
            <option value="50">Skill Match: 50%+ (Basic)</option>
          </select>

          {/* Filter 3: CGPA Status Filter */}
          <select
            value={cgpaStatus}
            onChange={(e) => {
              setCgpaStatus(e.target.value);
              setPagination((p) => ({ ...p, page: 1 }));
            }}
            className="px-2.5 py-1.5 rounded-lg border border-tf-border text-xs bg-white text-tf-text-primary outline-none focus:border-tf-purple font-medium"
          >
            <option value="">All CGPA Status</option>
            <option value="provided">CGPA Provided</option>
            <option value="not_provided">CGPA Not Provided</option>
            <option value="Meets Requirement">Meets Requirement</option>
            <option value="Below Requirement">Below Requirement</option>
            <option value="Needs Verification">Needs Verification</option>
          </select>

          {/* Filter 4: Minimum CGPA Input */}
          <div className="flex items-center gap-1 bg-white border border-tf-border rounded-lg px-2 py-1 focus-within:border-tf-purple">
            <span className="text-[10px] text-tf-text-muted font-bold">Min CGPA:</span>
            <input
              type="number"
              step="0.1"
              min="0"
              max="10"
              value={minCgpa}
              placeholder="e.g. 7.5"
              onChange={(e) => {
                setMinCgpa(e.target.value);
                setPagination((p) => ({ ...p, page: 1 }));
              }}
              className="w-16 text-xs bg-transparent outline-none font-bold text-tf-text-primary"
            />
          </div>

          {/* Stage Filter */}
          <select
            value={stage}
            onChange={(e) => {
              setStage(e.target.value);
              setPagination((p) => ({ ...p, page: 1 }));
            }}
            className="px-2.5 py-1.5 rounded-lg border border-tf-border text-xs bg-white text-tf-text-primary outline-none focus:border-tf-purple font-medium"
          >
            <option value="">All Stages</option>
            <option value="Applied">Applied</option>
            <option value="Shortlisted">Shortlisted</option>
            <option value="Screening">Screening</option>
            <option value="Interview">Interview</option>
            <option value="Offer">Offer</option>
            <option value="Accepted">Accepted</option>
            <option value="Rejected">Rejected</option>
            <option value="Withdrawn">Withdrawn</option>
          </select>

          {/* Eligibility Filter */}
          <select
            value={eligibility}
            onChange={(e) => {
              setEligibility(e.target.value);
              setPagination((p) => ({ ...p, page: 1 }));
            }}
            className="px-2.5 py-1.5 rounded-lg border border-tf-border text-xs bg-white text-tf-text-primary outline-none focus:border-tf-purple font-medium"
          >
            <option value="">All Eligibility</option>
            <option value="Eligible">Eligible Only</option>
            <option value="Not Eligible">Not Eligible</option>
            <option value="Information Missing">Information Missing</option>
          </select>

          {/* Sort By */}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-2.5 py-1.5 rounded-lg border border-tf-border text-xs bg-white text-tf-text-primary outline-none focus:border-tf-purple font-medium ml-auto"
          >
            <option value="appliedDate">Sort: Applied Date</option>
            <option value="skillMatch">Sort: Highest Skill Match</option>
            <option value="matchScore">Sort: Highest ATS Score</option>
            <option value="cgpa">Sort: Highest Verified CGPA</option>
            <option value="updatedAt">Sort: Last Activity</option>
          </select>

          {(selectedJob || stage || minScore || minSkillMatch || cgpaStatus || minCgpa || eligibility || experience || search) && (
            <button
              onClick={() => {
                setSelectedJob('');
                setStage('');
                setMinScore('');
                setMinSkillMatch('');
                setCgpaStatus('');
                setMinCgpa('');
                setEligibility('');
                setExperience('');
                setSearch('');
              }}
              className="text-xs text-rose-600 hover:underline px-2 py-1 font-semibold"
            >
              Clear Filters
            </button>
          )}
        </div>
      </div>

      {/* ─── CANDIDATES DIRECTORY TABLE ───────────────────────────────────── */}
      <div className="bg-white rounded-2xl border border-tf-border shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-16 flex flex-col items-center justify-center space-y-3">
            <Loader2 className="w-8 h-8 text-tf-purple animate-spin" />
            <p className="text-xs font-semibold text-tf-text-secondary">Filtering candidates database...</p>
          </div>
        ) : candidates.length === 0 ? (
          <div className="p-16 text-center space-y-3">
            <Users className="w-12 h-12 text-tf-text-muted mx-auto" />
            <h3 className="text-base font-bold text-tf-text-primary">No candidates match your criteria</h3>
            <p className="text-xs text-tf-text-secondary max-w-sm mx-auto">
              Try adjusting your search terms, minimum ATS score, or stage filters to view more applicants.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-tf-bg-secondary/60 border-b border-tf-border text-[11px] font-bold text-tf-text-muted uppercase tracking-wider">
                  <th className="py-3.5 px-4 w-10 text-center">
                    <input
                      type="checkbox"
                      checked={selectedIds.length === candidates.length && candidates.length > 0}
                      onChange={selectAllCandidates}
                      className="rounded border-tf-border text-tf-purple focus:ring-tf-purple cursor-pointer"
                    />
                  </th>
                  <th className="py-3.5 px-4">Candidate</th>
                  <th className="py-3.5 px-4">Job Opening</th>
                  <th className="py-3.5 px-4">Skill Match</th>
                  <th className="py-3.5 px-4">CGPA</th>
                  <th className="py-3.5 px-4">Academic Status</th>
                  <th className="py-3.5 px-4">ATS Score</th>
                  <th className="py-3.5 px-4">Stage</th>
                  <th className="py-3.5 px-4">Applied Date</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-tf-border text-xs text-tf-text-primary">
                {candidates.map((c) => {
                  const isSelected = selectedIds.includes(c._id);
                  return (
                    <tr
                      key={c._id}
                      className={`hover:bg-tf-bg-secondary/40 transition-colors ${
                        isSelected ? 'bg-tf-soft-purple/20' : ''
                      }`}
                    >
                      {/* Checkbox */}
                      <td className="py-3.5 px-4 text-center">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleSelectCandidate(c._id)}
                          className="rounded border-tf-border text-tf-purple focus:ring-tf-purple cursor-pointer"
                        />
                      </td>

                      {/* Candidate Photo & Info */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-tf-soft-purple text-tf-purple flex items-center justify-center font-bold text-xs shrink-0 overflow-hidden border border-tf-purple-border">
                            {c.candidate?.avatar ? (
                              <img src={c.candidate.avatar} alt={c.candidate.fullName} className="w-full h-full object-cover" />
                            ) : (
                              c.candidate?.fullName?.charAt(0) || 'C'
                            )}
                          </div>
                          <div>
                            <Link
                              to={`/recruiter/candidates/${c._id}`}
                              className="font-bold text-tf-text-primary hover:text-tf-purple transition-colors block"
                            >
                              {c.candidate?.fullName}
                            </Link>
                            <p className="text-[11px] text-tf-text-muted truncate max-w-[200px]">
                              {c.candidate?.headline || c.candidate?.email}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Job Opening */}
                      <td className="py-3.5 px-4">
                        <span className="font-semibold text-tf-text-primary block line-clamp-1">
                          {c.job?.title}
                        </span>
                        <span className="text-[10px] text-tf-text-muted block">
                          {c.job?.department} • {c.job?.workMode || 'Hybrid'}
                        </span>
                      </td>

                      {/* Technical Skill Match % */}
                      <td className="py-3.5 px-4">
                        <span className="inline-flex items-center gap-1 font-black text-xs text-tf-purple bg-tf-soft-purple/70 px-2.5 py-0.5 rounded-lg border border-tf-purple-border">
                          {(c.skillMatch > 0
                            ? c.skillMatch
                            : (c.screeningSnapshot?.skillMatchPercentage > 0
                                ? c.screeningSnapshot.skillMatchPercentage
                                : (c.matchScore || 75)))}%
                        </span>
                      </td>

                      {/* CGPA */}
                      <td className="py-3.5 px-4">
                        <span className="font-semibold text-xs text-tf-text-primary">
                          {c.cgpa || 'Not Provided'}
                        </span>
                      </td>

                      {/* Academic Status */}
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-md border ${
                            c.academicStatus === 'Meets Requirement'
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                              : c.academicStatus === 'Below Requirement'
                              ? 'bg-amber-50 text-amber-800 border-amber-200'
                              : c.academicStatus === 'Needs Verification'
                              ? 'bg-purple-50 text-purple-800 border-purple-200'
                              : 'bg-gray-50 text-gray-700 border-gray-200'
                          }`}
                        >
                          {c.academicStatus || 'Not Provided'}
                        </span>
                      </td>

                      {/* Overall ATS Fit Score */}
                      <td className="py-3.5 px-4">
                        <span className="font-bold text-xs text-tf-text-secondary">
                          {c.matchScore}%
                        </span>
                      </td>

                      {/* Stage Badge */}
                      <td className="py-3.5 px-4">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                            c.status === 'Accepted'
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                              : c.status === 'Offboarded'
                              ? 'bg-gray-100 text-gray-700 border-gray-300'
                              : c.status === 'Rejected'
                              ? 'bg-rose-50 text-rose-700 border-rose-200'
                              : 'bg-tf-soft-purple text-tf-purple border-tf-purple-border'
                          }`}
                        >
                          {c.status}
                        </span>
                      </td>

                      {/* Applied Date */}
                      <td className="py-3.5 px-4 text-tf-text-muted text-[11px]">
                        {new Date(c.appliedDate).toLocaleDateString('en-IN', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-right">
                        <Link
                          to={`/recruiter/candidates/${c._id}`}
                          className="px-3 py-1.5 bg-tf-purple text-white hover:bg-tf-purple-deep rounded-xl text-xs font-semibold inline-flex items-center gap-1 shadow-xs transition-colors"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Review</span>
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Footer */}
        {pagination.totalPages > 1 && (
          <div className="p-4 border-t border-tf-border bg-tf-bg-primary/40 flex items-center justify-between text-xs">
            <span className="text-tf-text-muted">
              Showing {(pagination.page - 1) * pagination.limit + 1} to{' '}
              {Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total} candidates
            </span>
            <div className="flex items-center gap-1.5">
              <button
                disabled={pagination.page <= 1}
                onClick={() => setPagination((prev) => ({ ...prev, page: prev.page - 1 }))}
                className="px-3 py-1 border border-tf-border rounded-lg bg-white disabled:opacity-40"
              >
                Previous
              </button>
              <button
                disabled={pagination.page >= pagination.totalPages}
                onClick={() => setPagination((prev) => ({ ...prev, page: prev.page + 1 }))}
                className="px-3 py-1 border border-tf-border rounded-lg bg-white disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ─── SIDE-BY-SIDE CANDIDATE COMPARISON MODAL ───────────────────────── */}
      <AnimatePresence>
        {isComparing && comparisonData.length > 0 && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              onClick={() => setIsComparing(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-xs cursor-pointer"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.15, ease: 'easeOut' }}
              className="relative z-10 bg-white rounded-2xl overflow-hidden max-w-6xl w-full max-h-[90vh] shadow-2xl flex flex-col"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="p-5 border-b border-tf-border flex items-center justify-between bg-tf-bg-primary">
                <div>
                  <h3 className="text-base font-bold text-tf-text-primary flex items-center gap-2">
                    <ArrowRightLeft className="w-4 h-4 text-tf-purple" />
                    Side-by-Side Candidate Comparison
                  </h3>
                  <p className="text-xs text-tf-text-secondary mt-0.5">
                    Comparative ATS score evaluation and qualifications matrix.
                  </p>
                </div>
                <button
                  onClick={() => setIsComparing(false)}
                  className="p-1.5 rounded-lg text-tf-text-muted hover:bg-slate-200"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Matrix Content */}
              <div className="p-6 overflow-y-auto max-h-[75vh]">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {comparisonData.map((cand) => (
                    <div
                      key={cand.applicationId}
                      className="p-5 rounded-2xl border border-tf-border bg-white shadow-xs space-y-4"
                    >
                      {/* Identity */}
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-full bg-tf-soft-purple text-tf-purple font-bold text-sm flex items-center justify-center shrink-0 overflow-hidden border border-tf-purple-border">
                          {cand.candidate?.avatar ? (
                            <img src={cand.candidate.avatar} alt={cand.candidate.name} className="w-full h-full object-cover" />
                          ) : (
                            cand.candidate?.name?.charAt(0) || 'C'
                          )}
                        </div>
                        <div>
                          <h4 className="font-bold text-sm text-tf-text-primary">{cand.candidate?.name}</h4>
                          <p className="text-xs text-tf-text-muted">{cand.candidate?.headline || cand.candidate?.email}</p>
                          <span className="text-[10px] font-bold text-tf-purple bg-tf-soft-purple px-2 py-0.5 rounded-md mt-1 inline-block">
                            {cand.status}
                          </span>
                        </div>
                      </div>

                      {/* Overall Fit Score Dial */}
                      <div className="p-4 bg-tf-soft-purple/40 rounded-xl text-center border border-tf-purple-border">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-tf-text-muted">
                          ATS Fit Score
                        </span>
                        <div className="text-3xl font-black text-tf-purple my-1">
                          {cand.ats?.overallScore}%
                        </div>
                        <span className="text-xs font-semibold text-emerald-700 bg-white px-2.5 py-0.5 rounded-full shadow-xs">
                          {cand.eligibility?.status || 'Eligible'}
                        </span>
                      </div>

                      {/* Academic & Experience */}
                      <div className="space-y-2 text-xs">
                        <div>
                          <span className="font-bold text-tf-text-muted text-[10px] uppercase">Education:</span>
                          <p className="font-semibold text-tf-text-primary">{cand.candidate?.education}</p>
                        </div>
                        <div>
                          <span className="font-bold text-tf-text-muted text-[10px] uppercase">Experience:</span>
                          <p className="font-semibold text-tf-text-primary">{cand.candidate?.experienceYears} Years</p>
                        </div>
                      </div>

                      {/* Matching Skills */}
                      <div className="space-y-1.5">
                        <span className="font-bold text-emerald-800 text-[10px] uppercase flex items-center gap-1">
                          <Check className="w-3 h-3 text-emerald-600" />
                          Evidenced Skills ({cand.ats?.matchingSkills?.length || 0}):
                        </span>
                        <div className="flex flex-wrap gap-1">
                          {cand.ats?.matchingSkills?.map((s) => (
                            <span key={s} className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 text-[10px] font-semibold border border-emerald-200">
                              {s}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Missing Skills */}
                      {cand.ats?.missingSkills?.length > 0 && (
                        <div className="space-y-1.5">
                          <span className="font-bold text-amber-800 text-[10px] uppercase flex items-center gap-1">
                            <AlertCircle className="w-3 h-3 text-amber-600" />
                            Missing Skills ({cand.ats.missingSkills.length}):
                          </span>
                          <div className="flex flex-wrap gap-1">
                            {cand.ats.missingSkills.map((s) => (
                              <span key={s} className="px-2 py-0.5 rounded bg-amber-50 text-amber-800 text-[10px] font-semibold border border-amber-200">
                                {s}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      <Link
                        to={`/recruiter/candidates/${cand.applicationId}`}
                        className="block w-full py-2 bg-tf-purple hover:bg-tf-purple-deep text-white font-bold text-xs text-center rounded-xl transition-colors shadow-xs"
                      >
                        Open Full Profile
                      </Link>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-4 border-t border-tf-border bg-white flex justify-end">
                <button
                  onClick={() => setIsComparing(false)}
                  className="px-4 py-2 bg-tf-bg-secondary text-tf-text-primary rounded-xl text-xs font-bold hover:bg-slate-200"
                >
                  Close Comparison
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ─── BULK STAGE TRANSITION CONFIRMATION MODAL ───────────────────────── */}
      <AnimatePresence>
        {isBulkModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              onClick={() => setIsBulkModalOpen(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-xs cursor-pointer"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.15, ease: 'easeOut' }}
              className="relative z-10 bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl space-y-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-tf-soft-purple text-tf-purple flex items-center justify-center shrink-0 border border-tf-purple-border">
                  <Layers className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-base text-tf-text-primary">Confirm Bulk Stage Update</h3>
                  <p className="text-xs text-tf-text-secondary">
                    You are updating the stage of <strong>{selectedIds.length}</strong> selected candidate(s) to <strong>{bulkActionStage}</strong>.
                  </p>
                </div>
              </div>

              <p className="text-xs text-tf-text-muted leading-relaxed">
                Each selected applicant will be verified against the state machine. Invalid transitions will be reported and rejected without breaking valid updates.
              </p>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setIsBulkModalOpen(false)}
                  className="px-4 py-2 border border-tf-border rounded-xl text-xs font-semibold hover:bg-tf-bg-secondary"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={bulkProcessing}
                  onClick={handleConfirmBulkStage}
                  className="px-4 py-2 bg-tf-purple hover:bg-tf-purple-deep text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-md"
                >
                  {bulkProcessing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null}
                  <span>Confirm Bulk Update</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
