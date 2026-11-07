import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Eye, EyeOff, Mail, Lock, User, Briefcase, Users, Building2, Award,
  AlertCircle, Loader2, CheckCircle2
} from 'lucide-react';
import AuthLayout from '../../layouts/AuthLayout';
import { useAuth } from '../../context/AuthContext';

const ROLE_TABS = [
  { id: 'candidate', label: 'Candidate',  icon: User,     desc: 'Find jobs & develop your career' },
  { id: 'recruiter', label: 'Recruiter',  icon: Briefcase, desc: 'Post jobs & hire top talent' },
  { id: 'employee',  label: 'Employee',   icon: Users,     desc: 'Grow skills & collaborate' },
];

const PASSWORD_RULES = [
  { label: 'At least 8 characters', test: (v) => v.length >= 8 },
  { label: 'Contains a number',     test: (v) => /\d/.test(v) },
];

export default function RegisterPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { register, isAuthenticated, activeRole, getDashboardRoute } = useAuth();

  const defaultRole = searchParams.get('role') || 'candidate';
  const [activeTab, setActiveTab] = useState(
    ROLE_TABS.find((t) => t.id === defaultRole) ? defaultRole : 'candidate'
  );

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
    companyName: '',
    designation: '',
  });
  const [showPassword, setShowPassword]       = useState(false);
  const [showConfirmPw, setShowConfirmPw]     = useState(false);
  const [errors, setErrors]                   = useState({});
  const [apiError, setApiError]               = useState('');
  const [successMsg, setSuccessMsg]           = useState('');
  const [loading, setLoading]                 = useState(false);

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated && activeRole) {
      navigate(getDashboardRoute(activeRole), { replace: true });
    }
  }, [isAuthenticated, activeRole, navigate, getDashboardRoute]);

  const validate = () => {
    const errs = {};
    if (!form.fullName.trim()) errs.fullName = 'Full name is required';
    else if (form.fullName.trim().length < 2) errs.fullName = 'Name must be at least 2 characters';

    if (!form.email.trim()) errs.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.email = 'Enter a valid email address';

    if (!form.password) errs.password = 'Password is required';
    else if (form.password.length < 8) errs.password = 'Password must be at least 8 characters';

    if (!form.confirmPassword) errs.confirmPassword = 'Please confirm your password';
    else if (form.password !== form.confirmPassword) errs.confirmPassword = 'Passwords do not match';

    if (activeTab === 'recruiter') {
      if (!form.companyName.trim()) errs.companyName = 'Company name is required';
      if (!form.designation.trim()) errs.designation = 'Your designation is required';
    }

    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError('');
    setSuccessMsg('');
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setLoading(true);
    try {
      const payload = {
        fullName: form.fullName.trim(),
        email: form.email.trim().toLowerCase(),
        password: form.password,
        confirmPassword: form.confirmPassword,
        role: activeTab,
        ...(activeTab === 'recruiter'
          ? { companyName: form.companyName.trim(), designation: form.designation.trim() }
          : {}),
      };
      const data = await register(payload);

      // Check if it was a new role added to existing account
      if (data?.message?.toLowerCase().includes('role') || data?.message?.toLowerCase().includes('existing')) {
        setSuccessMsg('New role added to your existing account! Redirecting…');
      } else {
        setSuccessMsg('Account created! Redirecting to your dashboard…');
      }

      setTimeout(() => {
        navigate(getDashboardRoute(activeTab), { replace: true });
      }, 1200);
    } catch (err) {
      const msg = err.response?.data?.message || 'Registration failed. Please try again.';
      setApiError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }));
    if (apiError) setApiError('');
    if (successMsg) setSuccessMsg('');
  };

  const handleTabChange = (tabId) => {
    setActiveTab(tabId);
    setErrors({});
    setApiError('');
    setSuccessMsg('');
  };

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Join thousands building their future with Talentflow"
    >
      {/* ─── Role Tabs ─────────────────────────────────────────────── */}
      <div className="flex gap-1 bg-tf-bg-secondary rounded-xl p-1 mb-6">
        {ROLE_TABS.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => handleTabChange(tab.id)}
              className={`flex-1 flex flex-col items-center gap-0.5 py-2.5 px-2 rounded-lg text-xs font-medium transition-all duration-200 ${
                activeTab === tab.id
                  ? 'bg-white text-tf-purple shadow-sm border border-tf-purple-border'
                  : 'text-tf-text-muted hover:text-tf-text-secondary'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Active tab description */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 4 }}
          transition={{ duration: 0.2 }}
          className="mb-5 px-3 py-2 rounded-lg bg-tf-soft-purple/40 border border-tf-purple-border"
        >
          <p className="text-xs text-tf-purple font-medium">
            {ROLE_TABS.find((t) => t.id === activeTab)?.desc}
          </p>
        </motion.div>
      </AnimatePresence>

      {/* ─── Form ──────────────────────────────────────────────────── */}
      <form onSubmit={handleSubmit} noValidate className="space-y-4">

        {/* Full Name */}
        <Field
          label="Full Name"
          icon={<User className="w-4 h-4 text-tf-text-muted" />}
          error={errors.fullName}
        >
          <input
            type="text"
            value={form.fullName}
            onChange={handleChange('fullName')}
            placeholder="Jane Smith"
            autoComplete="name"
            className={inputClass(errors.fullName)}
          />
        </Field>

        {/* Email */}
        <Field label="Email address" icon={<Mail className="w-4 h-4 text-tf-text-muted" />} error={errors.email}>
          <input
            type="email"
            value={form.email}
            onChange={handleChange('email')}
            placeholder="you@example.com"
            autoComplete="email"
            className={inputClass(errors.email)}
          />
        </Field>

        {/* Recruiter extra fields */}
        <AnimatePresence>
          {activeTab === 'recruiter' && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="space-y-4 overflow-hidden"
            >
              <Field
                label="Company Name"
                icon={<Building2 className="w-4 h-4 text-tf-text-muted" />}
                error={errors.companyName}
              >
                <input
                  type="text"
                  value={form.companyName}
                  onChange={handleChange('companyName')}
                  placeholder="Acme Corporation"
                  className={inputClass(errors.companyName)}
                />
              </Field>

              <Field
                label="Your Designation"
                icon={<Award className="w-4 h-4 text-tf-text-muted" />}
                error={errors.designation}
              >
                <input
                  type="text"
                  value={form.designation}
                  onChange={handleChange('designation')}
                  placeholder="HR Manager / Talent Acquisition Lead"
                  className={inputClass(errors.designation)}
                />
              </Field>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Password */}
        <Field label="Password" icon={<Lock className="w-4 h-4 text-tf-text-muted" />} error={errors.password}>
          <input
            type={showPassword ? 'text' : 'password'}
            value={form.password}
            onChange={handleChange('password')}
            placeholder="At least 8 characters"
            autoComplete="new-password"
            className={`${inputClass(errors.password)} pr-10`}
          />
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-tf-text-muted hover:text-tf-text-secondary transition-colors"
          >
            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </Field>

        {/* Password strength */}
        {form.password && (
          <div className="flex gap-3 -mt-2">
            {PASSWORD_RULES.map((r) => (
              <span
                key={r.label}
                className={`text-xs flex items-center gap-1 ${r.test(form.password) ? 'text-tf-success' : 'text-tf-text-muted'}`}
              >
                <CheckCircle2 className={`w-3 h-3 ${r.test(form.password) ? 'text-tf-success' : 'text-tf-border'}`} />
                {r.label}
              </span>
            ))}
          </div>
        )}

        {/* Confirm Password */}
        <Field
          label="Confirm Password"
          icon={<Lock className="w-4 h-4 text-tf-text-muted" />}
          error={errors.confirmPassword}
        >
          <input
            type={showConfirmPw ? 'text' : 'password'}
            value={form.confirmPassword}
            onChange={handleChange('confirmPassword')}
            placeholder="Repeat your password"
            autoComplete="new-password"
            className={`${inputClass(errors.confirmPassword)} pr-10`}
          />
          <button
            type="button"
            onClick={() => setShowConfirmPw((v) => !v)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-tf-text-muted hover:text-tf-text-secondary transition-colors"
          >
            {showConfirmPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </Field>

        {/* API Error */}
        <AnimatePresence>
          {apiError && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="flex items-start gap-2 p-3 bg-red-50 border border-tf-error/30 rounded-xl text-sm text-tf-error"
            >
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              {apiError}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Success Message */}
        <AnimatePresence>
          {successMsg && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="flex items-start gap-2 p-3 bg-green-50 border border-tf-success/30 rounded-xl text-sm text-tf-success"
            >
              <CheckCircle2 className="w-4 h-4 flex-shrink-0 mt-0.5" />
              {successMsg}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Terms note */}
        <p className="text-xs text-tf-text-muted">
          By creating an account, you agree to Talentflow's{' '}
          <Link to="#" className="text-tf-purple hover:underline">Terms of Service</Link> and{' '}
          <Link to="#" className="text-tf-purple hover:underline">Privacy Policy</Link>.
        </p>

        {/* Submit */}
        <button
          type="submit"
          disabled={loading || !!successMsg}
          className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-tf-purple hover:bg-tf-purple-deep text-white text-sm font-semibold rounded-xl transition-all duration-200 shadow-md hover:shadow-lg disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {loading ? (
            <><Loader2 className="w-4 h-4 animate-spin" /> Creating account…</>
          ) : (
            <>Create {ROLE_TABS.find((t) => t.id === activeTab)?.label} Account</>
          )}
        </button>
      </form>

      {/* ─── Login link ────────────────────────────────────────────── */}
      <p className="text-center text-sm text-tf-text-muted mt-6">
        Already have an account?{' '}
        <Link
          to={`/login?role=${activeTab}`}
          className="text-tf-purple hover:text-tf-purple-deep font-medium transition-colors"
        >
          Sign in
        </Link>
      </p>
    </AuthLayout>
  );
}

// ─── Reusable Field wrapper ──────────────────────────────────────────────────
function Field({ label, icon, error, children }) {
  return (
    <div>
      <label className="block text-sm font-medium text-tf-text-primary mb-1.5">{label}</label>
      <div className="relative">
        <div className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none">{icon}</div>
        {children}
      </div>
      {error && (
        <p className="mt-1 text-xs text-tf-error flex items-center gap-1">
          <AlertCircle className="w-3 h-3" /> {error}
        </p>
      )}
    </div>
  );
}

function inputClass(hasError) {
  return `w-full pl-9 py-2.5 rounded-xl border text-sm text-tf-text-primary placeholder:text-tf-text-disabled bg-white transition-colors outline-none focus:ring-2 focus:ring-tf-purple/20 ${
    hasError ? 'border-tf-error focus:border-tf-error' : 'border-tf-border focus:border-tf-purple'
  }`;
}
