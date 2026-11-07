import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';

export const Modal = ({
  isOpen,
  onClose,
  title,
  description,
  children,
  footer,
  maxWidth = 'max-w-xl',
  showCloseButton = true,
}) => {
  // Prevent body scrolling when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#0B0F19]/50 backdrop-blur-sm"
          />

          {/* Modal Content */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ type: 'spring', damping: 25, stiffness: 350 }}
            className={`relative w-full ${maxWidth} bg-white dark:bg-[#161B2E] border border-[#E5EAF2] dark:border-[#252F47] rounded-modal shadow-elevated overflow-hidden z-10 my-8`}
          >
            {/* Header */}
            <div className="px-6 pt-6 pb-4 border-b border-[#E5EAF2] dark:border-[#252F47] flex items-start justify-between">
              <div>
                {title && (
                  <h3 className="text-[20px] font-bold text-[#111827] dark:text-[#F8FAFC] tracking-tight">
                    {title}
                  </h3>
                )}
                {description && (
                  <p className="mt-1 text-[13.5px] text-[#64748B] dark:text-[#94A3B8]">
                    {description}
                  </p>
                )}
              </div>
              {showCloseButton && (
                <button
                  type="button"
                  onClick={onClose}
                  className="p-1.5 rounded-lg text-[#64748B] hover:text-[#111827] dark:text-[#94A3B8] dark:hover:text-white hover:bg-[#F1F5FF] dark:hover:bg-[#1E2438] transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              )}
            </div>

            {/* Body */}
            <div className="p-6 max-h-[70vh] overflow-y-auto">{children}</div>

            {/* Footer */}
            {footer && (
              <div className="px-6 py-4 bg-[#F8FAFF] dark:bg-[#111827]/50 border-t border-[#E5EAF2] dark:border-[#252F47] flex items-center justify-end gap-3">
                {footer}
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default Modal;
