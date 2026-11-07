import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  GraduationCap,
  BookOpen,
  ExternalLink,
  CheckCircle2,
  Clock,
  Sparkles,
  Search,
  Filter,
  Loader2,
  ChevronRight,
  Send,
  X,
  Play,
  Award,
} from 'lucide-react';
import employeeService from '../../services/employeeService';
import { useToast } from '../../components/ui/Toast';

export default function LearningHubPage() {
  const { addToast } = useToast();

  const [resources, setResources] = useState([]);
  const [myProgress, setMyProgress] = useState(null);
  const [loading, setLoading] = useState(true);

  // Filters
  const [providerFilter, setProviderFilter] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState('');
  const [searchTopic, setSearchTopic] = useState('');

  // Course Progress Edit Modal
  const [selectedProgress, setSelectedProgress] = useState(null);
  const [updatePercent, setUpdatePercent] = useState(0);
  const [updateHours, setUpdateHours] = useState(0);

  // Skill Assessment Quiz Modal
  const [assessmentModal, setAssessmentModal] = useState(null);
  const [quizAnswers, setQuizAnswers] = useState([1, 0, 2]);
  const [submittingQuiz, setSubmittingQuiz] = useState(false);

  // AI Learning Tutor Drawer
  const [isTutorOpen, setIsTutorOpen] = useState(false);
  const [tutorQuery, setTutorQuery] = useState('');
  const [tutorLoading, setTutorLoading] = useState(false);
  const [tutorResponse, setTutorResponse] = useState('');

  const fetchLearningData = async () => {
    try {
      setLoading(true);
      const [resList, resProgress] = await Promise.all([
        employeeService.getLearningResources({
          provider: providerFilter || undefined,
          difficulty: difficultyFilter || undefined,
          topic: searchTopic || undefined,
        }),
        employeeService.getMyLearningProgress(),
      ]);

      if (resList.data?.success) setResources(resList.data.resources || []);
      if (resProgress.data?.success) setMyProgress(resProgress.data);
    } catch (err) {
      addToast('Failed to load learning resources.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLearningData();
  }, [providerFilter, difficultyFilter]);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchLearningData();
  };

  const handleEnroll = async (resourceId) => {
    try {
      const res = await employeeService.enrollInCourse({ resourceId });
      if (res.data?.success) {
        addToast(res.data.message || 'Enrolled in course!', 'success');
        fetchLearningData();
      }
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to enroll.', 'error');
    }
  };

  const handleSaveProgress = async (e) => {
    e.preventDefault();
    if (!selectedProgress) return;
    try {
      const res = await employeeService.updateLearningProgress(selectedProgress._id, {
        progress: updatePercent,
        hoursLogged: updateHours,
      });
      if (res.data?.success) {
        addToast('Learning progress updated!', 'success');
        setSelectedProgress(null);
        fetchLearningData();
      }
    } catch (err) {
      addToast('Failed to update progress.', 'error');
    }
  };

  const handleQuizSubmit = async (e) => {
    e.preventDefault();
    if (!assessmentModal) return;
    setSubmittingQuiz(true);
    try {
      const res = await employeeService.takeSkillAssessment(assessmentModal.record._id, {
        answers: quizAnswers,
      });
      if (res.data?.success) {
        addToast(res.data.message, res.data.passed ? 'success' : 'info');
        setAssessmentModal(null);
        fetchLearningData();
      }
    } catch (err) {
      addToast('Assessment evaluation failed.', 'error');
    } finally {
      setSubmittingQuiz(false);
    }
  };

  const handleAskTutor = async (customPrompt) => {
    const query = customPrompt || tutorQuery;
    if (!query.trim()) return;

    try {
      setTutorLoading(true);
      setTutorResponse('');
      const res = await employeeService.askLearningTutor({ query, topic: searchTopic || 'Software Engineering' });
      if (res.data?.success) {
        setTutorResponse(res.data.answer);
      }
    } catch (err) {
      addToast('AI Tutor service temporarily unavailable.', 'error');
    } finally {
      setTutorLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* ─── HEADER ─────────────────────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-tf-border pb-4">
        <div>
          <h1 className="text-2xl font-bold text-tf-text-primary flex items-center gap-2.5">
            <GraduationCap className="w-7 h-7 text-tf-purple" />
            Learning Hub
          </h1>
          <p className="text-xs text-tf-text-muted mt-0.5">
            Curated, accredited courses and official documentation from freeCodeCamp, MDN, Microsoft Learn, and Google Cloud.
          </p>
        </div>

        <button
          onClick={() => setIsTutorOpen(true)}
          className="px-4 py-2 rounded-xl bg-tf-soft-purple text-tf-purple font-bold text-xs flex items-center gap-2 hover:bg-tf-purple hover:text-white transition-colors shadow-xs"
        >
          <Sparkles className="w-4 h-4" />
          <span>AI Learning Tutor</span>
        </button>
      </div>

      {/* ─── METRICS BAR ────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-4 bg-white rounded-2xl border border-tf-border text-center">
          <span className="text-2xl font-bold text-tf-text-primary block">{myProgress?.enrolledCount || 0}</span>
          <span className="text-[11px] font-medium text-tf-text-muted">Enrolled Courses</span>
        </div>
        <div className="p-4 bg-white rounded-2xl border border-tf-border text-center">
          <span className="text-2xl font-bold text-tf-purple block">{myProgress?.inProgressCount || 0}</span>
          <span className="text-[11px] font-medium text-tf-text-muted">In Progress</span>
        </div>
        <div className="p-4 bg-white rounded-2xl border border-tf-border text-center">
          <span className="text-2xl font-bold text-emerald-600 block">{myProgress?.completedCount || 0}</span>
          <span className="text-[11px] font-medium text-tf-text-muted">Completed</span>
        </div>
        <div className="p-4 bg-white rounded-2xl border border-tf-border text-center">
          <span className="text-2xl font-bold text-amber-600 block">{myProgress?.totalHours || 0} hrs</span>
          <span className="text-[11px] font-medium text-tf-text-muted">Total Hours Logged</span>
        </div>
      </div>

      {/* ─── FILTERS ────────────────────────────────────────────────────────── */}
      <div className="bg-white rounded-2xl border border-tf-border p-4 shadow-xs flex flex-col md:flex-row gap-3 items-center justify-between">
        <form onSubmit={handleSearch} className="flex-1 flex gap-2 w-full md:w-auto">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-tf-text-muted absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchTopic}
              onChange={(e) => setSearchTopic(e.target.value)}
              placeholder="Search topic or skill (e.g. JavaScript, Architecture, Cloud)..."
              className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-tf-border focus:border-tf-purple focus:outline-hidden"
            />
          </div>
          <button type="submit" className="px-3.5 py-2 bg-tf-bg-secondary text-xs font-bold rounded-xl border border-tf-border">
            Search
          </button>
        </form>

        <div className="flex items-center gap-2 w-full md:w-auto">
          <select
            value={providerFilter}
            onChange={(e) => setProviderFilter(e.target.value)}
            className="px-3 py-2 text-xs rounded-xl border border-tf-border bg-white focus:outline-hidden text-tf-text-secondary font-medium"
          >
            <option value="">All Providers</option>
            <option value="freeCodeCamp">freeCodeCamp</option>
            <option value="MDN Web Docs">MDN Web Docs</option>
            <option value="Microsoft Learn">Microsoft Learn</option>
            <option value="Google Cloud Skills Boost">Google Cloud</option>
            <option value="Coursera">Coursera</option>
            <option value="Khan Academy">Khan Academy</option>
          </select>

          <select
            value={difficultyFilter}
            onChange={(e) => setDifficultyFilter(e.target.value)}
            className="px-3 py-2 text-xs rounded-xl border border-tf-border bg-white focus:outline-hidden text-tf-text-secondary font-medium"
          >
            <option value="">All Difficulties</option>
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Advanced">Advanced</option>
          </select>
        </div>
      </div>

      {/* ─── COURSES GRID ───────────────────────────────────────────────────── */}
      {loading ? (
        <div className="py-20 flex flex-col items-center justify-center space-y-3">
          <Loader2 className="w-8 h-8 text-tf-purple animate-spin" />
          <p className="text-xs text-tf-text-muted">Loading learning repository...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {resources.map((item) => (
            <div
              key={item.resourceId}
              className="bg-white rounded-2xl border border-tf-border p-5 shadow-xs flex flex-col justify-between space-y-4 hover:border-tf-purple/40 transition-colors"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-tf-purple bg-tf-soft-purple px-2 py-0.5 rounded-md">
                    {item.provider}
                  </span>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      item.difficulty === 'Advanced'
                        ? 'bg-rose-50 text-rose-700'
                        : item.difficulty === 'Intermediate'
                        ? 'bg-blue-50 text-blue-700'
                        : 'bg-emerald-50 text-emerald-700'
                    }`}
                  >
                    {item.difficulty}
                  </span>
                </div>

                <h3 className="text-sm font-bold text-tf-text-primary leading-snug">{item.title}</h3>
                <p className="text-xs text-tf-text-secondary line-clamp-2">{item.description}</p>

                <div className="flex items-center gap-3 text-[11px] text-tf-text-muted pt-1">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" /> {item.duration}
                  </span>
                  <span>•</span>
                  <span>Skill: <strong>{item.skill}</strong></span>
                </div>
              </div>

              {/* Action area */}
              <div className="pt-3 border-t border-tf-border/60 space-y-2">
                {item.isEnrolled ? (
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs font-bold">
                      <span className="text-emerald-700 flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Enrolled
                      </span>
                      <span className="text-tf-purple font-mono">{item.userProgress}%</span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                      <div className="h-full bg-tf-purple rounded-full" style={{ width: `${item.userProgress}%` }} />
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-100">
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => {
                            const prog = myProgress?.progress?.find((p) => p.resourceId === item.resourceId);
                            if (prog) {
                              setSelectedProgress(prog);
                              setUpdatePercent(prog.progress);
                              setUpdateHours(prog.hoursLogged);
                            }
                          }}
                          className="text-xs font-bold text-tf-purple hover:underline"
                        >
                          Log Hours
                        </button>

                        {(() => {
                          const prog = myProgress?.progress?.find((p) => p.resourceId === item.resourceId);
                          if (prog?.assessmentPassed) {
                            return (
                              <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                                ✓ Verified Assessment ({prog.assessmentScore}%)
                              </span>
                            );
                          }
                          return (
                            <button
                              onClick={() => {
                                if (prog) {
                                  setAssessmentModal({ record: prog, title: item.title, skill: item.skill });
                                }
                              }}
                              className="text-xs font-bold text-emerald-600 hover:text-emerald-700 hover:underline flex items-center gap-1"
                            >
                              <Award className="w-3.5 h-3.5" />
                              <span>Take Skill Quiz</span>
                            </button>
                          );
                        })()}
                      </div>

                      <a
                        href={item.url}
                        target="_blank"
                        rel="noreferrer"
                        className="p-1 text-tf-text-muted hover:text-tf-text-primary flex items-center gap-1 text-[11px] font-semibold"
                      >
                        <span>Open Course</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-between gap-2">
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noreferrer"
                      className="px-3 py-2 text-xs font-semibold text-tf-text-secondary hover:text-tf-text-primary flex items-center gap-1"
                    >
                      <span>Preview Syllabus</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                    <button
                      onClick={() => handleEnroll(item.resourceId)}
                      className="px-4 py-2 bg-tf-purple text-white rounded-xl text-xs font-bold hover:bg-tf-purple/90 transition shadow-xs flex items-center gap-1.5"
                    >
                      <Play className="w-3 h-3 fill-current" />
                      <span>Enroll</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ─── MODAL: UPDATE PROGRESS & LOG HOURS ─────────────────────────────── */}
      <AnimatePresence>
        {selectedProgress && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl border border-tf-border p-6 shadow-xl w-full max-w-md space-y-4"
            >
              <div className="flex justify-between items-center border-b border-tf-border pb-3">
                <h3 className="text-base font-bold text-tf-text-primary">Update Course Progress</h3>
                <button onClick={() => setSelectedProgress(null)} className="p-1 rounded-lg hover:bg-tf-bg-secondary">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleSaveProgress} className="space-y-4 text-xs">
                <div>
                  <span className="font-bold text-tf-text-muted block uppercase text-[10px]">Course</span>
                  <p className="font-bold text-tf-text-primary text-sm mt-0.5">{selectedProgress.title}</p>
                </div>

                <div>
                  <div className="flex justify-between font-bold text-tf-text-secondary mb-1">
                    <span>Completion Percentage</span>
                    <span className="text-tf-purple font-mono">{updatePercent}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={updatePercent}
                    onChange={(e) => setUpdatePercent(Number(e.target.value))}
                    className="w-full accent-tf-purple cursor-pointer"
                  />
                </div>

                <div>
                  <label className="font-bold text-tf-text-secondary block mb-1">Total Hours Logged</label>
                  <input
                    type="number"
                    min="0"
                    step="0.5"
                    value={updateHours}
                    onChange={(e) => setUpdateHours(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-tf-border focus:border-tf-purple focus:outline-hidden"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2 border-t border-tf-border">
                  <button
                    type="button"
                    onClick={() => setSelectedProgress(null)}
                    className="px-4 py-2 rounded-xl border border-tf-border text-tf-text-secondary font-bold"
                  >
                    Cancel
                  </button>
                  <button type="submit" className="px-4 py-2 rounded-xl bg-tf-purple text-white font-bold">
                    Save Progress
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ─── MODAL: SKILL ASSESSMENT QUIZ ───────────────────────────────────── */}
      <AnimatePresence>
        {assessmentModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl border border-tf-border p-6 shadow-xl w-full max-w-lg space-y-4"
            >
              <div className="flex justify-between items-center border-b border-tf-border pb-3">
                <div>
                  <h3 className="text-base font-bold text-tf-text-primary flex items-center gap-2">
                    <Award className="w-5 h-5 text-tf-purple" />
                    Verified Technical Skill Assessment
                  </h3>
                  <p className="text-xs text-tf-text-muted mt-0.5">
                    Topic: <strong>{assessmentModal.skill}</strong> • {assessmentModal.title}
                  </p>
                </div>
                <button onClick={() => setAssessmentModal(null)} className="p-1 rounded-lg hover:bg-tf-bg-secondary">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleQuizSubmit} className="space-y-4 text-xs">
                {/* Question 1 */}
                <div className="p-3 bg-tf-bg-secondary/40 rounded-xl border border-tf-border space-y-2">
                  <p className="font-bold text-tf-text-primary">1. Which data structure provides O(1) average lookup time by key?</p>
                  <div className="space-y-1">
                    {['Linked List', 'Hash Map / Dictionary', 'Binary Search Tree'].map((opt, idx) => (
                      <label key={idx} className="flex items-center gap-2 cursor-pointer p-1 rounded hover:bg-white">
                        <input
                          type="radio"
                          name="q1"
                          checked={quizAnswers[0] === idx}
                          onChange={() => {
                            const updated = [...quizAnswers];
                            updated[0] = idx;
                            setQuizAnswers(updated);
                          }}
                          className="text-tf-purple"
                        />
                        <span>{opt}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Question 2 */}
                <div className="p-3 bg-tf-bg-secondary/40 rounded-xl border border-tf-border space-y-2">
                  <p className="font-bold text-tf-text-primary">2. What mechanism allows asynchronous event handling without blocking the main execution thread?</p>
                  <div className="space-y-1">
                    {['Event Loop with Microtask Queue', 'Synchronous while-loop polling', 'Thread sleep interrupts'].map((opt, idx) => (
                      <label key={idx} className="flex items-center gap-2 cursor-pointer p-1 rounded hover:bg-white">
                        <input
                          type="radio"
                          name="q2"
                          checked={quizAnswers[1] === idx}
                          onChange={() => {
                            const updated = [...quizAnswers];
                            updated[1] = idx;
                            setQuizAnswers(updated);
                          }}
                          className="text-tf-purple"
                        />
                        <span>{opt}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Question 3 */}
                <div className="p-3 bg-tf-bg-secondary/40 rounded-xl border border-tf-border space-y-2">
                  <p className="font-bold text-tf-text-primary">3. What is the primary benefit of designing idempotent API endpoints?</p>
                  <div className="space-y-1">
                    {['Faster TLS certificate generation', 'Automatic database indexing', 'Safe retries on network failures without duplicate side-effects'].map((opt, idx) => (
                      <label key={idx} className="flex items-center gap-2 cursor-pointer p-1 rounded hover:bg-white">
                        <input
                          type="radio"
                          name="q3"
                          checked={quizAnswers[2] === idx}
                          onChange={() => {
                            const updated = [...quizAnswers];
                            updated[2] = idx;
                            setQuizAnswers(updated);
                          }}
                          className="text-tf-purple"
                        />
                        <span>{opt}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-2 border-t border-tf-border">
                  <button
                    type="button"
                    onClick={() => setAssessmentModal(null)}
                    className="px-4 py-2 rounded-xl border border-tf-border text-tf-text-secondary font-bold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submittingQuiz}
                    className="px-4 py-2 rounded-xl bg-tf-purple text-white font-bold hover:bg-tf-purple/90 flex items-center gap-2"
                  >
                    {submittingQuiz && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    <span>Submit Assessment</span>
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ─── DRAWER: GEMINI AI LEARNING TUTOR ───────────────────────────────── */}
      <AnimatePresence>
        {isTutorOpen && (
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
                    <h3 className="text-sm font-bold text-tf-text-primary">Gemini AI Technical Tutor</h3>
                    <p className="text-[11px] text-tf-text-muted">Ask concept explanations, study schedules & code deep-dives</p>
                  </div>
                </div>
                <button onClick={() => setIsTutorOpen(false)} className="p-1.5 rounded-lg hover:bg-tf-bg-secondary">
                  <X className="w-5 h-5 text-tf-text-muted" />
                </button>
              </div>

              {/* Drawer Body */}
              <div className="flex-1 p-5 overflow-y-auto space-y-4">
                <div className="space-y-1.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-tf-text-muted block">
                    Suggested Study Topics
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      'Explain the JavaScript Event Loop with microtasks',
                      'Create a 4-week study schedule for System Design',
                      'How does React Fiber reconciliation work?',
                    ].map((chip, idx) => (
                      <button
                        key={idx}
                        onClick={() => {
                          setTutorQuery(chip);
                          handleAskTutor(chip);
                        }}
                        className="text-[11px] font-semibold bg-tf-soft-purple text-tf-purple px-2.5 py-1 rounded-lg hover:bg-tf-purple hover:text-white transition-colors"
                      >
                        {chip}
                      </button>
                    ))}
                  </div>
                </div>

                {tutorLoading && (
                  <div className="p-8 text-center space-y-2">
                    <Loader2 className="w-6 h-6 text-tf-purple animate-spin mx-auto" />
                    <p className="text-xs text-tf-text-muted font-medium">Generating clear pedagogical breakdown...</p>
                  </div>
                )}

                {tutorResponse && !tutorLoading && (
                  <div className="p-4 bg-tf-bg-secondary/60 rounded-xl border border-tf-border text-xs leading-relaxed text-tf-text-primary space-y-2 whitespace-pre-wrap font-sans">
                    {tutorResponse}
                  </div>
                )}
              </div>

              {/* Drawer Footer Input */}
              <div className="p-4 border-t border-tf-border bg-white flex gap-2">
                <input
                  type="text"
                  value={tutorQuery}
                  onChange={(e) => setTutorQuery(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleAskTutor()}
                  placeholder="Ask a question about algorithms, web APIs, or architectures..."
                  className="flex-1 px-3.5 py-2 text-xs rounded-xl border border-tf-border focus:border-tf-purple focus:outline-hidden"
                />
                <button
                  disabled={tutorLoading || !tutorQuery.trim()}
                  onClick={() => handleAskTutor()}
                  className="px-4 py-2 bg-tf-purple text-white rounded-xl text-xs font-bold hover:bg-tf-purple/90 transition disabled:opacity-50 flex items-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Ask Tutor</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ─── MODAL: SKILL ASSESSMENT QUIZ ───────────────────────────────────── */}
      <AnimatePresence>
        {assessmentModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl border border-tf-border p-6 shadow-xl w-full max-w-lg space-y-4"
            >
              <div className="flex justify-between items-center border-b border-tf-border pb-3">
                <div>
                  <h3 className="text-base font-bold text-tf-text-primary flex items-center gap-2">
                    <Award className="w-5 h-5 text-tf-purple" />
                    Verified Technical Skill Assessment
                  </h3>
                  <p className="text-xs text-tf-text-muted mt-0.5">
                    Topic: <strong>{assessmentModal.skill}</strong> • {assessmentModal.title}
                  </p>
                </div>
                <button onClick={() => setAssessmentModal(null)} className="p-1 rounded-lg hover:bg-tf-bg-secondary">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleQuizSubmit} className="space-y-4 text-xs">
                {/* Question 1 */}
                <div className="p-3 bg-tf-bg-secondary/40 rounded-xl border border-tf-border space-y-2">
                  <p className="font-bold text-tf-text-primary">1. Which data structure provides O(1) average lookup time by key?</p>
                  <div className="space-y-1">
                    {['Linked List', 'Hash Map / Dictionary', 'Binary Search Tree'].map((opt, idx) => (
                      <label key={idx} className="flex items-center gap-2 cursor-pointer p-1 rounded hover:bg-white">
                        <input
                          type="radio"
                          name="q1"
                          checked={quizAnswers[0] === idx}
                          onChange={() => {
                            const updated = [...quizAnswers];
                            updated[0] = idx;
                            setQuizAnswers(updated);
                          }}
                          className="text-tf-purple"
                        />
                        <span>{opt}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Question 2 */}
                <div className="p-3 bg-tf-bg-secondary/40 rounded-xl border border-tf-border space-y-2">
                  <p className="font-bold text-tf-text-primary">2. What mechanism allows asynchronous event handling without blocking the main execution thread?</p>
                  <div className="space-y-1">
                    {['Event Loop with Microtask Queue', 'Synchronous while-loop polling', 'Thread sleep interrupts'].map((opt, idx) => (
                      <label key={idx} className="flex items-center gap-2 cursor-pointer p-1 rounded hover:bg-white">
                        <input
                          type="radio"
                          name="q2"
                          checked={quizAnswers[1] === idx}
                          onChange={() => {
                            const updated = [...quizAnswers];
                            updated[1] = idx;
                            setQuizAnswers(updated);
                          }}
                          className="text-tf-purple"
                        />
                        <span>{opt}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Question 3 */}
                <div className="p-3 bg-tf-bg-secondary/40 rounded-xl border border-tf-border space-y-2">
                  <p className="font-bold text-tf-text-primary">3. What is the primary benefit of designing idempotent API endpoints?</p>
                  <div className="space-y-1">
                    {['Faster TLS certificate generation', 'Automatic database indexing', 'Safe retries on network failures without duplicate side-effects'].map((opt, idx) => (
                      <label key={idx} className="flex items-center gap-2 cursor-pointer p-1 rounded hover:bg-white">
                        <input
                          type="radio"
                          name="q3"
                          checked={quizAnswers[2] === idx}
                          onChange={() => {
                            const updated = [...quizAnswers];
                            updated[2] = idx;
                            setQuizAnswers(updated);
                          }}
                          className="text-tf-purple"
                        />
                        <span>{opt}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-2 border-t border-tf-border">
                  <button
                    type="button"
                    onClick={() => setAssessmentModal(null)}
                    className="px-4 py-2 rounded-xl border border-tf-border text-tf-text-secondary font-bold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submittingQuiz}
                    className="px-4 py-2 rounded-xl bg-tf-purple text-white font-bold hover:bg-tf-purple/90 flex items-center gap-2"
                  >
                    {submittingQuiz && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    <span>Submit Assessment</span>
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
