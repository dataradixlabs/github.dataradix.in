import { useMemo } from 'react';
import {
  BarChart,
  Bar,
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
  principal: 5000000,
  rate: 8.75,
  years: 20,
  extraMonthly: 0,
  currency: 'INR' as string,
};

function simulateLoan(principal: number, annualRate: number, years: number, extraMonthly: number) {
  const r = annualRate / 12 / 100;
  const n = Math.max(1, Math.round(years * 12));
  const emi = r === 0 ? principal / n : (principal * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);

  let balance = principal;
  let totalInterest = 0;
  let months = 0;
  const yearly: { year: string; principalPaid: number; interestPaid: number; balance: number }[] = [];

  let yearP = 0;
  let yearI = 0;
  while (balance > 0.5 && months < n * 2) {
    months++;
    const interest = balance * r;
    let principalPay = emi + extraMonthly - interest;
    if (principalPay > balance) principalPay = balance;
    balance -= principalPay;
    totalInterest += interest;
    yearP += principalPay;
    yearI += interest;

    if (months % 12 === 0 || balance <= 0.5) {
      yearly.push({
        year: `Yr ${Math.ceil(months / 12)}`,
        principalPaid: Math.round(yearP),
        interestPaid: Math.round(yearI),
        balance: Math.max(0, Math.round(balance)),
      });
      yearP = 0;
      yearI = 0;
    }
  }

  return { emi, totalInterest, months, yearly };
}

export function EmiCalculatorPage() {
  const tool = getToolBySlug('emi-calculator')!;
  const { state, update, reset } = useUrlState(DEFAULTS);
  const currency = (state.currency === 'USD' ? 'USD' : 'INR') as CurrencyCode;
  const symbol = currency === 'INR' ? '₹' : '$';

  const { base, withPrepay } = useMemo(() => {
    const base = simulateLoan(state.principal, state.rate, state.years, 0);
    const withPrepay = simulateLoan(state.principal, state.rate, state.years, state.extraMonthly);
    return { base, withPrepay };
  }, [state]);

  const interestSaved = Math.max(0, base.totalInterest - withPrepay.totalInterest);
  const monthsSaved = Math.max(0, base.months - withPrepay.months);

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
            label="Loan Principal"
            value={state.principal}
            onChange={(v) => update('principal', v)}
            min={currency === 'INR' ? 100000 : 5000}
            max={currency === 'INR' ? 50000000 : 2000000}
            step={currency === 'INR' ? 50000 : 5000}
            prefix={symbol}
          />
          <SliderNumberInput
            label="Interest Rate (p.a.)"
            value={state.rate}
            onChange={(v) => update('rate', v)}
            min={1}
            max={24}
            step={0.05}
            suffix="%"
          />
          <SliderNumberInput
            label="Loan Tenure"
            value={state.years}
            onChange={(v) => update('years', v)}
            min={1}
            max={35}
            step={1}
            suffix=" yrs"
          />

          <div className="pt-4 border-t border-border">
            <SliderNumberInput
              label="Extra Monthly Prepayment"
              value={state.extraMonthly}
              onChange={(v) => update('extraMonthly', v)}
              min={0}
              max={currency === 'INR' ? 200000 : 10000}
              step={currency === 'INR' ? 1000 : 100}
              prefix={symbol}
              hint="100% reduces principal"
            />
          </div>
        </div>

        <div className="lg:col-span-7 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <StatCard
              label="Monthly EMI"
              value={formatCurrency(Math.round(base.emi), currency)}
              subtext={state.extraMonthly > 0 ? `+ ${formatCurrency(state.extraMonthly, currency)} extra` : `For ${state.years} years`}
              highlight="primary"
            />
            <StatCard
              label="Total Interest"
              value={formatCompactCurrency(withPrepay.totalInterest, currency)}
              subtext={`Total payable: ${formatCompactCurrency(state.principal + withPrepay.totalInterest, currency)}`}
            />
            <StatCard
              label="Prepayment Savings"
              value={formatCompactCurrency(interestSaved, currency)}
              subtext={
                monthsSaved > 0
                  ? `${Math.floor(monthsSaved / 12)}y ${monthsSaved % 12}m faster payoff`
                  : 'Add extra payment to save'
              }
              highlight={interestSaved > 0 ? 'positive' : 'default'}
            />
          </div>

          <div className="border border-border bg-card p-5">
            <h3 className="text-xs font-mono uppercase tracking-wider text-muted-foreground mb-4">
              Annual Principal vs. Interest Paid
            </h3>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={withPrepay.yearly} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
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
                  <Bar dataKey="principalPaid" name="Principal" stackId="a" fill="#10b981" />
                  <Bar dataKey="interestPaid" name="Interest" stackId="a" fill="#f59e0b" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      <BreakdownTable
        title="Annual Amortization Schedule"
        filename="emi-amortization.csv"
        headers={['Year', 'Principal Paid', 'Interest Paid', 'Ending Balance']}
        rows={withPrepay.yearly.map((r) => [
          r.year,
          formatCurrency(r.principalPaid, currency),
          formatCurrency(r.interestPaid, currency),
          formatCurrency(r.balance, currency),
        ])}
      />
    </ToolLayout>
  );
}
