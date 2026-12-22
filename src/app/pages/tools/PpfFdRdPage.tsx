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
import {
  CurrencyCode,
  formatCompactCurrency,
  formatCurrency,
  useUrlState,
} from '@/lib/toolUtils';

const DEFAULTS = {
  annualAmount: 150000,
  years: 15,
  ppfRate: 7.1,
  fdRate: 7.0,
  rdRate: 6.8,
  npsRate: 10.0,
  taxSlab: 30,
  currency: 'INR' as string,
};

export function PpfFdRdPage() {
  const tool = getToolBySlug('ppf-fd-rd-calculator')!;
  const { state, update, reset } = useUrlState(DEFAULTS);
  const currency = (state.currency === 'USD' ? 'USD' : 'INR') as CurrencyCode;
  const symbol = currency === 'INR' ? '₹' : '$';

  const result = useMemo(() => {
    const years = Math.max(1, Math.round(state.years));
    const totalInvested = state.annualAmount * years;
    const taxFactor = 1 - state.taxSlab / 100;

    // PPF: annual compounding, EEE tax-free
    let ppf = 0;
    for (let y = 0; y < years; y++) {
      ppf = (ppf + state.annualAmount) * (1 + state.ppfRate / 100);
    }

    // NPS: annual contributions compounded annually
    let nps = 0;
    for (let y = 0; y < years; y++) {
      nps = (nps + state.annualAmount) * (1 + state.npsRate / 100);
    }

    // Equivalent FD (lumpsum of totalInvested? No—fair comparison is each year's deposit compounding to end)
    let fdGross = 0;
    const fdQ = state.fdRate / 100 / 4;
    for (let y = 0; y < years; y++) {
      const yrsRemaining = years - y;
      fdGross += state.annualAmount * Math.pow(1 + fdQ, yrsRemaining * 4);
    }
    const fdInterest = Math.max(0, fdGross - totalInvested);
    const fdPostTax = totalInvested + fdInterest * taxFactor;

    // RD: monthly deposit (annualAmount / 12), quarterly compounding approximation
    const monthly = state.annualAmount / 12;
    const months = years * 12;
    const rdMonthlyRate = Math.pow(1 + state.rdRate / 100 / 4, 1 / 3) - 1;
    let rdGross = 0;
    for (let m = 0; m < months; m++) {
      rdGross = (rdGross + monthly) * (1 + rdMonthlyRate);
    }
    const rdInterest = Math.max(0, rdGross - totalInvested);
    const rdPostTax = totalInvested + rdInterest * taxFactor;

    return {
      totalInvested,
      ppf: Math.round(ppf),
      nps: Math.round(nps),
      fdGross: Math.round(fdGross),
      fdPostTax: Math.round(fdPostTax),
      rdGross: Math.round(rdGross),
      rdPostTax: Math.round(rdPostTax),
    };
  }, [state]);

  const chartData = [
    { name: 'PPF (Tax-Free)', Value: result.ppf },
    { name: 'FD (Post-Tax)', Value: result.fdPostTax },
    { name: 'RD (Post-Tax)', Value: result.rdPostTax },
    { name: 'NPS (Est.)', Value: result.nps },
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
            label="Annual Investment"
            value={state.annualAmount}
            onChange={(v) => update('annualAmount', v)}
            min={currency === 'INR' ? 12000 : 500}
            max={currency === 'INR' ? 500000 : 50000}
            step={currency === 'INR' ? 6000 : 500}
            prefix={symbol}
            hint={`(${formatCurrency(Math.round(state.annualAmount / 12), currency)}/mo)`}
          />
          <SliderNumberInput
            label="Tenure"
            value={state.years}
            onChange={(v) => update('years', v)}
            min={5}
            max={35}
            step={1}
            suffix=" yrs"
          />
          <SliderNumberInput
            label="PPF Interest Rate"
            value={state.ppfRate}
            onChange={(v) => update('ppfRate', v)}
            min={4}
            max={10}
            step={0.1}
            suffix="%"
          />
          <SliderNumberInput
            label="FD Interest Rate"
            value={state.fdRate}
            onChange={(v) => update('fdRate', v)}
            min={3}
            max={11}
            step={0.1}
            suffix="%"
          />
          <SliderNumberInput
            label="RD Interest Rate"
            value={state.rdRate}
            onChange={(v) => update('rdRate', v)}
            min={3}
            max={11}
            step={0.1}
            suffix="%"
          />
          <SliderNumberInput
            label="NPS Expected Return"
            value={state.npsRate}
            onChange={(v) => update('npsRate', v)}
            min={6}
            max={15}
            step={0.25}
            suffix="%"
          />
          <SliderNumberInput
            label="Income Tax Slab (for FD/RD)"
            value={state.taxSlab}
            onChange={(v) => update('taxSlab', v)}
            min={0}
            max={30}
            step={5}
            suffix="%"
          />
        </div>

        <div className="lg:col-span-7 space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <StatCard label="Invested" value={formatCompactCurrency(result.totalInvested, currency)} />
            <StatCard
              label="PPF (EEE)"
              value={formatCompactCurrency(result.ppf, currency)}
              subtext="Tax-free maturity"
              highlight="positive"
            />
            <StatCard
              label="FD Post-Tax"
              value={formatCompactCurrency(result.fdPostTax, currency)}
              subtext={`Pre-tax: ${formatCompactCurrency(result.fdGross, currency)}`}
            />
            <StatCard
              label="RD Post-Tax"
              value={formatCompactCurrency(result.rdPostTax, currency)}
              subtext={`Pre-tax: ${formatCompactCurrency(result.rdGross, currency)}`}
            />
          </div>

          <div className="border border-border bg-card p-5">
            <h3 className="text-xs font-mono uppercase tracking-wider text-muted-foreground mb-4">
              Maturity Comparison (After Tax Where Applicable)
            </h3>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} stroke="var(--muted-foreground)" />
                  <YAxis
                    tickFormatter={(v) => formatCompactCurrency(v, currency)}
                    tick={{ fontSize: 11 }}
                    stroke="var(--muted-foreground)"
                    width={78}
                  />
                  <Tooltip
                    formatter={(val: number) => [formatCurrency(val, currency), 'Maturity Value']}
                    contentStyle={{
                      backgroundColor: 'var(--card)',
                      border: '1px solid var(--border)',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="Value" fill="#3b82f6" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </ToolLayout>
  );
}
