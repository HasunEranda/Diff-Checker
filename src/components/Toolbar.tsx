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
import { ViewMode, DiffGranularity, DiffStats, DiffOptions } from '../types';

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
      className="bg-white dark:bg-neutral-900 border-b border-neutral-200 dark:border-neutral-800 px-4 sm:px-6 lg:px-8 py-3 transition-colors"
    >
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-3">
        {/* Left Side: View Mode Toggle & Granularity */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          {/* View Mode Segmented Control */}
          <div
            id="view-mode-toggle-group"
            className="inline-flex p-1 bg-neutral-100 dark:bg-neutral-800 rounded-lg border border-neutral-200 dark:border-neutral-700/60"
            role="group"
            aria-label="Diff view format"
          >
            <button
              id="split-view-tab"
              type="button"
              onClick={() => onViewModeChange('split')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition cursor-pointer ${
                viewMode === 'split'
                  ? 'bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 shadow-xs'
                  : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
              }`}
            >
              <Columns2 className="w-3.5 h-3.5" />
              <span>Side-by-Side (Split)</span>
            </button>
            <button
              id="unified-view-tab"
              type="button"
              onClick={() => onViewModeChange('unified')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition cursor-pointer ${
                viewMode === 'unified'
                  ? 'bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 shadow-xs'
                  : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Unified</span>
            </button>
          </div>

          <div className="h-5 w-px bg-neutral-200 dark:bg-neutral-800 hidden sm:block" />

          {/* Granularity Mode */}
          <div className="inline-flex p-1 bg-neutral-100 dark:bg-neutral-800 rounded-lg border border-neutral-200 dark:border-neutral-700/60 text-xs">
            <button
              id="granularity-lines-btn"
              type="button"
              onClick={() => onOptionsChange({ ...options, granularity: 'lines' })}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md font-medium transition cursor-pointer ${
                options.granularity === 'lines'
                  ? 'bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 shadow-xs font-semibold'
                  : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900'
              }`}
              title="Diff line-by-line"
            >
              <AlignLeft className="w-3.5 h-3.5" />
              <span>Lines</span>
            </button>
            <button
              id="granularity-words-btn"
              type="button"
              onClick={() => onOptionsChange({ ...options, granularity: 'words' })}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md font-medium transition cursor-pointer ${
                options.granularity === 'words'
                  ? 'bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 shadow-xs font-semibold'
                  : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900'
              }`}
              title="Highlight changed words inside lines"
            >
              <Type className="w-3.5 h-3.5" />
              <span>Words</span>
            </button>
          </div>

          {/* Options Toggles */}
          <label
            htmlFor="ignore-whitespace-checkbox"
            className="inline-flex items-center gap-1.5 text-xs text-neutral-600 dark:text-neutral-400 cursor-pointer select-none hover:text-neutral-900 dark:hover:text-neutral-200"
          >
            <input
              id="ignore-whitespace-checkbox"
              type="checkbox"
              checked={options.ignoreWhitespace}
              onChange={(e) => onOptionsChange({ ...options, ignoreWhitespace: e.target.checked })}
              className="w-3.5 h-3.5 text-emerald-600 rounded border-neutral-300 dark:border-neutral-700 focus:ring-emerald-500 cursor-pointer"
            />
            <span>Ignore Whitespace</span>
          </label>

          <label
            htmlFor="ignore-case-checkbox"
            className="inline-flex items-center gap-1.5 text-xs text-neutral-600 dark:text-neutral-400 cursor-pointer select-none hover:text-neutral-900 dark:hover:text-neutral-200"
          >
            <input
              id="ignore-case-checkbox"
              type="checkbox"
              checked={options.ignoreCase}
              onChange={(e) => onOptionsChange({ ...options, ignoreCase: e.target.checked })}
              className="w-3.5 h-3.5 text-emerald-600 rounded border-neutral-300 dark:border-neutral-700 focus:ring-emerald-500 cursor-pointer"
            />
            <span>Ignore Case</span>
          </label>
        </div>

        {/* Right Side: Summary Pill and Output Utilities */}
        <div className="flex items-center gap-2 sm:gap-3 justify-between md:justify-end">
          {/* Summary Pill */}
          {stats && (
            <div
              id="diff-summary-pill"
              className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium bg-neutral-100 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700"
            >
              <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-semibold">
                <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                +{stats.additions} additions
              </span>
              <span className="text-neutral-300 dark:text-neutral-700">•</span>
              <span className="inline-flex items-center gap-1 text-rose-700 dark:text-rose-400 font-semibold">
                <span className="w-2 h-2 rounded-full bg-rose-500"></span>
                -{stats.deletions} deletions
              </span>
              {stats.charDifference !== 0 && (
                <>
                  <span className="text-neutral-300 dark:text-neutral-700">•</span>
                  <span className="text-neutral-500 dark:text-neutral-400">
                    {stats.charDifference > 0 ? `+${stats.charDifference}` : stats.charDifference} chars
                  </span>
                </>
              )}
            </div>
          )}

          {/* Word Wrap Toggle */}
          <button
            id="toggle-word-wrap-btn"
            type="button"
            onClick={onToggleWordWrap}
            className={`p-1.5 rounded-lg border text-xs font-medium inline-flex items-center gap-1 transition cursor-pointer ${
              wordWrap
                ? 'bg-neutral-200 dark:bg-neutral-700 text-neutral-900 dark:text-white border-neutral-300 dark:border-neutral-600'
                : 'bg-neutral-50 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400 border-neutral-200 dark:border-neutral-700 hover:bg-neutral-100'
            }`}
            title="Toggle word wrapping"
          >
            <WrapText className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Wrap</span>
          </button>

          {/* Fullscreen Toggle */}
          {onToggleFullscreen && (
            <button
              id="toggle-fullscreen-btn"
              type="button"
              onClick={onToggleFullscreen}
              className={`p-1.5 sm:px-2.5 sm:py-1.5 rounded-lg border text-xs font-medium inline-flex items-center gap-1.5 transition cursor-pointer ${
                isFullscreen
                  ? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-900 border-transparent shadow-xs'
                  : 'bg-neutral-50 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 border-neutral-200 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-700'
              }`}
              title={isFullscreen ? 'Exit Fullscreen (Esc)' : 'Expand to Fullscreen'}
            >
              {isFullscreen ? (
                <>
                  <Minimize2 className="w-3.5 h-3.5 text-amber-400 dark:text-amber-600" />
                  <span className="font-semibold">Exit Fullscreen</span>
                  <kbd className="hidden md:inline-block px-1 text-[10px] font-mono bg-neutral-800 dark:bg-neutral-200 rounded text-neutral-300 dark:text-neutral-700">
                    Esc
                  </kbd>
                </>
              ) : (
                <>
                  <Maximize2 className="w-3.5 h-3.5" />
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
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg text-neutral-700 dark:text-neutral-300 bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-800 dark:hover:bg-neutral-700 border border-neutral-200 dark:border-neutral-700 transition cursor-pointer"
              title="Copy standard unified diff patch"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span className="text-emerald-600 font-semibold">Copied Patch</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Export Patch</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
