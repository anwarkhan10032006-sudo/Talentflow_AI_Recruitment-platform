import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Award,
  Sparkles,
  Calendar,
  CheckCircle2,
  Clock,
  Target,
  GraduationCap,
  FolderGit2,
  ArrowUpRight,
  TrendingUp,
  Building2,
  BadgeCheck,
  ShieldAlert,
  Loader2,
  Layers,
  ChevronRight,
  Zap,
} from 'lucide-react';
import employeeService from '../../services/employeeService';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../components/ui/Toast';

export default function MyOverviewPage() {
  const { user } = useAuth();
  const { addToast } = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOverview = async () => {
      try {
        setLoading(true);
        const res = await employeeService.getOverview();
        if (res.data?.success) {
          setData(res.data);
        }
      } catch (err) {
        addToast(err.response?.data?.message || 'Failed to load employee dashboard.', 'error');
      } finally {
        setLoading(false);
      }
    };
    fetchOverview();
  }, []);

  if (loading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center space-y-3">
        <Loader2 className="w-8 h-8 text-tf-purple animate-spin" />
        <p className="text-xs font-semibold text-tf-text-secondary">Loading personal employee workspace...</p>
      </div>
    );
  }

  const profile = data?.profile || {};
  const skillsRadar = data?.skillsRadar || [];
  const milestones = data?.milestones || [];
  const learning = data?.learningProgress || {};
  const activities = data?.recentActivity || [];
  const upcoming = data?.upcomingItems || [];

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* ─── 1. TOP HEADER & EMPLOYEE PROFILE CARD ──────────────────────────── */}
      <div className="bg-white rounded-2xl border border-tf-border p-6 shadow-xs">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            {profile.avatar ? (
              <img
                src={profile.avatar}
                alt={profile.fullName}
                className="w-20 h-20 rounded-2xl object-cover border-2 border-tf-purple-border shadow-sm"
              />
            ) : (
              <div className="w-20 h-20 rounded-2xl bg-tf-soft-purple text-tf-purple font-bold text-2xl flex items-center justify-center border-2 border-tf-purple-border">
                {profile.fullName?.charAt(0) || 'E'}
              </div>
            )}
            <div className="space-y-1">
              <div className="flex items-center gap-2.5 flex-wrap">
                <h1 className="text-2xl font-bold text-tf-text-primary">{profile.fullName}</h1>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  {profile.status} Employee
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold bg-tf-soft-purple text-tf-purple border border-tf-purple/20">
                  {profile.employeeId}
                </span>
              </div>

              <p className="text-sm font-semibold text-tf-purple flex items-center gap-1.5">
                <span>{profile.designation}</span>
                <span className="text-tf-text-muted">•</span>
                <span className="text-tf-text-secondary">{profile.department}</span>
              </p>

              <div className="flex items-center gap-4 text-xs text-tf-text-muted flex-wrap pt-1">
                <span className="flex items-center gap-1">
                  <Building2 className="w-3.5 h-3.5 text-tf-text-secondary" />
                  {profile.organizationName}
                </span>
                <span className="flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-tf-text-secondary" />
                  Joined: {new Date(profile.joiningDate).toLocaleDateString()}
                </span>
                <span className="flex items-center gap-1">
                  <TrendingUp className="w-3.5 h-3.5 text-tf-text-secondary" />
                  Target: {profile.targetLevel}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 w-full md:w-auto">
            <div className="p-4 bg-tf-bg-secondary rounded-xl border border-tf-border/80 flex flex-col justify-center min-w-[150px]">
              <span className="text-[11px] font-bold text-tf-text-muted uppercase tracking-wider">Career Track</span>
              <span className="text-base font-bold text-tf-text-primary mt-0.5">{profile.level}</span>
              <span className="text-[10px] text-emerald-600 font-semibold mt-0.5">On Track for Promotion</span>
            </div>
          </div>
        </div>
      </div>

      {/* ─── 2. DYNAMIC SKILL RADAR & EVIDENCE BREAKDOWN ─────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-tf-border p-6 shadow-xs space-y-5">
          <div className="flex items-center justify-between border-b border-tf-border pb-4">
            <div>
              <h2 className="text-base font-bold text-tf-text-primary flex items-center gap-2">
                <Award className="w-5 h-5 text-tf-purple" />
                Dynamic Skill Matrix & Verification Radar
              </h2>
              <p className="text-xs text-tf-text-muted mt-0.5">
                Calculated from resume evidence, code projects & verified learning. No manual competency sliders.
              </p>
            </div>
            <div className="flex items-center gap-2 text-[11px] font-semibold">
              <span className="flex items-center gap-1 text-emerald-600">
                <span className="w-2 h-2 rounded-full bg-emerald-500" /> Project-Verified
              </span>
              <span className="flex items-center gap-1 text-tf-purple">
                <span className="w-2 h-2 rounded-full bg-tf-purple" /> AI-Inferred
              </span>
            </div>
          </div>

          {/* Skill items grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {skillsRadar.map((skill, idx) => {
              const isProjectVerified = skill.category === 'Project-verified';
              const isAIInferred = skill.category === 'AI-inferred';

              return (
                <div
                  key={idx}
                  className="p-3.5 rounded-xl border border-tf-border/80 bg-tf-bg-secondary/40 space-y-2 hover:border-tf-purple/40 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-tf-text-primary">{skill.name}</span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        isProjectVerified
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : isAIInferred
                          ? 'bg-purple-50 text-purple-700 border border-purple-200'
                          : 'bg-slate-100 text-slate-700 border border-slate-200'
                      }`}
                    >
                      {skill.verificationTier || skill.category}
                    </span>
                  </div>

                  {/* Progress indicator */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px] text-tf-text-muted">
                      <span>Verified Competency</span>
                      <span className="font-mono font-bold text-tf-purple">{skill.score}%</span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${skill.score}%` }}
                        transition={{ duration: 0.8, delay: idx * 0.05 }}
                        className={`h-full rounded-full ${
                          isProjectVerified
                            ? 'bg-emerald-500'
                            : isAIInferred
                            ? 'bg-tf-purple'
                            : 'bg-slate-500'
                        }`}
                      />
                    </div>
                  </div>

                  {/* Evidence tag */}
                  <div className="pt-1">
                    <p className="text-[10px] text-tf-text-muted line-clamp-1 italic">
                      Evidence: {skill.evidence?.[0] || 'Resume extraction & candidate screening.'}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* ─── 3. LEARNING PROGRESS SUMMARY ─────────────────────────────────── */}
        <div className="bg-white rounded-2xl border border-tf-border p-6 shadow-xs flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="border-b border-tf-border pb-3 flex items-center justify-between">
              <h2 className="text-base font-bold text-tf-text-primary flex items-center gap-2">
                <GraduationCap className="w-5 h-5 text-tf-purple" />
                Learning Progress
              </h2>
              <span className="text-[10px] font-bold uppercase tracking-wider text-tf-purple">Official Tracks</span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 bg-tf-bg-secondary rounded-xl text-center">
                <span className="text-2xl font-bold text-tf-text-primary block">{learning.hoursLogged || 0}</span>
                <span className="text-[11px] text-tf-text-muted font-medium">Hours Logged</span>
              </div>
              <div className="p-3 bg-tf-bg-secondary rounded-xl text-center">
                <span className="text-2xl font-bold text-tf-purple block">{learning.avgCompletionRate || 0}%</span>
                <span className="text-[11px] text-tf-text-muted font-medium">Avg Completion</span>
              </div>
            </div>

            <div className="space-y-2.5 pt-2">
              <span className="text-xs font-bold text-tf-text-secondary block">Enrolled Courses ({learning.totalCourses || 0})</span>
              {learning.courses && learning.courses.length > 0 ? (
                learning.courses.map((c, i) => (
                  <div key={i} className="p-2.5 rounded-lg border border-tf-border text-xs space-y-1.5">
                    <div className="flex justify-between font-semibold text-tf-text-primary">
                      <span className="truncate">{c.title}</span>
                      <span className="text-tf-purple font-mono">{c.progress}%</span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-slate-100 overflow-hidden">
                      <div className="h-full bg-tf-purple rounded-full" style={{ width: `${c.progress}%` }} />
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-xs text-tf-text-muted italic">No active courses yet. Explore Learning Hub to enroll.</p>
              )}
            </div>
          </div>

          <a
            href="/employee/learning"
            className="w-full py-2.5 px-4 rounded-xl bg-tf-soft-purple text-tf-purple text-xs font-bold text-center hover:bg-tf-purple hover:text-white transition-colors flex items-center justify-center gap-1.5"
          >
            <span>Explore Curated Courses</span>
            <ChevronRight className="w-4 h-4" />
          </a>
        </div>
      </div>

      {/* ─── 4. CAREER MILESTONES & UPCOMING DEADLINES ────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Career Growth Milestones */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-tf-border p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-tf-border pb-3">
            <h2 className="text-base font-bold text-tf-text-primary flex items-center gap-2">
              <Target className="w-5 h-5 text-tf-purple" />
              Career Growth Milestones
            </h2>
            <a href="/employee/development" className="text-xs font-bold text-tf-purple hover:underline flex items-center gap-1">
              Manage Goals <ChevronRight className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="space-y-3">
            {milestones.map((m) => (
              <div
                key={m.id}
                className="p-4 rounded-xl border border-tf-border bg-tf-bg-secondary/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
              >
                <div className="space-y-1 max-w-lg">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-xs text-tf-text-primary">{m.title}</span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        m.priority === 'High'
                          ? 'bg-rose-50 text-rose-700 border border-rose-200'
                          : 'bg-blue-50 text-blue-700 border border-blue-200'
                      }`}
                    >
                      {m.priority}
                    </span>
                  </div>
                  <p className="text-[11px] text-tf-text-secondary">{m.description}</p>
                  <p className="text-[10px] text-tf-text-muted">Target: {new Date(m.targetDate).toLocaleDateString()}</p>
                </div>

                <div className="w-full sm:w-44 space-y-1 shrink-0">
                  <div className="flex justify-between text-[11px] font-bold">
                    <span className="text-tf-text-muted">{m.status}</span>
                    <span className="text-tf-purple">{m.progress}%</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden">
                    <div className="h-full bg-tf-purple rounded-full" style={{ width: `${m.progress}%` }} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Upcoming Items & Real Activity Stream */}
        <div className="bg-white rounded-2xl border border-tf-border p-6 shadow-xs space-y-6">
          {/* Upcoming deadlines */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-tf-text-muted flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-tf-purple" />
              Upcoming Deliverables
            </h3>
            {upcoming.length > 0 ? (
              upcoming.map((item, i) => (
                <div key={i} className="p-2.5 rounded-lg bg-tf-bg-secondary text-xs flex justify-between items-center">
                  <div>
                    <p className="font-bold text-tf-text-primary truncate max-w-[180px]">{item.title}</p>
                    <span className="text-[10px] text-tf-text-muted">{item.type}</span>
                  </div>
                  <span className="text-[10px] font-mono font-bold text-rose-600 bg-rose-50 px-2 py-0.5 rounded">
                    {new Date(item.dueDate).toLocaleDateString()}
                  </span>
                </div>
              ))
            ) : (
              <p className="text-xs text-tf-text-muted italic">No immediate deadlines pending.</p>
            )}
          </div>

          {/* Recent real activity log */}
          <div className="space-y-3 pt-3 border-t border-tf-border">
            <h3 className="text-xs font-bold uppercase tracking-wider text-tf-text-muted flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-tf-purple" />
              Recent System Activity
            </h3>
            <div className="space-y-2">
              {activities.map((act) => (
                <div key={act.id} className="text-xs border-l-2 border-tf-purple pl-2.5 py-0.5 space-y-0.5">
                  <p className="font-semibold text-tf-text-primary leading-tight">{act.title}</p>
                  <p className="text-[10px] text-tf-text-muted">{act.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
