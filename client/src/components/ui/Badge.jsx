import React from 'react';

const variantStyles = {
  purple: 'bg-[#EEE9FF] dark:bg-[#7047F5]/20 text-[#7047F5] dark:text-[#8B6CF6] border-[#D8CCFF] dark:border-[#7047F5]/30',
  success: 'bg-[#E6F8F0] dark:bg-[#16A36A]/20 text-[#16A36A] dark:text-[#34D399] border-[#B0ECCB] dark:border-[#16A36A]/30',
  warning: 'bg-[#FEF7EC] dark:bg-[#E9A23B]/20 text-[#B45309] dark:text-[#FBBF24] border-[#FCDCA5] dark:border-[#E9A23B]/30',
  error: 'bg-[#FDECEC] dark:bg-[#DC5353]/20 text-[#DC5353] dark:text-[#F87171] border-[#F8B4B4] dark:border-[#DC5353]/30',
  info: 'bg-[#EDF4FD] dark:bg-[#4388E8]/20 text-[#2563EB] dark:text-[#60A5FA] border-[#BED9FB] dark:border-[#4388E8]/30',
  neutral: 'bg-[#F1F5FF] dark:bg-[#1E2438] text-[#475569] dark:text-[#94A3B8] border-[#E5EAF2] dark:border-[#252F47]',
};

const dotColors = {
  purple: 'bg-[#7047F5]',
  success: 'bg-[#16A36A]',
  warning: 'bg-[#E9A23B]',
  error: 'bg-[#DC5353]',
  info: 'bg-[#4388E8]',
  neutral: 'bg-[#64748B]',
};

export const Badge = ({
  children,
  variant = 'purple',
  size = 'md',
  dot = false,
  className = '',
  icon,
}) => {
  const sizeStyles = {
    sm: 'text-[11px] px-2 py-0.5 rounded-[6px]',
    md: 'text-[12px] px-2.5 py-1 rounded-[8px]',
    lg: 'text-[13px] px-3 py-1.5 rounded-[10px]',
  };

  return (
    <span
      className={`inline-flex items-center font-medium border transition-colors ${variantStyles[variant] || variantStyles.purple} ${sizeStyles[size] || sizeStyles.md} ${className}`}
    >
      {dot && (
        <span
          className={`w-1.5 h-1.5 rounded-full mr-1.5 flex-shrink-0 ${dotColors[variant] || 'bg-current'}`}
        />
      )}
      {icon && <span className="mr-1 flex-shrink-0">{icon}</span>}
      <span>{children}</span>
    </span>
  );
};

export default Badge;
