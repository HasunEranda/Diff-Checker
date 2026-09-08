import React from 'react';
import {
  Columns2,
  FileText,
  AlignLeft,
  Type,
  Copy,
  Check,
  WrapText,
  Maximize2,
  Minimize2,
} from 'lucide-react';
import { ViewMode, DiffStats, DiffOptions } from '../types';

interface ToolbarProps {
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
  options: DiffOptions;
  onOptionsChange: (newOptions: DiffOptions) => void;
  wordWrap: boolean;
  onToggleWordWrap: () => void;
  stats: DiffStats | null;
  onCopyPatch: () => void;
  hasDiff: boolean;
  isFullscreen?: boolean;
  onToggleFullscreen?: () => void;
}

export const Toolbar: React.FC<ToolbarProps> = ({
  viewMode,
  onViewModeChange,
  options,
  onOptionsChange,
  wordWrap,
  onToggleWordWrap,
  stats,
  onCopyPatch,
  hasDiff,
  isFullscreen = false,
  onToggleFullscreen,
}) => {
  const [copied, setCopied] = React.useState(false);

  const handleCopy = () => {
    onCopyPatch();
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      id="diff-toolbar"
      className="bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-800 px-2.5 py-1.5 rounded-sm transition-colors text-xs"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        {/* Left Side: View Mode & Differential Options */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
          {/* View Mode Segmented Control */}
          <div
            id="view-mode-toggle-group"
            className="inline-flex p-0.5 bg-zinc-100 dark:bg-zinc-800 rounded-sm border border-zinc-200 dark:border-zinc-700/80"
            role="group"
            aria-label="Diff view format"
          >
            <button
              id="split-view-tab"
              type="button"
              onClick={() => onViewModeChange('split')}
              className={`inline-flex items-center gap-1.5 px-2 py-0.5 text-xs font-medium rounded-xs transition-colors cursor-pointer ${
                viewMode === 'split'
                  ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 shadow-2xs font-semibold'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
              }`}
            >
              <Columns2 className="w-3.5 h-3.5" />
              <span>Split</span>
            </button>
            <button
              id="unified-view-tab"
              type="button"
              onClick={() => onViewModeChange('unified')}
              className={`inline-flex items-center gap-1.5 px-2 py-0.5 text-xs font-medium rounded-xs transition-colors cursor-pointer ${
                viewMode === 'unified'
                  ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 shadow-2xs font-semibold'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Unified</span>
            </button>
          </div>

          <div className="h-3.5 w-px bg-zinc-300 dark:bg-zinc-800 hidden sm:block" />

          {/* Granularity Mode */}
          <div className="inline-flex p-0.5 bg-zinc-100 dark:bg-zinc-800 rounded-sm border border-zinc-200 dark:border-zinc-700/80">
            <button
              id="granularity-lines-btn"
              type="button"
              onClick={() => onOptionsChange({ ...options, granularity: 'lines' })}
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-xs font-medium transition-colors cursor-pointer ${
                options.granularity === 'lines'
                  ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 shadow-2xs font-semibold'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
              }`}
              title="Compare lines only"
            >
              <AlignLeft className="w-3 h-3" />
              <span>Lines</span>
            </button>
            <button
              id="granularity-words-btn"
              type="button"
              onClick={() => onOptionsChange({ ...options, granularity: 'words' })}
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-xs font-medium transition-colors cursor-pointer ${
                options.granularity === 'words'
                  ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 shadow-2xs font-semibold'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
              }`}
              title="Compare with word-level differences"
            >
              <Type className="w-3 h-3" />
              <span>Words</span>
            </button>
          </div>

          {/* Diff Filters */}
          <div className="flex items-center gap-2 text-xs">
            <label
              htmlFor="ignore-whitespace-checkbox"
              className="inline-flex items-center gap-1 text-zinc-600 dark:text-zinc-400 cursor-pointer select-none hover:text-zinc-900 dark:hover:text-zinc-200"
            >
              <input
                id="ignore-whitespace-checkbox"
                type="checkbox"
                checked={options.ignoreWhitespace}
                onChange={(e) => onOptionsChange({ ...options, ignoreWhitespace: e.target.checked })}
                className="w-3 h-3 text-zinc-900 dark:text-zinc-100 rounded-xs border-zinc-300 dark:border-zinc-700 cursor-pointer"
              />
              <span>Ignore WS</span>
            </label>

            <label
              htmlFor="ignore-case-checkbox"
              className="inline-flex items-center gap-1 text-zinc-600 dark:text-zinc-400 cursor-pointer select-none hover:text-zinc-900 dark:hover:text-zinc-200"
            >
              <input
                id="ignore-case-checkbox"
                type="checkbox"
                checked={options.ignoreCase}
                onChange={(e) => onOptionsChange({ ...options, ignoreCase: e.target.checked })}
                className="w-3 h-3 text-zinc-900 dark:text-zinc-100 rounded-xs border-zinc-300 dark:border-zinc-700 cursor-pointer"
              />
              <span>Ignore Case</span>
            </label>
          </div>
        </div>

        {/* Right Side: Diff summary & Layout utilities */}
        <div className="flex items-center gap-2 ml-auto">
          {/* Git-style diff stats (+X, -Y) */}
          {stats && (
            <div
              id="diff-summary-pill"
              className="inline-flex items-center gap-2 px-2 py-0.5 rounded-sm text-xs font-mono bg-zinc-50 dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700"
            >
              <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                +{stats.additions}
              </span>
              <span className="text-zinc-300 dark:text-zinc-600">/</span>
              <span className="text-rose-600 dark:text-rose-400 font-semibold">
                -{stats.deletions}
              </span>
            </div>
          )}

          {/* Word Wrap Toggle */}
          <button
            id="toggle-word-wrap-btn"
            type="button"
            onClick={onToggleWordWrap}
            className={`px-2 py-1 rounded-sm border text-xs font-medium inline-flex items-center gap-1 transition-colors cursor-pointer ${
              wordWrap
                ? 'bg-zinc-200 dark:bg-zinc-800 text-zinc-900 dark:text-white border-zinc-400 dark:border-zinc-600'
                : 'bg-zinc-50 dark:bg-zinc-850 text-zinc-600 dark:text-zinc-400 border-zinc-300 dark:border-zinc-700/80 hover:bg-zinc-100 dark:hover:bg-zinc-800'
            }`}
            title="Toggle word wrapping"
          >
            <WrapText className="w-3 h-3" />
            <span className="hidden md:inline">Wrap</span>
          </button>

          {/* Fullscreen Toggle */}
          {onToggleFullscreen && (
            <button
              id="toggle-fullscreen-btn"
              type="button"
              onClick={onToggleFullscreen}
              className={`px-2.5 py-1 rounded-sm border text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                isFullscreen
                  ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 border-transparent'
                  : 'bg-zinc-50 dark:bg-zinc-850 text-zinc-700 dark:text-zinc-300 border-zinc-300 dark:border-zinc-700/80 hover:bg-zinc-100 dark:hover:bg-zinc-800'
              }`}
              title={isFullscreen ? 'Exit Fullscreen (Esc)' : 'Expand Fullscreen'}
            >
              {isFullscreen ? (
                <>
                  <Minimize2 className="w-3 h-3" />
                  <span>Exit Fullscreen</span>
                  <kbd className="hidden lg:inline-block px-1 text-[9px] font-mono bg-zinc-800 dark:bg-zinc-200 rounded-xs text-zinc-300 dark:text-zinc-800">
                    Esc
                  </kbd>
                </>
              ) : (
                <>
                  <Maximize2 className="w-3 h-3" />
                  <span className="hidden sm:inline">Fullscreen</span>
                </>
              )}
            </button>
          )}

          {/* Copy Patch/Diff */}
          {hasDiff && (
            <button
              id="copy-patch-btn"
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-sm text-zinc-700 dark:text-zinc-300 bg-zinc-50 dark:bg-zinc-850 hover:bg-zinc-100 dark:hover:bg-zinc-800 border border-zinc-300 dark:border-zinc-700/80 transition-colors cursor-pointer"
              title="Copy unified diff patch"
            >
              {copied ? (
                <>
                  <Check className="w-3 h-3 text-emerald-600" />
                  <span className="text-emerald-600 font-medium">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3 h-3" />
                  <span className="hidden sm:inline">Copy Patch</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
