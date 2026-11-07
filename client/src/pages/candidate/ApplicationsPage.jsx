import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Briefcase,
  Calendar,
  CheckCircle2,
  Clock,
  AlertCircle,
  MessageSquare,
  Send,
  FileText,
  DollarSign,
  MapPin,
  ExternalLink,
  X,
  ChevronRight,
  ShieldCheck,
  Video,
  FileCheck,
  Upload,
  Loader2,
  HelpCircle,
  Ban,
  ArrowRight,
  Download,
  Eye,
  SlidersHorizontal,
} from 'lucide-react';
import { io } from 'socket.io-client';
import { candidateService } from '../../services/candidateService';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../components/ui/Toast';

const STAGE_ORDER = ['Applied', 'Shortlisted', 'Screening', 'Interview', 'Offer', 'Accepted'];

export default function ApplicationsPage() {
  const { user } = useAuth();
  const { addToast } = useToast();

  const [applications, setApplications] = useState([]);
  const [statusFilter, setStatusFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [selectedApp, setSelectedApp] = useState(null);
  const [activeTab, setActiveTab] = useState('details'); // 'details' | 'timeline' | 'messages' | 'interview' | 'offer'

  // Messaging state
  const [messages, setMessages] = useState([]);
  const [messageInput, setMessageInput] = useState('');
  const [sendingMsg, setSendingMsg] = useState(false);
  const [socket, setSocket] = useState(null);

  // Modal actions
  const [rescheduleReason, setRescheduleReason] = useState('');
  const [rescheduleModalOpen, setRescheduleModalOpen] = useState(false);
  const [declineReason, setDeclineReason] = useState('');
  const [declineModalOpen, setDeclineModalOpen] = useState(false);
  const [negotiateModalOpen, setNegotiateModalOpen] = useState(false);
  const [negotiateForm, setNegotiateForm] = useState({
    counterSalary: '',
    counterJoiningDate: '',
    counterNotes: '',
  });
  const [submittingNegotiate, setSubmittingNegotiate] = useState(false);
  const [withdrawModalOpen, setWithdrawModalOpen] = useState(false);
  const [withdrawReason, setWithdrawReason] = useState('');
  const [withdrawing, setWithdrawing] = useState(false);

  const fetchApplications = async () => {
    try {
      setLoading(true);
      const res = await candidateService.getMyApplications();
      setApplications(res.data.applications);
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to load applications', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  // Socket.IO Setup for live messaging
  useEffect(() => {
    const newSocket = io(window.location.origin, { path: '/socket.io' });
    setSocket(newSocket);

    newSocket.on('receive_message', (msg) => {
      if (!msg || !msg._id) return;
      setMessages((prev) => {
        if (prev.some((m) => m._id === msg._id)) return prev;
        return [...prev, msg];
      });
    });

    return () => newSocket.close();
  }, []);

  // Fetch conversation when modal opens or tab changes to messages
  useEffect(() => {
    if (selectedApp && activeTab === 'messages') {
      loadMessages(selectedApp._id);
      if (socket) {
        socket.emit('join_conversation', selectedApp._id);
      }
    }
  }, [selectedApp, activeTab]);

  const loadMessages = async (appId) => {
    try {
      const res = await candidateService.getMessages(appId);
      setMessages(res.data.messages);
    } catch (err) {
      console.error('Failed to load messages', err);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!messageInput.trim() || !selectedApp) return;

    try {
      setSendingMsg(true);
      const res = await candidateService.sendMessage(selectedApp._id, messageInput.trim());
      if (res.data?.message) {
        setMessages((prev) => {
          if (prev.some((m) => m._id === res.data.message._id)) return prev;
          return [...prev, res.data.message];
        });
      }
      setMessageInput('');
    } catch (err) {
      addToast('Failed to send message', 'error');
    } finally {
      setSendingMsg(false);
    }
  };

  const handleConfirmInterview = async () => {
    try {
      await candidateService.respondToInterview(selectedApp._id, 'confirm');
      addToast('Interview attendance confirmed!', 'success');
      refreshSelectedApp();
    } catch (err) {
      addToast(err.response?.data?.message || 'Error confirming interview', 'error');
    }
  };

  const handleRescheduleSubmit = async (e) => {
    e.preventDefault();
    try {
      await candidateService.respondToInterview(selectedApp._id, 'reschedule', rescheduleReason);
      addToast('Reschedule request sent to recruiter', 'info');
      setRescheduleModalOpen(false);
      setRescheduleReason('');
      refreshSelectedApp();
    } catch (err) {
      addToast(err.response?.data?.message || 'Error submitting reschedule', 'error');
    }
  };

  const handleAcceptOffer = async () => {
    try {
      await candidateService.respondToOffer(selectedApp._id, 'accept');
      addToast('Congratulations! Offer accepted.', 'success');
      refreshSelectedApp();
    } catch (err) {
      addToast(err.response?.data?.message || 'Error accepting offer', 'error');
    }
  };

  const handleDeclineOffer = async (e) => {
    e.preventDefault();
    try {
      await candidateService.respondToOffer(selectedApp._id, 'decline', declineReason);
      addToast('Offer declined', 'info');
      setDeclineModalOpen(false);
      setDeclineReason('');
      refreshSelectedApp();
    } catch (err) {
      addToast(err.response?.data?.message || 'Error declining offer', 'error');
    }
  };

  const handleNegotiateOffer = async (e) => {
    e.preventDefault();
    try {
      setSubmittingNegotiate(true);
      await candidateService.respondToOffer(selectedApp._id, 'negotiate', negotiateForm);
      addToast('Counter proposal submitted to recruiter!', 'success');
      setNegotiateModalOpen(false);
      setNegotiateForm({ counterSalary: '', counterJoiningDate: '', counterNotes: '' });
      refreshSelectedApp();
    } catch (err) {
      addToast(err.response?.data?.message || 'Error submitting negotiation', 'error');
    } finally {
      setSubmittingNegotiate(false);
    }
  };

  const handleWithdraw = async (e) => {
    e.preventDefault();
    if (!selectedApp) return;
    try {
      setWithdrawing(true);
      await candidateService.withdrawApplication(selectedApp._id, withdrawReason || 'Withdrawn by candidate.');
      addToast('Application withdrawn successfully.', 'success');
      setWithdrawModalOpen(false);
      setWithdrawReason('');
      await refreshSelectedApp();
    } catch (err) {
      addToast(err.response?.data?.message || 'Error withdrawing application', 'error');
    } finally {
      setWithdrawing(false);
    }
  };

  const refreshSelectedApp = async () => {
    if (!selectedApp) return;
    const res = await candidateService.getApplicationById(selectedApp._id);
    setSelectedApp(res.data.application);
    fetchApplications();
  };

  const filteredApplications = applications.filter((app) => {
    if (statusFilter === 'All') return true;
    return app.status?.toLowerCase() === statusFilter.toLowerCase();
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white p-6 rounded-2xl border border-tf-border shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-tf-text-primary tracking-tight">Application Tracker</h1>
          <p className="text-xs text-tf-text-secondary mt-1">
            Track real-time hiring stages, interview schedules, recruiter messages, and employment offers.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-tf-text-muted">Status:</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-1.5 rounded-xl border border-tf-border bg-white text-xs font-bold text-tf-text-secondary focus:border-tf-purple outline-none cursor-pointer shadow-2xs hover:border-tf-purple-border transition-colors"
            >
              <option value="All">All Stages ({applications.length})</option>
              <option value="Applied">Applied</option>
              <option value="Shortlisted">Shortlisted</option>
              <option value="Screening">Screening</option>
              <option value="Interview">Interview</option>
              <option value="Offer">Offer</option>
              <option value="Accepted">Accepted</option>
              <option value="Declined">Declined</option>
              <option value="Rejected">Rejected</option>
              <option value="Withdrawn">Withdrawn</option>
            </select>
          </div>
          <div className="text-xs font-semibold px-3 py-1.5 bg-tf-soft-purple text-tf-purple rounded-xl border border-tf-purple-border self-start sm:self-auto">
            {filteredApplications.length} Application{filteredApplications.length === 1 ? '' : 's'}
          </div>
        </div>
      </div>

      {/* Applications List */}
      {loading ? (
        <div className="p-12 text-center bg-white rounded-2xl border border-tf-border">
          <Loader2 className="w-8 h-8 text-tf-purple animate-spin mx-auto mb-2" />
          <p className="text-xs text-tf-text-secondary">Loading your submitted applications…</p>
        </div>
      ) : applications.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-2xl border border-tf-border">
          <Briefcase className="w-10 h-10 text-tf-text-muted mx-auto mb-3" />
          <h3 className="text-sm font-bold text-tf-text-primary">No applications submitted yet</h3>
          <p className="text-xs text-tf-text-secondary mt-1">
            Browse published roles in Find Jobs to submit your first application.
          </p>
        </div>
      ) : filteredApplications.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-2xl border border-tf-border">
          <Briefcase className="w-10 h-10 text-tf-text-muted mx-auto mb-3" />
          <h3 className="text-sm font-bold text-tf-text-primary">No applications in "{statusFilter}" stage</h3>
          <p className="text-xs text-tf-text-secondary mt-1">
            Try switching to another stage or resetting the filter.
          </p>
          <button
            onClick={() => setStatusFilter('All')}
            className="mt-3 px-4 py-2 bg-tf-purple text-white text-xs font-bold rounded-xl hover:bg-tf-purple-deep transition-colors"
          >
            Show All Applications
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {filteredApplications.map((app) => (
            <div
              key={app._id}
              onClick={() => {
                setSelectedApp(app);
                setActiveTab('details');
              }}
              className="p-6 bg-white rounded-2xl border border-tf-border hover:border-tf-purple-border hover:shadow-md transition-all cursor-pointer flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-tf-purple">{app.job?.company}</span>
                  <span className="text-xs text-tf-text-disabled">•</span>
                  <span className="text-xs text-tf-text-muted">{app.job?.department}</span>
                </div>
                <h3 className="text-base font-bold text-tf-text-primary mt-0.5 truncate">
                  {app.job?.title}
                </h3>

                <div className="flex flex-wrap items-center gap-3 text-xs text-tf-text-secondary mt-2">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-tf-text-muted" />
                    Applied: {new Date(app.appliedDate).toLocaleDateString()}
                  </span>
                  <span>•</span>
                  <span>{app.job?.location?.city || 'Bengaluru'} ({app.job?.workMode})</span>
                  <span>•</span>
                  <span className="font-semibold text-tf-text-primary">
                    ₹{app.job?.salary?.min} - {app.job?.salary?.max} {app.job?.salary?.period}
                  </span>
                </div>
              </div>

              {/* Status and Action pills */}
              <div className="flex items-center gap-3 flex-shrink-0">
                <div className="text-right hidden sm:block">
                  <span className="text-[10px] uppercase font-bold text-tf-text-muted block">Fit Score</span>
                  <span className="text-xs font-black text-tf-purple bg-tf-soft-purple px-2 py-0.5 rounded">
                    {app.matchScore !== null && app.matchScore !== undefined ? `${app.matchScore}%` : 'Resume Req.'}
                  </span>
                </div>

                <StagePill status={app.status} />

                <div className="p-2 rounded-xl bg-tf-bg-secondary text-tf-text-muted hover:text-tf-purple">
                  <ChevronRight className="w-4 h-4" />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ─── DEDICATED APPLICATION MANAGEMENT MODAL ──────────────────────────── */}
      <AnimatePresence>
        {selectedApp && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl border border-tf-border shadow-2xl max-w-4xl w-full max-h-[90vh] flex flex-col overflow-hidden"
            >
              {/* Modal Top Header */}
              <div className="p-6 border-b border-tf-border bg-tf-bg-primary/50 flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-tf-purple">{selectedApp.job?.company}</span>
                    <span className="text-xs text-tf-text-disabled">•</span>
                    <StagePill status={selectedApp.status} />
                  </div>
                  <h2 className="text-xl font-extrabold text-tf-text-primary mt-1">
                    {selectedApp.job?.title}
                  </h2>
                  <p className="text-xs text-tf-text-secondary mt-0.5">
                    Application ID: <span className="font-mono">{selectedApp._id}</span> • Applied on{' '}
                    {new Date(selectedApp.appliedDate).toLocaleDateString()}
                  </p>
                </div>

                <button
                  onClick={() => setSelectedApp(null)}
                  className="p-1.5 rounded-lg text-tf-text-muted hover:text-tf-text-primary hover:bg-tf-bg-secondary"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Navigation Tabs */}
              <div className="flex border-b border-tf-border px-6 bg-white overflow-x-auto gap-2">
                {[
                  { id: 'details', label: 'Overview & Feedback' },
                  { id: 'timeline', label: 'Timeline History' },
                  { id: 'messages', label: 'Messages & Chat' },
                  { id: 'interview', label: 'Interview Round', count: selectedApp.interview?.date ? '1' : null },
                  { id: 'offer', label: 'Job Offer', count: selectedApp.offer?.salary ? 'New' : null },
                ].map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setActiveTab(t.id)}
                    className={`py-3 px-3 text-xs font-bold border-b-2 transition-all flex items-center gap-1.5 whitespace-nowrap ${
                      activeTab === t.id
                        ? 'border-tf-purple text-tf-purple'
                        : 'border-transparent text-tf-text-secondary hover:text-tf-text-primary'
                    }`}
                  >
                    <span>{t.label}</span>
                    {t.count && (
                      <span className="px-1.5 py-0.2 bg-tf-soft-purple text-tf-purple text-[10px] rounded-full">
                        {t.count}
                      </span>
                    )}
                  </button>
                ))}
              </div>

              {/* Tab Contents */}
              <div className="p-6 overflow-y-auto flex-1 text-xs text-tf-text-secondary leading-relaxed">
                {/* ── TAB 1: DETAILS & FEEDBACK ── */}
                {activeTab === 'details' && (
                  <div className="space-y-6">
                    {/* Score summary */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 bg-tf-bg-primary rounded-xl border border-tf-border text-center">
                      <div>
                        <span className="text-[10px] uppercase font-bold text-tf-text-muted">Fit Score</span>
                        <p className="text-base font-black text-tf-purple mt-0.5">
                          {selectedApp.matchScore !== null && selectedApp.matchScore !== undefined ? `${selectedApp.matchScore}%` : 'Resume Req.'}
                        </p>
                      </div>
                      <div>
                        <span className="text-[10px] uppercase font-bold text-tf-text-muted">Tech Skills</span>
                        <p className="text-base font-black text-tf-text-primary mt-0.5">
                          {selectedApp.criteriaScores?.technicalSkills !== undefined && selectedApp.criteriaScores?.technicalSkills !== null ? `${selectedApp.criteriaScores.technicalSkills}%` : '—'}
                        </p>
                      </div>
                      <div>
                        <span className="text-[10px] uppercase font-bold text-tf-text-muted">Education</span>
                        <p className="text-base font-black text-tf-text-primary mt-0.5">
                          {selectedApp.criteriaScores?.education !== undefined && selectedApp.criteriaScores?.education !== null ? `${selectedApp.criteriaScores.education}%` : '—'}
                        </p>
                      </div>
                      <div>
                        <span className="text-[10px] uppercase font-bold text-tf-text-muted">Eligibility</span>
                        <p className="text-base font-black text-emerald-600 mt-0.5">
                          {selectedApp.eligibility?.status || 'Eligible'}
                        </p>
                      </div>
                    </div>

                    {/* Accepted Employment Offer Card */}
                    {selectedApp.status === 'Accepted' && (
                      <div className="p-5 bg-emerald-50/70 rounded-2xl border border-emerald-200 space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-emerald-900 uppercase tracking-wider flex items-center gap-1.5">
                            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                            Formal Employment Offer Accepted
                          </span>
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-200 text-emerald-800">
                            Active Employee
                          </span>
                        </div>
                        <p className="text-xs text-emerald-950 leading-relaxed">
                          Congratulations! You have officially accepted the employment offer for <strong>{selectedApp.job?.title}</strong> at <strong>{selectedApp.job?.company}</strong>. Your employee workspace is active.
                        </p>
                        <div className="pt-1 flex items-center gap-3">
                          <Link
                            to="/employee"
                            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold inline-flex items-center gap-1.5 shadow-xs transition"
                          >
                            <Briefcase className="w-3.5 h-3.5" />
                            <span>Open Employee Portal</span>
                          </Link>
                        </div>
                      </div>
                    )}

                    {/* Rejection Feedback & Upskilling Resources (Only shown for Rejected applications) */}
                    {selectedApp.status === 'Rejected' && selectedApp.rejectionFeedback?.message && (
                      <div className="p-5 bg-rose-50/60 rounded-2xl border border-rose-200 space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-rose-900 uppercase tracking-wider flex items-center gap-1.5">
                            <AlertCircle className="w-4 h-4 text-rose-600" />
                            Application Decision & Constructive Feedback
                          </span>
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-200 text-rose-800">
                            {selectedApp.rejectionFeedback.reason || 'Decision Concluded'}
                          </span>
                        </div>
                        <p className="text-xs text-rose-950 whitespace-pre-line leading-relaxed">
                          {selectedApp.rejectionFeedback.message}
                        </p>
                        {Array.isArray(selectedApp.rejectionFeedback.resources) && selectedApp.rejectionFeedback.resources.length > 0 && (
                          <div className="pt-3 border-t border-rose-200/80 space-y-2">
                            <span className="text-[11px] font-bold text-rose-900 block">
                              Recommended Authoritative Learning Resources to Bridge Missing Competencies:
                            </span>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                              {selectedApp.rejectionFeedback.resources.map((res, idx) => (
                                <a
                                  key={idx}
                                  href={res.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="p-3 bg-white rounded-xl border border-rose-200 hover:border-tf-purple transition-all block group shadow-2xs"
                                >
                                  <div className="flex items-center justify-between text-xs">
                                    <span className="font-bold text-tf-text-primary group-hover:text-tf-purple transition-colors truncate">
                                      {res.title || res.skill}
                                    </span>
                                    <span className="px-1.5 py-0.5 rounded text-[10px] bg-slate-100 text-slate-700 font-semibold shrink-0">
                                      {res.provider || 'Docs'}
                                    </span>
                                  </div>
                                  {res.summary && (
                                    <p className="text-[11px] text-tf-text-secondary mt-1 line-clamp-2">
                                      {res.summary}
                                    </p>
                                  )}
                                </a>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Recruiter Feedback */}
                    <div>
                      <h4 className="text-sm font-bold text-tf-text-primary mb-1.5">Recruiter Assessment</h4>
                      {selectedApp.recruiterFeedback ? (
                        <div className="p-4 rounded-xl bg-purple-50/50 border border-tf-purple-border text-tf-text-primary">
                          "{selectedApp.recruiterFeedback}"
                        </div>
                      ) : (
                        <p className="text-xs text-tf-text-muted italic">
                          No written notes shared by hiring team yet. Initial evaluation is currently in progress.
                        </p>
                      )}
                    </div>

                    {/* Resume Submitted */}
                    <div>
                      <h4 className="text-sm font-bold text-tf-text-primary mb-1.5">Submitted Resume Details</h4>
                      <div className="p-3 bg-white border border-tf-border rounded-xl flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <FileText className="w-5 h-5 text-tf-purple" />
                          <div>
                            <p className="font-semibold text-tf-text-primary">{selectedApp.resumeSubmitted?.fileName}</p>
                            <p className="text-[10px] text-tf-text-muted">Version {selectedApp.resumeSubmitted?.version}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={async () => {
                              try {
                                await candidateService.previewApplicationResume(selectedApp._id);
                              } catch (err) {
                                addToast('Unable to preview resume file.', 'error');
                              }
                            }}
                            className="px-2.5 py-1.5 rounded-lg border border-tf-border hover:bg-tf-bg-secondary text-xs font-semibold text-tf-text-primary flex items-center gap-1 transition-colors"
                            title="Preview submitted document"
                          >
                            <Eye className="w-3.5 h-3.5 text-tf-purple" />
                            <span>Preview</span>
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              try {
                                await candidateService.downloadApplicationResume(
                                  selectedApp._id,
                                  selectedApp.resumeSubmitted?.fileName || 'Submitted_Resume.pdf'
                                );
                                addToast('Resume download started.', 'info');
                              } catch (err) {
                                addToast('Unable to download resume file.', 'error');
                              }
                            }}
                            className="px-2.5 py-1.5 rounded-lg bg-tf-soft-purple hover:bg-tf-purple hover:text-white text-tf-purple text-xs font-bold flex items-center gap-1 transition-colors"
                            title="Download submitted document"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>Download</span>
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Candidate note */}
                    {selectedApp.candidateNote && (
                      <div>
                        <h4 className="text-sm font-bold text-tf-text-primary mb-1.5">Your Note</h4>
                        <p className="p-3 bg-tf-bg-secondary rounded-xl text-tf-text-secondary">
                          "{selectedApp.candidateNote}"
                        </p>
                      </div>
                    )}

                    {/* Withdraw Action */}
                    {!['Accepted', 'Declined', 'Withdrawn', 'Rejected'].includes(selectedApp.status) && (
                      <div className="pt-4 border-t border-tf-border flex justify-end">
                        <button
                          onClick={() => setWithdrawModalOpen(true)}
                          className="px-4 py-2 border border-red-200 text-tf-error hover:bg-red-50 rounded-xl text-xs font-semibold"
                        >
                          Withdraw Application
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {/* ── TAB 2: TIMELINE HISTORY ── */}
                {activeTab === 'timeline' && (
                  <div className="space-y-6">
                    <h4 className="text-sm font-bold text-tf-text-primary">Stage Progression Flow</h4>

                    {/* Progress Track */}
                    <div className="flex items-center justify-between relative px-2">
                      <div className="absolute top-1/2 left-4 right-4 h-0.5 bg-tf-border -translate-y-1/2 z-0" />
                      {STAGE_ORDER.map((stage, idx) => {
                        const isReached = selectedApp.stageHistory?.some((h) => h.stage === stage);
                        const isCurrent = selectedApp.status === stage;

                        return (
                          <div key={stage} className="relative z-10 flex flex-col items-center">
                            <div
                              className={`w-7 h-7 rounded-full flex items-center justify-center font-bold text-[10px] ${
                                isCurrent
                                  ? 'bg-tf-purple text-white ring-4 ring-tf-purple/20 shadow-md'
                                  : isReached
                                  ? 'bg-emerald-500 text-white'
                                  : 'bg-white border border-tf-border text-tf-text-muted'
                              }`}
                            >
                              {isReached ? '✓' : idx + 1}
                            </div>
                            <span
                              className={`text-[10px] mt-2 font-semibold ${
                                isCurrent
                                  ? 'text-tf-purple font-bold'
                                  : isReached
                                  ? 'text-tf-text-primary'
                                  : 'text-tf-text-muted'
                              }`}
                            >
                              {stage}
                            </span>
                          </div>
                        );
                      })}
                    </div>

                    {/* Chronological stage log */}
                    <div className="mt-6 space-y-3 pt-4 border-t border-tf-border">
                      <h5 className="font-bold text-tf-text-primary text-xs uppercase tracking-wider">
                        Audit Stage Records
                      </h5>
                      {selectedApp.stageHistory?.map((item, idx) => (
                        <div
                          key={idx}
                          className="p-3 bg-white border border-tf-border rounded-xl flex items-start justify-between gap-4"
                        >
                          <div>
                            <span className="font-bold text-tf-text-primary text-xs">{item.stage}</span>
                            <p className="text-[11px] text-tf-text-secondary mt-0.5">{item.note}</p>
                          </div>
                          <span className="text-[10px] text-tf-text-muted flex-shrink-0">
                            {new Date(item.timestamp).toLocaleString()}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* ── TAB 3: PERSONAL MESSAGING & SOCKET.IO ── */}
                {activeTab === 'messages' && (
                  <div className="flex flex-col h-[400px]">
                    <div className="flex-1 overflow-y-auto space-y-3 p-3 bg-tf-bg-primary rounded-xl border border-tf-border mb-3">
                      {messages.length === 0 ? (
                        <div className="h-full flex items-center justify-center text-tf-text-muted text-xs">
                          No direct messages yet. Send a message to start the conversation with the recruiter.
                        </div>
                      ) : (
                        messages.map((m) => {
                          const isMe = m.sender?._id === user?._id || m.sender === user?._id;
                          return (
                            <div
                              key={m._id}
                              className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
                            >
                              <div
                                className={`p-3 rounded-2xl max-w-sm ${
                                  isMe
                                    ? 'bg-tf-purple text-white rounded-br-none shadow-xs'
                                    : 'bg-white border border-tf-border text-tf-text-primary rounded-bl-none shadow-xs'
                                }`}
                              >
                                {m.type === 'document_request' ? (
                                  <div>
                                    <div className="flex items-center gap-1.5 font-bold text-xs mb-1">
                                      <Upload className="w-3.5 h-3.5" /> Document Request
                                    </div>
                                    <p className="text-[11px]">{m.content}</p>
                                    <div className="mt-2 pt-2 border-t border-white/20 text-[10px]">
                                      Status: {m.documentRequest?.status || 'Pending'}
                                    </div>
                                  </div>
                                ) : (
                                  <p className="text-xs">{m.content}</p>
                                )}
                              </div>
                              <span className="text-[10px] text-tf-text-muted mt-1 px-1">
                                {new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </span>
                            </div>
                          );
                        })
                      )}
                    </div>

                    <form onSubmit={handleSendMessage} className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Write message to hiring team..."
                        value={messageInput}
                        onChange={(e) => setMessageInput(e.target.value)}
                        className="flex-1 px-3 py-2 rounded-xl border border-tf-border text-xs focus:ring-2 focus:ring-tf-purple/20 focus:border-tf-purple outline-none"
                      />
                      <button
                        type="submit"
                        disabled={sendingMsg || !messageInput.trim()}
                        className="px-4 py-2 bg-tf-purple hover:bg-tf-purple-deep text-white rounded-xl text-xs font-bold shadow flex items-center gap-1 disabled:opacity-50"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>Send</span>
                      </button>
                    </form>
                  </div>
                )}

                {/* ── TAB 4: INTERVIEW DETAILS ── */}
                {activeTab === 'interview' && (
                  <div className="space-y-4">
                    {selectedApp.interview?.date ? (
                      <div className="p-6 bg-purple-50/40 rounded-2xl border border-tf-purple-border space-y-4">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold uppercase tracking-wider text-tf-purple bg-tf-soft-purple px-2.5 py-1 rounded-md">
                            {selectedApp.interview.round}
                          </span>
                          <span
                            className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                              selectedApp.interview.confirmationStatus === 'Confirmed'
                                ? 'bg-emerald-100 text-emerald-800'
                                : selectedApp.interview.confirmationStatus === 'Reschedule Requested'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-blue-100 text-blue-800'
                            }`}
                          >
                            Status: {selectedApp.interview.confirmationStatus}
                          </span>
                        </div>

                        <div className="grid grid-cols-2 gap-4 text-xs">
                          <div>
                            <span className="text-tf-text-muted block text-[10px]">Date & Time</span>
                            <p className="font-bold text-tf-text-primary text-sm mt-0.5">
                              {new Date(selectedApp.interview.date).toLocaleDateString()} at{' '}
                              {selectedApp.interview.time}
                            </p>
                          </div>
                          <div>
                            <span className="text-tf-text-muted block text-[10px]">Interviewer</span>
                            <p className="font-bold text-tf-text-primary text-sm mt-0.5">
                              {selectedApp.interview.interviewer}
                            </p>
                          </div>
                        </div>

                        <div>
                          <span className="text-tf-text-muted block text-[10px]">Instructions</span>
                          <p className="text-xs text-tf-text-secondary mt-0.5">
                            {selectedApp.interview.instructions}
                          </p>
                        </div>

                        {selectedApp.interview.meetingLink && (
                          <div className="p-3 bg-white rounded-xl border border-tf-border flex items-center justify-between">
                            <span className="flex items-center gap-1.5 font-bold text-tf-purple">
                              <Video className="w-4 h-4" /> Live Video Room
                            </span>
                            <a
                              href={selectedApp.interview.meetingLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-3 py-1.5 bg-tf-purple text-white text-xs font-bold rounded-lg shadow"
                            >
                              Join Call
                            </a>
                          </div>
                        )}

                        {/* Confirmation & Reschedule Buttons */}
                        {selectedApp.interview.confirmationStatus === 'Pending' && (
                          <div className="pt-2 flex items-center justify-end gap-2">
                            <button
                              onClick={() => setRescheduleModalOpen(true)}
                              className="px-4 py-2 border border-tf-border rounded-xl text-xs font-bold hover:bg-white"
                            >
                              Request Reschedule
                            </button>
                            <button
                              onClick={handleConfirmInterview}
                              className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow"
                            >
                              Confirm Attendance
                            </button>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="p-12 text-center bg-white rounded-2xl border border-tf-border">
                        <Calendar className="w-10 h-10 text-tf-text-muted mx-auto mb-2" />
                        <h4 className="text-sm font-bold text-tf-text-primary">No interviews scheduled yet</h4>
                        <p className="text-xs text-tf-text-secondary mt-1">
                          When recruiters schedule structured interview rounds, details and meeting links will appear here.
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {/* ── TAB 5: OFFER DETAILS ── */}
                {activeTab === 'offer' && (
                  <div className="space-y-4">
                    {selectedApp.offer?.salary ? (
                      <div className="p-6 bg-emerald-50/40 rounded-2xl border border-emerald-200 space-y-4">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold uppercase tracking-wider text-emerald-800 bg-emerald-100 px-2.5 py-1 rounded-md">
                            Official Employment Offer
                          </span>
                          <span
                            className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                              selectedApp.offer.status === 'Accepted'
                                ? 'bg-emerald-600 text-white'
                                : selectedApp.offer.status === 'Declined'
                                ? 'bg-red-100 text-red-800'
                                : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {selectedApp.offer.status}
                          </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs pt-1">
                          <div>
                            <span className="text-tf-text-muted block text-[10px] uppercase font-bold">Offered Position</span>
                            <p className="font-bold text-tf-text-primary text-sm mt-0.5">
                              {selectedApp.offer.position || selectedApp.job?.title}
                            </p>
                          </div>
                          <div>
                            <span className="text-tf-text-muted block text-[10px] uppercase font-bold">Compensation</span>
                            <p className="font-bold text-emerald-700 text-base mt-0.5">
                              {selectedApp.offer.salary}
                            </p>
                          </div>
                          <div>
                            <span className="text-tf-text-muted block text-[10px] uppercase font-bold">Target Joining Date</span>
                            <p className="font-bold text-tf-text-primary text-sm mt-0.5">
                              {selectedApp.offer.joiningDate ? new Date(selectedApp.offer.joiningDate).toLocaleDateString() : 'Immediate / Flexible'}
                            </p>
                          </div>
                        </div>

                        <p className="text-xs text-tf-text-secondary whitespace-pre-line bg-white/70 p-3.5 rounded-xl border border-emerald-100">
                          {selectedApp.offer.offerDetails ||
                            'We are delighted to extend this formal offer of employment to join our engineering organization.'}
                        </p>

                        {/* Accept, Negotiate & Decline Buttons */}
                        {selectedApp.offer.status === 'Pending' && (
                          <div className="space-y-3 pt-3 border-t border-emerald-200">
                            {applications.some((a) => a._id !== selectedApp._id && a.status === 'Accepted') && (
                              <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-amber-900 text-xs">
                                <p className="font-bold">⚠️ Concurrent Employment Notice:</p>
                                <p className="text-[11px] text-amber-800 mt-0.5">
                                  You have currently accepted employment at <strong>{applications.find((a) => a._id !== selectedApp._id && a.status === 'Accepted')?.job?.company}</strong>. Accepting this offer will automatically conclude your affiliation with that organization and activate your Employee Portal under <strong>{selectedApp.job?.company}</strong>.
                                </p>
                              </div>
                            )}

                            <div className="flex flex-wrap items-center justify-end gap-3">
                              <button
                                onClick={() => setDeclineModalOpen(true)}
                                className="px-4 py-2 border border-red-200 text-tf-error hover:bg-red-50 rounded-xl text-xs font-bold"
                              >
                                Decline Offer
                              </button>
                              <button
                                onClick={() => {
                                  setNegotiateForm({
                                    counterSalary: selectedApp.offer.salary || '',
                                    counterJoiningDate: selectedApp.offer.joiningDate ? String(selectedApp.offer.joiningDate).slice(0, 10) : '',
                                    counterNotes: '',
                                  });
                                  setNegotiateModalOpen(true);
                                }}
                                className="px-4 py-2 border border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100 rounded-xl text-xs font-bold flex items-center gap-1.5"
                              >
                                <SlidersHorizontal className="w-3.5 h-3.5 text-amber-700" />
                                <span>Request Changes / Negotiate</span>
                              </button>
                              <button
                                onClick={handleAcceptOffer}
                                className="px-6 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-md"
                              >
                                Accept Employment Offer
                              </button>
                            </div>
                          </div>
                        )}

                        {selectedApp.offer.status === 'Negotiation Requested' && (
                          <div className="p-4 bg-amber-50 rounded-xl border border-amber-300 space-y-2 text-xs">
                            <div className="flex items-center gap-2 text-amber-900 font-bold">
                              <Clock className="w-4 h-4 text-amber-600 animate-spin" />
                              <span>Offer Negotiation Requested — Awaiting Recruiter Response</span>
                            </div>
                            <p className="text-amber-800 text-[11px]">
                              You requested adjustments to this offer ({selectedApp.offer.candidateCounterTerms?.requestedSalary ? `Target: ${selectedApp.offer.candidateCounterTerms.requestedSalary}` : 'Terms'}). The recruiter has been notified and can submit revised offer terms.
                            </p>
                          </div>
                        )}

                        {selectedApp.offer.status === 'Accepted' && (
                          <div className="p-4 bg-emerald-100/70 rounded-xl border border-emerald-300 space-y-2.5 text-xs">
                            <div className="flex items-center gap-2 text-emerald-900 font-bold">
                              <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                              <span>Employment Offer Accepted!</span>
                            </div>
                            <p className="text-emerald-800 text-[11px]">
                              Congratulations! You have accepted the formal employment offer for <strong>{selectedApp.offer.position || selectedApp.job?.title}</strong> at <strong>{selectedApp.job?.company}</strong>. Your Employee Portal is officially active under <strong>{selectedApp.job?.company}</strong>.
                            </p>
                            <div className="pt-1">
                              <Link
                                to="/employee"
                                className="px-3.5 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-xs font-bold inline-flex items-center gap-1 shadow-xs transition"
                              >
                                <span>Switch to Employee Portal ({selectedApp.job?.company})</span>
                                <ChevronRight className="w-3.5 h-3.5" />
                              </Link>
                            </div>
                          </div>
                        )}

                        {selectedApp.offer.status === 'Declined' && (
                          <div className="p-4 bg-rose-50 rounded-xl border border-rose-200 space-y-1.5 text-xs">
                            <div className="flex items-center gap-2 text-rose-900 font-bold">
                              <Ban className="w-4 h-4 text-rose-700" />
                              <span>Employment Offer Declined</span>
                            </div>
                            <p className="text-rose-800 text-[11px]">
                              This offer was declined on {selectedApp.offer.responseDate ? new Date(selectedApp.offer.responseDate).toLocaleDateString() : 'record'}.
                              {selectedApp.offer.declineReason && (
                                <span className="block mt-1 font-semibold text-rose-900">
                                  Reason: "{selectedApp.offer.declineReason}"
                                </span>
                              )}
                            </p>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="p-12 text-center bg-white rounded-2xl border border-tf-border">
                        <DollarSign className="w-10 h-10 text-tf-text-muted mx-auto mb-2" />
                        <h4 className="text-sm font-bold text-tf-text-primary">No offer extended yet</h4>
                        <p className="text-xs text-tf-text-secondary mt-1">
                          Official offers will be made available here following interview round completion.
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ── Reschedule Request Modal ── */}
      <AnimatePresence>
        {rescheduleModalOpen && (
          <div
            className="fixed inset-0 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
            style={{ zIndex: 100 }}
            onClick={(e) => { if (e.target === e.currentTarget) setRescheduleModalOpen(false); }}
          >
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="bg-white p-6 rounded-2xl max-w-sm w-full relative">
              <button
                type="button"
                onClick={() => setRescheduleModalOpen(false)}
                className="absolute top-4 right-4 text-tf-text-muted hover:text-tf-text-primary"
              >
                <X className="w-4 h-4" />
              </button>
              <h4 className="font-bold text-sm text-tf-text-primary">Request Alternate Interview Date</h4>
              <form onSubmit={handleRescheduleSubmit} className="mt-3 space-y-3">
                <textarea
                  required
                  rows={3}
                  placeholder="Provide your availability or scheduling constraints..."
                  value={rescheduleReason}
                  onChange={(e) => setRescheduleReason(e.target.value)}
                  className="w-full p-2.5 border border-tf-border rounded-xl text-xs outline-none focus:border-tf-purple"
                />
                <div className="flex justify-end gap-2">
                  <button type="button" onClick={() => setRescheduleModalOpen(false)} className="px-3 py-1.5 text-xs text-tf-text-muted hover:text-tf-text-primary">Cancel</button>
                  <button type="submit" className="px-4 py-1.5 bg-tf-purple text-white rounded-xl text-xs font-bold">Submit Request</button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ── Decline Offer Modal ── */}
      <AnimatePresence>
        {declineModalOpen && (
          <div
            className="fixed inset-0 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
            style={{ zIndex: 100 }}
            onClick={(e) => { if (e.target === e.currentTarget) setDeclineModalOpen(false); }}
          >
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="bg-white p-6 rounded-2xl max-w-sm w-full relative">
              <button
                type="button"
                onClick={() => setDeclineModalOpen(false)}
                className="absolute top-4 right-4 text-tf-text-muted hover:text-tf-text-primary"
              >
                <X className="w-4 h-4" />
              </button>
              <h4 className="font-bold text-sm text-tf-text-primary text-tf-error">Decline Offer</h4>
              <form onSubmit={handleDeclineOffer} className="mt-3 space-y-3">
                <textarea
                  rows={3}
                  placeholder="Reason for declining offer (optional)..."
                  value={declineReason}
                  onChange={(e) => setDeclineReason(e.target.value)}
                  className="w-full p-2.5 border border-tf-border rounded-xl text-xs outline-none focus:border-red-400"
                />
                <div className="flex justify-end gap-2">
                  <button type="button" onClick={() => setDeclineModalOpen(false)} className="px-3 py-1.5 text-xs text-tf-text-muted hover:text-tf-text-primary">Cancel</button>
                  <button type="submit" className="px-4 py-1.5 bg-red-600 text-white rounded-xl text-xs font-bold">Decline</button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ── Negotiate Offer Modal ── */}
      <AnimatePresence>
        {negotiateModalOpen && (
          <div
            className="fixed inset-0 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
            style={{ zIndex: 100 }}
            onClick={(e) => { if (e.target === e.currentTarget) setNegotiateModalOpen(false); }}
          >
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="bg-white p-6 rounded-2xl max-w-md w-full relative shadow-2xl">
              <button
                type="button"
                onClick={() => setNegotiateModalOpen(false)}
                className="absolute top-4 right-4 text-tf-text-muted hover:text-tf-text-primary"
              >
                <X className="w-4 h-4" />
              </button>
              <h4 className="font-bold text-sm text-tf-text-primary flex items-center gap-1.5 text-amber-900">
                <SlidersHorizontal className="w-4 h-4 text-amber-600" />
                <span>Request Offer Adjustments / Counter-Proposal</span>
              </h4>
              <p className="text-xs text-tf-text-secondary mt-1">
                Propose your preferred compensation, start date, or discuss role specifics directly with the hiring team.
              </p>
              <form onSubmit={handleNegotiateOffer} className="mt-4 space-y-3">
                <div>
                  <label className="text-[11px] font-bold text-tf-text-secondary block mb-1">Proposed Annual Compensation</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. ₹18,00,000 / year or 18 LPA"
                    value={negotiateForm.counterSalary}
                    onChange={(e) => setNegotiateForm({ ...negotiateForm, counterSalary: e.target.value })}
                    className="w-full px-3 py-2 border border-tf-border rounded-xl text-xs outline-none focus:border-amber-400 bg-tf-bg-secondary/30"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-tf-text-secondary block mb-1">Preferred Joining Date (Optional)</label>
                  <input
                    type="date"
                    value={negotiateForm.counterJoiningDate}
                    onChange={(e) => setNegotiateForm({ ...negotiateForm, counterJoiningDate: e.target.value })}
                    className="w-full px-3 py-2 border border-tf-border rounded-xl text-xs outline-none focus:border-amber-400 bg-tf-bg-secondary/30"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-tf-text-secondary block mb-1">Message / Justification to Hiring Team</label>
                  <textarea
                    rows={3}
                    required
                    placeholder="Describe your reasoning, competing expectations, or relocation timeline..."
                    value={negotiateForm.counterNotes}
                    onChange={(e) => setNegotiateForm({ ...negotiateForm, counterNotes: e.target.value })}
                    className="w-full p-2.5 border border-tf-border rounded-xl text-xs outline-none focus:border-amber-400 bg-tf-bg-secondary/30"
                  />
                </div>
                <div className="flex justify-end gap-2 pt-2 border-t border-tf-border">
                  <button type="button" onClick={() => setNegotiateModalOpen(false)} className="px-3 py-1.5 text-xs text-tf-text-muted hover:text-tf-text-primary">Cancel</button>
                  <button type="submit" disabled={submittingNegotiate} className="px-5 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold shadow-md">
                    {submittingNegotiate ? 'Submitting...' : 'Submit Counter Proposal'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ── Withdraw Modal ── */}
      <AnimatePresence>
        {withdrawModalOpen && (
          <div
            className="fixed inset-0 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
            style={{ zIndex: 100 }}
            onClick={(e) => { if (e.target === e.currentTarget) setWithdrawModalOpen(false); }}
          >
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="bg-white p-6 rounded-2xl max-w-sm w-full relative shadow-2xl">
              <button
                type="button"
                onClick={() => setWithdrawModalOpen(false)}
                className="absolute top-4 right-4 text-tf-text-muted hover:text-tf-text-primary"
              >
                <X className="w-4 h-4" />
              </button>
              <h4 className="font-bold text-sm text-tf-text-primary text-tf-error">Withdraw Application</h4>
              <p className="text-xs text-tf-text-secondary mt-1">
                Are you sure you want to withdraw? This will update your status and notify the hiring team.
              </p>
              <form onSubmit={handleWithdraw} className="mt-3 space-y-3">
                <textarea
                  rows={2}
                  placeholder="Reason for withdrawal (optional)..."
                  value={withdrawReason}
                  onChange={(e) => setWithdrawReason(e.target.value)}
                  className="w-full p-2.5 border border-tf-border rounded-xl text-xs outline-none focus:border-red-400"
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setWithdrawModalOpen(false)}
                    className="px-3 py-1.5 text-xs text-tf-text-muted hover:text-tf-text-primary"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={withdrawing}
                    className="px-4 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors disabled:opacity-50"
                  >
                    {withdrawing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null}
                    Confirm Withdraw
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

function StagePill({ status }) {
  const styles = {
    Applied: 'bg-blue-50 text-blue-700 border-blue-200',
    Shortlisted: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    Screening: 'bg-amber-50 text-amber-700 border-amber-200',
    Interview: 'bg-purple-50 text-tf-purple border-tf-purple-border font-bold',
    Offer: 'bg-emerald-50 text-emerald-700 border-emerald-200 font-bold',
    Accepted: 'bg-emerald-600 text-white border-emerald-600 font-bold',
    Declined: 'bg-red-50 text-red-700 border-red-200',
    Rejected: 'bg-gray-100 text-gray-700 border-gray-300',
    Withdrawn: 'bg-gray-100 text-gray-500 border-gray-300',
  };

  return (
    <span
      className={`text-[11px] px-3 py-1 rounded-xl border font-semibold flex items-center gap-1 ${
        styles[status] || 'bg-gray-100 text-gray-700'
      }`}
    >
      <Clock className="w-3 h-3" />
      {status}
    </span>
  );
}
