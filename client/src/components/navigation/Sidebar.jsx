import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Briefcase,
  FileText,
  Compass,
  Users,
  Calendar,
  Sparkles,
  BookOpen,
  FolderGit2,
  TrendingUp,
  Settings,
  HelpCircle,
  Award,
} from 'lucide-react';
import Badge from '../ui/Badge';

export const Sidebar = ({
  role = 'candidate', // 'candidate' | 'recruiter' | 'employee'
  className = '',
}) => {
  const menuConfig = {
    candidate: {
      badge: 'Candidate Portal',
      items: [
        { label: 'Overview', path: '/candidate', icon: <LayoutDashboard className="w-5 h-5" /> },
        { label: 'Find Jobs', path: '/candidate/jobs', icon: <Briefcase className="w-5 h-5" /> },
        { label: 'AI Resume & Fit', path: '/candidate/resume-fit', icon: <FileText className="w-5 h-5" /> },
        { label: 'My Applications', path: '/candidate/applications', icon: <Award className="w-5 h-5" /> },
        { label: 'Career Pathway', path: '/candidate/career', icon: <Compass className="w-5 h-5" /> },
      ],
    },
    recruiter: {
      badge: 'Recruiter Console',
      items: [
        { label: 'Talent Dashboard', path: '/recruiter', icon: <LayoutDashboard className="w-5 h-5" /> },
        { label: 'Post New Position', path: '/recruiter/post-job', icon: <Briefcase className="w-5 h-5" /> },
        { label: 'Candidate Pipeline', path: '/recruiter/pipeline', icon: <Users className="w-5 h-5" /> },
        { label: 'Interviews & Evaluations', path: '/recruiter/interviews', icon: <Calendar className="w-5 h-5" /> },
        { label: 'AI Talent Matcher', path: '/recruiter/ai-matcher', icon: <Sparkles className="w-5 h-5" /> },
      ],
    },
    employee: {
      badge: 'Employee Hub',
      items: [
        { label: 'Growth Workspace', path: '/employee', icon: <LayoutDashboard className="w-5 h-5" /> },
        { label: 'Learning Paths', path: '/employee/learning', icon: <BookOpen className="w-5 h-5" /> },
        { label: 'Internal Projects & Gigs', path: '/employee/gigs', icon: <FolderGit2 className="w-5 h-5" /> },
        { label: 'AI Career Twin', path: '/employee/career-twin', icon: <TrendingUp className="w-5 h-5" /> },
      ],
    },
  };

  const activeConfig = menuConfig[role] || menuConfig.candidate;

  return (
    <aside
      className={`w-64 bg-white dark:bg-[#161B2E] border-r border-[#E5EAF2] dark:border-[#252F47] flex flex-col justify-between py-6 px-4 h-full transition-colors duration-200 ${className}`}
    >
      <div>
        {/* Persona Indicator Badge */}
        <div className="mb-6 px-3">
          <Badge variant="purple" size="md" dot>
            {activeConfig.badge}
          </Badge>
        </div>

        {/* Navigation Items */}
        <nav className="space-y-1.5">
          {activeConfig.items.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/candidate' || item.path === '/recruiter' || item.path === '/employee'}
              className={({ isActive }) =>
                `flex items-center gap-3.5 px-3.5 py-2.5 rounded-xl text-[14.5px] font-semibold transition-all duration-200 ${
                  isActive
                    ? 'bg-[#EEE9FF] dark:bg-[#7047F5]/20 text-[#7047F5] dark:text-[#8B6CF6] shadow-subtle'
                    : 'text-[#475569] dark:text-[#94A3B8] hover:bg-[#F1F5FF] dark:hover:bg-[#1E2438] hover:text-[#111827] dark:hover:text-white'
                }`
              }
            >
              <span className="flex-shrink-0">{item.icon}</span>
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>
      </div>

      {/* Bottom secondary utilities */}
      <div className="pt-6 border-t border-[#E5EAF2] dark:border-[#252F47] space-y-1">
        <NavLink
          to="/design-system"
          className="flex items-center gap-3.5 px-3.5 py-2.5 rounded-xl text-[14px] font-medium text-[#475569] dark:text-[#94A3B8] hover:bg-[#F1F5FF] dark:hover:bg-[#1E2438] hover:text-[#7047F5] transition-colors"
        >
          <Sparkles className="w-4.5 h-4.5 text-[#7047F5]" />
          <span>UI Styleguide</span>
        </NavLink>
        <NavLink
          to="/settings"
          className="flex items-center gap-3.5 px-3.5 py-2.5 rounded-xl text-[14px] font-medium text-[#475569] dark:text-[#94A3B8] hover:bg-[#F1F5FF] dark:hover:bg-[#1E2438] transition-colors"
        >
          <Settings className="w-4.5 h-4.5" />
          <span>Platform Settings</span>
        </NavLink>
      </div>
    </aside>
  );
};

export default Sidebar;
