import React from 'react';
import { motion } from 'framer-motion';

const variants = {
  primary: 'bg-[#7047F5] hover:bg-[#5935D5] text-white shadow-purple-glow-sm border border-transparent font-semibold',
  secondary: 'bg-white dark:bg-[#161B2E] text-[#111827] dark:text-[#F8FAFC] border border-[#E5EAF2] dark:border-[#252F47] hover:bg-[#F1F5FF] dark:hover:bg-[#1E2438] shadow-subtle font-medium',
  soft: 'bg-[#EEE9FF] dark:bg-[#7047F5]/20 text-[#7047F5] dark:text-[#8B6CF6] hover:bg-[#D8CCFF] dark:hover:bg-[#7047F5]/30 border border-transparent font-medium',
  outline: 'bg-transparent border border-[#7047F5] text-[#7047F5] dark:text-[#8B6CF6] hover:bg-[#EEE9FF] dark:hover:bg-[#7047F5]/10 font-medium',
  ghost: 'bg-transparent text-[#475569] dark:text-[#94A3B8] hover:bg-[#F1F5FF] dark:hover:bg-[#1E2438] hover:text-[#111827] dark:hover:text-white font-medium',
  danger: 'bg-[#DC5353] hover:bg-[#B91C1C] text-white shadow-subtle font-medium',
};

const sizes = {
  sm: 'px-3.5 py-1.5 text-[13px] rounded-[10px] gap-1.5',
  md: 'px-4.5 py-2.5 text-[14px] rounded-button gap-2',
  lg: 'px-6 py-3.5 text-[16px] rounded-button gap-2.5 font-semibold',
  icon: 'p-2.5 rounded-button text-[14px] justify-center',
};

export const Button = ({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  leftIcon,
  rightIcon,
  isLoading = false,
  disabled = false,
  onClick,
  type = 'button',
  ...props
}) => {
  return (
    <motion.button
      type={type}
      whileHover={!disabled && !isLoading ? { y: -1 } : {}}
      whileTap={!disabled && !isLoading ? { scale: 0.98 } : {}}
      transition={{ duration: 0.15 }}
      disabled={disabled || isLoading}
      onClick={onClick}
      className={`inline-flex items-center justify-center transition-all duration-200 outline-none focus:ring-2 focus:ring-[#7047F5]/40 disabled:opacity-50 disabled:cursor-not-allowed ${variants[variant] || variants.primary} ${sizes[size] || sizes.md} ${className}`}
      {...props}
    >
      {isLoading ? (
        <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin"></span>
      ) : (
        leftIcon && <span className="flex-shrink-0">{leftIcon}</span>
      )}
      <span>{children}</span>
      {!isLoading && rightIcon && <span className="flex-shrink-0">{rightIcon}</span>}
    </motion.button>
  );
};

export default Button;
