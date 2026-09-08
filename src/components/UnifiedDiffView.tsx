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
                  className="bg-rose-200/90 dark:bg-rose-900/80 text-rose-950 dark:text-rose-100 rounded-xs px-0.5 font-bold inline-block"
                >
                  {chunk.text}
                </mark>
              );
            }
            if (chunk.type === 'added') {
              return (
                <mark
                  key={idx}
                  className="bg-emerald-200/90 dark:bg-emerald-900/80 text-emerald-950 dark:text-emerald-100 rounded-xs px-0.5 font-bold inline-block"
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
      className={`bg-white dark:bg-neutral-900 rounded-xl border border-neutral-200 dark:border-neutral-800 shadow-xs overflow-hidden flex flex-col transition-colors ${
        isFullscreen ? 'flex-1 h-full min-h-0' : ''
      }`}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-2.5 bg-neutral-50 dark:bg-neutral-850/70 border-b border-neutral-200 dark:border-neutral-800 select-none text-xs font-semibold">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-neutral-500" />
          <span className="text-neutral-800 dark:text-neutral-200">Unified Diff View</span>
        </div>
        <div className="flex items-center gap-4 text-[11px] font-mono">
          <span className="text-rose-600 dark:text-rose-400 font-medium">- Deletions</span>
          <span className="text-emerald-600 dark:text-emerald-400 font-medium">+ Additions</span>
        </div>
      </div>

      {/* Unified Scroll View */}
      <div
        id="unified-diff-scroll"
        className={`${
          isFullscreen ? 'h-full min-h-0' : 'max-h-[600px]'
        } overflow-y-auto overflow-x-auto font-mono text-xs sm:text-[13px] leading-6`}
        tabIndex={0}
      >
        <div className="min-w-full inline-block">
          {lines.map((line) => {
            const isAdded = line.type === 'added';
            const isRemoved = line.type === 'removed';

            return (
              <div
                key={line.id}
                className={`flex items-start min-h-[24px] border-b border-neutral-100/80 dark:border-neutral-800/40 transition-colors ${
                  isAdded
                    ? 'bg-emerald-100 text-emerald-900 border-l-4 border-emerald-500 dark:bg-emerald-950/60 dark:text-emerald-200 dark:border-emerald-500 font-medium'
                    : isRemoved
                    ? 'bg-rose-100 text-rose-900 border-l-4 border-rose-500 dark:bg-rose-950/60 dark:text-rose-200 dark:border-rose-500 font-medium'
                    : 'bg-transparent text-neutral-700 dark:text-neutral-300'
                }`}
              >
                {/* Old Line Number */}
                <span className="w-12 shrink-0 py-0.5 px-2 text-right text-[11px] text-neutral-400 dark:text-neutral-500 select-none border-r border-neutral-200/50 dark:border-neutral-800/50 bg-neutral-50/50 dark:bg-neutral-900/50">
                  {line.oldLineNum ?? ''}
                </span>

                {/* New Line Number */}
                <span className="w-12 shrink-0 py-0.5 px-2 text-right text-[11px] text-neutral-400 dark:text-neutral-500 select-none border-r border-neutral-200/50 dark:border-neutral-800/50 bg-neutral-50/50 dark:bg-neutral-900/50">
                  {line.newLineNum ?? ''}
                </span>

                {/* Marker */}
                <span
                  className={`w-7 shrink-0 py-0.5 text-center font-bold select-none ${
                    isAdded
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : isRemoved
                      ? 'text-rose-600 dark:text-rose-400'
                      : 'text-neutral-400'
                  }`}
                >
                  {isAdded ? '+' : isRemoved ? '-' : ' '}
                </span>

                {/* Line Content */}
                <div
                  className={`py-0.5 px-2 flex-1 ${
                    wordWrap ? 'whitespace-pre-wrap break-all' : 'whitespace-pre'
                  } ${isRemoved ? 'line-through decoration-rose-400/60 dark:decoration-rose-600/70' : ''}`}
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
