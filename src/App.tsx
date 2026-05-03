import { useState } from 'react';
import { Layers, FileImage, Download, Zap, ChevronRight } from 'lucide-react';
import { motion } from 'motion/react';
import { Dropzone } from './components/Dropzone';
import { Settings } from './components/Settings';
import { Preview } from './components/Preview';
import { useDocumentConverter } from './hooks/useDocumentConverter';
import { ConvertedPage, ConversionSettings, FileType } from './types';

export default function App() {
  const [file, setFile] = useState<File | null>(null);
  const [fileType, setFileType] = useState<FileType | null>(null);
  const [pages, setPages] = useState<ConvertedPage[]>([]);
  const [settings, setSettings] = useState<ConversionSettings>({
    format: 'jpg',
    quality: 'medium',
    pageRange: 'all',
    specificPages: '',
  });

  const { convert, progress, isConverting } = useDocumentConverter();

  const handleFileSelect = (selectedFile: File, type: FileType) => {
    setFile(selectedFile);
    setFileType(type);
    setPages([]);
  };

  const handleClear = () => {
    setFile(null);
    setFileType(null);
    setPages([]);
  };

  const handleConvert = async () => {
    if (!file || !fileType) return;
    const result = await convert(file, fileType, settings);
    setPages(result);
  };

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Sidebar */}
      <aside className="w-[300px] flex flex-col bg-white border-r border-slate-200">
        <div className="p-6 flex-1 flex flex-col overflow-y-auto">
          <div className="flex items-center gap-2 mb-10">
            <div className="w-8 h-8 bg-indigo-600 rounded flex items-center justify-center text-white font-bold">D</div>
            <h1 className="text-xl font-bold text-slate-800 tracking-tight">Doc2Image</h1>
          </div>

          <div className="space-y-8">
            <section>
              <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-4">Input Document</label>
              <Dropzone 
                onFileSelect={handleFileSelect} 
                selectedFile={file} 
                onClear={handleClear} 
              />
            </section>

            <Settings 
              settings={settings} 
              onSettingsChange={setSettings} 
            />
          </div>
        </div>

        <div className="p-6 bg-slate-50 border-t border-slate-100 mt-auto">
          <button
            onClick={handleConvert}
            disabled={!file || isConverting}
            className="w-full bg-indigo-600 text-white font-bold py-4 rounded shadow-lg shadow-indigo-200 hover:bg-indigo-700 disabled:opacity-50 disabled:shadow-none transition-all"
          >
            {isConverting ? 'Processing...' : 'Convert Document'}
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col grid-pattern">
        {/* Header */}
        <header className="h-16 bg-white/80 backdrop-blur-md border-b border-slate-200 px-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-sm text-slate-400">Workspace</span>
            <span className="text-slate-300">/</span>
            <span className="text-sm font-semibold text-slate-700 truncate max-w-[200px]">
              {file ? file.name : 'Untitled Document'}
            </span>
            {file && (
              <span className="text-[10px] bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded font-bold uppercase tracking-wider">READY</span>
            )}
          </div>
          <div className="flex gap-4">
            <button className="text-slate-400 hover:text-slate-800 transition-colors">
              <Layers size={20} />
            </button>
          </div>
        </header>

        {/* Content */}
        <section className="flex-1 p-8 overflow-y-auto">
          <Preview 
            pages={pages} 
            isConverting={isConverting} 
            progress={progress} 
          />
        </section>

        {/* Footer Info Box */}
        {isConverting && (
          <footer className="h-20 bg-slate-800 text-white p-6 flex items-center justify-between">
            <div className="flex flex-col">
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-1">Live Status</span>
              <div className="flex items-center gap-4">
                <span className="text-sm font-medium">Conversion in Progress</span>
                <div className="w-64 h-1.5 bg-slate-700 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                    className="h-full bg-indigo-500 shadow-[0_0_8px_rgba(99,102,241,0.5)]"
                  />
                </div>
                <span className="text-xs font-mono text-indigo-400">{progress}%</span>
              </div>
            </div>
            <div className="flex gap-2">
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest border border-slate-700 px-2 py-1 rounded">Batch v1.0</span>
            </div>
          </footer>
        )}
      </main>
    </div>
  );
}

