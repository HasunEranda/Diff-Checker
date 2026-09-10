import React, { useRef } from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';
import { SplitDiffRow, InlineWordChunk } from '../types';
import { highlightCodeLine, renderTextWithWhitespace } from '../utils/syntaxHighlight';

interface SplitDiffViewProps {
  rows: SplitDiffRow[];
  wordWrap: boolean;
  isFullscreen?: boolean;
  language?: string;
  showWhitespace?: boolean;
}

export const SplitDiffView: React.FC<SplitDiffViewProps> = ({
  rows,
  wordWrap,
  language = 'auto',
  showWhitespace = false,
}) => {
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // Virtualized row rendering for 60 FPS performance on 10,000+ lines
  const rowVirtualizer = useVirtualizer({
    count: rows.length,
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
      id="split-diff-container"
      className="bg-[#0d1117] flex-1 min-h-0 overflow-hidden flex flex-col select-text"
    >
      {/* Split Headers - VS Code / GitHub style */}
      <div className="flex border-b border-[#30363d] bg-[#161b22] select-none text-xs font-mono shrink-0">
        <div className="w-1/2 flex items-center justify-between px-3 py-1.5 border-r border-[#30363d]">
          <span className="font-semibold text-zinc-300">Original</span>
          <span className="text-[11px] text-rose-400 font-medium">
            - Deletions
          </span>
        </div>
        <div className="w-1/2 flex items-center justify-between px-3 py-1.5">
          <span className="font-semibold text-zinc-300">Modified</span>
          <span className="text-[11px] text-emerald-400 font-medium">
            + Additions
          </span>
        </div>
      </div>

      {/* Virtualized Side-by-Side Scrolling Body */}
      <div
        id="split-scroll-container"
        ref={scrollContainerRef}
        className="flex-1 min-h-0 overflow-y-auto overflow-x-auto font-mono text-xs leading-5 scrollbar-thin focus:outline-none"
        tabIndex={0}
      >
        <div
          style={{
            height: `${rowVirtualizer.getTotalSize()}px`,
            width: '100%',
            position: 'relative',
            minWidth: '640px',
          }}
        >
          {virtualItems.map((virtualRow) => {
            const row = rows[virtualRow.index];
            const { left, right } = row;
            const isLeftRemoved = left.type === 'removed';
            const isLeftEmpty = left.type === 'empty';
            const isRightAdded = right.type === 'added';
            const isRightEmpty = right.type === 'empty';

            return (
              <div
                key={row.id ?? virtualRow.index}
                data-index={virtualRow.index}
                ref={rowVirtualizer.measureElement}
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: '100%',
                  transform: `translateY(${virtualRow.start}px)`,
                }}
                className="flex items-stretch border-b border-[#30363d]/20"
              >
                {/* Left Panel (Original) */}
                <div
                  className={`w-1/2 flex items-start min-h-[22px] border-r border-[#30363d] transition-colors ${
                    isLeftRemoved
                      ? 'bg-rose-500/10 text-rose-300'
                      : isLeftEmpty
                      ? 'bg-[#090d13]/40 select-none'
                      : 'bg-transparent text-zinc-300 hover:bg-[#161b22]/40'
                  }`}
                >
                  {/* Dedicated Line Number Gutter */}
                  <span className="w-12 shrink-0 select-none text-right pr-3 text-zinc-500 font-mono text-[11px] leading-5 bg-[#090d13]/50 border-r border-[#30363d]/60">
                    {left.lineNum ?? ''}
                  </span>

                  {/* Line Indicator */}
                  <span className="w-5 shrink-0 text-center select-none text-[12px] font-bold text-rose-400">
                    {isLeftRemoved ? '-' : ''}
                  </span>

                  {/* Content */}
                  <div
                    className={`py-0.5 px-2 flex-1 font-mono text-xs leading-5 overflow-hidden ${
                      wordWrap ? 'whitespace-pre-wrap break-all' : 'whitespace-pre'
                    }`}
                  >
                    {isLeftEmpty ? (
                      <span className="opacity-0">~</span>
                    ) : (
                      renderContent(left.content, left.words)
                    )}
                  </div>
                </div>

                {/* Right Panel (Modified) */}
                <div
                  className={`w-1/2 flex items-start min-h-[22px] transition-colors ${
                    isRightAdded
                      ? 'bg-emerald-500/10 text-emerald-300'
                      : isRightEmpty
                      ? 'bg-[#090d13]/40 select-none'
                      : 'bg-transparent text-zinc-300 hover:bg-[#161b22]/40'
                  }`}
                >
                  {/* Dedicated Line Number Gutter */}
                  <span className="w-12 shrink-0 select-none text-right pr-3 text-zinc-500 font-mono text-[11px] leading-5 bg-[#090d13]/50 border-r border-[#30363d]/60">
                    {right.lineNum ?? ''}
                  </span>

                  {/* Line Indicator */}
                  <span className="w-5 shrink-0 text-center select-none text-[12px] font-bold text-emerald-400">
                    {isRightAdded ? '+' : ''}
                  </span>

                  {/* Content */}
                  <div
                    className={`py-0.5 px-2 flex-1 font-mono text-xs leading-5 overflow-hidden ${
                      wordWrap ? 'whitespace-pre-wrap break-all' : 'whitespace-pre'
                    }`}
                  >
                    {isRightEmpty ? (
                      <span className="opacity-0">~</span>
                    ) : (
                      renderContent(right.content, right.words)
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
