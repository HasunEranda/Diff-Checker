export type ViewMode = 'split' | 'unified';

export type DiffGranularity = 'lines' | 'words' | 'chars';

export type DiffType = 'added' | 'removed' | 'unchanged' | 'empty';

export interface InlineWordChunk {
  text: string;
  type: 'added' | 'removed' | 'unchanged';
}

export interface SplitDiffSide {
  lineNum?: number;
  content: string;
  type: DiffType;
  words?: InlineWordChunk[];
}

export interface SplitDiffRow {
  id: string;
  left: SplitDiffSide;
  right: SplitDiffSide;
}

export interface UnifiedDiffLine {
  id: string;
  oldLineNum?: number;
  newLineNum?: number;
  type: DiffType;
  content: string;
  words?: InlineWordChunk[];
}

export interface DiffStats {
  additions: number;
  deletions: number;
  unchanged: number;
  totalChanges: number;
  charDifference: number;
}

export interface DiffOptions {
  granularity: DiffGranularity;
  ignoreWhitespace: boolean;
  ignoreCase: boolean;
  sortJsonKeys: boolean;
  showWhitespace: boolean;
  language: string;
}

export interface FileMeta {
  name: string;
  size: number;
  formattedSize: string;
  isJson?: boolean;
}

export interface SamplePreset {
  id: string;
  title: string;
  category: string;
  description: string;
  original: string;
  modified: string;
}
