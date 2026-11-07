import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Sparkles, Sun, Moon, Menu, X, ArrowRight, UserCheck, Briefcase, Building2 } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import Button from '../ui/Button';

export const Navbar = () => {
  const { isDark, toggleTheme } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  const navLinks = [
    { label: 'Design System', path: '/design-system' },
    { label: 'For Candidates', path: '/candidate-info' },
    { label: 'For Recruiters', path: '/recruiter-info' },
    { label: 'For Employees', path: '/employee-info' },
  ];

  return (
    <header className="sticky top-0 z-40 w-full glass-panel border-b border-[#E5EAF2] dark:border-[#252F47] transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        {/* Brand Logo */}
        <Link to="/" className="flex items-center space-x-3 group">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#7047F5] to-[#8B6CF6] flex items-center justify-center text-white shadow-purple-glow-sm group-hover:scale-105 transition-transform duration-200">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[22px] font-extrabold tracking-tight text-[#111827] dark:text-white flex items-center">
              TALENT<span className="text-[#7047F5] dark:text-[#8B6CF6]">FLOW</span>
            </span>
            <span className="block text-[10.5px] uppercase font-bold tracking-wider text-[#64748B] dark:text-[#94A3B8] -mt-1">
              AI Talent Ecosystem
            </span>
          </div>
        </Link>

        {/* Desktop Navigation Links */}
        <nav className="hidden md:flex items-center space-x-1">
          {navLinks.map((link) => {
            const isActive = location.pathname === link.path;
            return (
              <Link
                key={link.path}
                to={link.path}
                className={`px-4 py-2 text-[14.5px] font-semibold rounded-lg transition-colors ${
                  isActive
                    ? 'text-[#7047F5] dark:text-[#8B6CF6] bg-[#EEE9FF] dark:bg-[#7047F5]/20'
                    : 'text-[#475569] dark:text-[#94A3B8] hover:text-[#111827] dark:hover:text-white hover:bg-[#F1F5FF] dark:hover:bg-[#1E2438]'
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Action Controls */}
        <div className="hidden md:flex items-center space-x-3">
          {/* Theme Toggle Button */}
          <button
            type="button"
            onClick={toggleTheme}
            className="p-2.5 rounded-xl border border-[#E5EAF2] dark:border-[#252F47] bg-white dark:bg-[#161B2E] text-[#475569] dark:text-[#94A3B8] hover:text-[#7047F5] dark:hover:text-[#8B6CF6] hover:bg-[#F1F5FF] dark:hover:bg-[#1E2438] transition-all duration-200 shadow-subtle"
            title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          >
            {isDark ? <Sun className="w-4.5 h-4.5" /> : <Moon className="w-4.5 h-4.5" />}
          </button>

          {/* Direct CTA */}
          <Link to="/design-system">
            <Button variant="primary" size="md" rightIcon={<ArrowRight className="w-4 h-4" />}>
              Explore Styleguide
            </Button>
          </Link>
        </div>

        {/* Mobile menu trigger */}
        <div className="flex md:hidden items-center space-x-2">
          <button
            type="button"
            onClick={toggleTheme}
            className="p-2 rounded-lg border border-[#E5EAF2] dark:border-[#252F47] text-[#475569] dark:text-[#94A3B8]"
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-lg text-[#111827] dark:text-white hover:bg-[#F1F5FF] dark:hover:bg-[#1E2438]"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-[#E5EAF2] dark:border-[#252F47] bg-white dark:bg-[#161B2E] px-4 pt-3 pb-6 space-y-2">
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2.5 rounded-lg text-[15px] font-semibold text-[#111827] dark:text-white hover:bg-[#F1F5FF] dark:hover:bg-[#1E2438]"
            >
              {link.label}
            </Link>
          ))}
          <div className="pt-3">
            <Link to="/design-system" onClick={() => setMobileMenuOpen(false)}>
              <Button variant="primary" size="md" className="w-full">
                Explore Styleguide
              </Button>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
