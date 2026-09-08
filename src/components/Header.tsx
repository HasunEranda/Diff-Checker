import React from 'react';
import {
  FileDiff,
  Trash2,
  Play,
  Moon,
  Sun,
  BookOpen,
  ArrowLeftRight,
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
      className="h-10 bg-white dark:bg-zinc-900 border-b border-zinc-300 dark:border-zinc-800 sticky top-0 z-30 flex items-center select-none"
    >
      <div className="w-full px-2 sm:px-3 flex items-center justify-between gap-2">
        {/* Left: Brand & Primary Controls */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Logo & Title */}
          <div className="flex items-center gap-1.5 text-zinc-900 dark:text-zinc-100">
            <FileDiff className="w-4 h-4 text-zinc-700 dark:text-zinc-300 shrink-0" />
            <span className="text-xs font-semibold font-mono tracking-tight">
              diff-checker
            </span>
          </div>

          <div className="h-3.5 w-px bg-zinc-300 dark:bg-zinc-800 hidden xs:block" />

          {/* Sample Preset Dropdown */}
          <div className="relative" ref={sampleMenuRef}>
            <button
              id="load-sample-btn"
              type="button"
              onClick={() => setShowSampleMenu((prev) => !prev)}
              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-sm text-zinc-700 dark:text-zinc-300 bg-zinc-50 dark:bg-zinc-800/80 hover:bg-zinc-100 dark:hover:bg-zinc-750 border border-zinc-300 dark:border-zinc-700/80 transition-colors cursor-pointer"
              title="Load sample presets"
            >
              <BookOpen className="w-3.5 h-3.5 text-zinc-500 dark:text-zinc-400" />
              <span className="hidden sm:inline">Samples</span>
            </button>

            {showSampleMenu && (
              <div
                id="sample-menu-dropdown"
                className="absolute left-0 mt-1 w-72 bg-white dark:bg-zinc-900 rounded-md border border-zinc-300 dark:border-zinc-800 shadow-lg py-1 z-50 text-xs"
              >
                <div className="px-2.5 py-1 text-[10px] font-mono uppercase text-zinc-400 dark:text-zinc-500 tracking-wider border-b border-zinc-200 dark:border-zinc-800">
                  Preset Samples
                </div>
                <div className="py-1">
                  {SAMPLE_PRESETS.map((sample) => (
                    <button
                      key={sample.id}
                      id={`sample-item-${sample.id}`}
                      type="button"
                      onClick={() => {
                        onLoadSample(sample);
                        setShowSampleMenu(false);
                      }}
                      className="w-full text-left px-2.5 py-1.5 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors flex items-center justify-between cursor-pointer"
                    >
                      <div className="truncate pr-2">
                        <span className="font-medium text-zinc-900 dark:text-zinc-100 block truncate">
                          {sample.title}
                        </span>
                        <span className="text-[10px] text-zinc-500 dark:text-zinc-400 truncate block">
                          {sample.description}
                        </span>
                      </div>
                      <span className="text-[10px] font-mono px-1 py-0.5 rounded-sm bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 border border-zinc-200 dark:border-zinc-700/60 uppercase shrink-0">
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
            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-sm text-zinc-700 dark:text-zinc-300 bg-zinc-50 dark:bg-zinc-800/80 hover:bg-zinc-100 dark:hover:bg-zinc-750 border border-zinc-300 dark:border-zinc-700/80 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
            title="Swap Original and Modified"
          >
            <ArrowLeftRight className="w-3 h-3 text-zinc-500 dark:text-zinc-400" />
            <span className="hidden md:inline">Swap</span>
          </button>

          {/* Clear All button */}
          <button
            id="clear-all-btn"
            type="button"
            onClick={onClearAll}
            disabled={!hasInput}
            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-sm text-zinc-600 dark:text-zinc-400 hover:text-rose-600 dark:hover:text-rose-400 bg-zinc-50 dark:bg-zinc-800/80 hover:bg-zinc-100 dark:hover:bg-zinc-750 border border-zinc-300 dark:border-zinc-700/80 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
            title="Clear all inputs"
          >
            <Trash2 className="w-3 h-3" />
            <span className="hidden md:inline">Clear</span>
          </button>
        </div>

        {/* Right: Theme Toggle & Primary Action */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Dark Mode Toggle */}
          <button
            id="dark-mode-toggle-btn"
            type="button"
            onClick={onToggleDarkMode}
            className="p-1 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 rounded-sm border border-zinc-300 dark:border-zinc-700/80 bg-zinc-50 dark:bg-zinc-800/80 transition-colors cursor-pointer"
            title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            aria-label="Toggle dark mode"
          >
            {darkMode ? <Sun className="w-3.5 h-3.5 text-zinc-300" /> : <Moon className="w-3.5 h-3.5 text-zinc-600" />}
          </button>

          {/* Primary Neutral "Check Diff" Button */}
          <button
            id="check-diff-btn"
            type="button"
            onClick={onCheckDiff}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-sm text-white bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200 border border-zinc-700 dark:border-zinc-300 transition-colors cursor-pointer"
            title="Run diff comparison (Ctrl+Enter)"
          >
            <Play className="w-3 h-3 fill-current" />
            <span>Compare</span>
            <kbd className="hidden sm:inline-block px-1 text-[9px] font-mono rounded bg-zinc-800 text-zinc-300 dark:bg-zinc-200 dark:text-zinc-800">
              ⌘↵
            </kbd>
          </button>
        </div>
      </div>
    </header>
  );
};
