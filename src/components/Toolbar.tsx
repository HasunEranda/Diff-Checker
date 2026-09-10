import React, { useState } from 'react';
import {
  Columns2,
  FileText,
  Copy,
  Check,
  WrapText,
  Maximize2,
  Minimize2,
  Code2,
  Braces,
  Loader2,
} from 'lucide-react';
import { ViewMode, DiffStats, DiffOptions } from '../types';
import { SUPPORTED_LANGUAGES } from '../utils/syntaxHighlight';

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
  detectedLanguage?: string;
  isComputing?: boolean;
  computeDuration?: number | null;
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
  detectedLanguage,
  isComputing = false,
  computeDuration = null,
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    onCopyPatch();
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      id="diff-action-bar"
      className="h-10 bg-[#161b22] border-b border-[#30363d] flex items-center justify-between px-3 sm:px-4 select-none shrink-0 z-20 gap-2 overflow-x-auto"
    >
      {/* Left: Segmented toggle for [Split | Unified] + Language selector */}
      <div className="flex items-center gap-2 shrink-0">
        <div
          id="view-mode-toggle-group"
          className="inline-flex p-0.5 bg-[#0d1117] rounded-md border border-[#30363d]"
          role="group"
          aria-label="Diff view mode"
        >
          <button
            id="split-view-tab"
            type="button"
            onClick={() => onViewModeChange('split')}
            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 text-xs font-medium rounded transition-colors cursor-pointer ${
              viewMode === 'split'
                ? 'bg-[#21262d] text-zinc-100 shadow-xs'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <Columns2 className="w-3.5 h-3.5" />
            <span className="hidden xs:inline">Split</span>
          </button>
          <button
            id="unified-view-tab"
            type="button"
            onClick={() => onViewModeChange('unified')}
            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 text-xs font-medium rounded transition-colors cursor-pointer ${
              viewMode === 'unified'
                ? 'bg-[#21262d] text-zinc-100 shadow-xs'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span className="hidden xs:inline">Unified</span>
          </button>
        </div>

        {/* Language selector dropdown */}
        <div
          id="language-selector-container"
          className="inline-flex items-center gap-1.5 bg-[#0d1117] px-2 py-0.5 rounded-md border border-[#30363d] text-xs"
        >
          <Code2 className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
          <select
            id="language-select-dropdown"
            value={options.language}
            onChange={(e) => onOptionsChange({ ...options, language: e.target.value })}
            className="bg-transparent text-zinc-200 text-xs focus:outline-none cursor-pointer pr-1 appearance-none"
            title="Syntax Highlighting Language"
          >
            {SUPPORTED_LANGUAGES.map((lang) => (
              <option key={lang.id} value={lang.id} className="bg-[#161b22] text-zinc-200">
                {lang.id === 'auto'
                  ? `Auto (${detectedLanguage || 'detect'})`
                  : lang.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Middle: Diff controls ("Words / Lines", "Ignore WS", "Ignore Case", "Sort JSON") */}
      <div className="flex items-center gap-2 sm:gap-3 text-xs shrink-0">
        {/* Words / Lines mini-pills */}
        <div className="inline-flex p-0.5 bg-[#0d1117] rounded-md border border-[#30363d]">
          <button
            id="granularity-words-btn"
            type="button"
            onClick={() => onOptionsChange({ ...options, granularity: 'words' })}
            className={`px-2 py-0.5 text-xs font-medium rounded transition-colors cursor-pointer ${
              options.granularity === 'words'
                ? 'bg-[#21262d] text-zinc-100 shadow-xs'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
            title="Word-level difference highlighting"
          >
            Words
          </button>
          <button
            id="granularity-lines-btn"
            type="button"
            onClick={() => onOptionsChange({ ...options, granularity: 'lines' })}
            className={`px-2 py-0.5 text-xs font-medium rounded transition-colors cursor-pointer ${
              options.granularity === 'lines'
                ? 'bg-[#21262d] text-zinc-100 shadow-xs'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
            title="Line-level differences only"
          >
            Lines
          </button>
        </div>

        {/* Checkbox: Ignore WS */}
        <label
          htmlFor="ignore-whitespace-checkbox"
          className="inline-flex items-center gap-1 text-zinc-400 hover:text-zinc-200 cursor-pointer select-none"
          title="Ignore leading and trailing whitespace"
        >
          <input
            id="ignore-whitespace-checkbox"
            type="checkbox"
            checked={options.ignoreWhitespace}
            onChange={(e) => onOptionsChange({ ...options, ignoreWhitespace: e.target.checked })}
            className="w-3.5 h-3.5 rounded bg-[#0d1117] border-[#30363d] text-zinc-100 focus:ring-0 focus:ring-offset-0 cursor-pointer accent-[#238636]"
          />
          <span className="hidden sm:inline">Ignore WS</span>
          <span className="sm:hidden">WS</span>
        </label>

        {/* Checkbox: Ignore Case */}
        <label
          htmlFor="ignore-case-checkbox"
          className="inline-flex items-center gap-1 text-zinc-400 hover:text-zinc-200 cursor-pointer select-none"
          title="Ignore letter case differences"
        >
          <input
            id="ignore-case-checkbox"
            type="checkbox"
            checked={options.ignoreCase}
            onChange={(e) => onOptionsChange({ ...options, ignoreCase: e.target.checked })}
            className="w-3.5 h-3.5 rounded bg-[#0d1117] border-[#30363d] text-zinc-100 focus:ring-0 focus:ring-offset-0 cursor-pointer accent-[#238636]"
          />
          <span className="hidden sm:inline">Ignore Case</span>
          <span className="sm:hidden">Case</span>
        </label>

        {/* Button: Sort JSON Keys */}
        <button
          id="sort-json-keys-btn"
          type="button"
          onClick={() => onOptionsChange({ ...options, sortJsonKeys: !options.sortJsonKeys })}
          className={`px-2 py-0.5 text-xs font-medium rounded transition-colors cursor-pointer inline-flex items-center gap-1 ${
            options.sortJsonKeys
              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
              : 'text-zinc-400 hover:text-zinc-200 border border-transparent hover:border-[#30363d]'
          }`}
          title="Sort JSON object keys recursively to ignore key ordering differences"
        >
          <Braces className="w-3 h-3" />
          <span className="hidden md:inline">Sort JSON</span>
          <span className="md:hidden">JSON</span>
        </button>
      </div>

      {/* Right: Diff summary badges (+X, -Y), Whitespace toggle, Wrap, Copy Patch, Fullscreen */}
      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
        {/* Web Worker Calculating Indicator */}
        {isComputing && (
          <div
            id="worker-computing-badge"
            className="flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-mono animate-pulse"
            title="Computing Myers/LCS diff in Web Worker"
          >
            <Loader2 className="w-3 h-3 animate-spin text-blue-400" />
            <span className="hidden sm:inline">Computing...</span>
          </div>
        )}

        {/* Diff summary badges */}
        {stats && !isComputing && (
          <div className="flex items-center gap-1 text-xs font-mono">
            <span
              id="diff-additions-badge"
              className="px-2 py-0.5 rounded-md bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-medium"
              title="Additions"
            >
              +{stats.additions}
            </span>
            <span
              id="diff-deletions-badge"
              className="px-2 py-0.5 rounded-md bg-rose-500/10 border border-rose-500/20 text-rose-400 font-medium"
              title="Deletions"
            >
              -{stats.deletions}
            </span>
            {computeDuration !== null && (
              <span
                id="diff-duration-badge"
                className="text-[10px] text-zinc-500 hidden xl:inline px-1"
                title={`Diff computed in ${computeDuration}ms via Web Worker`}
              >
                {computeDuration}ms
              </span>
            )}
          </div>
        )}

        {/* Whitespace Visualization Toggle */}
        <button
          id="toggle-whitespace-btn"
          type="button"
          onClick={() => onOptionsChange({ ...options, showWhitespace: !options.showWhitespace })}
          className={`px-2 py-1 rounded-md text-xs transition-colors cursor-pointer font-mono font-medium ${
            options.showWhitespace
              ? 'bg-[#21262d] text-zinc-100 border border-[#30363d]'
              : 'text-zinc-400 hover:text-zinc-200 hover:bg-[#21262d]'
          }`}
          title={options.showWhitespace ? 'Hide Whitespace Glyphs' : 'Show Whitespace Glyphs (· spaces, → tabs)'}
          aria-label="Toggle whitespace rendering"
        >
          ·␣
        </button>

        {/* Wrap Button */}
        <button
          id="toggle-word-wrap-btn"
          type="button"
          onClick={onToggleWordWrap}
          className={`p-1.5 rounded-md text-xs transition-colors cursor-pointer ${
            wordWrap
              ? 'bg-[#21262d] text-zinc-100 border border-[#30363d]'
              : 'text-zinc-400 hover:text-zinc-200 hover:bg-[#21262d]'
          }`}
          title={wordWrap ? 'Disable Word Wrap' : 'Enable Word Wrap'}
          aria-label="Toggle word wrap"
        >
          <WrapText className="w-3.5 h-3.5" />
        </button>

        {/* Copy Patch */}
        {hasDiff && (
          <button
            id="copy-patch-btn"
            type="button"
            onClick={handleCopy}
            className="p-1.5 rounded-md text-zinc-400 hover:text-zinc-200 hover:bg-[#21262d] text-xs transition-colors cursor-pointer"
            title="Copy patch to clipboard"
            aria-label="Copy patch"
          >
            {copied ? (
              <Check className="w-3.5 h-3.5 text-emerald-400" />
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
          </button>
        )}

        {/* Fullscreen */}
        {onToggleFullscreen && (
          <button
            id="toggle-fullscreen-btn"
            type="button"
            onClick={onToggleFullscreen}
            className={`p-1.5 rounded-md text-xs transition-colors cursor-pointer ${
              isFullscreen
                ? 'bg-[#21262d] text-zinc-100 border border-[#30363d]'
                : 'text-zinc-400 hover:text-zinc-200 hover:bg-[#21262d]'
            }`}
            title={isFullscreen ? 'Exit Fullscreen (Esc)' : 'Enter Fullscreen'}
            aria-label="Toggle fullscreen"
          >
            {isFullscreen ? (
              <Minimize2 className="w-3.5 h-3.5" />
            ) : (
              <Maximize2 className="w-3.5 h-3.5" />
            )}
          </button>
        )}
      </div>
    </div>
  );
};
