import React from 'react';
import { motion } from 'framer-motion';

export const ProgressBar = ({
  progress = 0,
  label,
  showPercentage = true,
  height = 'h-2.5',
  className = '',
  color = 'purple', // 'purple' | 'success' | 'warning' | 'info'
}) => {
  const clamped = Math.min(100, Math.max(0, progress));

  const colorGradients = {
    purple: 'bg-gradient-to-r from-[#7047F5] to-[#8B6CF6]',
    success: 'bg-gradient-to-r from-[#10B981] to-[#16A36A]',
    warning: 'bg-gradient-to-r from-[#F59E0B] to-[#E9A23B]',
    info: 'bg-gradient-to-r from-[#3B82F6] to-[#4388E8]',
  };

  return (
    <div className={`w-full ${className}`}>
      {(label || showPercentage) && (
        <div className="flex items-center justify-between text-[13px] font-semibold mb-1.5">
          {label && (
            <span className="text-[#475569] dark:text-[#94A3B8]">{label}</span>
          )}
          {showPercentage && (
            <span className="text-[#111827] dark:text-[#F8FAFC] font-bold">
              {clamped}%
            </span>
          )}
        </div>
      )}
      <div
        className={`w-full bg-[#E5EAF2] dark:bg-[#252F47] rounded-full overflow-hidden ${height}`}
      >
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${clamped}%` }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className={`h-full rounded-full ${colorGradients[color] || colorGradients.purple}`}
        />
      </div>
    </div>
  );
};

export default ProgressBar;
