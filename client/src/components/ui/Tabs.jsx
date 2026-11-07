import React from 'react';
import { motion } from 'framer-motion';

export const Tabs = ({
  tabs = [],
  activeTab,
  onChange,
  className = '',
  variant = 'pills', // 'pills' | 'underline'
}) => {
  return (
    <div
      className={`flex items-center gap-1.5 p-1 bg-[#F1F5FF] dark:bg-[#111827] border border-[#E5EAF2] dark:border-[#252F47] rounded-xl ${className}`}
    >
      {tabs.map((tab) => {
        const id = typeof tab === 'object' ? tab.id : tab;
        const label = typeof tab === 'object' ? tab.label : tab;
        const icon = typeof tab === 'object' ? tab.icon : null;
        const count = typeof tab === 'object' ? tab.count : null;
        const isActive = activeTab === id;

        return (
          <button
            key={id}
            type="button"
            onClick={() => onChange(id)}
            className={`relative flex items-center gap-2 px-4 py-2 text-[13.5px] font-semibold rounded-[9px] transition-all duration-200 outline-none ${
              isActive
                ? 'text-[#7047F5] dark:text-[#8B6CF6] shadow-subtle'
                : 'text-[#64748B] dark:text-[#94A3B8] hover:text-[#111827] dark:hover:text-white hover:bg-white/60 dark:hover:bg-[#161B2E]/50'
            }`}
          >
            {isActive && (
              <motion.div
                layoutId="activeTabIndicator"
                className="absolute inset-0 bg-white dark:bg-[#161B2E] border border-[#D8CCFF] dark:border-[#7047F5]/40 rounded-[9px]"
                transition={{ type: 'spring', damping: 25, stiffness: 350 }}
              />
            )}
            <span className="relative z-10 flex items-center gap-2">
              {icon && <span className="w-4 h-4">{icon}</span>}
              <span>{label}</span>
              {count !== null && count !== undefined && (
                <span
                  className={`text-[11px] px-1.5 py-0.2 rounded-full font-bold ${
                    isActive
                      ? 'bg-[#EEE9FF] text-[#7047F5]'
                      : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {count}
                </span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
};

export default Tabs;
