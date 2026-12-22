import { useMemo } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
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
  totalCapital: 600000,
  rate: 12,
  years: 10,
  currency: 'INR' as string,
};

export function LumpsumVsSipPage() {
  const tool = getToolBySlug('lumpsum-vs-sip')!;
  const { state, update, reset } = useUrlState(DEFAULTS);
  const currency = (state.currency === 'USD' ? 'USD' : 'INR') as CurrencyCode;
  const symbol = currency === 'INR' ? '₹' : '$';

  const result = useMemo(() => {
    const years = Math.max(1, Math.round(state.years));
    const months = years * 12;
    const monthlyRate = state.rate / 12 / 100;
    const monthlySip = state.totalCapital / months;

    let sipCorpus = 0;
    const yearly = [];

    for (let y = 1; y <= years; y++) {
      for (let m = 1; m <= 12; m++) {
        sipCorpus = (sipCorpus + monthlySip) * (1 + monthlyRate);
      }
      const lumpsumCorpus = state.totalCapital * Math.pow(1 + state.rate / 100, y);
      yearly.push({
        year: `Yr ${y}`,
        lumpsum: Math.round(lumpsumCorpus),
        sip: Math.round(sipCorpus),
        diff: Math.round(lumpsumCorpus - sipCorpus),
      });
    }

    const last = yearly[yearly.length - 1];
    return {
      monthlySip,
      lumpsumFinal: last.lumpsum,
      sipFinal: last.sip,
      advantage: last.diff,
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
            label="Total Capital to Invest"
            value={state.totalCapital}
            onChange={(v) => update('totalCapital', v)}
            min={currency === 'INR' ? 50000 : 1000}
            max={currency === 'INR' ? 10000000 : 500000}
            step={currency === 'INR' ? 25000 : 1000}
            prefix={symbol}
            hint={`= ${formatCurrency(Math.round(result.monthlySip), currency)}/mo SIP`}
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
            label="Investment Horizon"
            value={state.years}
            onChange={(v) => update('years', v)}
            min={1}
            max={35}
            step={1}
            suffix=" yrs"
          />
        </div>

        <div className="lg:col-span-7 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <StatCard
              label="Lumpsum Final Value"
              value={formatCompactCurrency(result.lumpsumFinal, currency)}
              subtext="Invested upfront on Day 1"
              highlight="primary"
            />
            <StatCard
              label="Equivalent SIP Value"
              value={formatCompactCurrency(result.sipFinal, currency)}
              subtext={`${formatCurrency(Math.round(result.monthlySip), currency)} / month`}
            />
            <StatCard
              label="Lumpsum Advantage"
              value={formatCompactCurrency(result.advantage, currency)}
              subtext="Due to earlier compounding"
              highlight="positive"
            />
          </div>

          <div className="border border-border bg-card p-5">
            <h3 className="text-xs font-mono uppercase tracking-wider text-muted-foreground mb-4">
              Side-by-Side Growth Comparison
            </h3>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={result.yearly} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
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
                  <Line type="monotone" dataKey="lumpsum" name="Lumpsum" stroke="#3b82f6" strokeWidth={2.5} dot={false} />
                  <Line type="monotone" dataKey="sip" name="Monthly SIP" stroke="#10b981" strokeWidth={2.5} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      <BreakdownTable
        title="Year-by-Year Comparison"
        filename="lumpsum-vs-sip.csv"
        headers={['Year', 'Lumpsum Value', 'SIP Value', 'Difference']}
        rows={result.yearly.map((r) => [
          r.year,
          formatCurrency(r.lumpsum, currency),
          formatCurrency(r.sip, currency),
          formatCurrency(r.diff, currency),
        ])}
      />
    </ToolLayout>
  );
}
