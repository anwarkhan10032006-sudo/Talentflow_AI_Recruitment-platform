import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Briefcase,
  Users,
  UserCheck,
  Calendar,
  Award,
  ArrowUpRight,
  Sparkles,
  Clock,
  AlertCircle,
  CheckCircle2,
  ChevronRight,
  TrendingUp,
  Building2,
  Loader2,
  FileText,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
} from 'recharts';
import recruiterService from '../../services/recruiterService';
import { useAuth } from '../../context/AuthContext';

export default function RecruiterOverviewPage() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchOverviewData();
  }, []);

  const fetchOverviewData = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await recruiterService.getOverview();
      setData(res.data);
    } catch (err) {
      console.error('Error fetching overview:', err);
      setError('Failed to load recruitment dashboard metrics.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center space-y-3">
        <Loader2 className="w-8 h-8 text-tf-purple animate-spin" />
        <p className="text-xs font-semibold text-tf-text-secondary">Loading recruitment intelligence dashboard...</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="p-8 text-center bg-white rounded-2xl border border-tf-border max-w-lg mx-auto mt-12 space-y-4">
        <AlertCircle className="w-10 h-10 text-rose-500 mx-auto" />
        <h3 className="text-base font-bold text-tf-text-primary">Failed to load recruitment overview</h3>
        <p className="text-xs text-tf-text-secondary">{error}</p>
        <button
          onClick={fetchOverviewData}
          className="px-4 py-2 bg-tf-purple text-white rounded-xl text-xs font-bold hover:bg-tf-purple-deep"
        >
          Retry
        </button>
      </div>
    );
  }

  const { stats, funnel, velocity, recentApplications, pendingActions, upcomingInterviews, topJobs } = data;

  const statCards = [
    { title: 'Active Positions', value: stats.activePositions, icon: Briefcase, color: 'text-tf-purple', bg: 'bg-tf-soft-purple', link: '/recruiter/jobs' },
    { title: 'Total Applicants', value: stats.totalApplicants, icon: Users, color: 'text-blue-600', bg: 'bg-blue-50', link: '/recruiter/candidates' },
    { title: 'Shortlisted Candidates', value: stats.shortlistedCandidates, icon: UserCheck, color: 'text-emerald-600', bg: 'bg-emerald-50', link: '/recruiter/candidates?stage=Shortlisted' },
    { title: 'Interviews Booked', value: stats.interviewsBooked, icon: Calendar, color: 'text-purple-600', bg: 'bg-purple-50', link: '/recruiter/interviews' },
    { title: 'Offers Extended', value: stats.offersExtended, icon: Award, color: 'text-amber-600', bg: 'bg-amber-50', link: '/recruiter/candidates?stage=Offer' },
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* ─── BANNER ───────────────────────────────────────────────────────── */}
      <div className="bg-gradient-to-r from-white via-[#F8FAFF] to-[#EEE9FF]/50 p-6 sm:p-8 rounded-2xl border border-tf-border shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-tf-soft-purple text-tf-purple text-xs font-semibold mb-2.5 border border-tf-purple-border">
            <Sparkles className="w-3.5 h-3.5" />
            Recruiter Operations Center
          </div>
          <h1 className="text-2xl font-black text-tf-text-primary tracking-tight">
            Welcome, {user?.fullName || 'Recruiter'}!
          </h1>
          <p className="text-xs text-tf-text-secondary mt-1 max-w-xl">
            Live hiring velocity, candidate pipeline status, and applicant ATS evaluations across {data.organization?.name || 'your organization'}.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            to="/recruiter/jobs?action=new"
            className="px-4 py-2.5 bg-tf-purple hover:bg-tf-purple-deep text-white text-xs font-bold rounded-xl shadow-md transition-all flex items-center gap-2 hover:-translate-y-0.5"
          >
            <Briefcase className="w-4 h-4" />
            <span>Post New Job</span>
          </Link>
          <Link
            to="/recruiter/candidates"
            className="px-4 py-2.5 bg-white border border-tf-border hover:bg-tf-bg-secondary text-tf-text-primary text-xs font-semibold rounded-xl shadow-xs transition-colors flex items-center gap-2"
          >
            <Users className="w-4 h-4 text-tf-purple" />
            <span>Review Candidates</span>
          </Link>
        </div>
      </div>

      {/* ─── STAT CARDS ────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3.5 sm:gap-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.title}
              to={card.link}
              className="p-5 bg-white rounded-2xl border border-tf-border shadow-xs hover:border-tf-purple/40 hover:shadow-md transition-all flex flex-col justify-between group"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-[11px] font-bold text-tf-text-muted uppercase tracking-wider">
                  {card.title}
                </span>
                <div className={`w-8 h-8 rounded-xl ${card.bg} ${card.color} flex items-center justify-center`}>
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <div className="flex items-baseline justify-between">
                <span className="text-2xl sm:text-3xl font-black text-tf-text-primary tracking-tight">
                  {card.value}
                </span>
                <ArrowUpRight className="w-4 h-4 text-tf-text-muted group-hover:text-tf-purple group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </div>
            </Link>
          );
        })}
      </div>

      {/* ─── HIRING FUNNEL & APPLICATION VELOCITY ───────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Application Velocity Chart */}
        <div className="lg:col-span-2 p-6 bg-white rounded-2xl border border-tf-border shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-tf-text-primary flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-tf-purple" />
                Application Velocity (Last 14 Days)
              </h3>
              <p className="text-xs text-tf-text-secondary mt-0.5">
                Real-time daily applicant submissions across active requisitions.
              </p>
            </div>
          </div>

          <div className="h-60 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={velocity?.dailyTrend || []} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="velocityGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#7C3AED" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#7C3AED" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="displayDate" tick={{ fontSize: 11, fill: '#64748B' }} stroke="#E2E8F0" />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748B' }} stroke="#E2E8F0" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0F172A',
                    borderRadius: '12px',
                    color: '#fff',
                    fontSize: '12px',
                    border: 'none',
                  }}
                  formatter={(value) => [`${value} applications`, 'Submissions']}
                />
                <Area
                  type="monotone"
                  dataKey="count"
                  stroke="#7C3AED"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#velocityGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right 1 Col: Hiring Funnel */}
        <div className="p-6 bg-white rounded-2xl border border-tf-border shadow-xs flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-tf-text-primary flex items-center gap-2 mb-1">
              <Award className="w-4 h-4 text-tf-purple" />
              Hiring Funnel Conversion
            </h3>
            <p className="text-xs text-tf-text-secondary mb-4">
              Progression rates through pipeline stages.
            </p>

            <div className="space-y-2.5">
              {funnel?.stages?.map((item) => (
                <div key={item.stage} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-tf-text-primary">{item.stage}</span>
                    <span className="text-tf-text-muted font-bold">
                      {item.count} <span className="text-[10px] text-tf-text-secondary font-normal">({item.percentage}%)</span>
                    </span>
                  </div>
                  <div className="w-full h-2 bg-tf-bg-secondary rounded-full overflow-hidden">
                    <div
                      className="h-full bg-tf-purple rounded-full transition-all duration-500"
                      style={{ width: `${Math.max(4, item.percentage)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-4 mt-4 border-t border-tf-border flex items-center justify-between text-[11px] text-tf-text-muted">
            <span>Rejected: <strong className="text-rose-600">{funnel?.terminal?.rejected || 0}</strong></span>
            <span>Declined: <strong className="text-amber-600">{funnel?.terminal?.declined || 0}</strong></span>
            <span>Withdrawn: <strong className="text-slate-500">{funnel?.terminal?.withdrawn || 0}</strong></span>
          </div>
        </div>
      </div>

      {/* ─── RECENT APPLICATIONS & PENDING ACTIONS ──────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Recent Applications */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-tf-border shadow-xs p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-tf-text-primary">Recent Candidate Applications</h3>
              <p className="text-xs text-tf-text-secondary mt-0.5">
                Latest submissions with evaluated 7-criteria ATS Fit Score.
              </p>
            </div>
            <Link
              to="/recruiter/candidates"
              className="text-xs font-bold text-tf-purple hover:underline flex items-center gap-1"
            >
              <span>View All</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {recentApplications?.length === 0 ? (
            <div className="p-8 text-center text-xs text-tf-text-muted">
              No recent applications recorded.
            </div>
          ) : (
            <div className="divide-y divide-tf-border/60">
              {recentApplications.map((app) => (
                <div
                  key={app._id}
                  className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-tf-bg-secondary/40 px-2 rounded-xl transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-tf-soft-purple text-tf-purple flex items-center justify-center font-bold text-xs shrink-0 overflow-hidden border border-tf-purple-border">
                      {app.candidate?.photo ? (
                        <img src={app.candidate.photo} alt={app.candidate.name} className="w-full h-full object-cover" />
                      ) : (
                        app.candidate?.name?.charAt(0) || 'C'
                      )}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <Link
                          to={`/recruiter/candidates/${app._id}`}
                          className="font-bold text-xs text-tf-text-primary hover:text-tf-purple transition-colors"
                        >
                          {app.candidate?.name}
                        </Link>
                        <span className="text-[10px] px-2 py-0.2 rounded-full bg-tf-soft-purple text-tf-purple font-semibold border border-tf-purple-border">
                          {app.status}
                        </span>
                      </div>
                      <p className="text-[11px] text-tf-text-muted mt-0.5">
                        Applied for <strong className="text-tf-text-secondary">{app.job?.title}</strong> •{' '}
                        {new Date(app.appliedDate).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 self-end sm:self-auto">
                    <div className="text-right">
                      <span className="font-black text-xs text-tf-purple">{app.matchScore}%</span>
                      <span className="block text-[10px] text-emerald-700 font-semibold">{app.eligibility}</span>
                    </div>

                    <Link
                      to={`/recruiter/candidates/${app._id}`}
                      className="px-3 py-1.5 bg-tf-bg-secondary hover:bg-tf-purple hover:text-white text-tf-text-primary text-xs font-semibold rounded-xl transition-all"
                    >
                      Review
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right 1 Col: Pending Actions & Upcoming Interviews */}
        <div className="space-y-6">
          {/* Action Items Card */}
          <div className="bg-white rounded-2xl border border-tf-border shadow-xs p-6 space-y-3">
            <h3 className="text-sm font-bold text-tf-text-primary flex items-center gap-2">
              <Clock className="w-4 h-4 text-amber-500" />
              Pending Action Items
            </h3>
            <div className="space-y-2">
              {pendingActions?.map((item) => (
                <Link
                  key={item.id}
                  to={item.route}
                  className="p-2.5 rounded-xl border border-tf-border hover:border-tf-purple/40 hover:bg-tf-bg-secondary/60 flex items-center justify-between text-xs transition-all"
                >
                  <span className="font-medium text-tf-text-primary pr-2">{item.title}</span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      item.count > 0 && item.severity === 'high'
                        ? 'bg-rose-50 text-rose-700 border border-rose-200'
                        : item.count > 0
                        ? 'bg-tf-soft-purple text-tf-purple border border-tf-purple-border'
                        : 'bg-gray-100 text-gray-500'
                    }`}
                  >
                    {item.count}
                  </span>
                </Link>
              ))}
            </div>
          </div>

          {/* Upcoming Interviews Card */}
          <div className="bg-white rounded-2xl border border-tf-border shadow-xs p-6 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-tf-text-primary flex items-center gap-2">
                <Calendar className="w-4 h-4 text-tf-purple" />
                Upcoming Interviews
              </h3>
              <Link to="/recruiter/interviews" className="text-[11px] font-bold text-tf-purple hover:underline">
                Calendar
              </Link>
            </div>

            {upcomingInterviews?.length === 0 ? (
              <p className="text-xs text-tf-text-muted italic py-3 text-center">
                No upcoming interviews scheduled today.
              </p>
            ) : (
              <div className="space-y-2.5">
                {upcomingInterviews.map((interview) => (
                  <div key={interview._id} className="p-3 bg-tf-bg-primary rounded-xl border border-tf-border text-xs space-y-1">
                    <div className="flex items-center justify-between">
                      <strong className="text-tf-text-primary">{interview.candidate?.fullName}</strong>
                      <span className="text-[10px] text-tf-purple font-bold bg-tf-soft-purple px-2 py-0.5 rounded">
                        {interview.startTime}
                      </span>
                    </div>
                    <p className="text-[11px] text-tf-text-secondary">
                      {interview.job?.title} • {interview.round}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ─── TOP PERFORMING JOB REQUISITIONS ───────────────────────────────── */}
      <div className="bg-white rounded-2xl border border-tf-border shadow-xs p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-tf-text-primary">Top Performing Positions</h3>
            <p className="text-xs text-tf-text-secondary mt-0.5">
              Ranked by total applicant engagement and talent quality.
            </p>
          </div>
          <Link to="/recruiter/jobs" className="text-xs font-bold text-tf-purple hover:underline flex items-center gap-1">
            <span>Manage All Jobs</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {topJobs?.map((job) => (
            <Link
              key={job.id}
              to={`/recruiter/jobs/${job.id}`}
              className="p-4 bg-white rounded-2xl border border-tf-border hover:border-tf-purple/40 hover:shadow-md transition-all space-y-3 group"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h4 className="font-bold text-xs text-tf-text-primary group-hover:text-tf-purple transition-colors line-clamp-1">
                    {job.title}
                  </h4>
                  <p className="text-[10px] text-tf-text-muted mt-0.5">
                    {job.department} • {job.company}
                  </p>
                </div>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-bold border border-emerald-200 shrink-0">
                  {job.status}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-tf-border text-center">
                <div>
                  <span className="block text-xs font-black text-tf-text-primary">{job.totalApplicants}</span>
                  <span className="text-[10px] text-tf-text-muted">Applicants</span>
                </div>
                <div>
                  <span className="block text-xs font-black text-tf-purple">{job.shortlisted}</span>
                  <span className="text-[10px] text-tf-text-muted">Shortlist</span>
                </div>
                <div>
                  <span className="block text-xs font-black text-emerald-600">{job.avgMatchScore}%</span>
                  <span className="text-[10px] text-tf-text-muted">Avg Fit</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
