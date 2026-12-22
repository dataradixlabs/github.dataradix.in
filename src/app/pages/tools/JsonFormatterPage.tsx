import { useMemo, useState } from 'react';
import { Copy, Check, Sparkles, Minimize2, ArrowLeftRight } from 'lucide-react';
import { getToolBySlug } from '@/app/data/tools';
import { ToolLayout } from '@/app/components/tools/ToolLayout';
import { copyText } from '@/lib/toolUtils';

const SAMPLE_A = `{
  "service": "dataradix-ingest",
  "version": "1.2.0",
  "kafka": {
    "brokers": 3,
    "replicationFactor": 3
  },
  "enabled": true
}`;

const SAMPLE_B = `{
  "service": "dataradix-ingest",
  "version": "1.3.0",
  "kafka": {
    "brokers": 5,
    "replicationFactor": 3
  },
  "enabled": true,
  "compression": "zstd"
}`;

export function JsonFormatterPage() {
  const tool = getToolBySlug('json-formatter')!;
  const [mode, setMode] = useState<'format' | 'diff'>('format');
  const [inputA, setInputA] = useState(SAMPLE_A);
  const [inputB, setInputB] = useState(SAMPLE_B);
  const [indent, setIndent] = useState(2);
  const [copied, setCopied] = useState(false);

  const parsedA = useMemo(() => {
    try {
      return { ok: true as const, data: JSON.parse(inputA) };
    } catch (e: any) {
      return { ok: false as const, error: e?.message || 'Invalid JSON' };
    }
  }, [inputA]);

  const parsedB = useMemo(() => {
    try {
      return { ok: true as const, data: JSON.parse(inputB) };
    } catch (e: any) {
      return { ok: false as const, error: e?.message || 'Invalid JSON' };
    }
  }, [inputB]);

  const handleFormat = () => {
    if (parsedA.ok) setInputA(JSON.stringify(parsedA.data, null, indent));
  };

  const handleMinify = () => {
    if (parsedA.ok) setInputA(JSON.stringify(parsedA.data));
  };

  const handleCopy = async () => {
    if (await copyText(inputA)) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  const diffLines = useMemo(() => {
    if (mode !== 'diff' || !parsedA.ok || !parsedB.ok) return [];
    const linesA = JSON.stringify(parsedA.data, null, 2).split('\n');
    const linesB = JSON.stringify(parsedB.data, null, 2).split('\n');
    const maxLen = Math.max(linesA.length, linesB.length);
    const out = [];
    for (let i = 0; i < maxLen; i++) {
      const a = linesA[i] ?? '';
      const b = linesB[i] ?? '';
      out.push({ line: i + 1, a, b, changed: a !== b });
    }
    return out;
  }, [mode, parsedA, parsedB]);

  return (
    <ToolLayout tool={tool}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex border border-border bg-background">
          <button
            type="button"
            onClick={() => setMode('format')}
            className={`px-4 py-2 text-xs font-mono transition-colors ${
              mode === 'format' ? 'bg-foreground text-background' : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            Format / Validate
          </button>
          <button
            type="button"
            onClick={() => setMode('diff')}
            className={`px-4 py-2 text-xs font-mono inline-flex items-center gap-1.5 transition-colors ${
              mode === 'diff' ? 'bg-foreground text-background' : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <ArrowLeftRight className="w-3.5 h-3.5" />
            Compare / Diff
          </button>
        </div>

        {mode === 'format' && (
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={indent}
              onChange={(e) => setIndent(Number(e.target.value))}
              className="px-2.5 py-1.5 text-xs font-mono border border-border bg-background"
            >
              <option value={2}>2 spaces</option>
              <option value={4}>4 spaces</option>
            </select>
            <button
              type="button"
              onClick={handleFormat}
              disabled={!parsedA.ok}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono border border-border bg-foreground text-background hover:bg-primary disabled:opacity-40"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Prettify
            </button>
            <button
              type="button"
              onClick={handleMinify}
              disabled={!parsedA.ok}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono border border-border bg-background hover:bg-secondary disabled:opacity-40"
            >
              <Minimize2 className="w-3.5 h-3.5" />
              Minify
            </button>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono border border-border bg-background hover:bg-secondary"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
        )}
      </div>

      {mode === 'format' ? (
        <div className="space-y-3">
          <div
            className={`px-4 py-2 text-xs font-mono border ${
              parsedA.ok
                ? 'border-emerald-500/30 bg-emerald-500/5 text-emerald-600 dark:text-emerald-400'
                : 'border-rose-500/30 bg-rose-500/5 text-rose-600 dark:text-rose-400'
            }`}
          >
            {parsedA.ok
              ? `✓ Valid JSON — ${inputA.length.toLocaleString()} bytes`
              : `✕ Invalid JSON — ${parsedA.error}`}
          </div>
          <textarea
            value={inputA}
            onChange={(e) => setInputA(e.target.value)}
            spellCheck={false}
            rows={18}
            className="w-full p-4 font-mono text-xs sm:text-sm border border-border bg-card focus:outline-none focus:border-foreground leading-relaxed"
            placeholder="Paste your JSON here..."
          />
        </div>
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="space-y-2">
              <p className="text-xs font-mono text-muted-foreground uppercase">JSON A (Original)</p>
              <textarea
                value={inputA}
                onChange={(e) => setInputA(e.target.value)}
                spellCheck={false}
                rows={10}
                className="w-full p-3 font-mono text-xs border border-border bg-card focus:outline-none focus:border-foreground"
              />
              {!parsedA.ok && <p className="text-xs font-mono text-rose-500">{parsedA.error}</p>}
            </div>
            <div className="space-y-2">
              <p className="text-xs font-mono text-muted-foreground uppercase">JSON B (Modified)</p>
              <textarea
                value={inputB}
                onChange={(e) => setInputB(e.target.value)}
                spellCheck={false}
                rows={10}
                className="w-full p-3 font-mono text-xs border border-border bg-card focus:outline-none focus:border-foreground"
              />
              {!parsedB.ok && <p className="text-xs font-mono text-rose-500">{parsedB.error}</p>}
            </div>
          </div>

          {diffLines.length > 0 && (
            <div className="border border-border bg-card overflow-x-auto">
              <div className="px-4 py-2 border-b border-border bg-secondary text-xs font-mono text-muted-foreground">
                Normalized Line-by-Line Diff ({diffLines.filter((d) => d.changed).length} differing lines)
              </div>
              <table className="w-full font-mono text-xs">
                <tbody>
                  {diffLines.map((d) => (
                    <tr key={d.line} className={d.changed ? 'bg-amber-500/10' : ''}>
                      <td className="px-2 py-1 text-muted-foreground border-r border-border/50 w-10 text-right select-none">
                        {d.line}
                      </td>
                      <td className="px-3 py-1 whitespace-pre w-1/2 border-r border-border/50">
                        {d.a}
                      </td>
                      <td className="px-3 py-1 whitespace-pre w-1/2">{d.b}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </ToolLayout>
  );
}
