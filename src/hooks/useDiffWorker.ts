import { useState, useEffect, useRef } from 'react';
import { ViewMode, DiffOptions, SplitDiffRow, UnifiedDiffLine, DiffStats } from '../types';
import { computeSplitDiff, computeUnifiedDiff } from '../utils/diffEngine';
import { DiffWorkerRequest, DiffWorkerResponse } from '../workers/diff.worker';

export interface DiffResult {
  rows?: SplitDiffRow[];
  lines?: UnifiedDiffLine[];
  stats: DiffStats;
}

export function useDiffWorker(
  originalText: string,
  modifiedText: string,
  viewMode: ViewMode,
  options: DiffOptions,
  enabled: boolean
) {
  const [diffData, setDiffData] = useState<DiffResult | null>(null);
  const [isComputing, setIsComputing] = useState<boolean>(false);
  const [computeDuration, setComputeDuration] = useState<number | null>(null);

  const workerRef = useRef<Worker | null>(null);
  const nextJobIdRef = useRef<number>(1);
  const activeJobIdRef = useRef<number>(0);

  // Initialize Worker once
  useEffect(() => {
    try {
      // Standard Vite URL pattern for Web Workers
      const worker = new Worker(
        new URL('../workers/diff.worker.ts', import.meta.url),
        { type: 'module' }
      );

      worker.onmessage = (e: MessageEvent<DiffWorkerResponse>) => {
        const { id, viewMode: responseMode, splitResult, unifiedResult, durationMs, error } = e.data;

        // If stale response from previous job, ignore
        if (id !== activeJobIdRef.current) {
          return;
        }

        setIsComputing(false);
        setComputeDuration(durationMs);

        if (error) {
          console.warn('[DiffWorker] Worker calculation error, falling back to sync:', error);
          // Fallback to sync computation
          try {
            if (responseMode === 'split') {
              const res = computeSplitDiff(originalText, modifiedText, options);
              setDiffData(res);
            } else {
              const res = computeUnifiedDiff(originalText, modifiedText, options);
              setDiffData(res);
            }
          } catch (syncErr) {
            console.error('[DiffWorker] Sync fallback failed:', syncErr);
          }
          return;
        }

        if (responseMode === 'split' && splitResult) {
          setDiffData(splitResult);
        } else if (responseMode === 'unified' && unifiedResult) {
          setDiffData(unifiedResult);
        }
      };

      worker.onerror = (err) => {
        console.warn('[DiffWorker] Worker onerror encountered, falling back to sync:', err);
        setIsComputing(false);
        try {
          if (viewMode === 'split') {
            setDiffData(computeSplitDiff(originalText, modifiedText, options));
          } else {
            setDiffData(computeUnifiedDiff(originalText, modifiedText, options));
          }
        } catch (e) {
          console.error('[DiffWorker] Sync computation failed:', e);
        }
      };

      workerRef.current = worker;
    } catch (err) {
      console.warn('[DiffWorker] Worker instantiation unsupported or failed, using sync mode:', err);
      workerRef.current = null;
    }

    return () => {
      workerRef.current?.terminate();
      workerRef.current = null;
    };
  }, []);

  // Trigger diff calculation when inputs or options change
  useEffect(() => {
    if (!enabled || (originalText.length === 0 && modifiedText.length === 0)) {
      setDiffData(null);
      setIsComputing(false);
      return;
    }

    const jobId = nextJobIdRef.current++;
    activeJobIdRef.current = jobId;
    setIsComputing(true);

    const worker = workerRef.current;
    if (worker) {
      const request: DiffWorkerRequest = {
        id: jobId,
        original: originalText,
        modified: modifiedText,
        viewMode,
        options,
      };
      worker.postMessage(request);
    } else {
      // Fallback if worker not available
      const startTime = performance.now();
      try {
        if (viewMode === 'split') {
          const res = computeSplitDiff(originalText, modifiedText, options);
          setDiffData(res);
        } else {
          const res = computeUnifiedDiff(originalText, modifiedText, options);
          setDiffData(res);
        }
        setComputeDuration(Math.round(performance.now() - startTime));
      } catch (e) {
        console.error('Diff computation failed:', e);
      } finally {
        setIsComputing(false);
      }
    }
  }, [originalText, modifiedText, viewMode, options, enabled]);

  return { diffData, isComputing, computeDuration };
}
