import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  User,
  Building2,
  Briefcase,
  Mail,
  Phone,
  MapPin,
  Save,
  CheckCircle2,
  AlertCircle,
  Plus,
  X,
  Target,
  Sparkles,
  Loader2,
  Globe,
  Linkedin,
  Github,
  BadgeCheck,
  TrendingUp,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { authService } from '../../services/api';
import { useToast } from '../../components/ui/Toast';

export default function EmployeeProfilePage() {
  const { user, login } = useAuth();
  const { addToast } = useToast();

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [newSkill, setNewSkill] = useState('');

  // Form State
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    jobTitle: '',
    department: '',
    companyName: '',
    employeeId: '',
    experienceYears: 0,
    level: 'Mid-Level',
    targetLevel: 'Senior Engineer',
    bio: '',
    phone: '',
    location: '',
    linkedin: '',
    github: '',
    portfolio: '',
    skills: [],
  });

  useEffect(() => {
    if (user) {
      const emp = user.employeeProfile || {};
      const cand = user.candidateProfile || {};
      setFormData({
        fullName: user.fullName || '',
        email: user.email || '',
        jobTitle: emp.jobTitle || 'Software Engineer',
        department: emp.department || 'Engineering',
        companyName: emp.companyName || 'Talentflow Organization',
        employeeId: emp.employeeId || 'ACTIVE',
        experienceYears: emp.experienceYears ?? cand.experienceYears ?? 0,
        level: emp.level || 'Mid-Level',
        targetLevel: emp.targetLevel || 'Senior Engineer',
        bio: emp.bio || cand.bio || '',
        phone: cand.phone || '',
        location: typeof cand.location === 'object' ? `${cand.location.city || ''}, ${cand.location.country || ''}`.replace(/^, |, $/g, '') : (cand.location || ''),
        linkedin: cand.socialLinks?.linkedin || '',
        github: cand.socialLinks?.github || '',
        portfolio: cand.socialLinks?.portfolio || '',
        skills: (emp.skills && emp.skills.length > 0) ? emp.skills : (cand.skills || []),
      });
    }
  }, [user]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleAddSkill = (e) => {
    e.preventDefault();
    const trimmed = newSkill.trim();
    if (!trimmed) return;
    if (formData.skills.some((s) => s.toLowerCase() === trimmed.toLowerCase())) {
      addToast('Skill already in list', 'info');
      setNewSkill('');
      return;
    }
    setFormData((prev) => ({
      ...prev,
      skills: [...prev.skills, trimmed],
    }));
    setNewSkill('');
  };

  const handleRemoveSkill = (skillToRemove) => {
    setFormData((prev) => ({
      ...prev,
      skills: prev.skills.filter((s) => s !== skillToRemove),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      const payload = {
        fullName: formData.fullName.trim(),
        employeeProfile: {
          ...(user?.employeeProfile || {}),
          jobTitle: formData.jobTitle.trim(),
          department: formData.department.trim(),
          companyName: formData.companyName.trim(),
          experienceYears: Number(formData.experienceYears) || 0,
          level: formData.level,
          targetLevel: formData.targetLevel,
          bio: formData.bio.trim(),
          skills: formData.skills,
        },
        candidateProfile: {
          ...(user?.candidateProfile || {}),
          bio: formData.bio.trim(),
          phone: formData.phone.trim(),
          experienceYears: Number(formData.experienceYears) || 0,
          skills: formData.skills,
          socialLinks: {
            linkedin: formData.linkedin.trim(),
            github: formData.github.trim(),
            portfolio: formData.portfolio.trim(),
          },
        },
      };

      const res = await authService.updateProfile(payload);
      if (res.data?.success) {
        addToast('Employee profile updated successfully! Workspace & radar refreshed.', 'success');
        // Force refresh session
        const meRes = await authService.getMe();
        if (meRes.data?.user) {
          localStorage.setItem('talentflow_user', JSON.stringify(meRes.data.user));
        }
      }
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to update profile.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-16">
      {/* ─── HEADER ───────────────────────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-tf-border shadow-xs">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[10px] font-black uppercase tracking-wider text-tf-purple bg-tf-soft-purple px-2 py-0.5 rounded-full">
              Employee Settings
            </span>
            <span className="text-xs text-tf-text-muted">•</span>
            <span className="text-xs font-semibold text-tf-text-secondary">{formData.companyName}</span>
          </div>
          <h1 className="text-2xl font-black text-tf-text-primary">Employee Profile</h1>
          <p className="text-xs text-tf-text-secondary mt-0.5">
            Maintain your official organization designation, career biography, and active skill inventory.
          </p>
        </div>

        <button
          onClick={handleSubmit}
          disabled={saving}
          className="px-5 py-2.5 bg-tf-purple hover:bg-tf-purple-deep text-white rounded-xl text-xs font-bold shadow-md hover:shadow-lg transition flex items-center justify-center gap-2 disabled:opacity-50 shrink-0"
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          <span>Save Changes</span>
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* ─── SECTION 1: ORGANIZATION & EMPLOYMENT ─────────────────────────── */}
        <div className="bg-white p-6 rounded-2xl border border-tf-border shadow-xs space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-tf-border">
            <Building2 className="w-4 h-4 text-tf-purple" />
            <h2 className="text-sm font-bold text-tf-text-primary uppercase tracking-wider">
              Organization & Role Information
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="text-xs font-bold text-tf-text-secondary block mb-1">Company / Organization</label>
              <input
                type="text"
                name="companyName"
                value={formData.companyName}
                onChange={handleChange}
                placeholder="e.g. Acme Innovations"
                className="w-full text-xs p-2.5 rounded-xl border border-tf-border focus:border-tf-purple focus:outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-tf-text-secondary block mb-1">Official Job Title / Role</label>
              <input
                type="text"
                name="jobTitle"
                value={formData.jobTitle}
                onChange={handleChange}
                placeholder="e.g. Senior Financial Analyst or Full Stack Engineer"
                required
                className="w-full text-xs p-2.5 rounded-xl border border-tf-border focus:border-tf-purple focus:outline-none font-semibold text-tf-text-primary"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-tf-text-secondary block mb-1">Department</label>
              <input
                type="text"
                name="department"
                value={formData.department}
                onChange={handleChange}
                placeholder="e.g. Corporate Finance or Product Engineering"
                className="w-full text-xs p-2.5 rounded-xl border border-tf-border focus:border-tf-purple focus:outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-tf-text-secondary block mb-1">Employee ID</label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={formData.employeeId}
                  disabled
                  className="w-full text-xs p-2.5 rounded-xl border border-tf-border bg-tf-bg-secondary text-tf-text-muted font-mono font-bold cursor-not-allowed"
                />
                <span className="p-2 bg-emerald-50 text-emerald-700 rounded-xl border border-emerald-200" title="Active Employee Record">
                  <BadgeCheck className="w-4 h-4" />
                </span>
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-tf-text-secondary block mb-1">Experience (Years)</label>
              <input
                type="number"
                name="experienceYears"
                value={formData.experienceYears}
                onChange={handleChange}
                min="0"
                max="50"
                className="w-full text-xs p-2.5 rounded-xl border border-tf-border focus:border-tf-purple focus:outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-tf-text-secondary block mb-1">Current Competency Level</label>
              <select
                name="level"
                value={formData.level}
                onChange={handleChange}
                className="w-full text-xs p-2.5 rounded-xl border border-tf-border focus:border-tf-purple focus:outline-none bg-white"
              >
                <option value="Associate / Junior">Associate / Junior (Level 1)</option>
                <option value="Foundational">Foundational (Level 2)</option>
                <option value="Mid-Level">Mid-Level (Level 3)</option>
                <option value="Senior Level">Senior Level (Level 4)</option>
                <option value="Lead / Staff">Lead / Staff (Level 5)</option>
                <option value="Principal / Director">Principal / Director (Level 6)</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-bold text-tf-text-secondary block mb-1">Target Progression Level</label>
              <input
                type="text"
                name="targetLevel"
                value={formData.targetLevel}
                onChange={handleChange}
                placeholder="e.g. Lead Architect or VP of Finance"
                className="w-full text-xs p-2.5 rounded-xl border border-tf-border focus:border-tf-purple focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* ─── SECTION 2: PERSONAL IDENTITY & CONTACT ───────────────────────── */}
        <div className="bg-white p-6 rounded-2xl border border-tf-border shadow-xs space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-tf-border">
            <User className="w-4 h-4 text-tf-purple" />
            <h2 className="text-sm font-bold text-tf-text-primary uppercase tracking-wider">
              Personal Information & Bio
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-tf-text-secondary block mb-1">Full Name</label>
              <input
                type="text"
                name="fullName"
                value={formData.fullName}
                onChange={handleChange}
                required
                className="w-full text-xs p-2.5 rounded-xl border border-tf-border focus:border-tf-purple focus:outline-none font-semibold text-tf-text-primary"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-tf-text-secondary block mb-1">Registered Email</label>
              <input
                type="email"
                value={formData.email}
                disabled
                className="w-full text-xs p-2.5 rounded-xl border border-tf-border bg-tf-bg-secondary text-tf-text-muted cursor-not-allowed"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-tf-text-secondary block mb-1">Contact Phone</label>
              <input
                type="text"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="+1 555-0199 or +91 98765 43210"
                className="w-full text-xs p-2.5 rounded-xl border border-tf-border focus:border-tf-purple focus:outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-tf-text-secondary block mb-1">Location</label>
              <input
                type="text"
                name="location"
                value={formData.location}
                onChange={handleChange}
                placeholder="e.g. Bengaluru, India or New York, NY"
                className="w-full text-xs p-2.5 rounded-xl border border-tf-border focus:border-tf-purple focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="text-xs font-bold text-tf-text-secondary block mb-1">Professional Bio & Career Summary</label>
              <textarea
                name="bio"
                value={formData.bio}
                onChange={handleChange}
                rows={3}
                placeholder="Detail your professional focus, career domain highlights, and areas of strategic ownership..."
                className="w-full text-xs p-3 rounded-xl border border-tf-border focus:border-tf-purple focus:outline-none leading-relaxed"
              />
            </div>
          </div>
        </div>

        {/* ─── SECTION 3: SKILLS INVENTORY & DYNAMIC RADAR SYNC ─────────────── */}
        <div className="bg-white p-6 rounded-2xl border border-tf-border shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-tf-border flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <Target className="w-4 h-4 text-tf-purple" />
              <h2 className="text-sm font-bold text-tf-text-primary uppercase tracking-wider">
                Competencies & Skill Inventory ({formData.skills.length})
              </h2>
            </div>
            <span className="text-[11px] text-tf-purple bg-tf-soft-purple px-2.5 py-0.5 rounded-full font-bold">
              ⚡ Powers Dynamic Skill Radar & Development Matrix
            </span>
          </div>

          <div className="p-3 bg-indigo-50/50 rounded-xl border border-indigo-100 flex items-start gap-2.5 text-xs text-indigo-900">
            <Sparkles className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
            <p className="text-[11px] leading-relaxed">
              Skills configured here populate your <strong>Dynamic Skill Radar in My Overview</strong>, build the <strong>Skill Development Matrix</strong>, and contextualize the <strong>Gemini AI Career Mentor</strong>. You can also upload your resume in the <strong>My Resume</strong> tab to extract verified skills automatically!
            </p>
          </div>

          {/* Add Skill Form */}
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={newSkill}
              onChange={(e) => setNewSkill(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddSkill(e);
                }
              }}
              placeholder="Type a skill and press Enter (e.g. Financial Modeling, React, SQL, Python, FP&A)..."
              className="flex-1 text-xs p-2.5 rounded-xl border border-tf-border focus:border-tf-purple focus:outline-none"
            />
            <button
              type="button"
              onClick={handleAddSkill}
              className="px-4 py-2.5 bg-tf-purple text-white rounded-xl text-xs font-bold hover:bg-tf-purple-deep transition flex items-center gap-1.5 shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Add Skill</span>
            </button>
          </div>

          {/* Skill Tag Cloud */}
          <div className="flex flex-wrap gap-2 pt-2 min-h-[60px] p-4 bg-tf-bg-secondary/40 rounded-xl border border-tf-border/60">
            {formData.skills.length > 0 ? (
              formData.skills.map((skill) => (
                <span
                  key={skill}
                  className="px-3 py-1.5 rounded-xl bg-white border border-tf-border shadow-2xs text-xs font-bold text-tf-text-primary flex items-center gap-1.5 group hover:border-tf-purple transition-all"
                >
                  <span>{skill}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveSkill(skill)}
                    className="text-tf-text-muted group-hover:text-rose-500 transition-colors p-0.5"
                    title={`Remove ${skill}`}
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </span>
              ))
            ) : (
              <p className="text-xs text-tf-text-muted italic py-2">
                No skills recorded yet. Add your competencies above or upload your resume to auto-populate.
              </p>
            )}
          </div>
        </div>

        {/* ─── SECTION 4: PROFESSIONAL PROFILES & SOCIAL LINKS ──────────────── */}
        <div className="bg-white p-6 rounded-2xl border border-tf-border shadow-xs space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-tf-border">
            <Globe className="w-4 h-4 text-tf-purple" />
            <h2 className="text-sm font-bold text-tf-text-primary uppercase tracking-wider">
              Professional Profiles & Links
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="text-xs font-bold text-tf-text-secondary flex items-center gap-1.5 mb-1">
                <Linkedin className="w-3.5 h-3.5 text-blue-600" /> LinkedIn Profile
              </label>
              <input
                type="url"
                name="linkedin"
                value={formData.linkedin}
                onChange={handleChange}
                placeholder="https://linkedin.com/in/username"
                className="w-full text-xs p-2.5 rounded-xl border border-tf-border focus:border-tf-purple focus:outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-tf-text-secondary flex items-center gap-1.5 mb-1">
                <Github className="w-3.5 h-3.5 text-gray-800" /> GitHub / GitLab
              </label>
              <input
                type="url"
                name="github"
                value={formData.github}
                onChange={handleChange}
                placeholder="https://github.com/username"
                className="w-full text-xs p-2.5 rounded-xl border border-tf-border focus:border-tf-purple focus:outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-tf-text-secondary flex items-center gap-1.5 mb-1">
                <Globe className="w-3.5 h-3.5 text-emerald-600" /> Portfolio / Website
              </label>
              <input
                type="url"
                name="portfolio"
                value={formData.portfolio}
                onChange={handleChange}
                placeholder="https://yourportfolio.com"
                className="w-full text-xs p-2.5 rounded-xl border border-tf-border focus:border-tf-purple focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Bottom Save Action */}
        <div className="flex justify-end gap-3 pt-2">
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-3 bg-tf-purple hover:bg-tf-purple-deep text-white rounded-xl text-xs font-bold shadow-md hover:shadow-lg transition flex items-center gap-2 disabled:opacity-50"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            <span>Save Profile & Refresh Workspace</span>
          </button>
        </div>
      </form>
    </div>
  );
}
