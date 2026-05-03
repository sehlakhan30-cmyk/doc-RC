import React from 'react';
import { Settings as SettingsIcon, Image as ImageIcon, Zap, ChevronDown } from 'lucide-react';
import { ConversionSettings } from '../types';
import { cn } from '../lib/utils';

interface SettingsProps {
  settings: ConversionSettings;
  onSettingsChange: (settings: ConversionSettings) => void;
}

export const Settings: React.FC<SettingsProps> = ({ settings, onSettingsChange }) => {
  return (
    <div className="space-y-6">
      {/* Format */}
      <section>
        <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-2">Output Settings</label>
        <div className="grid grid-cols-2 gap-2">
          {(['jpg', 'png'] as const).map((format) => (
            <button
              key={format}
              onClick={() => onSettingsChange({ ...settings, format })}
              className={cn(
                "py-2 px-3 text-xs font-semibold rounded transition-all border",
                settings.format === format 
                  ? "bg-indigo-50 text-indigo-700 border-indigo-200" 
                  : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
              )}
            >
              {format.toUpperCase()}
            </button>
          ))}
        </div>
      </section>

      {/* Quality */}
      <section>
        <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-2">Image Quality</label>
        <select 
          value={settings.quality}
          onChange={(e) => onSettingsChange({ ...settings, quality: e.target.value as any })}
          className="w-full bg-slate-50 border border-slate-200 rounded px-3 py-2 text-sm text-slate-700 focus:outline-none focus:border-indigo-300"
        >
          <option value="high">300 DPI (High)</option>
          <option value="medium">150 DPI (Medium)</option>
          <option value="low">72 DPI (Low)</option>
        </select>
      </section>

      {/* Page Range */}
      <section>
        <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-2">Page Range</label>
        <div className="flex flex-col gap-2">
          <select
            value={settings.pageRange}
            onChange={(e) => onSettingsChange({ ...settings, pageRange: e.target.value as any })}
            className="w-full bg-slate-50 border border-slate-200 rounded px-3 py-2 text-sm text-slate-700"
          >
            <option value="all">All Pages</option>
            <option value="specific">Specific Range</option>
          </select>
          {settings.pageRange === 'specific' && (
            <input
              type="text"
              placeholder="e.g. 1-4, 7"
              value={settings.specificPages}
              onChange={(e) => onSettingsChange({ ...settings, specificPages: e.target.value })}
              className="w-full bg-white border border-slate-200 rounded px-3 py-2 text-sm"
            />
          )}
        </div>
      </section>

      <div className="pt-4 mt-4 border-t border-slate-100">
        <label className="flex items-center gap-3 cursor-pointer group">
          <input type="checkbox" checked readOnly className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500" />
          <span className="text-sm text-slate-600 group-hover:text-slate-900 transition-colors">OCR Detection</span>
        </label>
      </div>
    </div>
  );
};
