/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Header } from './components/Header';
import { Toolbar } from './components/Toolbar';
import { TextInputArea } from './components/TextInputArea';
import { SplitDiffView } from './components/SplitDiffView';
import { UnifiedDiffView } from './components/UnifiedDiffView';
import { StatusAlert } from './components/StatusAlert';
import {
  ViewMode,
  DiffOptions,
  SamplePreset,
  FileMeta,
} from './types';
import { SAMPLE_PRESETS } from './data/samples';
import {
  generateRawPatch,
} from './utils/diffEngine';
import { detectLanguage } from './utils/syntaxHighlight';
import { useDiffWorker } from './hooks/useDiffWorker';
import { Loader2 } from 'lucide-react';

export default function App() {
  // Theme state
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('theme');
      if (saved) return saved === 'dark';
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    return true;
  });

  // Apply dark class to <html> element
  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      root.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [darkMode]);

  // Input states initialized with the first sample preset
  const [originalText, setOriginalText] = useState<string>(SAMPLE_PRESETS[0].original);
  const [modifiedText, setModifiedText] = useState<string>(SAMPLE_PRESETS[0].modified);
  const [originalFile, setOriginalFile] = useState<FileMeta | null>({
    name: 'legacy-auth.ts',
    size: SAMPLE_PRESETS[0].original.length,
    formattedSize: `${SAMPLE_PRESETS[0].original.length} B`,
    isJson: false,
  });
  const [modifiedFile, setModifiedFile] = useState<FileMeta | null>({
    name: 'modern-auth.ts',
    size: SAMPLE_PRESETS[0].modified.length,
    formattedSize: `${SAMPLE_PRESETS[0].modified.length} B`,
    isJson: false,
  });

  // Configuration options
  const [viewMode, setViewMode] = useState<ViewMode>('split');
  const [options, setOptions] = useState<DiffOptions>({
    granularity: 'words',
    ignoreWhitespace: false,
    ignoreCase: false,
    sortJsonKeys: false,
    showWhitespace: false,
    language: 'auto',
  });
  const [wordWrap, setWordWrap] = useState<boolean>(true);

  // Detect language automatically based on file names or content
  const detectedLanguage = useMemo(() => {
    return detectLanguage(
      modifiedText || originalText,
      modifiedFile?.name || originalFile?.name
    );
  }, [originalText, modifiedText, originalFile, modifiedFile]);

  const activeLanguage = options.language === 'auto' ? detectedLanguage : options.language;

  // Status & Smart Accordion state: default to collapsed when diff results exist
  const [hasCompared, setHasCompared] = useState<boolean>(true);
  const [inputCollapsed, setInputCollapsed] = useState<boolean>(true);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  // Check if inputs are empty
  const hasInput = originalText.trim().length > 0 || modifiedText.trim().length > 0;
  const bothEmpty = originalText.length === 0 && modifiedText.length === 0;
  const isIdentical = hasInput && originalText === modifiedText;

  // Offload diff computation to background Web Worker
  const { diffData, isComputing, computeDuration } = useDiffWorker(
    originalText,
    modifiedText,
    viewMode,
    options,
    hasCompared
  );

  // Primary Check Diff handler
  const handleCheckDiff = useCallback(() => {
    setHasCompared(true);
    if (!bothEmpty) {
      setInputCollapsed(true);
    }
  }, [bothEmpty]);

  // Keyboard shortcut: Ctrl+Enter or Cmd+Enter to run diff, Esc to exit fullscreen
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        handleCheckDiff();
      } else if (e.key === 'Escape' && isFullscreen) {
        e.preventDefault();
        setIsFullscreen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleCheckDiff, isFullscreen]);

  // Clear All action (empties both boxes, expands accordion so user can type)
  const handleClearAll = () => {
    setOriginalText('');
    setModifiedText('');
    setOriginalFile(null);
    setModifiedFile(null);
    setHasCompared(false);
    setInputCollapsed(false);
  };

  // Swap texts action
  const handleSwapTexts = () => {
    const tempText = originalText;
    const tempFile = originalFile;
    setOriginalText(modifiedText);
    setModifiedText(tempText);
    setOriginalFile(modifiedFile);
    setModifiedFile(tempFile);
    setHasCompared(true);
  };

  // Load sample preset action
  const handleLoadSample = (sample: SamplePreset) => {
    setOriginalText(sample.original);
    setModifiedText(sample.modified);
    const isJsonSample = sample.category === 'JSON';
    setOriginalFile({
      name: `original-${sample.id}.${isJsonSample ? 'json' : 'ts'}`,
      size: sample.original.length,
      formattedSize: `${sample.original.length} B`,
      isJson: isJsonSample,
    });
    setModifiedFile({
      name: `modified-${sample.id}.${isJsonSample ? 'json' : 'ts'}`,
      size: sample.modified.length,
      formattedSize: `${sample.modified.length} B`,
      isJson: isJsonSample,
    });
    setHasCompared(true);
    setInputCollapsed(true);
  };

  // Copy raw unified patch text
  const handleCopyPatch = () => {
    const patch = generateRawPatch(originalText, modifiedText);
    navigator.clipboard.writeText(patch);
  };

  // Line counts for status bar
  const origLineCount = originalText.length === 0 ? 0 : originalText.split(/\r\n|\r|\n/).length;
  const modLineCount = modifiedText.length === 0 ? 0 : modifiedText.split(/\r\n|\r|\n/).length;

  return (
    <div
      id="diffchecker-app"
      className="h-screen w-screen flex flex-col bg-[#0d1117] text-zinc-200 overflow-hidden font-sans select-text"
    >
      {/* 1. Layout & Header Consolidation:
          Top App Header (h-11, bg-[#0d1117], border-b border-[#30363d]) */}
      {!isFullscreen && (
        <Header
          darkMode={darkMode}
          onToggleDarkMode={() => setDarkMode((prev) => !prev)}
          onClearAll={handleClearAll}
          onCheckDiff={handleCheckDiff}
          onLoadSample={handleLoadSample}
          onSwapTexts={handleSwapTexts}
          hasInput={hasInput}
        />
      )}

      {/* Diff Action Bar (h-10, bg-[#161b22], border-b border-[#30363d], px-4) */}
      <Toolbar
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        options={options}
        onOptionsChange={setOptions}
        wordWrap={wordWrap}
        onToggleWordWrap={() => setWordWrap((prev) => !prev)}
        stats={diffData ? diffData.stats : null}
        onCopyPatch={handleCopyPatch}
        hasDiff={Boolean(diffData && diffData.stats.totalChanges > 0)}
        isFullscreen={isFullscreen}
        onToggleFullscreen={() => setIsFullscreen((prev) => !prev)}
        detectedLanguage={detectedLanguage}
        isComputing={isComputing}
        computeDuration={computeDuration}
      />

      {/* Main Content Area */}
      {isFullscreen ? (
        /* Fullscreen View: Diff occupies all remaining viewport space */
        <div className="flex-1 min-h-0 flex flex-col overflow-hidden bg-[#0d1117]">
          {bothEmpty && (
            <StatusAlert
              type="empty"
              onLoadSample={handleLoadSample}
              samplePreset={SAMPLE_PRESETS[0]}
            />
          )}

          {!bothEmpty && isIdentical && (
            <StatusAlert type="identical" />
          )}

          {isComputing && !diffData && (
            <div className="flex-1 flex flex-col items-center justify-center gap-3 text-zinc-400 font-mono text-xs">
              <Loader2 className="w-5 h-5 text-blue-400 animate-spin" />
              <span>Calculating Myers/LCS diff in background Web Worker...</span>
            </div>
          )}

          {!bothEmpty && diffData && (
            <>
              {viewMode === 'split' && diffData.rows && (
                <SplitDiffView
                  rows={diffData.rows}
                  wordWrap={wordWrap}
                  isFullscreen={true}
                  language={activeLanguage}
                  showWhitespace={options.showWhitespace}
                />
              )}

              {viewMode === 'unified' && diffData.lines && (
                <UnifiedDiffView
                  lines={diffData.lines}
                  wordWrap={wordWrap}
                  isFullscreen={true}
                  language={activeLanguage}
                  showWhitespace={options.showWhitespace}
                />
              )}
            </>
          )}
        </div>
      ) : (
        /* Standard View: Smart Collapsible Source Input Accordion + Diff Viewer */
        <div className="flex-1 min-h-0 flex flex-col overflow-hidden bg-[#0d1117]">
          {/* 2. Source Input Section (Smart Accordion) */}
          <TextInputArea
            originalText={originalText}
            modifiedText={modifiedText}
            onOriginalChange={setOriginalText}
            onModifiedChange={setModifiedText}
            onClearOriginal={() => {
              setOriginalText('');
              setOriginalFile(null);
            }}
            onClearModified={() => {
              setModifiedText('');
              setModifiedFile(null);
            }}
            originalFile={originalFile}
            modifiedFile={modifiedFile}
            onOriginalFileChange={setOriginalFile}
            onModifiedFileChange={setModifiedFile}
            isCollapsed={inputCollapsed && !bothEmpty}
            onToggleCollapse={() => setInputCollapsed((prev) => !prev)}
          />

          {/* 3. Diff Viewer & Gutter Polish */}
          <div className="flex-1 min-h-0 flex flex-col overflow-hidden bg-[#0d1117]">
            {bothEmpty && (
              <StatusAlert
                type="empty"
                onLoadSample={handleLoadSample}
                samplePreset={SAMPLE_PRESETS[0]}
              />
            )}

            {!bothEmpty && isIdentical && (
              <StatusAlert type="identical" />
            )}

            {isComputing && !diffData && (
              <div className="flex-1 flex flex-col items-center justify-center gap-3 text-zinc-400 font-mono text-xs">
                <Loader2 className="w-5 h-5 text-blue-400 animate-spin" />
                <span>Calculating Myers/LCS diff in background Web Worker...</span>
              </div>
            )}

            {!bothEmpty && diffData && (
              <>
                {viewMode === 'split' && diffData.rows && (
                  <SplitDiffView
                    rows={diffData.rows}
                    wordWrap={wordWrap}
                    isFullscreen={false}
                    language={activeLanguage}
                    showWhitespace={options.showWhitespace}
                  />
                )}

                {viewMode === 'unified' && diffData.lines && (
                  <UnifiedDiffView
                    lines={diffData.lines}
                    wordWrap={wordWrap}
                    isFullscreen={false}
                    language={activeLanguage}
                    showWhitespace={options.showWhitespace}
                  />
                )}
              </>
            )}
          </div>
        </div>
      )}

      {/* 24px Developer Status Bar */}
      <footer
        id="app-statusbar"
        className="h-6 bg-[#161b22] border-t border-[#30363d] text-[11px] font-mono text-zinc-400 px-3 flex items-center justify-between select-none shrink-0 z-20"
      >
        <div className="flex items-center gap-2 sm:gap-4 overflow-hidden">
          <span>
            Orig: {origLineCount}L, {originalText.length}C
          </span>
          <span className="text-[#30363d]">|</span>
          <span>
            Mod: {modLineCount}L, {modifiedText.length}C
          </span>
          {diffData && (
            <>
              <span className="text-[#30363d]">|</span>
              <span className="flex items-center gap-1.5">
                <span className="text-emerald-400 font-medium">
                  +{diffData.stats.additions}
                </span>
                <span className="text-rose-400 font-medium">
                  -{diffData.stats.deletions}
                </span>
                <span className="text-zinc-500 hidden md:inline">
                  ({diffData.stats.totalChanges} {diffData.stats.totalChanges === 1 ? 'change' : 'changes'})
                </span>
              </span>
            </>
          )}
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {isComputing ? (
            <span className="text-blue-400 flex items-center gap-1">
              <Loader2 className="w-3 h-3 animate-spin" /> Worker computing...
            </span>
          ) : computeDuration !== null ? (
            <span className="text-zinc-400" title="Myers/LCS Diff computed via background Web Worker">
              Worker: {computeDuration}ms
            </span>
          ) : (
            <span className="text-zinc-500">Worker: Standby</span>
          )}
          <span className="text-[#30363d]">|</span>
          <span className="text-emerald-400/90 font-medium hidden sm:inline" title="TanStack Virtual 60 FPS Windowing Active">
            Virtualized 60fps
          </span>
          <span className="text-[#30363d] hidden sm:inline">|</span>
          <span className="capitalize">{options.language === 'auto' ? `${activeLanguage} (auto)` : activeLanguage}</span>
          <span className="text-[#30363d]">|</span>
          <span className="capitalize">{viewMode} Mode</span>
          <span className="text-[#30363d]">|</span>
          <span>UTF-8</span>
        </div>
      </footer>
    </div>
  );
}
