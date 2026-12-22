interface StatCardProps {
  label: string;
  value: string;
  subtext?: string;
  highlight?: 'default' | 'primary' | 'positive' | 'warning';
}

export function StatCard({ label, value, subtext, highlight = 'default' }: StatCardProps) {
  const accentClasses = {
    default: 'border-border bg-card',
    primary: 'border-primary/40 bg-primary/5',
    positive: 'border-emerald-500/40 bg-emerald-500/5',
    warning: 'border-amber-500/40 bg-amber-500/5',
  };

  const valueClasses = {
    default: 'text-foreground',
    primary: 'text-primary',
    positive: 'text-emerald-600 dark:text-emerald-400',
    warning: 'text-amber-600 dark:text-amber-400',
  };

  return (
    <div className={`border p-4 transition-colors ${accentClasses[highlight]}`}>
      <p className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground mb-1.5">
        {label}
      </p>
      <p className={`text-xl sm:text-2xl font-mono font-bold tabular-nums tracking-tight ${valueClasses[highlight]}`}>
        {value}
      </p>
      {subtext && <p className="text-xs text-muted-foreground mt-1">{subtext}</p>}
    </div>
  );
}
