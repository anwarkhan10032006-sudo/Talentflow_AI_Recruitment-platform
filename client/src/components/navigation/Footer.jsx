import React from 'react';
import { Sparkles, ShieldCheck, Heart } from 'lucide-react';
import Badge from '../ui/Badge';

export const Footer = () => {
  return (
    <footer className="w-full bg-white dark:bg-[#0B0F19] border-t border-[#E5EAF2] dark:border-[#252F47] py-12 transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 pb-8 border-b border-[#E5EAF2] dark:border-[#252F47]">
          {/* Brand info */}
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#7047F5] to-[#8B6CF6] flex items-center justify-center text-white shadow-purple-glow-sm">
              <Sparkles className="w-4.5 h-4.5" />
            </div>
            <div>
              <span className="text-[20px] font-extrabold tracking-tight text-[#111827] dark:text-white">
                TALENT<span className="text-[#7047F5]">FLOW</span>
              </span>
              <p className="text-[13px] text-[#64748B] dark:text-[#94A3B8]">
                Connecting Talent. Creating Opportunities. Building Futures.
              </p>
            </div>
          </div>

          {/* Operational Status */}
          <div className="flex items-center space-x-4">
            <Badge variant="success" size="md" dot>
              All Systems Operational
            </Badge>
            <span className="text-[13px] text-[#64748B] dark:text-[#94A3B8] font-medium">
              Enterprise Grade v1.0
            </span>
          </div>
        </div>

        {/* Bottom copyright */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between text-[13px] text-[#64748B] dark:text-[#94A3B8] gap-4">
          <p>© {new Date().getFullYear()} Talentflow AI Recruitment Platform. All rights reserved.</p>
          <div className="flex items-center space-x-6">
            <a href="#privacy" className="hover:text-[#7047F5] transition-colors">Privacy Policy</a>
            <a href="#terms" className="hover:text-[#7047F5] transition-colors">Terms of Service</a>
            <a href="#security" className="hover:text-[#7047F5] transition-colors">Security</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
