import { useState, useMemo } from 'react';
import { Code2, Copy, Check, WrapText } from 'lucide-react';

export interface CodeBlockProps {
  code: string;
  language?: string;
  title?: string;
  defaultWrap?: boolean;
  className?: string;
  maxHeightClass?: string;
}

interface Token {
  type: 'keyword' | 'string' | 'number' | 'comment' | 'function' | 'type' | 'plain';
  value: string;
}

const KEYWORDS = new Set([
  // General / JS / TS / Java / Scala / Kotlin / Rust / Python
  'if', 'else', 'for', 'while', 'do', 'switch', 'case', 'default', 'break', 'continue',
  'return', 'try', 'catch', 'finally', 'throw', 'throws', 'new', 'delete', 'typeof',
  'instanceof', 'in', 'of', 'as', 'is', 'void', 'super', 'this',
  'class', 'interface', 'trait', 'object', 'extends', 'implements', 'with', 'override',
  'final', 'abstract', 'static', 'public', 'private', 'protected', 'package', 'import',
  'export', 'from', 'enum', 'struct', 'impl', 'fn', 'pub', 'mod', 'use', 'where',
  'let', 'const', 'var', 'val', 'def', 'type', 'opaque', 'given', 'using', 'then',
  'end', 'match', 'sealed', 'implicit', 'lazy', 'yield', 'forSome', 'macro', 'inline',
  'function', 'async', 'await', 'true', 'false', 'null', 'undefined', 'None', 'Some',
  'Left', 'Right', 'Ok', 'Err', 'Unit', 'True', 'False',
  // Python
  'elif', 'except', 'lambda', 'pass', 'raise', 'and', 'or', 'not',
  // SQL
  'SELECT', 'FROM', 'WHERE', 'INSERT', 'INTO', 'VALUES', 'UPDATE', 'SET', 'DELETE',
  'CREATE', 'TABLE', 'INDEX', 'ALTER', 'DROP', 'JOIN', 'LEFT', 'RIGHT', 'INNER',
  'OUTER', 'ON', 'GROUP', 'BY', 'ORDER', 'HAVING', 'LIMIT', 'OFFSET', 'UNION',
  'AS', 'AND', 'OR', 'NOT', 'NULL', 'DISTINCT', 'COUNT', 'SUM', 'AVG', 'MIN', 'MAX',
  'select', 'from', 'where', 'insert', 'into', 'values', 'update', 'set', 'join',
]);

const TOKEN_COLORS: Record<Token['type'], string> = {
  keyword: 'text-[#e879a8]',
  string: 'text-[#86efac]',
  number: 'text-[#fb923c]',
  comment: 'text-[#6b7280] italic',
  function: 'text-[#a78bfa]',
  type: 'text-[#c4b5fd]',
  plain: 'text-[#e5e7eb]',
};

export function normalizeLanguage(raw?: string, code = ''): string {
  const cleaned = (raw || '')
    .toLowerCase()
    .replace(/^language-/, '')
    .replace(/^lang-/, '')
    .trim();

  if (cleaned) {
    if (cleaned.includes('scala')) return 'scala';
    if (cleaned.includes('typescript') || cleaned === 'ts' || cleaned === 'tsx') return 'typescript';
    if (cleaned.includes('javascript') || cleaned === 'js' || cleaned === 'jsx') return 'javascript';
    if (cleaned.includes('json')) return 'json';
    if (cleaned.includes('sql')) return 'sql';
    if (cleaned.includes('yaml') || cleaned.includes('yml')) return 'yaml';
    if (cleaned.includes('bash') || cleaned.includes('shell') || cleaned === 'sh' || cleaned === 'zsh') return 'bash';
    if (cleaned.includes('python') || cleaned === 'py') return 'python';
    if (cleaned.includes('java')) return 'java';
    if (cleaned.includes('kotlin') || cleaned === 'kt') return 'kotlin';
    if (cleaned.includes('rust') || cleaned === 'rs') return 'rust';
    if (cleaned.includes('html') || cleaned.includes('xml')) return 'html';
    if (cleaned.includes('css')) return 'css';
    if (cleaned.includes('text') || cleaned.includes('plain')) return 'text';
    if (cleaned.includes('conf') || cleaned.includes('hocon')) return 'conf';
    return cleaned.split(/[\s/(]+/)[0] || 'code';
  }

  return detectLanguage(code);
}

export function detectLanguage(code: string): string {
  const sample = code.trim();
  if (!sample) return 'code';
  if (/^[\[{]/.test(sample) && /"\s*:/.test(sample)) return 'json';
  if (/\b(opaque\s+type|case\s+class|sealed\s+trait|extends\s+\w+|object\s+\w+\s*[{:]|def\s+\w+\s*[\[(][^)]*[\])]\s*:)/.test(sample)) return 'scala';
  if (/\b(interface\s+\w+|async\s+function|Promise<|const\s+\w+\s*:|:\s*string\b|=>\s*\{)/.test(sample)) return 'typescript';
  if (/\b(SELECT|INSERT|UPDATE|CREATE\s+TABLE)\b/i.test(sample) && /\b(FROM|INTO|WHERE)\b/i.test(sample)) return 'sql';
  if (/\b(fn\s+\w+|let\s+mut\b|impl\s+\w+|println!)/.test(sample)) return 'rust';
  if (/\b(public\s+class|System\.out\.println|@Override)\b/.test(sample)) return 'java';
  if (/^(npm|npx|git|curl|docker|kubectl|cd|ls|export|ssh-add)\b/m.test(sample)) return 'bash';
  if (/^\s*(def|class)\s+\w+.*:\s*$/m.test(sample)) return 'python';
  if (/^[─│┌┐└┘├┤┬┴┼▼▲►◄\s\w[\]().:-]+$/m.test(sample) && /[┌└│▼►]/.test(sample)) return 'diagram';
  return 'code';
}

function tokenizeCode(code: string, lang: string): Token[] {
  if (lang === 'diagram' || lang === 'text') {
    return [{ type: 'plain', value: code }];
  }

  const tokens: Token[] = [];
  const isHashComment = lang === 'bash' || lang === 'python' || lang === 'yaml' || lang === 'conf';
  const isSqlComment = lang === 'sql';

  let i = 0;
  const len = code.length;

  while (i < len) {
    const ch = code[i];
    const next = code[i + 1];

    // Block comment /* ... */
    if (ch === '/' && next === '*') {
      const end = code.indexOf('*/', i + 2);
      const sliceEnd = end === -1 ? len : end + 2;
      tokens.push({ type: 'comment', value: code.slice(i, sliceEnd) });
      i = sliceEnd;
      continue;
    }

    // Line comment // or # or --
    if (
      (ch === '/' && next === '/') ||
      (isHashComment && ch === '#') ||
      (isSqlComment && ch === '-' && next === '-')
    ) {
      const nl = code.indexOf('\n', i);
      const sliceEnd = nl === -1 ? len : nl;
      tokens.push({ type: 'comment', value: code.slice(i, sliceEnd) });
      i = sliceEnd;
      continue;
    }

    // String literals: ", ', `
    if (ch === '"' || ch === "'" || ch === '`') {
      const quote = ch;
      let j = i + 1;
      while (j < len) {
        if (code[j] === '\\') {
          j += 2;
          continue;
        }
        if (code[j] === quote) {
          j++;
          break;
        }
        if (quote !== '`' && code[j] === '\n') {
          break;
        }
        j++;
      }
      tokens.push({ type: 'string', value: code.slice(i, j) });
      i = j;
      continue;
    }

    // Numbers
    if (/[0-9]/.test(ch) && (i === 0 || !/[A-Za-z0-9_$]/.test(code[i - 1]))) {
      let j = i;
      while (j < len && /[0-9._xXa-fA-F]/.test(code[j])) j++;
      tokens.push({ type: 'number', value: code.slice(i, j) });
      i = j;
      continue;
    }

    // Identifiers & keywords
    if (/[A-Za-z_$]/.test(ch)) {
      let j = i;
      while (j < len && /[A-Za-z0-9_$]/.test(code[j])) j++;
      const word = code.slice(i, j);

      let k = j;
      while (k < len && code[k] === ' ') k++;
      const followedByParen = code[k] === '(';
      const followedByColon = lang === 'json' && code[k] === ':';

      if (lang === 'json') {
        tokens.push({ type: followedByColon ? 'type' : KEYWORDS.has(word) ? 'number' : 'plain', value: word });
      } else if (KEYWORDS.has(word)) {
        tokens.push({ type: 'keyword', value: word });
      } else if (followedByParen) {
        tokens.push({ type: 'function', value: word });
      } else if (/^[A-Z][A-Za-z0-9_]*$/.test(word)) {
        tokens.push({ type: 'type', value: word });
      } else {
        tokens.push({ type: 'plain', value: word });
      }
      i = j;
      continue;
    }

    // Single punctuation / whitespace character (coalesce plain runs)
    const prev = tokens[tokens.length - 1];
    if (prev && prev.type === 'plain') {
      prev.value += ch;
    } else {
      tokens.push({ type: 'plain', value: ch });
    }
    i++;
  }

  return tokens;
}

export function CodeBlock({
  code,
  language,
  title,
  defaultWrap = false,
  className = '',
  maxHeightClass = '',
}: CodeBlockProps) {
  const [copied, setCopied] = useState(false);
  const [wrap, setWrap] = useState(defaultWrap);

  const normalizedCode = useMemo(() => code.replace(/\r\n/g, '\n').replace(/\n+$/, ''), [code]);
  const lang = useMemo(() => normalizeLanguage(language, normalizedCode), [language, normalizedCode]);
  const tokens = useMemo(() => tokenizeCode(normalizedCode, lang), [normalizedCode, lang]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(normalizedCode);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = normalizedCode;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div
      className={`not-prose my-6 rounded-2xl bg-[#111214] border border-white/[0.08] overflow-hidden shadow-lg ${className}`}
    >
      {/* Header Bar */}
      <div className="flex items-center justify-between gap-3 px-4 py-2.5 sm:px-5 sm:py-3 border-b border-white/[0.06] bg-[#16171a]">
        <div className="flex items-center gap-2.5 min-w-0 text-neutral-300">
          <Code2 className="w-4 h-4 text-neutral-400 shrink-0" aria-hidden="true" />
          <span className="font-mono text-xs sm:text-[13px] tracking-tight truncate">
            {title || lang}
          </span>
          {title && lang && lang !== 'code' && (
            <span className="hidden sm:inline-block font-mono text-[11px] text-neutral-500 border border-white/10 rounded px-1.5 py-0.5 shrink-0">
              {lang}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => setWrap(prev => !prev)}
            title={wrap ? 'Disable word wrap' : 'Enable word wrap'}
            aria-label={wrap ? 'Disable word wrap' : 'Enable word wrap'}
            aria-pressed={wrap}
            className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
              wrap
                ? 'bg-white/15 text-white'
                : 'text-neutral-400 hover:text-white hover:bg-white/[0.08]'
            }`}
          >
            <WrapText className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={handleCopy}
            title={copied ? 'Copied!' : 'Copy code'}
            aria-label={copied ? 'Copied!' : 'Copy code'}
            className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
              copied
                ? 'bg-emerald-500/15 text-emerald-400'
                : 'text-neutral-400 hover:text-white hover:bg-white/[0.08]'
            }`}
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Code Body */}
      <pre
        className={`m-0 px-4 py-4 sm:px-5 sm:py-5 text-[12.5px] sm:text-[13.5px] leading-[1.7] font-mono bg-[#111214] ${
          wrap ? 'whitespace-pre-wrap break-words overflow-x-hidden' : 'whitespace-pre overflow-x-auto'
        } ${maxHeightClass}`}
      >
        <code className="bg-transparent p-0 text-inherit font-mono">
          {tokens.map((token, idx) => (
            <span key={idx} className={TOKEN_COLORS[token.type]}>
              {token.value}
            </span>
          ))}
        </code>
      </pre>
    </div>
  );
}
