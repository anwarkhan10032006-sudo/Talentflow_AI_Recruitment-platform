/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Manrope', 'Inter', 'sans-serif'],
      },
      colors: {
        tf: {
          // Primary Backgrounds
          bg: '#F8FAFF',
          'bg-alt': '#F1F5FF',
          surface: '#FFFFFF',
          'surface-elevated': '#FFFFFF',
          
          // Purples
          purple: '#7047F5',
          'purple-deep': '#5935D5',
          'purple-secondary': '#8B6CF6',
          'purple-soft': '#EEE9FF',
          'purple-border': '#D8CCFF',

          // Blues
          'blue-light': '#EAF1FF',
          'blue-icy': '#DCE9FF',

          // Typography
          text: '#111827',
          'text-secondary': '#475569',
          'text-muted': '#64748B',
          'text-disabled': '#94A3B8',

          // Borders & Status
          border: '#E5EAF2',
          success: '#16A36A',
          'success-soft': '#E6F8F0',
          warning: '#E9A23B',
          'warning-soft': '#FEF7EC',
          error: '#DC5353',
          'error-soft': '#FDECEC',
          info: '#4388E8',
          'info-soft': '#EDF4FD',

          // Dark Mode Palette
          'dark-bg': '#0B0F19',
          'dark-bg-alt': '#111827',
          'dark-surface': '#161B2E',
          'dark-surface-elevated': '#1E2438',
          'dark-border': '#252F47',
          'dark-border-subtle': '#1D2538',
          'dark-text': '#F8FAFC',
          'dark-text-secondary': '#94A3B8',
          'dark-text-muted': '#64748B',
        }
      },
      borderRadius: {
        'button': '11px',
        'input': '11px',
        'card': '18px',
        'modal': '20px',
      },
      boxShadow: {
        'subtle': '0 1px 3px rgba(17, 24, 39, 0.05), 0 1px 2px rgba(17, 24, 39, 0.03)',
        'card': '0 4px 20px -2px rgba(112, 71, 245, 0.04), 0 2px 6px -1px rgba(0, 0, 0, 0.02)',
        'card-hover': '0 12px 30px -4px rgba(112, 71, 245, 0.1), 0 4px 12px -2px rgba(0, 0, 0, 0.04)',
        'elevated': '0 14px 34px -6px rgba(17, 24, 39, 0.08), 0 4px 12px -2px rgba(0, 0, 0, 0.03)',
        'purple-glow': '0 4px 20px rgba(112, 71, 245, 0.28)',
        'purple-glow-sm': '0 2px 10px rgba(112, 71, 245, 0.2)',
      },
    },
  },
  plugins: [],
}
