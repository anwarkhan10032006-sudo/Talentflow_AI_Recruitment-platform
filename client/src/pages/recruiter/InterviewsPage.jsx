import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calendar as CalendarIcon,
  Clock,
  Video,
  User,
  CheckCircle2,
  AlertTriangle,
  FileEdit,
  PlusCircle,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  Filter,
  Search,
  Building2,
  Sparkles,
  X,
  Check,
  RotateCcw,
  Star,
  MapPin,
  CalendarDays,
  List,
} from 'lucide-react';
import recruiterService from '../../services/recruiterService';
import { useToast } from '../../components/ui/Toast';
import { useAuth } from '../../context/AuthContext';

export default function InterviewsPage() {
  const { user } = useAuth();
  const { addToast } = useToast();

  const [loading, setLoading] = useState(true);
  const [interviews, setInterviews] = useState([]);
  const [stats, setStats] = useState({
    upcoming: 0,
    today: 0,
    pendingConfirmation: 0,
    rescheduleRequested: 0,
    completed: 0,
    feedbackPending: 0,
  });

  // Filters & Views
  const [activeFilter, setActiveFilter] = useState('all'); // all, today, upcoming, pending, reschedule, feedback_pending
  const [viewMode, setViewMode] = useState('list'); // 'list' or 'calendar'
  const [calendarScope, setCalendarScope] = useState('month'); // 'month' | 'week' | 'day'
  const [selectedCalendarDate, setSelectedCalendarDate] = useState(new Date());

  // Schedule Interview Modal
  const [scheduleModalOpen, setScheduleModalOpen] = useState(false);
  const [candidateList, setCandidateList] = useState([]);
  const [scheduleForm, setScheduleForm] = useState({
    applicationId: '',
    round: 'Round 1: Technical Evaluation',
    interviewType: 'Technical',
    date: new Date(Date.now() + 86400000).toISOString().slice(0, 10),
    startTime: '10:00 AM',
    endTime: '11:00 AM',
    timezone: 'Asia/Kolkata',
    interviewerName: user?.fullName || 'Senior Technical Lead',
    interviewerEmail: user?.email || '',
    meetingLink: 'https://meet.talentflow.ai/tf-room',
    instructions: 'Please join 5 minutes early with your video camera turned on and code editor ready.',
  });
  const [scheduling, setScheduling] = useState(false);

  // Reschedule Review Modal
  const [reviewInterview, setReviewInterview] = useState(null);
  const [reviewAction, setReviewAction] = useState('approve');
  const [reviewResponse, setReviewResponse] = useState('');
  const [reviewNewDate, setReviewNewDate] = useState('');
  const [reviewNewStartTime, setReviewNewStartTime] = useState('');
  const [reviewing, setReviewing] = useState(false);

  // Submit Feedback Modal
  const [feedbackInterview, setFeedbackInterview] = useState(null);
  const [feedbackForm, setFeedbackForm] = useState({
    technicalKnowledge: 4,
    problemSolving: 4,
    communication: 4,
    practicalSkills: 4,
    overallScore: 80,
    strengths: '',
    areasForImprovement: '',
    comments: '',
    recommendation: 'Proceed',
  });
  const [submittingFeedback, setSubmittingFeedback] = useState(false);

  // Load Interviews from Backend
  const loadInterviews = useCallback(async () => {
    try {
      setLoading(true);
      const params = {};
      if (activeFilter !== 'all') {
        params.filter = activeFilter;
      }
      const res = await recruiterService.getInterviews(params);
      if (res.data?.success) {
        setInterviews(res.data.interviews || []);
        if (res.data.stats) {
          setStats(res.data.stats);
        }
      }
    } catch (err) {
      console.error('Failed to load interviews:', err);
      addToast('Failed to load scheduled interviews.', 'error');
    } finally {
      setLoading(false);
    }
  }, [activeFilter, addToast]);

  useEffect(() => {
    loadInterviews();
  }, [loadInterviews]);

  // Load Candidates when opening schedule modal
  const openScheduleModal = async () => {
    try {
      const res = await recruiterService.getCandidates({ limit: 100 });
      if (res.data?.success) {
        setCandidateList(res.data.candidates || []);
        if (res.data.candidates?.length > 0 && !scheduleForm.applicationId) {
          setScheduleForm((prev) => ({
            ...prev,
            applicationId: res.data.candidates[0]._id,
          }));
        }
      }
    } catch (e) {
      console.error(e);
    }
    setScheduleModalOpen(true);
  };

  // Submit Schedule Form
  const handleScheduleSubmit = async (e) => {
    e.preventDefault();
    if (!scheduleForm.applicationId) {
      addToast('Please select a candidate to schedule.', 'error');
      return;
    }

    try {
      setScheduling(true);
      const payload = {
        applicationId: scheduleForm.applicationId,
        round: scheduleForm.round,
        interviewType: scheduleForm.interviewType,
        date: scheduleForm.date,
        startTime: scheduleForm.startTime,
        endTime: scheduleForm.endTime,
        timezone: scheduleForm.timezone,
        interviewer: {
          name: scheduleForm.interviewerName,
          email: scheduleForm.interviewerEmail,
        },
        meetingLink: scheduleForm.meetingLink,
        instructions: scheduleForm.instructions,
      };

      const res = await recruiterService.scheduleInterview(payload);
      if (res.data?.success) {
        addToast(res.data.message || 'Interview scheduled successfully!', 'success');
        setScheduleModalOpen(false);
        await loadInterviews();
      }
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to schedule interview.', 'error');
    } finally {
      setScheduling(false);
    }
  };

  // Submit Reschedule Review
  const handleRescheduleSubmit = async (e) => {
    e.preventDefault();
    if (!reviewInterview) return;

    try {
      setReviewing(true);
      const res = await recruiterService.reviewRescheduleRequest(
        reviewInterview._id,
        reviewAction,
        reviewResponse,
        reviewNewDate,
        reviewNewStartTime
      );

      if (res.data?.success) {
        addToast(`Reschedule request processed: ${reviewAction}`, 'success');
        setReviewInterview(null);
        await loadInterviews();
      }
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to process reschedule review.', 'error');
    } finally {
      setReviewing(false);
    }
  };

  // Submit Feedback Form
  const handleFeedbackSubmit = async (e) => {
    e.preventDefault();
    if (!feedbackInterview) return;

    try {
      setSubmittingFeedback(true);
      const res = await recruiterService.submitInterviewFeedback(
        feedbackInterview._id,
        feedbackForm
      );

      if (res.data?.success) {
        addToast('Evaluation scorecard submitted successfully!', 'success');
        setFeedbackInterview(null);
        await loadInterviews();
      }
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to submit feedback.', 'error');
    } finally {
      setSubmittingFeedback(false);
    }
  };

  // Direct Cancel Interview Session
  const handleDirectCancel = async (item) => {
    if (!window.confirm(`Are you sure you want to cancel the interview for ${item.candidate?.fullName}?`)) return;
    try {
      const res = await recruiterService.reviewRescheduleRequest(
        item._id,
        'cancel',
        'Interview cancelled by hiring team.'
      );
      if (res.data?.success) {
        addToast('Interview session cancelled successfully.', 'success');
        await loadInterviews();
      }
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to cancel interview.', 'error');
    }
  };

  // Calendar Helpers
  const getDaysInMonth = (year, month) => new Date(year, month + 1, 0).getDate();
  const getFirstDayOfMonth = (year, month) => new Date(year, month, 1).getDay();

  const currentYear = selectedCalendarDate.getFullYear();
  const currentMonth = selectedCalendarDate.getMonth();
  const daysInCurrentMonth = getDaysInMonth(currentYear, currentMonth);
  const firstDay = getFirstDayOfMonth(currentYear, currentMonth);

  const prevMonth = () => {
    setSelectedCalendarDate(new Date(currentYear, currentMonth - 1, 1));
  };
  const nextMonth = () => {
    setSelectedCalendarDate(new Date(currentYear, currentMonth + 1, 1));
  };

  const prevWeek = () => {
    setSelectedCalendarDate(new Date(selectedCalendarDate.getTime() - 7 * 86400000));
  };
  const nextWeek = () => {
    setSelectedCalendarDate(new Date(selectedCalendarDate.getTime() + 7 * 86400000));
  };

  const prevDay = () => {
    setSelectedCalendarDate(new Date(selectedCalendarDate.getTime() - 86400000));
  };
  const nextDay = () => {
    setSelectedCalendarDate(new Date(selectedCalendarDate.getTime() + 86400000));
  };

  const handlePrev = () => {
    if (calendarScope === 'month') prevMonth();
    else if (calendarScope === 'week') prevWeek();
    else prevDay();
  };

  const handleNext = () => {
    if (calendarScope === 'month') nextMonth();
    else if (calendarScope === 'week') nextWeek();
    else nextDay();
  };

  const getWeekDays = (baseDate) => {
    const curr = new Date(baseDate);
    const dayOfWeek = curr.getDay(); // 0 is Sunday
    const startOfWeek = new Date(curr);
    startOfWeek.setDate(curr.getDate() - dayOfWeek);
    startOfWeek.setHours(0, 0, 0, 0);

    const week = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(startOfWeek);
      d.setDate(startOfWeek.getDate() + i);
      week.push(d);
    }
    return week;
  };

  const getInterviewsForExactDate = (targetDate) => {
    const tYear = targetDate.getFullYear();
    const tMonth = targetDate.getMonth();
    const tDay = targetDate.getDate();
    return interviews.filter((item) => {
      if (!item.date) return false;
      const d = new Date(item.date);
      return d.getFullYear() === tYear && d.getMonth() === tMonth && d.getDate() === tDay;
    });
  };

  const getInterviewsForDate = (dayNumber) => {
    return interviews.filter((item) => {
      if (!item.date) return false;
      const d = new Date(item.date);
      return (
        d.getDate() === dayNumber &&
        d.getMonth() === currentMonth &&
        d.getFullYear() === currentYear
      );
    });
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* ─── PAGE HEADER & QUICK ACTIONS ──────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-tf-text-primary tracking-tight">
            Interview Operations
          </h1>
          <p className="text-xs text-tf-text-muted mt-1">
            Schedule multi-round evaluations, review candidate reschedules, and submit scorecards.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {/* View mode toggle */}
          <div className="flex items-center bg-white p-1 rounded-xl border border-tf-border shadow-xs">
            <button
              onClick={() => setViewMode('list')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                viewMode === 'list'
                  ? 'bg-tf-purple text-white shadow-xs'
                  : 'text-tf-text-secondary hover:text-tf-text-primary'
              }`}
            >
              <List className="w-3.5 h-3.5" />
              <span>List View</span>
            </button>
            <button
              onClick={() => setViewMode('calendar')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                viewMode === 'calendar'
                  ? 'bg-tf-purple text-white shadow-xs'
                  : 'text-tf-text-secondary hover:text-tf-text-primary'
              }`}
            >
              <CalendarDays className="w-3.5 h-3.5" />
              <span>Calendar View</span>
            </button>
          </div>

          <button
            onClick={openScheduleModal}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-tf-purple hover:bg-tf-purple-deep text-white text-xs font-bold rounded-xl shadow-xs transition-colors"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Schedule Round</span>
          </button>
        </div>
      </div>

      {/* ─── METRICS CARDS STRIP ─────────────────────────────────────────── */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <button
          onClick={() => setActiveFilter('upcoming')}
          className={`p-3.5 rounded-2xl border text-left transition-all ${
            activeFilter === 'upcoming'
              ? 'bg-purple-50/90 border-purple-300 ring-2 ring-tf-purple/20'
              : 'bg-white border-tf-border hover:border-purple-200'
          }`}
        >
          <span className="text-[11px] font-bold text-tf-text-muted block">Upcoming</span>
          <span className="text-xl font-black text-purple-700 mt-1 block">{stats.upcoming}</span>
        </button>

        <button
          onClick={() => setActiveFilter('today')}
          className={`p-3.5 rounded-2xl border text-left transition-all ${
            activeFilter === 'today'
              ? 'bg-blue-50/90 border-blue-300 ring-2 ring-blue-500/20'
              : 'bg-white border-tf-border hover:border-blue-200'
          }`}
        >
          <span className="text-[11px] font-bold text-tf-text-muted block">Today's Sessions</span>
          <span className="text-xl font-black text-blue-700 mt-1 block">{stats.today}</span>
        </button>

        <button
          onClick={() => setActiveFilter('pending')}
          className={`p-3.5 rounded-2xl border text-left transition-all ${
            activeFilter === 'pending'
              ? 'bg-amber-50/90 border-amber-300 ring-2 ring-amber-500/20'
              : 'bg-white border-tf-border hover:border-amber-200'
          }`}
        >
          <span className="text-[11px] font-bold text-tf-text-muted block">Pending Confirm</span>
          <span className="text-xl font-black text-amber-700 mt-1 block">{stats.pendingConfirmation}</span>
        </button>

        <button
          onClick={() => setActiveFilter('reschedule')}
          className={`p-3.5 rounded-2xl border text-left transition-all ${
            activeFilter === 'reschedule'
              ? 'bg-rose-50/90 border-rose-300 ring-2 ring-rose-500/20'
              : 'bg-white border-tf-border hover:border-rose-200'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-rose-700 block">Reschedules</span>
            {stats.rescheduleRequested > 0 && (
              <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
            )}
          </div>
          <span className="text-xl font-black text-rose-700 mt-1 block">{stats.rescheduleRequested}</span>
        </button>

        <button
          onClick={() => setActiveFilter('feedback_pending')}
          className={`p-3.5 rounded-2xl border text-left transition-all ${
            activeFilter === 'feedback_pending'
              ? 'bg-indigo-50/90 border-indigo-300 ring-2 ring-indigo-500/20'
              : 'bg-white border-tf-border hover:border-indigo-200'
          }`}
        >
          <span className="text-[11px] font-bold text-tf-text-muted block">Scorecards Due</span>
          <span className="text-xl font-black text-indigo-700 mt-1 block">{stats.feedbackPending}</span>
        </button>

        <button
          onClick={() => setActiveFilter('all')}
          className={`p-3.5 rounded-2xl border text-left transition-all ${
            activeFilter === 'all'
              ? 'bg-tf-bg-secondary border-tf-purple ring-2 ring-tf-purple/20'
              : 'bg-white border-tf-border hover:border-tf-border'
          }`}
        >
          <span className="text-[11px] font-bold text-tf-text-muted block">All Interviews</span>
          <span className="text-xl font-black text-tf-text-primary mt-1 block">{interviews.length}</span>
        </button>
      </div>

      {/* ─── MAIN CONTENT VIEW (LIST OR CALENDAR) ─────────────────────────── */}
      {viewMode === 'list' ? (
        /* ─── LIST VIEW ─────────────────────────────────────────────────── */
        <div className="bg-white rounded-2xl border border-tf-border p-5 shadow-xs">
          <div className="flex items-center justify-between pb-4 mb-4 border-b border-tf-border">
            <h2 className="text-sm font-bold text-tf-text-primary flex items-center gap-2">
              <CalendarIcon className="w-4 h-4 text-tf-purple" />
              <span>Scheduled Interviews ({interviews.length})</span>
            </h2>

            {activeFilter !== 'all' && (
              <button
                onClick={() => setActiveFilter('all')}
                className="text-xs font-bold text-tf-purple hover:underline flex items-center gap-1"
              >
                <span>Clear Filter</span>
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {loading ? (
            <div className="py-16 text-center">
              <div className="w-8 h-8 border-2 border-tf-purple/30 border-t-tf-purple rounded-full animate-spin mx-auto mb-2" />
              <p className="text-xs font-semibold text-tf-text-muted">Loading scheduled sessions...</p>
            </div>
          ) : interviews.length === 0 ? (
            <div className="text-center py-16 text-tf-text-muted">
              <CalendarIcon className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <p className="text-sm font-bold text-tf-text-primary">No interviews found</p>
              <p className="text-xs text-tf-text-muted mt-1">
                There are no scheduled interviews matching the current filter.
              </p>
              <button
                onClick={openScheduleModal}
                className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 bg-tf-purple text-white text-xs font-bold rounded-xl"
              >
                <PlusCircle className="w-3.5 h-3.5" /> Schedule New Round
              </button>
            </div>
          ) : (
            <div className="space-y-3.5">
              {interviews.map((item) => {
                const interviewDate = item.date ? new Date(item.date).toLocaleDateString() : '-';
                const isRescheduleReq = item.confirmationStatus === 'Reschedule Requested';
                const isCompleted = item.status === 'Completed';
                const hasScorecard = item.evaluation?.recommendation && item.evaluation.recommendation !== 'Pending';

                return (
                  <div
                    key={item._id}
                    className="p-4 rounded-xl border border-tf-border hover:border-tf-purple/30 bg-white transition-all shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                  >
                    {/* Candidate & Job Info */}
                    <div className="flex items-start gap-3.5">
                      <div className="w-10 h-10 rounded-full bg-tf-soft-purple text-tf-purple font-bold text-sm flex items-center justify-center shrink-0 border border-tf-purple-border overflow-hidden">
                        {item.candidate?.candidateProfile?.profilePhoto ? (
                          <img
                            src={item.candidate.candidateProfile.profilePhoto}
                            alt=""
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          item.candidate?.fullName?.charAt(0) || 'C'
                        )}
                      </div>

                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <Link
                            to={`/recruiter/candidates/${item.application}`}
                            className="text-sm font-bold text-tf-text-primary hover:text-tf-purple"
                          >
                            {item.candidate?.fullName}
                          </Link>
                          <span className="px-2 py-0.5 rounded-md bg-tf-soft-purple text-tf-purple text-[10px] font-bold border border-tf-purple-border">
                            {item.round}
                          </span>
                        </div>

                        <p className="text-xs text-tf-text-muted mt-0.5">
                          Position: <strong className="text-tf-text-secondary">{item.job?.title}</strong> ({item.job?.department})
                        </p>

                        <div className="flex items-center gap-3 mt-2 text-[11px] text-tf-text-muted flex-wrap">
                          <span className="flex items-center gap-1 font-bold text-tf-text-secondary">
                            <Clock className="w-3.5 h-3.5 text-tf-purple" />
                            {interviewDate} at {item.startTime} ({item.timezone})
                          </span>
                          <span>•</span>
                          <span className="flex items-center gap-1">
                            <User className="w-3.5 h-3.5 text-tf-text-muted" />
                            Interviewer: {item.interviewer?.name || 'Recruiter'}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Status & Action Controls */}
                    <div className="flex items-center gap-2.5 flex-wrap lg:justify-end border-t lg:border-t-0 pt-3 lg:pt-0 border-tf-border">
                      {/* Confirmation Badge */}
                      <span
                        className={`px-2.5 py-1 rounded-lg text-xs font-bold border ${
                          isRescheduleReq
                            ? 'bg-rose-50 text-rose-700 border-rose-300 animate-pulse'
                            : item.confirmationStatus === 'Confirmed'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : isCompleted
                            ? 'bg-blue-50 text-blue-700 border-blue-200'
                            : 'bg-amber-50 text-amber-700 border-amber-200'
                        }`}
                      >
                        {item.confirmationStatus || item.status}
                      </span>

                      {/* Join Meeting Link */}
                      {item.meetingLink && (
                        <a
                          href={item.meetingLink}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-tf-bg-secondary hover:bg-tf-soft-purple hover:text-tf-purple text-tf-text-secondary text-xs font-bold rounded-xl transition-colors border border-tf-border"
                        >
                          <Video className="w-3.5 h-3.5 text-tf-purple" />
                          <span>Meeting Room</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}

                      {/* Reschedule Review Button */}
                      {isRescheduleReq && (
                        <button
                          onClick={() => {
                            setReviewInterview(item);
                            setReviewAction('approve');
                            setReviewResponse('');
                            setReviewNewDate(item.date ? item.date.slice(0, 10) : '');
                            setReviewNewStartTime(item.startTime || '');
                          }}
                          className="inline-flex items-center gap-1 px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl shadow-xs transition-colors"
                        >
                          <AlertTriangle className="w-3.5 h-3.5" />
                          <span>Review Reschedule</span>
                        </button>
                      )}

                      {/* Feedback Scorecard Button */}
                      <button
                        onClick={() => {
                          setFeedbackInterview(item);
                          setFeedbackForm({
                            technicalKnowledge: item.evaluation?.technicalKnowledge || 4,
                            problemSolving: item.evaluation?.problemSolving || 4,
                            communication: item.evaluation?.communication || 4,
                            practicalSkills: item.evaluation?.practicalSkills || 4,
                            overallScore: item.evaluation?.overallScore || 80,
                            strengths: item.evaluation?.strengths || '',
                            areasForImprovement: item.evaluation?.areasForImprovement || '',
                            comments: item.evaluation?.comments || '',
                            recommendation: item.evaluation?.recommendation || 'Proceed',
                          });
                        }}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-xl transition-colors ${
                          hasScorecard
                            ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100'
                            : 'bg-tf-purple hover:bg-tf-purple-deep text-white shadow-xs'
                        }`}
                      >
                        <FileEdit className="w-3.5 h-3.5" />
                        <span>{hasScorecard ? 'Update Scorecard' : 'Submit Scorecard'}</span>
                      </button>

                      {/* Quick Cancel Button for Active Sessions */}
                      {item.status !== 'Cancelled' && item.status !== 'Completed' && (
                        <button
                          onClick={() => handleDirectCancel(item)}
                          className="px-2.5 py-1.5 text-xs font-bold text-rose-600 hover:bg-rose-50 rounded-xl transition-colors border border-transparent hover:border-rose-200"
                          title="Cancel scheduled session"
                        >
                          Cancel
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        /* ─── CALENDAR VIEW (MONTH / WEEK / DAY) ─────────────────────────── */
        <div className="bg-white rounded-2xl border border-tf-border p-6 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-tf-border gap-3">
            <div className="flex items-center gap-3">
              <h2 className="text-base font-bold text-tf-text-primary">
                {calendarScope === 'month' &&
                  selectedCalendarDate.toLocaleString('default', { month: 'long', year: 'numeric' })}
                {calendarScope === 'week' && (() => {
                  const days = getWeekDays(selectedCalendarDate);
                  return `Week of ${days[0].toLocaleDateString('default', { month: 'short', day: 'numeric' })} – ${days[6].toLocaleDateString('default', { month: 'short', day: 'numeric', year: 'numeric' })}`;
                })()}
                {calendarScope === 'day' &&
                  selectedCalendarDate.toLocaleDateString('default', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
              </h2>

              {/* Calendar Scope Switcher */}
              <div className="flex items-center bg-tf-bg-secondary p-0.5 rounded-lg border border-tf-border text-xs">
                <button
                  type="button"
                  onClick={() => setCalendarScope('month')}
                  className={`px-2.5 py-1 rounded-md font-bold transition-all ${
                    calendarScope === 'month' ? 'bg-white text-tf-purple shadow-xs' : 'text-tf-text-secondary hover:text-tf-text-primary'
                  }`}
                >
                  Month
                </button>
                <button
                  type="button"
                  onClick={() => setCalendarScope('week')}
                  className={`px-2.5 py-1 rounded-md font-bold transition-all ${
                    calendarScope === 'week' ? 'bg-white text-tf-purple shadow-xs' : 'text-tf-text-secondary hover:text-tf-text-primary'
                  }`}
                >
                  Week
                </button>
                <button
                  type="button"
                  onClick={() => setCalendarScope('day')}
                  className={`px-2.5 py-1 rounded-md font-bold transition-all ${
                    calendarScope === 'day' ? 'bg-white text-tf-purple shadow-xs' : 'text-tf-text-secondary hover:text-tf-text-primary'
                  }`}
                >
                  Day
                </button>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setSelectedCalendarDate(new Date())}
                className="px-2.5 py-1 text-xs font-bold rounded-lg border border-tf-border hover:bg-tf-bg-secondary text-tf-text-secondary"
              >
                Today
              </button>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={handlePrev}
                  className="p-1.5 rounded-lg border border-tf-border hover:bg-tf-bg-secondary text-tf-text-secondary"
                  title="Previous"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  className="p-1.5 rounded-lg border border-tf-border hover:bg-tf-bg-secondary text-tf-text-secondary"
                  title="Next"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* 1. MONTH VIEW */}
          {calendarScope === 'month' && (
            <div className="grid grid-cols-7 gap-2">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
                <div
                  key={d}
                  className="text-center text-[11px] font-bold text-tf-text-muted uppercase tracking-wider py-1"
                >
                  {d}
                </div>
              ))}

              {/* Empty slots before first day */}
              {Array.from({ length: firstDay }).map((_, i) => (
                <div key={`empty-${i}`} className="min-h-[90px] p-1.5 bg-tf-bg-secondary/30 rounded-xl" />
              ))}

              {/* Calendar Days */}
              {Array.from({ length: daysInCurrentMonth }).map((_, i) => {
                const dayNumber = i + 1;
                const dayInterviews = getInterviewsForDate(dayNumber);
                const isToday =
                  new Date().getDate() === dayNumber &&
                  new Date().getMonth() === currentMonth &&
                  new Date().getFullYear() === currentYear;

                return (
                  <div
                    key={`day-${dayNumber}`}
                    onClick={() => {
                      setSelectedCalendarDate(new Date(currentYear, currentMonth, dayNumber));
                      setCalendarScope('day');
                    }}
                    className={`min-h-[95px] p-2 rounded-xl border transition-all flex flex-col justify-between cursor-pointer ${
                      isToday
                        ? 'border-tf-purple bg-tf-soft-purple/20'
                        : 'border-tf-border bg-white hover:border-tf-purple/40 hover:shadow-xs'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className={`text-xs font-bold ${
                          isToday ? 'w-5 h-5 rounded-full bg-tf-purple text-white flex items-center justify-center text-[10px]' : 'text-tf-text-secondary'
                        }`}
                      >
                        {dayNumber}
                      </span>
                      {dayInterviews.length > 0 && (
                        <span className="text-[10px] font-bold text-tf-purple bg-tf-soft-purple px-1.5 py-0.5 rounded-full">
                          {dayInterviews.length}
                        </span>
                      )}
                    </div>

                    <div className="space-y-1 mt-1 overflow-y-auto max-h-[60px]">
                      {dayInterviews.map((iv) => (
                        <div
                          key={iv._id}
                          className="text-[9px] font-bold p-1 rounded bg-tf-soft-purple text-tf-purple truncate"
                          title={`${iv.candidate?.fullName} - ${iv.startTime}`}
                        >
                          {iv.startTime}: {iv.candidate?.fullName}
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* 2. WEEK VIEW */}
          {calendarScope === 'week' && (
            <div className="grid grid-cols-1 md:grid-cols-7 gap-3">
              {getWeekDays(selectedCalendarDate).map((day) => {
                const daySessions = getInterviewsForExactDate(day);
                const isToday =
                  new Date().getDate() === day.getDate() &&
                  new Date().getMonth() === day.getMonth() &&
                  new Date().getFullYear() === day.getFullYear();

                return (
                  <div
                    key={day.toISOString()}
                    className={`rounded-xl border p-3 flex flex-col justify-between min-h-[220px] transition-all ${
                      isToday ? 'border-tf-purple bg-tf-soft-purple/10' : 'border-tf-border bg-white'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between pb-2 mb-2 border-b border-tf-border">
                        <div>
                          <p className="text-[10px] font-bold text-tf-text-muted uppercase">
                            {day.toLocaleDateString('default', { weekday: 'short' })}
                          </p>
                          <p className={`text-sm font-black ${isToday ? 'text-tf-purple' : 'text-tf-text-primary'}`}>
                            {day.getDate()}
                          </p>
                        </div>
                        {isToday && (
                          <span className="text-[9px] font-bold bg-tf-purple text-white px-1.5 py-0.5 rounded-md">
                            Today
                          </span>
                        )}
                      </div>

                      <div className="space-y-2 mt-2">
                        {daySessions.length === 0 ? (
                          <p className="text-[11px] text-tf-text-muted italic py-4 text-center">No sessions</p>
                        ) : (
                          daySessions.map((iv) => (
                            <div
                              key={iv._id}
                              className="p-2 rounded-lg bg-tf-bg-secondary/60 border border-tf-border hover:border-tf-purple text-xs space-y-1 transition-all"
                            >
                              <div className="flex items-center justify-between">
                                <span className="font-bold text-tf-purple text-[10px]">{iv.startTime}</span>
                                <span className="text-[9px] px-1 rounded bg-white text-tf-text-secondary border border-tf-border">
                                  {iv.confirmationStatus || iv.status}
                                </span>
                              </div>
                              <p className="font-bold text-tf-text-primary truncate">{iv.candidate?.fullName}</p>
                              <p className="text-[10px] text-tf-text-muted truncate">{iv.round}</p>
                            </div>
                          ))
                        )}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setSelectedCalendarDate(day);
                        setCalendarScope('day');
                      }}
                      className="mt-3 w-full py-1 text-[10px] font-bold text-tf-purple hover:underline text-center"
                    >
                      View Day Agenda →
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {/* 3. DAY VIEW */}
          {calendarScope === 'day' && (() => {
            const daySessions = getInterviewsForExactDate(selectedCalendarDate);

            return (
              <div className="space-y-4">
                <div className="p-3 bg-tf-bg-secondary/50 rounded-xl border border-tf-border flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CalendarDays className="w-4 h-4 text-tf-purple" />
                    <span className="text-xs font-bold text-tf-text-primary">
                      {daySessions.length} interview session{daySessions.length === 1 ? '' : 's'} scheduled for this day
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setCalendarScope('week')}
                    className="text-xs font-bold text-tf-purple hover:underline"
                  >
                    ← Back to Week View
                  </button>
                </div>

                {daySessions.length === 0 ? (
                  <div className="py-12 text-center bg-tf-bg-secondary/30 rounded-2xl border border-dashed border-tf-border">
                    <CalendarIcon className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                    <p className="text-xs font-bold text-tf-text-secondary">No interview rounds scheduled for this day.</p>
                    <button
                      onClick={openScheduleModal}
                      className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 bg-tf-purple text-white text-xs font-bold rounded-xl"
                    >
                      <PlusCircle className="w-3.5 h-3.5" />
                      <span>Schedule Interview</span>
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {daySessions.map((iv) => (
                      <div
                        key={iv._id}
                        className="p-4 rounded-xl border border-tf-border bg-white flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-2xs hover:border-tf-purple/40 transition-all"
                      >
                        <div className="flex items-start gap-3">
                          <div className="w-10 h-10 rounded-xl bg-tf-purple/10 text-tf-purple font-black flex items-center justify-center shrink-0">
                            {iv.candidate?.fullName?.charAt(0) || 'C'}
                          </div>
                          <div>
                            <div className="flex items-center gap-2 flex-wrap">
                              <Link
                                to={`/recruiter/candidates/${iv.application}`}
                                className="text-sm font-bold text-tf-text-primary hover:text-tf-purple"
                              >
                                {iv.candidate?.fullName}
                              </Link>
                              <span className="px-2 py-0.5 rounded-md bg-tf-soft-purple text-tf-purple text-[10px] font-bold">
                                {iv.round}
                              </span>
                            </div>
                            <p className="text-xs text-tf-text-muted mt-0.5">
                              {iv.job?.title} • {iv.job?.department}
                            </p>
                            <p className="text-[11px] text-tf-text-secondary mt-1 flex items-center gap-1 font-bold">
                              <Clock className="w-3 h-3 text-tf-purple" />
                              {iv.startTime} – {iv.endTime} ({iv.timezone || 'Asia/Kolkata'}) • Interviewer: {iv.interviewer?.name || 'Recruiter'}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="px-2.5 py-1 rounded-lg text-xs font-bold border bg-tf-bg-secondary text-tf-text-secondary border-tf-border">
                            {iv.confirmationStatus || iv.status}
                          </span>
                          {iv.meetingLink && (
                            <a
                              href={iv.meetingLink}
                              target="_blank"
                              rel="noreferrer"
                              className="px-3 py-1.5 bg-tf-bg-secondary hover:bg-tf-soft-purple hover:text-tf-purple text-xs font-bold rounded-xl border border-tf-border inline-flex items-center gap-1"
                            >
                              <Video className="w-3.5 h-3.5 text-tf-purple" />
                              <span>Join Room</span>
                            </a>
                          )}
                          <button
                            onClick={() => {
                              setFeedbackInterview(iv);
                              setFeedbackForm({
                                technicalKnowledge: iv.evaluation?.technicalKnowledge || 4,
                                problemSolving: iv.evaluation?.problemSolving || 4,
                                communication: iv.evaluation?.communication || 4,
                                practicalSkills: iv.evaluation?.practicalSkills || 4,
                                overallScore: iv.evaluation?.overallScore || 80,
                                strengths: iv.evaluation?.strengths || '',
                                areasForImprovement: iv.evaluation?.areasForImprovement || '',
                                comments: iv.evaluation?.comments || '',
                                recommendation: iv.evaluation?.recommendation || 'Proceed',
                              });
                            }}
                            className="px-3 py-1.5 bg-tf-purple text-white text-xs font-bold rounded-xl shadow-xs"
                          >
                            Scorecard
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })()}
        </div>
      )}

      {/* ─── SCHEDULE INTERVIEW MODAL ─────────────────────────────────────── */}
      <AnimatePresence>
        {scheduleModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-xl bg-white rounded-2xl border border-tf-border p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between pb-3 border-b border-tf-border">
                <div className="flex items-center gap-2">
                  <CalendarIcon className="w-5 h-5 text-tf-purple" />
                  <h3 className="text-base font-bold text-tf-text-primary">Schedule Interview Round</h3>
                </div>
                <button
                  onClick={() => setScheduleModalOpen(false)}
                  className="p-1 rounded-lg text-tf-text-muted hover:bg-tf-bg-secondary"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleScheduleSubmit} className="space-y-4 text-xs">
                {/* Candidate Selection */}
                <div>
                  <label className="block font-bold text-tf-text-secondary mb-1">
                    Select Candidate Application *
                  </label>
                  <select
                    required
                    value={scheduleForm.applicationId}
                    onChange={(e) => setScheduleForm({ ...scheduleForm, applicationId: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-tf-border font-medium outline-none focus:border-tf-purple"
                  >
                    <option value="">-- Choose Candidate --</option>
                    {candidateList.map((c) => (
                      <option key={c._id} value={c._id}>
                        {c.candidate?.fullName} ({c.job?.title} • {c.matchScore}% Fit)
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-bold text-tf-text-secondary mb-1">Round Title *</label>
                    <input
                      type="text"
                      required
                      value={scheduleForm.round}
                      onChange={(e) => setScheduleForm({ ...scheduleForm, round: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-tf-border outline-none focus:border-tf-purple"
                      placeholder="e.g. Technical Round 1"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-tf-text-secondary mb-1">Interview Type</label>
                    <select
                      value={scheduleForm.interviewType}
                      onChange={(e) => setScheduleForm({ ...scheduleForm, interviewType: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-tf-border outline-none focus:border-tf-purple"
                    >
                      <option value="Technical">Technical</option>
                      <option value="Screening">Initial Screening</option>
                      <option value="Behavioral">Behavioral / Culture</option>
                      <option value="Executive">Executive / Partner</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block font-bold text-tf-text-secondary mb-1">Date *</label>
                    <input
                      type="date"
                      required
                      value={scheduleForm.date}
                      onChange={(e) => setScheduleForm({ ...scheduleForm, date: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-tf-border outline-none focus:border-tf-purple"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-tf-text-secondary mb-1">Start Time *</label>
                    <input
                      type="text"
                      required
                      value={scheduleForm.startTime}
                      onChange={(e) => setScheduleForm({ ...scheduleForm, startTime: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-tf-border outline-none focus:border-tf-purple"
                      placeholder="10:00 AM"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-tf-text-secondary mb-1">End Time *</label>
                    <input
                      type="text"
                      required
                      value={scheduleForm.endTime}
                      onChange={(e) => setScheduleForm({ ...scheduleForm, endTime: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-tf-border outline-none focus:border-tf-purple"
                      placeholder="11:00 AM"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-bold text-tf-text-secondary mb-1">Interviewer Name</label>
                    <input
                      type="text"
                      value={scheduleForm.interviewerName}
                      onChange={(e) => setScheduleForm({ ...scheduleForm, interviewerName: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-tf-border outline-none focus:border-tf-purple"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-tf-text-secondary mb-1">Interviewer Email</label>
                    <input
                      type="email"
                      value={scheduleForm.interviewerEmail}
                      onChange={(e) => setScheduleForm({ ...scheduleForm, interviewerEmail: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-tf-border outline-none focus:border-tf-purple"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-tf-text-secondary mb-1">Video Meeting Link</label>
                  <input
                    type="url"
                    value={scheduleForm.meetingLink}
                    onChange={(e) => setScheduleForm({ ...scheduleForm, meetingLink: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-tf-border outline-none focus:border-tf-purple"
                  />
                </div>

                <div>
                  <label className="block font-bold text-tf-text-secondary mb-1">Instructions for Candidate</label>
                  <textarea
                    rows={2}
                    value={scheduleForm.instructions}
                    onChange={(e) => setScheduleForm({ ...scheduleForm, instructions: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-tf-border outline-none focus:border-tf-purple"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-2 border-t border-tf-border">
                  <button
                    type="button"
                    onClick={() => setScheduleModalOpen(false)}
                    className="px-4 py-2 border border-tf-border rounded-xl font-bold text-tf-text-secondary hover:bg-tf-bg-secondary"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={scheduling}
                    className="px-5 py-2 bg-tf-purple hover:bg-tf-purple-deep text-white font-bold rounded-xl shadow-xs transition-colors disabled:opacity-50"
                  >
                    {scheduling ? 'Scheduling...' : 'Confirm Schedule'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ─── REVIEW RESCHEDULE MODAL ──────────────────────────────────────── */}
      <AnimatePresence>
        {reviewInterview && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-md bg-white rounded-2xl border border-tf-border p-6 shadow-2xl space-y-4"
            >
              <div className="flex items-center justify-between pb-3 border-b border-tf-border">
                <h3 className="text-base font-bold text-tf-text-primary">Candidate Reschedule Request</h3>
                <button
                  onClick={() => setReviewInterview(null)}
                  className="p-1 rounded-lg text-tf-text-muted hover:bg-tf-bg-secondary"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-xs text-amber-900">
                <p className="font-bold">Original Interview:</p>
                <p>
                  {reviewInterview.candidate?.fullName} • {reviewInterview.round}
                </p>
                <p className="text-[11px] text-amber-700 mt-1">
                  Scheduled for: {new Date(reviewInterview.date).toLocaleDateString()} at {reviewInterview.startTime}
                </p>
              </div>

              <form onSubmit={handleRescheduleSubmit} className="space-y-4 text-xs">
                <div>
                  <label className="block font-bold text-tf-text-secondary mb-1">Select Action</label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    <button
                      type="button"
                      onClick={() => setReviewAction('approve')}
                      className={`p-2 rounded-xl border font-bold text-center transition-all ${
                        reviewAction === 'approve'
                          ? 'bg-emerald-50 border-emerald-500 text-emerald-700'
                          : 'border-tf-border text-tf-text-secondary hover:border-emerald-300'
                      }`}
                    >
                      Approve Time
                    </button>
                    <button
                      type="button"
                      onClick={() => setReviewAction('propose_alternative')}
                      className={`p-2 rounded-xl border font-bold text-center transition-all ${
                        reviewAction === 'propose_alternative'
                          ? 'bg-purple-50 border-tf-purple text-tf-purple'
                          : 'border-tf-border text-tf-text-secondary hover:border-tf-purple/40'
                      }`}
                    >
                      Propose Slot
                    </button>
                    <button
                      type="button"
                      onClick={() => setReviewAction('decline')}
                      className={`p-2 rounded-xl border font-bold text-center transition-all ${
                        reviewAction === 'decline'
                          ? 'bg-rose-50 border-rose-500 text-rose-700'
                          : 'border-tf-border text-tf-text-secondary hover:border-rose-300'
                      }`}
                    >
                      Keep Original
                    </button>
                    <button
                      type="button"
                      onClick={() => setReviewAction('cancel')}
                      className={`p-2 rounded-xl border font-bold text-center transition-all ${
                        reviewAction === 'cancel'
                          ? 'bg-slate-100 border-slate-500 text-slate-800'
                          : 'border-tf-border text-tf-text-secondary hover:border-slate-300'
                      }`}
                    >
                      Cancel Round
                    </button>
                  </div>
                </div>

                {(reviewAction === 'approve' || reviewAction === 'propose_alternative') && (
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-bold text-tf-text-secondary mb-1">
                        {reviewAction === 'propose_alternative' ? 'Alternative Date' : 'New Date'}
                      </label>
                      <input
                        type="date"
                        value={reviewNewDate}
                        onChange={(e) => setReviewNewDate(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-tf-border"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-tf-text-secondary mb-1">
                        {reviewAction === 'propose_alternative' ? 'Alternative Start Time' : 'New Start Time'}
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. 03:00 PM"
                        value={reviewNewStartTime}
                        onChange={(e) => setReviewNewStartTime(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-tf-border"
                      />
                    </div>
                  </div>
                )}

                <div>
                  <label className="block font-bold text-tf-text-secondary mb-1">Message to Candidate</label>
                  <textarea
                    rows={2}
                    placeholder="Enter notes or confirmation message..."
                    value={reviewResponse}
                    onChange={(e) => setReviewResponse(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-tf-border"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-2 border-t border-tf-border">
                  <button
                    type="button"
                    onClick={() => setReviewInterview(null)}
                    className="px-4 py-2 border border-tf-border rounded-xl font-bold text-tf-text-secondary hover:bg-tf-bg-secondary"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={reviewing}
                    className="px-5 py-2 bg-tf-purple hover:bg-tf-purple-deep text-white font-bold rounded-xl shadow-xs transition-colors disabled:opacity-50"
                  >
                    {reviewing ? 'Saving...' : 'Confirm Decision'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ─── INTERVIEW SCORECARD FEEDBACK MODAL ───────────────────────────── */}
      <AnimatePresence>
        {feedbackInterview && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-xl bg-white rounded-2xl border border-tf-border p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between pb-3 border-b border-tf-border">
                <div>
                  <h3 className="text-base font-bold text-tf-text-primary">Interview Evaluation Scorecard</h3>
                  <p className="text-xs text-tf-text-muted mt-0.5">
                    Candidate: <strong>{feedbackInterview.candidate?.fullName}</strong> ({feedbackInterview.round})
                  </p>
                </div>
                <button
                  onClick={() => setFeedbackInterview(null)}
                  className="p-1 rounded-lg text-tf-text-muted hover:bg-tf-bg-secondary"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleFeedbackSubmit} className="space-y-4 text-xs">
                {/* 1-5 Ratings */}
                <div className="grid grid-cols-2 gap-4 p-3 bg-tf-bg-secondary/50 rounded-xl border border-tf-border">
                  <div>
                    <label className="block font-bold text-tf-text-secondary mb-1">
                      Technical Knowledge (1-5)
                    </label>
                    <select
                      value={feedbackForm.technicalKnowledge}
                      onChange={(e) => setFeedbackForm({ ...feedbackForm, technicalKnowledge: e.target.value })}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-tf-border bg-white font-bold"
                    >
                      <option value="5">5 - Exceptional</option>
                      <option value="4">4 - Strong</option>
                      <option value="3">3 - Competent</option>
                      <option value="2">2 - Needs Improvement</option>
                      <option value="1">1 - Unsatisfactory</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-bold text-tf-text-secondary mb-1">
                      Problem Solving (1-5)
                    </label>
                    <select
                      value={feedbackForm.problemSolving}
                      onChange={(e) => setFeedbackForm({ ...feedbackForm, problemSolving: e.target.value })}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-tf-border bg-white font-bold"
                    >
                      <option value="5">5 - Exceptional</option>
                      <option value="4">4 - Strong</option>
                      <option value="3">3 - Competent</option>
                      <option value="2">2 - Needs Improvement</option>
                      <option value="1">1 - Unsatisfactory</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-bold text-tf-text-secondary mb-1">
                      Communication & Culture (1-5)
                    </label>
                    <select
                      value={feedbackForm.communication}
                      onChange={(e) => setFeedbackForm({ ...feedbackForm, communication: e.target.value })}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-tf-border bg-white font-bold"
                    >
                      <option value="5">5 - Exceptional</option>
                      <option value="4">4 - Strong</option>
                      <option value="3">3 - Competent</option>
                      <option value="2">2 - Needs Improvement</option>
                      <option value="1">1 - Unsatisfactory</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-bold text-tf-text-secondary mb-1">
                      Practical Coding Skills (1-5)
                    </label>
                    <select
                      value={feedbackForm.practicalSkills}
                      onChange={(e) => setFeedbackForm({ ...feedbackForm, practicalSkills: e.target.value })}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-tf-border bg-white font-bold"
                    >
                      <option value="5">5 - Exceptional</option>
                      <option value="4">4 - Strong</option>
                      <option value="3">3 - Competent</option>
                      <option value="2">2 - Needs Improvement</option>
                      <option value="1">1 - Unsatisfactory</option>
                    </select>
                  </div>
                </div>

                {/* Recommendation */}
                <div>
                  <label className="block font-bold text-tf-text-secondary mb-1.5">
                    Hiring Recommendation *
                  </label>
                  <div className="grid grid-cols-4 gap-2">
                    {['Proceed', 'Hold', 'Reject', 'Extend Offer'].map((rec) => (
                      <button
                        key={rec}
                        type="button"
                        onClick={() => setFeedbackForm({ ...feedbackForm, recommendation: rec })}
                        className={`py-2 px-1 rounded-xl border text-center font-bold transition-all text-xs ${
                          feedbackForm.recommendation === rec
                            ? rec === 'Proceed' || rec === 'Extend Offer'
                              ? 'bg-emerald-50 border-emerald-500 text-emerald-800 ring-1 ring-emerald-500'
                              : rec === 'Hold'
                              ? 'bg-amber-50 border-amber-500 text-amber-800 ring-1 ring-amber-500'
                              : 'bg-rose-50 border-rose-500 text-rose-800 ring-1 ring-rose-500'
                            : 'border-tf-border text-tf-text-secondary'
                        }`}
                      >
                        {rec}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Qualitative Notes */}
                <div>
                  <label className="block font-bold text-tf-text-secondary mb-1">Key Strengths Demonstrated</label>
                  <input
                    type="text"
                    placeholder="e.g. Clean async architecture, solid knowledge of indexing..."
                    value={feedbackForm.strengths}
                    onChange={(e) => setFeedbackForm({ ...feedbackForm, strengths: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-tf-border outline-none focus:border-tf-purple"
                  />
                </div>

                <div>
                  <label className="block font-bold text-tf-text-secondary mb-1">Areas for Development</label>
                  <input
                    type="text"
                    placeholder="e.g. Could improve on unit testing edge cases..."
                    value={feedbackForm.areasForImprovement}
                    onChange={(e) => setFeedbackForm({ ...feedbackForm, areasForImprovement: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-tf-border outline-none focus:border-tf-purple"
                  />
                </div>

                <div>
                  <label className="block font-bold text-tf-text-secondary mb-1">Interviewer Feedback Notes</label>
                  <textarea
                    rows={3}
                    placeholder="Comprehensive evaluation summary and rationale..."
                    value={feedbackForm.comments}
                    onChange={(e) => setFeedbackForm({ ...feedbackForm, comments: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-tf-border outline-none focus:border-tf-purple"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-2 border-t border-tf-border">
                  <button
                    type="button"
                    onClick={() => setFeedbackInterview(null)}
                    className="px-4 py-2 border border-tf-border rounded-xl font-bold text-tf-text-secondary hover:bg-tf-bg-secondary"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submittingFeedback}
                    className="px-5 py-2 bg-tf-purple hover:bg-tf-purple-deep text-white font-bold rounded-xl shadow-xs transition-colors disabled:opacity-50"
                  >
                    {submittingFeedback ? 'Submitting...' : 'Record Scorecard'}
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
