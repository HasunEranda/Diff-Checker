import React, { useState, useEffect, useRef } from 'react';
import {
  Code2,
  Trash2,
  Play,
  Moon,
  Sun,
  BookOpen,
  ArrowLeftRight,
  ChevronDown,
} from 'lucide-react';
import { SamplePreset } from '../types';
import { SAMPLE_PRESETS } from '../data/samples';

interface HeaderProps {
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onClearAll: () => void;
  onCheckDiff: () => void;
  onLoadSample: (sample: SamplePreset) => void;
  onSwapTexts: () => void;
  hasInput: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  darkMode,
  onToggleDarkMode,
  onClearAll,
  onCheckDiff,
  onLoadSample,
  onSwapTexts,
  hasInput,
}) => {
  const [showSampleMenu, setShowSampleMenu] = useState(false);
  const sampleMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (sampleMenuRef.current && !sampleMenuRef.current.contains(e.target as Node)) {
        setShowSampleMenu(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header
      id="app-header"
      className="h-11 bg-[#0d1117] border-b border-[#30363d] flex items-center justify-between px-4 select-none shrink-0 z-30"
    >
      {/* Left: Minimalist terminal/code icon + "Diff Checker" title */}
      <div className="flex items-center gap-2.5">
        <div className="w-6 h-6 rounded-md bg-[#161b22] border border-[#30363d] flex items-center justify-center text-zinc-300">
          <Code2 className="w-3.5 h-3.5 text-zinc-300" />
        </div>
        <span className="text-sm font-semibold text-zinc-100 tracking-tight">
          Diff Checker
        </span>
      </div>

      {/* Right: Compact utility buttons styled as ghost buttons */}
      <div className="flex items-center gap-1.5 sm:gap-2">
        {/* Samples Dropdown */}
        <div className="relative" ref={sampleMenuRef}>
          <button
            id="load-sample-btn"
            type="button"
            onClick={() => setShowSampleMenu((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs text-zinc-400 hover:text-zinc-200 hover:bg-[#21262d] rounded-md transition-colors cursor-pointer"
            title="Load sample presets"
          >
            <BookOpen className="w-3.5 h-3.5 text-zinc-400" />
            <span>Samples</span>
            <ChevronDown className="w-3 h-3 text-zinc-500 opacity-80" />
          </button>

          {showSampleMenu && (
            <div
              id="sample-menu-dropdown"
              className="absolute right-0 mt-1.5 w-72 bg-[#161b22] rounded-md border border-[#30363d] shadow-xl py-1 z-50 text-xs"
            >
              <div className="px-3 py-1.5 text-[10px] font-mono uppercase text-zinc-500 tracking-wider border-b border-[#30363d]">
                Preset Samples
              </div>
              <div className="py-1 max-h-64 overflow-y-auto">
                {SAMPLE_PRESETS.map((sample) => (
                  <button
                    key={sample.id}
                    id={`sample-item-${sample.id}`}
                    type="button"
                    onClick={() => {
                      onLoadSample(sample);
                      setShowSampleMenu(false);
                    }}
                    className="w-full text-left px-3 py-2 hover:bg-[#21262d] transition-colors flex items-center justify-between cursor-pointer group"
                  >
                    <div className="truncate pr-2">
                      <span className="font-medium text-zinc-200 group-hover:text-white block truncate">
                        {sample.title}
                      </span>
                      <span className="text-[10px] text-zinc-400 truncate block">
                        {sample.description}
                      </span>
                    </div>
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#0d1117] text-zinc-400 border border-[#30363d] uppercase shrink-0">
                      {sample.category}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Swap button */}
        <button
          id="swap-texts-btn"
          type="button"
          onClick={onSwapTexts}
          disabled={!hasInput}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs text-zinc-400 hover:text-zinc-200 hover:bg-[#21262d] rounded-md transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          title="Swap Original and Modified"
        >
          <ArrowLeftRight className="w-3.5 h-3.5 text-zinc-400" />
          <span className="hidden sm:inline">Swap</span>
        </button>

        {/* Clear Inputs button */}
        <button
          id="clear-all-btn"
          type="button"
          onClick={onClearAll}
          disabled={!hasInput}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs text-zinc-400 hover:text-zinc-200 hover:bg-[#21262d] rounded-md transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          title="Clear inputs"
        >
          <Trash2 className="w-3.5 h-3.5 text-zinc-400" />
          <span className="hidden sm:inline">Clear Inputs</span>
        </button>

        {/* Run Diff / Compare Button */}
        <button
          id="check-diff-btn"
          type="button"
          onClick={onCheckDiff}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-zinc-100 bg-[#238636] hover:bg-[#2ea043] border border-[#2ea043]/30 rounded-md transition-colors cursor-pointer ml-1"
          title="Compare inputs (Ctrl+Enter)"
        >
          <Play className="w-3 h-3 fill-current" />
          <span>Compare</span>
          <kbd className="hidden md:inline-block px-1 text-[9px] font-mono rounded bg-[#1f6f2e] text-zinc-100">
            ⌘↵
          </kbd>
        </button>

        {/* Dark / Light Toggle ghost button */}
        <button
          id="dark-mode-toggle-btn"
          type="button"
          onClick={onToggleDarkMode}
          className="p-1.5 text-zinc-400 hover:text-zinc-200 hover:bg-[#21262d] rounded-md transition-colors cursor-pointer"
          title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
          aria-label="Toggle theme"
        >
          {darkMode ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
        </button>
      </div>
    </header>
  );
};
