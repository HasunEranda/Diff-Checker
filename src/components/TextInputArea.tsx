import React, { useRef, useState, useCallback } from 'react';
import {
  UploadCloud,
  Copy,
  Check,
  X,
  FileCode2,
  AlertTriangle,
  Braces,
} from 'lucide-react';
import { FileMeta } from '../types';
import {
  validateTextFile,
  formatFileSize,
  tryFormatJson,
  readFileAsText,
} from '../utils/fileHandler';

interface TextInputAreaProps {
  originalText: string;
  modifiedText: string;
  onOriginalChange: (val: string) => void;
  onModifiedChange: (val: string) => void;
  onClearOriginal: () => void;
  onClearModified: () => void;
  originalFile: FileMeta | null;
  modifiedFile: FileMeta | null;
  onOriginalFileChange: (file: FileMeta | null) => void;
  onModifiedFileChange: (file: FileMeta | null) => void;
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
}

interface SingleBoxProps {
  id: string;
  title: string;
  placeholder: string;
  value: string;
  onChange: (val: string) => void;
  onClear: () => void;
  colorBadge: 'rose' | 'emerald';
  fileMeta: FileMeta | null;
  onFileChange: (file: FileMeta | null) => void;
}

const SingleBox: React.FC<SingleBoxProps> = ({
  id,
  title,
  placeholder,
  value,
  onChange,
  onClear,
  colorBadge,
  fileMeta,
  onFileChange,
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [copied, setCopied] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const dragCounter = useRef(0);
  const toastTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Show auto-dismissing toast
  const showToast = useCallback((msg: string) => {
    if (toastTimeoutRef.current) clearTimeout(toastTimeoutRef.current);
    setToastMessage(msg);
    toastTimeoutRef.current = setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  }, []);

  // Compute text statistics
  const lineCount = value.length === 0 ? 0 : value.split(/\r\n|\r|\n/).length;
  const charCount = value.length;
  const wordCount = value.trim() ? value.trim().split(/\s+/).length : 0;

  const handleCopy = () => {
    if (!value) return;
    navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  // Process a loaded file (dragged or picked)
  const processFile = async (file: File) => {
    // 1. Validation check
    const validation = validateTextFile(file);
    if (!validation.valid) {
      showToast(validation.errorMessage || 'Only text and code files are supported');
      return;
    }

    try {
      const rawText = await readFileAsText(file);

      // 2. Check if valid JSON for auto-formatting
      const jsonCheck = tryFormatJson(rawText);
      const finalText = jsonCheck.isJson ? jsonCheck.formatted : rawText;

      onChange(finalText);
      onFileChange({
        name: file.name,
        size: file.size,
        formattedSize: formatFileSize(file.size),
        isJson: jsonCheck.isJson,
      });

      if (jsonCheck.isJson) {
        showToast(`Loaded ${file.name} (Auto-formatted JSON with 2-space indentation)`);
      }
    } catch {
      showToast('Error reading file content. Please try again.');
    }
  };

  // Drag event handlers with counter to prevent flickering on nested children
  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    dragCounter.current += 1;
    if (e.dataTransfer.items && e.dataTransfer.items.length > 0) {
      setIsDragging(true);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    dragCounter.current -= 1;
    if (dragCounter.current <= 0) {
      dragCounter.current = 0;
      setIsDragging(false);
    }
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    dragCounter.current = 0;
    setIsDragging(false);

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const droppedFile = e.dataTransfer.files[0];
      await processFile(droppedFile);
    }
  };

  // Remove file pill badge
  const handleRemoveFile = () => {
    onFileChange(null);
  };

  // Format JSON button if text is valid JSON
  const handleFormatJson = () => {
    const jsonCheck = tryFormatJson(value);
    if (jsonCheck.isJson) {
      onChange(jsonCheck.formatted);
      showToast('Formatted JSON with 2-space indentation');
    } else {
      showToast('Text is not valid JSON');
    }
  };

  const isCurrentTextJson = value.trim().startsWith('{') || value.trim().startsWith('[');

  return (
    <div
      id={`${id}-wrapper`}
      className={`relative flex flex-col flex-1 bg-white dark:bg-neutral-900 rounded-xl border transition-all duration-200 shadow-xs overflow-hidden ${
        isDragging
          ? 'ring-2 ring-emerald-500 border-emerald-500 bg-emerald-50/20 dark:bg-emerald-950/20'
          : 'border-neutral-200 dark:border-neutral-800'
      }`}
      onDragEnter={handleDragEnter}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {/* Box Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 bg-neutral-50/90 dark:bg-neutral-850/80 border-b border-neutral-200 dark:border-neutral-800">
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="flex items-center gap-2">
            <span
              className={`w-2.5 h-2.5 rounded-full ${
                colorBadge === 'rose' ? 'bg-rose-500' : 'bg-emerald-500'
              }`}
            />
            <h2 className="text-xs sm:text-sm font-semibold text-neutral-800 dark:text-neutral-200">
              {title}
            </h2>
          </div>

          {/* Fallback "Upload File" Button next to label */}
          <input
            type="file"
            ref={fileInputRef}
            className="hidden"
            accept=".txt,.json,.md,.js,.ts,.jsx,.tsx,.py,.html,.css,.java,.cpp,.go,.rs,.sql,.yaml,.yml,.sh,.xml"
            onChange={(e) => {
              if (e.target.files && e.target.files.length > 0) {
                processFile(e.target.files[0]);
                e.target.value = '';
              }
            }}
          />
          <button
            id={`${id}-upload-file-btn`}
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-neutral-700 dark:text-neutral-200 hover:text-neutral-900 dark:hover:text-white bg-white dark:bg-neutral-800 hover:bg-neutral-100 dark:hover:bg-neutral-700 border border-neutral-200 dark:border-neutral-700 rounded-md cursor-pointer transition shadow-2xs"
            title="Upload file from your computer"
          >
            <UploadCloud className="w-3.5 h-3.5 text-neutral-500 dark:text-neutral-400" />
            <span>Upload File</span>
          </button>
        </div>

        {/* Header Action Tools */}
        <div className="flex items-center gap-1.5">
          {/* Format JSON quick action */}
          {isCurrentTextJson && (
            <button
              id={`${id}-format-json-btn`}
              type="button"
              onClick={handleFormatJson}
              className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium text-neutral-600 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-white bg-white dark:bg-neutral-800 hover:bg-neutral-100 dark:hover:bg-neutral-700 border border-neutral-200 dark:border-neutral-700 rounded cursor-pointer transition"
              title="Prettify JSON with 2-space indentation"
            >
              <Braces className="w-3 h-3 text-amber-500" />
              <span className="hidden sm:inline">Format JSON</span>
            </button>
          )}

          {/* Copy Button */}
          {value.length > 0 && (
            <button
              id={`${id}-copy-btn`}
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium text-neutral-600 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-white bg-white dark:bg-neutral-800 hover:bg-neutral-100 dark:hover:bg-neutral-700 border border-neutral-200 dark:border-neutral-700 rounded cursor-pointer transition"
              title="Copy text to clipboard"
            >
              {copied ? (
                <>
                  <Check className="w-3 h-3 text-emerald-600" />
                  <span className="text-emerald-600 font-medium">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3 h-3" />
                  <span className="hidden sm:inline">Copy</span>
                </>
              )}
            </button>
          )}

          {/* Clear Button */}
          {value.length > 0 && (
            <button
              id={`${id}-clear-btn`}
              type="button"
              onClick={() => {
                onClear();
                onFileChange(null);
              }}
              className="p-1 text-neutral-400 hover:text-rose-600 dark:hover:text-rose-400 rounded transition cursor-pointer"
              title="Clear this text box"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Loaded File Pill Badge */}
      {fileMeta && (
        <div
          id={`${id}-file-pill`}
          className="px-4 py-1.5 bg-neutral-100/90 dark:bg-neutral-800/90 border-b border-neutral-200 dark:border-neutral-700/60 flex items-center justify-between text-xs"
        >
          <div className="flex items-center gap-2 overflow-hidden">
            <FileCode2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span className="font-semibold text-neutral-800 dark:text-neutral-200 truncate max-w-[180px] sm:max-w-[280px]">
              {fileMeta.name}
            </span>
            <span className="text-neutral-500 dark:text-neutral-400 font-mono text-[11px]">
              ({fileMeta.formattedSize})
            </span>
            {fileMeta.isJson && (
              <span className="px-1.5 py-0.5 rounded bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300 text-[10px] font-bold tracking-wider uppercase">
                JSON
              </span>
            )}
          </div>
          <button
            id={`${id}-remove-file-btn`}
            type="button"
            onClick={handleRemoveFile}
            className="p-1 hover:bg-neutral-200 dark:hover:bg-neutral-700 text-neutral-400 hover:text-neutral-800 dark:hover:text-neutral-200 rounded-full transition cursor-pointer"
            title="Dismiss file tag"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Toast Alert Banner for Rejection or Status */}
      {toastMessage && (
        <div
          id={`${id}-toast-alert`}
          className="px-4 py-2 bg-amber-50 dark:bg-amber-950/70 border-b border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200 text-xs flex items-center justify-between gap-2 animate-in fade-in slide-in-from-top-1 duration-150"
        >
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
            <span>{toastMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            className="p-0.5 hover:bg-amber-100 dark:hover:bg-amber-900 rounded text-amber-700 dark:text-amber-300 cursor-pointer"
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      )}

      {/* Text Area & Drop Zone */}
      <div className="relative flex-1 min-h-[220px] sm:min-h-[260px]">
        <textarea
          id={`${id}-textarea`}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full h-full p-4 font-mono text-xs sm:text-sm text-neutral-900 dark:text-neutral-100 bg-transparent border-none resize-y outline-none placeholder:text-neutral-400 dark:placeholder:text-neutral-500 leading-relaxed"
          spellCheck={false}
        />

        {/* Active Drag-and-Drop Overlay */}
        {isDragging && (
          <div
            id={`${id}-drop-overlay`}
            className="absolute inset-0 bg-emerald-50/95 dark:bg-neutral-900/95 backdrop-blur-xs flex flex-col items-center justify-center border-2 border-dashed border-emerald-500 dark:border-emerald-400 rounded-lg pointer-events-none z-20 transition-all"
          >
            <div className="w-14 h-14 rounded-full bg-emerald-100 dark:bg-emerald-950 flex items-center justify-center text-emerald-600 dark:text-emerald-400 mb-3 shadow-sm animate-bounce">
              <UploadCloud className="w-7 h-7" />
            </div>
            <p className="text-sm sm:text-base font-bold text-emerald-800 dark:text-emerald-200">
              Drop your file here
            </p>
            <p className="text-xs text-emerald-600/80 dark:text-emerald-400/80 mt-1 font-medium">
              Accepts plain text, JSON, markdown, and code files
            </p>
          </div>
        )}
      </div>

      {/* Bottom Status Bar: Line Count & Character Count */}
      <div
        id={`${id}-footer`}
        className="flex items-center justify-between px-4 py-2 bg-neutral-50 dark:bg-neutral-850/80 border-t border-neutral-100 dark:border-neutral-800 text-[11px] text-neutral-500 dark:text-neutral-400 font-mono select-none"
      >
        <div className="flex items-center gap-3">
          <span>
            {lineCount.toLocaleString()} {lineCount === 1 ? 'line' : 'lines'}
          </span>
          <span className="text-neutral-300 dark:text-neutral-700">•</span>
          <span>
            {wordCount.toLocaleString()} {wordCount === 1 ? 'word' : 'words'}
          </span>
        </div>
        <div>
          <span>
            {charCount.toLocaleString()} {charCount === 1 ? 'char' : 'chars'}
          </span>
        </div>
      </div>
    </div>
  );
};

export const TextInputArea: React.FC<TextInputAreaProps> = ({
  originalText,
  modifiedText,
  onOriginalChange,
  onModifiedChange,
  onClearOriginal,
  onClearModified,
  originalFile,
  modifiedFile,
  onOriginalFileChange,
  onModifiedFileChange,
  isCollapsed = false,
  onToggleCollapse,
}) => {
  return (
    <div id="text-input-section" className="space-y-2">
      {onToggleCollapse && (
        <div className="flex items-center justify-between px-1">
          <span className="text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
            Input Text Comparison
          </span>
          <button
            id="toggle-input-collapse-btn"
            type="button"
            onClick={onToggleCollapse}
            className="text-xs text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200 underline cursor-pointer"
          >
            {isCollapsed ? 'Show Input Panels' : 'Hide Input Panels'}
          </button>
        </div>
      )}

      {!isCollapsed && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <SingleBox
            id="original-input"
            title="Original Text"
            placeholder="Paste original text here or drag & drop a file..."
            value={originalText}
            onChange={onOriginalChange}
            onClear={onClearOriginal}
            colorBadge="rose"
            fileMeta={originalFile}
            onFileChange={onOriginalFileChange}
          />

          <SingleBox
            id="modified-input"
            title="Modified Text"
            placeholder="Paste changed text here or drag & drop a file..."
            value={modifiedText}
            onChange={onModifiedChange}
            onClear={onClearModified}
            colorBadge="emerald"
            fileMeta={modifiedFile}
            onFileChange={onModifiedFileChange}
          />
        </div>
      )}
    </div>
  );
};
