import React, { useRef, useState, useCallback } from 'react';
import {
  UploadCloud,
  Copy,
  Check,
  X,
  FileCode2,
  AlertTriangle,
  Braces,
  Edit2,
  ChevronDown,
  ChevronUp,
  ArrowRight,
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

  const showToast = useCallback((msg: string) => {
    if (toastTimeoutRef.current) clearTimeout(toastTimeoutRef.current);
    setToastMessage(msg);
    toastTimeoutRef.current = setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  }, []);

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
      className={`relative flex flex-col flex-1 bg-[#090d13] rounded-md border transition-colors overflow-hidden ${
        isDragging
          ? 'border-blue-500/60 bg-[#0d1117]'
          : 'border-[#30363d]'
      }`}
      onDragEnter={handleDragEnter}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {/* Box Header - h-8 (32px) clean developer UI */}
      <div className="flex items-center justify-between px-3 py-1.5 bg-[#161b22] border-b border-[#30363d] text-xs select-none">
        <div className="flex items-center gap-2">
          <span
            className={`w-2 h-2 rounded-full ${
              colorBadge === 'rose' ? 'bg-rose-500' : 'bg-emerald-500'
            }`}
          />
          <span className="font-semibold font-mono text-zinc-200">
            {title}
          </span>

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
            className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-mono text-zinc-400 hover:text-zinc-200 bg-[#21262d] hover:bg-[#30363d] border border-[#30363d] rounded-md cursor-pointer transition-colors"
            title="Upload file"
          >
            <UploadCloud className="w-3 h-3 text-zinc-400" />
            <span>Open File</span>
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          {isCurrentTextJson && (
            <button
              id={`${id}-format-json-btn`}
              type="button"
              onClick={handleFormatJson}
              className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-mono text-zinc-400 hover:text-zinc-200 bg-[#21262d] hover:bg-[#30363d] border border-[#30363d] rounded-md cursor-pointer transition-colors"
              title="Prettify JSON"
            >
              <Braces className="w-3 h-3 text-zinc-400" />
              <span className="hidden sm:inline">Format</span>
            </button>
          )}

          {value.length > 0 && (
            <button
              id={`${id}-copy-btn`}
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-mono text-zinc-400 hover:text-zinc-200 bg-[#21262d] hover:bg-[#30363d] border border-[#30363d] rounded-md cursor-pointer transition-colors"
              title="Copy text"
            >
              {copied ? (
                <>
                  <Check className="w-3 h-3 text-emerald-400" />
                  <span className="text-emerald-400">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3 h-3 text-zinc-400" />
                  <span className="hidden sm:inline">Copy</span>
                </>
              )}
            </button>
          )}

          {value.length > 0 && (
            <button
              id={`${id}-clear-btn`}
              type="button"
              onClick={() => {
                onClear();
                onFileChange(null);
              }}
              className="p-1 text-zinc-400 hover:text-rose-400 rounded-md cursor-pointer transition-colors"
              title="Clear input"
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>

      {/* File meta strip if file attached */}
      {fileMeta && (
        <div
          id={`${id}-file-pill`}
          className="px-3 py-1 bg-[#161b22]/70 border-b border-[#30363d] flex items-center justify-between text-[11px] font-mono text-zinc-300"
        >
          <div className="flex items-center gap-1.5 overflow-hidden">
            <FileCode2 className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
            <span className="font-medium text-zinc-200 truncate max-w-[200px]">
              {fileMeta.name}
            </span>
            <span className="text-zinc-500">
              ({fileMeta.formattedSize})
            </span>
            {fileMeta.isJson && (
              <span className="px-1.5 py-0.2 rounded bg-[#21262d] text-zinc-300 text-[10px] uppercase">
                JSON
              </span>
            )}
          </div>
          <button
            id={`${id}-remove-file-btn`}
            type="button"
            onClick={() => onFileChange(null)}
            className="p-0.5 text-zinc-400 hover:text-zinc-200 rounded cursor-pointer"
            title="Remove attachment"
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      )}

      {/* Inline Toast Banner */}
      {toastMessage && (
        <div
          id={`${id}-toast-alert`}
          className="px-3 py-1.5 bg-[#161b22] border-b border-[#30363d] text-zinc-200 text-xs flex items-center justify-between gap-2"
        >
          <div className="flex items-center gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span className="font-mono text-[11px]">{toastMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            className="p-0.5 text-zinc-400 hover:text-zinc-200 cursor-pointer"
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      )}

      {/* Textarea Editor */}
      <div className="relative flex-1 min-h-[160px] sm:min-h-[190px]">
        <textarea
          id={`${id}-textarea`}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full h-full p-3 font-mono text-xs leading-5 text-zinc-300 bg-[#090d13] border-none resize-y outline-none focus:ring-1 focus:ring-blue-500/50 rounded-b-md placeholder:text-zinc-600"
          spellCheck={false}
        />

        {/* Subtle Dashed Drag-and-Drop Overlay */}
        {isDragging && (
          <div
            id={`${id}-drop-overlay`}
            className="absolute inset-0 bg-[#0d1117]/95 flex flex-col items-center justify-center border-2 border-dashed border-blue-500/60 rounded-b-md pointer-events-none z-20"
          >
            <UploadCloud className="w-6 h-6 text-blue-400 mb-1" />
            <p className="text-xs font-mono font-medium text-zinc-200">
              Drop text or code file to load
            </p>
          </div>
        )}
      </div>

      {/* Bottom Status Info */}
      <div
        id={`${id}-footer`}
        className="flex items-center justify-between px-3 py-1 bg-[#161b22] border-t border-[#30363d] text-[11px] text-zinc-500 font-mono select-none"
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
  const origLineCount = originalText.length === 0 ? 0 : originalText.split(/\r\n|\r|\n/).length;
  const modLineCount = modifiedText.length === 0 ? 0 : modifiedText.split(/\r\n|\r|\n/).length;

  const origName = originalFile?.name || 'Original';
  const modName = modifiedFile?.name || 'Modified';

  return (
    <section id="source-input-accordion" className="shrink-0 select-none">
      {/* Smart Accordion Header / Collapsed Bar */}
      {isCollapsed ? (
        <div
          id="source-files-collapsed-bar"
          className="h-9 px-4 bg-[#161b22] border-b border-[#30363d] flex items-center justify-between text-xs font-mono transition-colors"
        >
          {/* Summary: "Source Files: [File 1 name / lines] ➔ [File 2 name / lines]" */}
          <div className="flex items-center gap-2 text-zinc-400 overflow-hidden">
            <span className="text-zinc-500 font-semibold hidden sm:inline">
              Source Files:
            </span>
            <div className="flex items-center gap-1.5 truncate">
              <span className="px-1.5 py-0.5 rounded bg-[#0d1117] border border-[#30363d] text-zinc-300 truncate max-w-[180px]">
                {origName} <span className="text-zinc-500">({origLineCount}L)</span>
              </span>
              <ArrowRight className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
              <span className="px-1.5 py-0.5 rounded bg-[#0d1117] border border-[#30363d] text-zinc-300 truncate max-w-[180px]">
                {modName} <span className="text-zinc-500">({modLineCount}L)</span>
              </span>
            </div>
          </div>

          {/* Secondary "Edit Source" button */}
          {onToggleCollapse && (
            <button
              id="edit-source-btn"
              type="button"
              onClick={onToggleCollapse}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-zinc-300 hover:text-white bg-[#21262d] hover:bg-[#30363d] border border-[#30363d] rounded-md transition-colors cursor-pointer shrink-0 ml-2"
              title="Expand source editors"
            >
              <Edit2 className="w-3 h-3 text-zinc-400" />
              <span>Edit Source</span>
              <ChevronDown className="w-3 h-3 text-zinc-400" />
            </button>
          )}
        </div>
      ) : (
        <div className="bg-[#161b22]/50 border-b border-[#30363d] p-3 space-y-2.5">
          {/* Header when expanded */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-mono text-zinc-400">
              <span className="text-zinc-300 font-semibold">Source Inputs</span>
              <span className="text-zinc-600">|</span>
              <span className="text-zinc-500 hidden sm:inline">
                Paste text or drop code files to compare
              </span>
            </div>
            {onToggleCollapse && (
              <button
                id="collapse-source-btn"
                type="button"
                onClick={onToggleCollapse}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs text-zinc-400 hover:text-zinc-200 bg-[#21262d] hover:bg-[#30363d] border border-[#30363d] rounded-md transition-colors cursor-pointer"
                title="Collapse source editors"
              >
                <span>Collapse Source</span>
                <ChevronUp className="w-3 h-3 text-zinc-400" />
              </button>
            )}
          </div>

          {/* Expanded 2-box grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <SingleBox
              id="original-input"
              title="Original"
              placeholder="Paste original code or drop file here..."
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
              placeholder="Paste modified code or drop file here..."
              value={modifiedText}
              onChange={onModifiedChange}
              onClear={onClearModified}
              colorBadge="emerald"
              fileMeta={modifiedFile}
              onFileChange={onModifiedFileChange}
            />
          </div>
        </div>
      )}
    </section>
  );
};
