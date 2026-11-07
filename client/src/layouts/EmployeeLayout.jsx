import React, { useState, useEffect } from 'react';
import { NavLink, Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  Target,
  GraduationCap,
  FolderGit2,
  LogOut,
  Zap,
  Menu,
  X,
  ChevronDown,
  ArrowRightLeft,
  Building2,
  BadgeCheck,
  User,
  FileText,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import employeeService from '../services/employeeService';

export default function EmployeeLayout() {
  const { user, logout, switchRole, userRoles } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [roleMenuOpen, setRoleMenuOpen] = useState(false);
  const [pendingInvitesCount, setPendingInvitesCount] = useState(0);

  useEffect(() => {
    const fetchInvites = async () => {
      try {
        const res = await employeeService.getMyInvitations();
        if (res.data?.success) {
          setPendingInvitesCount(res.data.invitations?.length || 0);
        }
      } catch (_) {}
    };
    fetchInvites();
    const interval = setInterval(fetchInvites, 30000);
    return () => clearInterval(interval);
  }, []);

  const navItems = [
    { name: 'My Overview', path: '/employee', icon: LayoutDashboard, exact: true },
    { name: 'My Development', path: '/employee/development', icon: Target },
    { name: 'Learning Hub', path: '/employee/learning', icon: GraduationCap },
    { name: 'My Workspace', path: '/employee/workspace', icon: FolderGit2, badge: pendingInvitesCount },
    { name: 'My Profile', path: '/employee/profile', icon: User },
    { name: 'My Resume', path: '/employee/resume', icon: FileText },
  ];

  const handleRoleSwitch = async (role) => {
    setRoleMenuOpen(false);
    await switchRole(role);
    if (role === 'candidate') navigate('/candidate');
    else if (role === 'recruiter') navigate('/recruiter');
    else if (role === 'employee') navigate('/employee');
  };

  const emp = user?.employeeProfile || {};

  return (
    <div className="min-h-screen bg-tf-bg-primary flex flex-col md:flex-row text-tf-text-primary font-sans antialiased">
      {/* ─── DESKTOP SIDEBAR ────────────────────────────────────────────────── */}
      <aside className="hidden md:flex flex-col w-64 bg-white border-r border-tf-border fixed inset-y-0 z-30">
        {/* Brand Header */}
        <div className="h-20 px-6 flex items-center justify-between border-b border-tf-border">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-tf-purple flex items-center justify-center shadow-md shadow-tf-purple/20">
              <Zap className="w-5 h-5 text-white" fill="currentColor" />
            </div>
            <div>
              <span className="text-xl font-bold tracking-tight text-tf-text-primary block leading-none">
                Talent<span className="text-tf-purple">flow</span>
              </span>
              <span className="text-[10px] uppercase font-bold tracking-wider text-tf-purple">Employee Portal</span>
            </div>
          </Link>
        </div>

        {/* Organization & Designation Pill */}
        <div className="px-5 py-3 border-b border-tf-border/60 bg-tf-bg-secondary/40">
          <div className="flex items-center gap-2 text-xs font-semibold text-tf-text-primary truncate">
            <Building2 className="w-3.5 h-3.5 text-tf-purple shrink-0" />
            <span className="truncate">{emp.companyName || 'Talentflow Partner'}</span>
          </div>
          <div className="flex items-center justify-between mt-1">
            <span className="text-[11px] text-tf-text-muted truncate">{emp.jobTitle || 'Software Engineer'}</span>
            <span className="text-[10px] font-mono px-1.5 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded font-bold">
              {emp.employeeId || 'ACTIVE'}
            </span>
          </div>
        </div>

        {/* Navigation Items (1-4) */}
        <div className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
          <div className="text-[11px] font-bold uppercase tracking-wider text-tf-text-disabled px-3 mb-2">
            Portal Navigation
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
                {item.badge > 0 && (
                  <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500 text-white shadow-xs">
                    {item.badge}
                  </span>
                )}
              </NavLink>
            );
          })}
        </div>

        {/* User Card & Workspace Switcher */}
        <div className="p-4 border-t border-tf-border bg-tf-bg-primary/40">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2.5 min-w-0">
              {user?.avatar || user?.candidateProfile?.profilePhoto ? (
                <img
                  src={user.avatar || user.candidateProfile?.profilePhoto}
                  alt={user.fullName}
                  className="w-9 h-9 rounded-full object-cover object-center border border-tf-purple-border flex-shrink-0"
                />
              ) : (
                <div className="w-9 h-9 rounded-full bg-tf-purple/10 border border-tf-purple-border flex items-center justify-center text-tf-purple font-bold text-xs flex-shrink-0">
                  {user?.fullName?.charAt(0) || 'E'}
                </div>
              )}
              <div className="min-w-0">
                <p className="text-xs font-bold text-tf-text-primary truncate">{user?.fullName}</p>
                <p className="text-[10px] text-tf-text-muted truncate">{user?.email}</p>
              </div>
            </div>
            <button
              onClick={logout}
              title="Sign Out"
              className="p-1.5 rounded-lg text-tf-text-muted hover:text-tf-error hover:bg-red-50 transition-colors"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>

          {/* Switch Role Dropdown */}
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
                        r === 'employee' ? 'bg-tf-soft-purple text-tf-purple font-bold' : 'hover:bg-tf-bg-secondary'
                      }`}
                    >
                      {r === 'candidate' ? 'Candidate Portal' : r === 'recruiter' ? 'Recruiter Console' : 'Employee Portal'}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </aside>

      {/* ─── MOBILE TOP BAR ─────────────────────────────────────────────────── */}
      <div className="md:hidden sticky top-0 z-40 bg-white border-b border-tf-border px-4 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-tf-purple flex items-center justify-center">
            <Zap className="w-4 h-4 text-white" fill="currentColor" />
          </div>
          <span className="text-lg font-bold tracking-tight text-tf-text-primary">
            Talent<span className="text-tf-purple">flow</span>
          </span>
        </Link>
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="p-2 rounded-lg text-tf-text-secondary hover:bg-tf-bg-secondary"
        >
          {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="md:hidden fixed inset-x-0 top-16 bg-white border-b border-tf-border shadow-xl z-30 p-4 space-y-2"
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.name}
                  to={item.path}
                  end={item.exact}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center justify-between px-4 py-2.5 rounded-xl text-sm font-semibold ${
                      isActive ? 'bg-tf-soft-purple text-tf-purple font-bold' : 'text-tf-text-secondary'
                    }`
                  }
                >
                  <div className="flex items-center gap-3">
                    <Icon className="w-4 h-4" />
                    <span>{item.name}</span>
                  </div>
                </NavLink>
              );
            })}
            <div className="pt-2 border-t border-tf-border flex justify-between items-center">
              <span className="text-xs text-tf-text-muted">{user?.fullName}</span>
              <button onClick={logout} className="text-xs font-semibold text-tf-error">Sign Out</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ─── MAIN CONTENT OUTLET ────────────────────────────────────────────── */}
      <main className="flex-1 md:ml-64 p-4 sm:p-6 lg:p-8 min-h-screen">
        <Outlet />
      </main>
    </div>
  );
}
