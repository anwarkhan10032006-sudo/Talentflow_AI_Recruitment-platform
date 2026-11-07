import React, { useState, useEffect } from 'react';
import { NavLink, Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../services/api';
import {
  LayoutDashboard,
  Users,
  Briefcase,
  Calendar,
  BarChart3,
  Building2,
  Settings,
  LogOut,
  Zap,
  Menu,
  X,
  ChevronDown,
  Sparkles,
  ArrowRightLeft,
  Bell,
  PlusCircle,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

export default function RecruiterLayout() {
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
    { name: 'Overview', path: '/recruiter', icon: LayoutDashboard, exact: true },
    { name: 'Candidates', path: '/recruiter/candidates', icon: Users },
    { name: 'Open Positions', path: '/recruiter/jobs', icon: Briefcase },
    { name: 'Interviews', path: '/recruiter/interviews', icon: Calendar },
    { name: 'Reports', path: '/recruiter/reports', icon: BarChart3 },
    { name: 'Organization & Employees', path: '/recruiter/organization', icon: Building2 },
    { name: 'Profile & Settings', path: '/recruiter/settings', icon: Settings },
  ];

  const handleRoleSwitch = async (role) => {
    setRoleMenuOpen(false);
    await switchRole(role);
    if (role === 'candidate') navigate('/candidate');
    else if (role === 'employee') navigate('/employee');
  };

  const orgName = user?.recruiterProfile?.companyName || user?.organization?.name || 'TalentFlow Partner';

  return (
    <div className="min-h-screen bg-tf-bg-primary flex flex-col">
      {/* ─── TOP BAR ───────────────────────────────────────────────────────── */}
      <header className="h-16 bg-white border-b border-tf-border flex items-center px-4 sm:px-6 gap-4 justify-between sticky top-0 z-40 shadow-xs">
        {/* Left: Brand & Mobile Toggle */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="md:hidden p-2 text-tf-text-secondary hover:text-tf-text-primary rounded-lg hover:bg-tf-bg-secondary"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <Link to="/" className="flex items-center gap-2" title="Return to Talentflow Home">
            <div className="w-8 h-8 rounded-lg bg-tf-purple flex items-center justify-center shadow-xs">
              <Zap className="w-4 h-4 text-white" fill="currentColor" />
            </div>
            <span className="text-base font-bold text-tf-text-primary tracking-tight">
              Talent<span className="text-tf-purple">flow</span>
            </span>
          </Link>

          <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-tf-soft-purple text-tf-purple text-xs font-semibold border border-tf-purple-border">
            <Sparkles className="w-3 h-3" />
            Recruiter Console
          </span>

          {orgName && (
            <span className="hidden lg:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg bg-tf-bg-secondary text-tf-text-secondary text-xs font-medium border border-tf-border">
              <Building2 className="w-3.5 h-3.5 text-tf-text-muted" />
              {orgName}
            </span>
          )}
        </div>

        {/* Right: Quick Action, Role Switcher, Notifications, User */}
        <div className="flex items-center gap-2.5 sm:gap-3.5">
          {/* Post Job Quick Button */}
          <Link
            to="/recruiter/jobs?action=new"
            className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-tf-purple hover:bg-tf-purple-deep text-white text-xs font-bold rounded-xl shadow-xs transition-colors"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>Create Job</span>
          </Link>

          {/* Role Switcher (Multi-role support) */}
          {userRoles.length > 1 && (
            <div className="relative">
              <button
                onClick={() => setRoleMenuOpen(!roleMenuOpen)}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-tf-border hover:bg-tf-bg-secondary text-xs font-semibold text-tf-text-secondary hover:text-tf-text-primary transition-colors"
              >
                <ArrowRightLeft className="w-3.5 h-3.5 text-tf-purple" />
                <span className="capitalize hidden sm:inline">Recruiter</span>
                <ChevronDown className="w-3 h-3 text-tf-text-muted" />
              </button>

              <AnimatePresence>
                {roleMenuOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 6 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 mt-1 w-44 bg-white rounded-xl shadow-lg border border-tf-border py-1 z-50"
                  >
                    <div className="px-3 py-1.5 text-[10px] uppercase font-bold text-tf-text-muted tracking-wider">
                      Switch Portal
                    </div>
                    {userRoles.map((r) => (
                      <button
                        key={r}
                        onClick={() => handleRoleSwitch(r)}
                        className={`w-full text-left px-3 py-2 text-xs font-medium capitalize flex items-center justify-between ${
                          r === 'recruiter'
                            ? 'text-tf-purple bg-tf-soft-purple/50 font-bold'
                            : 'text-tf-text-secondary hover:bg-tf-bg-secondary'
                        }`}
                      >
                        <span>{r} Portal</span>
                        {r === 'recruiter' && <span className="text-[10px] text-tf-purple">Active</span>}
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}

          {/* User Card */}
          <div className="flex items-center gap-2 pl-2 border-l border-tf-border">
            <Link
              to="/recruiter/settings"
              className="w-8 h-8 rounded-full bg-tf-soft-purple text-tf-purple font-bold text-xs flex items-center justify-center border border-tf-purple-border overflow-hidden shrink-0 hover:ring-2 hover:ring-tf-purple/30 transition-all"
              title="View Recruiter Profile & Settings"
            >
              {user?.avatar ? (
                <img src={user.avatar} alt={user.fullName || 'Recruiter'} className="w-full h-full object-cover" />
              ) : (
                user?.fullName?.charAt(0) || 'R'
              )}
            </Link>
            <div className="hidden md:block text-left">
              <Link
                to="/recruiter/settings"
                className="text-xs font-bold text-tf-text-primary hover:text-tf-purple leading-tight block truncate max-w-[120px]"
              >
                {user?.fullName}
              </Link>
              <p className="text-[10px] text-tf-text-muted leading-tight truncate max-w-[120px]">
                {user?.email}
              </p>
            </div>
            <button
              onClick={logout}
              title="Sign out"
              className="p-1.5 text-tf-text-muted hover:text-tf-error rounded-lg hover:bg-tf-bg-secondary transition-colors"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* ─── MAIN SHELL (SIDEBAR + CONTENT) ─────────────────────────────────── */}
      <div className="flex-1 flex overflow-hidden">
        {/* Desktop Sidebar */}
        <aside className="hidden md:flex flex-col w-64 bg-white border-r border-tf-border p-4 gap-1 shrink-0">
          <div className="text-[11px] font-bold text-tf-text-muted uppercase tracking-wider px-3 py-2">
            Hiring Portal
          </div>
          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = item.exact
                ? location.pathname === item.path
                : location.pathname.startsWith(item.path);

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.exact}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                    isActive
                      ? 'bg-tf-purple text-white shadow-xs font-bold'
                      : 'text-tf-text-secondary hover:text-tf-text-primary hover:bg-tf-bg-secondary'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.name}</span>
                </NavLink>
              );
            })}
          </nav>
        </aside>

        {/* Mobile Navigation Drawer */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs md:hidden"
              onClick={() => setMobileOpen(false)}
            >
              <motion.div
                initial={{ x: -280 }}
                animate={{ x: 0 }}
                exit={{ x: -280 }}
                transition={{ duration: 0.2 }}
                className="w-72 max-w-[80%] h-full bg-white border-r border-tf-border p-5 flex flex-col justify-between shadow-xl"
                onClick={(e) => e.stopPropagation()}
              >
                <div>
                  <div className="flex items-center justify-between pb-4 mb-4 border-b border-tf-border">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-tf-purple flex items-center justify-center">
                        <Zap className="w-4 h-4 text-white" fill="currentColor" />
                      </div>
                      <span className="text-base font-bold text-tf-text-primary">
                        Talent<span className="text-tf-purple">flow</span>
                      </span>
                    </div>
                    <button
                      onClick={() => setMobileOpen(false)}
                      className="p-1 rounded-lg text-tf-text-muted hover:bg-tf-bg-secondary"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <nav className="space-y-1">
                    {navItems.map((item) => {
                      const Icon = item.icon;
                      const isActive = item.exact
                        ? location.pathname === item.path
                        : location.pathname.startsWith(item.path);

                      return (
                        <Link
                          key={item.path}
                          to={item.path}
                          onClick={() => setMobileOpen(false)}
                          className={`flex items-center gap-3 px-3.5 py-3 rounded-xl text-xs font-semibold ${
                            isActive
                              ? 'bg-tf-purple text-white font-bold'
                              : 'text-tf-text-secondary hover:bg-tf-bg-secondary hover:text-tf-text-primary'
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                          <span>{item.name}</span>
                        </Link>
                      );
                    })}
                  </nav>
                </div>

                <div className="pt-4 border-t border-tf-border">
                  <button
                    onClick={logout}
                    className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-rose-200 text-rose-600 font-bold text-xs hover:bg-rose-50"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
