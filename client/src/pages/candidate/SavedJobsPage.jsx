import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Bookmark,
  Building,
  MapPin,
  Clock,
  Target,
  DollarSign,
  ShieldCheck,
  AlertCircle,
  HelpCircle,
  Trash2,
  Briefcase,
  CheckCircle2,
  Loader2,
  ExternalLink,
} from 'lucide-react';
import { candidateService } from '../../services/candidateService';
import { useToast } from '../../components/ui/Toast';

export default function SavedJobsPage() {
  const { addToast } = useToast();
  const [savedJobs, setSavedJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState('all');

  const filterTabs = [
    { id: 'all', label: 'All Saved' },
    { id: 'eligible', label: 'Eligible Only' },
    { id: 'high_match', label: 'High Match (75%+)' },
    { id: 'closing_soon', label: 'Closing Soon (≤ 5 Days)' },
    { id: 'already_applied', label: 'Already Applied' },
    { id: 'closed', label: 'Closed Jobs' },
  ];

  const fetchSavedJobs = async () => {
    try {
      setLoading(true);
      const res = await candidateService.getSavedJobs(activeFilter);
      setSavedJobs(res.data.savedJobs);
    } catch (err) {
      addToast('Failed to load saved jobs', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSavedJobs();
  }, [activeFilter]);

  const handleUnsave = async (jobId) => {
    try {
      await candidateService.unsaveJob(jobId);
      addToast('Job removed from shortlist', 'info');
      setSavedJobs((prev) => prev.filter((s) => s.job._id !== jobId));
    } catch (err) {
      addToast('Failed to remove job', 'error');
    }
  };

  const handleApply = async (jobId) => {
    try {
      await candidateService.apply(jobId);
      addToast('Application submitted successfully!', 'success');
      fetchSavedJobs();
    } catch (err) {
      addToast(err.response?.data?.message || 'Could not submit application', 'error');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white p-6 rounded-2xl border border-tf-border shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-tf-text-primary tracking-tight">Saved Jobs & Shortlist</h1>
          <p className="text-xs text-tf-text-secondary mt-1">
            Curated list of positions you are monitoring. Track eligibility, closing deadlines, and application status.
          </p>
        </div>
        <div className="text-xs font-semibold px-3 py-1.5 bg-tf-soft-purple text-tf-purple rounded-xl border border-tf-purple-border self-start sm:self-auto">
          {savedJobs.length} Job{savedJobs.length === 1 ? '' : 's'} Shortlisted
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex border-b border-tf-border bg-white px-4 rounded-xl shadow-xs overflow-x-auto gap-2">
        {filterTabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setActiveFilter(t.id)}
            className={`py-3.5 px-3 text-xs font-bold border-b-2 transition-all whitespace-nowrap ${
              activeFilter === t.id
                ? 'border-tf-purple text-tf-purple'
                : 'border-transparent text-tf-text-secondary hover:text-tf-text-primary'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Shortlist Items */}
      {loading ? (
        <div className="p-12 text-center bg-white rounded-2xl border border-tf-border">
          <Loader2 className="w-8 h-8 text-tf-purple animate-spin mx-auto mb-2" />
          <p className="text-xs text-tf-text-secondary">Loading shortlisted positions…</p>
        </div>
      ) : savedJobs.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-2xl border border-tf-border">
          <Bookmark className="w-10 h-10 text-tf-text-muted mx-auto mb-3" />
          <h3 className="text-sm font-bold text-tf-text-primary">No jobs saved under this filter</h3>
          <p className="text-xs text-tf-text-secondary mt-1">
            Browse open positions in Find Jobs and click the bookmark icon to save roles here.
          </p>
          <Link
            to="/candidate/jobs"
            className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 bg-tf-purple text-white text-xs font-semibold rounded-xl"
          >
            Explore Find Jobs
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {savedJobs.map((item) => {
            const { job, matchScore, eligibility, hasApplied, applicationStatus, isClosingSoon } = item;

            return (
              <div
                key={item.savedId}
                className="p-6 bg-white rounded-2xl border border-tf-border hover:border-tf-purple-border hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-4 mb-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-tf-purple">{job.company}</span>
                        <span className="text-xs text-tf-text-disabled">•</span>
                        <span className="text-xs text-tf-text-muted">{job.department}</span>
                      </div>
                      <h2 className="text-lg font-bold text-tf-text-primary mt-0.5">{job.title}</h2>
                    </div>

                    <button
                      onClick={() => handleUnsave(job._id)}
                      className="p-2 text-tf-text-muted hover:text-tf-error rounded-xl hover:bg-red-50 transition-colors"
                      title="Remove from shortlist"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Metadata line */}
                  <div className="flex flex-wrap items-center gap-3 text-xs text-tf-text-secondary my-2.5">
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-tf-text-muted" />
                      {job.location?.city} ({job.workMode})
                    </span>
                    <span>•</span>
                    <span>{job.jobType}</span>
                    <span>•</span>
                    <span className="font-semibold text-tf-text-primary">
                      ₹{job.salary?.min} - {job.salary?.max} {job.salary?.period}
                    </span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      {job.isClosed ? (
                        <span className="text-tf-error font-bold">Applications Closed</span>
                      ) : isClosingSoon ? (
                        <span className="text-amber-600 font-bold">{job.daysLeft} days remaining</span>
                      ) : (
                        <span>Deadline: {new Date(job.closingDate).toLocaleDateString()}</span>
                      )}
                    </span>
                  </div>

                  {/* Required skills */}
                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {job.requiredSkills?.map((s) => (
                      <span
                        key={s}
                        className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-tf-bg-secondary text-tf-text-secondary"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Card footer: Score, Eligibility, Apply */}
                <div className="pt-4 border-t border-tf-border/60 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    {matchScore !== null && matchScore !== undefined ? (
                      <span className="text-xs font-bold text-tf-purple bg-tf-soft-purple px-2.5 py-1 rounded-lg border border-tf-purple-border">
                        {matchScore}% Fit Score
                      </span>
                    ) : (
                      <span className="text-xs font-semibold text-tf-text-muted bg-tf-bg-secondary px-2.5 py-1 rounded-lg border border-tf-border">
                        Resume Required
                      </span>
                    )}
                    <EligibilityBadge status={eligibility?.status || 'Information Missing'} />
                  </div>

                  <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                    <Link
                      to="/candidate/jobs"
                      className="px-4 py-2 border border-tf-border hover:bg-tf-bg-secondary text-tf-text-primary rounded-xl text-xs font-semibold"
                    >
                      View Details
                    </Link>

                    {hasApplied ? (
                      <span className="px-4 py-2 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-xl text-xs font-bold flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Applied ({applicationStatus})
                      </span>
                    ) : job.isClosed ? (
                      <button disabled className="px-4 py-2 bg-gray-100 text-gray-400 rounded-xl text-xs font-semibold cursor-not-allowed">
                        Closed
                      </button>
                    ) : eligibility?.status === 'Not Eligible' ? (
                      <button
                        disabled
                        title="You do not meet the eligibility requirements"
                        className="px-4 py-2 bg-gray-100 text-gray-400 rounded-xl text-xs font-semibold cursor-not-allowed"
                      >
                        Not Eligible
                      </button>
                    ) : (
                      <button
                        onClick={() => handleApply(job._id)}
                        className="px-5 py-2 bg-tf-purple hover:bg-tf-purple-deep text-white rounded-xl text-xs font-bold shadow"
                      >
                        Apply Now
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
  );
}

function EligibilityBadge({ status }) {
  if (status === 'Eligible') {
    return (
      <span className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1">
        <ShieldCheck className="w-3.5 h-3.5" /> Eligible
      </span>
    );
  }
  if (status === 'Not Eligible') {
    return (
      <span className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-red-50 text-red-700 border border-red-200 flex items-center gap-1">
        <AlertCircle className="w-3.5 h-3.5" /> Ineligible
      </span>
    );
  }
  return (
    <span className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-amber-50 text-amber-700 border border-amber-200 flex items-center gap-1">
      <HelpCircle className="w-3.5 h-3.5" /> Info Missing
    </span>
  );
}
