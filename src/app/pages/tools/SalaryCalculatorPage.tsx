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
import { formatCurrency, useUrlState } from '@/lib/toolUtils';

const DEFAULTS = {
  ctc: 1800000,
  employeeEpfAnnual: 21600,
  employerEpfAnnual: 21600,
  profTaxAnnual: 2400,
  deduction80C: 150000,
  deduction80D: 25000,
  hraExempt: 120000,
};

function calcNewRegimeTax(taxable: number): number {
  if (taxable <= 1200000) return 0; // Section 87A rebate
  const slabs: [number, number][] = [
    [400000, 0],
    [800000, 0.05],
    [1200000, 0.1],
    [1600000, 0.15],
    [2000000, 0.2],
    [2400000, 0.25],
    [Infinity, 0.3],
  ];
  let tax = 0;
  let prev = 0;
  for (const [limit, rate] of slabs) {
    if (taxable <= prev) break;
    tax += (Math.min(taxable, limit) - prev) * rate;
    prev = limit;
  }
  return tax * 1.04; // 4% cess
}

function calcOldRegimeTax(taxable: number): number {
  if (taxable <= 500000) return 0; // Section 87A rebate
  const slabs: [number, number][] = [
    [250000, 0],
    [500000, 0.05],
    [1000000, 0.2],
    [Infinity, 0.3],
  ];
  let tax = 0;
  let prev = 0;
  for (const [limit, rate] of slabs) {
    if (taxable <= prev) break;
    tax += (Math.min(taxable, limit) - prev) * rate;
    prev = limit;
  }
  return tax * 1.04;
}

export function SalaryCalculatorPage() {
  const tool = getToolBySlug('salary-calculator')!;
  const { state, update, reset } = useUrlState(DEFAULTS);

  const result = useMemo(() => {
    const grossSalary = Math.max(0, state.ctc - state.employerEpfAnnual);

    const taxableNew = Math.max(0, grossSalary - 75000);
    const taxNew = Math.round(calcNewRegimeTax(taxableNew));
    const inHandNewAnnual = Math.max(0, grossSalary - taxNew - state.employeeEpfAnnual - state.profTaxAnnual);

    const oldDeductions = 50000 + state.deduction80C + state.deduction80D + state.hraExempt;
    const taxableOld = Math.max(0, grossSalary - oldDeductions);
    const taxOld = Math.round(calcOldRegimeTax(taxableOld));
    const inHandOldAnnual = Math.max(0, grossSalary - taxOld - state.employeeEpfAnnual - state.profTaxAnnual);

    const winner = taxNew <= taxOld ? 'New Regime' : 'Old Regime';
    const taxDiff = Math.abs(taxNew - taxOld);

    return {
      grossSalary,
      taxableNew,
      taxNew,
      inHandNewMonthly: Math.round(inHandNewAnnual / 12),
      taxableOld,
      taxOld,
      inHandOldMonthly: Math.round(inHandOldAnnual / 12),
      winner,
      taxDiff,
    };
  }, [state]);

  const chartData = [
    { name: 'New Regime', Tax: result.taxNew, 'Monthly In-Hand (×12)': result.inHandNewMonthly * 12 },
    { name: 'Old Regime', Tax: result.taxOld, 'Monthly In-Hand (×12)': result.inHandOldMonthly * 12 },
  ];

  return (
    <ToolLayout tool={tool} onReset={reset}>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 border border-border bg-card p-6 space-y-5">
          <SliderNumberInput
            label="Annual CTC"
            value={state.ctc}
            onChange={(v) => update('ctc', v)}
            min={300000}
            max={10000000}
            step={50000}
            prefix="₹"
          />
          <SliderNumberInput
            label="Employee EPF (Annual)"
            value={state.employeeEpfAnnual}
            onChange={(v) => update('employeeEpfAnnual', v)}
            min={0}
            max={200000}
            step={1200}
            prefix="₹"
          />
          <SliderNumberInput
            label="Employer EPF (Part of CTC)"
            value={state.employerEpfAnnual}
            onChange={(v) => update('employerEpfAnnual', v)}
            min={0}
            max={200000}
            step={1200}
            prefix="₹"
          />

          <div className="pt-4 border-t border-border space-y-5">
            <p className="text-xs font-mono uppercase tracking-wider text-muted-foreground">
              Old Regime Deductions
            </p>
            <SliderNumberInput
              label="Section 80C"
              value={state.deduction80C}
              onChange={(v) => update('deduction80C', v)}
              min={0}
              max={150000}
              step={5000}
              prefix="₹"
            />
            <SliderNumberInput
              label="Section 80D (Health Insurance)"
              value={state.deduction80D}
              onChange={(v) => update('deduction80D', v)}
              min={0}
              max={100000}
              step={5000}
              prefix="₹"
            />
            <SliderNumberInput
              label="HRA Exemption"
              value={state.hraExempt}
              onChange={(v) => update('hraExempt', v)}
              min={0}
              max={600000}
              step={10000}
              prefix="₹"
            />
          </div>
        </div>

        <div className="lg:col-span-7 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <StatCard
              label="New Regime / Month"
              value={formatCurrency(result.inHandNewMonthly, 'INR')}
              subtext={`Annual tax: ${formatCurrency(result.taxNew, 'INR')}`}
              highlight={result.winner === 'New Regime' ? 'positive' : 'default'}
            />
            <StatCard
              label="Old Regime / Month"
              value={formatCurrency(result.inHandOldMonthly, 'INR')}
              subtext={`Annual tax: ${formatCurrency(result.taxOld, 'INR')}`}
              highlight={result.winner === 'Old Regime' ? 'positive' : 'default'}
            />
            <StatCard
              label="Better Choice"
              value={result.winner}
              subtext={`Saves ${formatCurrency(result.taxDiff, 'INR')}/yr in tax`}
              highlight="primary"
            />
          </div>

          <div className="border border-border bg-card p-5">
            <h3 className="text-xs font-mono uppercase tracking-wider text-muted-foreground mb-4">
              Annual Tax Comparison (Incl. 4% Cess)
            </h3>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} stroke="var(--muted-foreground)" />
                  <YAxis
                    tickFormatter={(v) => `₹${(v / 100000).toFixed(1)}L`}
                    tick={{ fontSize: 11 }}
                    stroke="var(--muted-foreground)"
                    width={64}
                  />
                  <Tooltip
                    formatter={(val: number) => [formatCurrency(val, 'INR'), '']}
                    contentStyle={{
                      backgroundColor: 'var(--card)',
                      border: '1px solid var(--border)',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="Tax" fill="#f59e0b" />
                  <Bar dataKey="Monthly In-Hand (×12)" fill="#10b981" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="border border-border bg-card p-5 text-xs font-mono space-y-2 text-muted-foreground">
            <div className="flex justify-between">
              <span>Gross Salary (CTC − Employer EPF)</span>
              <span className="text-foreground">{formatCurrency(result.grossSalary, 'INR')}</span>
            </div>
            <div className="flex justify-between">
              <span>New Regime Taxable Income (after ₹75k std ded.)</span>
              <span className="text-foreground">{formatCurrency(result.taxableNew, 'INR')}</span>
            </div>
            <div className="flex justify-between">
              <span>Old Regime Taxable Income</span>
              <span className="text-foreground">{formatCurrency(result.taxableOld, 'INR')}</span>
            </div>
          </div>
        </div>
      </div>
    </ToolLayout>
  );
}
