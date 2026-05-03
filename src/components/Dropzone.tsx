import React, { useCallback, useState } from 'react';
import { Upload, FileText, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import { FileType } from '../types';

interface DropzoneProps {
  onFileSelect: (file: File, type: FileType) => void;
  selectedFile: File | null;
  onClear: () => void;
}

export const Dropzone: React.FC<DropzoneProps> = ({ onFileSelect, selectedFile, onClear }) => {
  const [isDragging, setIsDragging] = useState(false);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    validateAndSelect(file);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) validateAndSelect(file);
  };

  const validateAndSelect = (file: File) => {
    const isPdf = file.type === 'application/pdf' || file.name.endsWith('.pdf');
    const isDocx = file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' || file.name.endsWith('.docx');
    
    if (isPdf) onFileSelect(file, 'pdf');
    else if (isDocx) onFileSelect(file, 'docx');
    else alert('Please upload a PDF or Word document (.docx)');
  };

  return (
    <div className="w-full">
      <AnimatePresence mode="wait">
        {!selectedFile ? (
          <motion.div
            key="dropzone"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={cn(
              "relative border-2 border-dashed rounded-lg p-12 transition-all duration-300 flex flex-col items-center justify-center gap-4 cursor-pointer",
              isDragging ? "border-indigo-600 bg-indigo-50/30" : "border-slate-200 hover:border-slate-300 bg-slate-50/50"
            )}
            onClick={() => document.getElementById('fileInput')?.click()}
          >
            <input
              id="fileInput"
              type="file"
              className="hidden"
              accept=".pdf,.docx"
              onChange={handleChange}
            />
            <div className="w-12 h-12 bg-white rounded-lg border border-slate-200 flex items-center justify-center text-slate-400 shadow-sm">
              <Upload size={20} />
            </div>
            <div className="text-center">
              <h3 className="text-sm font-bold text-slate-700 tracking-tight">Upload Document</h3>
              <p className="text-[11px] text-slate-400 font-medium mt-1 uppercase tracking-wider">PDF or DOCX (Max 20MB)</p>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="selected"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex items-center justify-between p-4 bg-emerald-50 border border-emerald-100 rounded-lg"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-emerald-500 rounded flex items-center justify-center text-white">
                <FileText size={16} />
              </div>
              <div>
                <p className="text-xs font-bold text-emerald-800 truncate max-w-[150px]">
                  {selectedFile.name}
                </p>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold text-emerald-600 opacity-60 uppercase">Ready</span>
                </div>
              </div>
            </div>
            <button
              onClick={(e) => { e.stopPropagation(); onClear(); }}
              className="p-1 hover:bg-emerald-100 rounded text-emerald-500 transition-colors"
            >
              <X size={16} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
