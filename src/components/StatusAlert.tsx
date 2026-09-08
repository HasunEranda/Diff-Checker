import React from 'react';
import { AlertCircle, CheckCircle2, Sparkles, BookOpen } from 'lucide-react';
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
        className="rounded-xl p-4 sm:p-5 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 text-amber-900 dark:text-amber-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-xs"
      >
        <div className="flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
          <div>
            <h3 className="text-sm font-semibold text-amber-900 dark:text-amber-100">
              No text provided for comparison
            </h3>
            <p className="text-xs text-amber-700 dark:text-amber-300 mt-0.5">
              Paste or type text into the Original and Modified text boxes above, or load a preset sample to test immediately.
            </p>
          </div>
        </div>

        {onLoadSample && samplePreset && (
          <button
            id="alert-load-sample-btn"
            type="button"
            onClick={() => onLoadSample(samplePreset)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg text-amber-900 dark:text-amber-100 bg-amber-200/80 hover:bg-amber-300 dark:bg-amber-900/60 dark:hover:bg-amber-900 border border-amber-300 dark:border-amber-700 transition cursor-pointer shrink-0"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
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
        className="rounded-xl p-4 sm:p-5 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/60 text-emerald-900 dark:text-emerald-200 flex items-center gap-3 shadow-xs"
      >
        <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
        <div>
          <h3 className="text-sm font-semibold text-emerald-900 dark:text-emerald-100">
            Texts are completely identical
          </h3>
          <p className="text-xs text-emerald-700 dark:text-emerald-300 mt-0.5">
            Zero differences found between the original and modified texts. All lines match exactly.
          </p>
        </div>
      </div>
    );
  }

  return null;
};
