import React from 'react';
import { motion } from 'framer-motion';

export const Card = ({
  children,
  className = '',
  hoverable = false,
  variant = 'default',
  onClick,
  ...props
}) => {
  const variantStyles = {
    default: 'bg-white dark:bg-[#161B2E] border border-[#E5EAF2] dark:border-[#252F47] shadow-card',
    elevated: 'bg-white dark:bg-[#1E2438] border border-[#E5EAF2] dark:border-[#252F47] shadow-elevated',
    highlighted: 'bg-white dark:bg-[#161B2E] border-2 border-[#D8CCFF] dark:border-[#7047F5]/50 shadow-card',
    soft: 'bg-[#F1F5FF] dark:bg-[#161B2E]/60 border border-[#DCE9FF] dark:border-[#252F47]',
    glass: 'glass-panel shadow-card',
  };

  const Component = hoverable ? motion.div : 'div';
  const hoverProps = hoverable
    ? {
        whileHover: { y: -3 },
        transition: { duration: 0.2 },
      }
    : {};

  return (
    <Component
      onClick={onClick}
      className={`rounded-card p-6 transition-all duration-200 relative overflow-hidden ${variantStyles[variant] || variantStyles.default} ${className}`}
      {...hoverProps}
      {...props}
    >
      {children}
    </Component>
  );
};

export const CardHeader = ({ children, className = '' }) => (
  <div className={`flex flex-col space-y-1.5 mb-5 ${className}`}>
    {children}
  </div>
);

export const CardTitle = ({ children, className = '' }) => (
  <h3 className={`text-[19px] font-bold text-[#111827] dark:text-[#F8FAFC] tracking-tight ${className}`}>
    {children}
  </h3>
);

export const CardDescription = ({ children, className = '' }) => (
  <p className={`text-[14px] text-[#475569] dark:text-[#94A3B8] leading-relaxed ${className}`}>
    {children}
  </p>
);

export const CardContent = ({ children, className = '' }) => (
  <div className={`space-y-4 ${className}`}>{children}</div>
);

export const CardFooter = ({ children, className = '' }) => (
  <div className={`mt-5 pt-4 border-t border-[#E5EAF2] dark:border-[#252F47] flex items-center justify-between ${className}`}>
    {children}
  </div>
);

export default Card;
