import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FileText,
  Upload,
  Download,
  Eye,
  CheckCircle2,
  AlertCircle,
  Clock,
  Sparkles,
  Loader2,
  Trash2,
  Layers,
  ShieldCheck,
  Check,
  Target,
  X,
  FileCheck2,
  GraduationCap,
  Briefcase,
} from 'lucide-react';
import { candidateService } from '../../services/candidateService';
import { authService } from '../../services/api';
import { useToast } from '../../components/ui/Toast';

export default function EmployeeResumePage() {
  const { addToast } = useToast();
  const fileInputRef = useRef(null);

  const [loading, setLoading] = useState(true);
  const [activeResume, setActiveResume] = useState(null);
  const [resumeVersions, setResumeVersions] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [previewModalOpen, setPreviewModalOpen] = useState(false);
  const [selectedResumeForPreview, setSelectedResumeForPreview] = useState(null);

  useEffect(() => {
    fetchResumes();
  }, []);

  const fetchResumes = async () => {
    try {
      setLoading(true);
      const [activeRes, versionsRes] = await Promise.allSettled([
        candidateService.getActiveResume(),
        candidateService.getResumeVersions(),
      ]);

      if (activeRes.status === 'fulfilled' && activeRes.value.data?.resume) {
        setActiveResume(activeRes.value.data.resume);
      } else {
        setActiveResume(null);
      }

      if (versionsRes.status === 'fulfilled' && versionsRes.value.data?.versions) {
        setResumeVersions(versionsRes.value.data.versions);
      } else {
        setResumeVersions([]);
      }
    } catch (err) {
      console.warn('Error fetching resumes:', err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'].includes(file.type) && !file.name.match(/\.(pdf|doc|docx)$/i)) {
      addToast('Please upload a PDF or Word document (.pdf, .docx, .doc)', 'error');
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      addToast('File size must be under 10MB', 'error');
      return;
    }

    const formData = new FormData();
    formData.append('resume', file);

    try {
      setUploading(true);
      const res = await candidateService.uploadResume(formData);
      if (res.data?.success) {
        addToast('Resume uploaded & parsed with Gemini AI! Profile & skill radar updated.', 'success');
        fetchResumes();
        // Refresh session profile
        try {
          const meRes = await authService.getMe();
          if (meRes.data?.user) {
            localStorage.setItem('talentflow_user', JSON.stringify(meRes.data.user));
          }
        } catch (_) {}
      }
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to upload and parse resume.', 'error');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleSetActive = async (resumeId, version) => {
    try {
      const res = await candidateService.setActiveResume(resumeId);
      if (res.data?.success) {
        addToast(`Version ${version} is now your active resume.`, 'success');
        fetchResumes();
        try {
          const meRes = await authService.getMe();
          if (meRes.data?.user) {
            localStorage.setItem('talentflow_user', JSON.stringify(meRes.data.user));
          }
        } catch (_) {}
      }
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to set active resume.', 'error');
    }
  };

  const handleDelete = async (resumeId, version) => {
    if (!window.confirm(`Delete resume Version ${version}? This cannot be undone.`)) return;
    try {
      await candidateService.deleteResume(resumeId);
      addToast(`Version ${version} removed.`, 'info');
      fetchResumes();
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to delete resume.', 'error');
    }
  };

  const handleDownload = async (resume) => {
    try {
      await candidateService.downloadResume(resume._id, resume.originalFileName);
    } catch (err) {
      addToast('Failed to download resume file.', 'error');
    }
  };

  const handleOpenPreview = (resume) => {
    setSelectedResumeForPreview(resume);
    setPreviewModalOpen(true);
  };

  const extractedData = activeResume?.extractedData || {};
  const skills = extractedData.skills || [];

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-16">
      {/* ─── HEADER ───────────────────────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-tf-border shadow-xs">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[10px] font-black uppercase tracking-wider text-tf-purple bg-tf-soft-purple px-2 py-0.5 rounded-full flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-tf-purple" /> Gemini AI Resume Intelligence
            </span>
            <span className="text-xs text-tf-text-muted">•</span>
            <span className="text-xs font-semibold text-tf-text-secondary">Skills & Evidence Sync</span>
          </div>
          <h1 className="text-2xl font-black text-tf-text-primary">My Resume & Evidence</h1>
          <p className="text-xs text-tf-text-secondary mt-0.5">
            Upload your professional resume. AI automatically extracts verified competencies to refresh your Skill Radar, Development Matrix, and Career Mentor.
          </p>
        </div>

        <div className="shrink-0">
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.doc,.docx"
            onChange={handleFileUpload}
            className="hidden"
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            className="px-5 py-2.5 bg-tf-purple hover:bg-tf-purple-deep text-white rounded-xl text-xs font-bold shadow-md hover:shadow-lg transition flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {uploading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Parsing with AI...</span>
              </>
            ) : (
              <>
                <Upload className="w-4 h-4" />
                <span>Upload New Resume</span>
              </>
            )}
          </button>
        </div>
      </div>

      {loading ? (
        <div className="min-h-[40vh] flex flex-col items-center justify-center space-y-3">
          <Loader2 className="w-8 h-8 text-tf-purple animate-spin" />
          <p className="text-xs font-semibold text-tf-text-secondary">Loading resume records...</p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* ─── ACTIVE RESUME SNAPSHOT CARD ──────────────────────────────────── */}
          {activeResume ? (
            <div className="bg-white p-6 rounded-2xl border border-tf-border shadow-xs space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-tf-border">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl bg-tf-soft-purple text-tf-purple flex items-center justify-center border border-tf-purple-border">
                    <FileText className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-sm text-tf-text-primary">{activeResume.originalFileName}</h3>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase bg-emerald-50 text-emerald-700 border border-emerald-200">
                        Active (v{activeResume.version})
                      </span>
                    </div>
                    <span className="text-[11px] text-tf-text-muted">
                      Uploaded {new Date(activeResume.createdAt).toLocaleDateString()} • {Math.round((activeResume.fileSize || 0) / 1024)} KB
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleOpenPreview(activeResume)}
                    className="px-3 py-1.5 bg-white border border-tf-border hover:bg-tf-bg-secondary text-tf-text-primary rounded-xl text-xs font-bold transition flex items-center gap-1.5"
                  >
                    <Eye className="w-3.5 h-3.5 text-tf-purple" />
                    <span>Preview Document</span>
                  </button>
                  <button
                    onClick={() => handleDownload(activeResume)}
                    className="px-3 py-1.5 bg-white border border-tf-border hover:bg-tf-bg-secondary text-tf-text-primary rounded-xl text-xs font-bold transition flex items-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Download</span>
                  </button>
                </div>
              </div>

              {/* Extracted Insights Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 rounded-xl bg-tf-bg-secondary/50 border border-tf-border/60 space-y-1">
                  <span className="text-[10px] uppercase font-bold text-tf-text-muted flex items-center gap-1">
                    <Briefcase className="w-3 h-3 text-tf-purple" /> Experience Evidenced
                  </span>
                  <p className="text-base font-black text-tf-text-primary">
                    {extractedData.experienceYears ? `${extractedData.experienceYears} Years` : 'Evidenced in Resume'}
                  </p>
                  <span className="text-[11px] text-tf-text-muted">
                    {extractedData.experience?.[0]?.title ? `${extractedData.experience[0].title} (${extractedData.experience[0].company || ''})` : 'Professional career timeline'}
                  </span>
                </div>

                <div className="p-4 rounded-xl bg-tf-bg-secondary/50 border border-tf-border/60 space-y-1">
                  <span className="text-[10px] uppercase font-bold text-tf-text-muted flex items-center gap-1">
                    <GraduationCap className="w-3 h-3 text-tf-purple" /> Academic Foundation
                  </span>
                  <p className="text-base font-black text-tf-text-primary truncate">
                    {extractedData.education?.[0]?.degree || 'Higher Education'}
                  </p>
                  <span className="text-[11px] text-tf-text-muted truncate block">
                    {extractedData.education?.[0]?.institution || 'Institution evidenced'}
                  </span>
                </div>

                <div className="p-4 rounded-xl bg-tf-bg-secondary/50 border border-tf-border/60 space-y-1">
                  <span className="text-[10px] uppercase font-bold text-tf-text-muted flex items-center gap-1">
                    <Target className="w-3 h-3 text-tf-purple" /> Parsed Competencies
                  </span>
                  <p className="text-base font-black text-tf-text-primary">
                    {skills.length} Technical Skills
                  </p>
                  <span className="text-[11px] text-tf-text-muted">
                    Inferred via Gemini NLP parsing
                  </span>
                </div>
              </div>

              {/* Extracted Skills Chips */}
              <div className="space-y-2 pt-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-tf-text-secondary uppercase tracking-wider">
                    Evidenced Skills ({skills.length})
                  </span>
                  <span className="text-[11px] text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded font-bold border border-emerald-200">
                    ✓ Synced to Dynamic Radar
                  </span>
                </div>
                <div className="flex flex-wrap gap-2 p-3 bg-tf-bg-secondary/40 rounded-xl border border-tf-border/60 min-h-[50px]">
                  {skills.length > 0 ? (
                    skills.map((skill) => (
                      <span
                        key={skill}
                        className="px-2.5 py-1 rounded-lg bg-white border border-tf-border text-xs font-bold text-tf-text-primary flex items-center gap-1 shadow-2xs"
                      >
                        <Check className="w-3 h-3 text-tf-purple" />
                        <span>{skill}</span>
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-tf-text-muted italic">No specific skill tags extracted.</span>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="p-8 text-center bg-white rounded-2xl border-2 border-dashed border-tf-border space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-tf-soft-purple text-tf-purple flex items-center justify-center mx-auto shadow-inner">
                <Upload className="w-7 h-7" />
              </div>
              <div>
                <h3 className="text-base font-bold text-tf-text-primary">No Active Resume Uploaded</h3>
                <p className="text-xs text-tf-text-secondary max-w-md mx-auto mt-1 leading-relaxed">
                  Upload your PDF or Word resume to automatically extract your skills, populate the Dynamic Skill Radar, and tailor the Gemini AI career mentor.
                </p>
              </div>
              <button
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                className="px-5 py-2.5 bg-tf-purple text-white rounded-xl text-xs font-bold inline-flex items-center gap-2 shadow-md hover:bg-tf-purple-deep transition"
              >
                <Upload className="w-4 h-4" />
                <span>Upload Resume</span>
              </button>
            </div>
          )}

          {/* ─── RESUME VERSION HISTORY TABLE ─────────────────────────────────── */}
          {resumeVersions.length > 0 && (
            <div className="bg-white p-6 rounded-2xl border border-tf-border shadow-xs space-y-4">
              <div className="flex items-center gap-2 pb-3 border-b border-tf-border">
                <Layers className="w-4 h-4 text-tf-purple" />
                <h2 className="text-sm font-bold text-tf-text-primary uppercase tracking-wider">
                  Resume Version History ({resumeVersions.length})
                </h2>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-tf-border text-tf-text-muted uppercase text-[10px] font-bold">
                      <th className="py-2.5 px-3">Version</th>
                      <th className="py-2.5 px-3">Document Name</th>
                      <th className="py-2.5 px-3">Upload Date</th>
                      <th className="py-2.5 px-3">Skills Parsed</th>
                      <th className="py-2.5 px-3">Status</th>
                      <th className="py-2.5 px-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-tf-border/60">
                    {resumeVersions.map((v) => {
                      const isActive = v.isActiveVersion || activeResume?._id === v._id;
                      return (
                        <tr key={v._id} className="hover:bg-tf-bg-secondary/40 transition-colors">
                          <td className="py-3 px-3 font-mono font-bold text-tf-purple">
                            v{v.version}
                          </td>
                          <td className="py-3 px-3 font-semibold text-tf-text-primary">
                            {v.originalFileName}
                          </td>
                          <td className="py-3 px-3 text-tf-text-muted">
                            {new Date(v.createdAt).toLocaleDateString()}
                          </td>
                          <td className="py-3 px-3 text-tf-text-secondary font-medium">
                            {v.extractedData?.skills?.length || 0} skills
                          </td>
                          <td className="py-3 px-3">
                            {isActive ? (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase bg-emerald-50 text-emerald-700 border border-emerald-200 inline-flex items-center gap-1">
                                <CheckCircle2 className="w-3 h-3" /> Active
                              </span>
                            ) : (
                              <span className="text-[10px] text-tf-text-muted font-bold">Archived</span>
                            )}
                          </td>
                          <td className="py-3 px-3 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              {!isActive && (
                                <button
                                  type="button"
                                  onClick={() => handleSetActive(v._id, v.version)}
                                  className="px-2.5 py-1 bg-tf-soft-purple text-tf-purple hover:bg-tf-purple hover:text-white rounded-lg text-[11px] font-bold transition"
                                  title="Set this version as your active resume"
                                >
                                  Make Active
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => handleOpenPreview(v)}
                                className="p-1.5 text-tf-text-secondary hover:text-tf-purple hover:bg-tf-bg-secondary rounded-lg transition"
                                title="Preview document"
                              >
                                <Eye className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDownload(v)}
                                className="p-1.5 text-tf-text-secondary hover:text-emerald-600 hover:bg-tf-bg-secondary rounded-lg transition"
                                title="Download file"
                              >
                                <Download className="w-4 h-4" />
                              </button>
                              {!isActive && (
                                <button
                                  type="button"
                                  onClick={() => handleDelete(v._id, v.version)}
                                  className="p-1.5 text-tf-text-secondary hover:text-rose-600 hover:bg-tf-bg-secondary rounded-lg transition"
                                  title="Delete version"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ─── RESUME PREVIEW MODAL ────────────────────────────────────────────── */}
      <AnimatePresence>
        {previewModalOpen && selectedResumeForPreview && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] flex flex-col shadow-2xl border border-tf-border overflow-hidden"
            >
              <div className="p-4 border-b border-tf-border flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <FileText className="w-5 h-5 text-tf-purple" />
                  <h3 className="font-bold text-sm text-tf-text-primary">
                    {selectedResumeForPreview.originalFileName} (Version {selectedResumeForPreview.version})
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setPreviewModalOpen(false)}
                  className="p-1 text-tf-text-muted hover:text-tf-text-primary rounded-lg"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex-1 p-4 overflow-y-auto bg-tf-bg-secondary/30">
                {selectedResumeForPreview.fileUrl?.endsWith('.pdf') ? (
                  <iframe
                    src={selectedResumeForPreview.fileUrl}
                    title="Resume Preview"
                    className="w-full h-[65vh] rounded-xl border border-tf-border bg-white"
                  />
                ) : (
                  <div className="p-6 bg-white rounded-xl border border-tf-border space-y-4">
                    <p className="text-xs text-tf-text-secondary leading-relaxed whitespace-pre-wrap font-sans">
                      {selectedResumeForPreview.rawText || 'Raw text document preview is rendered from extracted content.'}
                    </p>
                  </div>
                )}
              </div>

              <div className="p-3 border-t border-tf-border flex items-center justify-end gap-2 bg-white">
                <button
                  type="button"
                  onClick={() => handleDownload(selectedResumeForPreview)}
                  className="px-4 py-2 bg-tf-purple text-white rounded-xl text-xs font-bold flex items-center gap-1.5 hover:bg-tf-purple-deep transition"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download Document</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewModalOpen(false)}
                  className="px-4 py-2 border border-tf-border text-tf-text-secondary rounded-xl text-xs font-bold hover:bg-tf-bg-secondary"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
