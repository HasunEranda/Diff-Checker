import React, { useRef, useEffect } from 'react';
import { SplitDiffRow, InlineWordChunk } from '../types';

interface SplitDiffViewProps {
  rows: SplitDiffRow[];
  wordWrap: boolean;
  isFullscreen?: boolean;
}

export const SplitDiffView: React.FC<SplitDiffViewProps> = ({
  rows,
  wordWrap,
}) => {
  const leftPanelRef = useRef<HTMLDivElement>(null);
  const rightPanelRef = useRef<HTMLDivElement>(null);
  const isSyncingLeft = useRef(false);
  const isSyncingRight = useRef(false);

  // Synchronize vertical scrolling between left and right panels
  useEffect(() => {
    const leftEl = leftPanelRef.current;
    const rightEl = rightPanelRef.current;
    if (!leftEl || !rightEl) return;

    const handleLeftScroll = () => {
      if (isSyncingLeft.current) {
        isSyncingLeft.current = false;
        return;
      }
      isSyncingRight.current = true;
      rightEl.scrollTop = leftEl.scrollTop;
    };

    const handleRightScroll = () => {
      if (isSyncingRight.current) {
        isSyncingRight.current = false;
        return;
      }
      isSyncingLeft.current = true;
      leftEl.scrollTop = rightEl.scrollTop;
    };

    leftEl.addEventListener('scroll', handleLeftScroll, { passive: true });
    rightEl.addEventListener('scroll', handleRightScroll, { passive: true });

    return () => {
      leftEl.removeEventListener('scroll', handleLeftScroll);
      rightEl.removeEventListener('scroll', handleRightScroll);
    };
  }, []);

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
                  {chunk.text}
                </mark>
              );
            }
            if (chunk.type === 'added') {
              return (
                <mark
                  key={idx}
                  className="bg-emerald-500/30 text-emerald-200 font-medium rounded-sm px-0.5 inline-block"
                >
                  {chunk.text}
                </mark>
              );
            }
            return <span key={idx} className="text-zinc-300">{chunk.text}</span>;
          })}
        </span>
      );
    }

    return <span className="text-zinc-300">{content}</span>;
  };

  return (
    <div
      id="split-diff-container"
      className="bg-[#0d1117] flex-1 min-h-0 overflow-hidden flex flex-col select-text"
    >
      {/* Split Headers - VS Code / GitHub style */}
      <div className="grid grid-cols-1 md:grid-cols-2 border-b border-[#30363d] bg-[#161b22] select-none text-xs font-mono shrink-0">
        <div className="flex items-center justify-between px-3 py-1.5 border-b md:border-b-0 md:border-r border-[#30363d]">
          <span className="font-semibold text-zinc-300">Original</span>
          <span className="text-[11px] text-rose-400 font-medium">
            - Deletions
          </span>
        </div>
        <div className="flex items-center justify-between px-3 py-1.5">
          <span className="font-semibold text-zinc-300">Modified</span>
          <span className="text-[11px] text-emerald-400 font-medium">
            + Additions
          </span>
        </div>
      </div>

      {/* Synchronized Side-by-Side Scrolling Panels */}
      <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-[#30363d] font-mono text-xs leading-5 flex-1 min-h-0">
        {/* Left Panel (Original) */}
        <div
          id="split-left-panel"
          ref={leftPanelRef}
          className="h-full overflow-y-auto overflow-x-auto focus:outline-none scrollbar-thin"
          tabIndex={0}
        >
          <div className="min-w-full inline-block">
            {rows.map((row) => {
              const { left } = row;
              const isRemoved = left.type === 'removed';
              const isEmpty = left.type === 'empty';

              return (
                <div
                  key={`left-${row.id}`}
                  className={`flex items-start min-h-[20px] transition-colors ${
                    isRemoved
                      ? 'bg-rose-500/10 text-rose-300'
                      : isEmpty
                      ? 'bg-[#090d13]/30 select-none'
                      : 'bg-transparent text-zinc-300 hover:bg-[#161b22]/40'
                  }`}
                >
                  {/* Dedicated Line Number Gutter */}
                  <span className="w-12 shrink-0 select-none text-right pr-3 text-zinc-500 font-mono text-[11px] leading-5 bg-[#090d13]/50 border-r border-[#30363d]/60">
                    {left.lineNum ?? ''}
                  </span>

                  {/* Line Indicator */}
                  <span className="w-5 shrink-0 text-center select-none text-[12px] font-bold text-rose-400">
                    {isRemoved ? '-' : ''}
                  </span>

                  {/* Content */}
                  <div
                    className={`py-0 px-2 flex-1 font-mono text-xs leading-5 ${
                      wordWrap ? 'whitespace-pre-wrap break-all' : 'whitespace-pre'
                    }`}
                  >
                    {isEmpty ? <span className="opacity-0">~</span> : renderContent(left.content, left.words)}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Panel (Modified) */}
        <div
          id="split-right-panel"
          ref={rightPanelRef}
          className="h-full overflow-y-auto overflow-x-auto focus:outline-none scrollbar-thin"
          tabIndex={0}
        >
          <div className="min-w-full inline-block">
            {rows.map((row) => {
              const { right } = row;
              const isAdded = right.type === 'added';
              const isEmpty = right.type === 'empty';

              return (
                <div
                  key={`right-${row.id}`}
                  className={`flex items-start min-h-[20px] transition-colors ${
                    isAdded
                      ? 'bg-emerald-500/10 text-emerald-300'
                      : isEmpty
                      ? 'bg-[#090d13]/30 select-none'
                      : 'bg-transparent text-zinc-300 hover:bg-[#161b22]/40'
                  }`}
                >
                  {/* Dedicated Line Number Gutter */}
                  <span className="w-12 shrink-0 select-none text-right pr-3 text-zinc-500 font-mono text-[11px] leading-5 bg-[#090d13]/50 border-r border-[#30363d]/60">
                    {right.lineNum ?? ''}
                  </span>

                  {/* Line Indicator */}
                  <span className="w-5 shrink-0 text-center select-none text-[12px] font-bold text-emerald-400">
                    {isAdded ? '+' : ''}
                  </span>

                  {/* Content */}
                  <div
                    className={`py-0 px-2 flex-1 font-mono text-xs leading-5 ${
                      wordWrap ? 'whitespace-pre-wrap break-all' : 'whitespace-pre'
                    }`}
                  >
                    {isEmpty ? <span className="opacity-0">~</span> : renderContent(right.content, right.words)}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
