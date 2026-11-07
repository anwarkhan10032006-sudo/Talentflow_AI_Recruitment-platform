import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Zap } from 'lucide-react';

/**
 * AuthLayout — shared layout for Login and Register pages.
 * Left panel: Talentflow branding + tagline (icy blue, dotted pattern)
 * Right panel: form card (white, subtle shadow)
 */
export default function AuthLayout({ children, title, subtitle }) {
  return (
    <div className="min-h-screen flex bg-tf-bg-primary">
      {/* ─── Left Branding Panel ─────────────────────────────────────── */}
      <div className="hidden lg:flex lg:w-[45%] relative overflow-hidden bg-gradient-to-br from-[#DCE9FF] via-[#EAF1FF] to-[#EEE9FF] flex-col items-center justify-center px-12">
        {/* Dotted background pattern */}
        <div className="absolute inset-0 bg-dotted-pattern opacity-40" />

        {/* Floating decoration blobs */}
        <div className="absolute top-16 right-8 w-40 h-40 rounded-full bg-tf-purple/10 blur-3xl" />
        <div className="absolute bottom-20 left-8 w-56 h-56 rounded-full bg-tf-light-blue/60 blur-3xl" />
        <div className="absolute top-1/2 left-1/4 w-32 h-32 rounded-full bg-tf-soft-purple/40 blur-2xl" />

        <div className="relative z-10 max-w-sm text-center">
          {/* Logo */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <Link to="/" className="inline-flex items-center gap-2 mb-10">
              <div className="w-10 h-10 rounded-xl bg-tf-purple flex items-center justify-center shadow-lg">
                <Zap className="w-5 h-5 text-white" fill="currentColor" />
              </div>
              <span className="text-2xl font-bold text-tf-text-primary tracking-tight">
                Talent<span className="text-tf-purple">flow</span>
              </span>
            </Link>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.15 }}
          >
            <h1 className="text-4xl font-extrabold text-tf-text-primary leading-tight mb-4">
              Connecting Talent.<br />
              <span className="text-tf-purple">Creating Opportunities.</span><br />
              Building Futures.
            </h1>
            <p className="text-tf-text-secondary text-base leading-relaxed">
              The complete AI-powered platform for recruitment, career development and talent management.
            </p>
          </motion.div>

          {/* Feature pills */}
          <motion.div
            className="flex flex-wrap gap-2 justify-center mt-8"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.3 }}
          >
            {['AI Resume Analysis', 'Smart Job Matching', 'Career Development', 'Team Collaboration'].map((feat) => (
              <span
                key={feat}
                className="px-3 py-1.5 rounded-full bg-white/70 text-tf-text-secondary text-xs font-medium border border-tf-border shadow-sm"
              >
                {feat}
              </span>
            ))}
          </motion.div>
        </div>

        {/* Bottom tagline */}
        <motion.p
          className="absolute bottom-8 text-tf-text-muted text-xs"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          © 2024 Talentflow. All rights reserved.
        </motion.p>
      </div>

      {/* ─── Right Form Panel ────────────────────────────────────────── */}
      <div className="flex-1 flex flex-col items-center justify-center px-4 sm:px-8 py-12 overflow-y-auto">
        {/* Mobile logo */}
        <div className="lg:hidden mb-8">
          <Link to="/" className="inline-flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-tf-purple flex items-center justify-center shadow-md">
              <Zap className="w-4 h-4 text-white" fill="currentColor" />
            </div>
            <span className="text-xl font-bold text-tf-text-primary tracking-tight">
              Talent<span className="text-tf-purple">flow</span>
            </span>
          </Link>
        </div>

        <motion.div
          className="w-full max-w-md"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          {/* Heading */}
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-tf-text-primary mb-1">{title}</h2>
            {subtitle && <p className="text-tf-text-secondary text-sm">{subtitle}</p>}
          </div>

          {/* Form content */}
          {children}
        </motion.div>
      </div>
    </div>
  );
}
