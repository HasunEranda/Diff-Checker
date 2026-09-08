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
  isFullscreen = false,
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
      id="split-diff-container"
      className={`bg-white dark:bg-zinc-900 rounded-sm border border-zinc-300 dark:border-zinc-800 overflow-hidden flex flex-col transition-colors ${
        isFullscreen ? 'flex-1 h-full min-h-0' : ''
      }`}
    >
      {/* Split Headers - VS Code / GitHub style */}
      <div className="grid grid-cols-1 md:grid-cols-2 border-b border-zinc-300 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-850 select-none text-xs font-mono">
        <div className="flex items-center justify-between px-2.5 py-1 border-b md:border-b-0 md:border-r border-zinc-300 dark:border-zinc-800">
          <span className="font-semibold text-zinc-700 dark:text-zinc-300">Original</span>
          <span className="text-[11px] text-rose-600 dark:text-rose-400 font-medium">
            - Deletions
          </span>
        </div>
        <div className="flex items-center justify-between px-2.5 py-1">
          <span className="font-semibold text-zinc-700 dark:text-zinc-300">Modified</span>
          <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium">
            + Additions
          </span>
        </div>
      </div>

      {/* Synchronized Side-by-Side Scrolling Panels */}
      <div
        className={`grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-zinc-300 dark:divide-zinc-800 font-mono text-[12px] leading-5 ${
          isFullscreen ? 'flex-1 min-h-0' : ''
        }`}
      >
        {/* Left Panel (Original) */}
        <div
          id="split-left-panel"
          ref={leftPanelRef}
          className={`${
            isFullscreen ? 'h-full min-h-0' : 'max-h-[580px]'
          } overflow-y-auto overflow-x-auto focus:outline-none`}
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
                      ? 'bg-rose-500/10 text-rose-600 dark:text-rose-400'
                      : isEmpty
                      ? 'bg-zinc-100/30 dark:bg-zinc-900/30 text-zinc-400 select-none'
                      : 'text-zinc-800 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-850/50'
                  }`}
                >
                  {/* Line Number */}
                  <span className="w-10 shrink-0 py-0 px-1 text-right text-[11px] text-zinc-400 dark:text-zinc-500 select-none border-r border-zinc-200 dark:border-zinc-800/80 bg-zinc-50/70 dark:bg-zinc-900/60">
                    {left.lineNum ?? ''}
                  </span>

                  {/* Marker */}
                  <span className="w-5 shrink-0 text-center select-none text-[11px] font-semibold text-rose-600 dark:text-rose-400">
                    {isRemoved ? '-' : ''}
                  </span>

                  {/* Content */}
                  <div
                    className={`py-0 px-1.5 flex-1 ${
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
          className={`${
            isFullscreen ? 'h-full min-h-0' : 'max-h-[580px]'
          } overflow-y-auto overflow-x-auto focus:outline-none`}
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
                      ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                      : isEmpty
                      ? 'bg-zinc-100/30 dark:bg-zinc-900/30 text-zinc-400 select-none'
                      : 'text-zinc-800 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-850/50'
                  }`}
                >
                  {/* Line Number */}
                  <span className="w-10 shrink-0 py-0 px-1 text-right text-[11px] text-zinc-400 dark:text-zinc-500 select-none border-r border-zinc-200 dark:border-zinc-800/80 bg-zinc-50/70 dark:bg-zinc-900/60">
                    {right.lineNum ?? ''}
                  </span>

                  {/* Marker */}
                  <span className="w-5 shrink-0 text-center select-none text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                    {isAdded ? '+' : ''}
                  </span>

                  {/* Content */}
                  <div
                    className={`py-0 px-1.5 flex-1 ${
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
