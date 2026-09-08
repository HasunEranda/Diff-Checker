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

  // Auto-dismissing error/alert
  const showToast = useCallback((msg: string) => {
    if (toastTimeoutRef.current) clearTimeout(toastTimeoutRef.current);
    setToastMessage(msg);
    toastTimeoutRef.current = setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  }, []);

  // Line & Character stats
  const lineCount = value.length === 0 ? 0 : value.split(/\r\n|\r|\n/).length;
  const charCount = value.length;

  const handleCopy = () => {
    if (!value) return;
    navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const processFile = async (file: File) => {
    const validation = validateTextFile(file);
    if (!validation.valid) {
      showToast(validation.errorMessage || 'Only text and code files are supported');
      return;
    }

    try {
      const rawText = await readFileAsText(file);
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
        showToast(`Auto-formatted JSON: ${file.name}`);
      }
    } catch {
      showToast('Failed to read file contents');
    }
  };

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

  const handleFormatJson = () => {
    const jsonCheck = tryFormatJson(value);
    if (jsonCheck.isJson) {
      onChange(jsonCheck.formatted);
      showToast('Formatted JSON (2 spaces)');
    } else {
      showToast('Not valid JSON');
    }
  };

  const isCurrentTextJson = value.trim().startsWith('{') || value.trim().startsWith('[');

  return (
    <div
      id={`${id}-wrapper`}
      className={`relative flex flex-col flex-1 bg-white dark:bg-zinc-900 rounded-sm border transition-colors overflow-hidden ${
        isDragging
          ? 'border-zinc-500 bg-zinc-50 dark:bg-zinc-800'
          : 'border-zinc-300 dark:border-zinc-800'
      }`}
      onDragEnter={handleDragEnter}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {/* Box Header - 32px height, dense developer UI */}
      <div className="flex items-center justify-between px-2.5 py-1 bg-zinc-50 dark:bg-zinc-850 border-b border-zinc-300 dark:border-zinc-800 text-xs select-none">
        <div className="flex items-center gap-2">
          <span
            className={`w-2 h-2 rounded-xs ${
              colorBadge === 'rose' ? 'bg-rose-500' : 'bg-emerald-500'
            }`}
          />
          <span className="font-semibold font-mono text-zinc-800 dark:text-zinc-200">
            {title}
          </span>

          {/* Upload File button */}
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
            className="inline-flex items-center gap-1 px-1.5 py-0.5 text-[11px] font-mono text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white bg-white dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700/80 rounded-xs cursor-pointer transition-colors"
            title="Upload file"
          >
            <UploadCloud className="w-3 h-3 text-zinc-500" />
            <span>Open File</span>
          </button>
        </div>

        {/* Action Tools */}
        <div className="flex items-center gap-1">
          {/* Format JSON */}
          {isCurrentTextJson && (
            <button
              id={`${id}-format-json-btn`}
              type="button"
              onClick={handleFormatJson}
              className="inline-flex items-center gap-1 px-1.5 py-0.5 text-[11px] font-mono text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white bg-white dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700/80 rounded-xs cursor-pointer transition-colors"
              title="Prettify JSON"
            >
              <Braces className="w-2.5 h-2.5 text-zinc-500" />
              <span className="hidden sm:inline">Format</span>
            </button>
          )}

          {/* Copy Button */}
          {value.length > 0 && (
            <button
              id={`${id}-copy-btn`}
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1 px-1.5 py-0.5 text-[11px] font-mono text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white bg-white dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700/80 rounded-xs cursor-pointer transition-colors"
              title="Copy"
            >
              {copied ? (
                <>
                  <Check className="w-2.5 h-2.5 text-emerald-600" />
                  <span className="text-emerald-600">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-2.5 h-2.5 text-zinc-500" />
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
              className="p-1 text-zinc-400 hover:text-rose-600 dark:hover:text-rose-400 rounded-xs cursor-pointer transition-colors"
              title="Clear input"
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>

      {/* File Pill Tag */}
      {fileMeta && (
        <div
          id={`${id}-file-pill`}
          className="px-2.5 py-1 bg-zinc-100 dark:bg-zinc-850 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between text-[11px] font-mono"
        >
          <div className="flex items-center gap-1.5 overflow-hidden">
            <FileCode2 className="w-3 h-3 text-zinc-500 shrink-0" />
            <span className="font-medium text-zinc-800 dark:text-zinc-200 truncate max-w-[220px]">
              {fileMeta.name}
            </span>
            <span className="text-zinc-400 dark:text-zinc-500">
              ({fileMeta.formattedSize})
            </span>
            {fileMeta.isJson && (
              <span className="px-1 py-0.2 rounded-xs bg-zinc-200 dark:bg-zinc-700 text-zinc-700 dark:text-zinc-300 text-[10px] uppercase">
                JSON
              </span>
            )}
          </div>
          <button
            id={`${id}-remove-file-btn`}
            type="button"
            onClick={() => onFileChange(null)}
            className="p-0.5 text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200 rounded-xs cursor-pointer"
            title="Remove attachment"
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      )}

      {/* Inline Toast Notification Banner */}
      {toastMessage && (
        <div
          id={`${id}-toast-alert`}
          className="px-2.5 py-1 bg-zinc-100 dark:bg-zinc-800 border-b border-zinc-300 dark:border-zinc-700 text-zinc-800 dark:text-zinc-200 text-xs flex items-center justify-between gap-2"
        >
          <div className="flex items-center gap-1.5">
            <AlertTriangle className="w-3 h-3 text-amber-500 shrink-0" />
            <span className="font-mono text-[11px]">{toastMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            className="p-0.5 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 cursor-pointer"
          >
            <X className="w-2.5 h-2.5" />
          </button>
        </div>
      )}

      {/* Editor Textarea */}
      <div className="relative flex-1 min-h-[180px] sm:min-h-[220px]">
        <textarea
          id={`${id}-textarea`}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full h-full p-2.5 font-mono text-[12px] leading-5 text-zinc-900 dark:text-zinc-100 bg-transparent border-none resize-y outline-none placeholder:text-zinc-400 dark:placeholder:text-zinc-600"
          spellCheck={false}
        />

        {/* Drop Overlay */}
        {isDragging && (
          <div
            id={`${id}-drop-overlay`}
            className="absolute inset-0 bg-zinc-100/90 dark:bg-zinc-900/90 flex flex-col items-center justify-center border-2 border-dashed border-zinc-400 dark:border-zinc-600 rounded-sm pointer-events-none z-20"
          >
            <UploadCloud className="w-6 h-6 text-zinc-700 dark:text-zinc-300 mb-1" />
            <p className="text-xs font-mono font-semibold text-zinc-800 dark:text-zinc-200">
              Drop your file here
            </p>
          </div>
        )}
      </div>

      {/* Bottom Status Bar */}
      <div
        id={`${id}-footer`}
        className="flex items-center justify-between px-2.5 py-1 bg-zinc-50 dark:bg-zinc-850/60 border-t border-zinc-200 dark:border-zinc-800 text-[11px] text-zinc-500 dark:text-zinc-400 font-mono select-none"
      >
        <span>
          {lineCount.toLocaleString()} {lineCount === 1 ? 'line' : 'lines'}
        </span>
        <span>
          {charCount.toLocaleString()} chars
        </span>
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
    <div id="text-input-section" className="space-y-1.5">
      {onToggleCollapse && (
        <div className="flex items-center justify-between px-0.5">
          <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            Source Panels
          </span>
          <button
            id="toggle-input-collapse-btn"
            type="button"
            onClick={onToggleCollapse}
            className="text-[11px] font-mono text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200 underline cursor-pointer"
          >
            {isCollapsed ? 'Expand Panels' : 'Collapse Panels'}
          </button>
        </div>
      )}

      {!isCollapsed && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          <SingleBox
            id="original-input"
            title="Original"
            placeholder="Paste original text or drop a file..."
            value={originalText}
            onChange={onOriginalChange}
            onClear={onClearOriginal}
            colorBadge="rose"
            fileMeta={originalFile}
            onFileChange={onOriginalFileChange}
          />

          <SingleBox
            id="modified-input"
            title="Modified"
            placeholder="Paste modified text or drop a file..."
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
