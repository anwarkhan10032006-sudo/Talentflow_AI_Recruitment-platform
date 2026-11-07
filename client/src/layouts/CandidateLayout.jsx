import React, { useState, useEffect } from 'react';
import { NavLink, Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../services/api';
import {
  LayoutDashboard,
  Search,
  Briefcase,
  Bookmark,
  FileCheck,
  User,
  LogOut,
  Zap,
  Menu,
  X,
  ChevronDown,
  Sparkles,
  ArrowRightLeft,
  Bell,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

export default function CandidateLayout() {
  const { user, logout, switchRole, userRoles } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [roleMenuOpen, setRoleMenuOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    const fetchUnread = async () => {
      try {
        const res = await api.get('/messages/unread-count');
        if (res.data?.success) {
          setUnreadCount(res.data.count || 0);
        }
      } catch (e) {
        // quiet ignore
      }
    };
    fetchUnread();
    const interval = setInterval(fetchUnread, 15000);
    return () => clearInterval(interval);
  }, []);

  const navItems = [
    { name: 'Overview', path: '/candidate', icon: LayoutDashboard, exact: true },
    { name: 'Find Jobs', path: '/candidate/jobs', icon: Search },
    { name: 'Applications', path: '/candidate/applications', icon: Briefcase },
    { name: 'Saved Jobs', path: '/candidate/saved', icon: Bookmark },
    { name: 'Resume & Job Fit', path: '/candidate/resume', icon: FileCheck },
    { name: 'Profile', path: '/candidate/profile', icon: User },
  ];

  const handleRoleSwitch = async (role) => {
    setRoleMenuOpen(false);
    await switchRole(role);
    if (role === 'recruiter') navigate('/recruiter');
    else if (role === 'employee') navigate('/employee');
  };

  return (
    <div className="min-h-screen bg-tf-bg-primary flex flex-col md:flex-row text-tf-text-primary font-sans antialiased">
      {/* ─── DESKTOP SIDEBAR ────────────────────────────────────────────────── */}
      <aside className="hidden md:flex flex-col w-64 bg-white border-r border-tf-border fixed inset-y-0 z-30">
        {/* Brand Header */}
        <div className="h-20 px-6 flex items-center border-b border-tf-border">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-tf-purple flex items-center justify-center shadow-md shadow-tf-purple/20">
              <Zap className="w-5 h-5 text-white" fill="currentColor" />
            </div>
            <span className="text-xl font-bold tracking-tight text-tf-text-primary">
              Talent<span className="text-tf-purple">flow</span>
            </span>
          </Link>
        </div>

        {/* Navigation Items (1-6) */}
        <div className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
          <div className="text-[11px] font-bold uppercase tracking-wider text-tf-text-disabled px-3 mb-2">
            Portal Menu
          </div>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = item.exact
              ? location.pathname === item.path
              : location.pathname.startsWith(item.path);

            return (
              <NavLink
                key={item.name}
                to={item.path}
                end={item.exact}
                className={({ isActive }) =>
                  `flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-150 ${
                    isActive
                      ? 'bg-tf-soft-purple text-tf-purple shadow-xs font-bold'
                      : 'text-tf-text-secondary hover:text-tf-text-primary hover:bg-tf-bg-secondary'
                  }`
                }
              >
                <div className="flex items-center gap-3">
                  <Icon className={`w-4 h-4 ${isActive ? 'text-tf-purple' : 'text-tf-text-muted'}`} />
                  <span>{item.name}</span>
                </div>
                {item.name === 'Applications' && unreadCount > 0 && (
                  <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-tf-purple text-white shadow-xs">
                    {unreadCount}
                  </span>
                )}
              </NavLink>
            );
          })}
        </div>

        {/* User Card & Logout */}
        <div className="p-4 border-t border-tf-border bg-tf-bg-primary/40">
          <div className="flex items-center justify-between mb-3">
            <Link
              to="/candidate/profile"
              className="flex items-center gap-2.5 min-w-0 hover:opacity-80 transition-opacity cursor-pointer group"
              title="View & Edit Candidate Profile"
            >
              {user?.avatar || user?.candidateProfile?.profilePhoto ? (
                <img
                  src={user.avatar || user.candidateProfile.profilePhoto}
                  alt={user.fullName}
                  className="w-9 h-9 rounded-full object-cover object-[center_18%] border border-tf-purple-border flex-shrink-0 group-hover:ring-2 group-hover:ring-tf-purple/30 transition-all"
                  style={{
                    imageRendering: '-webkit-optimize-contrast',
                  }}
                />
              ) : (
                <div className="w-9 h-9 rounded-full bg-tf-purple/10 border border-tf-purple-border flex items-center justify-center text-tf-purple font-bold text-xs flex-shrink-0 group-hover:bg-tf-purple/20 transition-colors">
                  {user?.fullName?.charAt(0) || 'C'}
                </div>
              )}
              <div className="min-w-0">
                <p className="text-xs font-bold text-tf-text-primary truncate group-hover:text-tf-purple transition-colors">{user?.fullName}</p>
                <p className="text-[10px] text-tf-text-muted truncate">{user?.email}</p>
              </div>
            </Link>
            <button
              onClick={logout}
              title="Sign Out"
              className="p-1.5 rounded-lg text-tf-text-muted hover:text-tf-error hover:bg-red-50 transition-colors"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>

          {/* Switch Role Dropdown if multi-role */}
          {userRoles.length > 1 && (
            <div className="relative">
              <button
                onClick={() => setRoleMenuOpen(!roleMenuOpen)}
                className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg border border-tf-border bg-white text-xs font-medium text-tf-text-secondary hover:bg-tf-bg-secondary"
              >
                <span className="flex items-center gap-1.5">
                  <ArrowRightLeft className="w-3.5 h-3.5 text-tf-purple" />
                  <span>Switch Workspace</span>
                </span>
                <ChevronDown className="w-3 h-3" />
              </button>

              <AnimatePresence>
                {roleMenuOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 5 }}
                    className="absolute bottom-full left-0 right-0 mb-1 bg-white border border-tf-border rounded-xl shadow-lg p-1 space-y-1 z-40 text-xs"
                  >
                    {userRoles.map((r) => (
                      <button
                        key={r}
                        onClick={() => handleRoleSwitch(r)}
                        className={`w-full text-left px-3 py-1.5 rounded-lg capitalize font-medium ${
                          r === 'candidate' ? 'bg-tf-soft-purple text-tf-purple font-bold' : 'hover:bg-tf-bg-secondary'
                        }`}
                      >
                        {r} Workspace
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}
        </div>
      </aside>

      {/* ─── MOBILE TOP BAR ─────────────────────────────────────────────────── */}
      <div className="md:hidden sticky top-0 z-40 bg-white border-b border-tf-border px-4 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-tf-purple flex items-center justify-center">
            <Zap className="w-4 h-4 text-white" fill="currentColor" />
          </div>
          <span className="text-lg font-bold tracking-tight">Talentflow</span>
        </Link>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="p-2 rounded-xl text-tf-text-secondary hover:bg-tf-bg-secondary"
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-white border-b border-tf-border px-4 py-4 space-y-2 z-30"
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = item.exact
                ? location.pathname === item.path
                : location.pathname.startsWith(item.path);

              return (
                <Link
                  key={item.name}
                  to={item.path}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold ${
                    isActive ? 'bg-tf-soft-purple text-tf-purple' : 'text-tf-text-secondary'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.name}</span>
                </Link>
              );
            })}
            <div className="pt-2 border-t border-tf-border flex items-center justify-between">
              <span className="text-xs text-tf-text-muted">{user?.email}</span>
              <button onClick={logout} className="text-xs text-tf-error font-semibold">Sign Out</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ─── MAIN CONTENT AREA ──────────────────────────────────────────────── */}
      <div className="flex-1 md:pl-64 flex flex-col min-h-screen">
        {/* Top bar header */}
        <header className="h-16 bg-white/80 backdrop-blur-xs border-b border-tf-border px-6 hidden md:flex items-center justify-between sticky top-0 z-20">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-tf-text-muted">Workspace:</span>
            <span className="text-xs font-bold text-tf-purple bg-tf-soft-purple px-2 py-0.5 rounded-md">
              Candidate Portal
            </span>
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={toggleTheme}
              className="text-xs font-medium text-tf-text-secondary hover:text-tf-purple transition-colors"
            >
              {theme === 'dark' ? '☀️ Light' : '🌙 Dark'}
            </button>
            <Link
              to="/candidate/resume"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-tf-soft-purple text-tf-purple text-xs font-semibold rounded-lg hover:bg-tf-soft-purple/80 transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>AI Resume Analysis</span>
            </Link>
          </div>
        </header>

        {/* Nested Route Pages */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
