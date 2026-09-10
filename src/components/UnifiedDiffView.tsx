import React, { useRef } from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';
import { UnifiedDiffLine, InlineWordChunk } from '../types';
import { highlightCodeLine, renderTextWithWhitespace } from '../utils/syntaxHighlight';

interface UnifiedDiffViewProps {
  lines: UnifiedDiffLine[];
  wordWrap: boolean;
  isFullscreen?: boolean;
  language?: string;
  showWhitespace?: boolean;
}

export const UnifiedDiffView: React.FC<UnifiedDiffViewProps> = ({
  lines,
  wordWrap,
  language = 'auto',
  showWhitespace = false,
}) => {
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // Virtualized row rendering for 60 FPS performance on 10,000+ lines
  const rowVirtualizer = useVirtualizer({
    count: lines.length,
    getScrollElement: () => scrollContainerRef.current,
    estimateSize: () => 22,
    overscan: 12,
  });

  const virtualItems = rowVirtualizer.getVirtualItems();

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
                  className="bg-rose-500/30 text-rose-200 font-medium rounded-sm px-0.5 inline-block"
                >
                  {renderTextWithWhitespace(chunk.text, showWhitespace)}
                </mark>
              );
            }
            if (chunk.type === 'added') {
              return (
                <mark
                  key={idx}
                  className="bg-emerald-500/30 text-emerald-200 font-medium rounded-sm px-0.5 inline-block"
                >
                  {renderTextWithWhitespace(chunk.text, showWhitespace)}
                </mark>
              );
            }
            return (
              <span key={idx}>
                {highlightCodeLine(chunk.text, language, showWhitespace)}
              </span>
            );
          })}
        </span>
      );
    }

    return highlightCodeLine(content, language, showWhitespace);
  };

  return (
    <div
      id="unified-diff-container"
      className="bg-[#0d1117] flex-1 min-h-0 overflow-hidden flex flex-col select-text"
    >
      {/* Header */}
      <div className="flex items-center justify-between px-3 py-1.5 bg-[#161b22] border-b border-[#30363d] select-none text-xs font-mono shrink-0">
        <span className="font-semibold text-zinc-300">Unified Diff</span>
        <div className="flex items-center gap-3 text-[11px]">
          <span className="text-rose-400 font-medium">- Deletions</span>
          <span className="text-emerald-400 font-medium">+ Additions</span>
        </div>
      </div>

      {/* Unified Virtualized Scroll View */}
      <div
        id="unified-diff-scroll"
        ref={scrollContainerRef}
        className="flex-1 min-h-0 overflow-y-auto overflow-x-auto font-mono text-xs leading-5 scrollbar-thin focus:outline-none"
        tabIndex={0}
      >
        <div
          style={{
            height: `${rowVirtualizer.getTotalSize()}px`,
            width: '100%',
            position: 'relative',
          }}
        >
          {virtualItems.map((virtualRow) => {
            const line = lines[virtualRow.index];
            const isAdded = line.type === 'added';
            const isRemoved = line.type === 'removed';

            return (
              <div
                key={line.id ?? virtualRow.index}
                data-index={virtualRow.index}
                ref={rowVirtualizer.measureElement}
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: '100%',
                  transform: `translateY(${virtualRow.start}px)`,
                }}
                className={`flex items-start min-h-[22px] transition-colors border-b border-[#30363d]/10 ${
                  isAdded
                    ? 'bg-emerald-500/10 text-emerald-300'
                    : isRemoved
                    ? 'bg-rose-500/10 text-rose-300'
                    : 'bg-transparent text-zinc-300 hover:bg-[#161b22]/40'
                }`}
              >
                {/* Old Line Number Gutter */}
                <span className="w-12 shrink-0 select-none text-right pr-3 text-zinc-500 font-mono text-[11px] leading-5 bg-[#090d13]/50 border-r border-[#30363d]/60">
                  {line.oldLineNum ?? ''}
                </span>

                {/* New Line Number Gutter */}
                <span className="w-12 shrink-0 select-none text-right pr-3 text-zinc-500 font-mono text-[11px] leading-5 bg-[#090d13]/50 border-r border-[#30363d]/60">
                  {line.newLineNum ?? ''}
                </span>

                {/* Line Indicator */}
                <span
                  className={`w-5 shrink-0 text-center select-none text-[12px] font-bold ${
                    isAdded
                      ? 'text-emerald-400'
                      : isRemoved
                      ? 'text-rose-400'
                      : 'text-zinc-600'
                  }`}
                >
                  {isAdded ? '+' : isRemoved ? '-' : ' '}
                </span>

                {/* Line Content */}
                <div
                  className={`py-0.5 px-2 flex-1 font-mono text-xs leading-5 overflow-hidden ${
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
