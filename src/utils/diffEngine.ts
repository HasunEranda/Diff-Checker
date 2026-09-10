import * as Diff from 'diff';
import {
  DiffGranularity,
  DiffOptions,
  DiffStats,
  InlineWordChunk,
  SplitDiffRow,
  UnifiedDiffLine,
} from '../types';

/**
 * Splits a block of text into individual lines while preserving line contents
 */
function getLines(text: string): string[] {
  if (!text) return [];
  // Standardize CRLF to LF
  const normalized = text.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  const lines = normalized.split('\n');
  // If text ends with a trailing newline, split gives an empty string at the end
  return lines;
}

/**
 * Computes inline word-level diff between a removed line and an added line
 */
export function computeInlineWordDiff(
  oldLine: string,
  newLine: string,
  options?: { ignoreCase?: boolean }
): { leftWords: InlineWordChunk[]; rightWords: InlineWordChunk[] } {
  const wordDiff = Diff.diffWordsWithSpace(oldLine, newLine, {
    ignoreCase: options?.ignoreCase ?? false,
  });

  const leftWords: InlineWordChunk[] = [];
  const rightWords: InlineWordChunk[] = [];

  for (const part of wordDiff) {
    if (part.added) {
      rightWords.push({ text: part.value, type: 'added' });
    } else if (part.removed) {
      leftWords.push({ text: part.value, type: 'removed' });
    } else {
      leftWords.push({ text: part.value, type: 'unchanged' });
      rightWords.push({ text: part.value, type: 'unchanged' });
    }
  }

  return { leftWords, rightWords };
}

/**
 * Recursively sort all object keys for canonical JSON comparison
 */
export function sortJsonObjectKeys(obj: unknown): unknown {
  if (Array.isArray(obj)) {
    return obj.map(sortJsonObjectKeys);
  } else if (obj !== null && typeof obj === 'object') {
    const sortedObj: Record<string, unknown> = {};
    const keys = Object.keys(obj as Record<string, unknown>).sort();
    for (const key of keys) {
      sortedObj[key] = sortJsonObjectKeys((obj as Record<string, unknown>)[key]);
    }
    return sortedObj;
  }
  return obj;
}

/**
 * Normalizes input text, optionally sorting JSON keys recursively if valid JSON
 */
export function normalizeDiffInput(text: string, sortJsonKeys: boolean): string {
  let normalized = text.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  if (sortJsonKeys && normalized.trim()) {
    try {
      const parsed = JSON.parse(normalized);
      const sorted = sortJsonObjectKeys(parsed);
      normalized = JSON.stringify(sorted, null, 2);
    } catch {
      // Not valid JSON, leave as is
    }
  }
  return normalized;
}

/**
 * Computes side-by-side split diff rows
 */
export function computeSplitDiff(
  original: string,
  modified: string,
  options: DiffOptions
): { rows: SplitDiffRow[]; stats: DiffStats } {
  const normOriginal = normalizeDiffInput(original, options.sortJsonKeys);
  const normModified = normalizeDiffInput(modified, options.sortJsonKeys);

  // Handle completely identical case
  if (normOriginal === normModified) {
    const lines = getLines(normOriginal);
    const rows: SplitDiffRow[] = lines.map((line, idx) => ({
      id: `row-${idx}`,
      left: {
        lineNum: idx + 1,
        content: line,
        type: 'unchanged',
      },
      right: {
        lineNum: idx + 1,
        content: line,
        type: 'unchanged',
      },
    }));

    return {
      rows,
      stats: {
        additions: 0,
        deletions: 0,
        unchanged: lines.length,
        totalChanges: 0,
        charDifference: 0,
      },
    };
  }

  const splitOptions = {
    ignoreWhitespace: options.ignoreWhitespace,
    ...(options.ignoreCase ? { ignoreCase: true } : {}),
  };

  const diffResult: Diff.Change[] =
    Diff.diffLines(normOriginal, normModified, splitOptions as any) || [];

  const rows: SplitDiffRow[] = [];
  let leftLineCounter = 1;
  let rightLineCounter = 1;
  let additionsCount = 0;
  let deletionsCount = 0;
  let unchangedCount = 0;

  // Process diff parts in chunks to pair removed and added blocks
  let i = 0;
  let rowIdCounter = 0;

  while (i < diffResult.length) {
    const part = diffResult[i];

    if (!part.added && !part.removed) {
      // Unchanged lines
      const lines = getLines(part.value);
      // Remove trailing blank if jsdiff included newline at end
      if (lines.length > 0 && lines[lines.length - 1] === '' && part.value.endsWith('\n')) {
        lines.pop();
      }

      for (const line of lines) {
        rows.push({
          id: `row-${rowIdCounter++}`,
          left: {
            lineNum: leftLineCounter++,
            content: line,
            type: 'unchanged',
          },
          right: {
            lineNum: rightLineCounter++,
            content: line,
            type: 'unchanged',
          },
        });
        unchangedCount++;
      }
      i++;
    } else {
      // Change block: collect contiguous removed and added parts
      const removedLines: string[] = [];
      const addedLines: string[] = [];

      while (i < diffResult.length && (diffResult[i].added || diffResult[i].removed)) {
        const curPart = diffResult[i];
        const lines = getLines(curPart.value);
        if (lines.length > 0 && lines[lines.length - 1] === '' && curPart.value.endsWith('\n')) {
          lines.pop();
        }

        if (curPart.removed) {
          removedLines.push(...lines);
          deletionsCount += lines.length;
        } else if (curPart.added) {
          addedLines.push(...lines);
          additionsCount += lines.length;
        }
        i++;
      }

      const maxLen = Math.max(removedLines.length, addedLines.length);

      for (let j = 0; j < maxLen; j++) {
        const leftContent = j < removedLines.length ? removedLines[j] : null;
        const rightContent = j < addedLines.length ? addedLines[j] : null;

        let leftWords: InlineWordChunk[] | undefined = undefined;
        let rightWords: InlineWordChunk[] | undefined = undefined;

        // If both sides have a line in this modified slot, compute word-level diff if enabled
        if (
          leftContent !== null &&
          rightContent !== null &&
          (options.granularity === 'words' || options.granularity === 'chars')
        ) {
          if (options.granularity === 'chars') {
            const charDiff = Diff.diffChars(leftContent, rightContent, {
              ignoreCase: options.ignoreCase,
            });
            const lw: InlineWordChunk[] = [];
            const rw: InlineWordChunk[] = [];
            for (const c of charDiff) {
              if (c.added) rw.push({ text: c.value, type: 'added' });
              else if (c.removed) lw.push({ text: c.value, type: 'removed' });
              else {
                lw.push({ text: c.value, type: 'unchanged' });
                rw.push({ text: c.value, type: 'unchanged' });
              }
            }
            leftWords = lw;
            rightWords = rw;
          } else {
            const wordDiffRes = computeInlineWordDiff(leftContent, rightContent, {
              ignoreCase: options.ignoreCase,
            });
            leftWords = wordDiffRes.leftWords;
            rightWords = wordDiffRes.rightWords;
          }
        }

        rows.push({
          id: `row-${rowIdCounter++}`,
          left:
            leftContent !== null
              ? {
                  lineNum: leftLineCounter++,
                  content: leftContent,
                  type: 'removed',
                  words: leftWords,
                }
              : {
                  content: '',
                  type: 'empty',
                },
          right:
            rightContent !== null
              ? {
                  lineNum: rightLineCounter++,
                  content: rightContent,
                  type: 'added',
                  words: rightWords,
                }
              : {
                  content: '',
                  type: 'empty',
                },
        });
      }
    }
  }

  const charDifference = modified.length - original.length;

  return {
    rows,
    stats: {
      additions: additionsCount,
      deletions: deletionsCount,
      unchanged: unchangedCount,
      totalChanges: additionsCount + deletionsCount,
      charDifference,
    },
  };
}

/**
 * Computes unified diff lines
 */
export function computeUnifiedDiff(
  original: string,
  modified: string,
  options: DiffOptions
): { lines: UnifiedDiffLine[]; stats: DiffStats } {
  const normOriginal = normalizeDiffInput(original, options.sortJsonKeys);
  const normModified = normalizeDiffInput(modified, options.sortJsonKeys);

  if (normOriginal === normModified) {
    const lines = getLines(normOriginal);
    const resultLines: UnifiedDiffLine[] = lines.map((line, idx) => ({
      id: `unified-${idx}`,
      oldLineNum: idx + 1,
      newLineNum: idx + 1,
      type: 'unchanged',
      content: line,
    }));

    return {
      lines: resultLines,
      stats: {
        additions: 0,
        deletions: 0,
        unchanged: lines.length,
        totalChanges: 0,
        charDifference: 0,
      },
    };
  }

  const unifiedOptions = {
    ignoreWhitespace: options.ignoreWhitespace,
    ...(options.ignoreCase ? { ignoreCase: true } : {}),
  };

  const diffResult: Diff.Change[] =
    Diff.diffLines(normOriginal, normModified, unifiedOptions as any) || [];

  const lines: UnifiedDiffLine[] = [];
  let oldLineNum = 1;
  let newLineNum = 1;
  let additionsCount = 0;
  let deletionsCount = 0;
  let unchangedCount = 0;
  let lineId = 0;

  for (let i = 0; i < diffResult.length; i++) {
    const part = diffResult[i];
    const chunkLines = getLines(part.value);
    if (chunkLines.length > 0 && chunkLines[chunkLines.length - 1] === '' && part.value.endsWith('\n')) {
      chunkLines.pop();
    }

    if (part.added) {
      for (const line of chunkLines) {
        lines.push({
          id: `unified-${lineId++}`,
          newLineNum: newLineNum++,
          type: 'added',
          content: line,
        });
        additionsCount++;
      }
    } else if (part.removed) {
      for (const line of chunkLines) {
        lines.push({
          id: `unified-${lineId++}`,
          oldLineNum: oldLineNum++,
          type: 'removed',
          content: line,
        });
        deletionsCount++;
      }
    } else {
      for (const line of chunkLines) {
        lines.push({
          id: `unified-${lineId++}`,
          oldLineNum: oldLineNum++,
          newLineNum: newLineNum++,
          type: 'unchanged',
          content: line,
        });
        unchangedCount++;
      }
    }
  }

  // If word diffing is enabled, enhance adjacent removed/added pairs in unified view
  if (options.granularity === 'words' || options.granularity === 'chars') {
    for (let i = 0; i < lines.length - 1; i++) {
      if (lines[i].type === 'removed' && lines[i + 1].type === 'added') {
        const leftContent = lines[i].content;
        const rightContent = lines[i + 1].content;
        if (options.granularity === 'chars') {
          const charDiff = Diff.diffChars(leftContent, rightContent, {
            ignoreCase: options.ignoreCase,
          });
          const lw: InlineWordChunk[] = [];
          const rw: InlineWordChunk[] = [];
          for (const c of charDiff) {
            if (c.added) rw.push({ text: c.value, type: 'added' });
            else if (c.removed) lw.push({ text: c.value, type: 'removed' });
            else {
              lw.push({ text: c.value, type: 'unchanged' });
              rw.push({ text: c.value, type: 'unchanged' });
            }
          }
          lines[i].words = lw;
          lines[i + 1].words = rw;
        } else {
          const wordDiff = computeInlineWordDiff(leftContent, rightContent, {
            ignoreCase: options.ignoreCase,
          });
          lines[i].words = wordDiff.leftWords;
          lines[i + 1].words = wordDiff.rightWords;
        }
      }
    }
  }

  const charDifference = modified.length - original.length;

  return {
    lines,
    stats: {
      additions: additionsCount,
      deletions: deletionsCount,
      unchanged: unchangedCount,
      totalChanges: additionsCount + deletionsCount,
      charDifference,
    },
  };
}

/**
 * Formats a diff as standard unified patch text for exporting/copying
 */
export function generateRawPatch(
  original: string,
  modified: string,
  filename: string = 'text.txt'
): string {
  return Diff.createPatch(filename, original, modified, 'Original', 'Modified');
}
