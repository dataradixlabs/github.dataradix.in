import { useMemo } from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { Switch } from '@/app/components/ui/switch';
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
  monthly: 10000,
  rate: 12,
  years: 15,
  enableStepUp: false,
  stepUp: 10,
  adjustInflation: false,
  inflation: 6,
  currency: 'INR' as string,
};

export function SipCalculatorPage() {
  const tool = getToolBySlug('sip-calculator')!;
  const { state, update, reset } = useUrlState(DEFAULTS);
  const currency = (state.currency === 'USD' ? 'USD' : 'INR') as CurrencyCode;
  const symbol = currency === 'INR' ? '₹' : '$';

  const result = useMemo(() => {
    const monthlyRate = state.rate / 12 / 100;
    const totalYears = Math.max(1, Math.round(state.years));
    let currentSip = state.monthly;
    let totalInvested = 0;
    let corpus = 0;

    const yearly: {
      year: string;
      yearNum: number;
      monthlySip: number;
      invested: number;
      wealthGained: number;
      totalValue: number;
      realValue: number;
    }[] = [];

    for (let y = 1; y <= totalYears; y++) {
      if (y > 1 && state.enableStepUp) {
        currentSip = currentSip * (1 + state.stepUp / 100);
      }

      for (let m = 1; m <= 12; m++) {
        corpus = (corpus + currentSip) * (1 + monthlyRate);
        totalInvested += currentSip;
      }

      const realValue = state.adjustInflation
        ? corpus / Math.pow(1 + state.inflation / 100, y)
        : corpus;

      yearly.push({
        year: `Yr ${y}`,
        yearNum: y,
        monthlySip: Math.round(currentSip),
        invested: Math.round(totalInvested),
        wealthGained: Math.round(corpus - totalInvested),
        totalValue: Math.round(corpus),
        realValue: Math.round(realValue),
      });
    }

    const last = yearly[yearly.length - 1];
    return {
      totalInvested: last.invested,
      totalValue: last.totalValue,
      wealthGained: last.wealthGained,
      realValue: last.realValue,
      multiple: last.invested > 0 ? last.totalValue / last.invested : 0,
      yearly,
    };
  }, [state]);

  const rows = result.yearly.map((r) => [
    r.year,
    formatCurrency(r.monthlySip, currency),
    formatCurrency(r.invested, currency),
    formatCurrency(r.wealthGained, currency),
    formatCurrency(r.totalValue, currency),
    ...(state.adjustInflation ? [formatCurrency(r.realValue, currency)] : []),
  ]);

  const headers = [
    'Year',
    'Monthly SIP',
    'Total Invested',
    'Est. Returns',
    'Corpus Value',
    ...(state.adjustInflation ? ["Today's Value"] : []),
  ];

  return (
    <ToolLayout
      tool={tool}
      currency={currency}
      onCurrencyChange={(c) => update('currency', c)}
      onReset={reset}
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Inputs */}
        <div className="lg:col-span-5 border border-border bg-card p-6 space-y-6">
          <SliderNumberInput
            label="Monthly SIP Amount"
            value={state.monthly}
            onChange={(v) => update('monthly', v)}
            min={currency === 'INR' ? 500 : 25}
            max={currency === 'INR' ? 500000 : 20000}
            step={currency === 'INR' ? 500 : 25}
            prefix={symbol}
          />
          <SliderNumberInput
            label="Expected Annual Return"
            value={state.rate}
            onChange={(v) => update('rate', v)}
            min={1}
            max={30}
            step={0.5}
            suffix="%"
          />
          <SliderNumberInput
            label="Investment Tenure"
            value={state.years}
            onChange={(v) => update('years', v)}
            min={1}
            max={40}
            step={1}
            suffix=" yrs"
          />

          <div className="pt-4 border-t border-border space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">Annual Step-Up SIP</p>
                <p className="text-xs text-muted-foreground">Increase monthly SIP each year</p>
              </div>
              <Switch
                checked={state.enableStepUp}
                onCheckedChange={(v) => update('enableStepUp', v)}
              />
            </div>
            {state.enableStepUp && (
              <SliderNumberInput
                label="Annual Step-Up Rate"
                value={state.stepUp}
                onChange={(v) => update('stepUp', v)}
                min={1}
                max={30}
                step={1}
                suffix="%"
              />
            )}
          </div>

          <div className="pt-4 border-t border-border space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">Adjust for Inflation</p>
                <p className="text-xs text-muted-foreground">Show value in today’s purchasing power</p>
              </div>
              <Switch
                checked={state.adjustInflation}
                onCheckedChange={(v) => update('adjustInflation', v)}
              />
            </div>
            {state.adjustInflation && (
              <SliderNumberInput
                label="Expected Inflation"
                value={state.inflation}
                onChange={(v) => update('inflation', v)}
                min={1}
                max={15}
                step={0.5}
                suffix="%"
              />
            )}
          </div>
        </div>

        {/* Outputs */}
        <div className="lg:col-span-7 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <StatCard
              label="Total Invested"
              value={formatCompactCurrency(result.totalInvested, currency)}
              subtext={formatCurrency(result.totalInvested, currency)}
            />
            <StatCard
              label="Est. Returns"
              value={formatCompactCurrency(result.wealthGained, currency)}
              subtext={`${result.multiple.toFixed(2)}× invested capital`}
              highlight="positive"
            />
            <StatCard
              label={state.adjustInflation ? "Today's Real Value" : 'Total Corpus'}
              value={formatCompactCurrency(
                state.adjustInflation ? result.realValue : result.totalValue,
                currency
              )}
              subtext={
                state.adjustInflation
                  ? `Nominal: ${formatCompactCurrency(result.totalValue, currency)}`
                  : formatCurrency(result.totalValue, currency)
              }
              highlight="primary"
            />
          </div>

          <div className="border border-border bg-card p-5">
            <h3 className="text-xs font-mono uppercase tracking-wider text-muted-foreground mb-4">
              Wealth Growth Over Time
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
                    formatter={(val: number, name: string) => [formatCurrency(val, currency), name]}
                    contentStyle={{
                      backgroundColor: 'var(--card)',
                      border: '1px solid var(--border)',
                      fontSize: '12px',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Area
                    type="monotone"
                    dataKey="totalValue"
                    name="Total Corpus"
                    stroke="#3b82f6"
                    fill="#3b82f6"
                    fillOpacity={0.18}
                    strokeWidth={2}
                  />
                  {state.adjustInflation && (
                    <Area
                      type="monotone"
                      dataKey="realValue"
                      name="Inflation-Adjusted"
                      stroke="#10b981"
                      fill="#10b981"
                      fillOpacity={0.12}
                      strokeWidth={2}
                      strokeDasharray="4 4"
                    />
                  )}
                  <Area
                    type="monotone"
                    dataKey="invested"
                    name="Total Invested"
                    stroke="#64748b"
                    fill="#64748b"
                    fillOpacity={0.2}
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      <BreakdownTable
        title="Year-by-Year SIP Schedule"
        filename="sip-calculator-breakdown.csv"
        headers={headers}
        rows={rows}
      />
    </ToolLayout>
  );
}
