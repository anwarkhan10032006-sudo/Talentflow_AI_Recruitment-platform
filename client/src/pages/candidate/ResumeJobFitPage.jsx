import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Upload,
  FileText,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Target,
  GraduationCap,
  Briefcase,
  Award,
  Layers,
  ArrowRight,
  TrendingUp,
  ExternalLink,
  Loader2,
  Clock,
  History,
  Check,
  BookOpen,
  Code,
  ShieldCheck,
  Building,
  Download,
  Eye,
  RefreshCw,
  Trophy,
  Trash2,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { candidateService } from '../../services/candidateService';
import { useToast } from '../../components/ui/Toast';

// Canonical Verified Documentation Catalog for Dynamic Role-Specific Skill Upgrades
const VERIFIED_DOC_MAP = {
  internalauditing: { title: 'IIA Global Internal Audit Standards & Professional Practices', provider: 'Institute of Internal Auditors (IIA)', url: 'https://www.theiia.org/' },
  internalaudit: { title: 'IIA Global Internal Audit Standards & Professional Practices', provider: 'Institute of Internal Auditors (IIA)', url: 'https://www.theiia.org/' },
  auditing: { title: 'IIA Global Internal Audit Standards & Professional Practices', provider: 'Institute of Internal Auditors (IIA)', url: 'https://www.theiia.org/' },
  audit: { title: 'IIA Global Internal Audit Standards & Professional Practices', provider: 'Institute of Internal Auditors (IIA)', url: 'https://www.theiia.org/' },
  soxcompliance: { title: 'PCAOB Auditing Standards — AS 2201 (SOX Internal Controls)', provider: 'Public Company Accounting Oversight Board (PCAOB)', url: 'https://pcaobus.org/oversight/standards' },
  sox: { title: 'PCAOB Auditing Standards — AS 2201 (SOX Internal Controls)', provider: 'Public Company Accounting Oversight Board (PCAOB)', url: 'https://pcaobus.org/oversight/standards' },
  riskassessment: { title: 'COSO Enterprise Risk Management (ERM) Framework', provider: 'Committee of Sponsoring Organizations (COSO)', url: 'https://www.coso.org/' },
  riskmanagement: { title: 'COSO Enterprise Risk Management (ERM) Framework', provider: 'Committee of Sponsoring Organizations (COSO)', url: 'https://www.coso.org/' },
  continuousauditing: { title: 'IIA Global Practice Guide — Continuous Auditing & Monitoring', provider: 'Institute of Internal Auditors (IIA)', url: 'https://www.theiia.org/' },
  continuousmonitoring: { title: 'IIA Global Practice Guide — Continuous Auditing & Monitoring', provider: 'Institute of Internal Auditors (IIA)', url: 'https://www.theiia.org/' },
  financialreporting: { title: 'FASB Accounting Standards Codification (US GAAP)', provider: 'Financial Accounting Standards Board (FASB)', url: 'https://www.fasb.org/' },
  gaap: { title: 'FASB Accounting Standards Codification (US GAAP)', provider: 'Financial Accounting Standards Board (FASB)', url: 'https://www.fasb.org/' },
  cpa: { title: 'AICPA Code of Professional Conduct & Standards', provider: 'AICPA', url: 'https://www.aicpa-cima.com/resources' },
  cia: { title: 'IIA International Professional Practices Framework (IPPF)', provider: 'Institute of Internal Auditors (IIA)', url: 'https://www.theiia.org/' },
  accounting: { title: 'FASB Accounting Standards Codification (GAAP)', provider: 'Financial Accounting Standards Board', url: 'https://www.fasb.org/' },
  financialanalysis: { title: 'Corporate Finance & Financial Modeling Standards', provider: 'Corporate Finance Institute', url: 'https://corporatefinanceinstitute.com/resources/' },
  dataanalytics: { title: 'AICPA Guide to Audit Data Analytics & Population Testing', provider: 'AICPA & CIMA', url: 'https://www.aicpa-cima.com/resources' },
  javascript: { title: 'MDN Web Docs — JavaScript Language Reference', provider: 'Mozilla Developer Network', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript' },
  js: { title: 'MDN Web Docs — JavaScript Language Reference', provider: 'Mozilla Developer Network', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript' },
  react: { title: 'MDN Web Docs — React & Modern Web Development', provider: 'Mozilla Developer Network', url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development' },
  reactjs: { title: 'MDN Web Docs — React & Modern Web Development', provider: 'Mozilla Developer Network', url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development' },
  nodejs: { title: 'Node.js Official API Reference & Documentation', provider: 'OpenJS Foundation', url: 'https://nodejs.org/docs/latest/api/' },
  node: { title: 'Node.js Official API Reference & Documentation', provider: 'OpenJS Foundation', url: 'https://nodejs.org/docs/latest/api/' },
  express: { title: 'Express.js Routing, Middleware & API Guide', provider: 'Express.js', url: 'https://expressjs.com/' },
  expressjs: { title: 'Express.js Routing, Middleware & API Guide', provider: 'Express.js', url: 'https://expressjs.com/' },
  mongodb: { title: 'MongoDB Manual & Aggregation Pipeline Documentation', provider: 'MongoDB Inc.', url: 'https://www.mongodb.com/docs/' },
  mongo: { title: 'MongoDB Manual & Aggregation Pipeline Documentation', provider: 'MongoDB Inc.', url: 'https://www.mongodb.com/docs/' },
  restapi: { title: 'MDN Web Docs — RESTful API Architecture Guide', provider: 'Mozilla Developer Network', url: 'https://developer.mozilla.org/en-US/docs/Glossary/REST' },
  rest: { title: 'MDN Web Docs — RESTful API Architecture Guide', provider: 'Mozilla Developer Network', url: 'https://developer.mozilla.org/en-US/docs/Glossary/REST' },
  git: { title: 'Pro Git Official Reference Book', provider: 'Git-SCM', url: 'https://git-scm.com/doc' },
  github: { title: 'GitHub Actions & Documentation', provider: 'GitHub', url: 'https://docs.github.com/' },
  python: { title: 'Python Official Documentation & Standard Library Reference', provider: 'Python Software Foundation', url: 'https://docs.python.org/3/' },
  docker: { title: 'Docker Official Documentation & Guides', provider: 'Docker Inc.', url: 'https://docs.docker.com/' },
  kubernetes: { title: 'Kubernetes Official Documentation & Tasks', provider: 'CNCF', url: 'https://kubernetes.io/docs/' },
  linux: { title: 'Linux Journey & System Administration Guide', provider: 'Linux Journey', url: 'https://linuxjourney.com/' },
  html: { title: 'MDN Web Docs — HTML Living Standard', provider: 'Mozilla Developer Network', url: 'https://developer.mozilla.org/en-US/docs/Web/HTML' },
  html5: { title: 'MDN Web Docs — HTML Living Standard', provider: 'Mozilla Developer Network', url: 'https://developer.mozilla.org/en-US/docs/Web/HTML' },
  css: { title: 'MDN Web Docs — CSS Reference', provider: 'Mozilla Developer Network', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS' },
  css3: { title: 'MDN Web Docs — CSS Reference', provider: 'Mozilla Developer Network', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS' },
  tailwindcss: { title: 'Tailwind CSS Documentation & Utility Reference', provider: 'Tailwind Labs', url: 'https://tailwindcss.com/docs' },
  tailwind: { title: 'Tailwind CSS Documentation & Utility Reference', provider: 'Tailwind Labs', url: 'https://tailwindcss.com/docs' },
  typescript: { title: 'TypeScript Official Handbook & Deep Dive', provider: 'Microsoft', url: 'https://www.typescriptlang.org/docs/' },
  machinelearning: { title: 'Scikit-Learn Machine Learning Documentation', provider: 'Scikit-Learn', url: 'https://scikit-learn.org/stable/' },
  ai: { title: 'Google AI & Gemini Developer Documentation', provider: 'Google Cloud', url: 'https://ai.google.dev/' },
  nlp: { title: 'Hugging Face NLP Course & Transformers Documentation', provider: 'Hugging Face', url: 'https://huggingface.co/learn/nlp-course' },
  algorithms: { title: 'Algorithms & Data Structures Implementation Guide', provider: 'GeeksforGeeks', url: 'https://www.geeksforgeeks.org/fundamentals-of-algorithms/' },
  datastructures: { title: 'Data Structures Specification & Reference', provider: 'GeeksforGeeks', url: 'https://www.geeksforgeeks.org/data-structures/' },
  sql: { title: 'PostgreSQL Official Documentation & SQL Reference', provider: 'PostgreSQL Global Development Group', url: 'https://www.postgresql.org/docs/' },
  aws: { title: 'AWS Cloud Architecture & SDK Reference', provider: 'Amazon Web Services', url: 'https://docs.aws.amazon.com/' },
};

// Persistent LocalStorage and In-Memory Cache to guarantee 0ms instant display even on hard browser refresh (F5)
const TF_RESUME_CACHE_KEY = 'talentflow_resume_job_fit_cache';

const loadPersistedResumeCache = () => {
  try {
    const raw = localStorage.getItem(TF_RESUME_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch (e) {
    return null;
  }
};

const savePersistedResumeCache = (data) => {
  try {
    localStorage.setItem(TF_RESUME_CACHE_KEY, JSON.stringify(data));
  } catch (e) {
    // quota exceeded or private mode, safely ignore
  }
};

const persistedResumeCache = loadPersistedResumeCache();

let resumePageCache = {
  activeResume: persistedResumeCache?.activeResume || null,
  versions: persistedResumeCache?.versions || null,
  recommendations: persistedResumeCache?.recommendations || null,
  skillGaps: persistedResumeCache?.skillGaps || null,
  selectedJobForAts: persistedResumeCache?.selectedJobForAts || null,
  atsComparison: persistedResumeCache?.atsComparison || null,
};

export default function ResumeJobFitPage() {
  const { addToast } = useToast();

  const [activeTab, setActiveTab] = useState('analysis'); // 'analysis' | 'extracted' | 'ats_matching' | 'skill_gaps' | 'recommendations' | 'versions'
  const [activeResume, setActiveResume] = useState(resumePageCache.activeResume);
  const [versions, setVersions] = useState(resumePageCache.versions || []);
  const [recommendations, setRecommendations] = useState(resumePageCache.recommendations || []);
  const [skillGaps, setSkillGaps] = useState(resumePageCache.skillGaps);
  const [loading, setLoading] = useState(!resumePageCache.versions);
  const [uploading, setUploading] = useState(false);
  const [refreshingRoadmap, setRefreshingRoadmap] = useState(false);

  // Resume Deletion Modal State
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [resumeToDelete, setResumeToDelete] = useState(null);
  const [deletingResume, setDeletingResume] = useState(false);
  const [selectedNewActiveId, setSelectedNewActiveId] = useState('');

  // Selected job for interactive ATS deep-dive
  const [selectedJobForAts, setSelectedJobForAts] = useState(resumePageCache.selectedJobForAts);
  const [atsComparison, setAtsComparison] = useState(resumePageCache.atsComparison);
  const [atsLoading, setAtsLoading] = useState(false);

  // Compact card expansion state
  const [expandedTopics, setExpandedTopics] = useState({});
  const [expandedProjects, setExpandedProjects] = useState({});

  const toggleTopicExpand = (idx) => {
    setExpandedTopics((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const toggleProjectExpand = (idx) => {
    setExpandedProjects((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const handlePromptDelete = (version) => {
    setResumeToDelete(version);
    const others = versions.filter((v) => v._id !== version._id);
    if (others.length > 0) {
      setSelectedNewActiveId(others[0]._id);
    } else {
      setSelectedNewActiveId('');
    }
    setIsDeleteModalOpen(true);
  };

  const handleCancelDelete = () => {
    setIsDeleteModalOpen(false);
    setResumeToDelete(null);
    setSelectedNewActiveId('');
  };

  const handleConfirmDelete = async () => {
    if (!resumeToDelete) return;
    try {
      setDeletingResume(true);
      const res = await candidateService.deleteResume(resumeToDelete._id, {
        newActiveResumeId: selectedNewActiveId,
      });
      addToast(res.data?.message || `Resume "${resumeToDelete.originalFileName}" deleted successfully.`, 'success');
      setIsDeleteModalOpen(false);
      setResumeToDelete(null);
      setSelectedNewActiveId('');
      if (resumePageCache.versions) {
        resumePageCache.versions = resumePageCache.versions.filter((v) => v._id !== resumeToDelete._id);
        setVersions(resumePageCache.versions);
        savePersistedResumeCache(resumePageCache);
      }
      await fetchActiveResumeAndData(true);
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to delete resume.', 'error');
    } finally {
      setDeletingResume(false);
    }
  };

  const fetchActiveResumeAndData = async (forceSpinner = false) => {
    try {
      if (forceSpinner || !resumePageCache.versions) {
        setLoading(true);
      }

      // Fast Critical Path: Active resume and resume version history (~20-50ms)
      const [resResume, resVersions] = await Promise.all([
        candidateService.getActiveResume(),
        candidateService.getResumeVersions(),
      ]);

      const newActive = resResume.data?.resume || null;
      const newVersions = resVersions.data?.versions || [];

      // Invalidate stale ATS comparison if active resume switched or newly uploaded
      if (newActive?._id !== resumePageCache.activeResume?._id) {
        resumePageCache.atsComparison = null;
        setAtsComparison(null);
      }

      setActiveResume(newActive);
      setVersions(newVersions);

      resumePageCache.activeResume = newActive;
      resumePageCache.versions = newVersions;
      savePersistedResumeCache(resumePageCache);

      // Stop spinner as soon as core resume records are ready
      setLoading(false);

      // Secondary Asynchronous Path: Job recommendations and skill gaps in background
      Promise.allSettled([
        candidateService.getJobRecommendations(),
        candidateService.getSkillGaps(),
      ]).then(([resRecs, resGaps]) => {
        if (resRecs.status === 'fulfilled') {
          const newRecs = resRecs.value.data?.recommendations || [];
          setRecommendations(newRecs);
          resumePageCache.recommendations = newRecs;
          const targetJobId = selectedJobForAts?.id || selectedJobForAts?._id || newRecs[0]?.job?._id;
          if (targetJobId && (!atsComparison || atsComparison._resumeId !== newActive?._id)) {
            handleInspectAts(targetJobId);
          }
        }
        if (resGaps.status === 'fulfilled') {
          const newGaps = resGaps.value.data?.gapAnalysis || null;
          setSkillGaps(newGaps);
          resumePageCache.skillGaps = newGaps;
        }
        savePersistedResumeCache(resumePageCache);
      }).catch((err) => {
        console.error('Secondary recommendations fetch error:', err);
      });
    } catch (err) {
      console.error('Error fetching resume fit data:', err);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchActiveResumeAndData();
  }, []);

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate type and size (max 10MB)
    const validTypes = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'application/msword'];
    const validExtensions = /\.(pdf|docx|doc)$/i;

    if (!validTypes.includes(file.type) && !file.name.match(validExtensions)) {
      addToast('Invalid file format. Please upload a PDF or DOCX file.', 'error');
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      addToast('File exceeds 10MB size limit.', 'error');
      return;
    }

    const formData = new FormData();
    formData.append('resume', file);

    try {
      setUploading(true);
      const res = await candidateService.uploadResume(formData);
      addToast('Resume uploaded and analyzed by AI!', 'success');
      setActiveResume(res.data.resume);
      resumePageCache.activeResume = res.data.resume;
      resumePageCache.atsComparison = null;
      setAtsComparison(null);
      await fetchActiveResumeAndData(true);
      if (selectedJobForAts?.id || selectedJobForAts?._id) {
        await handleInspectAts(selectedJobForAts.id || selectedJobForAts._id);
      }
    } catch (err) {
      addToast(err.response?.data?.message || 'Resume upload failed', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleActivateVersion = async (versionId) => {
    try {
      await candidateService.activateResumeVersion(versionId);
      addToast('Active resume version switched!', 'success');
      resumePageCache.atsComparison = null;
      setAtsComparison(null);
      await fetchActiveResumeAndData(true);
      if (selectedJobForAts?.id || selectedJobForAts?._id) {
        await handleInspectAts(selectedJobForAts.id || selectedJobForAts._id);
      }
    } catch (err) {
      addToast('Failed to switch version', 'error');
    }
  };

  const handleDownloadResume = async (resumeId, fileName) => {
    try {
      await candidateService.downloadResume(resumeId, fileName);
      addToast('Resume download started.', 'info');
    } catch (err) {
      addToast('Failed to download resume file.', 'error');
    }
  };

  const handlePreviewResume = async (resumeId) => {
    try {
      await candidateService.previewResume(resumeId);
    } catch (err) {
      addToast('Failed to open resume preview.', 'error');
    }
  };

  const handleInspectVersion = async (resumeId) => {
    try {
      setLoading(true);
      const res = await candidateService.getResumeById(resumeId);
      setActiveResume(res.data.resume);
      resumePageCache.activeResume = res.data.resume;
      savePersistedResumeCache(resumePageCache);
      setActiveTab('analysis');
      addToast(`Showing analysis for Version ${res.data.resume.version}`, 'info');
    } catch (err) {
      addToast('Failed to load version details.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleRefreshRoadmap = async () => {
    try {
      setRefreshingRoadmap(true);
      const targetJobId = selectedJobForAts?.id || selectedJobForAts?._id || null;
      const resGaps = await candidateService.getSkillGaps(true, targetJobId);
      setSkillGaps(resGaps.data.gapAnalysis);
      resumePageCache.skillGaps = resGaps.data.gapAnalysis;
      savePersistedResumeCache(resumePageCache);
      addToast('AI Career Roadmap updated from live Gemini analysis!', 'success');
    } catch (err) {
      addToast('Failed to refresh AI roadmap. Please check server logs.', 'error');
    } finally {
      setRefreshingRoadmap(false);
    }
  };

  const handleInspectAts = async (jobId) => {
    if (!jobId) return;
    try {
      setAtsLoading(true);
      const res = await candidateService.getATSJobMatch(jobId);
      const atsWithId = { ...res.data.ats, _resumeId: activeResume?._id };
      setSelectedJobForAts(res.data.job);
      setAtsComparison(atsWithId);
      resumePageCache.selectedJobForAts = res.data.job;
      resumePageCache.atsComparison = atsWithId;
      savePersistedResumeCache(resumePageCache);

      // Fetch role-tailored career roadmap & skill gaps for this specific position
      try {
        const gapsRes = await candidateService.getSkillGaps(false, jobId);
        if (gapsRes.data?.gapAnalysis) {
          setSkillGaps(gapsRes.data.gapAnalysis);
          resumePageCache.skillGaps = gapsRes.data.gapAnalysis;
          savePersistedResumeCache(resumePageCache);
        }
      } catch (gapsErr) {
        console.error('Role skill gaps load error:', gapsErr);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setAtsLoading(false);
    }
  };

  // Re-sync ATS evaluation when user selects the ATS Matching tab or changes resume
  useEffect(() => {
    if (activeTab === 'ats_matching' && activeResume) {
      const targetJobId = selectedJobForAts?.id || selectedJobForAts?._id || recommendations[0]?.job?._id;
      if (targetJobId && (!atsComparison || atsComparison._resumeId !== activeResume._id)) {
        handleInspectAts(targetJobId);
      }
    }
  }, [activeTab, activeResume?._id]);

  // Derive missing skills for the active selected role
  const activeMissingSkills = React.useMemo(() => {
    if (atsComparison?.missingSkills && atsComparison.missingSkills.length > 0) {
      return atsComparison.missingSkills;
    }
    if (skillGaps?.missingSkills && skillGaps.missingSkills.length > 0) {
      return skillGaps.missingSkills;
    }
    return [];
  }, [atsComparison?.missingSkills, skillGaps?.missingSkills]);

  // Dynamically map every missing skill of the selected role to curated documentation
  const curatedResources = React.useMemo(() => {
    if (activeMissingSkills.length === 0) {
      return skillGaps?.learningResources || [];
    }

    return activeMissingSkills.map((skill) => {
      const norm = (skill || '').toLowerCase().replace(/[^a-z0-9]/g, '');
      const match = VERIFIED_DOC_MAP[norm];
      if (match) {
        return {
          skill,
          title: match.title,
          provider: match.provider,
          url: match.url,
          shortOutcome: `Master official ${skill} standards, specifications, and operational workflows.`,
          whyAddressesGap: selectedJobForAts
            ? `Directly bridges required competency for ${selectedJobForAts.title} at ${selectedJobForAts.company}.`
            : `Essential technical proficiency for career advancement.`,
        };
      }
      const fromBackend = (skillGaps?.learningResources || []).find(
        (r) => (r.skill || '').toLowerCase().replace(/[^a-z0-9]/g, '') === norm
      );
      if (fromBackend) {
        return fromBackend;
      }
      return {
        skill,
        title: `${skill} Official Guide & Documentation`,
        provider: 'Official Documentation & Standards',
        url: `https://developer.mozilla.org/en-US/search?q=${encodeURIComponent(skill)}`,
        shortOutcome: `Master core principles, APIs, and implementation standards for ${skill}.`,
        whyAddressesGap: selectedJobForAts
          ? `Directly bridges requirement for ${selectedJobForAts.title} at ${selectedJobForAts.company}.`
          : `High-value technical requirement for career advancement.`,
      };
    });
  }, [activeMissingSkills, selectedJobForAts, skillGaps]);

  const handleApply = async (jobId) => {
    try {
      await candidateService.apply(jobId);
      addToast('Application submitted successfully!', 'success');
    } catch (err) {
      addToast(err.response?.data?.message || 'Could not submit application', 'error');
    }
  };

  return (
    <div className="space-y-6">
      {/* ─── UPLOAD BANNER & STATUS ────────────────────────────────────────── */}
      <div className="bg-gradient-to-r from-white via-[#F8FAFF] to-[#EEE9FF]/50 p-6 sm:p-8 rounded-2xl border border-tf-border shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-tf-soft-purple text-tf-purple text-xs font-semibold mb-2.5 border border-tf-purple-border">
            <Sparkles className="w-3.5 h-3.5" />
            Gemini AI Resume Intelligence & ATS Engine
          </div>
          <h1 className="text-2xl font-black text-tf-text-primary tracking-tight">Resume & Job Fit</h1>
          <p className="text-xs text-tf-text-secondary mt-1 max-w-xl">
            Upload your PDF or DOCX resume to extract validated skills, generate career strengths, and evaluate 7-criteria weighted ATS compatibility.
          </p>

          {activeResume && (
            <div className="flex items-center gap-2 mt-3 flex-wrap">
              <span className="text-xs font-semibold text-tf-text-secondary">
                Active Document: <strong className="text-tf-text-primary">{activeResume.originalFileName}</strong> (v{activeResume.version})
              </span>
              <button
                type="button"
                onClick={() => handlePreviewResume(activeResume._id)}
                className="px-2.5 py-1 text-xs font-semibold rounded-lg border border-tf-border bg-white hover:bg-tf-bg-secondary text-tf-text-primary inline-flex items-center gap-1 shadow-xs"
              >
                <Eye className="w-3.5 h-3.5 text-tf-purple" />
                <span>Preview Document</span>
              </button>
              <button
                type="button"
                onClick={() => handleDownloadResume(activeResume._id, activeResume.originalFileName)}
                className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-tf-soft-purple text-tf-purple hover:bg-tf-purple hover:text-white inline-flex items-center gap-1 shadow-xs transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download</span>
              </button>
            </div>
          )}
        </div>

        {/* Upload Button Slot */}
        <div className="flex-shrink-0">
          <label className="cursor-pointer px-5 py-3 bg-tf-purple hover:bg-tf-purple-deep text-white font-bold text-xs rounded-xl shadow-md flex items-center gap-2 hover:-translate-y-0.5 transition-all">
            {uploading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Upload className="w-4 h-4" />
            )}
            <span>{uploading ? 'Analyzing with AI…' : 'Upload New Resume (PDF/DOCX)'}</span>
            <input
              type="file"
              accept=".pdf,.docx,.doc"
              onChange={handleFileUpload}
              disabled={uploading}
              className="hidden"
            />
          </label>
          <span className="block text-[10px] text-tf-text-muted mt-1.5 text-center">
            Max 10MB • Text, formatting & skills parsed
          </span>
        </div>
      </div>

      {/* ─── NAVIGATION TABS ────────────────────────────────────────────────── */}
      <div className="flex border-b border-tf-border bg-white px-4 rounded-xl shadow-xs overflow-x-auto gap-2">
        {[
          { id: 'analysis', label: 'AI Resume Analysis', icon: Sparkles },
          { id: 'extracted', label: 'Extracted Profile Data', icon: FileText },
          { id: 'ats_matching', label: 'Weighted ATS Matcher', icon: Target },
          { id: 'skill_gaps', label: 'Skill Gap & Learning Topics', icon: BookOpen },
          { id: 'recommendations', label: 'Job Matches', icon: Briefcase },
          { id: 'versions', label: 'Resume Version History', icon: History, count: versions.length > 0 ? versions.length : (loading ? undefined : 0) },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={`py-3.5 px-3 text-xs font-bold border-b-2 transition-all flex items-center gap-1.5 whitespace-nowrap ${
                activeTab === t.id
                  ? 'border-tf-purple text-tf-purple'
                  : 'border-transparent text-tf-text-secondary hover:text-tf-text-primary'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{t.label}</span>
              {t.count !== undefined && (
                <span className="px-1.5 py-0.2 bg-tf-soft-purple text-tf-purple text-[10px] rounded-full">
                  {t.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* ─── TAB 1: AI RESUME ANALYSIS ───────────────────────────────────────── */}
      {activeTab === 'analysis' && (
        <div className="space-y-6">
          {loading && !activeResume ? (
            <div className="p-12 text-center bg-white rounded-2xl border border-tf-border flex flex-col items-center justify-center space-y-3">
              <Loader2 className="w-8 h-8 text-tf-purple animate-spin" />
              <p className="text-xs font-semibold text-tf-text-secondary">Loading AI resume intelligence...</p>
            </div>
          ) : !activeResume ? (
            <div className="p-12 text-center bg-white rounded-2xl border border-tf-border">
              <FileText className="w-10 h-10 text-tf-text-muted mx-auto mb-3" />
              <h3 className="text-sm font-bold text-tf-text-primary">No resume analyzed yet</h3>
              <p className="text-xs text-tf-text-secondary mt-1">
                Upload your resume above to generate a comprehensive AI summary and breakdown.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Left 2 Cols: Summary, Strengths, Improvement Suggestions */}
              <div className="lg:col-span-2 space-y-6">
                {/* Executive Summary Card */}
                <div className="p-6 bg-white rounded-2xl border border-tf-border shadow-xs">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-bold text-tf-text-primary">Executive Summary</h3>
                      {activeResume.analysisSource === 'gemini' ? (
                        <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-md inline-flex items-center gap-1 border border-emerald-200">
                          <Sparkles className="w-3 h-3 text-emerald-600" /> Live Gemini AI Analysis
                        </span>
                      ) : (
                        <span className="text-[10px] font-bold text-amber-800 bg-amber-50 px-2.5 py-0.5 rounded-md inline-flex items-center gap-1 border border-amber-200">
                          Structured Rule-Based Extraction
                        </span>
                      )}
                    </div>
                    <span className="text-xs font-bold text-tf-purple bg-tf-soft-purple px-2.5 py-0.5 rounded-full border border-tf-purple-border">
                      Version {activeResume.version}
                    </span>
                  </div>
                  <p className="text-xs text-tf-text-secondary leading-relaxed">
                    {activeResume.analysis?.summary}
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6 pt-6 border-t border-tf-border">
                    <div>
                      <h4 className="text-xs font-bold text-tf-text-primary mb-1">Projects Summary</h4>
                      <p className="text-xs text-tf-text-muted leading-relaxed">
                        {activeResume.analysis?.projectsSummary}
                      </p>
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-tf-text-primary mb-1">Academic Credentials</h4>
                      <p className="text-xs text-tf-text-muted leading-relaxed">
                        {activeResume.analysis?.educationSummary}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Strengths & Improvement Suggestions */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {/* Strengths */}
                  <div className="p-6 bg-emerald-50/40 rounded-2xl border border-emerald-200">
                    <h3 className="text-sm font-bold text-emerald-800 flex items-center gap-1.5 mb-3">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      Key Candidate Strengths
                    </h3>
                    <ul className="space-y-2">
                      {activeResume.analysis?.strengths?.map((str, idx) => (
                        <li key={idx} className="text-xs text-emerald-900 flex items-start gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 mt-1.5 flex-shrink-0" />
                          <span>{str}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Improvement suggestions */}
                  <div className="p-6 bg-amber-50/40 rounded-2xl border border-amber-200">
                    <h3 className="text-sm font-bold text-amber-800 flex items-center gap-1.5 mb-3">
                      <Sparkles className="w-4 h-4 text-amber-600" />
                      Improvement Recommendations
                    </h3>
                    <ul className="space-y-2">
                      {activeResume.analysis?.improvementSuggestions?.map((sug, idx) => (
                        <li key={idx} className="text-xs text-amber-900 flex items-start gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-600 mt-1.5 flex-shrink-0" />
                          <span>{sug}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              {/* Right 1 Col: Readiness Score & Competencies */}
              <div className="space-y-6">
                {/* Score Dial Card */}
                <div className="p-6 bg-white rounded-2xl border border-tf-border shadow-xs text-center">
                  <span className="text-[10px] uppercase font-bold text-tf-text-muted tracking-wider">
                    Career Readiness Score
                  </span>
                  <div className="text-4xl font-black text-tf-purple my-2">
                    {activeResume.analysis?.careerReadinessScore || 80}/100
                  </div>
                  <p className="text-xs text-tf-text-secondary leading-relaxed">
                    Evaluated from extracted project depth, verified skills, and academic metrics.
                  </p>
                </div>

                {/* Parsed Technical Skills */}
                <div className="p-6 bg-white rounded-2xl border border-tf-border shadow-xs">
                  <h4 className="text-xs font-bold text-tf-text-primary uppercase tracking-wider mb-3">
                    Validated Technical Skills ({activeResume.analysis?.technicalSkills?.length || 0})
                  </h4>
                  <div className="flex flex-wrap gap-1.5">
                    {activeResume.analysis?.technicalSkills?.map((s) => (
                      <span
                        key={s}
                        className="px-2.5 py-1 rounded-lg bg-tf-soft-purple text-tf-purple font-semibold text-xs"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ─── TAB 2: EXTRACTED STRUCTURED PROFILE DATA ────────────────────────── */}
      {activeTab === 'extracted' && (
        <div className="space-y-6">
          {loading && !activeResume ? (
            <div className="p-12 text-center bg-white rounded-2xl border border-tf-border flex flex-col items-center justify-center space-y-3">
              <Loader2 className="w-8 h-8 text-tf-purple animate-spin" />
              <p className="text-xs font-semibold text-tf-text-secondary">Loading extracted resume profile...</p>
            </div>
          ) : !activeResume ? (
            <div className="p-12 text-center bg-white rounded-2xl border border-tf-border">
              <FileText className="w-10 h-10 text-tf-text-muted mx-auto mb-2" />
              <p className="text-xs text-tf-text-muted">No resume data available. Upload a resume first.</p>
            </div>
          ) : (
            <div className="bg-white p-6 rounded-2xl border border-tf-border shadow-xs space-y-6">
              <div>
                <h3 className="text-base font-bold text-tf-text-primary">Review Extracted Information</h3>
                <p className="text-xs text-tf-text-secondary mt-0.5">
                  Extracted from <span className="font-semibold">{activeResume.originalFileName}</span> ({Math.round(activeResume.fileSize / 1024)} KB).
                </p>

                {/* Contact and Links Header if extracted */}
                {(activeResume.extractedData?.contactInfo?.linkedin || activeResume.extractedData?.contactInfo?.github || activeResume.extractedData?.location) && (
                  <div className="flex flex-wrap items-center gap-3 text-xs text-tf-text-secondary mt-2.5 pt-2 border-t border-tf-border/60">
                    {activeResume.extractedData.location && (
                      <span>📍 {activeResume.extractedData.location}</span>
                    )}
                    {activeResume.extractedData.contactInfo?.linkedin && (
                      <span className="text-tf-purple font-medium">🔗 {activeResume.extractedData.contactInfo.linkedin}</span>
                    )}
                    {activeResume.extractedData.contactInfo?.github && (
                      <span className="text-tf-purple font-medium">💻 {activeResume.extractedData.contactInfo.github}</span>
                    )}
                  </div>
                )}
              </div>

              {/* Education section */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-tf-purple mb-2">Education</h4>
                {activeResume.extractedData?.education?.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {activeResume.extractedData.education.map((e, i) => (
                      <div key={i} className="p-4 bg-tf-bg-primary rounded-xl border border-tf-border space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="font-bold text-xs text-tf-text-primary">{e.degree || 'Degree'}</p>
                            <p className="text-xs text-tf-text-secondary mt-0.5 flex items-center gap-1.5">
                              <Building className="w-3.5 h-3.5 text-tf-text-muted" />
                              <span>{e.institution}</span>
                            </p>
                          </div>
                          {e.honors && (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 shrink-0">
                              🏅 {e.honors}
                            </span>
                          )}
                        </div>
                        {e.branch && (
                          <p className="text-[11px] text-tf-text-muted">
                            Field of Study: <span className="text-tf-text-secondary font-medium">{e.branch}</span>
                          </p>
                        )}
                        <div className="flex items-center gap-3 text-[11px] text-tf-text-muted pt-1 border-t border-tf-border/60">
                          <span>{e.cgpa > 0 ? `GPA: ${e.cgpa}` : 'GPA: Not specified'}</span>
                          <span>•</span>
                          <span>Class of {e.year || 'N/A'}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-tf-text-muted italic">Not mentioned in uploaded resume.</p>
                )}
              </div>

              {/* Projects section */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-tf-purple mb-2">Featured Projects</h4>
                {activeResume.extractedData?.projects?.length > 0 ? (
                  <div className="space-y-3">
                    {activeResume.extractedData.projects.map((p, i) => (
                      <div key={i} className="p-3.5 bg-tf-bg-primary rounded-xl border border-tf-border">
                        <p className="font-bold text-xs text-tf-text-primary">{p.title}</p>
                        <p className="text-xs text-tf-text-secondary mt-1">{p.description}</p>
                        <div className="flex flex-wrap gap-1 mt-2">
                          {p.technologies?.map((tech) => (
                            <span key={tech} className="text-[10px] px-2 py-0.5 bg-white border border-tf-border rounded-md">
                              {tech}
                            </span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-tf-text-muted italic">Not mentioned in uploaded resume.</p>
                )}
              </div>

              {/* Complete Work Experience & Internships */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-tf-purple mb-2">
                  Work Experience & Internships
                </h4>
                {(activeResume.extractedData?.experience?.length > 0 || activeResume.extractedData?.internships?.length > 0) ? (
                  <div className="space-y-3">
                    {[
                      ...(activeResume.extractedData.experience || []).map((e) => ({ ...e, _isInternship: false })),
                      ...(activeResume.extractedData.internships || []).map((e) => ({ ...e, _isInternship: true })),
                    ].map((exp, i) => (
                      <div key={i} className="p-4 bg-tf-bg-primary rounded-xl border border-tf-border space-y-2">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-bold text-xs text-tf-text-primary">{exp.role}</span>
                            <span className="text-xs text-tf-text-muted">•</span>
                            <span className="text-xs font-semibold text-tf-text-secondary">{exp.company}</span>
                            <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold border ${
                              exp._isInternship || exp.employmentType?.toLowerCase().includes('intern')
                                ? 'bg-amber-50 text-amber-700 border-amber-200'
                                : 'bg-tf-soft-purple text-tf-purple border-tf-purple-border'
                            }`}>
                              {exp._isInternship ? 'Internship' : (exp.employmentType || 'Full-time')}
                            </span>
                          </div>
                          <span className="text-[11px] font-medium text-tf-text-muted">
                            {exp.duration || (exp.startDate ? `${exp.startDate} – ${exp.endDate || 'Present'}` : '')}
                          </span>
                        </div>

                        {/* Summary or Description */}
                        {(exp.summary || exp.description) && (
                          <p className="text-xs text-tf-text-secondary leading-relaxed">
                            {exp.summary || exp.description}
                          </p>
                        )}

                        {/* Responsibilities */}
                        {exp.responsibilities?.length > 0 && (
                          <div className="pt-1">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-tf-text-muted block mb-1">
                              Responsibilities & Activities
                            </span>
                            <ul className="list-disc list-inside space-y-1 text-xs text-tf-text-secondary">
                              {exp.responsibilities.map((r, ri) => (
                                <li key={ri}>{r}</li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {/* Highlights (if any) */}
                        {exp.highlights?.length > 0 && (!exp.responsibilities || exp.responsibilities.length === 0) && (
                          <ul className="list-disc list-inside space-y-1 text-xs text-tf-text-secondary">
                            {exp.highlights.map((h, hi) => (
                              <li key={hi}>{h}</li>
                            ))}
                          </ul>
                        )}

                        {/* Technologies Used */}
                        {exp.technologies?.length > 0 && (
                          <div className="flex flex-wrap gap-1 pt-1">
                            {exp.technologies.map((t) => (
                              <span key={t} className="text-[10px] px-2 py-0.5 bg-white border border-tf-border rounded-md text-tf-text-secondary">
                                {t}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-tf-text-muted italic">Not mentioned in uploaded resume.</p>
                )}
              </div>

              {/* Combined Certifications & Achievements Section */}
              <div className="p-4 bg-white rounded-xl border border-tf-border space-y-4">
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-tf-purple">
                    CERTIFICATIONS & ACHIEVEMENTS
                  </h4>
                  <p className="text-[11px] text-tf-text-secondary mt-0.5">
                    Verified qualifications, completed courses, and documented honors from the uploaded document.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-tf-border/60">
                  {/* Subsection A: Certifications & Qualifications */}
                  <div className="space-y-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-tf-text-primary flex items-center gap-1.5">
                      <Award className="w-3.5 h-3.5 text-tf-purple" />
                      Certifications & Professional Qualifications
                    </span>
                    {activeResume.extractedData?.certifications?.length > 0 ? (
                      <div className="space-y-2.5">
                        {activeResume.extractedData.certifications.map((c, i) => (
                          <div key={i} className="p-3.5 bg-tf-bg-primary rounded-xl border border-tf-border space-y-1.5">
                            <div className="flex items-start justify-between gap-2">
                              <p className="text-xs font-bold text-tf-text-primary">{c.name}</p>
                              {c.status && (
                                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0">
                                  ✓ {c.status}
                                </span>
                              )}
                            </div>
                            {c.issuer && (
                              <p className="text-[11px] text-tf-text-secondary flex items-center gap-1.5">
                                <Building className="w-3 h-3 text-tf-text-muted shrink-0" />
                                <span>{c.issuer}</span>
                              </p>
                            )}
                            <div className="flex items-center gap-2 text-[10px] text-tf-text-muted pt-1 border-t border-tf-border/50">
                              <span className="px-1.5 py-0.5 bg-white border border-tf-border rounded text-[10px] font-medium text-tf-purple">
                                {c.qualificationType || 'Professional Qualification'}
                              </span>
                              {c.year && <span>• Completed: {c.year}</span>}
                              {c.expiryDate && <span>• Expires: {c.expiryDate}</span>}
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-tf-text-muted italic p-3 bg-tf-bg-primary rounded-xl border border-dashed border-tf-border">
                        No certifications mentioned in uploaded resume.
                      </p>
                    )}
                  </div>

                  {/* Subsection B: Achievements */}
                  <div className="space-y-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-tf-text-primary flex items-center gap-1.5">
                      <Trophy className="w-3.5 h-3.5 text-amber-500" />
                      Achievements & Honors
                    </span>
                    {activeResume.extractedData?.achievements?.length > 0 ? (
                      <div className="space-y-2">
                        {activeResume.extractedData.achievements.map((a, i) => {
                          const isObj = typeof a === 'object' && a !== null;
                          const title = isObj ? (a.title || a.description) : a;
                          const org = isObj ? a.organization : '';
                          const date = isObj ? a.date : '';
                          return (
                            <div key={i} className="p-3 bg-tf-bg-primary rounded-xl border border-tf-border">
                              <p className="text-xs font-bold text-tf-text-primary flex items-start gap-1.5">
                                <span>🏆</span>
                                <span>{title}</span>
                              </p>
                              {(org || date) && (
                                <p className="text-[11px] text-tf-text-secondary mt-1 ml-5">
                                  {org} {date ? `• ${date}` : ''}
                                </p>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <p className="text-xs text-tf-text-muted italic p-3 bg-tf-bg-primary rounded-xl border border-dashed border-tf-border">
                        No achievements mentioned in uploaded resume.
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Additional Information (Languages, Availability, Work Preferences) */}
              {activeResume.extractedData?.additionalInfo && (
                activeResume.extractedData.additionalInfo.availability ||
                activeResume.extractedData.additionalInfo.workPreference ||
                activeResume.extractedData.additionalInfo.languages?.length > 0
              ) && (
                <div className="p-4 bg-tf-bg-primary rounded-xl border border-tf-border space-y-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-tf-purple">
                    Additional Information & Preferences
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-tf-text-secondary pt-1">
                    {activeResume.extractedData.additionalInfo.availability && (
                      <p>
                        <strong className="text-tf-text-primary">Availability:</strong> {activeResume.extractedData.additionalInfo.availability}
                      </p>
                    )}
                    {activeResume.extractedData.additionalInfo.workPreference && (
                      <p>
                        <strong className="text-tf-text-primary">Work Preference:</strong> {activeResume.extractedData.additionalInfo.workPreference}
                      </p>
                    )}
                    {activeResume.extractedData.additionalInfo.languages?.length > 0 && (
                      <p>
                        <strong className="text-tf-text-primary">Languages:</strong> {activeResume.extractedData.additionalInfo.languages.join(', ')}
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* ─── TAB 3: WEIGHTED ATS MATCHER (TRANSPARENT 7 CRITERIA) ───────────── */}
      {activeTab === 'ats_matching' && (
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-tf-border shadow-xs">
            <h3 className="text-base font-bold text-tf-text-primary">Transparent Weighted ATS Evaluation</h3>
            <p className="text-xs text-tf-text-secondary mt-1">
              Candidate resumes are evaluated against published roles using explicit weightings. AI scores do not trigger automatic rejections.
            </p>

            {/* Job Selector Dropdown */}
            <div className="mt-4 flex items-center gap-3">
              <span className="text-xs font-semibold text-tf-text-muted">Target Position:</span>
              <select
                value={selectedJobForAts?.id || ''}
                onChange={(e) => handleInspectAts(e.target.value)}
                className="px-3 py-2 rounded-xl border border-tf-border text-xs font-semibold bg-white text-tf-text-primary focus:border-tf-purple outline-none"
              >
                {recommendations.map((r) => (
                  <option key={r.job._id} value={r.job._id}>
                    {r.job.title} — {r.job.company}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {loading && !activeResume ? (
            <div className="p-12 text-center bg-white rounded-2xl border border-tf-border flex flex-col items-center justify-center space-y-3">
              <Loader2 className="w-8 h-8 text-tf-purple animate-spin" />
              <p className="text-xs font-semibold text-tf-text-secondary">Loading ATS matcher...</p>
            </div>
          ) : !activeResume ? (
            <div className="p-12 text-center bg-white rounded-2xl border border-tf-border">
              <Target className="w-10 h-10 text-tf-text-muted mx-auto mb-3" />
              <h3 className="text-sm font-bold text-tf-text-primary">No active resume for ATS evaluation</h3>
              <p className="text-xs text-tf-text-secondary mt-1">
                Upload a resume above to evaluate transparent weighted ATS scores against published roles.
              </p>
            </div>
          ) : atsLoading ? (
            <div className="p-12 text-center bg-white rounded-2xl border border-tf-border">
              <Loader2 className="w-8 h-8 text-tf-purple animate-spin mx-auto mb-2" />
              <p className="text-xs text-tf-text-secondary">Computing weighted criteria scores…</p>
            </div>
          ) : atsComparison && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Overall Score Dial */}
              <div className="p-6 bg-white rounded-2xl border border-tf-border shadow-xs text-center flex flex-col justify-between">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-tf-text-muted">
                    Overall Fit Score
                  </span>
                  <div className="text-5xl font-black text-tf-purple my-4">
                    {atsComparison.overallScore}%
                  </div>
                  <EligibilityBadge status={atsComparison.eligibility.status} />
                </div>
                <p className="text-xs text-tf-text-secondary italic mt-4">
                  "{atsComparison.explanation}"
                </p>
              </div>

              {/* 7 Breakdown Bars */}
              <div className="lg:col-span-2 p-6 bg-white rounded-2xl border border-tf-border shadow-xs space-y-3.5">
                <h4 className="text-sm font-bold text-tf-text-primary mb-3">Individual Criterion Breakdown</h4>

                {[
                  { label: 'Required Technical Skills', weight: '35%', score: atsComparison.criteriaScores.technicalSkills },
                  { label: 'Academic Education', weight: '15%', score: atsComparison.criteriaScores.education },
                  { label: 'Project Portfolio Depth', weight: '15%', score: atsComparison.criteriaScores.projects },
                  { label: 'Years of Experience', weight: '10%', score: atsComparison.criteriaScores.experience },
                  { label: 'Eligibility Requirements', weight: '15%', score: atsComparison.criteriaScores.eligibility },
                  { label: 'Certifications', weight: '5%', score: atsComparison.criteriaScores.certifications },
                  { label: 'Additional / Preferred Skills', weight: '5%', score: atsComparison.criteriaScores.additionalSkills },
                ].map((item, idx) => (
                  <div key={idx} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-semibold text-tf-text-primary">
                        {item.label} <span className="text-tf-text-muted font-normal">({item.weight})</span>
                      </span>
                      <span className="font-bold text-tf-purple">{item.score}%</span>
                    </div>
                    <div className="w-full h-2 bg-tf-bg-secondary rounded-full overflow-hidden">
                      <div
                        className="h-full bg-tf-purple rounded-full transition-all duration-800"
                        style={{ width: `${item.score}%` }}
                      />
                    </div>
                  </div>
                ))}

                {/* Skills Matched vs Not Evidenced */}
                <div className="pt-4 border-t border-tf-border grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <span className="text-[11px] font-bold text-emerald-700 block mb-1">
                      Matched Skills ({atsComparison.matchedSkills.length})
                    </span>
                    <div className="flex flex-wrap gap-1">
                      {atsComparison.matchedSkills.map((s) => (
                        <span key={s} className="text-[10px] px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 font-medium">
                          ✓ {s}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div>
                    <span className="text-[11px] font-bold text-amber-700 block mb-1">
                      Skills Not Evidenced ({atsComparison.missingSkills.length})
                    </span>
                    <div className="flex flex-wrap gap-1">
                      {atsComparison.missingSkills.map((s) => (
                        <span key={s} className="text-[10px] px-2 py-0.5 rounded bg-amber-50 text-amber-800 font-medium">
                          ? {s}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ─── TAB 4: SKILL GAP ANALYSIS & RECOMMENDED LEARNING ────────────────── */}
      {activeTab === 'skill_gaps' && (
        <div className="space-y-6">
          {/* Header Card with Source Transparency, Role Synchronizer, and Refresh Action */}
          <div className="bg-white p-6 rounded-2xl border border-tf-border shadow-xs space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1 flex-wrap">
                  <h3 className="text-base font-bold text-tf-text-primary">
                    AI Career Development Roadmap & Skill Gaps
                  </h3>
                  {skillGaps?._source === 'gemini' && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                      Live Gemini AI
                    </span>
                  )}
                  {skillGaps?._source === 'cached' && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-tf-soft-purple text-tf-purple border border-tf-purple-border">
                      Cached AI Roadmap
                    </span>
                  )}
                  {skillGaps?._source === 'historical' && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700 border border-slate-200">
                      Historical Analysis
                    </span>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={handleRefreshRoadmap}
                disabled={refreshingRoadmap}
                className="px-3.5 py-2 rounded-xl border border-tf-purple text-tf-purple hover:bg-tf-soft-purple text-xs font-bold transition-all inline-flex items-center gap-1.5 self-start sm:self-center flex-shrink-0 shadow-xs"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${refreshingRoadmap ? 'animate-spin' : ''}`} />
                <span>{refreshingRoadmap ? 'Analyzing with Gemini…' : 'Refresh AI Roadmap'}</span>
              </button>
            </div>

            {/* Target Role Selector & Missing Skill Counter */}
            {recommendations?.length > 0 && (
              <div className="pt-3 border-t border-tf-border/60 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs font-bold text-tf-text-secondary">Target Role for Skill Upgrading:</span>
                  <select
                    value={selectedJobForAts?.id || selectedJobForAts?._id || ''}
                    onChange={(e) => handleInspectAts(e.target.value)}
                    className="px-3 py-1.5 rounded-xl border border-tf-border text-xs font-bold bg-white text-tf-text-primary focus:border-tf-purple outline-none shadow-xs"
                  >
                    {recommendations.map((r) => (
                      <option key={r.job._id} value={r.job._id}>
                        {r.job.title} — {r.job.company}
                      </option>
                    ))}
                  </select>
                </div>
                {atsComparison && (
                  <div className="flex items-center gap-2 text-xs">
                    <span className="text-tf-text-muted">Missing Skills for Role:</span>
                    <span className="font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200">
                      {atsComparison.missingSkills?.length || 0} skills
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* If No Topics or Unavailable State */}
          {(!skillGaps || !skillGaps.recommendedLearningTopics || skillGaps.recommendedLearningTopics.length === 0) ? (
            <div className="p-12 text-center bg-white rounded-2xl border border-tf-border space-y-3">
              <Sparkles className="w-8 h-8 text-tf-purple mx-auto opacity-70" />
              <h4 className="text-sm font-bold text-tf-text-primary">AI Career Roadmap Not Yet Generated</h4>
              <p className="text-xs text-tf-text-secondary max-w-md mx-auto">
                {skillGaps?.message || 'Gemini career analysis is ready to evaluate your resume against active job opportunities. Click below to generate your personalized roadmap.'}
              </p>
              {activeResume ? (
                <button
                  type="button"
                  onClick={handleRefreshRoadmap}
                  disabled={refreshingRoadmap}
                  className="px-5 py-2.5 bg-tf-purple hover:bg-tf-purple-deep text-white text-xs font-bold rounded-xl transition-all inline-flex items-center gap-1.5 shadow-md"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>{refreshingRoadmap ? 'Analyzing with Gemini…' : 'Generate AI Career Roadmap'}</span>
                </button>
              ) : null}
            </div>
          ) : (
            <div className="space-y-6">
              {/* 1. RECOMMENDED LEARNING TOPICS */}
              <div className="bg-white p-6 rounded-2xl border border-tf-border shadow-xs space-y-4">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div>
                    <h4 className="text-sm font-bold text-tf-text-primary flex items-center gap-1.5">
                      <BookOpen className="w-4 h-4 text-tf-purple" />
                      1. Recommended Learning Topics
                    </h4>
                    <p className="text-xs text-tf-text-secondary mt-0.5">
                      Prioritized technical competencies tailored to your verified resume against active market requisitions.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3">
                  {skillGaps.recommendedLearningTopics.map((topic, i) => {
                    const isObj = typeof topic === 'object' && topic !== null;
                    const skillName = isObj ? topic.skill : topic;
                    const priority = isObj ? (topic.priorityBadge || (topic.category === 'essential' ? 'Essential' : topic.category === 'high_value' ? 'Recommended' : 'Optional')) : 'Recommended';
                    const categoryStyles = {
                      Essential: 'bg-rose-50 text-rose-700 border-rose-200',
                      Recommended: 'bg-tf-soft-purple text-tf-purple border-tf-purple-border',
                      Optional: 'bg-blue-50 text-blue-700 border-blue-200',
                    }[priority] || 'bg-tf-soft-purple text-tf-purple border-tf-purple-border';

                    const shortExplanation = isObj
                      ? (topic.shortExplanation || topic.whyRecommended || `Strengthen your technical foundation by mastering ${skillName} architecture and industry best practices.`)
                      : `Strengthen your competency in ${skillName}.`;

                    const targetRoles = isObj && topic.targetJobRoles?.length > 0
                      ? (Array.isArray(topic.targetJobRoles) ? topic.targetJobRoles.join(' · ') : topic.targetJobRoles)
                      : (isObj && topic.requiredOrPreferred ? topic.requiredOrPreferred : 'Full Stack Developer · Software Engineer');

                    const isExpanded = !!expandedTopics[i];

                    return (
                      <div key={i} className="p-4 bg-tf-bg-primary rounded-xl border border-tf-border transition-all">
                        {/* Compact Default View */}
                        <div className="space-y-2">
                          <div className="flex items-start sm:items-center justify-between gap-2 flex-wrap">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-bold text-sm text-tf-text-primary">{skillName}</span>
                              <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold border ${categoryStyles}`}>
                                {priority}
                              </span>
                            </div>
                            <span className="text-[11px] font-medium text-tf-text-muted">
                              Relevant to: <strong className="text-tf-text-secondary font-semibold">{targetRoles}</strong>
                            </span>
                          </div>

                          <p className="text-xs text-tf-text-secondary leading-relaxed">
                            {shortExplanation}
                          </p>

                          <div className="pt-2 flex justify-end">
                            <button
                              type="button"
                              onClick={() => toggleTopicExpand(i)}
                              className="text-xs font-bold text-tf-purple hover:text-tf-purple-deep inline-flex items-center gap-1 py-1 px-2.5 rounded-lg hover:bg-white border border-transparent hover:border-tf-border transition-all"
                            >
                              <span>{isExpanded ? 'Hide Details' : 'View Learning Details'}</span>
                              {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                            </button>
                          </div>
                        </div>

                        {/* Expanded Detailed View */}
                        {isExpanded && isObj && (
                          <div className="mt-3 pt-3 border-t border-tf-border/60 space-y-3">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                              {topic.whatCandidateKnows && (
                                <div className="p-3 bg-white rounded-lg border border-tf-border space-y-1">
                                  <span className="text-[10px] uppercase font-bold text-emerald-700 block">
                                    ✓ Demonstrated Foundation
                                  </span>
                                  <p className="text-tf-text-secondary leading-relaxed">{topic.whatCandidateKnows}</p>
                                </div>
                              )}
                              {topic.whatKnowledgeIsMissing && (
                                <div className="p-3 bg-white rounded-lg border border-tf-border space-y-1">
                                  <span className="text-[10px] uppercase font-bold text-amber-700 block">
                                    ? Target Knowledge Gap
                                  </span>
                                  <p className="text-tf-text-secondary leading-relaxed">{topic.whatKnowledgeIsMissing}</p>
                                </div>
                              )}
                            </div>

                            {(topic.suggestedSequence || topic.learningSequence) && (
                              <div className="p-2.5 bg-white rounded-lg border border-tf-border text-xs">
                                <span className="text-[10px] font-bold text-tf-text-muted uppercase tracking-wider block mb-0.5">
                                  Suggested Sequence:
                                </span>
                                <p className="font-mono text-[11px] text-tf-purple">
                                  {topic.suggestedSequence || topic.learningSequence}
                                </p>
                              </div>
                            )}

                            {(topic.impactOnReadiness || topic.impactOnEligibility) && (
                              <p className="text-[11px] text-tf-text-muted italic px-1">
                                <strong className="text-tf-text-secondary not-italic">Impact on Readiness:</strong>{' '}
                                {topic.impactOnReadiness || topic.impactOnEligibility}
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 2. SUGGESTED PORTFOLIO PROJECTS */}
              {skillGaps.suggestedProjects?.length > 0 && (
                <div className="bg-white p-6 rounded-2xl border border-tf-border shadow-xs space-y-4">
                  <div>
                    <h4 className="text-sm font-bold text-tf-text-primary flex items-center gap-1.5">
                      <Code className="w-4 h-4 text-tf-purple" />
                      2. Suggested Portfolio Projects
                    </h4>
                    <p className="text-xs text-tf-text-secondary mt-0.5">
                      Targeted project proposals to apply and demonstrate your new skills alongside existing capabilities.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 gap-3">
                    {skillGaps.suggestedProjects.map((proj, i) => {
                      const isObj = typeof proj === 'object' && proj !== null;
                      const title = isObj ? proj.title : proj;
                      const difficulty = isObj ? (proj.difficulty || 'Intermediate') : 'Intermediate';
                      const isExpanded = !!expandedProjects[i];
                      const shortDesc = isObj ? (proj.shortDescription || proj.description) : '';

                      return (
                        <div key={i} className="p-4 bg-tf-bg-primary rounded-xl border border-tf-border transition-all">
                          {/* Compact Default View */}
                          <div className="space-y-2">
                            <div className="flex items-center justify-between gap-2 flex-wrap">
                              <span className="font-bold text-sm text-tf-text-primary flex items-center gap-1.5">
                                <span>🚀</span>
                                <span>{title}</span>
                              </span>
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white text-tf-purple border border-tf-purple-border">
                                {difficulty}
                              </span>
                            </div>

                            {shortDesc && (
                              <p className="text-xs text-tf-text-secondary leading-relaxed">
                                {shortDesc}
                              </p>
                            )}

                            {isObj && proj.technologiesRequired?.length > 0 && (
                              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                                <span className="text-[10px] font-bold uppercase tracking-wider text-tf-text-muted mr-1">
                                  Technologies:
                                </span>
                                {proj.technologiesRequired.map((t) => (
                                  <span key={t} className="text-[10px] px-2 py-0.5 bg-white border border-tf-border rounded-md font-semibold text-tf-purple">
                                    {t}
                                  </span>
                                ))}
                              </div>
                            )}

                            <div className="pt-2 flex justify-end">
                              <button
                                type="button"
                                onClick={() => toggleProjectExpand(i)}
                                className="text-xs font-bold text-tf-purple hover:text-tf-purple-deep inline-flex items-center gap-1 py-1 px-2.5 rounded-lg hover:bg-white border border-transparent hover:border-tf-border transition-all"
                              >
                                <span>{isExpanded ? 'Hide Details' : 'View Project Details'}</span>
                                {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                              </button>
                            </div>
                          </div>

                          {/* Expanded Detailed View */}
                          {isExpanded && isObj && (
                            <div className="mt-3 pt-3 border-t border-tf-border/60 space-y-2.5 text-xs">
                              {proj.problemSolved && (
                                <div className="p-3 bg-white rounded-lg border border-tf-border">
                                  <strong className="text-tf-text-primary block mb-0.5">Problem Statement:</strong>
                                  <p className="text-tf-text-secondary leading-relaxed">{proj.problemSolved}</p>
                                </div>
                              )}

                              {proj.mainFeatures?.length > 0 && (
                                <div className="p-3 bg-white rounded-lg border border-tf-border">
                                  <strong className="text-tf-text-primary block mb-1">Key Features:</strong>
                                  <ul className="list-disc list-inside space-y-1 text-tf-text-secondary">
                                    {proj.mainFeatures.map((f, fi) => (
                                      <li key={fi}>{f}</li>
                                    ))}
                                  </ul>
                                </div>
                              )}

                              {proj.implementationApproach && (
                                <div className="p-3 bg-white rounded-lg border border-tf-border">
                                  <strong className="text-tf-text-primary block mb-0.5">Implementation Approach:</strong>
                                  <p className="text-tf-text-secondary leading-relaxed">{proj.implementationApproach}</p>
                                </div>
                              )}

                              {(proj.skillsDeveloped || proj.additionalSkillsDeveloped) && (
                                <p className="text-tf-text-secondary">
                                  <strong className="text-tf-text-primary">Skills Developed:</strong>{' '}
                                  {proj.skillsDeveloped || proj.additionalSkillsDeveloped}
                                </p>
                              )}

                              {proj.relevance && (
                                <p className="text-emerald-700 italic">
                                  <strong className="not-italic">Relevance to Skill Gaps:</strong> {proj.relevance}
                                </p>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* 3. CURATED LEARNING RESOURCES & DOCUMENTATION */}
              <div className="bg-white p-6 rounded-2xl border border-tf-border shadow-xs space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h4 className="text-sm font-bold text-tf-text-primary flex items-center gap-1.5">
                      <ExternalLink className="w-4 h-4 text-tf-purple" />
                      3. Curated Learning Resources & Documentation
                    </h4>
                    <p className="text-xs text-tf-text-secondary mt-0.5">
                      {selectedJobForAts ? (
                        <>
                          Official documentation and authoritative learning paths specifically targeting your missing skills for{' '}
                          <strong className="text-tf-text-primary">{selectedJobForAts.title}</strong> ({selectedJobForAts.company}).
                        </>
                      ) : (
                        'Authoritative documentation and official learning paths directly corresponding to your missing skills.'
                      )}
                    </p>
                  </div>
                  {selectedJobForAts && (
                    <span className="text-[10px] font-bold px-2.5 py-1 bg-tf-soft-purple text-tf-purple rounded-lg border border-tf-purple-border self-start sm:self-center shrink-0">
                      Target: {selectedJobForAts.title}
                    </span>
                  )}
                </div>

                {curatedResources.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {curatedResources.map((res, i) => {
                      const targetUrl = res.url || 'https://developer.mozilla.org/';
                      const shortOutcome = res.shortOutcome || res.whatCandidateWillLearn;
                      const whyAddressesGap = res.whyAddressesGap || res.whyRecommended || res.gapAddressed;

                      return (
                        <div
                          key={i}
                          className="p-4 rounded-xl border border-tf-border bg-tf-bg-primary/50 hover:bg-white hover:border-tf-purple-border transition-all flex flex-col justify-between space-y-3"
                        >
                          <div className="space-y-2">
                            <div className="flex items-center justify-between gap-1 flex-wrap">
                              <span className="text-[10px] font-bold uppercase tracking-wider text-tf-purple bg-white px-2 py-0.5 rounded border border-tf-border">
                                {res.skill}
                              </span>
                              {res.provider && (
                                <span className="text-[10px] font-medium text-tf-text-muted">
                                  {res.provider}
                                </span>
                              )}
                            </div>

                            <p className="text-xs font-bold text-tf-text-primary line-clamp-2">
                              {res.title || `${res.skill} Official Documentation`}
                            </p>

                            {shortOutcome && (
                              <p className="text-[11px] text-tf-text-secondary leading-relaxed">
                                {shortOutcome}
                              </p>
                            )}

                            {whyAddressesGap && (
                              <p className="text-[10px] text-tf-text-muted italic">
                                {whyAddressesGap}
                              </p>
                            )}
                          </div>

                          <div className="pt-2 border-t border-tf-border/50">
                            <a
                              href={targetUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-xs font-bold text-tf-purple hover:text-tf-purple-deep inline-flex items-center gap-1 group"
                            >
                              <span>Open Resource</span>
                              <ExternalLink className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                            </a>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="p-6 text-center bg-emerald-50/50 rounded-xl border border-emerald-200">
                    <CheckCircle2 className="w-6 h-6 text-emerald-600 mx-auto mb-1.5" />
                    <p className="text-xs font-bold text-emerald-800">
                      Complete Skill Alignment
                    </p>
                    <p className="text-[11px] text-emerald-700 mt-0.5">
                      Your uploaded resume already demonstrates all key required skills for {selectedJobForAts?.title || 'this role'}!
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ─── TAB 5: JOB RECOMMENDATIONS ─────────────────────────────── */}
      {activeTab === 'recommendations' && (
        <div className="space-y-4">
          <div className="bg-white p-6 rounded-2xl border border-tf-border shadow-xs">
            <h3 className="text-base font-bold text-tf-text-primary">Job Matches</h3>
            <p className="text-xs text-tf-text-secondary mt-1">
              Discover opportunities that match your skills, experience and career goals.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4">
            {recommendations.map((item) => (
              <div
                key={item.job._id}
                className="p-6 bg-white rounded-2xl border border-tf-border hover:border-tf-purple-border hover:shadow-md transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-tf-purple">{item.job.company}</span>
                    <span className="text-xs text-tf-text-disabled">•</span>
                    <span className="text-xs text-tf-text-muted">{item.job.department}</span>
                  </div>
                  <h4 className="text-base font-bold text-tf-text-primary mt-0.5">{item.job.title}</h4>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-tf-text-secondary mt-2">
                    <span>{item.job.location?.city} ({item.job.workMode})</span>
                    <span>•</span>
                    <span>₹{item.job.salary?.min} - {item.job.salary?.max} {item.job.salary?.period}</span>
                    <span>•</span>
                    <span className="text-tf-text-muted">
                      Closes: {new Date(item.job.closingDate).toLocaleDateString()}
                    </span>
                  </div>
                  {item.missingSkills?.length > 0 && (
                    <p className="text-[11px] text-amber-700 mt-2">
                      Missing skills: {item.missingSkills.join(', ')}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <span className="text-xs font-black text-tf-purple bg-tf-soft-purple px-2.5 py-1 rounded-lg">
                      {item.matchScore}% Match
                    </span>
                    <div className="mt-1">
                      <EligibilityBadge status={item.eligibility?.status} />
                    </div>
                  </div>

                  {item.eligibility?.status === 'Not Eligible' ? (
                    <button
                      disabled
                      title="You do not meet the eligibility requirements"
                      className="px-4 py-2 bg-gray-100 text-gray-400 text-xs font-semibold rounded-xl cursor-not-allowed"
                    >
                      Not Eligible
                    </button>
                  ) : (
                    <button
                      onClick={() => handleApply(item.job._id)}
                      className="px-4 py-2 bg-tf-purple hover:bg-tf-purple-deep text-white text-xs font-bold rounded-xl shadow"
                    >
                      Apply Now
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ─── TAB 6: RESUME VERSION MANAGEMENT ────────────────────────────────── */}
      {activeTab === 'versions' && (
        <div className="space-y-4">
          <div className="bg-white p-6 rounded-2xl border border-tf-border shadow-xs">
            <h3 className="text-base font-bold text-tf-text-primary">Resume Version Management</h3>
            <p className="text-xs text-tf-text-secondary mt-1">
              Maintain analysis history and toggle which resume version is submitted with applications.
            </p>
          </div>

          {loading && versions.length === 0 ? (
            <div className="p-12 text-center bg-white rounded-2xl border border-tf-border flex flex-col items-center justify-center space-y-3">
              <Loader2 className="w-8 h-8 text-tf-purple animate-spin" />
              <p className="text-xs font-semibold text-tf-text-secondary">Loading resume version history...</p>
            </div>
          ) : versions.length === 0 ? (
            <div className="p-12 text-center bg-white rounded-2xl border border-tf-border">
              <History className="w-10 h-10 text-tf-text-muted mx-auto mb-3" />
              <h3 className="text-sm font-bold text-tf-text-primary">No resume versions found</h3>
              <p className="text-xs text-tf-text-secondary mt-1">
                Upload your resume above to create your first resume version and unlock AI analysis.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3">
              {versions.map((ver) => (
                <div
                  key={ver._id}
                  className={`p-4 bg-white rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                    ver.isActiveVersion ? 'border-tf-purple ring-2 ring-tf-purple/10' : 'border-tf-border'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-xs ${
                        ver.isActiveVersion ? 'bg-tf-purple text-white' : 'bg-tf-bg-secondary text-tf-text-muted'
                      }`}
                    >
                      v{ver.version}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-xs text-tf-text-primary">{ver.originalFileName}</span>
                        {ver.isActiveVersion && (
                          <span className="px-2 py-0.2 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold">
                            Active Version
                          </span>
                        )}
                      </div>
                      <p className="text-[10px] text-tf-text-muted mt-0.5">
                        Uploaded on {new Date(ver.createdAt).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' })} • {Math.round(ver.fileSize / 1024)} KB • Readiness Score:{' '}
                        {ver.analysis?.careerReadinessScore || 75}%
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-end sm:self-auto flex-wrap">
                    <button
                      type="button"
                      onClick={() => handlePreviewResume(ver._id)}
                      className="px-2.5 py-1.5 border border-tf-border hover:bg-tf-bg-secondary rounded-xl text-xs font-semibold text-tf-text-primary flex items-center gap-1 transition-colors"
                      title="Open document in browser"
                    >
                      <Eye className="w-3.5 h-3.5 text-tf-purple" />
                      <span>Preview</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDownloadResume(ver._id, ver.originalFileName)}
                      className="px-2.5 py-1.5 border border-tf-border hover:bg-tf-bg-secondary rounded-xl text-xs font-semibold text-tf-text-primary flex items-center gap-1 transition-colors"
                      title="Download document file"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleInspectVersion(ver._id)}
                      className="px-2.5 py-1.5 bg-tf-soft-purple text-tf-purple hover:bg-tf-purple hover:text-white rounded-xl text-xs font-semibold flex items-center gap-1 transition-colors"
                      title="View stored AI analysis for this version"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>View Analysis</span>
                    </button>

                    {!ver.isActiveVersion && (
                      <button
                        type="button"
                        onClick={() => handleActivateVersion(ver._id)}
                        className="px-3 py-1.5 border border-tf-purple text-tf-purple hover:bg-tf-soft-purple text-xs font-bold rounded-xl transition-colors"
                      >
                        Make Active
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => handlePromptDelete(ver)}
                      className="px-2.5 py-1.5 border border-red-200 hover:bg-red-50 text-red-600 rounded-xl text-xs font-semibold flex items-center gap-1 transition-colors"
                      title="Delete this resume version"
                    >
                      <Trash2 className="w-3.5 h-3.5 text-red-500" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ─── DELETE RESUME CONFIRMATION MODAL ───────────────────────── */}
      <AnimatePresence>
        {isDeleteModalOpen && resumeToDelete && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              transition={{ duration: 0.15 }}
              className="bg-white rounded-2xl border border-tf-border max-w-md w-full p-6 shadow-2xl space-y-4"
            >
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-red-50 text-red-600 flex items-center justify-center shrink-0 border border-red-100">
                  <Trash2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-tf-text-primary">Delete Resume?</h3>
                  <p className="text-xs text-tf-text-secondary mt-1 leading-relaxed">
                    Are you sure you want to delete <strong className="text-tf-text-primary">"{resumeToDelete.originalFileName}"</strong>?
                  </p>
                </div>
              </div>

              <p className="text-xs text-tf-text-muted bg-tf-bg-secondary p-3 rounded-xl border border-tf-border/80 leading-relaxed">
                This action will remove this resume from your resume collection. Existing applications submitted using this resume will remain unaffected.
              </p>

              {/* Active Resume Specific Guidance */}
              {resumeToDelete.isActiveVersion && (
                <>
                  {versions.filter((v) => v._id !== resumeToDelete._id).length > 0 ? (
                    <div className="p-3.5 rounded-xl bg-purple-50/70 border border-purple-200 space-y-2">
                      <p className="text-xs font-bold text-purple-900 flex items-center gap-1.5">
                        <AlertCircle className="w-4 h-4 text-purple-600 shrink-0" />
                        Active Resume Notice
                      </p>
                      <p className="text-[11px] text-purple-800 leading-normal">
                        This is currently your active resume. Select another resume from your collection to become your new active version:
                      </p>
                      <select
                        value={selectedNewActiveId}
                        onChange={(e) => setSelectedNewActiveId(e.target.value)}
                        className="w-full px-3 py-1.5 bg-white border border-purple-200 rounded-lg text-xs font-medium text-tf-text-primary focus:outline-none focus:ring-1 focus:ring-tf-purple"
                      >
                        {versions
                          .filter((v) => v._id !== resumeToDelete._id)
                          .map((v) => (
                            <option key={v._id} value={v._id}>
                              v{v.version} — {v.originalFileName} ({Math.round(v.fileSize / 1024)} KB)
                            </option>
                          ))}
                      </select>
                    </div>
                  ) : (
                    <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 space-y-1">
                      <p className="text-xs font-bold text-amber-900 flex items-center gap-1.5">
                        <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                        Only Uploaded Resume
                      </p>
                      <p className="text-[11px] text-amber-800 leading-normal">
                        This is your only uploaded resume. Deleting it will leave your profile with no active resume until you upload a new document.
                      </p>
                    </div>
                  )}
                </>
              )}

              <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-tf-border/60">
                <button
                  type="button"
                  onClick={handleCancelDelete}
                  disabled={deletingResume}
                  className="px-4 py-2 rounded-xl border border-tf-border text-xs font-semibold text-tf-text-secondary hover:text-tf-text-primary hover:bg-tf-bg-secondary transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmDelete}
                  disabled={deletingResume}
                  className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 disabled:opacity-50"
                >
                  {deletingResume ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Deleting…</span>
                    </>
                  ) : (
                    <>
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete Resume</span>
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function EligibilityBadge({ status }) {
  if (status === 'Eligible') {
    return (
      <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200 inline-flex items-center gap-1">
        <ShieldCheck className="w-3 h-3" /> Eligible
      </span>
    );
  }
  if (status === 'Not Eligible') {
    return (
      <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-red-50 text-red-700 border border-red-200 inline-flex items-center gap-1">
        <AlertCircle className="w-3 h-3" /> Ineligible
      </span>
    );
  }
  return (
    <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-amber-50 text-amber-700 border border-amber-200 inline-flex items-center gap-1">
      <HelpCircle className="w-3 h-3" /> Info Missing
    </span>
  );
}
