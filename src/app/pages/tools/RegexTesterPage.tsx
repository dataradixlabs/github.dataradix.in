import { useMemo, useState } from 'react';
import { getToolBySlug } from '@/app/data/tools';
import { ToolLayout } from '@/app/components/tools/ToolLayout';

const PRESETS = [
  { label: 'Email', pattern: '[\\w.-]+@[\\w.-]+\\.[a-zA-Z]{2,}' },
  { label: 'URL', pattern: 'https?:\\/\\/[\\w.-]+(?:\\/[\\w./?%&=-]*)?' },
  { label: 'IPv4', pattern: '\\b(?:\\d{1,3}\\.){3}\\d{1,3}\\b' },
  { label: 'ISO Date', pattern: '\\b\\d{4}-\\d{2}-\\d{2}\\b' },
];

export function RegexTesterPage() {
  const tool = getToolBySlug('regex-tester')!;
  const [pattern, setPattern] = useState('([\\w.-]+)@([\\w.-]+\\.[a-zA-Z]{2,})');
  const [flags, setFlags] = useState('gi');
  const [testText, setTestText] = useState(
    'Contact info@dataradix.in or support@example.org for API access. Invalid: not-an-email.'
  );

  const toggleFlag = (f: string) => {
    setFlags((prev) => (prev.includes(f) ? prev.replace(f, '') : prev + f));
  };

  const result = useMemo(() => {
    if (!pattern) return { ok: true as const, matches: [], parts: [{ text: testText, match: false }] };
    try {
      const safeFlags = flags.includes('g') ? flags : `${flags}g`;
      const regex = new RegExp(pattern, safeFlags);
      const matches: { index: number; value: string; groups: string[] }[] = [];
      const parts: { text: string; match: boolean }[] = [];
      let lastIndex = 0;

      for (const m of testText.matchAll(regex)) {
        const start = m.index ?? 0;
        const val = m[0];
        if (val.length === 0) break;
        if (start > lastIndex) parts.push({ text: testText.slice(lastIndex, start), match: false });
        parts.push({ text: val, match: true });
        matches.push({ index: start, value: val, groups: m.slice(1) });
        lastIndex = start + val.length;
        if (matches.length > 200) break;
      }
      if (lastIndex < testText.length) parts.push({ text: testText.slice(lastIndex), match: false });

      return { ok: true as const, matches, parts };
    } catch (e: any) {
      return { ok: false as const, error: e?.message || 'Invalid regular expression' };
    }
  }, [pattern, flags, testText]);

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <div className="border border-border bg-card p-5 space-y-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex-1 flex items-center border border-border bg-background focus-within:border-foreground">
              <span className="pl-3 font-mono text-muted-foreground">/</span>
              <input
                type="text"
                value={pattern}
                onChange={(e) => setPattern(e.target.value)}
                className="flex-1 px-2 py-2 font-mono text-sm bg-transparent focus:outline-none"
                placeholder="Enter regex pattern..."
              />
              <span className="pr-3 font-mono text-muted-foreground">/{flags}</span>
            </div>

            <div className="flex items-center gap-1.5">
              {['g', 'i', 'm', 's'].map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => toggleFlag(f)}
                  className={`w-9 h-9 font-mono text-xs border transition-colors ${
                    flags.includes(f)
                      ? 'bg-foreground text-background border-foreground'
                      : 'bg-background text-muted-foreground border-border hover:text-foreground'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-mono text-muted-foreground uppercase">Presets:</span>
            {PRESETS.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => setPattern(p.pattern)}
                className="px-2.5 py-1 text-xs font-mono border border-border bg-secondary hover:border-foreground transition-colors"
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-xs font-mono uppercase text-muted-foreground">Test String</label>
            <textarea
              value={testText}
              onChange={(e) => setTestText(e.target.value)}
              rows={8}
              className="w-full p-4 font-mono text-sm border border-border bg-card focus:outline-none focus:border-foreground"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-mono uppercase text-muted-foreground">
              Live Highlight ({result.ok ? `${result.matches.length} matches` : 'Error'})
            </label>
            <div className="p-4 border border-border bg-card min-h-[212px] font-mono text-sm whitespace-pre-wrap break-words leading-relaxed">
              {!result.ok ? (
                <span className="text-rose-500">{result.error}</span>
              ) : (
                result.parts.map((part, idx) =>
                  part.match ? (
                    <mark
                      key={idx}
                      className="bg-emerald-500/25 text-foreground px-0.5 border-b border-emerald-500"
                    >
                      {part.text}
                    </mark>
                  ) : (
                    <span key={idx}>{part.text}</span>
                  )
                )
              )}
            </div>
          </div>
        </div>

        {result.ok && result.matches.length > 0 && (
          <div className="border border-border bg-card overflow-x-auto">
            <table className="w-full text-xs font-mono">
              <thead className="bg-secondary border-b border-border">
                <tr>
                  <th className="px-4 py-2 text-left text-muted-foreground">#</th>
                  <th className="px-4 py-2 text-left text-muted-foreground">Index</th>
                  <th className="px-4 py-2 text-left text-muted-foreground">Match</th>
                  <th className="px-4 py-2 text-left text-muted-foreground">Capture Groups</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/50">
                {result.matches.map((m, i) => (
                  <tr key={i}>
                    <td className="px-4 py-2 text-muted-foreground">{i + 1}</td>
                    <td className="px-4 py-2 text-muted-foreground">{m.index}</td>
                    <td className="px-4 py-2 text-foreground">{m.value}</td>
                    <td className="px-4 py-2 text-muted-foreground">
                      {m.groups.length > 0 ? m.groups.map((g, gi) => `$${gi + 1}: ${g}`).join(' | ') : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </ToolLayout>
  );
}
