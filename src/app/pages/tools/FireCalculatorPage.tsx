import { useMemo } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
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
  currentAge: 28,
  currentSavings: 1500000,
  monthlyExpense: 60000,
  monthlyInvestment: 75000,
  expectedReturn: 11,
  inflation: 6,
  swr: 3.5,
  currency: 'INR' as string,
};

export function FireCalculatorPage() {
  const tool = getToolBySlug('fire-calculator')!;
  const { state, update, reset } = useUrlState(DEFAULTS);
  const currency = (state.currency === 'USD' ? 'USD' : 'INR') as CurrencyCode;
  const symbol = currency === 'INR' ? '₹' : '$';

  const result = useMemo(() => {
    const annualExpense = state.monthlyExpense * 12;
    const regularTarget = annualExpense * (100 / Math.max(1, state.swr));
    const leanTarget = regularTarget * 0.75;
    const fatTarget = regularTarget * 1.5;

    // Work in real (today's purchasing power) terms
    const realAnnualReturn = (1 + state.expectedReturn / 100) / (1 + state.inflation / 100) - 1;
    const realMonthlyReturn = Math.pow(1 + realAnnualReturn, 1 / 12) - 1;

    let balance = state.currentSavings;
    let fiAge: number | null = balance >= regularTarget ? state.currentAge : null;
    const data: { age: string; corpus: number }[] = [
      { age: `Age ${state.currentAge}`, corpus: Math.round(balance) },
    ];

    for (let y = 1; y <= 40; y++) {
      for (let m = 1; m <= 12; m++) {
        balance = (balance + state.monthlyInvestment) * (1 + realMonthlyReturn);
      }
      const age = state.currentAge + y;
      if (fiAge === null && balance >= regularTarget) fiAge = age;
      data.push({ age: `Age ${age}`, corpus: Math.round(balance) });
    }

    return {
      regularTarget: Math.round(regularTarget),
      leanTarget: Math.round(leanTarget),
      fatTarget: Math.round(fatTarget),
      fiAge,
      yearsToFi: fiAge !== null ? fiAge - state.currentAge : null,
      data,
    };
  }, [state]);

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
            label="Current Age"
            value={state.currentAge}
            onChange={(v) => update('currentAge', v)}
            min={18}
            max={65}
            step={1}
            suffix=" yrs"
          />
          <SliderNumberInput
            label="Current Invested Corpus"
            value={state.currentSavings}
            onChange={(v) => update('currentSavings', v)}
            min={0}
            max={currency === 'INR' ? 50000000 : 2000000}
            step={currency === 'INR' ? 100000 : 5000}
            prefix={symbol}
          />
          <SliderNumberInput
            label="Monthly Expenses (Today)"
            value={state.monthlyExpense}
            onChange={(v) => update('monthlyExpense', v)}
            min={currency === 'INR' ? 15000 : 500}
            max={currency === 'INR' ? 500000 : 20000}
            step={currency === 'INR' ? 5000 : 250}
            prefix={symbol}
          />
          <SliderNumberInput
            label="Monthly Investment"
            value={state.monthlyInvestment}
            onChange={(v) => update('monthlyInvestment', v)}
            min={currency === 'INR' ? 5000 : 250}
            max={currency === 'INR' ? 1000000 : 30000}
            step={currency === 'INR' ? 5000 : 250}
            prefix={symbol}
          />
          <SliderNumberInput
            label="Expected Nominal Return"
            value={state.expectedReturn}
            onChange={(v) => update('expectedReturn', v)}
            min={4}
            max={18}
            step={0.5}
            suffix="%"
          />
          <SliderNumberInput
            label="Inflation Rate"
            value={state.inflation}
            onChange={(v) => update('inflation', v)}
            min={2}
            max={12}
            step={0.5}
            suffix="%"
          />
          <SliderNumberInput
            label="Safe Withdrawal Rate (SWR)"
            value={state.swr}
            onChange={(v) => update('swr', v)}
            min={2.5}
            max={5}
            step={0.25}
            suffix="%"
            hint="3–3.5% suggested in India"
          />
        </div>

        <div className="lg:col-span-7 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <StatCard
              label="Regular FIRE Target"
              value={formatCompactCurrency(result.regularTarget, currency)}
              subtext={`Lean: ${formatCompactCurrency(result.leanTarget, currency)}`}
              highlight="primary"
            />
            <StatCard
              label="Fat FIRE Target (1.5×)"
              value={formatCompactCurrency(result.fatTarget, currency)}
              subtext="With extra lifestyle buffer"
            />
            <StatCard
              label="Estimated FIRE Age"
              value={result.fiAge !== null ? `Age ${result.fiAge}` : '40+ yrs'}
              subtext={result.yearsToFi !== null ? `In ${result.yearsToFi} years` : 'Increase savings rate'}
              highlight={result.fiAge !== null ? 'positive' : 'warning'}
            />
          </div>

          <div className="border border-border bg-card p-5">
            <h3 className="text-xs font-mono uppercase tracking-wider text-muted-foreground mb-4">
              Real Corpus Trajectory (in Today’s Money)
            </h3>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={result.data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis dataKey="age" tick={{ fontSize: 11 }} stroke="var(--muted-foreground)" />
                  <YAxis
                    tickFormatter={(v) => formatCompactCurrency(v, currency)}
                    tick={{ fontSize: 11 }}
                    stroke="var(--muted-foreground)"
                    width={78}
                  />
                  <Tooltip
                    formatter={(val: number) => [formatCurrency(val, currency), 'Real Corpus']}
                    contentStyle={{
                      backgroundColor: 'var(--card)',
                      border: '1px solid var(--border)',
                      fontSize: '12px',
                    }}
                  />
                  <ReferenceLine
                    y={result.regularTarget}
                    stroke="#10b981"
                    strokeDasharray="4 4"
                    label={{ value: 'FIRE Target', fill: '#10b981', fontSize: 11, position: 'insideTopRight' }}
                  />
                  <Line type="monotone" dataKey="corpus" stroke="#3b82f6" strokeWidth={2.5} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </ToolLayout>
  );
}
