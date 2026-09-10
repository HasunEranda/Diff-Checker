import { computeSplitDiff, computeUnifiedDiff } from '../utils/diffEngine';
import { DiffOptions, ViewMode, SplitDiffRow, UnifiedDiffLine, DiffStats } from '../types';

export interface DiffWorkerRequest {
  id: number;
  original: string;
  modified: string;
  viewMode: ViewMode;
  options: DiffOptions;
}

export interface DiffWorkerResponse {
  id: number;
  viewMode: ViewMode;
  splitResult?: { rows: SplitDiffRow[]; stats: DiffStats };
  unifiedResult?: { lines: UnifiedDiffLine[]; stats: DiffStats };
  durationMs: number;
  error?: string;
}

self.onmessage = (e: MessageEvent<DiffWorkerRequest>) => {
  const { id, original, modified, viewMode, options } = e.data;
  const startTime = performance.now();

  try {
    if (viewMode === 'split') {
      const splitResult = computeSplitDiff(original, modified, options);
      const durationMs = Math.round(performance.now() - startTime);
      const response: DiffWorkerResponse = {
        id,
        viewMode,
        splitResult,
        durationMs,
      };
      self.postMessage(response);
    } else {
      const unifiedResult = computeUnifiedDiff(original, modified, options);
      const durationMs = Math.round(performance.now() - startTime);
      const response: DiffWorkerResponse = {
        id,
        viewMode,
        unifiedResult,
        durationMs,
      };
      self.postMessage(response);
    }
  } catch (err: any) {
    self.postMessage({
      id,
      viewMode,
      error: err?.message || 'Error computing diff in worker',
      durationMs: Math.round(performance.now() - startTime),
    });
  }
};
