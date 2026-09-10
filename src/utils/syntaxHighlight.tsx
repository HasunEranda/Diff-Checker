import React from 'react';
import Prism from 'prismjs';

// Import common language definitions
import 'prismjs/components/prism-typescript';
import 'prismjs/components/prism-javascript';
import 'prismjs/components/prism-json';
import 'prismjs/components/prism-python';
import 'prismjs/components/prism-sql';
import 'prismjs/components/prism-markdown';
import 'prismjs/components/prism-yaml';
import 'prismjs/components/prism-bash';
import 'prismjs/components/prism-css';

export interface SupportedLanguage {
  id: string;
  name: string;
  prismGrammar?: string;
  extensions: string[];
}

export const SUPPORTED_LANGUAGES: SupportedLanguage[] = [
  { id: 'auto', name: 'Auto Detect', extensions: [] },
  { id: 'typescript', name: 'TypeScript / JS', prismGrammar: 'typescript', extensions: ['ts', 'tsx', 'js', 'jsx', 'mjs'] },
  { id: 'json', name: 'JSON', prismGrammar: 'json', extensions: ['json'] },
  { id: 'python', name: 'Python', prismGrammar: 'python', extensions: ['py'] },
  { id: 'html', name: 'HTML / XML', prismGrammar: 'markup', extensions: ['html', 'htm', 'xml', 'svg'] },
  { id: 'css', name: 'CSS', prismGrammar: 'css', extensions: ['css', 'scss', 'less'] },
  { id: 'sql', name: 'SQL', prismGrammar: 'sql', extensions: ['sql'] },
  { id: 'markdown', name: 'Markdown', prismGrammar: 'markdown', extensions: ['md', 'markdown'] },
  { id: 'yaml', name: 'YAML', prismGrammar: 'yaml', extensions: ['yaml', 'yml'] },
  { id: 'bash', name: 'Shell / Bash', prismGrammar: 'bash', extensions: ['sh', 'bash', 'zsh'] },
  { id: 'plaintext', name: 'Plain Text', extensions: ['txt', 'log'] },
];

/**
 * Detect language based on filename or text content
 */
export function detectLanguage(
  content: string,
  fileName?: string | null
): string {
  if (fileName) {
    const ext = fileName.split('.').pop()?.toLowerCase();
    if (ext) {
      const matched = SUPPORTED_LANGUAGES.find(
        (lang) => lang.id !== 'auto' && lang.extensions.includes(ext)
      );
      if (matched) return matched.id;
    }
  }

  const trimmed = content.trim();
  if (!trimmed) return 'plaintext';

  // Fast heuristics
  if (
    (trimmed.startsWith('{') && trimmed.endsWith('}')) ||
    (trimmed.startsWith('[') && trimmed.endsWith(']'))
  ) {
    try {
      JSON.parse(trimmed);
      return 'json';
    } catch {
      // not valid JSON
    }
  }

  if (
    trimmed.startsWith('<!DOCTYPE') ||
    trimmed.startsWith('<html') ||
    /<[a-z][\s\S]*>/i.test(trimmed)
  ) {
    return 'html';
  }

  if (
    /^(import|export|const|let|var|function|class|interface|type)\s/m.test(trimmed) ||
    /=>/.test(trimmed)
  ) {
    return 'typescript';
  }

  if (
    /^(def|class|import|from|elif|print|if __name__)\s/m.test(trimmed) ||
    /:\s*$/m.test(trimmed)
  ) {
    return 'python';
  }

  if (
    /^(SELECT|INSERT|UPDATE|DELETE|CREATE|ALTER|DROP|FROM|WHERE)\s/im.test(trimmed)
  ) {
    return 'sql';
  }

  if (/^(#|\*|-|```)/m.test(trimmed)) {
    return 'markdown';
  }

  if (/^(---|\w+:\s)/m.test(trimmed)) {
    return 'yaml';
  }

  return 'plaintext';
}

/**
 * Maps a Prism token type to VS Code/GitHub dark theme styling classes
 */
function getTokenClass(type: string): string {
  switch (type) {
    case 'comment':
    case 'prolog':
    case 'doctype':
    case 'cdata':
      return 'text-[#8b949e] italic';
    case 'keyword':
    case 'atrule':
      return 'text-[#ff7b72] font-semibold';
    case 'string':
    case 'char':
    case 'attr-value':
      return 'text-[#a5d6ff]';
    case 'function':
    case 'class-name':
      return 'text-[#d2a8ff]';
    case 'number':
    case 'boolean':
    case 'constant':
      return 'text-[#79c0ff]';
    case 'property':
    case 'tag':
    case 'symbol':
    case 'deleted':
      return 'text-[#7ee787]';
    case 'operator':
    case 'entity':
    case 'url':
      return 'text-[#c9d1d9]';
    case 'punctuation':
      return 'text-[#8b949e]';
    case 'variable':
    case 'regex':
      return 'text-[#ffa657]';
    default:
      return 'text-zinc-200';
  }
}

/**
 * Renders a plain string with optional faint whitespace glyphs (spaces as '·', tabs as '→')
 */
export function renderTextWithWhitespace(text: string, showWhitespace: boolean): React.ReactNode {
  if (!showWhitespace) {
    return text;
  }

  const parts: React.ReactNode[] = [];
  // Regex to split on spaces or tabs while preserving matches
  const tokens = text.split(/([ \t])/);

  tokens.forEach((token, index) => {
    if (token === ' ') {
      parts.push(
        <span
          key={index}
          className="text-zinc-600 dark:text-[#484f58] select-none font-bold opacity-75 inline-block"
          title="Space"
        >
          ·
        </span>
      );
    } else if (token === '\t') {
      parts.push(
        <span
          key={index}
          className="text-zinc-600 dark:text-[#484f58] select-none opacity-75 inline-block pr-2"
          title="Tab"
        >
          →
        </span>
      );
    } else if (token.length > 0) {
      parts.push(token);
    }
  });

  return parts;
}

/**
 * Highlight a line of code using Prism syntax tokenizer with optional whitespace glyphs
 */
export function highlightCodeLine(
  code: string,
  lang: string,
  showWhitespace: boolean
): React.ReactNode {
  if (!code) {
    return <span>&nbsp;</span>;
  }

  const effectiveLang = lang === 'auto' ? 'typescript' : lang;
  const grammar = Prism.languages[effectiveLang] || Prism.languages.typescript || Prism.languages.javascript;

  if (!grammar || effectiveLang === 'plaintext') {
    return (
      <span className="text-zinc-300">
        {renderTextWithWhitespace(code, showWhitespace)}
      </span>
    );
  }

  try {
    const tokens = Prism.tokenize(code, grammar);

    const renderToken = (token: string | Prism.Token, idx: number): React.ReactNode => {
      if (typeof token === 'string') {
        return (
          <span key={idx} className="text-zinc-300">
            {renderTextWithWhitespace(token, showWhitespace)}
          </span>
        );
      }

      const tokenClass = getTokenClass(token.type);

      if (Array.isArray(token.content)) {
        return (
          <span key={idx} className={tokenClass}>
            {token.content.map((inner, innerIdx) => renderToken(inner, innerIdx))}
          </span>
        );
      }

      if (typeof token.content === 'object' && token.content !== null) {
        return (
          <span key={idx} className={tokenClass}>
            {renderToken(token.content as any, 0)}
          </span>
        );
      }

      return (
        <span key={idx} className={tokenClass}>
          {renderTextWithWhitespace(String(token.content), showWhitespace)}
        </span>
      );
    };

    return <span>{tokens.map((tok, i) => renderToken(tok, i))}</span>;
  } catch {
    return (
      <span className="text-zinc-300">
        {renderTextWithWhitespace(code, showWhitespace)}
      </span>
    );
  }
}
