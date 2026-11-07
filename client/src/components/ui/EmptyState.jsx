import React from 'react';
import Button from './Button';

export const EmptyState = ({
  icon,
  title = 'No records found',
  description = 'Try adjusting your search filters or check back later.',
  actionLabel,
  onAction,
  className = '',
}) => {
  return (
    <div
      className={`flex flex-col items-center justify-center p-10 text-center bg-white dark:bg-[#161B2E] border border-dashed border-[#D8CCFF] dark:border-[#252F47] rounded-card ${className}`}
    >
      {icon && (
        <div className="w-14 h-14 rounded-2xl bg-[#EEE9FF] dark:bg-[#7047F5]/20 text-[#7047F5] dark:text-[#8B6CF6] flex items-center justify-center mb-4">
          {icon}
        </div>
      )}
      <h4 className="text-[18px] font-bold text-[#111827] dark:text-[#F8FAFC]">
        {title}
      </h4>
      <p className="mt-1 text-[14px] text-[#64748B] dark:text-[#94A3B8] max-w-sm leading-relaxed">
        {description}
      </p>
      {actionLabel && onAction && (
        <div className="mt-5">
          <Button variant="primary" size="md" onClick={onAction}>
            {actionLabel}
          </Button>
        </div>
      )}
    </div>
  );
};

export default EmptyState;
