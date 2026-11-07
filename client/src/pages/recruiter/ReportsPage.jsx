import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import {
  BarChart3,
  Download,
  Filter,
  TrendingUp,
  Award,
  Clock,
  CheckCircle2,
  Users,
  Briefcase,
  Layers,
  Sparkles,
  Calendar,
  ChevronRight,
  PieChart as PieIcon,
  Compass,
  Zap,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import recruiterService from '../../services/recruiterService';
import { useToast } from '../../components/ui/Toast';

export default function ReportsPage() {
  const { addToast } = useToast();

  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [reportData, setReportData] = useState(null);
  const [jobsList, setJobsList] = useState([]);

  // Filter state
  const [selectedJob, setSelectedJob] = useState('All');
  const [selectedDepartment, setSelectedDepartment] = useState('All');
  const [selectedStage, setSelectedStage] = useState('All');
  const [dateRange, setDateRange] = useState('all'); // 7d, 30d, 90d, all

  const loadReports = useCallback(async () => {
    try {
      setLoading(true);
      const params = {};
      if (selectedJob !== 'All') params.jobId = selectedJob;
      if (selectedDepartment !== 'All') params.department = selectedDepartment;
      if (selectedStage !== 'All') params.stage = selectedStage;

      if (dateRange !== 'all') {
        const days = dateRange === '7d' ? 7 : dateRange === '30d' ? 30 : 90;
        const fromDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
        params.dateFrom = fromDate.toISOString();
        params.dateTo = new Date().toISOString();
      }

      const res = await recruiterService.getReports(params);
      if (res.data?.success) {
        setReportData(res.data);
      }
    } catch (err) {
      console.error('Failed to load recruitment reports:', err);
      addToast('Failed to load recruitment analytics.', 'error');
    } finally {
      setLoading(false);
    }
  }, [selectedJob, selectedDepartment, selectedStage, dateRange, addToast]);

  // Load jobs list for dropdown
  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const res = await recruiterService.getJobs();
        if (res.data?.success) {
          setJobsList(res.data.jobs || []);
        }
      } catch (e) {
        console.error(e);
      }
    };
    fetchJobs();
  }, []);

  useEffect(() => {
    loadReports();
  }, [loadReports]);

  // CSV Export Handler
  const handleExportCsv = async () => {
    try {
      setExporting(true);
      const params = {};
      if (selectedJob !== 'All') params.jobId = selectedJob;
      if (selectedDepartment !== 'All') params.department = selectedDepartment;
      if (selectedStage !== 'All') params.stage = selectedStage;
      if (dateRange !== 'all') {
        const days = dateRange === '7d' ? 7 : dateRange === '30d' ? 30 : 90;
        params.dateFrom = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();
        params.dateTo = new Date().toISOString();
      }
      await recruiterService.exportReportsCsv(params);
      addToast('Recruitment analytics exported as CSV!', 'success');
    } catch (err) {
      console.error('Export CSV error:', err);
      addToast('Failed to export CSV report.', 'error');
    } finally {
      setExporting(false);
    }
  };

  const departments = ['All', ...new Set(jobsList.map((j) => j.department).filter(Boolean))];

  const summary = reportData?.summary || {
    totalApplications: 0,
    averageAtsScore: 0,
    averageDaysToHire: 0,
    totalHires: 0,
  };

  const funnel = reportData?.funnel || [];
  const scoreDistribution = reportData?.scoreDistribution || [];
  const topSkills = reportData?.topSkills || [];
  const jobPerformance = reportData?.jobPerformance || [];
  const sourceAnalytics = reportData?.sourceAnalytics || [];
  const efficiency = reportData?.recruitmentEfficiency || {
    screenToInterviewRatio: 0,
    interviewToOfferRatio: 0,
    offerAcceptanceRate: 0,
    overallHiringYield: 0,
  };

  const barColors = ['#93c5fd', '#818cf8', '#7c3aed', '#059669'];

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* ─── HEADER & ACTIONS ─────────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-tf-text-primary tracking-tight">
            Recruitment Analytics & Insights
          </h1>
          <p className="text-xs text-tf-text-muted mt-1">
            Real data-driven hiring metrics, conversion funnels, sourcing channels, and ATS score distributions.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Date range filter */}
          <select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            className="px-3 py-2 rounded-xl border border-tf-border bg-white text-xs font-bold text-tf-text-secondary outline-none focus:border-tf-purple shadow-xs"
          >
            <option value="7d">Last 7 Days</option>
            <option value="30d">Last 30 Days</option>
            <option value="90d">Last 90 Days</option>
            <option value="all">All Time</option>
          </select>

          {/* Department filter */}
          <select
            value={selectedDepartment}
            onChange={(e) => setSelectedDepartment(e.target.value)}
            className="px-3 py-2 rounded-xl border border-tf-border bg-white text-xs font-bold text-tf-text-secondary outline-none focus:border-tf-purple shadow-xs"
          >
            {departments.map((dept) => (
              <option key={dept} value={dept}>
                {dept === 'All' ? 'All Departments' : dept}
              </option>
            ))}
          </select>

          {/* Job requisition filter */}
          <select
            value={selectedJob}
            onChange={(e) => setSelectedJob(e.target.value)}
            className="px-3 py-2 rounded-xl border border-tf-border bg-white text-xs font-bold text-tf-text-secondary outline-none focus:border-tf-purple shadow-xs max-w-[170px] truncate"
          >
            <option value="All">All Positions</option>
            {jobsList.map((j) => (
              <option key={j._id} value={j._id}>
                {j.title}
              </option>
            ))}
          </select>

          {/* Stage filter */}
          <select
            value={selectedStage}
            onChange={(e) => setSelectedStage(e.target.value)}
            className="px-3 py-2 rounded-xl border border-tf-border bg-white text-xs font-bold text-tf-text-secondary outline-none focus:border-tf-purple shadow-xs"
          >
            <option value="All">All Stages</option>
            <option value="Applied">Applied</option>
            <option value="Shortlisted">Shortlisted</option>
            <option value="Screening">Screening</option>
            <option value="Interview">Interview</option>
            <option value="Offer">Offer</option>
            <option value="Accepted">Accepted</option>
            <option value="Rejected">Rejected</option>
          </select>

          {/* CSV Export Button */}
          <button
            onClick={handleExportCsv}
            disabled={exporting}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-xs transition-colors disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{exporting ? 'Exporting...' : 'Export CSV'}</span>
          </button>
        </div>
      </div>

      {/* ─── TOP SUMMARY METRICS STRIP ────────────────────────────────────── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-tf-border shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-tf-text-muted">Total Applicants</span>
            <div className="w-8 h-8 rounded-lg bg-tf-soft-purple text-tf-purple flex items-center justify-center">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-black text-tf-text-primary mt-2">
            {summary.totalApplications}
          </p>
          <p className="text-[11px] text-tf-text-muted mt-1">Processed across requisitions</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-tf-border shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-tf-text-muted">Avg. ATS Match</span>
            <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Sparkles className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-black text-tf-purple mt-2">
            {summary.averageAtsScore}%
          </p>
          <p className="text-[11px] text-tf-text-muted mt-1">Average candidate quality</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-tf-border shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-tf-text-muted">Avg. Time-to-Hire</span>
            <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-black text-amber-600 mt-2">
            {summary.averageDaysToHire} <span className="text-sm font-bold text-tf-text-muted">days</span>
          </p>
          <p className="text-[11px] text-tf-text-muted mt-1">From application to acceptance</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-tf-border shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-tf-text-muted">Successful Hires</span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-black text-emerald-600 mt-2">
            {summary.totalHires}
          </p>
          <p className="text-[11px] text-tf-text-muted mt-1">Accepted offers to date</p>
        </div>
      </div>

      {/* ─── RECRUITMENT EFFICIENCY KPI STRIP ───────────────────────────────── */}
      <div className="bg-white rounded-2xl border border-tf-border p-5 shadow-xs">
        <div className="flex items-center justify-between pb-3 mb-3 border-b border-tf-border">
          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-tf-purple" />
            <h2 className="text-xs font-bold uppercase tracking-wider text-tf-text-primary">
              Recruitment Efficiency & Yield Conversion
            </h2>
          </div>
          <span className="text-[11px] text-tf-text-muted font-medium">Real-time stage conversions</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
          <div className="p-3 bg-tf-bg-secondary/60 rounded-xl">
            <span className="text-[11px] text-tf-text-muted font-bold block">Screen-to-Interview</span>
            <span className="text-lg font-black text-tf-text-primary">{efficiency.screenToInterviewRatio}%</span>
          </div>
          <div className="p-3 bg-tf-bg-secondary/60 rounded-xl">
            <span className="text-[11px] text-tf-text-muted font-bold block">Interview-to-Offer</span>
            <span className="text-lg font-black text-indigo-600">{efficiency.interviewToOfferRatio}%</span>
          </div>
          <div className="p-3 bg-tf-bg-secondary/60 rounded-xl">
            <span className="text-[11px] text-tf-text-muted font-bold block">Offer Acceptance Rate</span>
            <span className="text-lg font-black text-emerald-600">{efficiency.offerAcceptanceRate}%</span>
          </div>
          <div className="p-3 bg-tf-bg-secondary/60 rounded-xl">
            <span className="text-[11px] text-tf-text-muted font-bold block">Overall Hiring Yield</span>
            <span className="text-lg font-black text-tf-purple">{efficiency.overallHiringYield}%</span>
          </div>
        </div>
      </div>

      {/* ─── HIRING FUNNEL & ATS QUALITY CHARTS ────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Hiring Funnel Breakdown */}
        <div className="bg-white p-6 rounded-2xl border border-tf-border shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-tf-border mb-4">
              <h2 className="text-sm font-bold text-tf-text-primary flex items-center gap-2">
                <Layers className="w-4 h-4 text-tf-purple" />
                <span>End-to-End Hiring Funnel</span>
              </h2>
              <span className="text-[11px] font-bold text-tf-text-muted">
                {summary.totalApplications} Inflow
              </span>
            </div>

            <div className="space-y-3">
              {funnel.map((item) => (
                <div key={item.stage} className="text-xs">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold text-tf-text-primary">{item.stage}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-tf-text-muted font-medium">{item.count} candidates</span>
                      <span className="font-bold text-tf-purple">({item.conversionTotal}%)</span>
                    </div>
                  </div>
                  <div className="w-full h-2 bg-tf-bg-secondary rounded-full overflow-hidden">
                    <div
                      className="h-full bg-tf-purple rounded-full transition-all duration-500"
                      style={{ width: `${Math.max(item.conversionTotal, 2)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-tf-border text-[11px] text-tf-text-muted flex items-center justify-between">
            <span>Overall Inflow-to-Hire Yield</span>
            <span className="font-black text-emerald-600">
              {funnel.length > 0 ? funnel[funnel.length - 1].conversionTotal : 0}%
            </span>
          </div>
        </div>

        {/* ATS Score Distribution */}
        <div className="bg-white p-6 rounded-2xl border border-tf-border shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-tf-border mb-4">
              <h2 className="text-sm font-bold text-tf-text-primary flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-tf-purple" />
                <span>Candidate Quality & ATS Distribution</span>
              </h2>
              <span className="text-[11px] font-bold text-tf-purple bg-tf-soft-purple px-2 py-0.5 rounded-full">
                Avg {summary.averageAtsScore}%
              </span>
            </div>

            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={scoreDistribution} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis
                    dataKey="bracket"
                    tick={{ fontSize: 10, fill: '#64748b' }}
                    interval={0}
                    angle={-10}
                    textAnchor="end"
                  />
                  <YAxis allowDecimals={false} tick={{ fontSize: 10, fill: '#64748b' }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#1e293b',
                      borderRadius: '8px',
                      color: '#ffffff',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                    {scoreDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={barColors[index % barColors.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-tf-border text-[11px] text-tf-text-muted flex items-center justify-between">
            <span>Evaluated via 7-criteria weighted engine</span>
            <span className="text-tf-text-secondary font-medium">Real-time pipeline analytics</span>
          </div>
        </div>
      </div>

      {/* ─── SOURCE ANALYTICS & SKILLS SUPPLY ─────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Source Channels */}
        <div className="bg-white p-6 rounded-2xl border border-tf-border shadow-xs">
          <div className="flex items-center justify-between pb-3 border-b border-tf-border mb-4">
            <h2 className="text-sm font-bold text-tf-text-primary flex items-center gap-2">
              <Compass className="w-4 h-4 text-tf-purple" />
              <span>Candidate Sourcing Channels</span>
            </h2>
          </div>

          <div className="space-y-3">
            {sourceAnalytics.length === 0 ? (
              <p className="text-xs text-tf-text-muted py-6 text-center">No sourcing channel data.</p>
            ) : (
              sourceAnalytics.map((src) => (
                <div key={src.channel} className="text-xs">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold text-tf-text-secondary truncate max-w-[200px]" title={src.channel}>
                      {src.channel}
                    </span>
                    <span className="font-bold text-tf-purple">{src.count} ({src.percentage}%)</span>
                  </div>
                  <div className="w-full h-1.5 bg-tf-bg-secondary rounded-full overflow-hidden">
                    <div
                      className="h-full bg-indigo-500 rounded-full"
                      style={{ width: `${Math.max(src.percentage, 3)}%` }}
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Top Skills In Applicant Pool */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-tf-border shadow-xs">
          <div className="flex items-center justify-between pb-3 border-b border-tf-border mb-4">
            <h2 className="text-sm font-bold text-tf-text-primary flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-tf-purple" />
              <span>Evidenced Skills Supply in Pool</span>
            </h2>
            <span className="text-[11px] font-bold text-tf-text-muted">
              {topSkills.length} Core Competencies
            </span>
          </div>

          <p className="text-xs text-tf-text-muted mb-3">
            Most frequent technical proficiencies verified in candidate resumes:
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {topSkills.length === 0 ? (
              <p className="text-xs text-tf-text-muted py-6 text-center col-span-2">No skill data available.</p>
            ) : (
              topSkills.map((item, idx) => (
                <div key={item.skill} className="flex items-center justify-between text-xs p-2.5 rounded-xl bg-tf-bg-secondary/40 border border-tf-border">
                  <div className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-tf-bg-secondary text-[10px] font-bold text-tf-text-muted flex items-center justify-center">
                      {idx + 1}
                    </span>
                    <span className="font-bold text-tf-text-secondary">{item.skill}</span>
                  </div>
                  <span className="font-bold px-2 py-0.5 rounded-md bg-tf-soft-purple text-tf-purple text-[11px]">
                    {item.count} resumes
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* ─── JOB REQUISITION PERFORMANCE TABLE ───────────────────────────── */}
      <div className="bg-white p-6 rounded-2xl border border-tf-border shadow-xs">
        <div className="flex items-center justify-between pb-3 border-b border-tf-border mb-4">
          <h2 className="text-sm font-bold text-tf-text-primary flex items-center gap-2">
            <Briefcase className="w-4 h-4 text-tf-purple" />
            <span>Job Requisition Performance</span>
          </h2>
          <span className="text-[11px] font-bold text-tf-text-muted">
            {jobPerformance.length} Positions Active
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-tf-bg-secondary text-tf-text-muted font-bold uppercase tracking-wider text-[10px]">
              <tr>
                <th className="py-2.5 px-3">Position</th>
                <th className="py-2.5 px-3">Department</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3">Applicants</th>
                <th className="py-2.5 px-3">Shortlisted</th>
                <th className="py-2.5 px-3">Offers</th>
                <th className="py-2.5 px-3">Hired</th>
                <th className="py-2.5 px-3">Avg Fit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-tf-border">
              {jobPerformance.length === 0 ? (
                <tr>
                  <td colSpan="8" className="py-6 text-center text-tf-text-muted">
                    No active job postings found.
                  </td>
                </tr>
              ) : (
                jobPerformance.map((job) => (
                  <tr key={job.id} className="hover:bg-tf-bg-secondary/40">
                    <td className="py-3 px-3 font-bold text-tf-text-primary">
                      {job.title}
                    </td>
                    <td className="py-3 px-3 text-tf-text-secondary">{job.department}</td>
                    <td className="py-3 px-3">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          job.status === 'Active'
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {job.status}
                      </span>
                    </td>
                    <td className="py-3 px-3 font-black text-tf-text-primary">{job.applicants}</td>
                    <td className="py-3 px-3 font-bold text-indigo-600">{job.shortlisted}</td>
                    <td className="py-3 px-3 font-bold text-tf-purple">{job.offers || 0}</td>
                    <td className="py-3 px-3 font-bold text-emerald-600">{job.hired}</td>
                    <td className="py-3 px-3 font-bold text-tf-text-primary">{job.avgMatchScore ? `${job.avgMatchScore}%` : '—'}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
