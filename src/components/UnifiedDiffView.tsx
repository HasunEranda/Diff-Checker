import React from 'react';
import { UnifiedDiffLine, InlineWordChunk } from '../types';

interface UnifiedDiffViewProps {
  lines: UnifiedDiffLine[];
  wordWrap: boolean;
  isFullscreen?: boolean;
}

export const UnifiedDiffView: React.FC<UnifiedDiffViewProps> = ({
  lines,
  wordWrap,
  isFullscreen = false,
}) => {
  const renderContent = (content: string, words?: InlineWordChunk[]) => {
    if (!content && (!words || words.length === 0)) {
      return <span>&nbsp;</span>;
    }

    if (words && words.length > 0) {
      return (
        <span>
          {words.map((chunk, idx) => {
            if (chunk.type === 'removed') {
              return (
                <mark
                  key={idx}
                  className="bg-rose-500/25 text-rose-800 dark:text-rose-200 rounded-xs px-0.5 inline-block"
                >
                  {chunk.text}
                </mark>
              );
            }
            if (chunk.type === 'added') {
              return (
                <mark
                  key={idx}
                  className="bg-emerald-500/25 text-emerald-800 dark:text-emerald-200 rounded-xs px-0.5 inline-block"
                >
                  {chunk.text}
                </mark>
              );
            }
            return <span key={idx}>{chunk.text}</span>;
          })}
        </span>
      );
    }

    return <span>{content}</span>;
  };

  return (
    <div
      id="unified-diff-container"
      className={`bg-white dark:bg-zinc-900 rounded-sm border border-zinc-300 dark:border-zinc-800 overflow-hidden flex flex-col transition-colors ${
        isFullscreen ? 'flex-1 h-full min-h-0' : ''
      }`}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-2.5 py-1 bg-zinc-50 dark:bg-zinc-850 border-b border-zinc-300 dark:border-zinc-800 select-none text-xs font-mono">
        <span className="font-semibold text-zinc-700 dark:text-zinc-300">Unified Diff</span>
        <div className="flex items-center gap-3 text-[11px]">
          <span className="text-rose-600 dark:text-rose-400 font-medium">- Deletions</span>
          <span className="text-emerald-600 dark:text-emerald-400 font-medium">+ Additions</span>
        </div>
      </div>

      {/* Unified Scroll View */}
      <div
        id="unified-diff-scroll"
        className={`${
          isFullscreen ? 'h-full min-h-0' : 'max-h-[580px]'
        } overflow-y-auto overflow-x-auto font-mono text-[12px] leading-5`}
        tabIndex={0}
      >
        <div className="min-w-full inline-block">
          {lines.map((line) => {
            const isAdded = line.type === 'added';
            const isRemoved = line.type === 'removed';

            return (
              <div
                key={line.id}
                className={`flex items-start min-h-[20px] transition-colors ${
                  isAdded
                    ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                    : isRemoved
                    ? 'bg-rose-500/10 text-rose-600 dark:text-rose-400'
                    : 'text-zinc-800 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-850/50'
                }`}
              >
                {/* Old Line Number */}
                <span className="w-10 shrink-0 py-0 px-1 text-right text-[11px] text-zinc-400 dark:text-zinc-500 select-none border-r border-zinc-200 dark:border-zinc-800/80 bg-zinc-50/70 dark:bg-zinc-900/60">
                  {line.oldLineNum ?? ''}
                </span>

                {/* New Line Number */}
                <span className="w-10 shrink-0 py-0 px-1 text-right text-[11px] text-zinc-400 dark:text-zinc-500 select-none border-r border-zinc-200 dark:border-zinc-800/80 bg-zinc-50/70 dark:bg-zinc-900/60">
                  {line.newLineNum ?? ''}
                </span>

                {/* Marker */}
                <span
                  className={`w-5 shrink-0 text-center select-none text-[11px] font-semibold ${
                    isAdded
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : isRemoved
                      ? 'text-rose-600 dark:text-rose-400'
                      : 'text-zinc-400'
                  }`}
                >
                  {isAdded ? '+' : isRemoved ? '-' : ' '}
                </span>

                {/* Line Content */}
                <div
                  className={`py-0 px-1.5 flex-1 ${
                    wordWrap ? 'whitespace-pre-wrap break-all' : 'whitespace-pre'
                  }`}
                >
                  {renderContent(line.content, line.words)}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
