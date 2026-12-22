import { useMemo, useState } from 'react';
import { getToolBySlug } from '@/app/data/tools';
import { ToolLayout } from '@/app/components/tools/ToolLayout';
import { StatCard } from '@/app/components/tools/StatCard';
import { CurrencyCode, formatCompactCurrency, useUrlState } from '@/lib/toolUtils';

const DEFAULTS = {
  platform: 'web' as string,
  complexity: 'medium' as string,
  teamRegion: 'india' as string,
  currency: 'INR' as string,
};

const FEATURES = [
  { id: 'auth', label: 'Auth & User Roles', weeks: 1.5 },
  { id: 'payments', label: 'Payments / Subscriptions', weeks: 2 },
  { id: 'admin', label: 'Admin Dashboard & Analytics', weeks: 2.5 },
  { id: 'ai', label: 'AI / LLM Integration', weeks: 3 },
  { id: 'realtime', label: 'Realtime Chat / Notifications', weeks: 2 },
  { id: 'api', label: 'Third-Party API / CRM Sync', weeks: 1.5 },
];

const INR_PER_USD = 85;

export function MvpCostEstimatorPage() {
  const tool = getToolBySlug('mvp-cost-estimator')!;
  const { state, update, reset } = useUrlState(DEFAULTS);
  const [selectedFeatures, setSelectedFeatures] = useState<string[]>(['auth', 'admin']);
  const currency = (state.currency === 'USD' ? 'USD' : 'INR') as CurrencyCode;

  const toggleFeature = (id: string) => {
    setSelectedFeatures((prev) =>
      prev.includes(id) ? prev.filter((f) => f !== id) : [...prev, id]
    );
  };

  const result = useMemo(() => {
    const platformWeeks: Record<string, number> = { web: 6, mobile: 8, both: 12 };
    const complexityMult: Record<string, number> = { lean: 0.8, medium: 1.0, enterprise: 1.5 };
    const weeklyRateUsd: Record<string, number> = { india: 2800, hybrid: 5000, us: 9500 };

    const featureWeeks = FEATURES.filter((f) => selectedFeatures.includes(f.id)).reduce(
      (sum, f) => sum + f.weeks,
      0
    );

    const totalWeeks = Math.round(
      ((platformWeeks[state.platform] ?? 6) + featureWeeks) * (complexityMult[state.complexity] ?? 1)
    );

    const baseCostUsd = totalWeeks * (weeklyRateUsd[state.teamRegion] ?? 2800);
    const mult = currency === 'INR' ? INR_PER_USD : 1;
    const low = Math.round(baseCostUsd * 0.85 * mult);
    const high = Math.round(baseCostUsd * 1.2 * mult);

    return { totalWeeks, low, high, months: (totalWeeks / 4.3).toFixed(1) };
  }, [state, selectedFeatures, currency]);

  return (
    <ToolLayout
      tool={tool}
      currency={currency}
      onCurrencyChange={(c) => update('currency', c)}
      onReset={reset}
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 border border-border bg-card p-6 space-y-6">
          <div>
            <p className="text-xs font-mono uppercase text-muted-foreground mb-2.5">Platform</p>
            <div className="grid grid-cols-3 gap-2">
              {[
                ['web', 'Web App'],
                ['mobile', 'Mobile App'],
                ['both', 'Web + Mobile'],
              ].map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => update('platform', id)}
                  className={`px-3 py-2.5 text-xs font-mono border transition-colors ${
                    state.platform === id
                      ? 'bg-foreground text-background border-foreground'
                      : 'bg-background text-muted-foreground border-border hover:text-foreground'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-xs font-mono uppercase text-muted-foreground mb-2.5">Scope & Polish</p>
            <div className="grid grid-cols-3 gap-2">
              {[
                ['lean', 'Lean MVP'],
                ['medium', 'Standard'],
                ['enterprise', 'Enterprise'],
              ].map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => update('complexity', id)}
                  className={`px-3 py-2.5 text-xs font-mono border transition-colors ${
                    state.complexity === id
                      ? 'bg-foreground text-background border-foreground'
                      : 'bg-background text-muted-foreground border-border hover:text-foreground'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-xs font-mono uppercase text-muted-foreground mb-2.5">Team Model</p>
            <div className="grid grid-cols-3 gap-2">
              {[
                ['india', 'India Agency'],
                ['hybrid', 'Hybrid Pod'],
                ['us', 'US / EU'],
              ].map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => update('teamRegion', id)}
                  className={`px-3 py-2.5 text-xs font-mono border transition-colors ${
                    state.teamRegion === id
                      ? 'bg-foreground text-background border-foreground'
                      : 'bg-background text-muted-foreground border-border hover:text-foreground'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-xs font-mono uppercase text-muted-foreground mb-2.5">Feature Modules</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {FEATURES.map((f) => {
                const active = selectedFeatures.includes(f.id);
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => toggleFeature(f.id)}
                    className={`px-3 py-2 text-left text-xs border transition-colors flex items-center justify-between ${
                      active
                        ? 'border-primary bg-primary/10 text-foreground'
                        : 'border-border bg-background text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    <span>{f.label}</span>
                    <span className="font-mono text-[10px]">+{f.weeks}w</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="lg:col-span-6 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <StatCard
              label="Estimated Budget Band"
              value={`${formatCompactCurrency(result.low, currency)} – ${formatCompactCurrency(result.high, currency)}`}
              subtext="Indicative planning range"
              highlight="primary"
            />
            <StatCard
              label="Estimated Timeline"
              value={`${result.totalWeeks} weeks`}
              subtext={`~${result.months} months to launch`}
              highlight="positive"
            />
          </div>

          <div className="border border-border bg-card p-6 text-sm text-muted-foreground space-y-3 leading-relaxed">
            <p className="text-foreground font-medium">What’s typically included</p>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>Product discovery, wireframes, and responsive UI/UX design</li>
              <li>Full-stack engineering, automated tests, and CI/CD setup</li>
              <li>Cloud deployment, monitoring, and handover documentation</li>
            </ul>
          </div>
        </div>
      </div>
    </ToolLayout>
  );
}
