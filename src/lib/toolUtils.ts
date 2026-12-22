import { useCallback, useEffect, useState } from 'react';

export type CurrencyCode = 'INR' | 'USD';

export function formatCurrency(amount: number, currency: CurrencyCode = 'INR', decimals = 0): string {
  if (!Number.isFinite(amount)) return currency === 'INR' ? '₹0' : '$0';
  const locale = currency === 'INR' ? 'en-IN' : 'en-US';
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    maximumFractionDigits: decimals,
    minimumFractionDigits: decimals,
  }).format(amount);
}

export function formatCompactCurrency(amount: number, currency: CurrencyCode = 'INR'): string {
  if (!Number.isFinite(amount)) return currency === 'INR' ? '₹0' : '$0';
  const abs = Math.abs(amount);
  const sign = amount < 0 ? '-' : '';

  if (currency === 'INR') {
    if (abs >= 1e7) return `${sign}₹${(abs / 1e7).toFixed(2)} Cr`;
    if (abs >= 1e5) return `${sign}₹${(abs / 1e5).toFixed(2)} L`;
    if (abs >= 1e3) return `${sign}₹${(abs / 1e3).toFixed(1)} K`;
    return `${sign}₹${Math.round(abs).toLocaleString('en-IN')}`;
  }

  if (abs >= 1e9) return `${sign}$${(abs / 1e9).toFixed(2)}B`;
  if (abs >= 1e6) return `${sign}$${(abs / 1e6).toFixed(2)}M`;
  if (abs >= 1e3) return `${sign}$${(abs / 1e3).toFixed(1)}K`;
  return `${sign}$${Math.round(abs).toLocaleString('en-US')}`;
}

export function formatNumber(value: number, decimals = 0): string {
  if (!Number.isFinite(value)) return '0';
  return value.toLocaleString('en-IN', {
    maximumFractionDigits: decimals,
    minimumFractionDigits: decimals,
  });
}

export function exportToCsv(filename: string, headers: string[], rows: (string | number)[][]): void {
  const escapeCell = (cell: string | number) => {
    const str = String(cell ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const csvContent = [
    headers.map(escapeCell).join(','),
    ...rows.map((row) => row.map(escapeCell).join(',')),
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename.endsWith('.csv') ? filename : `${filename}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

/**
 * Syncs a flat object of calculator parameters with URL search params
 * so scenarios can be bookmarked and shared cleanly.
 */
export function useUrlState<T extends Record<string, string | number | boolean>>(defaults: T) {
  const parseInitial = (): T => {
    if (typeof window === 'undefined') return defaults;
    const params = new URLSearchParams(window.location.search);
    const next = { ...defaults };
    for (const key of Object.keys(defaults) as (keyof T)[]) {
      const raw = params.get(String(key));
      if (raw === null) continue;
      const def = defaults[key];
      if (typeof def === 'number') {
        const parsed = Number(raw);
        if (Number.isFinite(parsed)) {
          next[key] = parsed as T[keyof T];
        }
      } else if (typeof def === 'boolean') {
        next[key] = (raw === 'true' || raw === '1') as T[keyof T];
      } else {
        next[key] = raw as T[keyof T];
      }
    }
    return next;
  };

  const [state, setState] = useState<T>(parseInitial);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams();
    for (const key of Object.keys(state) as (keyof T)[]) {
      const val = state[key];
      if (val !== defaults[key]) {
        params.set(String(key), String(val));
      }
    }
    const qs = params.toString();
    const newUrl = `${window.location.pathname}${qs ? `?${qs}` : ''}`;
    window.history.replaceState(null, '', newUrl);
  }, [state]);

  const update = useCallback(<K extends keyof T>(key: K, value: T[K]) => {
    setState((prev) => ({ ...prev, [key]: value }));
  }, []);

  const reset = useCallback(() => {
    setState(defaults);
  }, [defaults]);

  return { state, setState, update, reset };
}
