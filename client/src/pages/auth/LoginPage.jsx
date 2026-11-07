import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Eye, EyeOff, Mail, Lock, AlertCircle, Loader2, User, Briefcase, Users } from 'lucide-react';
import AuthLayout from '../../layouts/AuthLayout';
import { useAuth } from '../../context/AuthContext';

const ROLE_TABS = [
  { id: 'candidate', label: 'Candidate Portal', icon: User, desc: 'Find jobs & grow your career' },
  { id: 'recruiter', label: 'Recruiter Console', icon: Briefcase, desc: 'Hire top talent efficiently' },
  { id: 'employee', label: 'Employee Hub', icon: Users, desc: 'Develop skills & collaborate' },
];

export default function LoginPage() {
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { login, isAuthenticated, activeRole, getDashboardRoute } = useAuth();

  const defaultRole = searchParams.get('role') || 'candidate';
  const [activeTab, setActiveTab] = useState(
    ROLE_TABS.find((t) => t.id === defaultRole) ? defaultRole : 'candidate'
  );

  const [form, setForm] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [loading, setLoading] = useState(false);

  // If already authenticated, redirect to dashboard
  useEffect(() => {
    if (isAuthenticated && activeRole) {
      const from = location.state?.from?.pathname || getDashboardRoute(activeRole);
      navigate(from, { replace: true });
    }
  }, [isAuthenticated, activeRole, navigate, location, getDashboardRoute]);

  const validate = () => {
    const errs = {};
    if (!form.email.trim()) errs.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.email = 'Enter a valid email address';
    if (!form.password) errs.password = 'Password is required';
    else if (form.password.length < 6) errs.password = 'Password must be at least 6 characters';
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError('');
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setLoading(true);
    try {
      await login(form.email, form.password, activeTab);
      const from = location.state?.from?.pathname || getDashboardRoute(activeTab);
      navigate(from, { replace: true });
    } catch (err) {
      const msg = err.response?.data?.message || 'Login failed. Please check your credentials.';
      setApiError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }));
    if (apiError) setApiError('');
  };

  const activeTabData = ROLE_TABS.find((t) => t.id === activeTab);

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to your Talentflow account"
    >
      {/* ─── Role Tabs ─────────────────────────────────────────────── */}
      <div className="flex gap-1 bg-tf-bg-secondary rounded-xl p-1 mb-6">
        {ROLE_TABS.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => { setActiveTab(tab.id); setErrors({}); setApiError(''); }}
              className={`flex-1 flex flex-col items-center gap-0.5 py-2.5 px-2 rounded-lg text-xs font-medium transition-all duration-200 ${
                activeTab === tab.id
                  ? 'bg-white text-tf-purple shadow-sm border border-tf-purple-border'
                  : 'text-tf-text-muted hover:text-tf-text-secondary'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span className="hidden sm:block leading-tight text-center">{tab.label.split(' ')[0]}</span>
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
          <p className="text-xs text-tf-purple font-medium">{activeTabData?.label} — {activeTabData?.desc}</p>
        </motion.div>
      </AnimatePresence>

      {/* ─── Form ──────────────────────────────────────────────────── */}
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {/* Email */}
        <div>
          <label className="block text-sm font-medium text-tf-text-primary mb-1.5">Email address</label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-tf-text-muted" />
            <input
              type="email"
              value={form.email}
              onChange={handleChange('email')}
              placeholder="you@example.com"
              autoComplete="email"
              className={`w-full pl-9 pr-3 py-2.5 rounded-xl border text-sm text-tf-text-primary placeholder:text-tf-text-disabled bg-white transition-colors outline-none focus:ring-2 focus:ring-tf-purple/20 ${
                errors.email
                  ? 'border-tf-error focus:border-tf-error'
                  : 'border-tf-border focus:border-tf-purple'
              }`}
            />
          </div>
          {errors.email && (
            <p className="mt-1 text-xs text-tf-error flex items-center gap-1">
              <AlertCircle className="w-3 h-3" /> {errors.email}
            </p>
          )}
        </div>

        {/* Password */}
        <div>
          <label className="block text-sm font-medium text-tf-text-primary mb-1.5">Password</label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-tf-text-muted" />
            <input
              type={showPassword ? 'text' : 'password'}
              value={form.password}
              onChange={handleChange('password')}
              placeholder="Enter your password"
              autoComplete="current-password"
              className={`w-full pl-9 pr-10 py-2.5 rounded-xl border text-sm text-tf-text-primary placeholder:text-tf-text-disabled bg-white transition-colors outline-none focus:ring-2 focus:ring-tf-purple/20 ${
                errors.password
                  ? 'border-tf-error focus:border-tf-error'
                  : 'border-tf-border focus:border-tf-purple'
              }`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-tf-text-muted hover:text-tf-text-secondary transition-colors"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {errors.password && (
            <p className="mt-1 text-xs text-tf-error flex items-center gap-1">
              <AlertCircle className="w-3 h-3" /> {errors.password}
            </p>
          )}
        </div>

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

        {/* Submit */}
        <button
          type="submit"
          disabled={loading}
          className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-tf-purple hover:bg-tf-purple-deep text-white text-sm font-semibold rounded-xl transition-all duration-200 shadow-md hover:shadow-lg disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {loading ? (
            <><Loader2 className="w-4 h-4 animate-spin" /> Signing in…</>
          ) : (
            <>Sign in to {activeTabData?.label.split(' ')[0]} Portal</>
          )}
        </button>
      </form>

      {/* ─── Register link ─────────────────────────────────────────── */}
      <p className="text-center text-sm text-tf-text-muted mt-6">
        Don't have an account?{' '}
        <Link
          to={`/register?role=${activeTab}`}
          className="text-tf-purple hover:text-tf-purple-deep font-medium transition-colors"
        >
          Create one
        </Link>
      </p>
    </AuthLayout>
  );
}
