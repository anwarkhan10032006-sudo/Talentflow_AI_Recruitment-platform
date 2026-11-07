import React, { forwardRef } from 'react';

export const Input = forwardRef(({
  label,
  error,
  helperText,
  leftIcon,
  rightIcon,
  className = '',
  id,
  type = 'text',
  ...props
}, ref) => {
  const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

  return (
    <div className="w-full">
      {label && (
        <label
          htmlFor={inputId}
          className="block text-[14px] font-semibold text-[#111827] dark:text-[#F8FAFC] mb-1.5"
        >
          {label}
        </label>
      )}
      <div className="relative flex items-center">
        {leftIcon && (
          <div className="absolute left-3.5 text-[#64748B] dark:text-[#94A3B8] flex items-center pointer-events-none">
            {leftIcon}
          </div>
        )}
        <input
          ref={ref}
          id={inputId}
          type={type}
          className={`w-full bg-white dark:bg-[#161B2E] text-[#111827] dark:text-[#F8FAFC] border rounded-input px-3.5 py-2.5 text-[14.5px] transition-all duration-200 outline-none placeholder:text-[#94A3B8] disabled:bg-[#F1F5FF] dark:disabled:bg-[#1E2438] disabled:text-[#94A3B8] disabled:cursor-not-allowed ${
            leftIcon ? 'pl-10' : ''
          } ${rightIcon ? 'pr-10' : ''} ${
            error
              ? 'border-[#DC5353] focus:ring-2 focus:ring-[#DC5353]/30'
              : 'border-[#E5EAF2] dark:border-[#252F47] focus:border-[#7047F5] focus:ring-2 focus:ring-[#7047F5]/20'
          } ${className}`}
          {...props}
        />
        {rightIcon && (
          <div className="absolute right-3.5 text-[#64748B] dark:text-[#94A3B8] flex items-center">
            {rightIcon}
          </div>
        )}
      </div>
      {error ? (
        <p className="mt-1.5 text-[12.5px] text-[#DC5353] font-medium">{error}</p>
      ) : helperText ? (
        <p className="mt-1.5 text-[12.5px] text-[#64748B] dark:text-[#94A3B8]">{helperText}</p>
      ) : null}
    </div>
  );
});

Input.displayName = 'Input';

export const Textarea = forwardRef(({
  label,
  error,
  helperText,
  className = '',
  rows = 4,
  id,
  ...props
}, ref) => {
  const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

  return (
    <div className="w-full">
      {label && (
        <label
          htmlFor={inputId}
          className="block text-[14px] font-semibold text-[#111827] dark:text-[#F8FAFC] mb-1.5"
        >
          {label}
        </label>
      )}
      <textarea
        ref={ref}
        id={inputId}
        rows={rows}
        className={`w-full bg-white dark:bg-[#161B2E] text-[#111827] dark:text-[#F8FAFC] border rounded-input px-3.5 py-2.5 text-[14.5px] transition-all duration-200 outline-none placeholder:text-[#94A3B8] disabled:bg-[#F1F5FF] disabled:cursor-not-allowed resize-y ${
          error
            ? 'border-[#DC5353] focus:ring-2 focus:ring-[#DC5353]/30'
            : 'border-[#E5EAF2] dark:border-[#252F47] focus:border-[#7047F5] focus:ring-2 focus:ring-[#7047F5]/20'
        } ${className}`}
        {...props}
      />
      {error ? (
        <p className="mt-1.5 text-[12.5px] text-[#DC5353] font-medium">{error}</p>
      ) : helperText ? (
        <p className="mt-1.5 text-[12.5px] text-[#64748B] dark:text-[#94A3B8]">{helperText}</p>
      ) : null}
    </div>
  );
});

Textarea.displayName = 'Textarea';

export default Input;
