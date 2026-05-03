import React from 'react';
import { Download, ExternalLink, FileImage, Layers } from 'lucide-react';
import { motion } from 'motion/react';
import { ConvertedPage } from '../types';
import { cn } from '../lib/utils';
import JSZip from 'jszip';

interface PreviewProps {
  pages: ConvertedPage[];
  isConverting: boolean;
  progress: number;
}

export const Preview: React.FC<PreviewProps> = ({ pages, isConverting, progress }) => {
  const downloadAll = async () => {
    const zip = new JSZip();
    pages.forEach((page) => {
      zip.file(page.fileName, page.blob);
    });
    const content = await zip.generateAsync({ type: 'blob' });
    const url = URL.createObjectURL(content);
    const link = document.createElement('a');
    link.href = url;
    link.download = `doc_converted_${Date.now()}.zip`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const downloadOne = (page: ConvertedPage) => {
    const link = document.createElement('a');
    link.href = page.dataUrl;
    link.download = page.fileName;
    link.click();
  };

  if (isConverting) {
    return (
      <div className="flex flex-col items-center justify-center h-full">
         <div className="w-64 h-2 bg-slate-200 rounded-full overflow-hidden mb-4">
            <motion.div 
              className="h-full bg-indigo-600"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
            />
         </div>
         <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">{progress}% - Converting Document</p>
      </div>
    );
  }

  if (pages.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-20 h-full">
        <div className="p-8 border-2 border-dashed border-slate-200 rounded-2xl bg-white/50 flex flex-col items-center">
          <Layers size={32} className="text-slate-300 mb-4" />
          <p className="text-slate-400 text-xs font-bold uppercase tracking-widest text-center leading-relaxed">
            Ready to convert.<br/>Upload a document to see previews.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      <header className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-lg font-bold text-slate-800 tracking-tight">{pages.length} Pages Captured</h2>
          <p className="text-slate-400 text-xs font-medium">Rendered at high resolution</p>
        </div>
        <button
          onClick={downloadAll}
          className="flex items-center gap-2 px-4 py-2 bg-slate-800 text-white rounded text-xs font-bold uppercase tracking-widest hover:bg-slate-700 transition-all"
        >
          <Download size={14} />
          Batch Export (ZIP)
        </button>
      </header>

      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-8 pb-12">
        {pages.map((page, index) => (
          <motion.div
            key={page.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
            className="flex flex-col gap-3 group"
          >
            <div className="page-thumb relative group cursor-pointer overflow-hidden">
              <img
                src={page.dataUrl}
                alt={`Page ${page.pageNumber}`}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-indigo-600/0 group-hover:bg-indigo-600/10 transition-all" />
              
              <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={(e) => { e.stopPropagation(); downloadOne(page); }}
                  className="w-8 h-8 bg-white shadow-lg rounded flex items-center justify-center text-slate-800 hover:text-indigo-600"
                >
                  <Download size={14} />
                </button>
              </div>
            </div>
            <div className="flex items-center justify-center">
              <span className="text-[10px] font-bold text-slate-400 tracking-[0.2em]">PAGE {page.pageNumber}</span>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};
