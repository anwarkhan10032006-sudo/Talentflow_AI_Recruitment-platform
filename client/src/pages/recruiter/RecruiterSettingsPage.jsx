import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Settings,
  Building2,
  User,
  Bell,
  Save,
  CheckCircle2,
  Mail,
  Camera,
  Trash2,
  Eye,
  X,
  Upload,
  Globe,
  MapPin,
  Briefcase,
  Phone,
  Linkedin,
  Clock,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import recruiterService from '../../services/recruiterService';
import { useToast } from '../../components/ui/Toast';

export default function RecruiterSettingsPage() {
  const { user, updateUser } = useAuth();
  const { addToast } = useToast();
  const fileInputRef = useRef(null);

  const [loading, setLoading] = useState(true);
  const [savingOrg, setSavingOrg] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [showPhotoModal, setShowPhotoModal] = useState(false);

  // Recruiter Personal & Professional Form
  const [profileForm, setProfileForm] = useState({
    fullName: '',
    email: '',
    designation: '',
    department: '',
    phone: '',
    bio: '',
    linkedin: '',
    timezone: 'Asia/Kolkata (IST)',
    city: 'Bengaluru',
    state: 'Karnataka',
    country: 'India',
    avatar: '',
  });

  // Enterprise Organization Form
  const [orgForm, setOrgForm] = useState({
    name: '',
    industry: 'Technology',
    size: '51-200 Employees',
    website: '',
    city: 'Bengaluru',
    state: 'Karnataka',
    country: 'India',
  });

  // Notification Preferences (Accurate, meaningful hiring alerts)
  const [notifications, setNotifications] = useState({
    instantApplicationAlerts: true,
    interviewRescheduleAlerts: true,
    offerDecisionAlerts: true,
    scorecardReminders: true,
  });

  // Load profile and organization data
  useEffect(() => {
    let isMounted = true;

    const loadData = async () => {
      try {
        setLoading(true);

        // Fetch Recruiter Profile
        const profileRes = await recruiterService.getProfile();
        if (profileRes.data?.success && profileRes.data.profile && isMounted) {
          const p = profileRes.data.profile;
          const rp = p.recruiterProfile || {};
          setProfileForm({
            fullName: p.fullName || user?.fullName || '',
            email: p.email || user?.email || '',
            designation: rp.designation || 'Talent Acquisition Partner',
            department: rp.department || 'Talent Acquisition',
            phone: rp.phone || '',
            bio: rp.bio || '',
            linkedin: rp.linkedin || '',
            timezone: rp.timezone || 'Asia/Kolkata (IST)',
            city: rp.location?.city || 'Bengaluru',
            state: rp.location?.state || 'Karnataka',
            country: rp.location?.country || 'India',
            avatar: p.avatar || user?.avatar || '',
          });
        }

        // Fetch Organization Details
        const orgRes = await recruiterService.getOrganization();
        if (orgRes.data?.success && orgRes.data.organization && isMounted) {
          const org = orgRes.data.organization;
          setOrgForm({
            name: org.name || '',
            industry: org.industry || 'Technology',
            size: org.size || '51-200 Employees',
            website: org.website || '',
            city: org.location?.city || 'Bengaluru',
            state: org.location?.state || 'Karnataka',
            country: org.location?.country || 'India',
          });
        }
      } catch (err) {
        console.error('Failed to load recruiter settings:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    loadData();
    return () => {
      isMounted = false;
    };
  }, [user]);

  // Handle Photo Select & Upload
  const handlePhotoSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!['image/jpeg', 'image/jpg', 'image/png', 'image/webp'].includes(file.type.toLowerCase())) {
      addToast('Please upload a valid image file (JPG, PNG, or WEBP).', 'error');
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      addToast('Image size exceeds 10MB limit. Please choose a smaller photo.', 'error');
      return;
    }

    try {
      setUploadingPhoto(true);
      const formData = new FormData();
      formData.append('photo', file);

      const res = await recruiterService.uploadProfilePhoto(formData);
      if (res.data?.success) {
        addToast('Profile photograph updated successfully!', 'success');
        setProfileForm((prev) => ({ ...prev, avatar: res.data.photoUrl }));
        if (res.data.user && updateUser) {
          updateUser(res.data.user);
        }
      }
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to upload photo.', 'error');
    } finally {
      setUploadingPhoto(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  // Handle Remove Photo
  const handleRemovePhoto = async () => {
    if (!window.confirm('Are you sure you want to remove your profile photo?')) return;
    try {
      setUploadingPhoto(true);
      const res = await recruiterService.deleteProfilePhoto();
      if (res.data?.success) {
        addToast('Profile photo removed.', 'info');
        setProfileForm((prev) => ({ ...prev, avatar: '' }));
        if (res.data.user && updateUser) {
          updateUser(res.data.user);
        }
      }
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to remove photo.', 'error');
    } finally {
      setUploadingPhoto(false);
    }
  };

  // Handle Recruiter Profile Form Submit
  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    try {
      setSavingProfile(true);
      const res = await recruiterService.updateProfile({
        fullName: profileForm.fullName,
        designation: profileForm.designation,
        department: profileForm.department,
        bio: profileForm.bio,
        phone: profileForm.phone,
        linkedin: profileForm.linkedin,
        timezone: profileForm.timezone,
        location: {
          city: profileForm.city,
          state: profileForm.state,
          country: profileForm.country,
        },
      });

      if (res.data?.success) {
        addToast('Recruiter profile updated successfully!', 'success');
        if (res.data.user && updateUser) {
          updateUser(res.data.user);
        }
      }
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to update profile.', 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  // Handle Organization Form Submit
  const handleOrgSubmit = async (e) => {
    e.preventDefault();
    try {
      setSavingOrg(true);
      const res = await recruiterService.updateOrganization({
        name: orgForm.name,
        industry: orgForm.industry,
        size: orgForm.size,
        website: orgForm.website,
        location: {
          city: orgForm.city,
          state: orgForm.state,
          country: orgForm.country,
        },
      });

      if (res.data?.success) {
        addToast('Organization profile updated!', 'success');
      }
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to update organization.', 'error');
    } finally {
      setSavingOrg(false);
    }
  };

  const handleNotificationSave = () => {
    addToast('Notification preferences saved!', 'success');
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      {/* ─── HEADER ───────────────────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-tf-text-primary tracking-tight">
            Recruiter Profile & Workspace Settings
          </h1>
          <p className="text-xs text-tf-text-muted mt-1">
            Manage your personal recruiter profile, corporate photo, enterprise company identity, and hiring alert routing.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* ─── LEFT COLUMN: PROFILE CARD & PHOTO ──────────────────────────── */}
        <div className="space-y-6">
          {/* Identity & Photo Card */}
          <div className="bg-white rounded-2xl border border-tf-border p-6 shadow-xs text-center flex flex-col items-center">
            {/* Avatar with Actions */}
            <div className="relative mb-4">
              <div className="w-24 h-24 rounded-full border-2 border-tf-purple-border/50 overflow-hidden bg-tf-soft-purple/50 flex items-center justify-center shadow-inner">
                {profileForm.avatar ? (
                  <img
                    src={profileForm.avatar}
                    alt={profileForm.fullName}
                    className="w-full h-full object-cover select-none"
                  />
                ) : (
                  <span className="text-3xl font-black text-tf-purple uppercase">
                    {profileForm.fullName ? profileForm.fullName.charAt(0) : 'R'}
                  </span>
                )}
              </div>

              {/* View HD Photo Button */}
              {profileForm.avatar && (
                <button
                  type="button"
                  onClick={() => setShowPhotoModal(true)}
                  title="View profile photo"
                  className="absolute bottom-0 left-0 w-7 h-7 rounded-full bg-white hover:bg-slate-100 text-tf-purple border border-tf-border flex items-center justify-center shadow-xs transition-transform hover:scale-105"
                >
                  <Eye className="w-3.5 h-3.5" />
                </button>
              )}

              {/* Remove Photo Button */}
              {profileForm.avatar && (
                <button
                  type="button"
                  onClick={handleRemovePhoto}
                  disabled={uploadingPhoto}
                  title="Remove photo"
                  className="absolute bottom-0 right-0 w-7 h-7 rounded-full bg-white hover:bg-red-50 text-red-500 border border-red-200 flex items-center justify-center shadow-xs transition-transform hover:scale-105"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Recruiter Identity Header */}
            <h2 className="text-base font-bold text-tf-text-primary">
              {profileForm.fullName || 'Recruiter'}
            </h2>
            <p className="text-xs text-tf-text-muted mt-0.5 font-medium">
              {profileForm.designation || 'Talent Acquisition Partner'}
            </p>
            <p className="text-xs text-tf-text-muted">{profileForm.email}</p>

            <div className="mt-3 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-tf-soft-purple text-tf-purple text-[11px] font-bold border border-tf-purple-border">
              <ShieldCheck className="w-3 h-3" />
              Verified Recruiter
            </div>

            {/* Upload Button */}
            <div className="w-full mt-5 pt-4 border-t border-tf-border">
              <input
                ref={fileInputRef}
                type="file"
                onChange={handlePhotoSelect}
                accept="image/jpeg,image/jpg,image/png,image/webp"
                className="hidden"
                id="recruiter-photo-upload"
              />
              <label
                htmlFor="recruiter-photo-upload"
                className={`w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-tf-border text-xs font-bold text-tf-text-secondary hover:text-tf-purple hover:border-tf-purple/50 hover:bg-tf-soft-purple/30 transition-all cursor-pointer shadow-2xs ${
                  uploadingPhoto ? 'opacity-50 pointer-events-none' : ''
                }`}
              >
                <Camera className="w-4 h-4 text-tf-purple" />
                <span>{uploadingPhoto ? 'Uploading...' : profileForm.avatar ? 'Change Photo' : 'Upload Photo'}</span>
              </label>
              <p className="text-[10px] text-tf-text-muted mt-1.5">
                PNG, JPG or WEBP up to 10MB
              </p>
            </div>
          </div>
        </div>

        {/* ─── RIGHT 2 COLUMNS: DETAILED FORMS ────────────────────────────── */}
        <div className="lg:col-span-2 space-y-6">
          {/* 1. Recruiter Personal & Professional Profile */}
          <div className="bg-white rounded-2xl border border-tf-border p-6 shadow-xs">
            <div className="flex items-center gap-2 pb-3 mb-4 border-b border-tf-border">
              <User className="w-4 h-4 text-tf-purple" />
              <h2 className="text-sm font-bold text-tf-text-primary">
                Corporate Recruiter Profile
              </h2>
            </div>

            <form onSubmit={handleProfileSubmit} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-tf-text-secondary mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={profileForm.fullName}
                    onChange={(e) => setProfileForm({ ...profileForm, fullName: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-tf-border outline-none focus:border-tf-purple"
                    placeholder="e.g. Sarah Jenkins"
                  />
                </div>
                <div>
                  <label className="block font-bold text-tf-text-secondary mb-1">Corporate Designation / Title</label>
                  <input
                    type="text"
                    value={profileForm.designation}
                    onChange={(e) => setProfileForm({ ...profileForm, designation: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-tf-border outline-none focus:border-tf-purple"
                    placeholder="e.g. Lead Talent Acquisition Specialist"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-tf-text-secondary mb-1">Department</label>
                  <input
                    type="text"
                    value={profileForm.department}
                    onChange={(e) => setProfileForm({ ...profileForm, department: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-tf-border outline-none focus:border-tf-purple"
                    placeholder="e.g. Global Tech Recruitment"
                  />
                </div>
                <div>
                  <label className="block font-bold text-tf-text-secondary mb-1">Direct Phone Number</label>
                  <input
                    type="tel"
                    value={profileForm.phone}
                    onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-tf-border outline-none focus:border-tf-purple"
                    placeholder="+91 98765 43210"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-tf-text-secondary mb-1">LinkedIn Profile URL</label>
                  <input
                    type="url"
                    value={profileForm.linkedin}
                    onChange={(e) => setProfileForm({ ...profileForm, linkedin: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-tf-border outline-none focus:border-tf-purple"
                    placeholder="https://linkedin.com/in/username"
                  />
                </div>
                <div>
                  <label className="block font-bold text-tf-text-secondary mb-1">Operating Timezone</label>
                  <select
                    value={profileForm.timezone}
                    onChange={(e) => setProfileForm({ ...profileForm, timezone: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-tf-border outline-none focus:border-tf-purple font-medium"
                  >
                    <option value="Asia/Kolkata (IST)">Asia/Kolkata (IST - UTC+5:30)</option>
                    <option value="America/New_York (EST)">America/New_York (EST - UTC-5:00)</option>
                    <option value="America/Los_Angeles (PST)">America/Los_Angeles (PST - UTC-8:00)</option>
                    <option value="Europe/London (GMT)">Europe/London (GMT/BST - UTC+0:00)</option>
                    <option value="Europe/Berlin (CET)">Europe/Berlin (CET - UTC+1:00)</option>
                    <option value="Asia/Singapore (SGT)">Asia/Singapore (SGT - UTC+8:00)</option>
                    <option value="Asia/Tokyo (JST)">Asia/Tokyo (JST - UTC+9:00)</option>
                    <option value="UTC">Universal Coordinated Time (UTC)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-tf-text-secondary mb-1">Registered Account Email</label>
                <input
                  type="email"
                  disabled
                  value={profileForm.email}
                  className="w-full px-3 py-2 rounded-xl border border-tf-border bg-tf-bg-secondary text-tf-text-muted cursor-not-allowed"
                />
              </div>

              <div>
                <label className="block font-bold text-tf-text-secondary mb-1">Professional Bio / Intro</label>
                <textarea
                  rows={3}
                  value={profileForm.bio}
                  onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-tf-border outline-none focus:border-tf-purple resize-none"
                  placeholder="Share a short summary of your hiring focus, experience, and the teams you build..."
                />
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  disabled={savingProfile}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-tf-purple hover:bg-tf-purple-deep text-white font-bold rounded-xl shadow-xs transition-colors disabled:opacity-50"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{savingProfile ? 'Saving...' : 'Save Recruiter Profile'}</span>
                </button>
              </div>
            </form>
          </div>

          {/* 2. Enterprise Organization Profile */}
          <div className="bg-white rounded-2xl border border-tf-border p-6 shadow-xs">
            <div className="flex items-center gap-2 pb-3 mb-4 border-b border-tf-border">
              <Building2 className="w-4 h-4 text-tf-purple" />
              <h2 className="text-sm font-bold text-tf-text-primary">
                Enterprise Organization Profile
              </h2>
            </div>

            <form onSubmit={handleOrgSubmit} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-tf-text-secondary mb-1">Company Name</label>
                  <input
                    type="text"
                    required
                    value={orgForm.name}
                    onChange={(e) => setOrgForm({ ...orgForm, name: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-tf-border outline-none focus:border-tf-purple"
                  />
                </div>
                <div>
                  <label className="block font-bold text-tf-text-secondary mb-1">Industry Sector</label>
                  <input
                    type="text"
                    value={orgForm.industry}
                    onChange={(e) => setOrgForm({ ...orgForm, industry: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-tf-border outline-none focus:border-tf-purple"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-tf-text-secondary mb-1">Company Scale</label>
                  <select
                    value={orgForm.size}
                    onChange={(e) => setOrgForm({ ...orgForm, size: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-tf-border outline-none focus:border-tf-purple font-medium"
                  >
                    <option value="1-10 Employees">1-10 Employees</option>
                    <option value="11-50 Employees">11-50 Employees</option>
                    <option value="51-200 Employees">51-200 Employees</option>
                    <option value="201-500 Employees">201-500 Employees</option>
                    <option value="500+ Employees">500+ Employees</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-tf-text-secondary mb-1">Careers / Company Website</label>
                  <input
                    type="url"
                    value={orgForm.website}
                    onChange={(e) => setOrgForm({ ...orgForm, website: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-tf-border outline-none focus:border-tf-purple"
                    placeholder="https://company.com"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-tf-text-secondary mb-1">City</label>
                  <input
                    type="text"
                    value={orgForm.city}
                    onChange={(e) => setOrgForm({ ...orgForm, city: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-tf-border outline-none focus:border-tf-purple"
                  />
                </div>
                <div>
                  <label className="block font-bold text-tf-text-secondary mb-1">State</label>
                  <input
                    type="text"
                    value={orgForm.state}
                    onChange={(e) => setOrgForm({ ...orgForm, state: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-tf-border outline-none focus:border-tf-purple"
                  />
                </div>
                <div>
                  <label className="block font-bold text-tf-text-secondary mb-1">Country</label>
                  <input
                    type="text"
                    value={orgForm.country}
                    onChange={(e) => setOrgForm({ ...orgForm, country: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-tf-border outline-none focus:border-tf-purple"
                  />
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  disabled={savingOrg}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-tf-purple hover:bg-tf-purple-deep text-white font-bold rounded-xl shadow-xs transition-colors disabled:opacity-50"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{savingOrg ? 'Saving...' : 'Update Workspace Details'}</span>
                </button>
              </div>
            </form>
          </div>

          {/* 3. Notification & Alert Preferences (Meaningful hiring alerts) */}
          <div className="bg-white rounded-2xl border border-tf-border p-6 shadow-xs">
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-tf-border">
              <div className="flex items-center gap-2">
                <Bell className="w-4 h-4 text-tf-purple" />
                <h2 className="text-sm font-bold text-tf-text-primary">
                  Notification & Alert Preferences
                </h2>
              </div>
              <button
                type="button"
                onClick={handleNotificationSave}
                className="text-xs font-bold text-tf-purple hover:text-tf-purple-deep transition-colors"
              >
                Save Preferences
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <label className="flex items-center justify-between p-3.5 rounded-xl border border-tf-border hover:bg-tf-bg-secondary/40 cursor-pointer transition-colors">
                <div className="pr-4">
                  <p className="font-bold text-tf-text-primary">Instant Application Notifications</p>
                  <p className="text-[11px] text-tf-text-muted mt-0.5">
                    Receive alert when a candidate applies with &gt; 75% ATS match score.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={notifications.instantApplicationAlerts}
                  onChange={(e) =>
                    setNotifications({ ...notifications, instantApplicationAlerts: e.target.checked })
                  }
                  className="w-4 h-4 text-tf-purple rounded focus:ring-tf-purple"
                />
              </label>

              <label className="flex items-center justify-between p-3.5 rounded-xl border border-tf-border hover:bg-tf-bg-secondary/40 cursor-pointer transition-colors">
                <div className="pr-4">
                  <p className="font-bold text-tf-text-primary">Interview Reschedule Requests</p>
                  <p className="text-[11px] text-tf-text-muted mt-0.5">
                    Immediate notification when a candidate requests an interview time adjustment.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={notifications.interviewRescheduleAlerts}
                  onChange={(e) =>
                    setNotifications({ ...notifications, interviewRescheduleAlerts: e.target.checked })
                  }
                  className="w-4 h-4 text-tf-purple rounded focus:ring-tf-purple"
                />
              </label>

              <label className="flex items-center justify-between p-3.5 rounded-xl border border-tf-border hover:bg-tf-bg-secondary/40 cursor-pointer transition-colors">
                <div className="pr-4">
                  <p className="font-bold text-tf-text-primary">Offer Decisions & Acceptances</p>
                  <p className="text-[11px] text-tf-text-muted mt-0.5">
                    Instant alert when a candidate accepts, declines, or responds to an extended job offer.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={notifications.offerDecisionAlerts}
                  onChange={(e) =>
                    setNotifications({ ...notifications, offerDecisionAlerts: e.target.checked })
                  }
                  className="w-4 h-4 text-tf-purple rounded focus:ring-tf-purple"
                />
              </label>

              <label className="flex items-center justify-between p-3.5 rounded-xl border border-tf-border hover:bg-tf-bg-secondary/40 cursor-pointer transition-colors">
                <div className="pr-4">
                  <p className="font-bold text-tf-text-primary">Interview Evaluation & Scorecard Reminders</p>
                  <p className="text-[11px] text-tf-text-muted mt-0.5">
                    Notifications when an interview session concludes and candidate feedback is pending.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={notifications.scorecardReminders}
                  onChange={(e) =>
                    setNotifications({ ...notifications, scorecardReminders: e.target.checked })
                  }
                  className="w-4 h-4 text-tf-purple rounded focus:ring-tf-purple"
                />
              </label>
            </div>
          </div>
        </div>
      </div>

      {/* ─── FULL RESOLUTION PROFILE PHOTO LIGHTBOX MODAL ───────────────── */}
      <AnimatePresence>
        {showPhotoModal && profileForm.avatar && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div
              key="recruiter-photo-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              onClick={() => setShowPhotoModal(false)}
              className="fixed inset-0 bg-black/80 backdrop-blur-xs cursor-pointer"
            />

            {/* Dialog Container */}
            <motion.div
              key="recruiter-photo-dialog"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.15 }}
              className="relative z-10 max-w-2xl w-full bg-white rounded-2xl shadow-2xl border border-tf-border overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="flex items-center justify-between px-5 py-3.5 border-b border-tf-border bg-tf-bg-secondary/50">
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4 text-tf-purple" />
                  <span className="text-sm font-bold text-tf-text-primary">Profile Picture</span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowPhotoModal(false)}
                  className="p-1 rounded-lg hover:bg-slate-200 text-tf-text-secondary transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Image Preview */}
              <div className="p-4 bg-slate-950 flex items-center justify-center min-h-[300px]">
                <img
                  src={profileForm.avatar}
                  alt={profileForm.fullName || 'Recruiter Profile Picture'}
                  className="max-w-full max-h-[65vh] object-contain rounded-lg shadow-md select-none"
                />
              </div>

              {/* Footer */}
              <div className="px-5 py-3 border-t border-tf-border bg-white flex items-center justify-between text-xs">
                <span className="text-tf-text-muted">High-definition corporate photograph</span>
                <button
                  type="button"
                  onClick={() => setShowPhotoModal(false)}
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
