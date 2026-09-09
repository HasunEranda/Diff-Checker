import React from 'react';
import { FileDiff, CheckCircle2, BookOpen } from 'lucide-react';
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
        className="flex-1 min-h-[300px] flex flex-col items-center justify-center p-6 text-center select-none"
      >
        <div className="w-10 h-10 rounded-full bg-[#161b22] border border-[#30363d] flex items-center justify-center mb-3">
          <FileDiff className="w-5 h-5 text-zinc-500" />
        </div>
        <p className="text-xs text-zinc-500 font-mono mb-3">
          No differences to display. Provide source inputs above to compare.
        </p>

        {onLoadSample && samplePreset && (
          <button
            id="alert-load-sample-btn"
            type="button"
            onClick={() => onLoadSample(samplePreset)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs text-zinc-300 hover:text-white bg-[#21262d] hover:bg-[#30363d] border border-[#30363d] rounded-md transition-colors cursor-pointer"
          >
            <BookOpen className="w-3.5 h-3.5 text-zinc-400" />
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
        className="flex-1 min-h-[300px] flex flex-col items-center justify-center p-6 text-center select-none"
      >
        <div className="w-10 h-10 rounded-full bg-[#161b22] border border-[#30363d] flex items-center justify-center mb-3">
          <CheckCircle2 className="w-5 h-5 text-emerald-400" />
        </div>
        <p className="text-xs text-zinc-400 font-mono">
          Files are identical. Zero differences found.
        </p>
      </div>
    );
  }

  return null;
};
