import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { io } from 'socket.io-client';
import {
  Users,
  ChevronLeft,
  Mail,
  Phone,
  MapPin,
  Linkedin,
  Github,
  Code,
  Globe,
  GraduationCap,
  Briefcase,
  FileText,
  Eye,
  Download,
  Calendar,
  Award,
  Sparkles,
  Lock,
  Plus,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Clock,
  Loader2,
  X,
  Target,
  Send,
  MessageSquare,
  History,
  Check,
  Star,
  ExternalLink,
  ChevronRight,
  ShieldCheck,
  HelpCircle,
  RefreshCw,
  XCircle,
  BookOpen,
  SlidersHorizontal,
  UserCheck,
  UserMinus,
  BadgeCheck,
} from 'lucide-react';
import recruiterService from '../../services/recruiterService';
import { useToast } from '../../components/ui/Toast';

export default function CandidateDetailPage() {
  const { applicationId } = useParams();
  const navigate = useNavigate();
  const { addToast } = useToast();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  // Stage Stepper / Transition State
  const [selectedStage, setSelectedStage] = useState('');
  const [stageNote, setStageNote] = useState('');
  const [updatingStage, setUpdatingStage] = useState(false);

  // Private Note State
  const [newNoteContent, setNewNoteContent] = useState('');
  const [savingNote, setSavingNote] = useState(false);

  // Resume Preview Modal State
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [previewBlobUrl, setPreviewBlobUrl] = useState('');
  const [loadingPreview, setLoadingPreview] = useState(false);

  // Messages / Chat State
  const [messages, setMessages] = useState([]);
  const [messageInput, setMessageInput] = useState('');
  const [sendingMsg, setSendingMsg] = useState(false);
  const [socket, setSocket] = useState(null);
  const messagesEndRef = useRef(null);

  // Schedule Interview Modal State
  const [isScheduleOpen, setIsScheduleOpen] = useState(false);
  const [interviewForm, setInterviewForm] = useState({
    round: 'Technical Round 1',
    interviewType: 'Technical',
    date: '',
    startTime: '10:00 AM',
    endTime: '11:00 AM',
    timezone: 'Asia/Kolkata',
    interviewerName: '',
    interviewerEmail: '',
    meetingLink: 'https://meet.talentflow.ai/tf-room',
    instructions: 'Please be ready 5 minutes early with your camera and IDE active.',
    isScreeningCall: false,
  });
  const [scheduling, setScheduling] = useState(false);

  // Rejection Modal State
  const [isRejectOpen, setIsRejectOpen] = useState(false);
  const [rejectionForm, setRejectionForm] = useState({
    reason: 'Skills gap in required technical areas',
    message: '',
    selectedResources: [],
  });
  const [rejectionResources, setRejectionResources] = useState([]);
  const [loadingRejectionResources, setLoadingRejectionResources] = useState(false);
  const [rejecting, setRejecting] = useState(false);

  // Submit Scorecard Modal State
  const [scorecardModalOpen, setScorecardModalOpen] = useState(false);
  const [selectedInterviewForScorecard, setSelectedInterviewForScorecard] = useState(null);
  const [scorecardForm, setScorecardForm] = useState({
    technicalKnowledge: 4,
    problemSolving: 4,
    communication: 4,
    practicalSkills: 4,
    overallScore: 85,
    strengths: '',
    areasForImprovement: '',
    comments: '',
    recommendation: 'Proceed',
  });
  const [submittingScorecard, setSubmittingScorecard] = useState(false);

  // Offer Modal / Form State
  const [isOfferOpen, setIsOfferOpen] = useState(false);
  const [offerForm, setOfferForm] = useState({
    position: '',
    company: '',
    salary: '14 - 18 LPA',
    joiningDate: '',
    offerDetails: 'We are pleased to offer you the position. Welcome to the team!',
  });
  const [extendingOffer, setExtendingOffer] = useState(false);
  const [activatingEmployee, setActivatingEmployee] = useState(false);
  const [isOffboardOpen, setIsOffboardOpen] = useState(false);
  const [offboardReason, setOffboardReason] = useState('Employment concluded');
  const [offboarding, setOffboarding] = useState(false);

  useEffect(() => {
    fetchDetail();
  }, [applicationId]);

  // Setup Socket.IO for real-time messaging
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

  // Join application room and load messages when chat tab is active
  useEffect(() => {
    if (applicationId && activeTab === 'messages') {
      loadMessages();
      if (socket) {
        socket.emit('join_conversation', applicationId);
      }
    }
  }, [applicationId, activeTab, socket]);

  useEffect(() => {
    if (activeTab === 'messages') {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, activeTab]);

  const fetchDetail = async () => {
    try {
      setLoading(true);
      const res = await recruiterService.getCandidateDetail(applicationId);
      setData(res.data);
      setSelectedStage(res.data.application?.status || 'Applied');
      setOfferForm((prev) => ({
        ...prev,
        position: res.data.job?.title || '',
        company: res.data.job?.company || '',
        salary: res.data.application?.offer?.salary || prev.salary,
        joiningDate: res.data.application?.offer?.joiningDate
          ? new Date(res.data.application.offer.joiningDate).toISOString().slice(0, 10)
          : '',
        offerDetails: res.data.application?.offer?.offerDetails || prev.offerDetails,
      }));
    } catch (err) {
      console.error('Error fetching candidate detail:', err);
      addToast('Failed to load candidate application.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const loadMessages = async () => {
    try {
      const res = await recruiterService.getMessages(applicationId);
      setMessages(res.data?.messages || []);
    } catch (err) {
      console.error('Failed to load messages:', err);
    }
  };

  const handleSendMessage = async (e) => {
    if (e) e.preventDefault();
    if (!messageInput.trim()) return;

    try {
      setSendingMsg(true);
      const res = await recruiterService.sendMessage(applicationId, messageInput.trim());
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

  const handleSendQuickMessage = async (templateText) => {
    try {
      setSendingMsg(true);
      const res = await recruiterService.sendMessage(applicationId, templateText);
      if (res.data?.message) {
        setMessages((prev) => {
          if (prev.some((m) => m._id === res.data.message._id)) return prev;
          return [...prev, res.data.message];
        });
      }
      addToast('Template message sent!', 'success');
    } catch (err) {
      addToast('Failed to send message', 'error');
    } finally {
      setSendingMsg(false);
    }
  };

  const handleStageChange = async (targetStage) => {
    const nextStage = targetStage || selectedStage;
    try {
      setUpdatingStage(true);
      await recruiterService.updateApplicationStage(applicationId, nextStage, stageNote);
      addToast(`Candidate moved to "${nextStage}"!`, 'success');
      setStageNote('');
      fetchDetail();
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to update recruitment stage.', 'error');
    } finally {
      setUpdatingStage(false);
    }
  };

  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!newNoteContent.trim()) return;
    try {
      setSavingNote(true);
      const res = await recruiterService.addRecruiterNote(applicationId, newNoteContent);
      addToast('Private note added.', 'success');
      setNewNoteContent('');
      setData((prev) => ({
        ...prev,
        application: { ...prev.application, recruiterNotes: res.data.notes },
      }));
    } catch (err) {
      addToast('Failed to add note.', 'error');
    } finally {
      setSavingNote(false);
    }
  };

  const handleDeleteNote = async (noteId) => {
    if (!window.confirm('Delete this recruiter note?')) return;
    try {
      const res = await recruiterService.deleteRecruiterNote(applicationId, noteId);
      addToast('Note deleted.', 'info');
      setData((prev) => ({
        ...prev,
        application: { ...prev.application, recruiterNotes: res.data.notes },
      }));
    } catch (err) {
      addToast('Failed to delete note.', 'error');
    }
  };

  const handleOpenPreviewModal = async () => {
    try {
      setLoadingPreview(true);
      setIsPreviewOpen(true);
      const res = await recruiterService.previewCandidateResume(applicationId);
      // handled inside recruiterService (opens in new tab or blob preview)
    } catch (err) {
      addToast('Unable to preview resume document.', 'error');
    } finally {
      setLoadingPreview(false);
    }
  };

  const handleDownloadResume = () => {
    const fileName = data?.application?.resumeSubmitted?.fileName || `${data?.candidate?.fullName || 'Candidate'}_Resume.pdf`;
    recruiterService.downloadCandidateResume(applicationId, fileName);
  };

  const handleScheduleSubmit = async (e) => {
    e.preventDefault();
    if (!interviewForm.date) {
      addToast('Please select an interview date.', 'error');
      return;
    }
    try {
      setScheduling(true);
      await recruiterService.scheduleInterview({
        applicationId,
        ...interviewForm,
      });
      addToast(interviewForm.isScreeningCall ? 'Screening call scheduled successfully!' : 'Interview scheduled successfully!', 'success');
      setIsScheduleOpen(false);
      fetchDetail();
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to schedule.', 'error');
    } finally {
      setScheduling(false);
    }
  };

  const handleOpenScreeningSchedule = () => {
    setInterviewForm({
      round: 'Initial Screening Call',
      interviewType: 'Screening',
      date: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
      startTime: '10:00 AM',
      endTime: '10:30 AM',
      timezone: 'Asia/Kolkata',
      interviewerName: 'Talent Acquisition Team',
      interviewerEmail: '',
      meetingLink: 'https://meet.talentflow.ai/screening-room',
      instructions: '15-30 minute exploratory discussion on role background and mutual expectations.',
      isScreeningCall: true,
    });
    setIsScheduleOpen(true);
  };

  const handleOpenRejectionModal = async () => {
    setIsRejectOpen(true);
    setLoadingRejectionResources(true);
    setRejectionForm({
      reason: 'Skills gap in required technical areas',
      message: `Dear ${candidate?.fullName || 'Candidate'},\n\nThank you for taking the time to apply for the ${job?.title || 'position'} role at ${job?.company || 'our company'}. After careful consideration, we have decided to move forward with other candidates whose experience more closely matches our immediate requirements.\n\nTo support your continuous growth, we have curated the following official learning resources based on the core competencies for this position. We wish you the very best in your search.`,
      selectedResources: [],
    });
    try {
      const res = await recruiterService.getRejectionResources(applicationId);
      const resList = res.data?.resources || [];
      setRejectionResources(resList);
      setRejectionForm((prev) => ({ ...prev, selectedResources: resList }));
    } catch (err) {
      console.warn('Failed to fetch rejection resources:', err);
    } finally {
      setLoadingRejectionResources(false);
    }
  };

  const handleRejectSubmit = async (e) => {
    e.preventDefault();
    try {
      setRejecting(true);
      await recruiterService.rejectCandidate(applicationId, {
        reason: rejectionForm.reason,
        message: rejectionForm.message,
        resources: rejectionForm.selectedResources,
      });
      addToast('Candidate rejected with feedback and learning resources sent.', 'info');
      setIsRejectOpen(false);
      fetchDetail();
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to reject candidate.', 'error');
    } finally {
      setRejecting(false);
    }
  };

  const handleScorecardSubmit = async (e) => {
    e.preventDefault();
    if (!selectedInterviewForScorecard) return;
    try {
      setSubmittingScorecard(true);
      await recruiterService.submitInterviewFeedback(selectedInterviewForScorecard._id, scorecardForm);
      addToast('Scorecard evaluation submitted!', 'success');
      setScorecardModalOpen(false);
      fetchDetail();
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to submit scorecard.', 'error');
    } finally {
      setSubmittingScorecard(false);
    }
  };

  const handleOfferSubmit = async (e) => {
    e.preventDefault();
    try {
      setExtendingOffer(true);
      await recruiterService.extendOffer(applicationId, offerForm);
      addToast('Formal employment offer extended!', 'success');
      setIsOfferOpen(false);
      fetchDetail();
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to extend offer.', 'error');
    } finally {
      setExtendingOffer(false);
    }
  };

  const handleConvertToEmployee = async () => {
    setActivatingEmployee(true);
    try {
      const res = await recruiterService.convertToEmployee(applicationId);
      if (res.data?.success) {
        addToast(res.data.message || 'Candidate converted to active employee!', 'success');
        fetchDetail();
      }
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to activate employee.', 'error');
    } finally {
      setActivatingEmployee(false);
    }
  };

  const handleOffboardSubmit = async (e) => {
    e.preventDefault();
    try {
      setOffboarding(true);
      const res = await recruiterService.offboardEmployee(applicationId, { reason: offboardReason });
      if (res.data?.success) {
        addToast(res.data.message || 'Employee offboarded successfully. Access revoked.', 'success');
        setIsOffboardOpen(false);
        fetchDetail();
      }
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to offboard employee.', 'error');
    } finally {
      setOffboarding(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center space-y-3">
        <Loader2 className="w-8 h-8 text-tf-purple animate-spin" />
        <p className="text-xs font-semibold text-tf-text-secondary">Loading applicant dossier...</p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="p-8 text-center bg-white rounded-2xl border border-tf-border max-w-md mx-auto mt-12 space-y-4">
        <AlertCircle className="w-10 h-10 text-rose-500 mx-auto" />
        <h3 className="text-base font-bold text-tf-text-primary">Application Not Found</h3>
        <p className="text-xs text-tf-text-secondary">The candidate application could not be loaded or is inaccessible.</p>
        <Link to="/recruiter/candidates" className="px-4 py-2 bg-tf-purple text-white rounded-xl text-xs font-bold inline-block">
          Return to Candidate Directory
        </Link>
      </div>
    );
  }

  const { candidate, job, application, submittedResume, atsBreakdown, recruiterAiFit, interviews, applicationHistory, screeningSummary } = data;

  const isOffboarded = application?.status === 'Offboarded';
  const isEmployee = !isOffboarded && Boolean(
    (candidate?.roles?.includes('employee') && candidate?.employeeProfile?.status === 'Active') ||
    candidate?.employeeProfile?.status === 'Active' ||
    application?.status === 'Accepted'
  );

  const STAGES_FLOW = ['Applied', 'Shortlisted', 'Screening', 'Interview', 'Offer', 'Accepted'];

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-16">
      {/* ─── TOP BREADCRUMB & HEADER ACTIONS ──────────────────────────────────────── */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-tf-border shadow-xs">
        <div className="flex items-center gap-3">
          <Link
            to="/recruiter/candidates"
            className="p-2.5 border border-tf-border rounded-xl bg-tf-bg-secondary hover:bg-tf-bg-primary text-tf-text-secondary transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-black uppercase tracking-wider text-tf-purple bg-tf-soft-purple px-2 py-0.5 rounded-full">
                Application Workspace
              </span>
              <span className="text-xs text-tf-text-muted">•</span>
              <span className="text-xs font-semibold text-tf-text-secondary">{job?.title}</span>
            </div>
            <h1 className="text-xl font-black text-tf-text-primary leading-tight mt-0.5">{candidate.fullName}</h1>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={handleDownloadResume}
            className="px-3.5 py-2 bg-white border border-tf-border hover:bg-tf-bg-secondary text-tf-text-primary rounded-xl text-xs font-bold shadow-xs transition-colors flex items-center gap-1.5"
            title="Download original submitted resume"
          >
            <Download className="w-3.5 h-3.5 text-tf-text-secondary" />
            <span>Download Resume</span>
          </button>
          <button
            onClick={() => recruiterService.previewCandidateResume(applicationId)}
            className="px-3.5 py-2 bg-white border border-tf-border hover:bg-tf-bg-secondary text-tf-text-primary rounded-xl text-xs font-bold shadow-xs transition-colors flex items-center gap-1.5"
            title="Preview submitted document"
          >
            <Eye className="w-3.5 h-3.5 text-tf-purple" />
            <span>Preview Resume</span>
          </button>
          <button
            onClick={() => setIsScheduleOpen(true)}
            className="px-3.5 py-2 bg-white border border-tf-border hover:bg-tf-bg-secondary text-tf-text-primary rounded-xl text-xs font-bold shadow-xs transition-colors flex items-center gap-1.5"
          >
            <Calendar className="w-3.5 h-3.5 text-tf-purple" />
            <span>Schedule Round</span>
          </button>
          <button
            onClick={() => setIsOfferOpen(true)}
            className="px-4 py-2 bg-tf-purple hover:bg-tf-purple-deep text-white rounded-xl text-xs font-bold shadow-md transition-colors flex items-center gap-1.5"
          >
            <Award className="w-3.5 h-3.5" />
            <span>Extend Formal Offer</span>
          </button>
          {isOffboarded ? (
            <span
              className="px-3.5 py-2 bg-gray-100 border border-gray-300 text-gray-700 rounded-xl text-xs font-bold shadow-xs flex items-center gap-1.5"
              title="Candidate has been offboarded from organization"
            >
              <UserMinus className="w-3.5 h-3.5 text-gray-500" />
              <span>Offboarded</span>
            </span>
          ) : isEmployee ? (
            <button
              onClick={() => setIsOffboardOpen(true)}
              className="px-3.5 py-2 bg-rose-50 hover:bg-rose-100 border border-rose-300 text-rose-700 rounded-xl text-xs font-bold shadow-xs transition-colors flex items-center gap-1.5"
              title="Offboard employee from company and revoke Employee Portal access"
            >
              <UserMinus className="w-3.5 h-3.5 text-rose-600" />
              <span>Offboard</span>
            </button>
          ) : (
            <button
              onClick={handleOpenRejectionModal}
              className="px-3.5 py-2 bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 rounded-xl text-xs font-bold shadow-xs transition-colors flex items-center gap-1.5"
              title="Reject candidate and send curated feedback with learning resources"
            >
              <XCircle className="w-3.5 h-3.5 text-rose-600" />
              <span>Reject Candidate</span>
            </button>
          )}
        </div>
      </div>

      {/* ─── STAGE PROGRESSION STEPPER ─────────────────────────────────────── */}
      <div className="bg-white p-5 rounded-2xl border border-tf-border shadow-xs space-y-3">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <span className="text-xs font-bold text-tf-text-muted uppercase tracking-wider">Recruitment Pipeline Stage</span>
          <div className="flex items-center gap-2">
            <span className="text-xs text-tf-text-secondary font-medium">Quick Transition:</span>
            <select
              value={selectedStage}
              onChange={(e) => {
                const newStage = e.target.value;
                setSelectedStage(newStage);
                if (newStage === 'Rejected') {
                  handleOpenRejectionModal();
                } else if (newStage === 'Offboarded') {
                  setIsOffboardOpen(true);
                } else {
                  handleStageChange(newStage);
                }
              }}
              disabled={updatingStage}
              className={`px-2.5 py-1 rounded-lg border text-xs font-bold outline-none cursor-pointer ${
                selectedStage === 'Accepted'
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                  : 'border-tf-border bg-tf-bg-secondary text-tf-purple focus:border-tf-purple'
              }`}
            >
              <option value="Applied">Applied</option>
              <option value="Shortlisted">Shortlisted</option>
              <option value="Screening">Screening</option>
              <option value="Interview">Interview</option>
              <option value="Offer">Offer</option>
              <option value="Accepted">Accepted</option>
              <option value="Declined">Declined</option>
              {!isEmployee && <option value="Rejected">Rejected</option>}
              {isEmployee && <option value="Offboarded">Offboarded</option>}
              <option value="Withdrawn">Withdrawn</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-6 gap-2 pt-1">
          {STAGES_FLOW.map((stg, idx) => {
            const isAcceptedCurrent = stg === 'Accepted' && (application.status === 'Accepted' || isEmployee);
            const isCurrent = application.status === stg;
            const isPassed = STAGES_FLOW.indexOf(application.status) > idx;
            return (
              <button
                key={stg}
                onClick={() => handleStageChange(stg)}
                disabled={updatingStage}
                className={`p-2.5 rounded-xl border text-left transition-all relative ${
                  isAcceptedCurrent
                    ? 'border-emerald-300 bg-emerald-50/70 text-emerald-800 font-black shadow-xs ring-1 ring-emerald-500/30'
                    : isCurrent
                    ? 'border-tf-purple bg-tf-soft-purple/40 text-tf-purple font-black shadow-xs ring-1 ring-tf-purple/30'
                    : isPassed
                    ? 'border-emerald-200 bg-emerald-50/40 text-emerald-800 font-bold'
                    : 'border-tf-border bg-white text-tf-text-muted hover:border-tf-purple/50'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[10px] uppercase font-bold opacity-75">Step {idx + 1}</span>
                  {isPassed || isAcceptedCurrent ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  ) : isCurrent ? (
                    <Clock className="w-3.5 h-3.5 text-tf-purple animate-pulse" />
                  ) : null}
                </div>
                <div className="text-xs font-bold truncate">{stg}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* ─── WORKSPACE NAVIGATION TABS ───────────────────────────────────────── */}
      <div className="flex border-b border-tf-border bg-white px-6 rounded-2xl border shadow-xs overflow-x-auto gap-2">
        {[
          { id: 'overview', label: 'Overview & Feedback', icon: Target },
          { id: 'timeline', label: 'Timeline History', icon: History, count: application.stageHistory?.length || 1 },
          { id: 'messages', label: 'Messages & Chat', icon: MessageSquare, count: messages.length || null },
          { id: 'interviews', label: 'Interview Round', icon: Calendar, count: interviews?.length || null },
          { id: 'offer', label: 'Job Offer', icon: Award, count: application.offer?.salary ? 'Active' : null },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`py-3.5 px-4 text-xs font-bold border-b-2 transition-all flex items-center gap-2 whitespace-nowrap ${
                isActive
                  ? 'border-tf-purple text-tf-purple bg-tf-soft-purple/20'
                  : 'border-transparent text-tf-text-secondary hover:text-tf-text-primary'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
              {tab.count !== null && tab.count !== undefined && (
                <span className={`px-1.5 py-0.2 text-[10px] rounded-full font-black ${
                  isActive ? 'bg-tf-purple text-white' : 'bg-tf-bg-secondary text-tf-text-muted'
                }`}>
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* ─── TAB 1: OVERVIEW & FEEDBACK ──────────────────────────────────────── */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Candidate Profile Card */}
          <div className="bg-white p-6 sm:p-8 rounded-2xl border border-tf-border shadow-xs">
            <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
              <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5">
                <div className="w-20 h-20 rounded-2xl bg-tf-soft-purple text-tf-purple font-black text-2xl flex items-center justify-center shrink-0 overflow-hidden border-2 border-tf-purple/30 shadow-xs">
                  {candidate.avatar ? (
                    <img src={candidate.avatar} alt={candidate.fullName} className="w-full h-full object-cover" />
                  ) : (
                    <span>
                      {candidate.fullName
                        .split(' ')
                        .map((n) => n[0])
                        .join('')
                        .toUpperCase()
                        .slice(0, 2)}
                    </span>
                  )}
                </div>

                <div className="text-center sm:text-left space-y-1.5">
                  <div className="flex items-center gap-2 justify-center sm:justify-start flex-wrap">
                    <h2 className="text-xl font-black text-tf-text-primary">{candidate.fullName}</h2>
                    {candidate.openToWork && (
                      <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold">
                        Open to Work
                      </span>
                    )}
                    <span className="px-2 py-0.5 rounded-full bg-tf-bg-secondary text-tf-text-muted border border-tf-border text-[10px] font-bold">
                      {candidate.preferredWorkMode || 'Hybrid'}
                    </span>
                  </div>

                  <p className="text-xs font-semibold text-tf-text-secondary">{candidate.headline || 'Full Stack Engineer'}</p>

                  <div className="flex items-center gap-4 text-xs text-tf-text-muted flex-wrap justify-center sm:justify-start pt-1">
                    <span className="flex items-center gap-1">
                      <Mail className="w-3.5 h-3.5 text-tf-text-secondary" />
                      {candidate.email}
                    </span>
                    {candidate.phone && (
                      <span className="flex items-center gap-1">
                        <Phone className="w-3.5 h-3.5 text-tf-text-secondary" />
                        {candidate.phone}
                      </span>
                    )}
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-tf-text-secondary" />
                      {candidate.location?.city ? `${candidate.location.city}, ${candidate.location.country || 'India'}` : 'Bengaluru, India'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Submitted Resume Snapshot Badge */}
              <div className="p-4 bg-tf-bg-secondary rounded-xl border border-tf-border w-full lg:w-auto text-left lg:text-right space-y-1">
                <span className="text-[10px] font-bold text-tf-text-muted uppercase tracking-wider block">Submitted Resume</span>
                <span className="text-xs font-bold text-tf-text-primary flex items-center lg:justify-end gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-tf-purple" />
                  {application.resumeSubmitted?.fileName || 'Resume.pdf'}
                </span>
              </div>
            </div>

            {candidate.bio && (
              <p className="text-xs text-tf-text-secondary mt-4 pt-4 border-t border-tf-border/60 leading-relaxed">
                {candidate.bio}
              </p>
            )}
          </div>

          {/* ── PART 9A: DEDICATED SCREENING CALL SECTION (Only visible when application.status === 'Screening') ── */}
          {application.status === 'Screening' && (
            <div className="bg-white p-6 sm:p-7 rounded-2xl border border-tf-purple-border/70 shadow-xs space-y-3.5 bg-gradient-to-r from-tf-soft-purple/20 via-white to-indigo-50/20">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <span className="text-xs font-black text-tf-text-primary uppercase tracking-wider flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-tf-purple" />
                  Screening Call & Exploratory Discussion
                </span>
                <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                  application.screeningMeeting?.date
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                    : 'bg-amber-50 text-amber-800 border-amber-200'
                }`}>
                  {application.screeningMeeting?.date ? 'Screening Call Booked' : 'Stage: Screening'}
                </span>
              </div>

              {application.screeningMeeting?.date ? (
                <div className="p-4 bg-white rounded-xl border border-tf-border space-y-2.5 text-xs shadow-2xs">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div>
                      <span className="text-[10px] uppercase font-bold text-tf-text-muted block">Session Title</span>
                      <span className="font-bold text-tf-text-primary text-sm">
                        {application.screeningMeeting.round || 'Initial Screening Call'}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] uppercase font-bold text-tf-text-muted block">Date & Time Slot</span>
                      <span className="font-bold text-tf-purple text-xs">
                        {new Date(application.screeningMeeting.date).toLocaleDateString()} at {application.screeningMeeting.time || '10:00 AM'}
                      </span>
                    </div>
                  </div>
                  <div className="pt-2 border-t border-tf-border/60 flex items-center justify-between flex-wrap gap-2 text-[11px] text-tf-text-secondary">
                    <span><strong>Interviewer:</strong> {application.screeningMeeting.interviewer || 'Recruiter'}</span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleOpenScreeningSchedule}
                        className="px-3 py-1 bg-white border border-tf-border hover:bg-tf-bg-secondary text-tf-text-primary rounded-lg text-xs font-bold transition-colors"
                      >
                        Adjust Call
                      </button>
                      {application.screeningMeeting.meetingLink && (
                        <a
                          href={application.screeningMeeting.meetingLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3 py-1 bg-tf-purple text-white rounded-lg text-xs font-bold hover:bg-tf-purple-deep transition-colors inline-flex items-center gap-1"
                        >
                          <ExternalLink className="w-3 h-3" /> Join Call
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="p-4 bg-white rounded-xl border border-tf-border flex items-center justify-between flex-wrap gap-3 shadow-2xs">
                  <div>
                    <p className="text-xs font-bold text-tf-text-primary">
                      Candidate is currently in the Screening stage.
                    </p>
                    <p className="text-[11px] text-tf-text-secondary mt-0.5">
                      Schedule an exploratory phone or video screening with {candidate.fullName}. This session remains strictly under Screening without advancing the candidate to formal interviews.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleOpenScreeningSchedule}
                    className="px-4 py-2 bg-tf-purple hover:bg-tf-purple-deep text-white rounded-xl text-xs font-bold shadow-xs transition-colors inline-flex items-center gap-1.5 shrink-0"
                  >
                    <Calendar className="w-3.5 h-3.5" />
                    <span>Schedule Screening Call</span>
                  </button>
                </div>
              )}
            </div>
          )}

          {/* ── PART 9B: DEDICATED SMART SCREENING SUMMARY ── */}
          <div className="bg-white p-6 sm:p-8 rounded-2xl border border-tf-border shadow-xs space-y-6">
            <div className="flex items-center justify-between flex-wrap gap-4 border-b border-tf-border/60 pb-4">
              <div>
                <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-tf-soft-purple text-tf-purple text-xs font-bold mb-1 border border-tf-purple-border">
                  <Sparkles className="w-3.5 h-3.5" /> Candidate Screening & Verification
                </div>
                <h3 className="text-lg font-black text-tf-text-primary">Recruiter Screening Summary</h3>
                <p className="text-xs text-tf-text-secondary mt-0.5">
                  Two independent evaluation dimensions: Technical Skill Match & Academic Screening.
                </p>
              </div>

              {/* Recommendation Pill */}
              {(() => {
                const mCount = screeningSummary?.technicalAssessment?.matchedRequiredSkills?.length || 0;
                const uCount = screeningSummary?.technicalAssessment?.skillsNotEvidenced?.length || 0;
                const tot = mCount + uCount;
                const rawMatch = tot > 0
                  ? Math.round((mCount / tot) * 100)
                  : (screeningSummary?.technicalAssessment?.skillMatchPercentage || 0);
                const trueMatch = rawMatch > 0
                  ? rawMatch
                  : (atsBreakdown?.criteriaScores?.technicalSkills || application?.criteriaScores?.technicalSkills || application?.matchScore || 75);

                return (
                  <div className="flex items-center gap-2">
                    <span className={`px-3 py-1 rounded-full text-xs font-black border ${
                      screeningSummary?.academicAssessment?.academicStatus === 'Meets Requirement'
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        : screeningSummary?.academicAssessment?.academicStatus === 'Below Requirement'
                        ? 'bg-amber-50 text-amber-800 border-amber-200'
                        : screeningSummary?.academicAssessment?.academicStatus === 'Needs Verification'
                        ? 'bg-purple-50 text-purple-800 border-purple-200'
                        : 'bg-blue-50 text-blue-800 border-blue-200'
                    }`}>
                      Academic: {screeningSummary?.academicAssessment?.academicStatus || 'Not Provided'}
                    </span>
                    <span className="px-3 py-1 rounded-full text-xs font-black bg-tf-soft-purple text-tf-purple border border-tf-purple-border">
                      Skill Match: {trueMatch}%
                    </span>
                  </div>
                );
              })()}
            </div>

            {/* Screening Recommendation Callout Box */}
            {screeningSummary?.screeningRecommendation && (
              <div className="p-4 rounded-xl bg-gradient-to-r from-tf-soft-purple/60 to-indigo-50/60 border border-tf-purple-border flex items-start gap-3">
                <Sparkles className="w-5 h-5 text-tf-purple shrink-0 mt-0.5" />
                <div>
                  <span className="text-[10px] uppercase font-bold text-tf-purple tracking-wider block mb-0.5">
                    Screening Recommendation
                  </span>
                  <p className="text-xs font-semibold text-tf-text-primary leading-relaxed">
                    "{screeningSummary.screeningRecommendation}"
                  </p>
                  <span className="text-[10px] text-tf-text-muted mt-1 block">
                    Evidence-based AI recommendation computed directly from submitted resume & requisition criteria. Recruiter holds final decision authority.
                  </span>
                </div>
              </div>
            )}

            {/* Two Column Assessment Grid */}
            {(() => {
              const mCount = screeningSummary?.technicalAssessment?.matchedRequiredSkills?.length || 0;
              const uCount = screeningSummary?.technicalAssessment?.skillsNotEvidenced?.length || 0;
              const tot = mCount + uCount;
              const rawMatch = tot > 0
                ? Math.round((mCount / tot) * 100)
                : (screeningSummary?.technicalAssessment?.skillMatchPercentage || 0);
              const trueMatch = rawMatch > 0
                ? rawMatch
                : (atsBreakdown?.criteriaScores?.technicalSkills || application?.criteriaScores?.technicalSkills || application?.matchScore || 75);

              return (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-1">
                  {/* Left Column: Technical Assessment */}
                  <div className="p-5 rounded-xl bg-tf-bg-secondary/40 border border-tf-border space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-tf-text-primary uppercase tracking-wider flex items-center gap-1.5">
                        <Target className="w-4 h-4 text-tf-purple" />
                        Technical Assessment
                      </span>
                      <span className="text-sm font-black text-tf-purple">
                        {trueMatch}%
                      </span>
                    </div>

                    <div className="w-full bg-white rounded-full h-2 overflow-hidden border border-tf-border/60">
                      <div
                        className="bg-tf-purple h-2 rounded-full"
                        style={{ width: `${trueMatch}%` }}
                      />
                    </div>

                {/* Matched Required Skills */}
                <div className="space-y-1.5">
                  <span className="text-[11px] font-bold text-emerald-800 block">
                    Matched Required Skills ({screeningSummary?.technicalAssessment?.matchedRequiredSkills?.length || 0})
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {screeningSummary?.technicalAssessment?.matchedRequiredSkills?.length > 0 ? (
                      screeningSummary.technicalAssessment.matchedRequiredSkills.map((s) => (
                        <span key={s} className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200 text-[11px] font-semibold flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3 text-emerald-600" /> {s}
                        </span>
                      ))
                    ) : (
                      <span className="text-xs text-tf-text-muted italic">No required skills evidenced in resume</span>
                    )}
                  </div>
                </div>

                {/* Skills Not Evidenced */}
                <div className="space-y-1.5 pt-1">
                  <span className="text-[11px] font-bold text-amber-800 block">
                    Skills Not Evidenced ({screeningSummary?.technicalAssessment?.skillsNotEvidenced?.length || 0})
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {screeningSummary?.technicalAssessment?.skillsNotEvidenced?.length > 0 ? (
                      screeningSummary.technicalAssessment.skillsNotEvidenced.map((s) => (
                        <span key={s} className="px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 border border-amber-200 text-[11px] font-semibold flex items-center gap-1">
                          <AlertCircle className="w-3 h-3 text-amber-600" /> {s}
                        </span>
                      ))
                    ) : (
                      <span className="text-xs text-emerald-600 font-semibold">All required skills evidenced</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Right Column: Academic Assessment */}
              <div className="p-5 rounded-xl bg-tf-bg-secondary/40 border border-tf-border space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-tf-text-primary uppercase tracking-wider flex items-center gap-1.5">
                    <GraduationCap className="w-4 h-4 text-tf-purple" />
                    Academic Assessment
                  </span>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                    screeningSummary?.academicAssessment?.academicStatus === 'Meets Requirement'
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                      : screeningSummary?.academicAssessment?.academicStatus === 'Below Requirement'
                      ? 'bg-amber-50 text-amber-800 border-amber-200'
                      : screeningSummary?.academicAssessment?.academicStatus === 'Needs Verification'
                      ? 'bg-purple-50 text-purple-800 border-purple-200'
                      : 'bg-gray-50 text-gray-700 border-gray-200'
                  }`}>
                    {screeningSummary?.academicAssessment?.academicStatus || 'Not Provided'}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="p-2.5 bg-white rounded-lg border border-tf-border">
                    <span className="text-[10px] text-tf-text-muted font-bold block uppercase">Resume CGPA / GPA</span>
                    <span className="font-bold text-tf-text-primary text-xs">
                      {screeningSummary?.academicAssessment?.rawAcademicGrade || (screeningSummary?.academicAssessment?.cgpaValue ? `${screeningSummary.academicAssessment.cgpaValue}/${screeningSummary.academicAssessment.cgpaScale}` : 'Not Provided')}
                    </span>
                  </div>

                  <div className="p-2.5 bg-white rounded-lg border border-tf-border">
                    <span className="text-[10px] text-tf-text-muted font-bold block uppercase">Job Requirement</span>
                    <span className="font-bold text-tf-text-primary text-xs">
                      {screeningSummary?.academicAssessment?.minimumRequiredCgpa ? `${screeningSummary.academicAssessment.minimumRequiredCgpa} / ${screeningSummary?.academicAssessment?.cgpaScale || '10.0'}` : 'None'}
                      <span className="text-[10px] text-tf-text-muted font-normal ml-1">
                        ({screeningSummary?.academicAssessment?.cgpaRequirementMode || 'preferred'})
                      </span>
                    </span>
                  </div>

                  <div className="p-2.5 bg-white rounded-lg border border-tf-border col-span-2">
                    <span className="text-[10px] text-tf-text-muted font-bold block uppercase">Degree & Field</span>
                    <span className="font-semibold text-tf-text-primary text-xs">
                      {screeningSummary?.academicAssessment?.degree || 'Degree'}
                      {screeningSummary?.academicAssessment?.branch ? ` — ${screeningSummary.academicAssessment.branch}` : ''}
                    </span>
                    <span className="text-[10px] text-tf-text-muted block mt-0.5">
                      {screeningSummary?.academicAssessment?.institution || 'Institution'}
                    </span>
                  </div>
                </div>

                <div className="p-2.5 bg-white rounded-lg border border-tf-border/80 text-[11px] text-tf-text-secondary">
                  <strong>Verification Status:</strong> {screeningSummary?.academicAssessment?.verificationStatus === 'provided' ? 'Verified in Document' : screeningSummary?.academicAssessment?.verificationStatus === 'needs_verification' ? 'Requires Denominator Verification' : 'Not Mentioned on Resume'}
                </div>
              </div>
            </div>
              );
            })()}
          </div>

          {/* 7-Criteria Transparent ATS Breakdown */}
          <div className="bg-white p-6 sm:p-8 rounded-2xl border border-tf-border shadow-xs space-y-6">
            <div className="flex items-center justify-between flex-wrap gap-4 border-b border-tf-border/60 pb-4">
              <div>
                <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-tf-soft-purple text-tf-purple text-xs font-bold mb-1 border border-tf-purple-border">
                  <Sparkles className="w-3.5 h-3.5" /> 7-Criteria Weighted ATS Engine
                </div>
                <h3 className="text-lg font-black text-tf-text-primary">Evaluation Breakdown: {job.title}</h3>
                <p className="text-xs text-tf-text-secondary mt-0.5">
                  Evaluated strictly against published job requisition using exact submitted application resume snapshot.
                </p>
              </div>

              <div className="flex items-center gap-4 bg-tf-soft-purple/40 px-5 py-3 rounded-2xl border border-tf-purple-border text-center">
                <div>
                  <span className="text-[10px] font-bold text-tf-text-muted uppercase tracking-wider">Overall Match Score</span>
                  <div className="text-3xl font-black text-tf-purple">{application.matchScore || 85}%</div>
                </div>
              </div>
            </div>

            {/* Criteria Breakdown Bars */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                { label: 'Required Technical Skills (35%)', score: atsBreakdown?.criteriaScores?.technicalSkills ?? 85 },
                { label: 'Academic Education (15%)', score: atsBreakdown?.criteriaScores?.education ?? 90 },
                { label: 'Project Portfolio Depth (15%)', score: atsBreakdown?.criteriaScores?.projects ?? 80 },
                { label: 'Years of Experience (10%)', score: atsBreakdown?.criteriaScores?.experience ?? 85 },
                { label: 'Eligibility Requirements (15%)', score: atsBreakdown?.criteriaScores?.eligibility ?? 100 },
                { label: 'Certifications & Qualifications (5%)', score: atsBreakdown?.criteriaScores?.certifications ?? 70 },
                { label: 'Additional / Preferred Skills (5%)', score: atsBreakdown?.criteriaScores?.additionalSkills ?? 75 },
              ].map((crit) => (
                <div key={crit.label} className="p-3.5 bg-tf-bg-secondary/40 rounded-xl border border-tf-border/80 space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-tf-text-primary">{crit.label}</span>
                    <span className="font-black text-tf-purple">{crit.score}%</span>
                  </div>
                  <div className="w-full h-2 bg-white rounded-full overflow-hidden border border-tf-border/60">
                    <div className="h-full bg-tf-purple rounded-full" style={{ width: `${Math.min(100, Math.max(0, crit.score))}%` }} />
                  </div>
                </div>
              ))}
            </div>

            {/* Evidenced vs Unevidenced Skills Badges */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              <div className="p-4 bg-emerald-50/40 rounded-xl border border-emerald-200 space-y-2">
                <span className="text-xs font-bold text-emerald-800 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  Evidenced Skills ({atsBreakdown?.matchingSkills?.length || application.resumeSubmitted?.extractedSkills?.length || 0})
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {(atsBreakdown?.matchingSkills?.length ? atsBreakdown.matchingSkills : (application.resumeSubmitted?.extractedSkills || [])).map((skill) => (
                    <span key={skill} className="px-2.5 py-1 bg-white border border-emerald-200 rounded-lg text-emerald-800 font-semibold text-xs shadow-xs">
                      ✓ {skill}
                    </span>
                  ))}
                </div>
              </div>

              <div className="p-4 bg-amber-50/40 rounded-xl border border-amber-200 space-y-2">
                <span className="text-xs font-bold text-amber-800 flex items-center gap-1.5">
                  <AlertCircle className="w-4 h-4 text-amber-600" />
                  Unevidenced Requirements ({atsBreakdown?.missingSkills?.length || 0})
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {atsBreakdown?.missingSkills?.length ? (
                    atsBreakdown.missingSkills.map((skill) => (
                      <span key={skill} className="px-2.5 py-1 bg-white border border-amber-200 rounded-lg text-amber-800 font-semibold text-xs shadow-xs">
                        ? {skill}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-amber-700 italic">All published primary technical requirements are evidenced in submitted resume.</span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* ─── GEMINI RECRUITER AI JOB FIT ANALYSIS ───────────────────────────── */}
          {recruiterAiFit && (
            <div className="bg-white p-6 sm:p-8 rounded-2xl border border-tf-border shadow-xs space-y-6">
              <div className="flex items-center justify-between flex-wrap gap-3 border-b border-tf-border/60 pb-4">
                <div>
                  <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-tf-soft-purple text-tf-purple text-xs font-bold mb-1 border border-tf-purple-border">
                    <Sparkles className="w-3.5 h-3.5" /> Gemini AI Recruiter Intelligence
                  </div>
                  <h3 className="text-lg font-black text-tf-text-primary">Role Compatibility & Interview Blueprint</h3>
                  <p className="text-xs text-tf-text-secondary mt-0.5">
                    Source: {recruiterAiFit.source === 'gemini' ? `Live Gemini AI (${recruiterAiFit.model || 'Flash'})` : 'Semantic Evidence Engine'}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-tf-text-muted">Fit Verdict:</span>
                  <span className={`px-3 py-1 rounded-full text-xs font-black ${
                    recruiterAiFit.fitLevel === 'High'
                      ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                      : 'bg-amber-100 text-amber-800 border border-amber-300'
                  }`}>
                    {recruiterAiFit.fitLevel} Fit
                  </span>
                </div>
              </div>

              {/* Executive Summary */}
              <div className="p-4 bg-tf-soft-purple/30 rounded-xl border border-tf-purple/30">
                <span className="text-[10px] font-bold text-tf-purple uppercase tracking-wider block mb-1">Executive Summary</span>
                <p className="text-xs text-tf-text-primary leading-relaxed font-medium">
                  {recruiterAiFit.summary}
                </p>
              </div>

              {/* Skills Evidence Table */}
              {recruiterAiFit.skillsEvidenceTable && (
                <div className="space-y-3">
                  <h4 className="text-xs font-bold text-tf-text-muted uppercase tracking-wider">
                    Requirement Verification & Evidence Table
                  </h4>
                  <div className="overflow-x-auto rounded-xl border border-tf-border">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-tf-bg-secondary text-tf-text-secondary border-b border-tf-border font-bold">
                        <tr>
                          <th className="py-2.5 px-3.5">Requisition Requirement</th>
                          <th className="py-2.5 px-3.5">Type</th>
                          <th className="py-2.5 px-3.5">Resume Evidence</th>
                          <th className="py-2.5 px-3.5">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-tf-border/60">
                        {recruiterAiFit.skillsEvidenceTable.map((row, i) => (
                          <tr key={i} className="hover:bg-tf-bg-secondary/30 transition-colors">
                            <td className="py-2.5 px-3.5 font-bold text-tf-text-primary">{row.requirement}</td>
                            <td className="py-2.5 px-3.5">
                              <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                row.isRequired ? 'bg-rose-50 text-rose-700' : 'bg-slate-100 text-slate-700'
                              }`}>
                                {row.isRequired ? 'Required' : 'Preferred'}
                              </span>
                            </td>
                            <td className="py-2.5 px-3.5 text-tf-text-secondary max-w-md truncate">
                              {row.evidenceSnippet}
                            </td>
                            <td className="py-2.5 px-3.5">
                              {row.evidencedInResume ? (
                                <span className="inline-flex items-center gap-1 text-emerald-700 font-bold text-[11px]">
                                  <Check className="w-3.5 h-3.5 text-emerald-600" /> Evidenced
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 text-amber-700 font-bold text-[11px]">
                                  <AlertCircle className="w-3.5 h-3.5 text-amber-600" /> Missing
                                </span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Strengths & Missing Requirements Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Strengths */}
                <div className="p-4 bg-emerald-50/40 rounded-xl border border-emerald-200 space-y-3">
                  <h4 className="text-xs font-bold text-emerald-900 flex items-center gap-1.5 uppercase tracking-wider">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Key Strengths for this Role
                  </h4>
                  <div className="space-y-2">
                    {recruiterAiFit.strengths?.map((s, idx) => (
                      <div key={idx} className="bg-white p-3 rounded-lg border border-emerald-100 shadow-xs space-y-1">
                        <span className="text-xs font-bold text-emerald-800 block">{s.title}</span>
                        <p className="text-[11px] text-tf-text-secondary leading-relaxed">{s.explanation}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Unmet or Weak Requirements */}
                <div className="p-4 bg-amber-50/40 rounded-xl border border-amber-200 space-y-3">
                  <h4 className="text-xs font-bold text-amber-900 flex items-center gap-1.5 uppercase tracking-wider">
                    <AlertCircle className="w-4 h-4 text-amber-600" /> Identified Gaps & Interview Probing Points
                  </h4>
                  <div className="space-y-2">
                    {recruiterAiFit.unmetOrWeakRequirements?.length ? (
                      recruiterAiFit.unmetOrWeakRequirements.map((g, idx) => (
                        <div key={idx} className="bg-white p-3 rounded-lg border border-amber-100 shadow-xs space-y-1">
                          <span className="text-xs font-bold text-amber-800 block">{g.requirement}</span>
                          <p className="text-[11px] text-tf-text-secondary leading-relaxed">{g.impact}</p>
                          <span className="text-[10px] text-amber-700 italic block">Tip: {g.recommendation}</span>
                        </div>
                      ))
                    ) : (
                      <div className="bg-white p-3 rounded-lg border border-amber-100 shadow-xs">
                        <p className="text-[11px] text-tf-text-secondary">No significant gaps detected for this requisition.</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Suggested Interview Questions */}
              <div className="space-y-4 pt-2 border-t border-tf-border/60">
                <h4 className="text-xs font-bold text-tf-text-muted uppercase tracking-wider">
                  AI-Curated Interview Preparation Blueprint
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Technical Questions */}
                  <div className="p-4 bg-tf-bg-secondary/60 rounded-xl border border-tf-border space-y-3">
                    <span className="text-xs font-bold text-tf-purple flex items-center gap-1.5">
                      <Code className="w-3.5 h-3.5" /> Suggested Technical Probing Questions
                    </span>
                    <div className="space-y-2.5">
                      {recruiterAiFit.suggestedTechnicalQuestions?.map((q, idx) => (
                        <div key={idx} className="bg-white p-3 rounded-lg border border-tf-border/80 space-y-1">
                          <p className="text-xs font-semibold text-tf-text-primary leading-relaxed">
                            "{q.question}"
                          </p>
                          <div className="flex items-center justify-between text-[10px] text-tf-text-muted pt-1">
                            <span className="font-bold text-tf-purple">Skill: {q.targetSkill}</span>
                            <span className="italic truncate max-w-xs">{q.whatToListenFor}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Behavioral Questions */}
                  <div className="p-4 bg-tf-bg-secondary/60 rounded-xl border border-tf-border space-y-3">
                    <span className="text-xs font-bold text-tf-purple flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5" /> Suggested Behavioral & Culture Questions
                    </span>
                    <div className="space-y-2.5">
                      {recruiterAiFit.suggestedBehavioralQuestions?.map((q, idx) => (
                        <div key={idx} className="bg-white p-3 rounded-lg border border-tf-border/80 space-y-1">
                          <p className="text-xs font-semibold text-tf-text-primary leading-relaxed">
                            "{q.question}"
                          </p>
                          <div className="flex items-center justify-between text-[10px] text-tf-text-muted pt-1">
                            <span className="font-bold text-tf-purple">Focus: {q.focusArea}</span>
                            <span className="italic truncate max-w-xs">{q.whatToListenFor}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ─── PRIVATE RECRUITER NOTES ────────────────────────────────────────── */}
          <div className="bg-white p-6 sm:p-8 rounded-2xl border border-tf-border shadow-xs space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-tf-text-primary flex items-center gap-2">
                  <Lock className="w-4 h-4 text-tf-purple" />
                  Confidential Recruiter Notes
                </h3>
                <p className="text-xs text-tf-text-secondary mt-0.5">
                  Private assessment comments visible only to members of your verified organization.
                </p>
              </div>
            </div>

            <form onSubmit={handleAddNote} className="space-y-2.5">
              <textarea
                value={newNoteContent}
                onChange={(e) => setNewNoteContent(e.target.value)}
                placeholder="Write an internal observation, salary expectation, or interview feedback note..."
                rows={3}
                className="w-full p-3 rounded-xl border border-tf-border text-xs text-tf-text-primary bg-tf-bg-secondary/30 outline-none focus:border-tf-purple focus:bg-white resize-none"
              />
              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={savingNote || !newNoteContent.trim()}
                  className="px-4 py-2 bg-tf-purple hover:bg-tf-purple-deep disabled:opacity-50 text-white rounded-xl text-xs font-bold shadow-xs transition-colors flex items-center gap-1.5"
                >
                  {savingNote ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
                  <span>Add Note</span>
                </button>
              </div>
            </form>

            <div className="space-y-2.5 pt-2">
              {application.recruiterNotes?.length > 0 ? (
                application.recruiterNotes.map((note) => (
                  <div
                    key={note._id}
                    className="p-3.5 rounded-xl bg-tf-bg-secondary/50 border border-tf-border/80 flex items-start justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-[11px] font-bold text-tf-text-muted">
                        <span className="text-tf-text-primary">{note.authorName || 'Recruiter'}</span>
                        <span>•</span>
                        <span>{new Date(note.createdAt).toLocaleString()}</span>
                      </div>
                      <p className="text-xs text-tf-text-secondary leading-relaxed whitespace-pre-wrap">{note.content}</p>
                    </div>

                    <button
                      onClick={() => handleDeleteNote(note._id)}
                      className="p-1 text-tf-text-muted hover:text-rose-600 transition-colors"
                      title="Delete note"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))
              ) : (
                <p className="text-xs text-tf-text-muted italic">No internal recruiter notes added yet.</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ─── TAB 2: TIMELINE HISTORY ────────────────────────────────────────── */}
      {activeTab === 'timeline' && (
        <div className="bg-white p-6 sm:p-8 rounded-2xl border border-tf-border shadow-xs space-y-6">
          <div className="flex items-center justify-between border-b border-tf-border/60 pb-4">
            <div>
              <h3 className="text-base font-bold text-tf-text-primary flex items-center gap-2">
                <History className="w-4 h-4 text-tf-purple" />
                End-to-End Application History
              </h3>
              <p className="text-xs text-tf-text-secondary mt-0.5">
                Audit trail of all stage transitions, timestamps, and responsible recruiters.
              </p>
            </div>
          </div>

          <div className="relative pl-6 space-y-6 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-tf-border">
            {application.stageHistory?.length > 0 ? (
              application.stageHistory.map((step, idx) => (
                <div key={idx} className="relative space-y-1">
                  <div className="absolute -left-6 top-1 w-4 h-4 rounded-full bg-tf-purple border-2 border-white shadow-xs" />
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="px-2.5 py-0.5 rounded-full bg-tf-soft-purple text-tf-purple text-xs font-black">
                      {step.stage}
                    </span>
                    <span className="text-xs text-tf-text-muted">
                      {new Date(step.timestamp || step.changedAt).toLocaleString()}
                    </span>
                  </div>
                  <p className="text-xs text-tf-text-secondary leading-relaxed pt-0.5">
                    {step.note || `Stage updated to ${step.stage}.`}
                  </p>
                </div>
              ))
            ) : (
              <p className="text-xs text-tf-text-muted italic">No stage history records found.</p>
            )}
          </div>
        </div>
      )}

      {/* ─── TAB 3: MESSAGES & CHAT ─────────────────────────────────────────── */}
      {activeTab === 'messages' && (
        <div className="bg-white rounded-2xl border border-tf-border shadow-xs flex flex-col h-[650px] overflow-hidden">
          {/* Chat Header */}
          <div className="p-4 border-b border-tf-border bg-tf-bg-secondary/40 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-tf-soft-purple text-tf-purple font-black text-sm flex items-center justify-center">
                {candidate.fullName.slice(0, 2).toUpperCase()}
              </div>
              <div>
                <h4 className="text-xs font-bold text-tf-text-primary">{candidate.fullName}</h4>
                <p className="text-[11px] text-tf-text-secondary">Direct conversation regarding {job.title}</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[11px] font-bold text-emerald-700">Socket Synchronized</span>
            </div>
          </div>

          {/* Quick Action Template Bar */}
          <div className="px-4 py-2.5 bg-tf-bg-secondary/20 border-b border-tf-border flex items-center gap-2 overflow-x-auto">
            <span className="text-[10px] font-bold text-tf-text-muted uppercase shrink-0">Quick Templates:</span>
            <button
              onClick={() => handleSendQuickMessage('Hello! We reviewed your application and would like to confirm your availability for an interview round this week.')}
              className="px-2.5 py-1 bg-white hover:bg-tf-bg-secondary border border-tf-border rounded-lg text-[11px] font-semibold text-tf-text-secondary shrink-0 transition-colors"
            >
              Request Availability
            </button>
            <button
              onClick={() => handleSendQuickMessage('Could you please share your updated GitHub portfolio or recent code repository samples for our engineering leads?')}
              className="px-2.5 py-1 bg-white hover:bg-tf-bg-secondary border border-tf-border rounded-lg text-[11px] font-semibold text-tf-text-secondary shrink-0 transition-colors"
            >
              Request Portfolio
            </button>
            <button
              onClick={() => handleSendQuickMessage('We are preparing your formal offer letter and would like to clarify your current notice period and target joining date.')}
              className="px-2.5 py-1 bg-white hover:bg-tf-bg-secondary border border-tf-border rounded-lg text-[11px] font-semibold text-tf-text-secondary shrink-0 transition-colors"
            >
              Offer Clarification
            </button>
          </div>

          {/* Message Thread */}
          <div className="flex-1 p-5 overflow-y-auto space-y-3.5 bg-tf-bg-primary/20">
            {messages.length > 0 ? (
              messages.map((msg, i) => {
                const isRecruiter = msg.senderRole === 'recruiter' || msg.sender?._id !== candidate._id;
                return (
                  <div
                    key={msg._id || i}
                    className={`flex flex-col ${isRecruiter ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className={`max-w-[75%] p-3.5 rounded-2xl text-xs leading-relaxed ${
                        isRecruiter
                          ? 'bg-tf-purple text-white rounded-br-none shadow-xs'
                          : 'bg-white text-tf-text-primary border border-tf-border rounded-bl-none shadow-xs'
                      }`}
                    >
                      <p className="whitespace-pre-wrap">{msg.content}</p>
                    </div>
                    <div className="flex items-center gap-1.5 text-[10px] text-tf-text-muted mt-1 px-1">
                      <span>{isRecruiter ? 'You' : candidate.fullName}</span>
                      <span>•</span>
                      <span>{new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      {isRecruiter && (
                        <span>{msg.isRead ? '✓✓' : '✓'}</span>
                      )}
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center p-8 space-y-2">
                <MessageSquare className="w-8 h-8 text-tf-text-muted" />
                <p className="text-xs font-semibold text-tf-text-secondary">No messages exchanged yet.</p>
                <p className="text-[11px] text-tf-text-muted">Start the conversation with candidate below.</p>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Box */}
          <form onSubmit={handleSendMessage} className="p-3 border-t border-tf-border bg-white flex items-center gap-2">
            <input
              type="text"
              value={messageInput}
              onChange={(e) => setMessageInput(e.target.value)}
              placeholder="Type your message to the candidate..."
              className="flex-1 px-4 py-2.5 rounded-xl border border-tf-border text-xs text-tf-text-primary bg-tf-bg-secondary/40 outline-none focus:border-tf-purple focus:bg-white"
            />
            <button
              type="submit"
              disabled={sendingMsg || !messageInput.trim()}
              className="px-4 py-2.5 bg-tf-purple hover:bg-tf-purple-deep disabled:opacity-50 text-white rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5"
            >
              {sendingMsg ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
              <span>Send</span>
            </button>
          </form>
        </div>
      )}

      {/* ─── TAB 4: INTERVIEW ROUNDS ────────────────────────────────────────── */}
      {activeTab === 'interviews' && (
        <div className="space-y-6">
          <div className="bg-white p-6 sm:p-8 rounded-2xl border border-tf-border shadow-xs space-y-6">
            <div className="flex items-center justify-between flex-wrap gap-4 border-b border-tf-border/60 pb-4">
              <div>
                <h3 className="text-base font-bold text-tf-text-primary flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-tf-purple" />
                  Scheduled Interview Rounds
                </h3>
                <p className="text-xs text-tf-text-secondary mt-0.5">
                  Coordinate live assessment rounds, handle rescheduling requests, and evaluate scorecards.
                </p>
              </div>

              <button
                onClick={() => setIsScheduleOpen(true)}
                className="px-4 py-2 bg-tf-purple hover:bg-tf-purple-deep text-white rounded-xl text-xs font-bold shadow-xs transition-colors flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Schedule New Round</span>
              </button>
            </div>

            {/* List of Interview Rounds */}
            <div className="space-y-4">
              {interviews && interviews.length > 0 ? (
                interviews.map((interview, idx) => (
                  <div
                    key={interview._id}
                    className="p-5 rounded-2xl border border-tf-border bg-tf-bg-secondary/30 space-y-4"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-black text-tf-purple">{interview.round}</span>
                          <span className="text-xs text-tf-text-muted">•</span>
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-white border border-tf-border text-tf-text-secondary">
                            {interview.interviewType}
                          </span>
                        </div>
                        <h4 className="text-sm font-bold text-tf-text-primary mt-1">
                          {new Date(interview.date).toLocaleDateString()} at {interview.startTime} - {interview.endTime} ({interview.timezone || 'IST'})
                        </h4>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                          interview.confirmationStatus === 'Confirmed'
                            ? 'bg-emerald-100 text-emerald-800'
                            : interview.confirmationStatus === 'Reschedule Requested'
                            ? 'bg-amber-100 text-amber-800 animate-pulse'
                            : 'bg-slate-100 text-slate-700'
                        }`}>
                          {interview.confirmationStatus || 'Pending Confirmation'}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-white p-3.5 rounded-xl border border-tf-border/80">
                      <div>
                        <span className="text-[10px] font-bold text-tf-text-muted uppercase block">Interviewer</span>
                        <span className="font-semibold text-tf-text-primary">{interview.interviewer?.name || 'Engineering Lead'}</span>
                        {interview.interviewer?.email && (
                          <span className="text-tf-text-muted block text-[11px]">{interview.interviewer.email}</span>
                        )}
                      </div>
                      <div>
                        <span className="text-[10px] font-bold text-tf-text-muted uppercase block">Meeting Link</span>
                        <a
                          href={interview.meetingLink}
                          target="_blank"
                          rel="noreferrer"
                          className="font-bold text-tf-purple hover:underline flex items-center gap-1"
                        >
                          <span>{interview.meetingLink}</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    </div>

                    {/* Reschedule Request Notice if active */}
                    {interview.confirmationStatus === 'Reschedule Requested' && (
                      <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-xs text-amber-900 space-y-1">
                        <span className="font-bold flex items-center gap-1.5">
                          <AlertCircle className="w-4 h-4 text-amber-600" />
                          Candidate Requested Reschedule
                        </span>
                        <p className="text-[11px] text-amber-800">
                          Candidate Note: "{interview.rescheduleReason || 'Requested time adjustment due to schedule conflict.'}"
                        </p>
                      </div>
                    )}

                    {/* Evaluation Scorecard if submitted */}
                    {interview.evaluation?.overallScore ? (
                      <div className="p-4 bg-white rounded-xl border border-emerald-200 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-emerald-800 flex items-center gap-1.5">
                            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                            Completed Evaluation Scorecard
                          </span>
                          <span className="text-xs font-black text-emerald-700">
                            Overall: {interview.evaluation.overallScore}% ({interview.evaluation.recommendation})
                          </span>
                        </div>
                        <p className="text-xs text-tf-text-secondary leading-relaxed">
                          <strong>Comments:</strong> {interview.evaluation.comments || 'Strong problem solving skills exhibited.'}
                        </p>
                      </div>
                    ) : (
                      <div className="flex justify-end">
                        <button
                          onClick={() => {
                            setSelectedInterviewForScorecard(interview);
                            setScorecardModalOpen(true);
                          }}
                          className="px-3 py-1.5 bg-white border border-tf-border hover:bg-tf-bg-secondary text-tf-purple rounded-xl text-xs font-bold shadow-xs transition-colors flex items-center gap-1.5"
                        >
                          <Star className="w-3.5 h-3.5" />
                          <span>Submit Scorecard</span>
                        </button>
                      </div>
                    )}
                  </div>
                ))
              ) : (
                <div className="text-center p-8 bg-tf-bg-secondary/30 rounded-2xl border border-tf-border space-y-2">
                  <Calendar className="w-8 h-8 text-tf-text-muted mx-auto" />
                  <p className="text-xs font-semibold text-tf-text-secondary">No interview rounds scheduled yet.</p>
                  <button
                    onClick={() => setIsScheduleOpen(true)}
                    className="px-4 py-2 bg-tf-purple text-white rounded-xl text-xs font-bold inline-flex items-center gap-1.5"
                  >
                    <Plus className="w-3.5 h-3.5" /> Schedule First Round
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ─── TAB 5: JOB OFFER ───────────────────────────────────────────────── */}
      {activeTab === 'offer' && (
        <div className="space-y-6">
          <div className="bg-white p-6 sm:p-8 rounded-2xl border border-tf-border shadow-xs space-y-6">
            <div className="flex items-center justify-between flex-wrap gap-4 border-b border-tf-border/60 pb-4">
              <div>
                <h3 className="text-base font-bold text-tf-text-primary flex items-center gap-2">
                  <Award className="w-4 h-4 text-tf-purple" />
                  Employment Offer Management
                </h3>
                <p className="text-xs text-tf-text-secondary mt-0.5">
                  Prepare, extend, negotiate, and monitor formal employment offers.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <span className={`px-3 py-1 rounded-full text-xs font-black ${
                  application.offer?.status === 'Accepted'
                    ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                    : application.offer?.status === 'Declined'
                    ? 'bg-rose-100 text-rose-800 border border-rose-300'
                    : application.offer?.status === 'Pending'
                    ? 'bg-amber-100 text-amber-800 border border-amber-300'
                    : 'bg-slate-100 text-slate-700'
                }`}>
                  Offer Status: {application.offer?.status || 'Not Extended'}
                </span>
              </div>
            </div>

            {application.offer?.salary ? (
              <div className="p-5 rounded-2xl border border-tf-purple/30 bg-tf-soft-purple/20 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-[10px] font-bold text-tf-purple uppercase tracking-wider block">Active Extended Offer</span>
                    <h4 className="text-base font-black text-tf-text-primary mt-0.5">
                      {application.offer.position} at {application.offer.company}
                    </h4>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] font-bold text-tf-text-muted uppercase block">Offered Compensation</span>
                    <span className="text-lg font-black text-tf-purple">{application.offer.salary}</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs bg-white p-4 rounded-xl border border-tf-border">
                  <div>
                    <span className="text-[10px] font-bold text-tf-text-muted uppercase block">Offer Extended On</span>
                    <span className="font-semibold text-tf-text-primary">
                      {new Date(application.offer.offerDate || application.appliedDate).toLocaleDateString()}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-tf-text-muted uppercase block">Target Joining Date</span>
                    <span className="font-semibold text-tf-text-primary">
                      {application.offer.joiningDate ? new Date(application.offer.joiningDate).toLocaleDateString() : 'To be confirmed'}
                    </span>
                  </div>
                </div>

                {application.offer.offerDetails && (
                  <p className="text-xs text-tf-text-secondary leading-relaxed bg-white p-4 rounded-xl border border-tf-border">
                    <strong>Terms & Notes:</strong> {application.offer.offerDetails}
                  </p>
                )}

                {application.offer.status === 'Negotiation Requested' && (
                  <div className="p-4 bg-amber-50 rounded-xl border border-amber-300 text-xs text-amber-950 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="font-bold flex items-center gap-1.5 text-amber-900 text-sm">
                        <AlertCircle className="w-4 h-4 text-amber-600" />
                        Candidate Requested Offer Adjustments / Counter-Proposal
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-200 text-amber-900">
                        Action Required
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {application.offer.candidateCounterTerms?.requestedSalary && (
                        <div className="p-2.5 bg-white rounded-lg border border-amber-200">
                          <span className="text-[10px] uppercase font-bold text-tf-text-muted block">Requested Compensation</span>
                          <span className="font-bold text-amber-900 text-sm">{application.offer.candidateCounterTerms.requestedSalary}</span>
                        </div>
                      )}
                      {application.offer.candidateCounterTerms?.requestedJoiningDate && (
                        <div className="p-2.5 bg-white rounded-lg border border-amber-200">
                          <span className="text-[10px] uppercase font-bold text-tf-text-muted block">Requested Joining Date</span>
                          <span className="font-bold text-amber-900 text-xs">
                            {new Date(application.offer.candidateCounterTerms.requestedJoiningDate).toLocaleDateString()}
                          </span>
                        </div>
                      )}
                    </div>
                    {application.offer.candidateCounterTerms?.notes && (
                      <p className="text-xs text-amber-900 bg-white p-2.5 rounded-lg border border-amber-200">
                        <strong>Candidate Note:</strong> "{application.offer.candidateCounterTerms.notes}"
                      </p>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setOfferForm({
                          position: application.offer.position || '',
                          company: application.offer.company || '',
                          salary: application.offer.candidateCounterTerms?.requestedSalary || application.offer.salary,
                          joiningDate: application.offer.candidateCounterTerms?.requestedJoiningDate
                            ? new Date(application.offer.candidateCounterTerms.requestedJoiningDate).toISOString().slice(0, 10)
                            : application.offer.joiningDate
                            ? new Date(application.offer.joiningDate).toISOString().slice(0, 10)
                            : '',
                          offerDetails: application.offer.offerDetails || '',
                        });
                      }}
                      className="px-3.5 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-xs font-bold transition-colors inline-flex items-center gap-1.5"
                    >
                      <SlidersHorizontal className="w-3.5 h-3.5" />
                      <span>Pre-fill Counter Terms for Revision</span>
                    </button>
                  </div>
                )}

                {/* Candidate Decision Alert & Employee Activation */}
                {(application.offer.status === 'Accepted' || application.status === 'Accepted' || isEmployee || isOffboarded) && (
                  <div className={`p-4 rounded-xl border text-xs space-y-3 ${
                    isOffboarded
                      ? 'bg-gray-50 border-gray-200 text-gray-900'
                      : 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  }`}>
                    <div className="flex items-center gap-2.5">
                      {isOffboarded ? (
                        <UserMinus className="w-5 h-5 text-gray-600 shrink-0" />
                      ) : (
                        <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                      )}
                      <div>
                        <span className="font-bold block text-sm text-emerald-950">
                          {isOffboarded
                            ? 'Candidate Offboarded from Organization'
                            : isEmployee
                            ? 'Candidate Accepted & Active as Employee!'
                            : 'Candidate Accepted Formal Employment Offer!'}
                        </span>
                        <span className="text-[11px] text-emerald-800">
                          {isOffboarded
                            ? 'Employment has been concluded. Employee Portal access has been revoked.'
                            : isEmployee
                            ? `Accepted on ${application.offer.responseDate ? new Date(application.offer.responseDate).toLocaleString() : 'recently'}. Active employee of ${candidate.employeeProfile?.companyName || job?.company || 'organization'}.`
                            : `Accepted on ${application.offer.responseDate ? new Date(application.offer.responseDate).toLocaleString() : 'recently'}. Ready for official company onboarding.`}
                        </span>
                      </div>
                    </div>

                    {isEmployee ? (
                      <div className="p-3 bg-white/90 rounded-xl border border-emerald-300 flex items-center justify-between flex-wrap gap-2">
                        <div className="flex items-center gap-2">
                          <BadgeCheck className="w-5 h-5 text-emerald-600" />
                          <div>
                            <span className="font-bold text-emerald-950 block">Active Employee Profile Configured</span>
                            <span className="text-[11px] text-emerald-700">
                              Employee ID: <code className="bg-emerald-100 px-1 py-0.5 rounded font-mono font-bold">{candidate.employeeProfile?.employeeId || 'Active'}</code> • Org: {candidate.employeeProfile?.companyName || job?.company || 'Organization'}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] text-emerald-800 bg-emerald-100 px-2.5 py-1 rounded-full font-bold">
                            ✓ Portal Access Active
                          </span>
                          <button
                            type="button"
                            onClick={() => setIsOffboardOpen(true)}
                            className="px-3.5 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-300 rounded-lg text-xs font-bold flex items-center gap-1.5 transition shadow-2xs"
                            title="Offboard employee from organization"
                          >
                            <UserMinus className="w-3.5 h-3.5 text-rose-600" />
                            <span>Offboard</span>
                          </button>
                        </div>
                      </div>
                    ) : isOffboarded ? (
                      <div className="p-3 bg-white/90 rounded-xl border border-gray-300 flex items-center justify-between flex-wrap gap-2">
                        <div className="flex items-center gap-2">
                          <UserMinus className="w-5 h-5 text-gray-500" />
                          <div>
                            <span className="font-bold text-gray-950 block">Employee Offboarded</span>
                            <span className="text-[11px] text-gray-600">
                              Status: Inactive • All corporate workspace access revoked
                            </span>
                          </div>
                        </div>
                        <span className="text-[11px] text-gray-700 bg-gray-100 border border-gray-300 px-2.5 py-1 rounded-full font-bold">
                          Offboarded
                        </span>
                      </div>
                    ) : (
                      <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-emerald-200/80">
                        <p className="text-[11px] text-emerald-800 max-w-md">
                          Click below to confirm employee transition. This links the candidate to your organization, creates their employee profile, and activates Employee Portal access.
                        </p>
                        <button
                          type="button"
                          disabled={activatingEmployee}
                          onClick={handleConvertToEmployee}
                          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-xs shadow-sm hover:shadow transition flex items-center justify-center gap-2 disabled:opacity-50 shrink-0"
                        >
                          {activatingEmployee ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <UserCheck className="w-4 h-4" />
                          )}
                          <span>Confirm & Activate as Employee</span>
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {application.offer.status === 'Declined' && (
                  <div className="p-3.5 bg-rose-50 rounded-xl border border-rose-200 text-xs text-rose-900 space-y-1">
                    <span className="font-bold flex items-center gap-1.5">
                      <X className="w-4 h-4 text-rose-600" /> Offer Declined by Candidate
                    </span>
                    <p className="text-[11px] text-rose-800">
                      Reason: "{application.offer.declineReason || 'Competing offer accepted.'}"
                    </p>
                  </div>
                )}

                {application.status === 'Offboarded' && (
                  <div className="p-4 bg-rose-50 rounded-xl border border-rose-200 text-xs text-rose-900 space-y-2">
                    <div className="flex items-center gap-2">
                      <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
                      <div>
                        <span className="font-bold text-sm text-rose-950 block">Employee Offboarded from Organization</span>
                        <span className="text-[11px] text-rose-700">
                          Employment concluded on {candidate?.employeeProfile?.offboardedAt ? new Date(candidate.employeeProfile.offboardedAt).toLocaleDateString() : 'recently'}. Employee Portal privileges and organizational workspace access have been revoked.
                        </span>
                      </div>
                    </div>
                    {candidate?.employeeProfile?.offboardReason && (
                      <p className="text-[11px] bg-white/80 p-2.5 rounded-lg border border-rose-200 text-rose-800">
                        <strong>Reason:</strong> {candidate.employeeProfile.offboardReason}
                      </p>
                    )}
                  </div>
                )}
              </div>
            ) : null}

            {/* Extend / Revise Offer Form */}
            <form onSubmit={handleOfferSubmit} className="space-y-4 pt-2">
              <h4 className="text-xs font-bold text-tf-text-muted uppercase tracking-wider">
                {application.offer?.salary ? 'Revise Offer Package' : 'Extend New Formal Employment Offer'}
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-[11px] font-bold text-tf-text-secondary block mb-1">Target Position</label>
                  <input
                    type="text"
                    required
                    value={offerForm.position}
                    onChange={(e) => setOfferForm({ ...offerForm, position: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-tf-border text-xs text-tf-text-primary bg-tf-bg-secondary/30 outline-none focus:border-tf-purple"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-tf-text-secondary block mb-1">Company / Entity</label>
                  <input
                    type="text"
                    required
                    value={offerForm.company}
                    onChange={(e) => setOfferForm({ ...offerForm, company: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-tf-border text-xs text-tf-text-primary bg-tf-bg-secondary/30 outline-none focus:border-tf-purple"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-tf-text-secondary block mb-1">Annual Compensation (CTC)</label>
                  <input
                    type="text"
                    required
                    value={offerForm.salary}
                    onChange={(e) => setOfferForm({ ...offerForm, salary: e.target.value })}
                    placeholder="e.g. 16 LPA or ₹14,00,000 / year"
                    className="w-full px-3 py-2 rounded-xl border border-tf-border text-xs text-tf-text-primary bg-tf-bg-secondary/30 outline-none focus:border-tf-purple"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-tf-text-secondary block mb-1">Anticipated Joining Date</label>
                  <input
                    type="date"
                    required
                    value={offerForm.joiningDate}
                    onChange={(e) => setOfferForm({ ...offerForm, joiningDate: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-tf-border text-xs text-tf-text-primary bg-tf-bg-secondary/30 outline-none focus:border-tf-purple"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] font-bold text-tf-text-secondary block mb-1">Terms, Benefits & Offer Details</label>
                <textarea
                  rows={3}
                  value={offerForm.offerDetails}
                  onChange={(e) => setOfferForm({ ...offerForm, offerDetails: e.target.value })}
                  className="w-full p-3 rounded-xl border border-tf-border text-xs text-tf-text-primary bg-tf-bg-secondary/30 outline-none focus:border-tf-purple"
                />
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  disabled={extendingOffer}
                  className="px-5 py-2.5 bg-tf-purple hover:bg-tf-purple-deep disabled:opacity-50 text-white rounded-xl text-xs font-bold shadow-md transition-colors flex items-center gap-2"
                >
                  {extendingOffer ? <Loader2 className="w-4 h-4 animate-spin" /> : <Award className="w-4 h-4" />}
                  <span>{application.offer?.salary ? 'Update & Re-send Offer' : 'Issue Formal Employment Offer'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ─── MODAL 1: SCHEDULE INTERVIEW ROUND ──────────────────────────────── */}
      <AnimatePresence>
        {isScheduleOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl border border-tf-border shadow-2xl max-w-lg w-full overflow-hidden"
            >
              <div className="p-5 border-b border-tf-border flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-tf-text-primary">Schedule Interview Round</h3>
                  <p className="text-xs text-tf-text-secondary">Set round date, time, and meeting details for {candidate.fullName}.</p>
                </div>
                <button
                  onClick={() => setIsScheduleOpen(false)}
                  className="p-1.5 text-tf-text-muted hover:text-tf-text-primary rounded-lg"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleScheduleSubmit} className="p-5 space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-bold text-tf-text-secondary block mb-1">Round Title</label>
                    <input
                      type="text"
                      required
                      value={interviewForm.round}
                      onChange={(e) => setInterviewForm({ ...interviewForm, round: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-tf-border text-xs bg-tf-bg-secondary/40 outline-none focus:border-tf-purple"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-tf-text-secondary block mb-1">Interview Type</label>
                    <select
                      value={interviewForm.interviewType}
                      onChange={(e) => {
                        const newType = e.target.value;
                        setInterviewForm({
                          ...interviewForm,
                          interviewType: newType,
                          isScreeningCall: newType === 'Screening',
                        });
                      }}
                      className="w-full px-3 py-2 rounded-xl border border-tf-border text-xs bg-tf-bg-secondary/40 outline-none focus:border-tf-purple"
                    >
                      <option value="Screening">Initial Screening Call (Keeps in Screening stage)</option>
                      <option value="Technical">Technical</option>
                      <option value="HR">HR / Culture</option>
                      <option value="Managerial">Managerial</option>
                      <option value="Behavioral">Behavioral</option>
                      <option value="Video Call">Video Call</option>
                    </select>
                  </div>
                </div>

                {/* Screening Meeting Pipeline Isolation Toggle */}
                <div className="p-3 bg-tf-soft-purple/30 rounded-xl border border-tf-purple-border/70 flex items-center justify-between text-xs">
                  <div>
                    <span className="font-bold text-tf-text-primary block">Screening Call Mode</span>
                    <span className="text-[11px] text-tf-text-secondary">Keep candidate in Screening stage without moving to formal Interview</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={Boolean(interviewForm.isScreeningCall)}
                    onChange={(e) => setInterviewForm({ ...interviewForm, isScreeningCall: e.target.checked })}
                    className="w-4 h-4 text-tf-purple rounded border-tf-border focus:ring-tf-purple cursor-pointer"
                  />
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="text-[11px] font-bold text-tf-text-secondary block mb-1">Date</label>
                    <input
                      type="date"
                      required
                      value={interviewForm.date}
                      onChange={(e) => setInterviewForm({ ...interviewForm, date: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-tf-border text-xs bg-tf-bg-secondary/40 outline-none focus:border-tf-purple"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-tf-text-secondary block mb-1">Start Time</label>
                    <input
                      type="text"
                      value={interviewForm.startTime}
                      onChange={(e) => setInterviewForm({ ...interviewForm, startTime: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-tf-border text-xs bg-tf-bg-secondary/40 outline-none focus:border-tf-purple"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-tf-text-secondary block mb-1">End Time</label>
                    <input
                      type="text"
                      value={interviewForm.endTime}
                      onChange={(e) => setInterviewForm({ ...interviewForm, endTime: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-tf-border text-xs bg-tf-bg-secondary/40 outline-none focus:border-tf-purple"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-bold text-tf-text-secondary block mb-1">Meeting Link</label>
                  <input
                    type="url"
                    required
                    value={interviewForm.meetingLink}
                    onChange={(e) => setInterviewForm({ ...interviewForm, meetingLink: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-tf-border text-xs bg-tf-bg-secondary/40 outline-none focus:border-tf-purple"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-bold text-tf-text-secondary block mb-1">Instructions for Candidate</label>
                  <textarea
                    rows={2}
                    value={interviewForm.instructions}
                    onChange={(e) => setInterviewForm({ ...interviewForm, instructions: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-tf-border text-xs bg-tf-bg-secondary/40 outline-none focus:border-tf-purple"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsScheduleOpen(false)}
                    className="px-4 py-2 border border-tf-border rounded-xl text-xs font-bold text-tf-text-secondary hover:bg-tf-bg-secondary"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={scheduling}
                    className="px-4 py-2 bg-tf-purple hover:bg-tf-purple-deep disabled:opacity-50 text-white rounded-xl text-xs font-bold"
                  >
                    {scheduling ? 'Scheduling...' : 'Confirm Schedule'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ─── MODAL 2: SUBMIT INTERVIEW SCORECARD ────────────────────────────── */}
      <AnimatePresence>
        {scorecardModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl border border-tf-border shadow-2xl max-w-lg w-full overflow-hidden"
            >
              <div className="p-5 border-b border-tf-border flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-tf-text-primary">Interview Scorecard Evaluation</h3>
                  <p className="text-xs text-tf-text-secondary">Submit structured assessment for {selectedInterviewForScorecard?.round}.</p>
                </div>
                <button
                  onClick={() => setScorecardModalOpen(false)}
                  className="p-1.5 text-tf-text-muted hover:text-tf-text-primary rounded-lg"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleScorecardSubmit} className="p-5 space-y-4">
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <label className="font-semibold block mb-1">Technical Competency (1-5)</label>
                    <input
                      type="number"
                      min={1}
                      max={5}
                      value={scorecardForm.technicalKnowledge}
                      onChange={(e) => setScorecardForm({ ...scorecardForm, technicalKnowledge: Number(e.target.value) })}
                      className="w-full px-3 py-2 border rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="font-semibold block mb-1">Problem Solving (1-5)</label>
                    <input
                      type="number"
                      min={1}
                      max={5}
                      value={scorecardForm.problemSolving}
                      onChange={(e) => setScorecardForm({ ...scorecardForm, problemSolving: Number(e.target.value) })}
                      className="w-full px-3 py-2 border rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="font-semibold block mb-1">Communication (1-5)</label>
                    <input
                      type="number"
                      min={1}
                      max={5}
                      value={scorecardForm.communication}
                      onChange={(e) => setScorecardForm({ ...scorecardForm, communication: Number(e.target.value) })}
                      className="w-full px-3 py-2 border rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="font-semibold block mb-1">Overall Recommendation</label>
                    <select
                      value={scorecardForm.recommendation}
                      onChange={(e) => setScorecardForm({ ...scorecardForm, recommendation: e.target.value })}
                      className="w-full px-3 py-2 border rounded-xl font-bold text-tf-purple"
                    >
                      <option value="Proceed">Strong Hire / Proceed</option>
                      <option value="Hold">Hold / Re-evaluate</option>
                      <option value="Reject">No Hire / Reject</option>
                      <option value="Extend Offer">Extend Offer</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-bold text-tf-text-secondary block mb-1">Overall Score (0-100%)</label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={scorecardForm.overallScore}
                    onChange={(e) => setScorecardForm({ ...scorecardForm, overallScore: Number(e.target.value) })}
                    className="w-full px-3 py-2 border rounded-xl text-xs"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-bold text-tf-text-secondary block mb-1">Evaluation Comments</label>
                  <textarea
                    rows={3}
                    required
                    value={scorecardForm.comments}
                    onChange={(e) => setScorecardForm({ ...scorecardForm, comments: e.target.value })}
                    placeholder="Candidate demonstrated clean code structure and solid understanding of state management..."
                    className="w-full p-2.5 border rounded-xl text-xs"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setScorecardModalOpen(false)}
                    className="px-4 py-2 border border-tf-border rounded-xl text-xs font-bold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submittingScorecard}
                    className="px-4 py-2 bg-tf-purple text-white rounded-xl text-xs font-bold"
                  >
                    {submittingScorecard ? 'Submitting...' : 'Save Scorecard'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ─── MODAL 3: REJECT CANDIDATE WITH GEMINI LEARNING RESOURCES ───────── */}
      <AnimatePresence>
        {isRejectOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl border border-tf-border shadow-2xl max-w-xl w-full overflow-hidden max-h-[90vh] flex flex-col"
            >
              <div className="p-5 border-b border-tf-border flex items-center justify-between bg-rose-50/40">
                <div>
                  <h3 className="text-base font-bold text-rose-900 flex items-center gap-1.5">
                    <XCircle className="w-5 h-5 text-rose-600" />
                    <span>Conclude Review & Share Upskilling Feedback</span>
                  </h3>
                  <p className="text-xs text-rose-700 mt-0.5">
                    Candidate: <strong>{candidate.fullName}</strong> • Role: <strong>{job.title}</strong>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsRejectOpen(false)}
                  className="p-1.5 text-tf-text-muted hover:text-tf-text-primary rounded-lg"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleRejectSubmit} className="p-5 space-y-4 overflow-y-auto flex-1">
                <div>
                  <label className="text-[11px] font-bold text-tf-text-secondary block mb-1">
                    Primary Decision Reason
                  </label>
                  <select
                    value={rejectionForm.reason}
                    onChange={(e) => setRejectionForm({ ...rejectionForm, reason: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-tf-border text-xs bg-tf-bg-secondary/40 outline-none focus:border-rose-400"
                  >
                    <option value="Skills gap in required technical areas">Skills gap in required technical areas</option>
                    <option value="Experience level mismatch">Experience level mismatch</option>
                    <option value="Role requirements filled / Position closed">Role requirements filled / Position closed</option>
                    <option value="Academic criteria verification mismatch">Academic criteria verification mismatch</option>
                    <option value="Culture or work-mode misalignment">Culture or work-mode misalignment</option>
                    <option value="Other hiring priorities">Other hiring priorities</option>
                  </select>
                </div>

                <div>
                  <label className="text-[11px] font-bold text-tf-text-secondary block mb-1">
                    Polite Rejection Message (Sent to Candidate Chat)
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={rejectionForm.message}
                    onChange={(e) => setRejectionForm({ ...rejectionForm, message: e.target.value })}
                    className="w-full p-3 rounded-xl border border-tf-border text-xs bg-tf-bg-secondary/30 outline-none focus:border-rose-400 leading-relaxed"
                  />
                </div>

                {/* Gemini-Powered Upskilling Learning Resources */}
                <div className="p-4 rounded-xl border border-tf-purple-border/70 bg-tf-soft-purple/20 space-y-3">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <span className="text-xs font-bold text-tf-purple uppercase tracking-wider flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-tf-purple" />
                      Gemini-Curated Upskilling Resources
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-white text-tf-purple border border-tf-purple-border">
                      {loadingRejectionResources ? 'Fetching live links...' : `${rejectionResources.length} Found`}
                    </span>
                  </div>

                  <p className="text-[11px] text-tf-text-secondary">
                    Select authoritative documentation (MDN Web Docs, official language guides) to send to the candidate to help them close missing technical competencies:
                  </p>

                  {loadingRejectionResources ? (
                    <div className="p-6 text-center text-xs text-tf-text-muted flex items-center justify-center gap-2">
                      <Loader2 className="w-4 h-4 animate-spin text-tf-purple" />
                      <span>Querying Gemini API & documentation index...</span>
                    </div>
                  ) : rejectionResources.length > 0 ? (
                    <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                      {rejectionResources.map((res, idx) => {
                        const isChecked = rejectionForm.selectedResources.some((r) => r.url === res.url);
                        return (
                          <div
                            key={idx}
                            onClick={() => {
                              if (isChecked) {
                                setRejectionForm({
                                  ...rejectionForm,
                                  selectedResources: rejectionForm.selectedResources.filter((r) => r.url !== res.url),
                                });
                              } else {
                                setRejectionForm({
                                  ...rejectionForm,
                                  selectedResources: [...rejectionForm.selectedResources, res],
                                });
                              }
                            }}
                            className={`p-2.5 rounded-xl border transition-all cursor-pointer flex items-start gap-2.5 ${
                              isChecked
                                ? 'border-tf-purple bg-white shadow-2xs'
                                : 'border-tf-border/70 bg-white/50 opacity-60'
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={() => {}} // handled by parent onClick
                              className="mt-0.5 w-4 h-4 text-tf-purple rounded border-tf-border cursor-pointer shrink-0"
                            />
                            <div className="flex-1 text-xs min-w-0">
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-bold text-tf-text-primary truncate">{res.title || res.skill}</span>
                                <span className="px-1.5 py-0.2 rounded text-[10px] font-semibold bg-slate-100 text-slate-700 shrink-0">
                                  {res.provider || 'Docs'}
                                </span>
                              </div>
                              <a
                                href={res.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={(e) => e.stopPropagation()}
                                className="text-[11px] text-tf-purple hover:underline inline-flex items-center gap-0.5 mt-0.5 truncate max-w-full"
                              >
                                <span>{res.url}</span>
                                <ExternalLink className="w-2.5 h-2.5 shrink-0" />
                              </a>
                              {res.summary && (
                                <p className="text-[10px] text-tf-text-secondary mt-0.5 line-clamp-1">
                                  {res.summary}
                                </p>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="p-3 bg-white rounded-lg border border-tf-border text-xs text-tf-text-muted italic">
                      All candidate skills match requisition requirements. No specific gaps identified.
                    </div>
                  )}
                </div>

                <div className="flex justify-end gap-2 pt-2 border-t border-tf-border">
                  <button
                    type="button"
                    onClick={() => setIsRejectOpen(false)}
                    className="px-4 py-2 border border-tf-border rounded-xl text-xs font-bold text-tf-text-secondary hover:bg-tf-bg-secondary"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={rejecting}
                    className="px-5 py-2 bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold shadow-md transition-colors flex items-center gap-1.5"
                  >
                    {rejecting ? <Loader2 className="w-4 h-4 animate-spin" /> : <XCircle className="w-4 h-4" />}
                    <span>Confirm Rejection & Send Resources</span>
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ─── MODAL 4: OFFBOARD EMPLOYEE CONFIRMATION ────────────────────────────── */}
      <AnimatePresence>
        {isOffboardOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-tf-border space-y-4"
            >
              <div className="flex items-center justify-between pb-3 border-b border-tf-border">
                <div className="flex items-center gap-2 text-rose-700">
                  <UserMinus className="w-5 h-5 text-rose-600" />
                  <h3 className="font-bold text-base text-tf-text-primary">Offboard Employee</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setIsOffboardOpen(false)}
                  className="p-1.5 text-tf-text-muted hover:text-tf-text-primary rounded-lg"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-3.5 bg-rose-50 rounded-xl border border-rose-200 text-xs text-rose-900 space-y-1.5">
                <p className="font-bold flex items-center gap-1.5 text-rose-950">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" /> Immediate Access Revocation
                </p>
                <p className="text-[11px] leading-relaxed text-rose-800">
                  Confirming this action will immediately revoke <strong>{candidate?.fullName}</strong>'s Employee Portal privileges, inactivate their organization membership, and set their application stage to <strong>Offboarded</strong>.
                </p>
              </div>

              <form onSubmit={handleOffboardSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-tf-text-secondary uppercase mb-1">
                    Offboarding Reason / Notes
                  </label>
                  <textarea
                    value={offboardReason}
                    onChange={(e) => setOffboardReason(e.target.value)}
                    placeholder="e.g. Contract concluded, mutual separation, employee resignation..."
                    rows={3}
                    required
                    className="w-full text-xs p-3 rounded-xl border border-tf-border focus:border-rose-500 focus:outline-none"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2 border-t border-tf-border">
                  <button
                    type="button"
                    onClick={() => setIsOffboardOpen(false)}
                    className="px-4 py-2 border border-tf-border rounded-xl text-xs font-bold text-tf-text-secondary hover:bg-tf-bg-secondary"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={offboarding}
                    className="px-5 py-2 bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold shadow-md transition-colors flex items-center gap-1.5"
                  >
                    {offboarding ? <Loader2 className="w-4 h-4 animate-spin" /> : <UserMinus className="w-4 h-4" />}
                    <span>Confirm Offboard</span>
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
