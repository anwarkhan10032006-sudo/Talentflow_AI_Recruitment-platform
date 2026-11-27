import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { io } from 'socket.io-client';
import {
  FolderGit2,
  Users,
  Plus,
  MessageSquare,
  Sparkles,
  CheckCircle2,
  Clock,
  Send,
  AlertCircle,
  ExternalLink,
  ChevronRight,
  Loader2,
  X,
  UserPlus,
  ShieldCheck,
  Building2,
  Check,
  Search,
  Code2,
  Layers,
  ArrowRight,
  Eye,
} from 'lucide-react';
import employeeService from '../../services/employeeService';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../components/ui/Toast';

export default function MyWorkspacePage() {
  const { user } = useAuth();
  const { addToast } = useToast();

  // Core State
  const [teams, setTeams] = useState([]);
  const [selectedTeam, setSelectedTeam] = useState(null);
  const [invitations, setInvitations] = useState([]);
  const [projects, setProjects] = useState([]);
  const [selectedProject, setSelectedProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [taskFilter, setTaskFilter] = useState('All'); // 'All' | 'To Do' | 'In Progress' | 'Under Review' | 'Completed'
  const [loading, setLoading] = useState(true);

  // Modals
  const [isTeamModalOpen, setIsTeamModalOpen] = useState(false);
  const [newTeam, setNewTeam] = useState({ name: '', department: 'Engineering', purpose: '', description: '' });

  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [colleagueSearch, setColleagueSearch] = useState('');
  const [colleagueResults, setColleagueResults] = useState([]);
  const [inviteLoading, setInviteLoading] = useState(false);

  const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);
  const [newProject, setNewProject] = useState({ name: '', description: '', techStack: '', deadline: '', repoUrl: '' });

  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [newTask, setNewTask] = useState({ title: '', description: '', assignedTo: '', priority: 'Medium', deadline: '' });

  // Task Submission & Review Modals
  const [submitTaskModal, setSubmitTaskModal] = useState(null); // task object
  const [submissionWorkUrl, setSubmissionWorkUrl] = useState('');
  const [submissionNotes, setSubmissionNotes] = useState('');

  const [reviewTaskModal, setReviewTaskModal] = useState(null); // task object
  const [reviewNotes, setReviewNotes] = useState('');

  // AI Project Architect Drawer
  const [isAIDrawerOpen, setIsAIDrawerOpen] = useState(false);
  const [aiMode, setAiMode] = useState('Architecture');
  const [aiQuery, setAiQuery] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResponse, setAiResponse] = useState('');

  // Socket & Chat references
  const socketRef = useRef(null);
  const chatBottomRef = useRef(null);

  // ── 1. Fetch Initial Teams & Invitations ─────────────────────────────────────
  const fetchTeamsAndInvites = async () => {
    try {
      setLoading(true);
      const [teamsRes, invitesRes] = await Promise.all([
        employeeService.getMyTeams(),
        employeeService.getMyInvitations(),
      ]);

      if (teamsRes.data?.success) {
        const teamList = teamsRes.data.teams || [];
        setTeams(teamList);
        if (teamList.length > 0 && !selectedTeam) {
          setSelectedTeam(teamList[0]);
        }
      }

      if (invitesRes.data?.success) {
        setInvitations(invitesRes.data.invitations || []);
      }
    } catch (err) {
      addToast('Failed to load workspace teams.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTeamsAndInvites();
  }, []);

  // ── 2. Fetch Projects & Messages when Selected Team Changes ──────────────────
  useEffect(() => {
    if (!selectedTeam) return;

    const fetchTeamDetails = async () => {
      try {
        const [projRes, msgRes] = await Promise.all([
          employeeService.getTeamProjects(selectedTeam._id),
          employeeService.getTeamMessages(selectedTeam._id),
        ]);

        if (projRes.data?.success) {
          const pList = projRes.data.projects || [];
          setProjects(pList);
          if (pList.length > 0) {
            setSelectedProject(pList[0]);
          } else {
            setSelectedProject(null);
            setTasks([]);
          }
        }

        if (msgRes.data?.success) {
          setMessages(msgRes.data.messages || []);
        }
      } catch (err) {
        // error loading team details
      }
    };

    fetchTeamDetails();

    // ── Connect Socket.IO Room for Team Chat
    const socketUrl = import.meta.env.VITE_SOCKET_URL || (import.meta.env.DEV ? 'http://localhost:5000' : window.location.origin);
    const socket = io(socketUrl, { withCredentials: true });
    socketRef.current = socket;

    socket.emit('join_team', selectedTeam._id);

    socket.on('receive_team_message', (incomingMsg) => {
      setMessages((prev) => [...prev, incomingMsg]);
    });

    return () => {
      socket.emit('leave_team', selectedTeam._id);
      socket.disconnect();
    };
  }, [selectedTeam?._id]);

  // Scroll chat to bottom on new message
  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // ── 3. Fetch Tasks when Selected Project Changes ─────────────────────────────
  useEffect(() => {
    if (!selectedProject) {
      setTasks([]);
      return;
    }

    const fetchTasks = async () => {
      try {
        const res = await employeeService.getProjectTasks(selectedProject._id);
        if (res.data?.success) {
          setTasks(res.data.tasks || []);
        }
      } catch (_) {}
    };

    fetchTasks();
  }, [selectedProject?._id]);

  // ── Team Handlers ───────────────────────────────────────────────────────────
  const handleCreateTeam = async (e) => {
    e.preventDefault();
    try {
      const res = await employeeService.createTeam(newTeam);
      if (res.data?.success) {
        addToast(`Team "${res.data.team.name}" created!`, 'success');
        setIsTeamModalOpen(false);
        setNewTeam({ name: '', department: 'Engineering', purpose: '', description: '' });
        fetchTeamsAndInvites();
        setSelectedTeam(res.data.team);
      }
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to create team.', 'error');
    }
  };

  const handleRespondInvitation = async (invitationId, action) => {
    try {
      const res = await employeeService.respondToInvitation(invitationId, { action });
      if (res.data?.success) {
        addToast(res.data.message || `Invitation ${action}ed!`, 'success');
        fetchTeamsAndInvites();
      }
    } catch (err) {
      addToast('Failed to respond to invitation.', 'error');
    }
  };

  // ── Colleague Search & Invite Handlers ──────────────────────────────────────
  const handleSearchColleagues = async (searchVal) => {
    setColleagueSearch(searchVal);
    try {
      setInviteLoading(true);
      const res = await employeeService.searchColleagues({ search: searchVal });
      if (res.data?.success) {
        setColleagueResults(res.data.colleagues || []);
      }
    } catch (_) {
    } finally {
      setInviteLoading(false);
    }
  };

  const handleSendInvite = async (colleagueId) => {
    if (!selectedTeam) return;
    try {
      const res = await employeeService.inviteColleague(selectedTeam._id, { colleagueId });
      if (res.data?.success) {
        addToast(res.data.message || 'Invitation sent!', 'success');
        setIsInviteModalOpen(false);
      }
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to send invitation.', 'error');
    }
  };

  // ── Project Handlers ────────────────────────────────────────────────────────
  const handleCreateProject = async (e) => {
    e.preventDefault();
    if (!selectedTeam) return;
    try {
      const stack = newProject.techStack
        ? newProject.techStack.split(',').map((s) => s.trim()).filter(Boolean)
        : [];

      const res = await employeeService.createTeamProject(selectedTeam._id, {
        name: newProject.name,
        description: newProject.description,
        techStack: stack,
        deadline: newProject.deadline || undefined,
        repoUrl: newProject.repoUrl,
      });

      if (res.data?.success) {
        addToast(`Project "${res.data.project.name}" created!`, 'success');
        setIsProjectModalOpen(false);
        setNewProject({ name: '', description: '', techStack: '', deadline: '', repoUrl: '' });
        // Refresh projects
        const updated = await employeeService.getTeamProjects(selectedTeam._id);
        if (updated.data?.success) {
          setProjects(updated.data.projects || []);
          setSelectedProject(res.data.project);
        }
      }
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to create team project.', 'error');
    }
  };

  // ── Task Handlers ───────────────────────────────────────────────────────────
  const handleCreateTask = async (e) => {
    e.preventDefault();
    if (!selectedProject) return;
    try {
      const res = await employeeService.createProjectTask(selectedProject._id, {
        title: newTask.title,
        description: newTask.description,
        assignedTo: newTask.assignedTo || user._id,
        priority: newTask.priority,
        deadline: newTask.deadline || undefined,
      });

      if (res.data?.success) {
        addToast('Task created and assigned!', 'success');
        setIsTaskModalOpen(false);
        setNewTask({ title: '', description: '', assignedTo: '', priority: 'Medium', deadline: '' });
        // Refresh tasks
        const updated = await employeeService.getProjectTasks(selectedProject._id);
        if (updated.data?.success) setTasks(updated.data.tasks || []);
      }
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to create task.', 'error');
    }
  };

  const handleUpdateStatus = async (taskId, newStatus) => {
    try {
      await employeeService.updateTaskStatus(taskId, { status: newStatus });
      addToast(`Task marked as ${newStatus}`, 'success');
      const updated = await employeeService.getProjectTasks(selectedProject._id);
      if (updated.data?.success) setTasks(updated.data.tasks || []);
    } catch (err) {
      addToast('Failed to update task status.', 'error');
    }
  };

  const handleSubmitWork = async (e) => {
    e.preventDefault();
    if (!submitTaskModal) return;
    try {
      await employeeService.submitTaskWork(submitTaskModal._id, {
        workUrl: submissionWorkUrl,
        notes: submissionNotes,
      });
      addToast('Deliverable submitted for review! Task is Under Review.', 'success');
      setSubmitTaskModal(null);
      setSubmissionWorkUrl('');
      setSubmissionNotes('');
      const updated = await employeeService.getProjectTasks(selectedProject._id);
      if (updated.data?.success) setTasks(updated.data.tasks || []);
    } catch (err) {
      addToast('Failed to submit work.', 'error');
    }
  };

  const handleReviewSubmission = async (isApproved) => {
    if (!reviewTaskModal) return;
    try {
      await employeeService.reviewTaskSubmission(reviewTaskModal._id, {
        isApproved,
        reviewNotes,
      });
      addToast(isApproved ? 'Submission approved & marked Completed! 🎉' : 'Changes requested. Task moved to In Progress.', 'success');
      setReviewTaskModal(null);
      setReviewNotes('');
      const updated = await employeeService.getProjectTasks(selectedProject._id);
      if (updated.data?.success) setTasks(updated.data.tasks || []);
    } catch (err) {
      addToast('Failed to complete review.', 'error');
    }
  };

  // ── Team Chat Handlers ──────────────────────────────────────────────────────
  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedTeam) return;

    try {
      const text = newMessage.trim();
      setNewMessage('');
      const res = await employeeService.postTeamMessage(selectedTeam._id, {
        content: text,
        projectId: selectedProject?._id,
      });
      if (res.data?.success) {
        // Socket broadcast handles adding to others, add directly to own state if not duplicated
        setMessages((prev) => {
          if (prev.some((m) => m._id === res.data.message._id)) return prev;
          return [...prev, res.data.message];
        });
      }
    } catch (err) {
      addToast('Failed to deliver message.', 'error');
    }
  };

  // ── Gemini AI Project Architect ─────────────────────────────────────────────
  const handleAskArchitect = async (customPrompt) => {
    const query = customPrompt || aiQuery;
    if (!query.trim() || !selectedProject) return;

    try {
      setAiLoading(true);
      setAiResponse('');
      const res = await employeeService.askProjectArchitect(selectedProject._id, {
        query,
        mode: aiMode,
      });
      if (res.data?.success) {
        setAiResponse(res.data.answer);
      }
    } catch (err) {
      addToast('AI Project Architect temporarily unavailable.', 'error');
    } finally {
      setAiLoading(false);
    }
  };

  const filteredTasks = tasks.filter((t) => (taskFilter === 'All' ? true : t.status === taskFilter));

  const isTeamLeader = selectedTeam && String(selectedTeam.leader?._id || selectedTeam.leader) === String(user._id);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* ─── PENDING INVITATIONS BANNER ──────────────────────────────────────── */}
      {invitations.length > 0 && (
        <div className="p-4 bg-amber-50 rounded-2xl border border-amber-200 text-xs text-amber-950 space-y-2">
          <div className="flex items-center gap-2 font-bold text-amber-900">
            <Users className="w-4 h-4 text-amber-600" />
            <span>Pending Team Invitations ({invitations.length})</span>
          </div>
          <div className="space-y-2">
            {invitations.map((inv) => (
              <div key={inv._id} className="p-2.5 bg-white/80 rounded-xl border border-amber-200 flex items-center justify-between">
                <div>
                  <span className="font-bold text-tf-text-primary">{inv.team?.name}</span>
                  <span className="text-[11px] text-tf-text-muted block">
                    Invited by {inv.inviter?.fullName} ({inv.team?.department})
                  </span>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleRespondInvitation(inv._id, 'accept')}
                    className="px-3 py-1 bg-emerald-600 text-white rounded-lg font-bold text-xs hover:bg-emerald-700"
                  >
                    Accept
                  </button>
                  <button
                    onClick={() => handleRespondInvitation(inv._id, 'decline')}
                    className="px-3 py-1 bg-slate-200 text-slate-700 rounded-lg font-bold text-xs hover:bg-slate-300"
                  >
                    Decline
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ─── HEADER & TEAM SELECTOR ─────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-tf-border pb-4">
        <div>
          <h1 className="text-2xl font-bold text-tf-text-primary flex items-center gap-2.5">
            <FolderGit2 className="w-7 h-7 text-tf-purple" />
            Collaboration Workspace
          </h1>
          <p className="text-xs text-tf-text-muted mt-0.5">
            Create teams, assign tasks, collaborate on real-time code projects, and consult the Gemini AI Architect.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsTeamModalOpen(true)}
            className="px-4 py-2 rounded-xl bg-tf-purple text-white font-bold text-xs flex items-center gap-2 hover:bg-tf-purple/90 transition shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>Create Team</span>
          </button>
        </div>
      </div>

      {/* Teams Tabs */}
      {teams.length > 0 && (
        <div className="flex items-center gap-3 border-b border-tf-border pb-2 overflow-x-auto">
          {teams.map((t) => {
            const isSelected = selectedTeam?._id === t._id;
            return (
              <button
                key={t._id}
                onClick={() => setSelectedTeam(t)}
                className={`px-4 py-2.5 rounded-xl font-bold text-xs transition-all flex items-center gap-2.5 shrink-0 ${
                  isSelected
                    ? 'bg-tf-purple text-white shadow-xs'
                    : 'bg-white border border-tf-border text-tf-text-secondary hover:bg-tf-bg-secondary'
                }`}
              >
                <Users className="w-4 h-4" />
                <span>{t.name}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                    isSelected ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {t.members?.length || 1} members
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* If No Teams Exist */}
      {teams.length === 0 && !loading && (
        <div className="text-center py-20 bg-white rounded-2xl border border-tf-border p-8 space-y-4">
          <Users className="w-14 h-14 text-tf-purple/40 mx-auto" />
          <h2 className="text-base font-bold text-tf-text-primary">No Teams in Your Organization Workspace</h2>
          <p className="text-xs text-tf-text-muted max-w-md mx-auto">
            Create a collaborative engineering team with colleagues from your organization to start projects and assign sprint tasks.
          </p>
          <button
            onClick={() => setIsTeamModalOpen(true)}
            className="px-5 py-2.5 bg-tf-purple text-white rounded-xl text-xs font-bold hover:bg-tf-purple/90 shadow-sm"
          >
            Create Your First Team
          </button>
        </div>
      )}

      {/* ─── ACTIVE TEAM WORKSPACE ──────────────────────────────────────────── */}
      {selectedTeam && (
        <div className="space-y-6">
          {/* Team Info Card */}
          <div className="bg-white rounded-2xl border border-tf-border p-5 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-tf-purple bg-tf-soft-purple px-2 py-0.5 rounded">
                  {selectedTeam.department}
                </span>
                <span className="text-xs text-tf-text-muted">•</span>
                <span className="text-xs text-tf-text-secondary font-medium">{selectedTeam.purpose}</span>
              </div>
              <h2 className="text-xl font-bold text-tf-text-primary">{selectedTeam.name}</h2>
              {selectedTeam.description && (
                <p className="text-xs text-tf-text-secondary max-w-xl">{selectedTeam.description}</p>
              )}
            </div>

            {/* Team Actions & Members */}
            <div className="flex items-center gap-3">
              {/* Member avatars */}
              <div className="flex -space-x-2">
                {selectedTeam.members?.slice(0, 5).map((m, i) => (
                  <div
                    key={i}
                    title={m.fullName}
                    className="w-8 h-8 rounded-full border-2 border-white bg-tf-soft-purple text-tf-purple font-bold text-xs flex items-center justify-center shrink-0"
                  >
                    {m.fullName?.charAt(0) || 'M'}
                  </div>
                ))}
              </div>

              <button
                onClick={() => {
                  setIsInviteModalOpen(true);
                  handleSearchColleagues('');
                }}
                className="px-3.5 py-2 rounded-xl border border-tf-border bg-tf-bg-secondary text-tf-text-primary font-bold text-xs flex items-center gap-1.5 hover:bg-white hover:border-tf-purple transition"
              >
                <UserPlus className="w-3.5 h-3.5 text-tf-purple" />
                <span>Invite Colleague</span>
              </button>

              <button
                onClick={() => setIsProjectModalOpen(true)}
                className="px-3.5 py-2 rounded-xl bg-tf-purple text-white font-bold text-xs flex items-center gap-1.5 hover:bg-tf-purple/90 transition shadow-xs"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>New Project</span>
              </button>
            </div>
          </div>

          {/* Project Selector Bar */}
          {projects.length > 0 ? (
            <div className="flex items-center justify-between border-b border-tf-border pb-3">
              <div className="flex items-center gap-2 overflow-x-auto">
                <span className="text-xs font-bold text-tf-text-muted uppercase tracking-wider mr-1">Project:</span>
                {projects.map((proj) => (
                  <button
                    key={proj._id}
                    onClick={() => setSelectedProject(proj)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                      selectedProject?._id === proj._id
                        ? 'bg-tf-soft-purple text-tf-purple border border-tf-purple/30'
                        : 'text-tf-text-secondary hover:bg-tf-bg-secondary'
                    }`}
                  >
                    {proj.name}
                  </button>
                ))}
              </div>

              {selectedProject && (
                <button
                  onClick={() => setIsAIDrawerOpen(true)}
                  className="px-3 py-1.5 rounded-xl bg-tf-soft-purple text-tf-purple font-bold text-xs flex items-center gap-1.5 hover:bg-tf-purple hover:text-white transition shadow-xs shrink-0"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>AI Project Architect</span>
                </button>
              )}
            </div>
          ) : (
            <div className="p-8 bg-white rounded-2xl border border-tf-border text-center space-y-2">
              <FolderGit2 className="w-10 h-10 text-tf-purple/40 mx-auto" />
              <h3 className="text-sm font-bold text-tf-text-primary">No Collaborative Projects Yet</h3>
              <p className="text-xs text-tf-text-muted">Create a team project to begin sprint tracking and assigning deliverables.</p>
              <button
                onClick={() => setIsProjectModalOpen(true)}
                className="px-4 py-2 bg-tf-purple text-white rounded-xl text-xs font-bold"
              >
                Start First Team Project
              </button>
            </div>
          )}

          {/* ─── MAIN WORKSPACE GRID: KANBAN TASKS (LEFT) & REAL-TIME CHAT (RIGHT) ─── */}
          {selectedProject && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* TASKS KANBAN / LIST (2 COLS) */}
              <div className="lg:col-span-2 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-tf-border">
                  {/* Task filter tabs */}
                  <div className="flex items-center gap-1.5 overflow-x-auto text-xs font-bold">
                    {['All', 'To Do', 'In Progress', 'Under Review', 'Completed'].map((st) => (
                      <button
                        key={st}
                        onClick={() => setTaskFilter(st)}
                        className={`px-3 py-1 rounded-lg transition-colors ${
                          taskFilter === st
                            ? 'bg-tf-purple text-white'
                            : 'text-tf-text-secondary hover:bg-tf-bg-secondary'
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>

                  <button
                    onClick={() => setIsTaskModalOpen(true)}
                    className="px-3 py-1.5 bg-tf-purple text-white rounded-xl text-xs font-bold flex items-center gap-1.5 hover:bg-tf-purple/90 shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Create Task</span>
                  </button>
                </div>

                {/* Tasks List */}
                <div className="space-y-3">
                  {filteredTasks.length === 0 ? (
                    <div className="p-12 bg-white rounded-2xl border border-tf-border text-center space-y-2 text-xs text-tf-text-muted italic">
                      No tasks in this category. Click "Create Task" to assign work to team members.
                    </div>
                  ) : (
                    filteredTasks.map((task) => {
                      const isAssignee = String(task.assignedTo?._id || task.assignedTo) === String(user._id);

                      return (
                        <div
                          key={task._id}
                          className="bg-white rounded-2xl border border-tf-border p-4 shadow-xs space-y-3"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <span
                                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                    task.priority === 'Urgent' || task.priority === 'High'
                                      ? 'bg-rose-50 text-rose-700 border border-rose-200'
                                      : 'bg-blue-50 text-blue-700 border border-blue-200'
                                  }`}
                                >
                                  {task.priority} Priority
                                </span>
                                <span
                                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                    task.status === 'Completed'
                                      ? 'bg-emerald-50 text-emerald-700'
                                      : task.status === 'Under Review'
                                      ? 'bg-amber-50 text-amber-700'
                                      : 'bg-slate-100 text-slate-700'
                                  }`}
                                >
                                  {task.status}
                                </span>
                              </div>
                              <h4 className="text-sm font-bold text-tf-text-primary pt-0.5">{task.title}</h4>
                            </div>

                            {/* Status Change Dropdown */}
                            <select
                              value={task.status}
                              onChange={(e) => handleUpdateStatus(task._id, e.target.value)}
                              className="text-xs px-2 py-1 rounded-lg border border-tf-border bg-white font-medium text-tf-text-secondary focus:outline-hidden"
                            >
                              <option value="To Do">To Do</option>
                              <option value="In Progress">In Progress</option>
                              <option value="Under Review">Under Review</option>
                              <option value="Completed">Completed</option>
                              <option value="Blocked">Blocked</option>
                            </select>
                          </div>

                          {task.description && (
                            <p className="text-xs text-tf-text-secondary leading-relaxed">{task.description}</p>
                          )}

                          {/* Submission details if Under Review or Completed */}
                          {task.submission?.workUrl && (
                            <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1">
                              <span className="font-bold text-tf-text-primary block text-[11px]">Submitted Deliverable:</span>
                              <a
                                href={task.submission.workUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="text-tf-purple hover:underline flex items-center gap-1 font-mono text-[11px]"
                              >
                                <span>{task.submission.workUrl}</span>
                                <ExternalLink className="w-3 h-3" />
                              </a>
                              {task.submission.notes && (
                                <p className="text-[11px] text-tf-text-muted italic">"{task.submission.notes}"</p>
                              )}
                            </div>
                          )}

                          {/* Footer: Assignee & Action Buttons */}
                          <div className="flex items-center justify-between border-t border-tf-border/60 pt-2.5 text-xs">
                            <div className="flex items-center gap-2 text-tf-text-muted">
                              <span className="font-semibold text-tf-text-secondary">Assigned to:</span>
                              <span className="font-bold text-tf-text-primary">{task.assignedTo?.fullName || 'Unassigned'}</span>
                            </div>

                            <div className="flex items-center gap-2">
                              {/* Submit button for assignee */}
                              {isAssignee && task.status !== 'Completed' && (
                                <button
                                  onClick={() => setSubmitTaskModal(task)}
                                  className="px-3 py-1 bg-tf-soft-purple text-tf-purple font-bold text-xs rounded-lg hover:bg-tf-purple hover:text-white transition"
                                >
                                  Submit Work
                                </button>
                              )}

                              {/* Review button for team leader */}
                              {isTeamLeader && task.status === 'Under Review' && (
                                <button
                                  onClick={() => setReviewTaskModal(task)}
                                  className="px-3 py-1 bg-amber-600 text-white font-bold text-xs rounded-lg hover:bg-amber-700 transition"
                                >
                                  Review Submission
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              {/* REAL-TIME TEAM DISCUSSION CHAT (1 COL) */}
              <div className="bg-white rounded-2xl border border-tf-border p-4 shadow-xs flex flex-col h-[650px] justify-between">
                <div className="border-b border-tf-border pb-3 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <MessageSquare className="w-4 h-4 text-tf-purple" />
                    <h3 className="text-sm font-bold text-tf-text-primary">Team Discussion</h3>
                  </div>
                  <span className="flex items-center gap-1 text-[10px] text-emerald-600 font-bold">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" /> Live Room
                  </span>
                </div>

                {/* Messages Feed */}
                <div className="flex-1 overflow-y-auto py-3 space-y-3 pr-1 text-xs">
                  {messages.length === 0 ? (
                    <div className="text-center py-12 text-tf-text-muted italic">
                      No team messages yet. Say hello to your teammates!
                    </div>
                  ) : (
                    messages.map((m) => {
                      const isMe = String(m.sender?._id || m.sender) === String(user._id);

                      return (
                        <div
                          key={m._id}
                          className={`flex flex-col ${isMe ? 'items-end' : 'items-start'} space-y-1`}
                        >
                          <div className="flex items-center gap-1.5 text-[10px] text-tf-text-muted">
                            <span className="font-bold">{m.senderName || m.sender?.fullName || 'Colleague'}</span>
                            <span>•</span>
                            <span>{new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                          </div>
                          <div
                            className={`p-3 rounded-2xl max-w-[85%] leading-relaxed ${
                              isMe
                                ? 'bg-tf-purple text-white rounded-br-xs'
                                : 'bg-tf-bg-secondary text-tf-text-primary rounded-bl-xs'
                            }`}
                          >
                            {m.content}
                          </div>
                        </div>
                      );
                    })
                  )}
                  <div ref={chatBottomRef} />
                </div>

                {/* Message Input */}
                <form onSubmit={handleSendMessage} className="pt-3 border-t border-tf-border flex gap-2">
                  <input
                    type="text"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    placeholder="Type message to team..."
                    className="flex-1 px-3 py-2 text-xs rounded-xl border border-tf-border focus:border-tf-purple focus:outline-hidden"
                  />
                  <button
                    type="submit"
                    disabled={!newMessage.trim()}
                    className="p-2 bg-tf-purple text-white rounded-xl hover:bg-tf-purple/90 transition disabled:opacity-50"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </form>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ─── MODAL: CREATE TEAM ─────────────────────────────────────────────── */}
      <AnimatePresence>
        {isTeamModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl border border-tf-border p-6 shadow-xl w-full max-w-md space-y-4"
            >
              <div className="flex justify-between items-center border-b border-tf-border pb-3">
                <h3 className="text-base font-bold text-tf-text-primary">Create New Team</h3>
                <button onClick={() => setIsTeamModalOpen(false)} className="p-1 rounded-lg hover:bg-tf-bg-secondary">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleCreateTeam} className="space-y-3 text-xs">
                <div>
                  <label className="font-bold text-tf-text-secondary block mb-1">Team Name *</label>
                  <input
                    type="text"
                    required
                    value={newTeam.name}
                    onChange={(e) => setNewTeam({ ...newTeam, name: e.target.value })}
                    placeholder="e.g. Core Architecture Guild"
                    className="w-full px-3 py-2 rounded-xl border border-tf-border focus:border-tf-purple focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="font-bold text-tf-text-secondary block mb-1">Department</label>
                  <input
                    type="text"
                    value={newTeam.department}
                    onChange={(e) => setNewTeam({ ...newTeam, department: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-tf-border focus:border-tf-purple focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="font-bold text-tf-text-secondary block mb-1">Team Purpose</label>
                  <input
                    type="text"
                    value={newTeam.purpose}
                    onChange={(e) => setNewTeam({ ...newTeam, purpose: e.target.value })}
                    placeholder="e.g. Microservices refactoring & system performance"
                    className="w-full px-3 py-2 rounded-xl border border-tf-border focus:border-tf-purple focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="font-bold text-tf-text-secondary block mb-1">Description</label>
                  <textarea
                    rows={2}
                    value={newTeam.description}
                    onChange={(e) => setNewTeam({ ...newTeam, description: e.target.value })}
                    placeholder="Brief description of the team mission..."
                    className="w-full px-3 py-2 rounded-xl border border-tf-border focus:border-tf-purple focus:outline-hidden"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2 border-t border-tf-border">
                  <button
                    type="button"
                    onClick={() => setIsTeamModalOpen(false)}
                    className="px-4 py-2 rounded-xl border border-tf-border text-tf-text-secondary font-bold"
                  >
                    Cancel
                  </button>
                  <button type="submit" className="px-4 py-2 rounded-xl bg-tf-purple text-white font-bold">
                    Create Team
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ─── MODAL: INVITE ORGANIZATION COLLEAGUE ───────────────────────────── */}
      <AnimatePresence>
        {isInviteModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl border border-tf-border p-6 shadow-xl w-full max-w-lg space-y-4"
            >
              <div className="flex justify-between items-center border-b border-tf-border pb-3">
                <div className="space-y-0.5">
                  <h3 className="text-base font-bold text-tf-text-primary">Invite Colleague to {selectedTeam?.name}</h3>
                  <p className="text-[11px] text-tf-text-muted">Strictly restricted to active employees within your organization.</p>
                </div>
                <button onClick={() => setIsInviteModalOpen(false)} className="p-1 rounded-lg hover:bg-tf-bg-secondary">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-3 text-xs">
                <div className="relative">
                  <Search className="w-4 h-4 text-tf-text-muted absolute left-3 top-2.5" />
                  <input
                    type="text"
                    value={colleagueSearch}
                    onChange={(e) => handleSearchColleagues(e.target.value)}
                    placeholder="Search colleagues by name, designation, or email..."
                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-tf-border focus:border-tf-purple focus:outline-hidden"
                  />
                </div>

                <div className="max-h-60 overflow-y-auto space-y-2">
                  {colleagueResults.length === 0 ? (
                    <div className="p-6 text-center text-tf-text-muted italic">
                      {inviteLoading ? 'Searching organization directory...' : 'No other colleagues found in this organization yet.'}
                    </div>
                  ) : (
                    colleagueResults.map((c) => {
                      const alreadyInTeam = selectedTeam?.members?.some((m) => String(m._id || m) === String(c._id));

                      return (
                        <div
                          key={c._id}
                          className="p-3 rounded-xl border border-tf-border flex items-center justify-between hover:bg-tf-bg-secondary/40 transition"
                        >
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-full bg-tf-soft-purple text-tf-purple font-bold text-xs flex items-center justify-center">
                              {c.fullName?.charAt(0) || 'C'}
                            </div>
                            <div>
                              <p className="font-bold text-tf-text-primary">{c.fullName}</p>
                              <span className="text-[11px] text-tf-text-muted">{c.designation} • {c.department}</span>
                            </div>
                          </div>

                          {alreadyInTeam ? (
                            <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                              Joined
                            </span>
                          ) : (
                            <button
                              onClick={() => handleSendInvite(c._id)}
                              className="px-3 py-1.5 bg-tf-purple text-white font-bold text-xs rounded-lg hover:bg-tf-purple/90"
                            >
                              Send Invite
                            </button>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ─── MODAL: CREATE TEAM PROJECT ─────────────────────────────────────── */}
      <AnimatePresence>
        {isProjectModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl border border-tf-border p-6 shadow-xl w-full max-w-md space-y-4"
            >
              <div className="flex justify-between items-center border-b border-tf-border pb-3">
                <h3 className="text-base font-bold text-tf-text-primary">Create Team Project</h3>
                <button onClick={() => setIsProjectModalOpen(false)} className="p-1 rounded-lg hover:bg-tf-bg-secondary">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleCreateProject} className="space-y-3 text-xs">
                <div>
                  <label className="font-bold text-tf-text-secondary block mb-1">Project Name *</label>
                  <input
                    type="text"
                    required
                    value={newProject.name}
                    onChange={(e) => setNewProject({ ...newProject, name: e.target.value })}
                    placeholder="e.g. Distributed Notification Service"
                    className="w-full px-3 py-2 rounded-xl border border-tf-border focus:border-tf-purple focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="font-bold text-tf-text-secondary block mb-1">Description</label>
                  <textarea
                    rows={2}
                    value={newProject.description}
                    onChange={(e) => setNewProject({ ...newProject, description: e.target.value })}
                    placeholder="Project architecture and objectives..."
                    className="w-full px-3 py-2 rounded-xl border border-tf-border focus:border-tf-purple focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="font-bold text-tf-text-secondary block mb-1">Tech Stack (comma-separated)</label>
                  <input
                    type="text"
                    value={newProject.techStack}
                    onChange={(e) => setNewProject({ ...newProject, techStack: e.target.value })}
                    placeholder="e.g. Node.js, Redis, Kafka, React"
                    className="w-full px-3 py-2 rounded-xl border border-tf-border focus:border-tf-purple focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="font-bold text-tf-text-secondary block mb-1">Repository URL</label>
                  <input
                    type="url"
                    value={newProject.repoUrl}
                    onChange={(e) => setNewProject({ ...newProject, repoUrl: e.target.value })}
                    placeholder="https://github.com/..."
                    className="w-full px-3 py-2 rounded-xl border border-tf-border focus:border-tf-purple focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="font-bold text-tf-text-secondary block mb-1">Target Deadline</label>
                  <input
                    type="date"
                    value={newProject.deadline}
                    onChange={(e) => setNewProject({ ...newProject, deadline: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-tf-border focus:border-tf-purple focus:outline-hidden"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2 border-t border-tf-border">
                  <button
                    type="button"
                    onClick={() => setIsProjectModalOpen(false)}
                    className="px-4 py-2 rounded-xl border border-tf-border text-tf-text-secondary font-bold"
                  >
                    Cancel
                  </button>
                  <button type="submit" className="px-4 py-2 rounded-xl bg-tf-purple text-white font-bold">
                    Create Project
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ─── MODAL: CREATE PROJECT TASK ─────────────────────────────────────── */}
      <AnimatePresence>
        {isTaskModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl border border-tf-border p-6 shadow-xl w-full max-w-md space-y-4"
            >
              <div className="flex justify-between items-center border-b border-tf-border pb-3">
                <h3 className="text-base font-bold text-tf-text-primary">Create Task for {selectedProject?.name}</h3>
                <button onClick={() => setIsTaskModalOpen(false)} className="p-1 rounded-lg hover:bg-tf-bg-secondary">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleCreateTask} className="space-y-3 text-xs">
                <div>
                  <label className="font-bold text-tf-text-secondary block mb-1">Task Title *</label>
                  <input
                    type="text"
                    required
                    value={newTask.title}
                    onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                    placeholder="e.g. Implement WebSocket heartbeat and reconnection handler"
                    className="w-full px-3 py-2 rounded-xl border border-tf-border focus:border-tf-purple focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="font-bold text-tf-text-secondary block mb-1">Description</label>
                  <textarea
                    rows={2}
                    value={newTask.description}
                    onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
                    placeholder="Acceptance criteria and technical details..."
                    className="w-full px-3 py-2 rounded-xl border border-tf-border focus:border-tf-purple focus:outline-hidden"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="font-bold text-tf-text-secondary block mb-1">Assignee</label>
                    <select
                      value={newTask.assignedTo}
                      onChange={(e) => setNewTask({ ...newTask, assignedTo: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-tf-border focus:border-tf-purple focus:outline-hidden"
                    >
                      <option value="">Select team member...</option>
                      {selectedTeam?.members?.map((m) => (
                        <option key={m._id || m} value={m._id || m}>
                          {m.fullName || 'Member'}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="font-bold text-tf-text-secondary block mb-1">Priority</label>
                    <select
                      value={newTask.priority}
                      onChange={(e) => setNewTask({ ...newTask, priority: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-tf-border focus:border-tf-purple focus:outline-hidden"
                    >
                      <option value="Low">Low</option>
                      <option value="Medium">Medium</option>
                      <option value="High">High</option>
                      <option value="Urgent">Urgent</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="font-bold text-tf-text-secondary block mb-1">Deadline</label>
                  <input
                    type="date"
                    value={newTask.deadline}
                    onChange={(e) => setNewTask({ ...newTask, deadline: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-tf-border focus:border-tf-purple focus:outline-hidden"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2 border-t border-tf-border">
                  <button
                    type="button"
                    onClick={() => setIsTaskModalOpen(false)}
                    className="px-4 py-2 rounded-xl border border-tf-border text-tf-text-secondary font-bold"
                  >
                    Cancel
                  </button>
                  <button type="submit" className="px-4 py-2 rounded-xl bg-tf-purple text-white font-bold">
                    Create Task
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ─── MODAL: SUBMIT WORK ─────────────────────────────────────────────── */}
      <AnimatePresence>
        {submitTaskModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl border border-tf-border p-6 shadow-xl w-full max-w-md space-y-4"
            >
              <div className="flex justify-between items-center border-b border-tf-border pb-3">
                <h3 className="text-base font-bold text-tf-text-primary">Submit Task Deliverable</h3>
                <button onClick={() => setSubmitTaskModal(null)} className="p-1 rounded-lg hover:bg-tf-bg-secondary">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleSubmitWork} className="space-y-3 text-xs">
                <div>
                  <span className="font-bold text-tf-text-muted block uppercase text-[10px]">Task</span>
                  <p className="font-bold text-tf-text-primary text-sm mt-0.5">{submitTaskModal.title}</p>
                </div>

                <div>
                  <label className="font-bold text-tf-text-secondary block mb-1">Work / Pull Request URL *</label>
                  <input
                    type="url"
                    required
                    value={submissionWorkUrl}
                    onChange={(e) => setSubmissionWorkUrl(e.target.value)}
                    placeholder="https://github.com/.../pull/12"
                    className="w-full px-3 py-2 rounded-xl border border-tf-border focus:border-tf-purple focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="font-bold text-tf-text-secondary block mb-1">Notes for Reviewer</label>
                  <textarea
                    rows={3}
                    value={submissionNotes}
                    onChange={(e) => setSubmissionNotes(e.target.value)}
                    placeholder="Summarize changes, test coverage, and deployment instructions..."
                    className="w-full px-3 py-2 rounded-xl border border-tf-border focus:border-tf-purple focus:outline-hidden"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2 border-t border-tf-border">
                  <button
                    type="button"
                    onClick={() => setSubmitTaskModal(null)}
                    className="px-4 py-2 rounded-xl border border-tf-border text-tf-text-secondary font-bold"
                  >
                    Cancel
                  </button>
                  <button type="submit" className="px-4 py-2 rounded-xl bg-tf-purple text-white font-bold">
                    Submit for Review
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ─── MODAL: REVIEW TASK SUBMISSION ──────────────────────────────────── */}
      <AnimatePresence>
        {reviewTaskModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl border border-tf-border p-6 shadow-xl w-full max-w-md space-y-4"
            >
              <div className="flex justify-between items-center border-b border-tf-border pb-3">
                <h3 className="text-base font-bold text-tf-text-primary">Review Task Submission</h3>
                <button onClick={() => setReviewTaskModal(null)} className="p-1 rounded-lg hover:bg-tf-bg-secondary">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-3 text-xs">
                <div>
                  <span className="font-bold text-tf-text-muted block uppercase text-[10px]">Task</span>
                  <p className="font-bold text-tf-text-primary text-sm mt-0.5">{reviewTaskModal.title}</p>
                </div>

                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
                  <span className="font-bold text-tf-text-secondary block">Submitted Deliverable:</span>
                  <a
                    href={reviewTaskModal.submission?.workUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-tf-purple hover:underline flex items-center gap-1 font-mono"
                  >
                    <span>{reviewTaskModal.submission?.workUrl}</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                  {reviewTaskModal.submission?.notes && (
                    <p className="text-tf-text-muted italic pt-1">"{reviewTaskModal.submission.notes}"</p>
                  )}
                </div>

                <div>
                  <label className="font-bold text-tf-text-secondary block mb-1">Review Feedback Notes</label>
                  <textarea
                    rows={2}
                    value={reviewNotes}
                    onChange={(e) => setReviewNotes(e.target.value)}
                    placeholder="Feedback for engineer..."
                    className="w-full px-3 py-2 rounded-xl border border-tf-border focus:border-tf-purple focus:outline-hidden"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2 border-t border-tf-border">
                  <button
                    type="button"
                    onClick={() => handleReviewSubmission(false)}
                    className="px-4 py-2 rounded-xl border border-rose-200 bg-rose-50 text-rose-700 font-bold"
                  >
                    Request Revisions
                  </button>
                  <button
                    type="button"
                    onClick={() => handleReviewSubmission(true)}
                    className="px-4 py-2 rounded-xl bg-emerald-600 text-white font-bold hover:bg-emerald-700"
                  >
                    Approve & Mark Completed
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ─── DRAWER: GEMINI AI PROJECT ARCHITECT ────────────────────────────── */}
      <AnimatePresence>
        {isAIDrawerOpen && (
          <div className="fixed inset-0 z-50 flex justify-end bg-black/30 backdrop-blur-xs">
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="w-full max-w-xl bg-white h-full shadow-2xl flex flex-col justify-between border-l border-tf-border"
            >
              {/* Drawer Header */}
              <div className="p-5 border-b border-tf-border flex justify-between items-center bg-tf-bg-secondary/40">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-tf-purple text-white flex items-center justify-center">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-tf-text-primary">Gemini AI Project Architect</h3>
                    <p className="text-[11px] text-tf-text-muted">Consulting on: {selectedProject?.name}</p>
                  </div>
                </div>
                <button onClick={() => setIsAIDrawerOpen(false)} className="p-1.5 rounded-lg hover:bg-tf-bg-secondary">
                  <X className="w-5 h-5 text-tf-text-muted" />
                </button>
              </div>

              {/* Drawer Body */}
              <div className="flex-1 p-5 overflow-y-auto space-y-4">
                {/* Consultation Mode Selector */}
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-tf-text-muted block mb-1.5">
                    Architecture Mode
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {['Architecture', 'Database Schema', 'API Design', 'Task Breakdown', 'Blocker Detection'].map((mode) => (
                      <button
                        key={mode}
                        onClick={() => setAiMode(mode)}
                        className={`text-xs px-2.5 py-1 rounded-lg font-bold transition ${
                          aiMode === mode
                            ? 'bg-tf-purple text-white shadow-xs'
                            : 'bg-tf-bg-secondary text-tf-text-secondary hover:bg-tf-soft-purple hover:text-tf-purple'
                        }`}
                      >
                        {mode}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Suggested Prompts */}
                <div className="space-y-1.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-tf-text-muted block">
                    Suggested Queries
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      'Propose optimal DB schemas and indexing',
                      'Design REST & WebSocket event contracts',
                      'Break down project into 5 granular sprint tasks',
                    ].map((chip, idx) => (
                      <button
                        key={idx}
                        onClick={() => {
                          setAiQuery(chip);
                          handleAskArchitect(chip);
                        }}
                        className="text-[11px] font-semibold bg-tf-soft-purple text-tf-purple px-2.5 py-1 rounded-lg hover:bg-tf-purple hover:text-white transition-colors"
                      >
                        {chip}
                      </button>
                    ))}
                  </div>
                </div>

                {/* AI Response */}
                {aiLoading && (
                  <div className="p-8 text-center space-y-2">
                    <Loader2 className="w-6 h-6 text-tf-purple animate-spin mx-auto" />
                    <p className="text-xs text-tf-text-muted font-medium">Analyzing system architecture & task contracts...</p>
                  </div>
                )}

                {aiResponse && !aiLoading && (
                  <div className="p-4 bg-tf-bg-secondary/60 rounded-xl border border-tf-border text-xs leading-relaxed text-tf-text-primary space-y-2 whitespace-pre-wrap font-sans">
                    {aiResponse}
                  </div>
                )}
              </div>

              {/* Drawer Footer Input */}
              <div className="p-4 border-t border-tf-border bg-white flex gap-2">
                <input
                  type="text"
                  value={aiQuery}
                  onChange={(e) => setAiQuery(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleAskArchitect()}
                  placeholder={`Ask ${aiMode.toLowerCase()} question...`}
                  className="flex-1 px-3.5 py-2 text-xs rounded-xl border border-tf-border focus:border-tf-purple focus:outline-hidden"
                />
                <button
                  disabled={aiLoading || !aiQuery.trim()}
                  onClick={() => handleAskArchitect()}
                  className="px-4 py-2 bg-tf-purple text-white rounded-xl text-xs font-bold hover:bg-tf-purple/90 transition disabled:opacity-50 flex items-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Consult</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
