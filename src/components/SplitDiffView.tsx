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
      id="split-diff-container"
      className={`bg-white dark:bg-neutral-900 rounded-xl border border-neutral-200 dark:border-neutral-800 shadow-xs overflow-hidden flex flex-col transition-colors ${
        isFullscreen ? 'flex-1 h-full min-h-0' : ''
      }`}
    >
      {/* Split Headers */}
      <div className="grid grid-cols-1 md:grid-cols-2 border-b border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-850/70 select-none text-xs font-semibold">
        <div className="flex items-center justify-between px-4 py-2.5 border-b md:border-b-0 md:border-r border-neutral-200 dark:border-neutral-800">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
            <span className="text-neutral-800 dark:text-neutral-200">Original Text</span>
          </div>
          <span className="text-[11px] font-mono text-rose-600 dark:text-rose-400 font-medium">
            Deletions (-)
          </span>
        </div>
        <div className="flex items-center justify-between px-4 py-2.5">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
            <span className="text-neutral-800 dark:text-neutral-200">Modified Text</span>
          </div>
          <span className="text-[11px] font-mono text-emerald-600 dark:text-emerald-400 font-medium">
            Additions (+)
          </span>
        </div>
      </div>

      {/* Synchronized Side-by-Side Scrolling Panels */}
      <div className={`grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-neutral-200 dark:divide-neutral-800 font-mono text-xs sm:text-[13px] leading-6 ${
        isFullscreen ? 'flex-1 min-h-0' : ''
      }`}>
        {/* Left Panel (Original) */}
        <div
          id="split-left-panel"
          ref={leftPanelRef}
          className={`${
            isFullscreen ? 'h-full min-h-0' : 'max-h-[600px]'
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
                  className={`flex items-start min-h-[24px] border-b border-neutral-100/80 dark:border-neutral-800/40 transition-colors ${
                    isRemoved
                      ? 'bg-rose-100 text-rose-900 border-l-4 border-rose-500 dark:bg-rose-950/60 dark:text-rose-200 dark:border-rose-500 font-medium'
                      : isEmpty
                      ? 'bg-neutral-100/50 dark:bg-neutral-900/40 text-neutral-400 select-none'
                      : 'bg-transparent text-neutral-700 dark:text-neutral-300'
                  }`}
                >
                  {/* Line Number */}
                  <span className="w-12 shrink-0 py-0.5 px-2 text-right text-[11px] text-neutral-400 dark:text-neutral-500 select-none border-r border-neutral-200/50 dark:border-neutral-800/50 bg-neutral-50/50 dark:bg-neutral-900/50">
                    {left.lineNum ?? ''}
                  </span>

                  {/* Marker */}
                  <span className="w-6 shrink-0 py-0.5 text-center font-bold select-none text-rose-600 dark:text-rose-400">
                    {isRemoved ? '-' : ''}
                  </span>

                  {/* Content */}
                  <div
                    className={`py-0.5 px-2 flex-1 ${
                      wordWrap ? 'whitespace-pre-wrap break-all' : 'whitespace-pre'
                    } ${isRemoved ? 'line-through decoration-rose-400/60 dark:decoration-rose-600/70' : ''}`}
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
            isFullscreen ? 'h-full min-h-0' : 'max-h-[600px]'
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
                  className={`flex items-start min-h-[24px] border-b border-neutral-100/80 dark:border-neutral-800/40 transition-colors ${
                    isAdded
                      ? 'bg-emerald-100 text-emerald-900 border-l-4 border-emerald-500 dark:bg-emerald-950/60 dark:text-emerald-200 dark:border-emerald-500 font-medium'
                      : isEmpty
                      ? 'bg-neutral-100/50 dark:bg-neutral-900/40 text-neutral-400 select-none'
                      : 'bg-transparent text-neutral-700 dark:text-neutral-300'
                  }`}
                >
                  {/* Line Number */}
                  <span className="w-12 shrink-0 py-0.5 px-2 text-right text-[11px] text-neutral-400 dark:text-neutral-500 select-none border-r border-neutral-200/50 dark:border-neutral-800/50 bg-neutral-50/50 dark:bg-neutral-900/50">
                    {right.lineNum ?? ''}
                  </span>

                  {/* Marker */}
                  <span className="w-6 shrink-0 py-0.5 text-center font-bold select-none text-emerald-600 dark:text-emerald-400">
                    {isAdded ? '+' : ''}
                  </span>

                  {/* Content */}
                  <div
                    className={`py-0.5 px-2 flex-1 ${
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
