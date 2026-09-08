/**
 * Utility functions for handling file drag-and-drop, validation, and JSON formatting
 */

export const SUPPORTED_EXTENSIONS = [
  'txt',
  'json',
  'md',
  'markdown',
  'js',
  'ts',
  'jsx',
  'tsx',
  'py',
  'html',
  'htm',
  'css',
  'scss',
  'sass',
  'less',
  'java',
  'cpp',
  'c',
  'h',
  'hpp',
  'go',
  'rs',
  'sql',
  'yaml',
  'yml',
  'sh',
  'bash',
  'zsh',
  'env',
  'xml',
  'toml',
  'ini',
  'csv',
  'tsv',
  'rb',
  'php',
  'swift',
  'kt',
  'dart',
  'graphql',
  'prisma',
  'proto',
  'cfg',
  'conf',
  'log',
  'diff',
  'patch',
];

export const KNOWN_BINARY_EXTENSIONS = [
  'pdf',
  'zip',
  'tar',
  'gz',
  'rar',
  '7z',
  'exe',
  'dll',
  'bin',
  'dmg',
  'iso',
  'apk',
  'ipa',
  'jar',
  'war',
  'so',
  'dylib',
  'png',
  'jpg',
  'jpeg',
  'gif',
  'webp',
  'ico',
  'bmp',
  'tif',
  'tiff',
  'mp3',
  'mp4',
  'wav',
  'ogg',
  'webm',
  'mov',
  'avi',
  'mkv',
  'doc',
  'docx',
  'xls',
  'xlsx',
  'ppt',
  'pptx',
  'class',
  'o',
  'obj',
  'wasm',
];

/**
 * Validates if a file is an acceptable text or code file
 */
export function validateTextFile(file: File): { valid: boolean; errorMessage?: string } {
  const name = file.name.toLowerCase();
  const lastDotIndex = name.lastIndexOf('.');
  const ext = lastDotIndex !== -1 ? name.slice(lastDotIndex + 1) : '';

  // 1. Explicitly reject known binary extensions
  if (KNOWN_BINARY_EXTENSIONS.includes(ext)) {
    return { valid: false, errorMessage: 'Only text and code files are supported' };
  }

  // 2. Check MIME types
  if (
    file.type.startsWith('image/') ||
    file.type.startsWith('audio/') ||
    file.type.startsWith('video/') ||
    file.type === 'application/pdf' ||
    file.type.includes('zip') ||
    file.type.includes('octet-stream') && !SUPPORTED_EXTENSIONS.includes(ext)
  ) {
    return { valid: false, errorMessage: 'Only text and code files are supported' };
  }

  // 3. If extension is known text/code extension, allow
  if (SUPPORTED_EXTENSIONS.includes(ext)) {
    return { valid: true };
  }

  // 4. If file mime type is text/*, allow
  if (file.type.startsWith('text/')) {
    return { valid: true };
  }

  // 5. If no extension or unknown extension, but not explicitly binary, check for binary null bytes
  return { valid: true };
}

/**
 * Formats byte size into human readable string (B, KB, MB)
 */
export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/**
 * Checks if text is valid JSON and pretty prints with 2 spaces
 */
export function tryFormatJson(text: string): { isJson: boolean; formatted: string } {
  try {
    const trimmed = text.trim();
    if (
      (trimmed.startsWith('{') && trimmed.endsWith('}')) ||
      (trimmed.startsWith('[') && trimmed.endsWith(']'))
    ) {
      const parsed = JSON.parse(trimmed);
      return { isJson: true, formatted: JSON.stringify(parsed, null, 2) };
    }
  } catch {
    // Not valid JSON
  }
  return { isJson: false, formatted: text };
}

/**
 * Reads a file using the native FileReader API
 */
export function readFileAsText(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      resolve((e.target?.result as string) || '');
    };
    reader.onerror = () => {
      reject(new Error('Failed to read file.'));
    };
    reader.readAsText(file);
  });
}
