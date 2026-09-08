import React from 'react';
import { AlertCircle, CheckCircle2, BookOpen } from 'lucide-react';
import { SamplePreset } from '../types';

interface StatusAlertProps {
  type: 'empty' | 'identical';
  onLoadSample?: (preset: SamplePreset) => void;
  samplePreset?: SamplePreset;
}

export const StatusAlert: React.FC<StatusAlertProps> = ({
  type,
  onLoadSample,
  samplePreset,
}) => {
  if (type === 'empty') {
    return (
      <div
        id="empty-inputs-alert"
        className="rounded-sm p-2.5 bg-zinc-50 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5 text-xs font-mono"
      >
        <div className="flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-zinc-500 shrink-0" />
          <span>
            No inputs provided. Enter text above or load a sample preset.
          </span>
        </div>

        {onLoadSample && samplePreset && (
          <button
            id="alert-load-sample-btn"
            type="button"
            onClick={() => onLoadSample(samplePreset)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-sm text-zinc-800 dark:text-zinc-200 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-750 border border-zinc-300 dark:border-zinc-700/80 transition-colors cursor-pointer shrink-0"
          >
            <BookOpen className="w-3.5 h-3.5 text-zinc-500" />
            <span>Load Sample Preset</span>
          </button>
        )}
      </div>
    );
  }

  if (type === 'identical') {
    return (
      <div
        id="identical-texts-alert"
        className="rounded-sm p-2.5 bg-zinc-50 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 flex items-center gap-2 text-xs font-mono"
      >
        <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
        <span>
          Files are identical. Zero differences found.
        </span>
      </div>
    );
  }

  return null;
};
