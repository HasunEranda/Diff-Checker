import React from 'react';
import {
  FileDiff,
  Trash2,
  Play,
  Moon,
  Sun,
  BookOpen,
  ArrowUpDown,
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
  const [showSampleMenu, setShowSampleMenu] = React.useState(false);
  const sampleMenuRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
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
      className="bg-white dark:bg-neutral-900 border-b border-neutral-200 dark:border-neutral-800 sticky top-0 z-30 transition-colors shadow-xs"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
        {/* Title and Logo */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-neutral-900 dark:bg-emerald-600 text-white flex items-center justify-center shadow-xs">
            <FileDiff className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold text-neutral-900 dark:text-neutral-100 tracking-tight">
                Text Diff Checker
              </h1>
              <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold bg-neutral-100 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300">
                v2.0
              </span>
            </div>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 hidden sm:block">
              Compare text, code, and files with side-by-side precision
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Sample Preset Dropdown */}
          <div className="relative" ref={sampleMenuRef}>
            <button
              id="load-sample-btn"
              type="button"
              onClick={() => setShowSampleMenu((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs sm:text-sm font-medium rounded-lg text-neutral-700 dark:text-neutral-200 bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-800 dark:hover:bg-neutral-700 transition cursor-pointer"
              title="Load predefined text samples to test"
            >
              <BookOpen className="w-4 h-4 text-neutral-500 dark:text-neutral-400" />
              <span className="hidden sm:inline">Load Sample</span>
              <span className="sm:hidden">Sample</span>
            </button>

            {showSampleMenu && (
              <div
                id="sample-menu-dropdown"
                className="absolute right-0 mt-2 w-72 sm:w-80 bg-white dark:bg-neutral-900 rounded-xl shadow-xl border border-neutral-200 dark:border-neutral-800 p-2 z-50 animate-in fade-in zoom-in-95 duration-150"
              >
                <div className="px-3 py-2 border-b border-neutral-100 dark:border-neutral-800 text-xs font-semibold text-neutral-500 dark:text-neutral-400 uppercase tracking-wider">
                  Select Preset Sample
                </div>
                <div className="py-1 space-y-1">
                  {SAMPLE_PRESETS.map((sample) => (
                    <button
                      key={sample.id}
                      id={`sample-item-${sample.id}`}
                      type="button"
                      onClick={() => {
                        onLoadSample(sample);
                        setShowSampleMenu(false);
                      }}
                      className="w-full text-left px-3 py-2 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 transition flex flex-col group cursor-pointer"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-neutral-900 dark:text-neutral-100 group-hover:text-emerald-600 dark:group-hover:text-emerald-400">
                          {sample.title}
                        </span>
                        <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400">
                          {sample.category}
                        </span>
                      </div>
                      <span className="text-[11px] text-neutral-500 dark:text-neutral-400 mt-0.5 line-clamp-1">
                        {sample.description}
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
            className="p-2 text-neutral-600 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-white bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-800 dark:hover:bg-neutral-700 disabled:opacity-40 disabled:cursor-not-allowed rounded-lg transition"
            title="Swap Original and Modified text"
          >
            <ArrowUpDown className="w-4 h-4" />
          </button>

          {/* Clear All button */}
          <button
            id="clear-all-btn"
            type="button"
            onClick={onClearAll}
            disabled={!hasInput}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs sm:text-sm font-medium rounded-lg text-rose-700 dark:text-rose-400 bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/40 dark:hover:bg-rose-950/70 border border-rose-200 dark:border-rose-900/50 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
            title="Clear all text inputs and reset results"
          >
            <Trash2 className="w-4 h-4" />
            <span className="hidden sm:inline">Clear All</span>
          </button>

          {/* Dark Mode Toggle */}
          <button
            id="dark-mode-toggle-btn"
            type="button"
            onClick={onToggleDarkMode}
            className="p-2 text-neutral-600 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-white bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-800 dark:hover:bg-neutral-700 rounded-lg transition cursor-pointer"
            title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            aria-label="Toggle dark mode"
          >
            {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
          </button>

          {/* Primary "Check Diff" button */}
          <button
            id="check-diff-btn"
            type="button"
            onClick={onCheckDiff}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg text-white bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 shadow-sm hover:shadow-md transition cursor-pointer"
            title="Run diff comparison (Ctrl+Enter)"
          >
            <Play className="w-4 h-4 fill-white" />
            <span>Check Diff</span>
            <kbd className="hidden lg:inline-block px-1.5 py-0.5 text-[10px] font-mono bg-emerald-700/80 rounded border border-emerald-500/50 text-emerald-100">
              ⌘↵
            </kbd>
          </button>
        </div>
      </div>
    </header>
  );
};
