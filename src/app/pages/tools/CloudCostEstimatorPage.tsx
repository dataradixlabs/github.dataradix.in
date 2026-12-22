import { useMemo } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { getToolBySlug } from '@/app/data/tools';
import { ToolLayout } from '@/app/components/tools/ToolLayout';
import { SliderNumberInput } from '@/app/components/tools/SliderNumberInput';
import { StatCard } from '@/app/components/tools/StatCard';
import { CurrencyCode, formatCurrency, useUrlState } from '@/lib/toolUtils';

const DEFAULTS = {
  requestsMillions: 20,
  storageGb: 500,
  egressGb: 1000,
  devopsHours: 12,
  currency: 'USD' as string,
};

const INR_PER_USD = 85;

export function CloudCostEstimatorPage() {
  const tool = getToolBySlug('cloud-cost-estimator')!;
  const { state, update, reset } = useUrlState(DEFAULTS);
  const currency = (state.currency === 'INR' ? 'INR' : 'USD') as CurrencyCode;

  const result = useMemo(() => {
    const mult = currency === 'INR' ? INR_PER_USD : 1;

    // Managed / Serverless estimate
    const managedComputeUsd = state.requestsMillions * 6.5;
    const managedStorageUsd = state.storageGb * 0.12;
    const managedEgressUsd = state.egressGb * 0.09;
    const managedTotalUsd = managedComputeUsd + managedStorageUsd + managedEgressUsd;

    // Self-hosted VMs / K8s estimate (cheaper compute + egress, plus ops time)
    const selfComputeUsd = Math.max(80, state.requestsMillions * 2.2);
    const selfStorageUsd = state.storageGb * 0.06;
    const selfEgressUsd = state.egressGb * 0.02;
    const selfOpsUsd = state.devopsHours * 35;
    const selfInfraOnlyUsd = selfComputeUsd + selfStorageUsd + selfEgressUsd;
    const selfTotalUsd = selfInfraOnlyUsd + selfOpsUsd;

    return {
      managedTotal: Math.round(managedTotalUsd * mult),
      selfTotal: Math.round(selfTotalUsd * mult),
      selfInfraOnly: Math.round(selfInfraOnlyUsd * mult),
      diff: Math.round((managedTotalUsd - selfTotalUsd) * mult),
      winner: managedTotalUsd <= selfTotalUsd ? 'Managed / PaaS' : 'Self-Hosted',
    };
  }, [state, currency]);

  const chartData = [
    { name: 'Managed / PaaS', Cost: result.managedTotal },
    { name: 'Self-Hosted (Infra)', Cost: result.selfInfraOnly },
    { name: 'Self-Hosted (Incl. Ops)', Cost: result.selfTotal },
  ];

  return (
    <ToolLayout
      tool={tool}
      currency={currency}
      onCurrencyChange={(c) => update('currency', c)}
      onReset={reset}
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 border border-border bg-card p-6 space-y-5">
          <SliderNumberInput
            label="Monthly Requests (Millions)"
            value={state.requestsMillions}
            onChange={(v) => update('requestsMillions', v)}
            min={1}
            max={500}
            step={1}
            suffix="M"
          />
          <SliderNumberInput
            label="Active Storage"
            value={state.storageGb}
            onChange={(v) => update('storageGb', v)}
            min={10}
            max={20000}
            step={50}
            suffix=" GB"
          />
          <SliderNumberInput
            label="Monthly Data Egress"
            value={state.egressGb}
            onChange={(v) => update('egressGb', v)}
            min={10}
            max={20000}
            step={50}
            suffix=" GB"
          />
          <SliderNumberInput
            label="Self-Hosted Ops Time / Month"
            value={state.devopsHours}
            onChange={(v) => update('devopsHours', v)}
            min={0}
            max={160}
            step={2}
            suffix=" hrs"
            hint="Valued at $35/hr"
          />
        </div>

        <div className="lg:col-span-7 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <StatCard
              label="Managed / PaaS"
              value={formatCurrency(result.managedTotal, currency)}
              subtext="Monthly total"
            />
            <StatCard
              label="Self-Hosted (Total)"
              value={formatCurrency(result.selfTotal, currency)}
              subtext={`Infra only: ${formatCurrency(result.selfInfraOnly, currency)}`}
            />
            <StatCard
              label="Recommended"
              value={result.winner}
              subtext={`Saves ${formatCurrency(Math.abs(result.diff), currency)}/mo`}
              highlight="positive"
            />
          </div>

          <div className="border border-border bg-card p-5">
            <h3 className="text-xs font-mono uppercase tracking-wider text-muted-foreground mb-4">
              Estimated Monthly Spend Comparison
            </h3>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} stroke="var(--muted-foreground)" />
                  <YAxis tick={{ fontSize: 11 }} stroke="var(--muted-foreground)" width={70} />
                  <Tooltip
                    formatter={(val: number) => [formatCurrency(val, currency), 'Monthly Cost']}
                    contentStyle={{
                      backgroundColor: 'var(--card)',
                      border: '1px solid var(--border)',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="Cost" fill="#3b82f6" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </ToolLayout>
  );
}
