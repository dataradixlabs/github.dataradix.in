import { useMemo } from 'react';
import {
  AreaChart,
  Area,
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
import { BreakdownTable } from '@/app/components/tools/BreakdownTable';
import {
  CurrencyCode,
  formatCompactCurrency,
  formatCurrency,
  useUrlState,
} from '@/lib/toolUtils';

const DEFAULTS = {
  corpus: 10000000,
  withdrawal: 50000,
  rate: 8,
  years: 25,
  annualIncrease: 0,
  currency: 'INR' as string,
};

export function SwpCalculatorPage() {
  const tool = getToolBySlug('swp-calculator')!;
  const { state, update, reset } = useUrlState(DEFAULTS);
  const currency = (state.currency === 'USD' ? 'USD' : 'INR') as CurrencyCode;
  const symbol = currency === 'INR' ? '₹' : '$';

  const result = useMemo(() => {
    const monthlyRate = state.rate / 12 / 100;
    const totalYears = Math.max(1, Math.round(state.years));
    let balance = state.corpus;
    let totalWithdrawn = 0;
    let currentWithdrawal = state.withdrawal;
    let depletedYear: number | null = null;
    const yearly = [];

    for (let y = 1; y <= totalYears; y++) {
      if (y > 1 && state.annualIncrease > 0) {
        currentWithdrawal = currentWithdrawal * (1 + state.annualIncrease / 100);
      }

      let yearWithdrawn = 0;
      let yearInterest = 0;
      for (let m = 1; m <= 12; m++) {
        if (balance <= 0) break;
        const interest = balance * monthlyRate;
        yearInterest += interest;
        balance += interest;
        const take = Math.min(balance, currentWithdrawal);
        balance -= take;
        yearWithdrawn += take;
        totalWithdrawn += take;
        if (balance <= 0 && depletedYear === null) {
          depletedYear = y;
        }
      }

      yearly.push({
        year: `Yr ${y}`,
        monthlyWithdrawal: Math.round(currentWithdrawal),
        withdrawn: Math.round(yearWithdrawn),
        interest: Math.round(yearInterest),
        balance: Math.max(0, Math.round(balance)),
      });
    }

    return {
      totalWithdrawn: Math.round(totalWithdrawn),
      finalBalance: Math.max(0, Math.round(balance)),
      depletedYear,
      yearly,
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
        <div className="lg:col-span-5 border border-border bg-card p-6 space-y-6">
          <SliderNumberInput
            label="Starting Corpus"
            value={state.corpus}
            onChange={(v) => update('corpus', v)}
            min={currency === 'INR' ? 500000 : 10000}
            max={currency === 'INR' ? 100000000 : 5000000}
            step={currency === 'INR' ? 100000 : 10000}
            prefix={symbol}
          />
          <SliderNumberInput
            label="Monthly Withdrawal"
            value={state.withdrawal}
            onChange={(v) => update('withdrawal', v)}
            min={currency === 'INR' ? 5000 : 100}
            max={currency === 'INR' ? 1000000 : 30000}
            step={currency === 'INR' ? 1000 : 100}
            prefix={symbol}
          />
          <SliderNumberInput
            label="Expected Annual Return"
            value={state.rate}
            onChange={(v) => update('rate', v)}
            min={1}
            max={20}
            step={0.5}
            suffix="%"
          />
          <SliderNumberInput
            label="Duration"
            value={state.years}
            onChange={(v) => update('years', v)}
            min={1}
            max={45}
            step={1}
            suffix=" yrs"
          />
          <SliderNumberInput
            label="Annual Withdrawal Increase"
            value={state.annualIncrease}
            onChange={(v) => update('annualIncrease', v)}
            min={0}
            max={12}
            step={0.5}
            suffix="%"
            hint="Match inflation"
          />
        </div>

        <div className="lg:col-span-7 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <StatCard
              label="Total Withdrawn"
              value={formatCompactCurrency(result.totalWithdrawn, currency)}
              subtext={`Over ${state.years} years`}
              highlight="primary"
            />
            <StatCard
              label="Final Balance"
              value={formatCompactCurrency(result.finalBalance, currency)}
              subtext={result.depletedYear ? `Depleted in Year ${result.depletedYear}` : 'Corpus remains sustainable'}
              highlight={result.depletedYear ? 'warning' : 'positive'}
            />
            <StatCard
              label="Initial Withdrawal Rate"
              value={`${(((state.withdrawal * 12) / Math.max(1, state.corpus)) * 100).toFixed(2)}%`}
              subtext="Annualized % of corpus"
            />
          </div>

          <div className="border border-border bg-card p-5">
            <h3 className="text-xs font-mono uppercase tracking-wider text-muted-foreground mb-4">
              Remaining Corpus Balance
            </h3>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={result.yearly} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis dataKey="year" tick={{ fontSize: 11 }} stroke="var(--muted-foreground)" />
                  <YAxis
                    tickFormatter={(v) => formatCompactCurrency(v, currency)}
                    tick={{ fontSize: 11 }}
                    stroke="var(--muted-foreground)"
                    width={78}
                  />
                  <Tooltip
                    formatter={(val: number) => [formatCurrency(val, currency), 'Ending Balance']}
                    contentStyle={{
                      backgroundColor: 'var(--card)',
                      border: '1px solid var(--border)',
                      fontSize: '12px',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="balance"
                    stroke={result.depletedYear ? '#f59e0b' : '#10b981'}
                    fill={result.depletedYear ? '#f59e0b' : '#10b981'}
                    fillOpacity={0.18}
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      <BreakdownTable
        title="Year-by-Year SWP Schedule"
        filename="swp-schedule.csv"
        headers={['Year', 'Monthly Withdrawal', 'Total Withdrawn', 'Interest Earned', 'Ending Balance']}
        rows={result.yearly.map((r) => [
          r.year,
          formatCurrency(r.monthlyWithdrawal, currency),
          formatCurrency(r.withdrawn, currency),
          formatCurrency(r.interest, currency),
          formatCurrency(r.balance, currency),
        ])}
      />
    </ToolLayout>
  );
}
