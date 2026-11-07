import React, { useRef, useState } from 'react';
import { UploadCloud, FileText, CheckCircle2, X } from 'lucide-react';
import Button from './Button';

export const FileUpload = ({
  onFileSelect,
  accept = '.pdf,.docx,.txt',
  maxSizeMB = 10,
  label = 'Upload Resume or Document',
  helperText = 'Supported formats: PDF, DOCX, TXT up to 10MB',
  className = '',
}) => {
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [error, setError] = useState('');
  const inputRef = useRef(null);

  const handleFiles = (files) => {
    if (!files || files.length === 0) return;
    const file = files[0];

    // Check size
    if (file.size > maxSizeMB * 1024 * 1024) {
      setError(`File size exceeds ${maxSizeMB}MB limit.`);
      return;
    }

    setError('');
    setSelectedFile(file);
    if (onFileSelect) {
      onFileSelect(file);
    }
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFiles(e.dataTransfer.files);
    }
  };

  const removeFile = (e) => {
    e.stopPropagation();
    setSelectedFile(null);
    if (inputRef.current) inputRef.current.value = '';
    if (onFileSelect) onFileSelect(null);
  };

  return (
    <div className={`w-full ${className}`}>
      {label && (
        <label className="block text-[14px] font-semibold text-[#111827] dark:text-[#F8FAFC] mb-2">
          {label}
        </label>
      )}

      <div
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        className={`relative border-2 border-dashed rounded-card p-6 text-center transition-all duration-200 cursor-pointer ${
          dragActive
            ? 'border-[#7047F5] bg-[#EEE9FF]/40 dark:bg-[#7047F5]/10'
            : selectedFile
            ? 'border-[#16A36A] bg-[#E6F8F0]/30 dark:bg-[#16A36A]/10'
            : 'border-[#D8CCFF] dark:border-[#252F47] hover:border-[#7047F5] bg-white dark:bg-[#161B2E]'
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          onChange={(e) => handleFiles(e.target.files)}
          className="hidden"
        />

        {selectedFile ? (
          <div className="flex items-center justify-between p-3 bg-white dark:bg-[#1E2438] rounded-xl border border-[#B0ECCB] dark:border-[#16A36A]/40">
            <div className="flex items-center space-x-3 text-left overflow-hidden">
              <div className="p-2.5 rounded-lg bg-[#E6F8F0] dark:bg-[#16A36A]/20 text-[#16A36A]">
                <FileText className="w-5 h-5" />
              </div>
              <div className="overflow-hidden">
                <p className="text-[14px] font-bold text-[#111827] dark:text-[#F8FAFC] truncate">
                  {selectedFile.name}
                </p>
                <p className="text-[12px] text-[#64748B] dark:text-[#94A3B8]">
                  {(selectedFile.size / 1024 / 1024).toFixed(2)} MB • Ready
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={removeFile}
              className="p-1.5 rounded-lg text-[#94A3B8] hover:text-[#DC5353] hover:bg-[#FDECEC] transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div className="flex flex-col items-center">
            <div className="w-12 h-12 rounded-2xl bg-[#EEE9FF] dark:bg-[#7047F5]/20 text-[#7047F5] dark:text-[#8B6CF6] flex items-center justify-center mb-3">
              <UploadCloud className="w-6 h-6" />
            </div>
            <p className="text-[14.5px] font-bold text-[#111827] dark:text-[#F8FAFC]">
              Click to upload or drag & drop file
            </p>
            <p className="mt-1 text-[13px] text-[#64748B] dark:text-[#94A3B8]">
              {helperText}
            </p>
          </div>
        )}
      </div>

      {error && (
        <p className="mt-2 text-[12.5px] text-[#DC5353] font-medium">{error}</p>
      )}
    </div>
  );
};

export default FileUpload;
