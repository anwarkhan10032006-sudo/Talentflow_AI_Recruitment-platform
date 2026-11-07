import React from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown } from 'lucide-react';

export const StatCard = ({
  title,
  value,
  change,
  trend = 'up', // 'up' | 'down' | 'neutral'
  timeframe = 'vs last month',
  icon,
  iconBg = 'bg-[#EEE9FF] dark:bg-[#7047F5]/20 text-[#7047F5] dark:text-[#8B6CF6]',
  className = '',
  onClick,
}) => {
  return (
    <motion.div
      whileHover={{ y: -3 }}
      transition={{ duration: 0.2 }}
      onClick={onClick}
      className={`bg-white dark:bg-[#161B2E] border border-[#E5EAF2] dark:border-[#252F47] rounded-card p-5.5 shadow-card hover:shadow-card-hover transition-all duration-200 ${
        onClick ? 'cursor-pointer' : ''
      } ${className}`}
    >
      <div className="flex items-start justify-between">
        <div className="space-y-1">
          <p className="text-[13.5px] font-medium text-[#64748B] dark:text-[#94A3B8]">
            {title}
          </p>
          <h4 className="text-[28px] md:text-[32px] font-bold text-[#111827] dark:text-[#F8FAFC] tracking-tight">
            {value}
          </h4>
        </div>
        {icon && (
          <div className={`p-3 rounded-xl flex items-center justify-center flex-shrink-0 ${iconBg}`}>
            {icon}
          </div>
        )}
      </div>

      {(change || timeframe) && (
        <div className="mt-4 pt-3.5 border-t border-[#E5EAF2]/80 dark:border-[#252F47] flex items-center text-[12.5px]">
          {change && (
            <span
              className={`inline-flex items-center font-semibold mr-2 px-2 py-0.5 rounded-[6px] ${
                trend === 'up'
                  ? 'bg-[#E6F8F0] dark:bg-[#16A36A]/20 text-[#16A36A] dark:text-[#34D399]'
                  : trend === 'down'
                  ? 'bg-[#FDECEC] dark:bg-[#DC5353]/20 text-[#DC5353] dark:text-[#F87171]'
                  : 'bg-[#F1F5FF] dark:bg-[#1E2438] text-[#64748B] dark:text-[#94A3B8]'
              }`}
            >
              {trend === 'up' ? (
                <TrendingUp className="w-3.5 h-3.5 mr-1" />
              ) : trend === 'down' ? (
                <TrendingDown className="w-3.5 h-3.5 mr-1" />
              ) : null}
              {change}
            </span>
          )}
          {timeframe && (
            <span className="text-[#64748B] dark:text-[#94A3B8]">{timeframe}</span>
          )}
        </div>
      )}
    </motion.div>
  );
};

export default StatCard;
