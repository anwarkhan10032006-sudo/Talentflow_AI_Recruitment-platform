import React, { useState } from 'react';
import { Search, Bell, Sun, Moon, ChevronDown, User, LogOut, CheckCircle2 } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import Badge from '../ui/Badge';

export const DashboardHeader = ({
  title = 'Overview',
  breadcrumbs = ['Talentflow', 'Dashboard'],
  onSearch,
}) => {
  const { isDark, toggleTheme } = useTheme();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfile, setShowProfile] = useState(false);

  return (
    <header className="sticky top-0 z-30 w-full bg-white dark:bg-[#161B2E] border-b border-[#E5EAF2] dark:border-[#252F47] px-6 py-4 flex items-center justify-between transition-colors duration-200 shadow-subtle">
      {/* Left: Breadcrumbs & Page Heading */}
      <div>
        <nav className="flex items-center space-x-2 text-[12.5px] font-medium text-[#64748B] dark:text-[#94A3B8] mb-0.5">
          {breadcrumbs.map((crumb, idx) => (
            <React.Fragment key={crumb}>
              <span>{crumb}</span>
              {idx < breadcrumbs.length - 1 && <span>/</span>}
            </React.Fragment>
          ))}
        </nav>
        <h1 className="text-[22px] font-bold text-[#111827] dark:text-[#F8FAFC] tracking-tight">
          {title}
        </h1>
      </div>

      {/* Center: Search input */}
      <div className="hidden lg:block w-96 relative">
        <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#94A3B8]" />
        <input
          type="text"
          placeholder="Search candidates, skills, jobs..."
          onChange={(e) => onSearch && onSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-2 bg-[#F8FAFF] dark:bg-[#111827] text-[#111827] dark:text-[#F8FAFC] border border-[#E5EAF2] dark:border-[#252F47] rounded-input text-[13.5px] outline-none focus:border-[#7047F5] focus:ring-2 focus:ring-[#7047F5]/20 transition-all placeholder:text-[#94A3B8]"
        />
      </div>

      {/* Right Controls */}
      <div className="flex items-center space-x-3">
        {/* Theme Toggle */}
        <button
          type="button"
          onClick={toggleTheme}
          className="p-2.5 rounded-xl border border-[#E5EAF2] dark:border-[#252F47] bg-[#F8FAFF] dark:bg-[#111827] text-[#475569] dark:text-[#94A3B8] hover:text-[#7047F5] dark:hover:text-[#8B6CF6] transition-colors"
          title="Toggle Theme"
        >
          {isDark ? <Sun className="w-4.5 h-4.5" /> : <Moon className="w-4.5 h-4.5" />}
        </button>

        {/* Notifications Popover Trigger */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative p-2.5 rounded-xl border border-[#E5EAF2] dark:border-[#252F47] bg-[#F8FAFF] dark:bg-[#111827] text-[#475569] dark:text-[#94A3B8] hover:text-[#7047F5] transition-colors"
          >
            <Bell className="w-4.5 h-4.5" />
            <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-[#7047F5] ring-2 ring-white dark:ring-[#161B2E]"></span>
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-[#161B2E] border border-[#E5EAF2] dark:border-[#252F47] rounded-card shadow-elevated p-4 z-50 animate-in fade-in">
              <div className="flex items-center justify-between pb-3 border-b border-[#E5EAF2] dark:border-[#252F47]">
                <h5 className="text-[14px] font-bold text-[#111827] dark:text-[#F8FAFC]">Notifications</h5>
                <Badge variant="purple" size="sm">2 New</Badge>
              </div>
              <div className="py-2 divide-y divide-[#E5EAF2] dark:divide-[#252F47] text-[13px]">
                <div className="py-2.5">
                  <p className="font-semibold text-[#111827] dark:text-[#F8FAFC]">Technical Interview Scheduled</p>
                  <p className="text-[#64748B] dark:text-[#94A3B8] text-[12px] mt-0.5">Tomorrow at 3:00 PM via Meet</p>
                </div>
                <div className="py-2.5">
                  <p className="font-semibold text-[#111827] dark:text-[#F8FAFC]">AI Resume Fit Report Ready</p>
                  <p className="text-[#64748B] dark:text-[#94A3B8] text-[12px] mt-0.5">92% Match with Senior Full-Stack</p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Profile Avatar & Menu */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setShowProfile(!showProfile)}
            className="flex items-center space-x-3 p-1.5 rounded-xl border border-[#E5EAF2] dark:border-[#252F47] bg-[#F8FAFF] dark:bg-[#111827] hover:border-[#D8CCFF] transition-all"
          >
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-[#7047F5] to-[#8B6CF6] flex items-center justify-center text-white font-bold text-xs">
              TF
            </div>
            <div className="hidden sm:block text-left pr-1">
              <p className="text-[13px] font-bold text-[#111827] dark:text-[#F8FAFC] leading-none">
                Alex Rivera
              </p>
              <p className="text-[11px] text-[#64748B] dark:text-[#94A3B8] mt-0.5 leading-none">
                Software Engineer
              </p>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-[#94A3B8]" />
          </button>

          {showProfile && (
            <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-[#161B2E] border border-[#E5EAF2] dark:border-[#252F47] rounded-card shadow-elevated p-2 z-50">
              <div className="px-3 py-2 border-b border-[#E5EAF2] dark:border-[#252F47] mb-1">
                <p className="text-[13.5px] font-bold text-[#111827] dark:text-[#F8FAFC]">Alex Rivera</p>
                <p className="text-[12px] text-[#64748B] dark:text-[#94A3B8]">candidate@talentflow.ai</p>
              </div>
              <button
                type="button"
                className="w-full flex items-center space-x-2.5 px-3 py-2 rounded-lg text-[13.5px] font-medium text-[#475569] dark:text-[#94A3B8] hover:bg-[#F1F5FF] dark:hover:bg-[#1E2438] hover:text-[#111827]"
              >
                <User className="w-4 h-4 text-[#7047F5]" />
                <span>My Profile</span>
              </button>
              <button
                type="button"
                className="w-full flex items-center space-x-2.5 px-3 py-2 rounded-lg text-[13.5px] font-medium text-[#DC5353] hover:bg-[#FDECEC] transition-colors"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default DashboardHeader;
