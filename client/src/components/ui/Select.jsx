import React, { forwardRef } from 'react';
import { ChevronDown } from 'lucide-react';

export const Select = forwardRef(({
  label,
  options = [],
  error,
  helperText,
  className = '',
  id,
  value,
  onChange,
  placeholder = 'Select an option',
  ...props
}, ref) => {
  const selectId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

  return (
    <div className="w-full">
      {label && (
        <label
          htmlFor={selectId}
          className="block text-[14px] font-semibold text-[#111827] dark:text-[#F8FAFC] mb-1.5"
        >
          {label}
        </label>
      )}
      <div className="relative flex items-center">
        <select
          ref={ref}
          id={selectId}
          value={value}
          onChange={onChange}
          className={`w-full bg-white dark:bg-[#161B2E] text-[#111827] dark:text-[#F8FAFC] border rounded-input px-3.5 py-2.5 pr-10 text-[14.5px] transition-all duration-200 outline-none appearance-none disabled:bg-[#F1F5FF] disabled:cursor-not-allowed ${
            error
              ? 'border-[#DC5353] focus:ring-2 focus:ring-[#DC5353]/30'
              : 'border-[#E5EAF2] dark:border-[#252F47] focus:border-[#7047F5] focus:ring-2 focus:ring-[#7047F5]/20'
          } ${className}`}
          {...props}
        >
          {placeholder && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {options.map((opt) => {
            const val = typeof opt === 'object' ? opt.value : opt;
            const lbl = typeof opt === 'object' ? opt.label : opt;
            return (
              <option key={val} value={val} className="py-2">
                {lbl}
              </option>
            );
          })}
        </select>
        <div className="absolute right-3.5 text-[#64748B] dark:text-[#94A3B8] pointer-events-none flex items-center">
          <ChevronDown className="w-4 h-4" />
        </div>
      </div>
      {error ? (
        <p className="mt-1.5 text-[12.5px] text-[#DC5353] font-medium">{error}</p>
      ) : helperText ? (
        <p className="mt-1.5 text-[12.5px] text-[#64748B] dark:text-[#94A3B8]">{helperText}</p>
      ) : null}
    </div>
  );
});

Select.displayName = 'Select';

export default Select;
