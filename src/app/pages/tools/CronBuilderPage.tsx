import { useMemo, useState } from 'react';
import { getToolBySlug } from '@/app/data/tools';
import { ToolLayout } from '@/app/components/tools/ToolLayout';

const PRESETS = [
  { label: 'Every 5 min', expr: '*/5 * * * *' },
  { label: 'Hourly', expr: '0 * * * *' },
  { label: 'Daily 9 AM', expr: '0 9 * * *' },
  { label: 'Weekdays 9 AM', expr: '0 9 * * 1-5' },
  { label: 'Monthly 1st', expr: '0 0 1 * *' },
];

function fieldMatches(expr: string, val: number, min: number, max: number): boolean {
  if (expr === '*') return true;
  return expr.split(',').some((part) => {
    if (part.startsWith('*/')) {
      const step = Number(part.slice(2));
      return step > 0 && (val - min) % step === 0;
    }
    if (part.includes('-')) {
      const [a, b] = part.split('-').map(Number);
      return Number.isFinite(a) && Number.isFinite(b) && val >= a && val <= b;
    }
    const n = Number(part);
    return Number.isFinite(n) && n >= min && n <= max && val === n;
  });
}

function getNextRuns(expr: string, count = 5): Date[] {
  const parts = expr.trim().split(/\s+/);
  if (parts.length !== 5) return [];
  const [minF, hourF, domF, monF, dowF] = parts;
  const runs: Date[] = [];
  const cursor = new Date();
  cursor.setSeconds(0, 0);
  cursor.setMinutes(cursor.getMinutes() + 1);

  for (let i = 0; i < 60 * 24 * 60 && runs.length < count; i++) {
    const matches =
      fieldMatches(minF, cursor.getMinutes(), 0, 59) &&
      fieldMatches(hourF, cursor.getHours(), 0, 23) &&
      fieldMatches(domF, cursor.getDate(), 1, 31) &&
      fieldMatches(monF, cursor.getMonth() + 1, 1, 12) &&
      fieldMatches(dowF, cursor.getDay(), 0, 6);
    if (matches) runs.push(new Date(cursor));
    cursor.setMinutes(cursor.getMinutes() + 1);
  }
  return runs;
}

function describeCron(expr: string): string {
  const parts = expr.trim().split(/\s+/);
  if (parts.length !== 5) return 'Expected exactly 5 space-separated fields: minute hour day month weekday.';
  const [m, h, dom, mon, dow] = parts;
  const pieces = [];
  pieces.push(m === '*' ? 'every minute' : m.startsWith('*/') ? `every ${m.slice(2)} minutes` : `at minute ${m}`);
  pieces.push(h === '*' ? 'of every hour' : h.startsWith('*/') ? `every ${h.slice(2)} hours` : `past hour ${h}`);
  if (dom !== '*') pieces.push(`on day ${dom} of the month`);
  if (mon !== '*') pieces.push(`in month ${mon}`);
  if (dow !== '*') pieces.push(`on weekday ${dow} (0=Sun)`);
  return `Runs ${pieces.join(' ')}.`;
}

export function CronBuilderPage() {
  const tool = getToolBySlug('cron-builder')!;
  const [expr, setExpr] = useState('0 9 * * 1-5');

  const parts = expr.trim().split(/\s+/);
  const updatePart = (idx: number, val: string) => {
    const next = [...parts];
    while (next.length < 5) next.push('*');
    next[idx] = val || '*';
    setExpr(next.join(' '));
  };

  const description = useMemo(() => describeCron(expr), [expr]);
  const nextRuns = useMemo(() => getNextRuns(expr, 5), [expr]);

  const fieldLabels = ['Minute (0-59)', 'Hour (0-23)', 'Day (1-31)', 'Month (1-12)', 'Weekday (0-6)'];

  return (
    <ToolLayout tool={tool}>
      <div className="border border-border bg-card p-6 space-y-6">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-mono text-muted-foreground uppercase">Presets:</span>
          {PRESETS.map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={() => setExpr(p.expr)}
              className="px-3 py-1.5 text-xs font-mono border border-border bg-secondary hover:border-foreground transition-colors"
            >
              {p.label}
            </button>
          ))}
        </div>

        <input
          type="text"
          value={expr}
          onChange={(e) => setExpr(e.target.value)}
          className="w-full p-4 text-center text-2xl sm:text-3xl font-mono font-bold tracking-widest border border-border bg-background focus:outline-none focus:border-foreground"
        />

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {fieldLabels.map((label, idx) => (
            <div key={label} className="space-y-1.5">
              <label className="text-[11px] font-mono text-muted-foreground block">{label}</label>
              <input
                type="text"
                value={parts[idx] ?? '*'}
                onChange={(e) => updatePart(idx, e.target.value)}
                className="w-full px-3 py-2 font-mono text-sm border border-border bg-background text-center focus:outline-none focus:border-foreground"
              />
            </div>
          ))}
        </div>

        <div className="p-4 border border-primary/30 bg-primary/5 text-sm font-medium text-foreground">
          {description}
        </div>
      </div>

      <div className="border border-border bg-card p-6">
        <h3 className="text-xs font-mono uppercase tracking-wider text-muted-foreground mb-4">
          Next 5 Scheduled Runs (Local Time)
        </h3>
        {nextRuns.length === 0 ? (
          <p className="text-sm text-muted-foreground">No upcoming runs found within the next 60 days.</p>
        ) : (
          <ul className="divide-y divide-border/60 font-mono text-sm">
            {nextRuns.map((d, i) => (
              <li key={i} className="py-2.5 flex items-center justify-between">
                <span className="text-muted-foreground text-xs">#{i + 1}</span>
                <span className="text-foreground">{d.toLocaleString()}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </ToolLayout>
  );
}
