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
  DiffStats,
  FileMeta,
} from './types';
import { SAMPLE_PRESETS } from './data/samples';
import {
  computeSplitDiff,
  computeUnifiedDiff,
  generateRawPatch,
} from './utils/diffEngine';

export default function App() {
  // Theme state
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('theme');
      if (saved) return saved === 'dark';
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    return false;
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

  // Input states initialized with the first sample preset so users see immediate value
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
  });
  const [wordWrap, setWordWrap] = useState<boolean>(true);

  // Status/Trigger states
  const [hasCompared, setHasCompared] = useState<boolean>(true);
  const [inputCollapsed, setInputCollapsed] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  // Check if inputs are empty
  const hasInput = originalText.trim().length > 0 || modifiedText.trim().length > 0;
  const bothEmpty = originalText.length === 0 && modifiedText.length === 0;
  const isIdentical = hasInput && originalText === modifiedText;

  // Compute diffs efficiently with useMemo
  const diffData = useMemo(() => {
    if (!hasCompared || bothEmpty) {
      return null;
    }

    if (viewMode === 'split') {
      const { rows, stats } = computeSplitDiff(originalText, modifiedText, options);
      return { rows, stats };
    } else {
      const { lines, stats } = computeUnifiedDiff(originalText, modifiedText, options);
      return { lines, stats };
    }
  }, [originalText, modifiedText, viewMode, options, hasCompared, bothEmpty]);

  // Primary Check Diff handler
  const handleCheckDiff = useCallback(() => {
    setHasCompared(true);
  }, []);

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

  // Clear All action (empties both boxes and resets comparison)
  const handleClearAll = () => {
    setOriginalText('');
    setModifiedText('');
    setOriginalFile(null);
    setModifiedFile(null);
    setHasCompared(false);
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
      name: `original-${sample.id}.${isJsonSample ? 'json' : 'txt'}`,
      size: sample.original.length,
      formattedSize: `${sample.original.length} B`,
      isJson: isJsonSample,
    });
    setModifiedFile({
      name: `modified-${sample.id}.${isJsonSample ? 'json' : 'txt'}`,
      size: sample.modified.length,
      formattedSize: `${sample.modified.length} B`,
      isJson: isJsonSample,
    });
    setHasCompared(true);
  };

  // Copy raw unified patch text
  const handleCopyPatch = () => {
    const patch = generateRawPatch(originalText, modifiedText);
    navigator.clipboard.writeText(patch);
  };

  return (
    <div id="diffchecker-app" className="min-h-screen flex flex-col bg-neutral-100/60 dark:bg-neutral-950 font-sans text-neutral-900 dark:text-neutral-100 transition-colors">
      {/* Top Header - Hidden in Fullscreen */}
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

      {/* Fullscreen View Mode */}
      {isFullscreen ? (
        <div
          id="fullscreen-diff-view"
          className="fixed inset-0 z-50 bg-neutral-100 dark:bg-neutral-950 p-2 sm:p-4 flex flex-col gap-3 overflow-hidden animate-in fade-in duration-200"
        >
          {/* Top Toolbar in Fullscreen with all controls and Exit button */}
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
            isFullscreen={true}
            onToggleFullscreen={() => setIsFullscreen(false)}
          />

          {/* Fullscreen Results Area expanding to fill remaining viewport */}
          <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
            {/* Case 1: Empty inputs */}
            {bothEmpty && (
              <StatusAlert
                type="empty"
                onLoadSample={handleLoadSample}
                samplePreset={SAMPLE_PRESETS[0]}
              />
            )}

            {/* Case 2: Identical inputs */}
            {!bothEmpty && isIdentical && (
              <StatusAlert type="identical" />
            )}

            {/* Case 3: Display Diff Results */}
            {!bothEmpty && diffData && (
              <>
                {viewMode === 'split' && 'rows' in diffData && (
                  <SplitDiffView
                    rows={diffData.rows}
                    wordWrap={wordWrap}
                    isFullscreen={true}
                  />
                )}

                {viewMode === 'unified' && 'lines' in diffData && (
                  <UnifiedDiffView
                    lines={diffData.lines}
                    wordWrap={wordWrap}
                    isFullscreen={true}
                  />
                )}
              </>
            )}
          </div>
        </div>
      ) : (
        /* Standard View Mode */
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
          {/* Input Text Section */}
          <TextInputArea
            originalText={originalText}
            modifiedText={modifiedText}
            onOriginalChange={(val) => {
              setOriginalText(val);
            }}
            onModifiedChange={(val) => {
              setModifiedText(val);
            }}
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
            isCollapsed={inputCollapsed}
            onToggleCollapse={() => setInputCollapsed((prev) => !prev)}
          />

          {/* Diff Results Toolbar */}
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
            isFullscreen={false}
            onToggleFullscreen={() => setIsFullscreen(true)}
          />

          {/* Results / Status Display */}
          <section id="diff-results-section" className="space-y-4">
            {/* Case 1: Empty inputs */}
            {bothEmpty && (
              <StatusAlert
                type="empty"
                onLoadSample={handleLoadSample}
                samplePreset={SAMPLE_PRESETS[0]}
              />
            )}

            {/* Case 2: Identical inputs */}
            {!bothEmpty && isIdentical && (
              <StatusAlert type="identical" />
            )}

            {/* Case 3: Display Diff Results */}
            {!bothEmpty && diffData && (
              <>
                {viewMode === 'split' && 'rows' in diffData && (
                  <SplitDiffView
                    rows={diffData.rows}
                    wordWrap={wordWrap}
                    isFullscreen={false}
                  />
                )}

                {viewMode === 'unified' && 'lines' in diffData && (
                  <UnifiedDiffView
                    lines={diffData.lines}
                    wordWrap={wordWrap}
                    isFullscreen={false}
                  />
                )}
              </>
            )}
          </section>
        </main>
      )}

      {/* Footer - Hidden in Fullscreen */}
      {!isFullscreen && (
        <footer
          id="app-footer"
          className="py-4 px-4 text-center text-xs text-neutral-500 dark:text-neutral-400 border-t border-neutral-200 dark:border-neutral-800 bg-white/50 dark:bg-neutral-900/50"
        >
          <p>Text Diff Checker • Fast, client-side differential analysis powered by jsdiff</p>
        </footer>
      )}
    </div>
  );
}
