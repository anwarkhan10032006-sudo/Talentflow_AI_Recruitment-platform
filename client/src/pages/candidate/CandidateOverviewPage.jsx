import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Briefcase,
  Users,
  CheckCircle2,
  Calendar,
  MessageSquare,
  Sparkles,
  ArrowRight,
  TrendingUp,
  FileCheck,
  AlertCircle,
  Clock,
  MapPin,
  Building,
  Target,
  FileText,
  Loader2,
  Bookmark,
  ChevronRight,
  ShieldCheck,
  HelpCircle,
} from 'lucide-react';
import { candidateService } from '../../services/candidateService';
import { useAuth } from '../../context/AuthContext';

export default function CandidateOverviewPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchOverview = async () => {
    try {
      setLoading(true);
      const res = await candidateService.getOverview();
      setData(res.data.overview);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load candidate overview');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOverview();
  }, []);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 text-tf-purple animate-spin" />
        <p className="text-sm font-medium text-tf-text-secondary">Loading your candidate dashboard…</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="p-8 text-center bg-white rounded-2xl border border-tf-border">
        <AlertCircle className="w-10 h-10 text-tf-error mx-auto mb-3" />
        <h3 className="text-base font-bold text-tf-text-primary">Unable to load dashboard</h3>
        <p className="text-xs text-tf-text-secondary mt-1">{error}</p>
        <button
          onClick={fetchOverview}
          className="mt-4 px-4 py-2 bg-tf-purple text-white text-xs font-semibold rounded-xl"
        >
          Retry
        </button>
      </div>
    );
  }

  const { profileCompletion, stats, recommendedJobs, careerProgress, upcomingActivities } = data;

  return (
    <div className="space-y-8">
      {/* ─── 1. WELCOME & PROFILE COMPLETION BANNER ────────────────────────── */}
      <div className="bg-gradient-to-r from-white via-[#F8FAFF] to-[#EEE9FF]/50 p-6 sm:p-8 rounded-2xl border border-tf-border shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-tf-soft-purple text-tf-purple text-xs font-semibold mb-3 border border-tf-purple-border">
            <Sparkles className="w-3.5 h-3.5" />
            AI-Powered Candidate Portal
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-tf-text-primary tracking-tight">
            Welcome back, {user?.fullName?.split(' ')[0] || 'Candidate'}! 👋
          </h1>
          <p className="text-sm text-tf-text-secondary mt-1 max-w-xl">
            {profileCompletion < 80
              ? 'Complete your profile details to maximize ATS match scores and recruiter discovery.'
              : 'Your profile is well-optimized! Explore fresh recommendations matched against your competencies.'}
          </p>
        </div>

        {/* Profile Completion Indicator */}
        <div className="bg-white p-5 rounded-2xl border border-tf-border shadow-xs flex items-center gap-5 min-w-[280px]">
          <div className="relative w-16 h-16 flex-shrink-0 flex items-center justify-center">
            {/* SVG circular progress */}
            <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
              <path
                className="text-tf-border"
                strokeWidth="3.5"
                stroke="currentColor"
                fill="none"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
              <path
                className="text-tf-purple transition-all duration-1000 ease-out"
                strokeDasharray={`${profileCompletion}, 100`}
                strokeWidth="3.5"
                strokeLinecap="round"
                stroke="currentColor"
                fill="none"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
            </svg>
            <span className="absolute font-black text-sm text-tf-text-primary">
              {profileCompletion}%
            </span>
          </div>

          <div>
            <p className="text-xs font-bold text-tf-text-primary uppercase tracking-wider">Profile Status</p>
            <p className="text-xs text-tf-text-secondary mt-0.5">
              {profileCompletion === 100 ? 'All parameters complete' : 'Required fields missing'}
            </p>
            <Link
              to="/candidate/profile"
              className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-tf-purple hover:underline"
            >
              Update Profile <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
        </div>
      </div>

      {/* ─── 2. APPLICATION STATISTICS (FROM MONGODB) ───────────────────────── */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-tf-text-primary">Application Overview</h2>
          <Link to="/candidate/applications" className="text-xs font-semibold text-tf-purple hover:underline">
            View All Applications →
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          <StatBox
            label="Total Applied"
            value={stats.total}
            icon={Briefcase}
            badge="Submitted"
            badgeColor="bg-blue-50 text-blue-700"
          />
          <StatBox
            label="Shortlisted"
            value={stats.shortlisted}
            icon={Users}
            badge="Review"
            badgeColor="bg-indigo-50 text-indigo-700"
          />
          <StatBox
            label="Screening"
            value={stats.screening}
            icon={FileText}
            badge="Stage 2"
            badgeColor="bg-amber-50 text-amber-700"
          />
          <StatBox
            label="Interviews"
            value={stats.interviews}
            icon={Calendar}
            badge="Scheduled"
            badgeColor="bg-purple-50 text-tf-purple"
          />
          <StatBox
            label="Offers Received"
            value={stats.offers}
            icon={CheckCircle2}
            badge="Offers"
            badgeColor="bg-emerald-50 text-emerald-700"
          />
        </div>
      </div>

      {/* ─── 3. TWO COLUMN: RECOMMENDED JOBS & UPCOMING ACTIVITIES ───────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 Cols: Recommended Jobs */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-tf-text-primary">Recommended Opportunities</h2>
              <p className="text-xs text-tf-text-secondary">Matched against your skills, education, and career interests</p>
            </div>
            <Link to="/candidate/jobs" className="text-xs font-semibold text-tf-purple hover:underline">
              Browse All Jobs
            </Link>
          </div>

          <div className="space-y-4">
            {recommendedJobs.length === 0 ? (
              <div className="p-8 text-center bg-white rounded-2xl border border-tf-border">
                <Briefcase className="w-8 h-8 text-tf-text-muted mx-auto mb-2" />
                <p className="text-sm font-semibold text-tf-text-primary">No job recommendations yet</p>
                <p className="text-xs text-tf-text-secondary mt-1">
                  Upload your resume or fill out skills in your profile to trigger matches.
                </p>
              </div>
            ) : (
              recommendedJobs.map((item) => {
                const { job, matchScore, eligibility, reasons } = item;
                return (
                  <div
                    key={job._id}
                    className="p-5 bg-white rounded-2xl border border-tf-border hover:border-tf-purple-border hover:shadow-sm transition-all"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
                      <div>
                        <span className="text-[11px] font-bold uppercase tracking-wider text-tf-text-muted">
                          {job.company} • {job.department}
                        </span>
                        <h3 className="text-base font-bold text-tf-text-primary mt-0.5">{job.title}</h3>
                      </div>

                      {/* Fit Score Badge */}
                      <div className="flex items-center gap-2 self-start sm:self-auto">
                        {matchScore !== null && matchScore !== undefined ? (
                          <div
                            className={`px-3 py-1 rounded-xl text-xs font-black flex items-center gap-1 ${
                              matchScore >= 80
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : matchScore >= 60
                                ? 'bg-tf-soft-purple text-tf-purple border border-tf-purple-border'
                                : 'bg-amber-50 text-amber-700 border border-amber-200'
                            }`}
                          >
                            <Target className="w-3.5 h-3.5" />
                            <span>{matchScore}% Fit Score</span>
                          </div>
                        ) : (
                          <div className="px-3 py-1 rounded-xl text-xs font-semibold bg-tf-bg-secondary text-tf-text-muted border border-tf-border flex items-center gap-1">
                            <Target className="w-3.5 h-3.5" />
                            <span>Resume Required</span>
                          </div>
                        )}
                        <EligibilityPill status={eligibility?.status || 'Information Missing'} />
                      </div>
                    </div>

                    {/* Metadata tags */}
                    <div className="flex flex-wrap items-center gap-2.5 text-xs text-tf-text-secondary mb-4">
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-tf-text-muted" />
                        {job.location.city} ({job.workMode})
                      </span>
                      <span>•</span>
                      <span>{job.jobType}</span>
                      <span>•</span>
                      <span>₹{job.salary.min} - {job.salary.max} {job.salary.period}</span>
                    </div>

                    {/* Recommendation reason */}
                    <p className="text-xs text-tf-text-muted line-clamp-1 mb-4 italic">
                      "{reasons[0]}"
                    </p>

                    <div className="pt-3 border-t border-tf-border/60 flex items-center justify-between">
                      <div className="flex flex-wrap gap-1.5">
                        {job.requiredSkills.slice(0, 3).map((s) => (
                          <span
                            key={s}
                            className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-tf-bg-secondary text-tf-text-secondary"
                          >
                            {s}
                          </span>
                        ))}
                      </div>

                      <div className="flex items-center gap-2">
                        <Link
                          to={`/candidate/jobs`}
                          className="px-3.5 py-1.5 border border-tf-border hover:bg-tf-bg-secondary rounded-xl text-xs font-semibold text-tf-text-primary transition-colors"
                        >
                          Details
                        </Link>
                        <Link
                          to={`/candidate/jobs`}
                          className="px-4 py-1.5 bg-tf-purple hover:bg-tf-purple-deep text-white rounded-xl text-xs font-semibold shadow transition-all"
                        >
                          Apply Now
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right 1 Col: Career Progress & Upcoming Activities */}
        <div className="space-y-6">
          {/* Career Progress Card */}
          <div className="p-6 bg-white rounded-2xl border border-tf-border shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-tf-text-primary">Career Progress</h3>
              {careerProgress.careerReadinessScore !== null && careerProgress.careerReadinessScore !== undefined ? (
                <span className="text-xs font-bold text-tf-purple bg-tf-soft-purple px-2 py-0.5 rounded-full">
                  Readiness {careerProgress.careerReadinessScore}%
                </span>
              ) : (
                <span className="text-xs font-semibold text-tf-text-muted bg-tf-bg-secondary px-2 py-0.5 rounded-full">
                  Resume Pending
                </span>
              )}
            </div>

            <p className="text-xs text-tf-text-secondary leading-relaxed mb-4">
              {careerProgress.resumeAnalysisSummary}
            </p>

            {/* Identified Skills */}
            <div className="mb-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-tf-text-muted mb-2">
                Identified Competencies ({careerProgress.identifiedSkills.length})
              </p>
              <div className="flex flex-wrap gap-1.5">
                {careerProgress.identifiedSkills.slice(0, 6).map((s) => (
                  <span
                    key={s}
                    className="text-[10px] font-semibold px-2 py-0.5 bg-emerald-50 text-emerald-700 rounded-md border border-emerald-200"
                  >
                    ✓ {s}
                  </span>
                ))}
              </div>
            </div>

            {/* Skill Gaps */}
            {careerProgress.skillGaps.length > 0 && (
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-tf-text-muted mb-2">
                  Key In-Demand Gaps
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {careerProgress.skillGaps.map((s) => (
                    <span
                      key={s}
                      className="text-[10px] font-semibold px-2 py-0.5 bg-amber-50 text-amber-700 rounded-md border border-amber-200"
                    >
                      + {s}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <Link
              to="/candidate/resume"
              className="mt-5 w-full py-2 bg-tf-bg-secondary hover:bg-tf-soft-purple hover:text-tf-purple text-tf-text-secondary text-xs font-semibold rounded-xl flex items-center justify-center gap-1.5 transition-colors"
            >
              <span>View Full Skill Gap Analysis</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Upcoming Activities */}
          <div className="p-6 bg-white rounded-2xl border border-tf-border shadow-xs">
            <h3 className="text-base font-bold text-tf-text-primary mb-4">Upcoming Activities</h3>

            {upcomingActivities.length === 0 ? (
              <p className="text-xs text-tf-text-muted text-center py-6">
                No pending interviews or new messages right now.
              </p>
            ) : (
              <div className="space-y-3">
                {upcomingActivities.map((act) => (
                  <div
                    key={act.id}
                    className="p-3 rounded-xl bg-tf-bg-primary border border-tf-border/80 flex items-start gap-3"
                  >
                    <div
                      className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 text-xs font-bold ${
                        act.type === 'interview'
                          ? 'bg-purple-100 text-tf-purple'
                          : act.type === 'message'
                          ? 'bg-blue-100 text-blue-700'
                          : 'bg-emerald-100 text-emerald-700'
                      }`}
                    >
                      {act.type === 'interview' ? <Calendar className="w-4 h-4" /> : <MessageSquare className="w-4 h-4" />}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-tf-text-primary truncate">{act.title}</p>
                      <p className="text-[11px] text-tf-text-secondary truncate">{act.subtitle}</p>
                      <p className="text-[10px] text-tf-text-muted mt-0.5">{act.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Helper UI Components ─────────────────────────────────────────────────────

function StatBox({ label, value, icon: Icon, badge, badgeColor }) {
  return (
    <div className="p-4 bg-white rounded-2xl border border-tf-border shadow-xs flex flex-col justify-between">
      <div className="flex items-center justify-between mb-2">
        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${badgeColor}`}>
          {badge}
        </span>
        <Icon className="w-4 h-4 text-tf-text-muted" />
      </div>
      <div>
        <div className="text-2xl font-black text-tf-text-primary tracking-tight">{value}</div>
        <div className="text-xs font-semibold text-tf-text-secondary mt-0.5">{label}</div>
      </div>
    </div>
  );
}

function EligibilityPill({ status }) {
  if (status === 'Eligible') {
    return (
      <span className="text-[10px] font-bold px-2.5 py-1 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1">
        <ShieldCheck className="w-3 h-3" /> Eligible
      </span>
    );
  }
  if (status === 'Not Eligible') {
    return (
      <span className="text-[10px] font-bold px-2.5 py-1 rounded-xl bg-red-50 text-red-700 border border-red-200 flex items-center gap-1">
        <AlertCircle className="w-3 h-3" /> Ineligible
      </span>
    );
  }
  return (
    <span className="text-[10px] font-bold px-2.5 py-1 rounded-xl bg-amber-50 text-amber-700 border border-amber-200 flex items-center gap-1">
      <HelpCircle className="w-3 h-3" /> Info Missing
    </span>
  );
}
