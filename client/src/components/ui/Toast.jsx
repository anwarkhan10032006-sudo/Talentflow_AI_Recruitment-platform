import React, { createContext, useContext, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, AlertTriangle, AlertCircle, Info, X } from 'lucide-react';

const ToastContext = createContext(null);

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((firstArg, secondArg = 'info', thirdArg = 4000) => {
    let title = '';
    let message = '';
    let type = 'info';
    let duration = 4000;

    if (typeof firstArg === 'object' && firstArg !== null) {
      title = firstArg.title || '';
      message = firstArg.message || firstArg.text || '';
      type = firstArg.type || 'info';
      duration = firstArg.duration !== undefined ? firstArg.duration : 4000;
    } else {
      message = String(firstArg || '').trim();
      type = typeof secondArg === 'string' ? secondArg : 'info';
      duration = typeof thirdArg === 'number' ? thirdArg : 4000;
    }

    if (!message && !title) return; // Never show blank notification

    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => {
      // Prevent exact duplicates already displayed
      if (prev.some((t) => t.message === message && t.type === type)) {
        return prev;
      }
      return [...prev, { id, title, message, type }];
    });

    if (duration > 0) {
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, duration);
    }
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const icons = {
    success: <CheckCircle2 className="w-5 h-5 text-[#16A36A]" />,
    warning: <AlertTriangle className="w-5 h-5 text-[#E9A23B]" />,
    error: <AlertCircle className="w-5 h-5 text-[#DC5353]" />,
    info: <Info className="w-5 h-5 text-[#7047F5]" />,
  };

  const borders = {
    success: 'border-[#16A36A]/30',
    warning: 'border-[#E9A23B]/30',
    error: 'border-[#DC5353]/30',
    info: 'border-[#D8CCFF] dark:border-[#7047F5]/40',
  };

  return (
    <ToastContext.Provider value={{ addToast }}>
      {children}
      {/* Toast Container */}
      <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none">
        <AnimatePresence>
          {toasts.map((toast) => (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.95 }}
              transition={{ duration: 0.2 }}
              className={`pointer-events-auto bg-white dark:bg-[#161B2E] border ${borders[toast.type] || borders.info} rounded-card p-4 shadow-elevated flex items-start gap-3`}
            >
              <div className="flex-shrink-0 mt-0.5">{icons[toast.type] || icons.info}</div>
              <div className="flex-1 pr-2">
                {toast.title && (
                  <h5 className="text-[14px] font-bold text-[#111827] dark:text-[#F8FAFC]">
                    {toast.title}
                  </h5>
                )}
                {toast.message && (
                  <p className="text-[13px] text-[#475569] dark:text-[#94A3B8] mt-0.5 leading-snug">
                    {toast.message}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => removeToast(toast.id)}
                className="text-[#94A3B8] hover:text-[#111827] dark:hover:text-white p-1 rounded transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
};

export default ToastProvider;
