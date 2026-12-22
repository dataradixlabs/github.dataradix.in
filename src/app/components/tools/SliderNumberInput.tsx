import { Slider } from '@/app/components/ui/slider';

interface SliderNumberInputProps {
  label: string;
  value: number;
  onChange: (val: number) => void;
  min: number;
  max: number;
  step?: number;
  prefix?: string;
  suffix?: string;
  hint?: string;
}

export function SliderNumberInput({
  label,
  value,
  onChange,
  min,
  max,
  step = 1,
  prefix,
  suffix,
  hint,
}: SliderNumberInputProps) {
  const handleInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    if (raw === '') return;
    const parsed = Number(raw);
    if (Number.isFinite(parsed)) {
      onChange(Math.min(Math.max(parsed, min), max));
    }
  };

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-3">
        <label className="text-sm font-medium text-foreground">{label}</label>
        <div className="flex items-center border border-border bg-background focus-within:border-foreground transition-colors">
          {prefix && (
            <span className="pl-2.5 text-xs font-mono text-muted-foreground select-none">{prefix}</span>
          )}
          <input
            type="number"
            value={Number.isFinite(value) ? value : 0}
            onChange={handleInput}
            min={min}
            max={max}
            step={step}
            className="w-24 sm:w-28 px-2 py-1.5 text-right text-sm font-mono bg-transparent focus:outline-none tabular-nums"
          />
          {suffix && (
            <span className="pr-2.5 text-xs font-mono text-muted-foreground select-none">{suffix}</span>
          )}
        </div>
      </div>

      <Slider
        value={[Math.min(Math.max(value, min), max)]}
        min={min}
        max={max}
        step={step}
        onValueChange={([v]) => onChange(v)}
      />

      <div className="flex items-center justify-between text-[11px] font-mono text-muted-foreground">
        <span>
          {prefix}
          {min.toLocaleString('en-IN')}
          {suffix}
        </span>
        {hint && <span className="text-center font-sans text-muted-foreground/80">{hint}</span>}
        <span>
          {prefix}
          {max.toLocaleString('en-IN')}
          {suffix}
        </span>
      </div>
    </div>
  );
}
