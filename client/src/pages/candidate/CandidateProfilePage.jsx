import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  User,
  GraduationCap,
  Briefcase,
  MapPin,
  Phone,
  Mail,
  Save,
  CheckCircle2,
  AlertCircle,
  Plus,
  X,
  Target,
  Sparkles,
  Loader2,
  Camera,
  Trash2,
  ExternalLink,
  Globe,
  Code2,
  Linkedin,
  Github,
  Layers,
  ShieldCheck,
  Check,
  HelpCircle,
  TrendingUp,
  Eye,
} from 'lucide-react';
import { candidateService } from '../../services/candidateService';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../components/ui/Toast';

// Available skill categories
const SKILL_CATEGORIES = [
  'Programming Languages',
  'Frontend Development',
  'Backend Development',
  'Databases',
  'Cloud & DevOps',
  'Tools & Technologies',
  'Other Skills',
];

const PROFICIENCY_LEVELS = ['Beginner', 'Intermediate', 'Advanced'];

const ADDITIONAL_PLATFORMS = [
  'HackerRank',
  'CodeChef',
  'Codeforces',
  'Kaggle',
  'Behance',
  'Medium',
  'Dribbble',
  'Other',
];

// Helper to normalize and validate URLs on the client side
function normalizeAndValidateUrl(platform, rawUrl) {
  if (!rawUrl || !rawUrl.trim()) return { valid: true, normalized: '', error: '' };
  let trimmed = rawUrl.trim();

  // Reject unsafe schemes
  const lower = trimmed.toLowerCase();
  if (
    lower.startsWith('javascript:') ||
    lower.startsWith('data:') ||
    lower.startsWith('vbscript:') ||
    lower.startsWith('file:')
  ) {
    return { valid: false, normalized: trimmed, error: 'Unsafe URL scheme detected.' };
  }

  // Prepend https:// if protocol is missing
  if (!/^https?:\/\//i.test(trimmed)) {
    trimmed = 'https://' + trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    if (!['http:', 'https:'].includes(parsed.protocol)) {
      return { valid: false, normalized: trimmed, error: 'Only HTTP/HTTPS URLs are allowed.' };
    }
    if (!parsed.hostname || !parsed.hostname.includes('.')) {
      return { valid: false, normalized: trimmed, error: 'Please enter a valid domain name.' };
    }

    const host = parsed.hostname.toLowerCase();
    const plat = (platform || '').toLowerCase();

    if (plat === 'linkedin' && !host.endsWith('linkedin.com')) {
      return { valid: false, normalized: trimmed, error: 'Must be a valid linkedin.com URL (e.g. https://linkedin.com/in/username).' };
    }
    if (plat === 'github' && !host.endsWith('github.com')) {
      return { valid: false, normalized: trimmed, error: 'Must be a valid github.com URL (e.g. https://github.com/username).' };
    }
    if (plat === 'leetcode' && !host.endsWith('leetcode.com') && !host.endsWith('leetcode.cn')) {
      return { valid: false, normalized: trimmed, error: 'Must be a valid leetcode.com URL (e.g. https://leetcode.com/u/username).' };
    }
    if (plat === 'hackerrank' && !host.endsWith('hackerrank.com')) {
      return { valid: false, normalized: trimmed, error: 'Must belong to hackerrank.com.' };
    }
    if (plat === 'codechef' && !host.endsWith('codechef.com')) {
      return { valid: false, normalized: trimmed, error: 'Must belong to codechef.com.' };
    }
    if (plat === 'codeforces' && !host.endsWith('codeforces.com')) {
      return { valid: false, normalized: trimmed, error: 'Must belong to codeforces.com.' };
    }
    if (plat === 'kaggle' && !host.endsWith('kaggle.com')) {
      return { valid: false, normalized: trimmed, error: 'Must belong to kaggle.com.' };
    }
    if (plat === 'behance' && !host.endsWith('behance.net')) {
      return { valid: false, normalized: trimmed, error: 'Must belong to behance.net.' };
    }

    return { valid: true, normalized: parsed.href, error: '' };
  } catch (err) {
    return { valid: false, normalized: trimmed, error: 'Please enter a valid URL (e.g. https://example.com).' };
  }
}

// 16 equally-distributed input criteria (~6.25% each = 100%)
// Every single input the candidate provides moves the slider dynamically in real-time
function calculateLiveProgress(form) {
  let score = 0;

  // 1. Profile Photo
  if (form.profilePhoto) score += 6.25;

  // 2. Headline
  if (form.headline && form.headline.trim().length > 0) score += 6.25;

  // 3. Phone
  if (form.phone && form.phone.trim().length > 0) score += 6.25;

  // 4. Current City
  if (form.location?.city && form.location.city.trim().length > 0) score += 6.25;

  // 5. Preferred Work Mode
  if (form.preferredWorkMode && form.preferredWorkMode.trim().length > 0) score += 6.25;

  // 6. Short Biography
  if (form.bio && form.bio.trim().length > 0) score += 6.25;

  // 7. Academic Institution
  if (form.education?.institution && form.education.institution.trim().length > 0) score += 6.25;

  // 8. Academic Degree
  if (form.education?.degree && form.education.degree.trim().length > 0) score += 6.25;

  // 9. Academic Branch
  if (form.education?.branch && form.education.branch.trim().length > 0) score += 6.25;

  // 10. CGPA
  if (
    form.education?.cgpa !== undefined &&
    form.education?.cgpa !== null &&
    form.education?.cgpa !== '' &&
    Number(form.education.cgpa) > 0
  ) {
    score += 6.25;
  }

  // 11. Passing Year
  if (
    form.education?.passingYear !== undefined &&
    form.education?.passingYear !== null &&
    form.education?.passingYear !== '' &&
    Number(form.education.passingYear) > 0
  ) {
    score += 6.25;
  }

  // 12. Technical Skills
  const skillCount =
    (form.categorizedSkills?.length || 0) > 0
      ? form.categorizedSkills.length
      : (form.skills?.length || 0);
  if (skillCount > 0) score += 6.25;

  // 13. Target Career Roles
  if (form.careerInterests?.preferredRoles?.length > 0) score += 6.25;

  // 14. LinkedIn Profile URL
  if (form.socialLinks?.linkedin && form.socialLinks.linkedin.trim().length > 0) score += 6.25;

  // 15. GitHub Profile URL
  if (form.socialLinks?.github && form.socialLinks.github.trim().length > 0) score += 6.25;

  // 16. LeetCode, Portfolio, or Additional Links
  const sl = form.socialLinks || {};
  if (
    (sl.leetcode && sl.leetcode.trim().length > 0) ||
    (sl.portfolio && sl.portfolio.trim().length > 0) ||
    (sl.additionalLinks && sl.additionalLinks.length > 0)
  ) {
    score += 6.25;
  }

  return Math.min(100, Math.round(score));
}

export default function CandidateProfilePage() {
  const { user, updateUser } = useAuth();
  const { addToast } = useToast();
  const fileInputRef = useRef(null);

  const [saving, setSaving] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [showPhotoModal, setShowPhotoModal] = useState(false);

  // Main Form State (cleanly initialized without hardcoded fake defaults)
  const [form, setForm] = useState({
    profilePhoto: '',
    headline: '',
    bio: '',
    phone: '',
    location: { city: '', state: '', country: '' },
    education: {
      institution: '',
      degree: '',
      branch: '',
      cgpa: '',
      backlogs: 0,
      passingYear: '',
    },
    careerInterests: {
      preferredRoles: [],
      preferredLocations: [],
      expectedSalary: '',
    },
    preferredWorkMode: '',
    openToWork: true,
    skills: [],
    categorizedSkills: [],
    socialLinks: {
      linkedin: '',
      github: '',
      leetcode: '',
      portfolio: '',
      additionalLinks: [],
    },
  });

  // URL Validation Errors State
  const [urlErrors, setUrlErrors] = useState({
    linkedin: '',
    github: '',
    leetcode: '',
    portfolio: '',
    additionalLinks: {},
  });

  // Skill Showcase Creation State
  const [newSkillName, setNewSkillName] = useState('');
  const [newSkillCategory, setNewSkillCategory] = useState('Programming Languages');
  const [newSkillProficiency, setNewSkillProficiency] = useState('Intermediate');

  // Career Target Role Creation State
  const [newRole, setNewRole] = useState('');

  // Active Category Filter for Skills Display
  const [activeSkillCategoryTab, setActiveSkillCategoryTab] = useState('All');

  // Load candidate profile from backend on mount or when user account changes
  useEffect(() => {
    loadProfileData();
  }, [user?._id]);

  const loadProfileData = async () => {
    try {
      const res = await candidateService.getProfile();
      if (res.data?.profile) {
        const p = res.data.profile;
        const cp = p.candidateProfile || {};

        setForm({
          profilePhoto: p.avatar || cp.profilePhoto || '',
          headline: cp.headline || '',
          bio: cp.bio || '',
          phone: cp.phone || '',
          location: {
            city: cp.location?.city || '',
            state: cp.location?.state || '',
            country: cp.location?.country || '',
          },
          education: {
            institution: cp.education?.institution || '',
            degree: cp.education?.degree || '',
            branch: cp.education?.branch || '',
            cgpa: cp.education?.cgpa !== undefined && cp.education?.cgpa !== null ? cp.education.cgpa : '',
            backlogs: cp.education?.backlogs || 0,
            passingYear: cp.education?.passingYear || '',
          },
          careerInterests: {
            preferredRoles: cp.careerInterests?.preferredRoles || [],
            preferredLocations: cp.careerInterests?.preferredLocations || [],
            expectedSalary: cp.careerInterests?.expectedSalary || '',
          },
          preferredWorkMode: cp.preferredWorkMode || '',
          openToWork: cp.openToWork ?? true,
          skills: cp.skills || [],
          categorizedSkills: cp.categorizedSkills || [],
          socialLinks: {
            linkedin: cp.socialLinks?.linkedin || '',
            github: cp.socialLinks?.github || '',
            leetcode: cp.socialLinks?.leetcode || '',
            portfolio: cp.socialLinks?.portfolio || '',
            additionalLinks: cp.socialLinks?.additionalLinks || [],
          },
        });
      }
    } catch (err) {
      console.error('Error fetching profile:', err);
    }
  };

  // Live dynamic completion score (re-evaluated in real-time with every input change)
  const liveCompletion = useMemo(() => calculateLiveProgress(form), [form]);

  // ─── PROFILE PHOTO ACTIONS (Instant Direct Lossless Upload) ────────────────
  const handlePhotoSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate type
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type.toLowerCase())) {
      addToast('Please upload a valid image file (JPG, PNG, or WEBP).', 'error');
      return;
    }

    // Validate size (10MB limit)
    if (file.size > 10 * 1024 * 1024) {
      addToast('Image size exceeds 10MB limit. Please choose a smaller photo.', 'error');
      return;
    }

    // Direct immediate upload: 100% original untouched raw binary without any client re-encoding!
    try {
      setUploadingPhoto(true);
      const formData = new FormData();
      formData.append('photo', file);

      const res = await candidateService.uploadProfilePhoto(formData);
      addToast('Profile photograph updated successfully!', 'success');

      setForm((prev) => ({ ...prev, profilePhoto: res.data.photoUrl }));
      if (res.data.user) {
        updateUser(res.data.user);
      }
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to upload photo.', 'error');
    } finally {
      setUploadingPhoto(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleRemovePhoto = async () => {
    if (!window.confirm('Are you sure you want to remove your profile photo?')) return;
    try {
      setUploadingPhoto(true);
      const res = await candidateService.deleteProfilePhoto();
      addToast('Profile photo removed.', 'info');

      setForm((prev) => ({ ...prev, profilePhoto: '' }));

      if (res.data.user) {
        updateUser(res.data.user);
      }
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to remove photo.', 'error');
    } finally {
      setUploadingPhoto(false);
    }
  };

  // ─── PROFESSIONAL LINKS VALIDATION & UPDATES ──────────────────────────────
  const handleLinkChange = (field, value) => {
    setForm((prev) => ({
      ...prev,
      socialLinks: {
        ...prev.socialLinks,
        [field]: value,
      },
    }));

    if (value.trim()) {
      const { valid, error } = normalizeAndValidateUrl(field, value);
      setUrlErrors((prev) => ({ ...prev, [field]: valid ? '' : error }));
    } else {
      setUrlErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const handleLinkBlur = (field) => {
    const raw = form.socialLinks[field] || '';
    if (!raw.trim()) return;
    const { valid, normalized, error } = normalizeAndValidateUrl(field, raw);
    if (valid && normalized) {
      setForm((prev) => ({
        ...prev,
        socialLinks: { ...prev.socialLinks, [field]: normalized },
      }));
      setUrlErrors((prev) => ({ ...prev, [field]: '' }));
    } else {
      setUrlErrors((prev) => ({ ...prev, [field]: error }));
    }
  };

  // Additional Links Management
  const handleAddAdditionalLink = () => {
    setForm((prev) => ({
      ...prev,
      socialLinks: {
        ...prev.socialLinks,
        additionalLinks: [
          ...(prev.socialLinks.additionalLinks || []),
          { platform: 'HackerRank', url: '', title: '' },
        ],
      },
    }));
  };

  const handleUpdateAdditionalLink = (index, key, value) => {
    setForm((prev) => {
      const updated = [...(prev.socialLinks.additionalLinks || [])];
      updated[index] = { ...updated[index], [key]: value };
      return {
        ...prev,
        socialLinks: { ...prev.socialLinks, additionalLinks: updated },
      };
    });

    if (key === 'url') {
      const link = form.socialLinks.additionalLinks[index];
      const platform = key === 'platform' ? value : link?.platform;
      const { valid, error } = normalizeAndValidateUrl(platform, value);
      setUrlErrors((prev) => ({
        ...prev,
        additionalLinks: { ...prev.additionalLinks, [index]: valid ? '' : error },
      }));
    }
  };

  const handleBlurAdditionalLink = (index) => {
    const link = form.socialLinks.additionalLinks?.[index];
    if (!link || !link.url?.trim()) return;
    const { valid, normalized, error } = normalizeAndValidateUrl(link.platform, link.url);
    if (valid && normalized) {
      setForm((prev) => {
        const updated = [...(prev.socialLinks.additionalLinks || [])];
        updated[index] = { ...updated[index], url: normalized };
        return {
          ...prev,
          socialLinks: { ...prev.socialLinks, additionalLinks: updated },
        };
      });
      setUrlErrors((prev) => ({
        ...prev,
        additionalLinks: { ...prev.additionalLinks, [index]: '' },
      }));
    } else {
      setUrlErrors((prev) => ({
        ...prev,
        additionalLinks: { ...prev.additionalLinks, [index]: error },
      }));
    }
  };

  const handleRemoveAdditionalLink = (index) => {
    setForm((prev) => ({
      ...prev,
      socialLinks: {
        ...prev.socialLinks,
        additionalLinks: prev.socialLinks.additionalLinks.filter((_, i) => i !== index),
      },
    }));
    setUrlErrors((prev) => {
      const copy = { ...prev.additionalLinks };
      delete copy[index];
      return { ...prev, additionalLinks: copy };
    });
  };

  // ─── SKILLS SHOWCASE MANAGEMENT ───────────────────────────────────────────
  const handleAddSkill = () => {
    const trimmed = newSkillName.trim();
    if (!trimmed) return;

    // Prevent duplicate skill in categorizedSkills
    const exists = (form.categorizedSkills || []).some(
      (s) => s.name.toLowerCase() === trimmed.toLowerCase()
    );
    if (exists) {
      addToast(`"${trimmed}" is already added in your skills showcase.`, 'info');
      return;
    }

    const newSkillItem = {
      name: trimmed,
      category: newSkillCategory,
      proficiency: newSkillProficiency,
      source: 'candidate', // Explicit candidate declared
    };

    const updatedCategorized = [...(form.categorizedSkills || []), newSkillItem];
    const updatedFlat = Array.from(new Set(updatedCategorized.map((s) => s.name)));

    setForm((prev) => ({
      ...prev,
      categorizedSkills: updatedCategorized,
      skills: updatedFlat,
    }));
    setNewSkillName('');
    addToast(`Added "${trimmed}" to ${newSkillCategory}.`, 'success');
  };

  const handleRemoveSkill = (skillNameToRemove) => {
    const updatedCategorized = (form.categorizedSkills || []).filter(
      (s) => s.name.toLowerCase() !== skillNameToRemove.toLowerCase()
    );
    const updatedFlat = updatedCategorized.map((s) => s.name);

    setForm((prev) => ({
      ...prev,
      categorizedSkills: updatedCategorized,
      skills: updatedFlat,
    }));
  };

  const handleUpdateSkillProficiency = (skillName, newProficiency) => {
    setForm((prev) => ({
      ...prev,
      categorizedSkills: prev.categorizedSkills.map((s) =>
        s.name.toLowerCase() === skillName.toLowerCase()
          ? { ...s, proficiency: newProficiency }
          : s
      ),
    }));
  };

  const handleUpdateSkillCategory = (skillName, newCat) => {
    setForm((prev) => ({
      ...prev,
      categorizedSkills: prev.categorizedSkills.map((s) =>
        s.name.toLowerCase() === skillName.toLowerCase()
          ? { ...s, category: newCat }
          : s
      ),
    }));
  };

  // ─── CAREER TARGET ROLES ──────────────────────────────────────────────────
  const handleAddRole = () => {
    const trimmed = newRole.trim();
    if (!trimmed) return;
    if (form.careerInterests.preferredRoles?.includes(trimmed)) return;
    setForm((prev) => ({
      ...prev,
      careerInterests: {
        ...prev.careerInterests,
        preferredRoles: [...(prev.careerInterests.preferredRoles || []), trimmed],
      },
    }));
    setNewRole('');
  };

  const handleRemoveRole = (roleToRemove) => {
    setForm((prev) => ({
      ...prev,
      careerInterests: {
        ...prev.careerInterests,
        preferredRoles: prev.careerInterests.preferredRoles.filter((r) => r !== roleToRemove),
      },
    }));
  };

  // ─── SUBMIT FULL PROFILE ──────────────────────────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault();

    // Check if any active URL error exists
    const hasUrlError = Object.values(urlErrors).some((v) =>
      typeof v === 'string' ? Boolean(v) : Object.values(v).some(Boolean)
    );
    if (hasUrlError) {
      addToast('Please correct invalid URL links before saving.', 'error');
      return;
    }

    try {
      setSaving(true);
      const res = await candidateService.updateProfile(form);
      addToast('Candidate profile updated successfully!', 'success');

      if (res.data.user) {
        updateUser(res.data.user);
      }
    } catch (err) {
      addToast(err.response?.data?.message || 'Error updating profile.', 'error');
    } finally {
      setSaving(false);
    }
  };

  // Filter skills by selected category tab
  const filteredSkills =
    activeSkillCategoryTab === 'All'
      ? form.categorizedSkills || []
      : (form.categorizedSkills || []).filter((s) => s.category === activeSkillCategoryTab);

  // Candidate Name Initials
  const initials =
    user?.fullName
      ?.split(' ')
      .map((n) => n[0])
      .join('')
      .slice(0, 2)
      .toUpperCase() || 'CP';

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      {/* ───────────────────────────────────────────────────────────────────── */}
      {/* 1. PROFESSIONAL PROFILE HEADER                                        */}
      {/* ───────────────────────────────────────────────────────────────────── */}
      <div className="bg-white p-6 sm:p-8 rounded-2xl border border-tf-border shadow-xs">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          {/* Left: Photograph & Candidate Identity */}
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 w-full lg:w-auto">
            {/* Photograph Container */}
            <div className="relative group shrink-0">
              <div
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  if (form.profilePhoto) {
                    setShowPhotoModal(true);
                  } else {
                    fileInputRef.current?.click();
                  }
                }}
                className="w-36 h-36 rounded-full overflow-hidden border-2 border-tf-purple/30 bg-tf-soft-purple shadow-sm flex items-center justify-center transition-all cursor-pointer hover:border-tf-purple hover:shadow-md"
                title={form.profilePhoto ? 'Click to view profile picture' : 'Click to upload profile photo'}
              >
                {form.profilePhoto ? (
                  <img
                    src={form.profilePhoto}
                    alt={user?.fullName || 'Candidate Photo'}
                    className="w-full h-full object-cover object-[center_18%] rounded-full hover:scale-105 transition-transform duration-300"
                    style={{
                      imageRendering: '-webkit-optimize-contrast',
                      WebkitBackfaceVisibility: 'hidden',
                      transform: 'translateZ(0)',
                    }}
                  />
                ) : (
                  <span className="text-3xl font-black text-tf-purple tracking-wider">
                    {initials}
                  </span>
                )}
              </div>

              {/* Instant Camera Upload Trigger Button */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  fileInputRef.current?.click();
                }}
                disabled={uploadingPhoto}
                title="Upload or change profile picture"
                className="absolute bottom-1 right-1 w-9 h-9 rounded-full bg-tf-purple hover:bg-tf-purple-deep text-white flex items-center justify-center shadow-lg transition-transform hover:scale-110 border-2 border-white"
              >
                {uploadingPhoto ? <Loader2 className="w-4 h-4 animate-spin" /> : <Camera className="w-4 h-4" />}
              </button>

              {/* View HD Full Photo Button */}
              {form.profilePhoto && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setShowPhotoModal(true);
                  }}
                  title="View profile picture"
                  className="absolute bottom-1 left-1 w-8 h-8 rounded-full bg-white hover:bg-tf-soft-purple text-tf-purple border border-tf-border flex items-center justify-center shadow-md transition-transform hover:scale-110"
                >
                  <Eye className="w-3.5 h-3.5" />
                </button>
              )}

              {/* Remove Photo Action on Avatar */}
              {form.profilePhoto && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleRemovePhoto();
                  }}
                  disabled={uploadingPhoto}
                  title="Remove profile picture"
                  className="absolute top-1 right-1 w-7 h-7 rounded-full bg-white hover:bg-red-50 text-red-500 border border-red-200 flex items-center justify-center shadow-sm transition-transform hover:scale-105"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}

              <input
                type="file"
                ref={fileInputRef}
                onChange={handlePhotoSelect}
                accept="image/jpeg,image/jpg,image/png,image/webp"
                className="hidden"
              />
            </div>

            {/* Candidate Identity Details */}
            <div className="space-y-1.5 text-center sm:text-left min-w-0">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                <h1 className="text-2xl font-black text-tf-text-primary tracking-tight">
                  {user?.fullName || 'Candidate Name'}
                </h1>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-tf-soft-purple text-tf-purple border border-tf-purple-border">
                  Candidate Portal
                </span>
                {form.openToWork && (
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 inline-flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    Open to Work
                  </span>
                )}
              </div>

              <p className="text-sm font-semibold text-tf-purple">
                {form.headline || (
                  <span className="text-tf-text-muted italic">Add a professional headline below</span>
                )}
              </p>

              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 text-xs text-tf-text-secondary pt-0.5">
                {form.location?.city && (
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-tf-text-muted" />
                    {form.location.city}, {form.location.country}
                  </span>
                )}
                {user?.email && (
                  <span className="flex items-center gap-1">
                    <Mail className="w-3.5 h-3.5 text-tf-text-muted" />
                    {user.email}
                  </span>
                )}
                {form.phone && (
                  <span className="flex items-center gap-1">
                    <Phone className="w-3.5 h-3.5 text-tf-text-muted" />
                    {form.phone}
                  </span>
                )}
              </div>

              {/* Quick Online Presence Pills in Header (Only when URLs provided) */}
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-2">
                {form.socialLinks.linkedin && (
                  <a
                    href={form.socialLinks.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-tf-bg-secondary hover:bg-tf-soft-purple text-[#0A66C2] text-xs font-semibold border border-tf-border transition-colors"
                  >
                    <Linkedin className="w-3.5 h-3.5" />
                    <span>LinkedIn</span>
                    <ExternalLink className="w-2.5 h-2.5 opacity-60" />
                  </a>
                )}
                {form.socialLinks.github && (
                  <a
                    href={form.socialLinks.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-tf-bg-secondary hover:bg-tf-soft-purple text-tf-text-primary text-xs font-semibold border border-tf-border transition-colors"
                  >
                    <Github className="w-3.5 h-3.5" />
                    <span>GitHub</span>
                    <ExternalLink className="w-2.5 h-2.5 opacity-60" />
                  </a>
                )}
                {form.socialLinks.leetcode && (
                  <a
                    href={form.socialLinks.leetcode}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-tf-bg-secondary hover:bg-tf-soft-purple text-amber-600 text-xs font-semibold border border-tf-border transition-colors"
                  >
                    <Code2 className="w-3.5 h-3.5" />
                    <span>LeetCode</span>
                    <ExternalLink className="w-2.5 h-2.5 opacity-60" />
                  </a>
                )}
                {form.socialLinks.portfolio && (
                  <a
                    href={form.socialLinks.portfolio}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-tf-bg-secondary hover:bg-tf-soft-purple text-tf-purple text-xs font-semibold border border-tf-border transition-colors"
                  >
                    <Globe className="w-3.5 h-3.5" />
                    <span>Portfolio</span>
                    <ExternalLink className="w-2.5 h-2.5 opacity-60" />
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* Right: Dynamic Live Profile Completion Progress */}
          <div className="w-full lg:w-72 bg-tf-bg-primary p-5 rounded-2xl border border-tf-border flex flex-col justify-center shrink-0 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-tf-text-primary flex items-center gap-1.5">
                <TrendingUp className="w-4 h-4 text-tf-purple" /> Profile Completion
              </span>
              <span className="text-sm font-black text-tf-purple">{liveCompletion}%</span>
            </div>

            {/* Live Responsive Progress Bar Slider */}
            <div className="w-full h-3 bg-slate-200/90 rounded-full overflow-hidden shadow-inner p-0.5">
              <div
                className="h-full bg-gradient-to-r from-tf-purple via-indigo-500 to-purple-600 transition-all duration-300 ease-out rounded-full shadow-sm"
                style={{ width: `${liveCompletion}%` }}
              />
            </div>

            <p className="text-[11px] text-tf-text-muted font-medium text-right">
              {liveCompletion}% completed
            </p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* ─────────────────────────────────────────────────────────────────── */}
        {/* 2. PERSONAL & CONTACT DETAILS                                       */}
        {/* ─────────────────────────────────────────────────────────────────── */}
        <div className="bg-white p-6 sm:p-7 rounded-2xl border border-tf-border shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-tf-border/60">
            <h3 className="text-sm font-bold text-tf-text-primary flex items-center gap-2">
              <User className="w-4 h-4 text-tf-purple" />
              <span>Personal & Contact Details</span>
            </h3>
            <span className="text-[11px] text-tf-text-muted">Account baseline for recruiters</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block font-semibold text-tf-text-primary mb-1">
                Full Name <span className="text-tf-text-muted text-[10px]">(From Account)</span>
              </label>
              <input
                type="text"
                disabled
                value={user?.fullName || ''}
                className="w-full px-3 py-2 rounded-xl border border-tf-border bg-tf-bg-primary text-tf-text-secondary cursor-not-allowed"
              />
            </div>

            <div>
              <label className="block font-semibold text-tf-text-primary mb-1">
                Email Address <span className="text-tf-text-muted text-[10px]">(Verified)</span>
              </label>
              <input
                type="text"
                disabled
                value={user?.email || ''}
                className="w-full px-3 py-2 rounded-xl border border-tf-border bg-tf-bg-primary text-tf-text-secondary cursor-not-allowed"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block font-semibold text-tf-text-primary mb-1">
                Professional Headline
              </label>
              <input
                type="text"
                placeholder="e.g. Full Stack Developer | React, Node.js & Cloud Architecture"
                value={form.headline}
                onChange={(e) => setForm({ ...form, headline: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-tf-border focus:border-tf-purple outline-none shadow-xs"
              />
            </div>

            <div>
              <label className="block font-semibold text-tf-text-primary mb-1">Phone Number</label>
              <input
                type="text"
                placeholder="+91 98765 43210"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-tf-border focus:border-tf-purple outline-none"
              />
            </div>

            <div>
              <label className="block font-semibold text-tf-text-primary mb-1">Current City</label>
              <input
                type="text"
                placeholder="e.g. Bengaluru, Seattle, Mumbai"
                value={form.location.city}
                onChange={(e) =>
                  setForm({ ...form, location: { ...form.location, city: e.target.value } })
                }
                className="w-full px-3 py-2 rounded-xl border border-tf-border focus:border-tf-purple outline-none"
              />
            </div>

            <div>
              <label className="block font-semibold text-tf-text-primary mb-1">Preferred Work Mode</label>
              <select
                value={form.preferredWorkMode}
                onChange={(e) => setForm({ ...form, preferredWorkMode: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-tf-border bg-white focus:border-tf-purple outline-none"
              >
                <option value="Hybrid">Hybrid</option>
                <option value="Remote">Remote</option>
                <option value="Onsite">Onsite</option>
                <option value="Any">Any Work Mode</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-tf-text-primary mb-1">Job Seeking Status</label>
              <label className="flex items-center gap-2 mt-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.openToWork}
                  onChange={(e) => setForm({ ...form, openToWork: e.target.checked })}
                  className="rounded border-tf-border text-tf-purple focus:ring-tf-purple w-4 h-4"
                />
                <span className="text-xs text-tf-text-primary font-medium">
                  Actively open to new career opportunities
                </span>
              </label>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-tf-text-primary mb-1">
              Short Biography & Summary
            </label>
            <textarea
              rows={3}
              placeholder="Tell hiring managers about your career focus, technical expertise, and what drives your work..."
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-tf-border text-xs focus:border-tf-purple outline-none resize-none leading-relaxed"
            />
          </div>
        </div>

        {/* ─────────────────────────────────────────────────────────────────── */}
        {/* 3. PROFESSIONAL LINKS & ONLINE PRESENCE                             */}
        {/* ─────────────────────────────────────────────────────────────────── */}
        <div className="bg-white p-6 sm:p-7 rounded-2xl border border-tf-border shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-2 border-b border-tf-border/60 gap-1">
            <h3 className="text-sm font-bold text-tf-text-primary flex items-center gap-2">
              <Globe className="w-4 h-4 text-tf-purple" />
              <span>Professional Links & Online Presence</span>
            </h3>
            <span className="text-[11px] text-tf-text-muted">
              Connect verified coding, social, and portfolio profiles
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            {/* LinkedIn */}
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <label className="font-semibold text-tf-text-primary flex items-center gap-1.5">
                  <Linkedin className="w-3.5 h-3.5 text-[#0A66C2]" /> LinkedIn Profile
                </label>
                {form.socialLinks.linkedin && !urlErrors.linkedin && (
                  <a
                    href={form.socialLinks.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[11px] text-tf-purple font-semibold hover:underline inline-flex items-center gap-0.5"
                  >
                    <span>Open Profile</span>
                    <ExternalLink className="w-2.5 h-2.5" />
                  </a>
                )}
              </div>
              <input
                type="text"
                placeholder="https://linkedin.com/in/username"
                value={form.socialLinks.linkedin}
                onChange={(e) => handleLinkChange('linkedin', e.target.value)}
                onBlur={() => handleLinkBlur('linkedin')}
                className={`w-full px-3 py-2 rounded-xl border outline-none ${
                  urlErrors.linkedin ? 'border-red-400 bg-red-50/20' : 'border-tf-border focus:border-tf-purple'
                }`}
              />
              {urlErrors.linkedin && (
                <p className="text-[11px] text-red-500 font-medium">{urlErrors.linkedin}</p>
              )}
            </div>

            {/* GitHub */}
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <label className="font-semibold text-tf-text-primary flex items-center gap-1.5">
                  <Github className="w-3.5 h-3.5 text-tf-text-primary" /> GitHub Profile
                </label>
                {form.socialLinks.github && !urlErrors.github && (
                  <a
                    href={form.socialLinks.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[11px] text-tf-purple font-semibold hover:underline inline-flex items-center gap-0.5"
                  >
                    <span>Open GitHub</span>
                    <ExternalLink className="w-2.5 h-2.5" />
                  </a>
                )}
              </div>
              <input
                type="text"
                placeholder="https://github.com/username"
                value={form.socialLinks.github}
                onChange={(e) => handleLinkChange('github', e.target.value)}
                onBlur={() => handleLinkBlur('github')}
                className={`w-full px-3 py-2 rounded-xl border outline-none ${
                  urlErrors.github ? 'border-red-400 bg-red-50/20' : 'border-tf-border focus:border-tf-purple'
                }`}
              />
              {urlErrors.github && (
                <p className="text-[11px] text-red-500 font-medium">{urlErrors.github}</p>
              )}
            </div>

            {/* LeetCode */}
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <label className="font-semibold text-tf-text-primary flex items-center gap-1.5">
                  <Code2 className="w-3.5 h-3.5 text-amber-600" /> LeetCode Profile
                </label>
                {form.socialLinks.leetcode && !urlErrors.leetcode && (
                  <a
                    href={form.socialLinks.leetcode}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[11px] text-tf-purple font-semibold hover:underline inline-flex items-center gap-0.5"
                  >
                    <span>Open Profile</span>
                    <ExternalLink className="w-2.5 h-2.5" />
                  </a>
                )}
              </div>
              <input
                type="text"
                placeholder="https://leetcode.com/username"
                value={form.socialLinks.leetcode}
                onChange={(e) => handleLinkChange('leetcode', e.target.value)}
                onBlur={() => handleLinkBlur('leetcode')}
                className={`w-full px-3 py-2 rounded-xl border outline-none ${
                  urlErrors.leetcode ? 'border-red-400 bg-red-50/20' : 'border-tf-border focus:border-tf-purple'
                }`}
              />
              {urlErrors.leetcode && (
                <p className="text-[11px] text-red-500 font-medium">{urlErrors.leetcode}</p>
              )}
            </div>

            {/* Personal Portfolio */}
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <label className="font-semibold text-tf-text-primary flex items-center gap-1.5">
                  <Globe className="w-3.5 h-3.5 text-tf-purple" /> Personal Portfolio Website
                </label>
                {form.socialLinks.portfolio && !urlErrors.portfolio && (
                  <a
                    href={form.socialLinks.portfolio}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[11px] text-tf-purple font-semibold hover:underline inline-flex items-center gap-0.5"
                  >
                    <span>Open Portfolio</span>
                    <ExternalLink className="w-2.5 h-2.5" />
                  </a>
                )}
              </div>
              <input
                type="text"
                placeholder="https://yourportfolio.dev"
                value={form.socialLinks.portfolio}
                onChange={(e) => handleLinkChange('portfolio', e.target.value)}
                onBlur={() => handleLinkBlur('portfolio')}
                className={`w-full px-3 py-2 rounded-xl border outline-none ${
                  urlErrors.portfolio ? 'border-red-400 bg-red-50/20' : 'border-tf-border focus:border-tf-purple'
                }`}
              />
              {urlErrors.portfolio && (
                <p className="text-[11px] text-red-500 font-medium">{urlErrors.portfolio}</p>
              )}
            </div>
          </div>

          {/* Additional Links List */}
          <div className="pt-3 border-t border-tf-border/60 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-xs font-bold text-tf-text-primary">Additional Professional Profiles</h4>
                <p className="text-[11px] text-tf-text-muted">
                  Showcase competitive coding, open-source work, design portfolios, or research profiles
                </p>
              </div>
              <button
                type="button"
                onClick={handleAddAdditionalLink}
                className="px-3 py-1.5 rounded-xl border border-tf-purple text-tf-purple hover:bg-tf-soft-purple text-xs font-bold inline-flex items-center gap-1 shadow-xs"
              >
                <Plus className="w-3 h-3" />
                <span>Add Link</span>
              </button>
            </div>

            {form.socialLinks.additionalLinks?.map((link, idx) => (
              <div
                key={idx}
                className="p-3 bg-tf-bg-primary rounded-xl border border-tf-border space-y-2"
              >
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 text-xs">
                  {/* Platform Selector */}
                  <div className="sm:col-span-3">
                    <select
                      value={link.platform}
                      onChange={(e) => handleUpdateAdditionalLink(idx, 'platform', e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-tf-border bg-white text-xs font-medium"
                    >
                      {ADDITIONAL_PLATFORMS.map((p) => (
                        <option key={p} value={p}>
                          {p}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Title / Label */}
                  <div className="sm:col-span-3">
                    <input
                      type="text"
                      placeholder="Label (optional)"
                      value={link.title || ''}
                      onChange={(e) => handleUpdateAdditionalLink(idx, 'title', e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-tf-border text-xs"
                    />
                  </div>

                  {/* URL */}
                  <div className="sm:col-span-5">
                    <input
                      type="text"
                      placeholder={`https://${link.platform?.toLowerCase() || 'example'}.com/...`}
                      value={link.url}
                      onChange={(e) => handleUpdateAdditionalLink(idx, 'url', e.target.value)}
                      onBlur={() => handleBlurAdditionalLink(idx)}
                      className={`w-full px-2.5 py-1.5 rounded-lg border text-xs outline-none ${
                        urlErrors.additionalLinks?.[idx]
                          ? 'border-red-400 bg-red-50/20'
                          : 'border-tf-border'
                      }`}
                    />
                    {urlErrors.additionalLinks?.[idx] && (
                      <p className="text-[10px] text-red-500 mt-0.5">
                        {urlErrors.additionalLinks[idx]}
                      </p>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="sm:col-span-1 flex items-center justify-end gap-1">
                    {link.url && !urlErrors.additionalLinks?.[idx] && (
                      <a
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-1.5 text-tf-purple hover:bg-tf-soft-purple rounded-lg"
                        title="Open profile"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => handleRemoveAdditionalLink(idx)}
                      className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg"
                      title="Remove link"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ─────────────────────────────────────────────────────────────────── */}
        {/* 4. ACADEMIC EDUCATION & ELIGIBILITY BASELINE                         */}
        {/* ─────────────────────────────────────────────────────────────────── */}
        <div className="bg-white p-6 sm:p-7 rounded-2xl border border-tf-border shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-tf-border/60">
            <h3 className="text-sm font-bold text-tf-text-primary flex items-center gap-2">
              <GraduationCap className="w-4 h-4 text-tf-purple" />
              <span>Academic Education & Eligibility Baseline</span>
            </h3>
            <span className="text-[11px] text-tf-text-muted">Automated criteria comparison</span>
          </div>

          <p className="text-xs text-tf-text-secondary leading-relaxed">
            These parameters are compared directly by the automated Eligibility Checker against recruiter criteria (CGPA threshold, eligible branches, and active backlogs).
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div>
              <label className="block font-semibold text-tf-text-primary mb-1">
                Institution / University
              </label>
              <input
                type="text"
                placeholder="e.g. University of Illinois"
                value={form.education.institution}
                onChange={(e) =>
                  setForm({ ...form, education: { ...form.education, institution: e.target.value } })
                }
                className="w-full px-3 py-2 rounded-xl border border-tf-border focus:border-tf-purple outline-none"
              />
            </div>

            <div>
              <label className="block font-semibold text-tf-text-primary mb-1">Degree</label>
              <input
                type="text"
                placeholder="e.g. B.Tech / B.S / MCA"
                value={form.education.degree}
                onChange={(e) =>
                  setForm({ ...form, education: { ...form.education, degree: e.target.value } })
                }
                className="w-full px-3 py-2 rounded-xl border border-tf-border focus:border-tf-purple outline-none"
              />
            </div>

            <div>
              <label className="block font-semibold text-tf-text-primary mb-1">Academic Branch</label>
              <input
                type="text"
                placeholder="e.g. Computer Science & Engineering"
                value={form.education.branch}
                onChange={(e) =>
                  setForm({ ...form, education: { ...form.education, branch: e.target.value } })
                }
                className="w-full px-3 py-2 rounded-xl border border-tf-border focus:border-tf-purple outline-none"
              />
            </div>

            <div>
              <label className="block font-semibold text-tf-text-primary mb-1">CGPA / GPA (Out of 10.0)</label>
              <input
                type="number"
                step="0.01"
                min="0"
                max="10"
                value={form.education.cgpa}
                onChange={(e) =>
                  setForm({
                    ...form,
                    education: { ...form.education, cgpa: parseFloat(e.target.value) || 0 },
                  })
                }
                className="w-full px-3 py-2 rounded-xl border border-tf-border focus:border-tf-purple outline-none"
              />
            </div>

            <div>
              <label className="block font-semibold text-tf-text-primary mb-1">Current Active Backlogs</label>
              <input
                type="number"
                min="0"
                value={form.education.backlogs}
                onChange={(e) =>
                  setForm({
                    ...form,
                    education: { ...form.education, backlogs: parseInt(e.target.value) || 0 },
                  })
                }
                className="w-full px-3 py-2 rounded-xl border border-tf-border focus:border-tf-purple outline-none"
              />
            </div>

            <div>
              <label className="block font-semibold text-tf-text-primary mb-1">Passing Year</label>
              <input
                type="number"
                value={form.education.passingYear}
                onChange={(e) =>
                  setForm({
                    ...form,
                    education: { ...form.education, passingYear: parseInt(e.target.value) || 2024 },
                  })
                }
                className="w-full px-3 py-2 rounded-xl border border-tf-border focus:border-tf-purple outline-none"
              />
            </div>
          </div>
        </div>

        {/* ─────────────────────────────────────────────────────────────────── */}
        {/* 5. TECHNICAL SKILLS SHOWCASE                                        */}
        {/* ─────────────────────────────────────────────────────────────────── */}
        <div className="bg-white p-6 sm:p-7 rounded-2xl border border-tf-border shadow-xs space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-2 border-b border-tf-border/60 gap-1">
            <div>
              <h3 className="text-sm font-bold text-tf-text-primary flex items-center gap-2">
                <Target className="w-4 h-4 text-tf-purple" />
                <span>Technical Skills Showcase</span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-tf-soft-purple text-tf-purple">
                  {form.categorizedSkills?.length || 0} Skills
                </span>
              </h3>
              <p className="text-[11px] text-tf-text-muted mt-0.5">
                Organize technical competencies by domain, specify proficiency, and differentiate declared vs resume-extracted skills
              </p>
            </div>
          </div>

          {/* Add Skill Controls */}
          <div className="p-4 bg-tf-bg-primary rounded-xl border border-tf-border space-y-3">
            <h4 className="text-xs font-bold text-tf-text-primary">Add Technical Competency</h4>
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 text-xs">
              <div className="sm:col-span-5">
                <input
                  type="text"
                  placeholder="Skill name (e.g. React, Docker, Python, PostgreSQL)..."
                  value={newSkillName}
                  onChange={(e) => setNewSkillName(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddSkill())}
                  className="w-full px-3 py-2 rounded-xl border border-tf-border bg-white text-xs focus:border-tf-purple outline-none"
                />
              </div>

              <div className="sm:col-span-4">
                <select
                  value={newSkillCategory}
                  onChange={(e) => setNewSkillCategory(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-tf-border bg-white text-xs font-medium focus:border-tf-purple outline-none"
                >
                  {SKILL_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <select
                  value={newSkillProficiency}
                  onChange={(e) => setNewSkillProficiency(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-tf-border bg-white text-xs font-medium focus:border-tf-purple outline-none"
                >
                  {PROFICIENCY_LEVELS.map((lvl) => (
                    <option key={lvl} value={lvl}>
                      {lvl}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-1">
                <button
                  type="button"
                  onClick={handleAddSkill}
                  className="w-full h-full py-2 bg-tf-purple hover:bg-tf-purple-deep text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1 shadow-xs transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span className="sm:hidden">Add Skill</span>
                </button>
              </div>
            </div>
          </div>

          {/* Category Filter Pills */}
          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            <button
              type="button"
              onClick={() => setActiveSkillCategoryTab('All')}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                activeSkillCategoryTab === 'All'
                  ? 'bg-tf-purple text-white shadow-xs'
                  : 'bg-tf-bg-secondary text-tf-text-secondary hover:text-tf-text-primary'
              }`}
            >
              All ({form.categorizedSkills?.length || 0})
            </button>
            {SKILL_CATEGORIES.map((cat) => {
              const count = (form.categorizedSkills || []).filter((s) => s.category === cat).length;
              if (count === 0 && activeSkillCategoryTab !== cat) return null;
              return (
                <button
                  type="button"
                  key={cat}
                  onClick={() => setActiveSkillCategoryTab(cat)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
                    activeSkillCategoryTab === cat
                      ? 'bg-tf-purple text-white shadow-xs'
                      : 'bg-tf-bg-secondary text-tf-text-secondary hover:text-tf-text-primary'
                  }`}
                >
                  {cat} ({count})
                </button>
              );
            })}
          </div>

          {/* Skills Grid */}
          <div className="space-y-4 pt-1">
            {filteredSkills.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {filteredSkills.map((skill) => (
                  <div
                    key={skill.name}
                    className="p-3 bg-white rounded-xl border border-tf-border hover:border-tf-purple/40 shadow-2xs flex items-center justify-between gap-2 transition-all"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-xs text-tf-text-primary truncate">
                          {skill.name}
                        </span>
                        {skill.source === 'resume' ? (
                          <span
                            className="px-1.5 py-0.2 rounded text-[9px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200"
                            title="Verified from uploaded resume"
                          >
                            Resume
                          </span>
                        ) : (
                          <span
                            className="px-1.5 py-0.2 rounded text-[9px] font-semibold bg-slate-100 text-slate-600 border border-slate-200"
                            title="Candidate declared"
                          >
                            Declared
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2 mt-1 text-[10px] text-tf-text-muted">
                        <span className="truncate">{skill.category}</span>
                        {skill.proficiency && (
                          <>
                            <span>•</span>
                            <span className="font-bold text-tf-purple">
                              {skill.proficiency}
                            </span>
                          </>
                        )}
                      </div>
                    </div>

                    {/* Delete action */}
                    <button
                      type="button"
                      onClick={() => handleRemoveSkill(skill.name)}
                      className="p-1 text-tf-text-muted hover:text-red-500 rounded-lg transition-colors shrink-0"
                      title="Remove skill"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-8 text-center bg-tf-bg-primary rounded-xl border border-dashed border-tf-border">
                <Target className="w-8 h-8 text-tf-text-muted mx-auto mb-2 opacity-50" />
                <p className="text-xs text-tf-text-muted">
                  No skills listed in {activeSkillCategoryTab === 'All' ? 'profile' : activeSkillCategoryTab}. Use the form above to add your technical proficiencies.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* ─────────────────────────────────────────────────────────────────── */}
        {/* 6. CAREER PREFERENCES & TARGET ROLES                                */}
        {/* ─────────────────────────────────────────────────────────────────── */}
        <div className="bg-white p-6 sm:p-7 rounded-2xl border border-tf-border shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-tf-border/60">
            <h3 className="text-sm font-bold text-tf-text-primary flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-tf-purple" />
              <span>Target Roles & Career Interests</span>
            </h3>
            <span className="text-[11px] text-tf-text-muted">Matches job discovery recommendations</span>
          </div>

          <div className="space-y-3">
            <div className="flex gap-2 text-xs">
              <input
                type="text"
                placeholder="Target role title (e.g. Senior Backend Engineer, DevOps Specialist)..."
                value={newRole}
                onChange={(e) => setNewRole(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddRole())}
                className="flex-1 px-3 py-2 rounded-xl border border-tf-border focus:border-tf-purple outline-none"
              />
              <button
                type="button"
                onClick={handleAddRole}
                className="px-4 py-2 bg-tf-bg-secondary hover:bg-tf-soft-purple text-tf-purple font-bold text-xs rounded-xl flex items-center gap-1 transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Role</span>
              </button>
            </div>

            <div className="flex flex-wrap gap-2 pt-1">
              {form.careerInterests.preferredRoles?.map((role) => (
                <span
                  key={role}
                  className="px-3 py-1 bg-white border border-tf-border rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-2xs"
                >
                  <span>{role}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveRole(role)}
                    className="hover:text-red-600 text-tf-text-muted"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* ─────────────────────────────────────────────────────────────────── */}
        {/* FLOATING / STICKY SUBMIT BAR                                        */}
        {/* ─────────────────────────────────────────────────────────────────── */}
        <div className="sticky bottom-4 z-20 bg-white/95 backdrop-blur-md p-4 rounded-2xl border border-tf-border shadow-lg flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="text-xs text-tf-text-secondary">
              Profile Score: <span className="font-bold text-tf-purple">{liveCompletion}%</span>
            </span>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2.5 bg-tf-purple hover:bg-tf-purple-deep text-white font-bold text-xs rounded-xl shadow-md flex items-center gap-2 disabled:opacity-60 transition-all hover:shadow-lg"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            <span>Save Profile Portfolio</span>
          </button>
        </div>
      </form>

      {/* ───────────────────────────────────────────────────────────────────── */}
      {/* FULL RESOLUTION ORIGINAL PHOTO MODAL LIGHTBOX                         */}
      {/* ───────────────────────────────────────────────────────────────────── */}
      <AnimatePresence>
        {showPhotoModal && form.profilePhoto && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div
              key="photo-modal-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15, ease: 'easeOut' }}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setShowPhotoModal(false);
              }}
              className="fixed inset-0 bg-black/80 backdrop-blur-xs cursor-pointer"
            />

            {/* Modal Dialog Card */}
            <motion.div
              key="photo-modal-dialog"
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.15, ease: 'easeOut' }}
              className="relative z-10 bg-white rounded-2xl overflow-hidden max-w-2xl w-full max-h-[90vh] shadow-2xl flex flex-col"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between p-4 border-b border-tf-border bg-tf-bg-primary">
                <div className="flex items-center gap-2">
                  <Camera className="w-4 h-4 text-tf-purple" />
                  <h4 className="font-bold text-sm text-tf-text-primary">
                    Profile Picture
                  </h4>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setShowPhotoModal(false);
                  }}
                  className="p-1 rounded-lg hover:bg-slate-200 text-tf-text-secondary transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-4 bg-slate-900 flex items-center justify-center overflow-auto max-h-[70vh]">
                <img
                  src={form.profilePhoto}
                  alt={user?.fullName || 'Profile Picture'}
                  className="max-w-full max-h-[65vh] object-contain rounded-lg shadow-md select-none"
                  style={{ imageRendering: 'high-quality' }}
                />
              </div>

              <div className="p-3 bg-white border-t border-tf-border flex items-center justify-end">
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setShowPhotoModal(false);
                  }}
                  className="px-4 py-1.5 bg-tf-purple text-white font-bold rounded-lg hover:bg-tf-purple-deep transition-colors"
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
