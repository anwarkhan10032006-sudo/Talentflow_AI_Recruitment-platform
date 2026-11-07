import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Target,
  Plus,
  Trash2,
  CheckCircle2,
  Clock,
  Sparkles,
  FolderGit2,
  ExternalLink,
  Github,
  BookOpen,
  ChevronRight,
  TrendingUp,
  Award,
  Layers,
  Send,
  Loader2,
  X,
  AlertCircle,
  HelpCircle,
  Pencil,
} from 'lucide-react';
import employeeService from '../../services/employeeService';
import { useToast } from '../../components/ui/Toast';

export default function MyDevelopmentPage() {
  const { addToast } = useToast();

  const [activeTab, setActiveTab] = useState('goals'); // 'goals' | 'matrix' | 'projects' | 'history'
  const [goals, setGoals] = useState([]);
  const [personalProjects, setPersonalProjects] = useState([]);
  const [skillMatrix, setSkillMatrix] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal States
  const [isGoalModalOpen, setIsGoalModalOpen] = useState(false);
  const [newGoal, setNewGoal] = useState({
    title: '',
    description: '',
    category: 'Technical Skill',
    priority: 'Medium',
    targetDate: '',
    relatedSkills: '',
    milestones: '',
  });

  const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [newProject, setNewProject] = useState({
    name: '',
    description: '',
    techStack: '',
    objectives: '',
    deadline: '',
    repositoryUrl: '',
    liveUrl: '',
  });

  // AI Assistant Drawer State
  const [isAIDrawerOpen, setIsAIDrawerOpen] = useState(false);
  const [aiQuery, setAiQuery] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResponse, setAiResponse] = useState('');

  // Fetch all development data
  const fetchData = async () => {
    try {
      setLoading(true);
      const [goalsRes, projectsRes, matrixRes, historyRes] = await Promise.all([
        employeeService.getGoals(),
        employeeService.getPersonalProjects(),
        employeeService.getSkillMatrix(),
        employeeService.getDevelopmentHistory(),
      ]);

      if (goalsRes.data?.success) setGoals(goalsRes.data.goals || []);
      if (projectsRes.data?.success) setPersonalProjects(projectsRes.data.projects || []);
      if (matrixRes.data?.success) setSkillMatrix(matrixRes.data.matrix || []);
      if (historyRes.data?.success) setHistory(historyRes.data.history || []);
    } catch (err) {
      addToast('Failed to load career development records.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // ── Goals Handlers ──────────────────────────────────────────────────────────
  const handleCreateGoal = async (e) => {
    e.preventDefault();
    try {
      const skillsArray = newGoal.relatedSkills
        ? newGoal.relatedSkills.split(',').map((s) => s.trim()).filter(Boolean)
        : [];
      const milestonesArray = newGoal.milestones
        ? newGoal.milestones.split('\n').map((m) => ({ title: m.trim(), completed: false })).filter((m) => m.title)
        : [];

      const res = await employeeService.createGoal({
        title: newGoal.title,
        description: newGoal.description,
        category: newGoal.category,
        priority: newGoal.priority,
        targetDate: newGoal.targetDate || undefined,
        relatedSkills: skillsArray,
        milestones: milestonesArray,
      });

      if (res.data?.success) {
        addToast('Development goal created successfully!', 'success');
        setIsGoalModalOpen(false);
        setNewGoal({
          title: '',
          description: '',
          category: 'Technical Skill',
          priority: 'Medium',
          targetDate: '',
          relatedSkills: '',
          milestones: '',
        });
        fetchData();
      }
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to create goal.', 'error');
    }
  };

  const handleToggleMilestone = async (goal, milestoneIndex) => {
    try {
      const updatedMilestones = [...goal.milestones];
      updatedMilestones[milestoneIndex].completed = !updatedMilestones[milestoneIndex].completed;

      const completedCount = updatedMilestones.filter((m) => m.completed).length;
      const progress = Math.round((completedCount / updatedMilestones.length) * 100);
      const status = progress === 100 ? 'Completed' : 'In Progress';

      await employeeService.updateGoal(goal._id, {
        milestones: updatedMilestones,
        progress,
        status,
      });

      fetchData();
    } catch (err) {
      addToast('Failed to update milestone progress.', 'error');
    }
  };

  const handleDeleteGoal = async (id) => {
    if (!window.confirm('Delete this development goal?')) return;
    try {
      await employeeService.deleteGoal(id);
      addToast('Goal removed.', 'success');
      fetchData();
    } catch (err) {
      addToast('Failed to delete goal.', 'error');
    }
  };

  // ── Personal Projects Handlers ──────────────────────────────────────────────
  const handleCreateProject = async (e) => {
    e.preventDefault();
    try {
      const stack = newProject.techStack
        ? newProject.techStack.split(',').map((s) => s.trim()).filter(Boolean)
        : [];
      const objectives = newProject.objectives
        ? newProject.objectives.split('\n').map((o) => o.trim()).filter(Boolean)
        : [];

      const res = await employeeService.createPersonalProject({
        name: newProject.name,
        description: newProject.description,
        techStack: stack,
        objectives,
        deadline: newProject.deadline || undefined,
        repositoryUrl: newProject.repositoryUrl,
        liveUrl: newProject.liveUrl,
      });

      if (res.data?.success) {
        addToast('Personal project created!', 'success');
        setIsProjectModalOpen(false);
        setNewProject({
          name: '',
          description: '',
          techStack: '',
          objectives: '',
          deadline: '',
          repositoryUrl: '',
          liveUrl: '',
        });
        fetchData();
      }
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to create personal project.', 'error');
    }
  };

  const handleDeleteProject = async (id) => {
    if (!window.confirm('Delete this personal project?')) return;
    try {
      await employeeService.deletePersonalProject(id);
      addToast('Project removed.', 'success');
      fetchData();
    } catch (err) {
      addToast('Failed to delete project.', 'error');
    }
  };

  const handleUpdateProject = async (e) => {
    e.preventDefault();
    if (!editingProject) return;
    try {
      const stack = typeof editingProject.techStack === 'string'
        ? editingProject.techStack.split(',').map((s) => s.trim()).filter(Boolean)
        : editingProject.techStack;
      const objectives = typeof editingProject.objectives === 'string'
        ? editingProject.objectives.split('\n').map((o) => o.trim()).filter(Boolean)
        : editingProject.objectives;

      const res = await employeeService.updatePersonalProject(editingProject._id, {
        name: editingProject.name,
        description: editingProject.description,
        techStack: stack,
        objectives,
        deadline: editingProject.deadline || undefined,
        repositoryUrl: editingProject.repositoryUrl,
        liveUrl: editingProject.liveUrl,
        status: editingProject.status,
      });

      if (res.data?.success) {
        addToast('Project updated successfully!', 'success');
        setEditingProject(null);
        fetchData();
      }
    } catch (err) {
      addToast('Failed to update project.', 'error');
    }
  };

  // ── AI Career Assistant Handler ─────────────────────────────────────────────
  const handleAskAI = async (customPrompt) => {
    const promptToSend = customPrompt || aiQuery;
    if (!promptToSend.trim()) return;

    try {
      setAiLoading(true);
      setAiResponse('');
      const res = await employeeService.askCareerAssistant({ query: promptToSend });
      if (res.data?.success) {
        setAiResponse(res.data.answer);
      }
    } catch (err) {
      addToast('AI Career Assistant query failed.', 'error');
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* ─── HEADER & TAB SELECTOR ──────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-tf-border pb-4">
        <div>
          <h1 className="text-2xl font-bold text-tf-text-primary flex items-center gap-2.5">
            <Target className="w-7 h-7 text-tf-purple" />
            Personal Career Development
          </h1>
          <p className="text-xs text-tf-text-muted mt-0.5">
            Track development goals, personal side projects, skill gap matrices & consult live Gemini AI career mentor.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsAIDrawerOpen(true)}
            className="px-4 py-2 rounded-xl bg-tf-soft-purple text-tf-purple font-bold text-xs flex items-center gap-2 hover:bg-tf-purple hover:text-white transition-colors shadow-xs"
          >
            <Sparkles className="w-4 h-4" />
            <span>AI Career Assistant</span>
          </button>

          {activeTab === 'goals' && (
            <button
              onClick={() => setIsGoalModalOpen(true)}
              className="px-4 py-2 rounded-xl bg-tf-purple text-white font-bold text-xs flex items-center gap-2 hover:bg-tf-purple/90 transition shadow-sm"
            >
              <Plus className="w-4 h-4" />
              <span>New Goal</span>
            </button>
          )}

          {activeTab === 'projects' && (
            <button
              onClick={() => setIsProjectModalOpen(true)}
              className="px-4 py-2 rounded-xl bg-tf-purple text-white font-bold text-xs flex items-center gap-2 hover:bg-tf-purple/90 transition shadow-sm"
            >
              <Plus className="w-4 h-4" />
              <span>New Project</span>
            </button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-tf-border pb-1 overflow-x-auto text-xs font-semibold">
        {[
          { id: 'goals', label: 'Development Goals', count: goals.length },
          { id: 'matrix', label: 'Skill Matrix & Gap Analysis', count: skillMatrix.length },
          { id: 'projects', label: 'Personal Projects', count: personalProjects.length },
          { id: 'history', label: 'Development History', count: history.length },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 rounded-xl font-bold transition-all whitespace-nowrap flex items-center gap-2 ${
              activeTab === tab.id
                ? 'bg-tf-purple text-white shadow-xs'
                : 'text-tf-text-secondary hover:text-tf-text-primary hover:bg-tf-bg-secondary'
            }`}
          >
            <span>{tab.label}</span>
            <span
              className={`px-1.5 py-0.2 rounded-full text-[10px] ${
                activeTab === tab.id ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-700'
              }`}
            >
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* ─── TAB CONTENT ────────────────────────────────────────────────────── */}
      {loading ? (
        <div className="py-20 flex flex-col items-center justify-center space-y-3">
          <Loader2 className="w-8 h-8 text-tf-purple animate-spin" />
          <p className="text-xs text-tf-text-muted">Loading development data...</p>
        </div>
      ) : (
        <div>
          {/* ── 1. DEVELOPMENT GOALS ────────────────────────────────────────── */}
          {activeTab === 'goals' && (
            <div className="space-y-4">
              {goals.length === 0 ? (
                <div className="text-center py-16 bg-white rounded-2xl border border-tf-border p-8 space-y-3">
                  <Target className="w-12 h-12 text-tf-purple/40 mx-auto" />
                  <h3 className="text-sm font-bold text-tf-text-primary">No Development Goals Yet</h3>
                  <p className="text-xs text-tf-text-muted max-w-md mx-auto">
                    Create personal engineering goals to track technical milestones, system design goals, and career progression.
                  </p>
                  <button
                    onClick={() => setIsGoalModalOpen(true)}
                    className="px-4 py-2 rounded-xl bg-tf-purple text-white text-xs font-bold"
                  >
                    Create First Goal
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {goals.map((goal) => (
                    <div
                      key={goal._id}
                      className="bg-white rounded-2xl border border-tf-border p-5 shadow-xs space-y-4 flex flex-col justify-between"
                    >
                      <div className="space-y-2">
                        <div className="flex items-start justify-between gap-3">
                          <div className="space-y-1">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-tf-purple bg-tf-soft-purple px-2 py-0.5 rounded-md">
                              {goal.category}
                            </span>
                            <h3 className="text-base font-bold text-tf-text-primary pt-1">{goal.title}</h3>
                          </div>
                          <button
                            onClick={() => handleDeleteGoal(goal._id)}
                            className="p-1.5 text-tf-text-muted hover:text-tf-error rounded-lg hover:bg-rose-50 transition"
                            title="Delete goal"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>

                        {goal.description && (
                          <p className="text-xs text-tf-text-secondary leading-relaxed">{goal.description}</p>
                        )}

                        {goal.relatedSkills && goal.relatedSkills.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {goal.relatedSkills.map((s, idx) => (
                              <span key={idx} className="text-[10px] font-semibold bg-slate-100 text-slate-700 px-2 py-0.5 rounded">
                                {s}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Milestones checklist */}
                      {goal.milestones && goal.milestones.length > 0 && (
                        <div className="space-y-2 pt-2 border-t border-tf-border/60">
                          <span className="text-[11px] font-bold text-tf-text-muted block">
                            Milestones ({goal.milestones.filter((m) => m.completed).length}/{goal.milestones.length})
                          </span>
                          <div className="space-y-1.5">
                            {goal.milestones.map((m, mIdx) => (
                              <label
                                key={mIdx}
                                className="flex items-center gap-2.5 text-xs text-tf-text-primary hover:bg-tf-bg-secondary p-1.5 rounded-lg cursor-pointer"
                              >
                                <input
                                  type="checkbox"
                                  checked={m.completed}
                                  onChange={() => handleToggleMilestone(goal, mIdx)}
                                  className="w-4 h-4 text-tf-purple rounded border-tf-border focus:ring-tf-purple"
                                />
                                <span className={m.completed ? 'line-through text-tf-text-muted' : ''}>{m.title}</span>
                              </label>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Progress bar & Target Date */}
                      <div className="pt-2 border-t border-tf-border/60 space-y-1.5">
                        <div className="flex justify-between text-xs font-bold">
                          <span className="text-tf-text-muted">Progress</span>
                          <span className="text-tf-purple font-mono">{goal.progress}%</span>
                        </div>
                        <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                          <div className="h-full bg-tf-purple rounded-full" style={{ width: `${goal.progress}%` }} />
                        </div>
                        <div className="flex justify-between items-center text-[10px] text-tf-text-muted pt-1">
                          <span>Target: {goal.targetDate ? new Date(goal.targetDate).toLocaleDateString() : 'Continuous'}</span>
                          <span className="font-bold text-emerald-600">{goal.status}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ── 2. SKILL DEVELOPMENT MATRIX ─────────────────────────────────── */}
          {activeTab === 'matrix' && (
            <div className="bg-white rounded-2xl border border-tf-border p-6 shadow-xs space-y-4">
              <div className="border-b border-tf-border pb-3">
                <h2 className="text-base font-bold text-tf-text-primary">Engineering Skill Matrix & Gap Analysis</h2>
                <p className="text-xs text-tf-text-muted">
                  Structured assessment of current proficiency versus promotion targets, with actionable gap bridging activities.
                </p>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-tf-bg-secondary/60 text-tf-text-secondary uppercase text-[10px] font-bold">
                    <tr>
                      <th className="p-3 rounded-l-xl">Competency Domain</th>
                      <th className="p-3">Current Level</th>
                      <th className="p-3">Target Level</th>
                      <th className="p-3">Identified Skill Gap</th>
                      <th className="p-3">Evidence Source</th>
                      <th className="p-3 rounded-r-xl">Recommended Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-tf-border/60">
                    {skillMatrix.map((row, idx) => (
                      <tr key={idx} className="hover:bg-tf-bg-secondary/30 transition-colors">
                        <td className="p-3 font-bold text-tf-text-primary">{row.skill}</td>
                        <td className="p-3 text-slate-700">{row.currentLevel}</td>
                        <td className="p-3 text-tf-purple font-semibold">{row.targetLevel}</td>
                        <td className="p-3 text-tf-text-secondary">{row.gap}</td>
                        <td className="p-3 text-tf-text-muted italic">{row.evidence}</td>
                        <td className="p-3 font-medium text-emerald-700">{row.recommendedActivities}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ── 3. PERSONAL PROJECTS ────────────────────────────────────────── */}
          {activeTab === 'projects' && (
            <div className="space-y-4">
              {personalProjects.length === 0 ? (
                <div className="text-center py-16 bg-white rounded-2xl border border-tf-border p-8 space-y-3">
                  <FolderGit2 className="w-12 h-12 text-tf-purple/40 mx-auto" />
                  <h3 className="text-sm font-bold text-tf-text-primary">No Personal Projects Yet</h3>
                  <p className="text-xs text-tf-text-muted max-w-md mx-auto">
                    Document personal engineering projects, experiments, or open-source repositories to generate verified competency evidence.
                  </p>
                  <button
                    onClick={() => setIsProjectModalOpen(true)}
                    className="px-4 py-2 rounded-xl bg-tf-purple text-white text-xs font-bold"
                  >
                    Create Personal Project
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {personalProjects.map((p) => (
                    <div
                      key={p._id}
                      className="bg-white rounded-2xl border border-tf-border p-5 shadow-xs space-y-4 flex flex-col justify-between"
                    >
                      <div className="space-y-2">
                        <div className="flex items-start justify-between gap-3">
                          <h3 className="text-base font-bold text-tf-text-primary">{p.name}</h3>
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => setEditingProject({
                                ...p,
                                techStack: p.techStack?.join(', ') || '',
                                objectives: p.objectives?.join('\n') || '',
                              })}
                              className="p-1.5 text-tf-text-muted hover:text-tf-purple rounded-lg hover:bg-tf-bg-secondary transition"
                              title="Edit project"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleDeleteProject(p._id)}
                              className="p-1.5 text-tf-text-muted hover:text-tf-error rounded-lg hover:bg-rose-50 transition"
                              title="Delete project"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        {p.description && <p className="text-xs text-tf-text-secondary">{p.description}</p>}

                        {/* Tech stack badges */}
                        {p.techStack && p.techStack.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {p.techStack.map((tech, i) => (
                              <span key={i} className="text-[10px] font-bold bg-tf-soft-purple text-tf-purple px-2 py-0.5 rounded">
                                {tech}
                              </span>
                            ))}
                          </div>
                        )}

                        {/* Objectives */}
                        {p.objectives && p.objectives.length > 0 && (
                          <div className="pt-2 text-xs space-y-1">
                            <span className="text-[10px] font-bold text-tf-text-muted uppercase tracking-wider block">Objectives</span>
                            <ul className="list-disc list-inside space-y-0.5 text-tf-text-secondary text-[11px]">
                              {p.objectives.map((obj, i) => (
                                <li key={i}>{obj}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>

                      {/* Links and Progress */}
                      <div className="pt-3 border-t border-tf-border/60 space-y-2">
                        <div className="flex justify-between items-center text-xs">
                          <span className="font-bold text-tf-text-muted">Status: {p.status}</span>
                          <div className="flex items-center gap-2">
                            {p.repositoryUrl && (
                              <a
                                href={p.repositoryUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="p-1 text-tf-text-muted hover:text-tf-text-primary"
                                title="Repository Link"
                              >
                                <Github className="w-4 h-4" />
                              </a>
                            )}
                            {p.liveUrl && (
                              <a
                                href={p.liveUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="p-1 text-tf-text-muted hover:text-tf-purple"
                                title="Live Demo"
                              >
                                <ExternalLink className="w-4 h-4" />
                              </a>
                            )}
                          </div>
                        </div>
                        {p.deadline && (
                          <p className="text-[10px] text-tf-text-muted">Deadline: {new Date(p.deadline).toLocaleDateString()}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ── 4. DEVELOPMENT HISTORY ──────────────────────────────────────── */}
          {activeTab === 'history' && (
            <div className="bg-white rounded-2xl border border-tf-border p-6 shadow-xs space-y-4">
              <h2 className="text-base font-bold text-tf-text-primary">Accomplishment & Development History</h2>
              <div className="space-y-3">
                {history.map((item) => (
                  <div key={item.id} className="p-3.5 rounded-xl border border-tf-border bg-tf-bg-secondary/40 text-xs flex justify-between items-center">
                    <div>
                      <span className="font-bold text-tf-text-primary block">{item.title}</span>
                      <span className="text-[11px] text-tf-text-muted">{item.type} • {item.details}</span>
                    </div>
                    <span className="text-[10px] font-mono text-tf-text-muted bg-white px-2 py-1 rounded border border-tf-border">
                      {new Date(item.date).toLocaleDateString()}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ─── MODAL: NEW DEVELOPMENT GOAL ────────────────────────────────────── */}
      <AnimatePresence>
        {isGoalModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl border border-tf-border p-6 shadow-xl w-full max-w-lg space-y-4"
            >
              <div className="flex justify-between items-center border-b border-tf-border pb-3">
                <h3 className="text-base font-bold text-tf-text-primary">Create Personal Development Goal</h3>
                <button onClick={() => setIsGoalModalOpen(false)} className="p-1 rounded-lg hover:bg-tf-bg-secondary">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleCreateGoal} className="space-y-3 text-xs">
                <div>
                  <label className="font-bold text-tf-text-secondary block mb-1">Goal Title *</label>
                  <input
                    type="text"
                    required
                    value={newGoal.title}
                    onChange={(e) => setNewGoal({ ...newGoal, title: e.target.value })}
                    placeholder="e.g. Master Distributed Systems Architecture"
                    className="w-full px-3 py-2 rounded-xl border border-tf-border focus:border-tf-purple focus:outline-hidden"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="font-bold text-tf-text-secondary block mb-1">Category</label>
                    <select
                      value={newGoal.category}
                      onChange={(e) => setNewGoal({ ...newGoal, category: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-tf-border focus:border-tf-purple focus:outline-hidden"
                    >
                      <option value="Technical Skill">Technical Skill</option>
                      <option value="Architecture">Architecture</option>
                      <option value="Leadership">Leadership</option>
                      <option value="Communication">Communication</option>
                      <option value="Certification">Certification</option>
                    </select>
                  </div>
                  <div>
                    <label className="font-bold text-tf-text-secondary block mb-1">Priority</label>
                    <select
                      value={newGoal.priority}
                      onChange={(e) => setNewGoal({ ...newGoal, priority: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-tf-border focus:border-tf-purple focus:outline-hidden"
                    >
                      <option value="Low">Low</option>
                      <option value="Medium">Medium</option>
                      <option value="High">High</option>
                      <option value="Critical">Critical</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="font-bold text-tf-text-secondary block mb-1">Target Completion Date</label>
                  <input
                    type="date"
                    value={newGoal.targetDate}
                    onChange={(e) => setNewGoal({ ...newGoal, targetDate: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-tf-border focus:border-tf-purple focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="font-bold text-tf-text-secondary block mb-1">Related Skills (comma-separated)</label>
                  <input
                    type="text"
                    value={newGoal.relatedSkills}
                    onChange={(e) => setNewGoal({ ...newGoal, relatedSkills: e.target.value })}
                    placeholder="e.g. Node.js, Redis, Docker, System Design"
                    className="w-full px-3 py-2 rounded-xl border border-tf-border focus:border-tf-purple focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="font-bold text-tf-text-secondary block mb-1">Sub-Milestones (one per line)</label>
                  <textarea
                    rows={3}
                    value={newGoal.milestones}
                    onChange={(e) => setNewGoal({ ...newGoal, milestones: e.target.value })}
                    placeholder="Read Designing Data-Intensive Applications chapter 1-4&#10;Implement Redis distributed lock test harness&#10;Review code with tech lead"
                    className="w-full px-3 py-2 rounded-xl border border-tf-border focus:border-tf-purple focus:outline-hidden"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2 border-t border-tf-border">
                  <button
                    type="button"
                    onClick={() => setIsGoalModalOpen(false)}
                    className="px-4 py-2 rounded-xl border border-tf-border text-tf-text-secondary font-bold"
                  >
                    Cancel
                  </button>
                  <button type="submit" className="px-4 py-2 rounded-xl bg-tf-purple text-white font-bold">
                    Save Goal
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ─── MODAL: EDIT PERSONAL PROJECT ───────────────────────────────────── */}
      <AnimatePresence>
        {editingProject && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl border border-tf-border p-6 shadow-xl w-full max-w-lg space-y-4"
            >
              <div className="flex justify-between items-center border-b border-tf-border pb-3">
                <h3 className="text-base font-bold text-tf-text-primary">Edit Personal Project</h3>
                <button onClick={() => setEditingProject(null)} className="p-1 rounded-lg hover:bg-tf-bg-secondary">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleUpdateProject} className="space-y-3 text-xs">
                <div>
                  <label className="font-bold text-tf-text-secondary block mb-1">Project Name *</label>
                  <input
                    type="text"
                    required
                    value={editingProject.name}
                    onChange={(e) => setEditingProject({ ...editingProject, name: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-tf-border focus:border-tf-purple focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="font-bold text-tf-text-secondary block mb-1">Description</label>
                  <textarea
                    rows={2}
                    value={editingProject.description || ''}
                    onChange={(e) => setEditingProject({ ...editingProject, description: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-tf-border focus:border-tf-purple focus:outline-hidden"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="font-bold text-tf-text-secondary block mb-1">Status</label>
                    <select
                      value={editingProject.status}
                      onChange={(e) => setEditingProject({ ...editingProject, status: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-tf-border focus:border-tf-purple focus:outline-hidden"
                    >
                      <option value="Idea">Idea</option>
                      <option value="Planning">Planning</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Completed">Completed</option>
                    </select>
                  </div>

                  <div>
                    <label className="font-bold text-tf-text-secondary block mb-1">Target Deadline</label>
                    <input
                      type="date"
                      value={editingProject.deadline ? new Date(editingProject.deadline).toISOString().slice(0, 10) : ''}
                      onChange={(e) => setEditingProject({ ...editingProject, deadline: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-tf-border focus:border-tf-purple focus:outline-hidden"
                    />
                  </div>
                </div>

                <div>
                  <label className="font-bold text-tf-text-secondary block mb-1">Tech Stack (comma-separated)</label>
                  <input
                    type="text"
                    value={editingProject.techStack || ''}
                    onChange={(e) => setEditingProject({ ...editingProject, techStack: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-tf-border focus:border-tf-purple focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="font-bold text-tf-text-secondary block mb-1">Repository URL</label>
                  <input
                    type="url"
                    value={editingProject.repositoryUrl || ''}
                    onChange={(e) => setEditingProject({ ...editingProject, repositoryUrl: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-tf-border focus:border-tf-purple focus:outline-hidden"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2 border-t border-tf-border">
                  <button
                    type="button"
                    onClick={() => setEditingProject(null)}
                    className="px-4 py-2 rounded-xl border border-tf-border text-tf-text-secondary font-bold"
                  >
                    Cancel
                  </button>
                  <button type="submit" className="px-4 py-2 rounded-xl bg-tf-purple text-white font-bold">
                    Save Changes
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ─── MODAL: NEW PERSONAL PROJECT ────────────────────────────────────── */}
      <AnimatePresence>
        {isProjectModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl border border-tf-border p-6 shadow-xl w-full max-w-lg space-y-4"
            >
              <div className="flex justify-between items-center border-b border-tf-border pb-3">
                <h3 className="text-base font-bold text-tf-text-primary">Create Personal Project</h3>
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
                    placeholder="e.g. Real-Time Telemetry Stream Pipeline"
                    className="w-full px-3 py-2 rounded-xl border border-tf-border focus:border-tf-purple focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="font-bold text-tf-text-secondary block mb-1">Description</label>
                  <textarea
                    rows={2}
                    value={newProject.description}
                    onChange={(e) => setNewProject({ ...newProject, description: e.target.value })}
                    placeholder="Brief architectural overview of this project"
                    className="w-full px-3 py-2 rounded-xl border border-tf-border focus:border-tf-purple focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="font-bold text-tf-text-secondary block mb-1">Tech Stack (comma-separated)</label>
                  <input
                    type="text"
                    value={newProject.techStack}
                    onChange={(e) => setNewProject({ ...newProject, techStack: e.target.value })}
                    placeholder="e.g. React, TypeScript, WebSocket, Node.js"
                    className="w-full px-3 py-2 rounded-xl border border-tf-border focus:border-tf-purple focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="font-bold text-tf-text-secondary block mb-1">Objectives (one per line)</label>
                  <textarea
                    rows={2}
                    value={newProject.objectives}
                    onChange={(e) => setNewProject({ ...newProject, objectives: e.target.value })}
                    placeholder="Implement idempotent streaming events&#10;Benchmark latency under 5,000 req/sec"
                    className="w-full px-3 py-2 rounded-xl border border-tf-border focus:border-tf-purple focus:outline-hidden"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="font-bold text-tf-text-secondary block mb-1">Repository URL</label>
                    <input
                      type="url"
                      value={newProject.repositoryUrl}
                      onChange={(e) => setNewProject({ ...newProject, repositoryUrl: e.target.value })}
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

      {/* ─── MODAL: EDIT PERSONAL PROJECT ───────────────────────────────────── */}
      <AnimatePresence>
        {editingProject && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl border border-tf-border p-6 shadow-xl w-full max-w-lg space-y-4"
            >
              <div className="flex justify-between items-center border-b border-tf-border pb-3">
                <h3 className="text-base font-bold text-tf-text-primary">Edit Personal Project</h3>
                <button onClick={() => setEditingProject(null)} className="p-1 rounded-lg hover:bg-tf-bg-secondary">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleUpdateProject} className="space-y-3 text-xs">
                <div>
                  <label className="font-bold text-tf-text-secondary block mb-1">Project Name *</label>
                  <input
                    type="text"
                    required
                    value={editingProject.name}
                    onChange={(e) => setEditingProject({ ...editingProject, name: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-tf-border focus:border-tf-purple focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="font-bold text-tf-text-secondary block mb-1">Description</label>
                  <textarea
                    rows={2}
                    value={editingProject.description || ''}
                    onChange={(e) => setEditingProject({ ...editingProject, description: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-tf-border focus:border-tf-purple focus:outline-hidden"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="font-bold text-tf-text-secondary block mb-1">Status</label>
                    <select
                      value={editingProject.status}
                      onChange={(e) => setEditingProject({ ...editingProject, status: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-tf-border focus:border-tf-purple focus:outline-hidden"
                    >
                      <option value="Idea">Idea</option>
                      <option value="Planning">Planning</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Completed">Completed</option>
                    </select>
                  </div>

                  <div>
                    <label className="font-bold text-tf-text-secondary block mb-1">Target Deadline</label>
                    <input
                      type="date"
                      value={editingProject.deadline ? new Date(editingProject.deadline).toISOString().slice(0, 10) : ''}
                      onChange={(e) => setEditingProject({ ...editingProject, deadline: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-tf-border focus:border-tf-purple focus:outline-hidden"
                    />
                  </div>
                </div>

                <div>
                  <label className="font-bold text-tf-text-secondary block mb-1">Tech Stack (comma-separated)</label>
                  <input
                    type="text"
                    value={editingProject.techStack || ''}
                    onChange={(e) => setEditingProject({ ...editingProject, techStack: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-tf-border focus:border-tf-purple focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="font-bold text-tf-text-secondary block mb-1">Repository URL</label>
                  <input
                    type="url"
                    value={editingProject.repositoryUrl || ''}
                    onChange={(e) => setEditingProject({ ...editingProject, repositoryUrl: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-tf-border focus:border-tf-purple focus:outline-hidden"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2 border-t border-tf-border">
                  <button
                    type="button"
                    onClick={() => setEditingProject(null)}
                    className="px-4 py-2 rounded-xl border border-tf-border text-tf-text-secondary font-bold"
                  >
                    Cancel
                  </button>
                  <button type="submit" className="px-4 py-2 rounded-xl bg-tf-purple text-white font-bold">
                    Save Changes
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ─── DRAWER: GEMINI AI CAREER ASSISTANT ──────────────────────────────── */}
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
                    <h3 className="text-sm font-bold text-tf-text-primary">Gemini AI Career Mentor</h3>
                    <p className="text-[11px] text-tf-text-muted">Personalized engineering growth & promotion advice</p>
                  </div>
                </div>
                <button onClick={() => setIsAIDrawerOpen(false)} className="p-1.5 rounded-lg hover:bg-tf-bg-secondary">
                  <X className="w-5 h-5 text-tf-text-muted" />
                </button>
              </div>

              {/* Drawer Body */}
              <div className="flex-1 p-5 overflow-y-auto space-y-4">
                {/* Prompt suggestions */}
                <div className="space-y-1.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-tf-text-muted block">
                    Suggested Career Queries
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      'How to bridge my gap to Senior Engineer level?',
                      'Suggest an architecture project for my stack',
                      'How can I improve my system design skills?',
                    ].map((chip, idx) => (
                      <button
                        key={idx}
                        onClick={() => {
                          setAiQuery(chip);
                          handleAskAI(chip);
                        }}
                        className="text-[11px] font-semibold bg-tf-soft-purple text-tf-purple px-2.5 py-1 rounded-lg hover:bg-tf-purple hover:text-white transition-colors"
                      >
                        {chip}
                      </button>
                    ))}
                  </div>
                </div>

                {/* AI Response Display */}
                {aiLoading && (
                  <div className="p-8 text-center space-y-2">
                    <Loader2 className="w-6 h-6 text-tf-purple animate-spin mx-auto" />
                    <p className="text-xs text-tf-text-muted font-medium">Gemini is analyzing your skills & role trajectory...</p>
                  </div>
                )}

                {aiResponse && !aiLoading && (
                  <div className="p-4 bg-tf-bg-secondary/60 rounded-xl border border-tf-border text-xs leading-relaxed text-tf-text-primary space-y-2 whitespace-pre-wrap">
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
                  onKeyDown={(e) => e.key === 'Enter' && handleAskAI()}
                  placeholder="Ask advice about promotion, skill gaps, or architectures..."
                  className="flex-1 px-3.5 py-2 text-xs rounded-xl border border-tf-border focus:border-tf-purple focus:outline-hidden"
                />
                <button
                  disabled={aiLoading || !aiQuery.trim()}
                  onClick={() => handleAskAI()}
                  className="px-4 py-2 bg-tf-purple text-white rounded-xl text-xs font-bold hover:bg-tf-purple/90 transition disabled:opacity-50 flex items-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Send</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ─── MODAL: EDIT PERSONAL PROJECT ───────────────────────────────────── */}
      <AnimatePresence>
        {editingProject && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl border border-tf-border p-6 shadow-xl w-full max-w-lg space-y-4"
            >
              <div className="flex justify-between items-center border-b border-tf-border pb-3">
                <h3 className="text-base font-bold text-tf-text-primary">Edit Personal Project</h3>
                <button onClick={() => setEditingProject(null)} className="p-1 rounded-lg hover:bg-tf-bg-secondary">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleUpdateProject} className="space-y-3 text-xs">
                <div>
                  <label className="font-bold text-tf-text-secondary block mb-1">Project Name *</label>
                  <input
                    type="text"
                    required
                    value={editingProject.name}
                    onChange={(e) => setEditingProject({ ...editingProject, name: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-tf-border focus:border-tf-purple focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="font-bold text-tf-text-secondary block mb-1">Description</label>
                  <textarea
                    rows={2}
                    value={editingProject.description || ''}
                    onChange={(e) => setEditingProject({ ...editingProject, description: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-tf-border focus:border-tf-purple focus:outline-hidden"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="font-bold text-tf-text-secondary block mb-1">Status</label>
                    <select
                      value={editingProject.status}
                      onChange={(e) => setEditingProject({ ...editingProject, status: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-tf-border focus:border-tf-purple focus:outline-hidden"
                    >
                      <option value="Idea">Idea</option>
                      <option value="Planning">Planning</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Completed">Completed</option>
                    </select>
                  </div>

                  <div>
                    <label className="font-bold text-tf-text-secondary block mb-1">Target Deadline</label>
                    <input
                      type="date"
                      value={editingProject.deadline ? new Date(editingProject.deadline).toISOString().slice(0, 10) : ''}
                      onChange={(e) => setEditingProject({ ...editingProject, deadline: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-tf-border focus:border-tf-purple focus:outline-hidden"
                    />
                  </div>
                </div>

                <div>
                  <label className="font-bold text-tf-text-secondary block mb-1">Tech Stack (comma-separated)</label>
                  <input
                    type="text"
                    value={editingProject.techStack || ''}
                    onChange={(e) => setEditingProject({ ...editingProject, techStack: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-tf-border focus:border-tf-purple focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="font-bold text-tf-text-secondary block mb-1">Repository URL</label>
                  <input
                    type="url"
                    value={editingProject.repositoryUrl || ''}
                    onChange={(e) => setEditingProject({ ...editingProject, repositoryUrl: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-tf-border focus:border-tf-purple focus:outline-hidden"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2 border-t border-tf-border">
                  <button
                    type="button"
                    onClick={() => setEditingProject(null)}
                    className="px-4 py-2 rounded-xl border border-tf-border text-tf-text-secondary font-bold"
                  >
                    Cancel
                  </button>
                  <button type="submit" className="px-4 py-2 rounded-xl bg-tf-purple text-white font-bold">
                    Save Changes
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
