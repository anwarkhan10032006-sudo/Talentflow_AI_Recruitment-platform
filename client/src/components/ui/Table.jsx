import React from 'react';

export const Table = ({ children, className = '' }) => (
  <div className="w-full overflow-x-auto rounded-card border border-[#E5EAF2] dark:border-[#252F47] bg-white dark:bg-[#161B2E] shadow-card">
    <table className={`w-full text-left border-collapse text-[14px] ${className}`}>
      {children}
    </table>
  </div>
);

export const TableHeader = ({ children, className = '' }) => (
  <thead className={`bg-[#F8FAFF] dark:bg-[#111827] border-b border-[#E5EAF2] dark:border-[#252F47] text-[13px] font-semibold text-[#64748B] dark:text-[#94A3B8] uppercase tracking-wider ${className}`}>
    {children}
  </thead>
);

export const TableBody = ({ children, className = '' }) => (
  <tbody className={`divide-y divide-[#E5EAF2] dark:divide-[#252F47] text-[#111827] dark:text-[#F8FAFC] ${className}`}>
    {children}
  </tbody>
);

export const TableRow = ({ children, className = '', hoverable = true, onClick }) => (
  <tr
    onClick={onClick}
    className={`transition-colors duration-150 ${
      hoverable ? 'hover:bg-[#F8FAFF] dark:hover:bg-[#1E2438]/60 cursor-pointer' : ''
    } ${className}`}
  >
    {children}
  </tr>
);

export const TableHead = ({ children, className = '' }) => (
  <th className={`px-5 py-3.5 font-semibold ${className}`}>{children}</th>
);

export const TableCell = ({ children, className = '' }) => (
  <td className={`px-5 py-4 text-[14px] text-inherit ${className}`}>{children}</td>
);

export default Table;
