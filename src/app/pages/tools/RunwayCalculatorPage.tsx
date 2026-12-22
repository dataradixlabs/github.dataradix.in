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
  cashOnHand: 20000000,
  monthlyRevenue: 400000,
  revenueGrowth: 10,
  monthlyExpenses: 1800000,
  currency: 'INR' as string,
};

export function RunwayCalculatorPage() {
  const tool = getToolBySlug('runway-calculator')!;
  const { state, update, reset } = useUrlState(DEFAULTS);
  const currency = (state.currency === 'USD' ? 'USD' : 'INR') as CurrencyCode;
  const symbol = currency === 'INR' ? '₹' : '$';

  const result = useMemo(() => {
    let cash = state.cashOnHand;
    let rev = state.monthlyRevenue;
    let zeroCashMonth: number | null = null;
    let breakEvenMonth: number | null = rev >= state.monthlyExpenses ? 0 : null;
    const months = [];

    for (let m = 1; m <= 48; m++) {
      const net = rev - state.monthlyExpenses;
      cash += net;
      if (breakEvenMonth === null && rev >= state.monthlyExpenses) breakEvenMonth = m;
      if (zeroCashMonth === null && cash <= 0) zeroCashMonth = m;

      months.push({
        month: `M${m}`,
        revenue: Math.round(rev),
        expenses: Math.round(state.monthlyExpenses),
        netBurn: Math.round(net),
        cash: Math.max(0, Math.round(cash)),
      });

      rev = rev * (1 + state.revenueGrowth / 100);
      if (cash <= 0 && m >= 12) break;
    }

    const initialNetBurn = Math.max(0, state.monthlyExpenses - state.monthlyRevenue);
    const zeroCashDate =
      zeroCashMonth !== null
        ? new Date(new Date().setMonth(new Date().getMonth() + zeroCashMonth)).toLocaleDateString(
            'en-IN',
            { month: 'short', year: 'numeric' }
          )
        : null;

    return {
      initialNetBurn,
      zeroCashMonth,
      zeroCashDate,
      breakEvenMonth,
      months,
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
            label="Cash in Bank"
            value={state.cashOnHand}
            onChange={(v) => update('cashOnHand', v)}
            min={currency === 'INR' ? 500000 : 10000}
            max={currency === 'INR' ? 200000000 : 10000000}
            step={currency === 'INR' ? 500000 : 10000}
            prefix={symbol}
          />
          <SliderNumberInput
            label="Current Monthly Expenses"
            value={state.monthlyExpenses}
            onChange={(v) => update('monthlyExpenses', v)}
            min={currency === 'INR' ? 50000 : 1000}
            max={currency === 'INR' ? 20000000 : 500000}
            step={currency === 'INR' ? 50000 : 1000}
            prefix={symbol}
          />
          <SliderNumberInput
            label="Current Monthly Revenue"
            value={state.monthlyRevenue}
            onChange={(v) => update('monthlyRevenue', v)}
            min={0}
            max={currency === 'INR' ? 20000000 : 500000}
            step={currency === 'INR' ? 25000 : 1000}
            prefix={symbol}
          />
          <SliderNumberInput
            label="Monthly Revenue Growth"
            value={state.revenueGrowth}
            onChange={(v) => update('revenueGrowth', v)}
            min={0}
            max={35}
            step={1}
            suffix="%"
          />
        </div>

        <div className="lg:col-span-7 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <StatCard
              label="Cash Runway"
              value={result.zeroCashMonth !== null ? `${result.zeroCashMonth} mo` : '48+ mo'}
              subtext={result.zeroCashDate ? `Zero cash: ${result.zeroCashDate}` : 'Default-alive trajectory'}
              highlight={
                result.zeroCashMonth !== null && result.zeroCashMonth < 12 ? 'warning' : 'positive'
              }
            />
            <StatCard
              label="Initial Net Burn"
              value={formatCompactCurrency(result.initialNetBurn, currency)}
              subtext="Expenses minus revenue / mo"
            />
            <StatCard
              label="Break-Even"
              value={
                result.breakEvenMonth !== null
                  ? result.breakEvenMonth === 0
                    ? 'Profitable'
                    : `Month ${result.breakEvenMonth}`
                  : 'Beyond 48 mo'
              }
              subtext="When revenue ≥ expenses"
              highlight="primary"
            />
          </div>

          <div className="border border-border bg-card p-5">
            <h3 className="text-xs font-mono uppercase tracking-wider text-muted-foreground mb-4">
              Projected Cash Balance
            </h3>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={result.months} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis dataKey="month" tick={{ fontSize: 11 }} stroke="var(--muted-foreground)" />
                  <YAxis
                    tickFormatter={(v) => formatCompactCurrency(v, currency)}
                    tick={{ fontSize: 11 }}
                    stroke="var(--muted-foreground)"
                    width={78}
                  />
                  <Tooltip
                    formatter={(val: number) => [formatCurrency(val, currency), 'Cash Balance']}
                    contentStyle={{
                      backgroundColor: 'var(--card)',
                      border: '1px solid var(--border)',
                      fontSize: '12px',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="cash"
                    stroke={result.zeroCashMonth !== null && result.zeroCashMonth < 12 ? '#f59e0b' : '#10b981'}
                    fill={result.zeroCashMonth !== null && result.zeroCashMonth < 12 ? '#f59e0b' : '#10b981'}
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
        title="Monthly Cash Flow Projection"
        filename="startup-runway.csv"
        headers={['Month', 'Revenue', 'Expenses', 'Net Cash Flow', 'Cash Balance']}
        rows={result.months.map((r) => [
          r.month,
          formatCurrency(r.revenue, currency),
          formatCurrency(r.expenses, currency),
          formatCurrency(r.netBurn, currency),
          formatCurrency(r.cash, currency),
        ])}
      />
    </ToolLayout>
  );
}
