import { useState } from 'react';
import { Download, ChevronDown, ChevronUp } from 'lucide-react';
import { exportToCsv } from '@/lib/toolUtils';

interface BreakdownTableProps {
  title?: string;
  filename: string;
  headers: string[];
  rows: (string | number)[][];
  defaultOpen?: boolean;
}

export function BreakdownTable({
  title = 'Year-by-Year Breakdown',
  filename,
  headers,
  rows,
  defaultOpen = false,
}: BreakdownTableProps) {
  const [open, setOpen] = useState(defaultOpen);

  if (rows.length === 0) return null;

  return (
    <div className="border border-border bg-card">
      <div className="flex items-center justify-between px-4 py-3 border-b border-border/60 gap-3 flex-wrap">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          className="flex items-center gap-2 text-sm font-medium text-foreground hover:text-primary transition-colors"
        >
          {open ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          <span>{title}</span>
          <span className="text-xs font-mono text-muted-foreground">({rows.length} rows)</span>
        </button>

        <button
          type="button"
          onClick={() => exportToCsv(filename, headers, rows)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono border border-border hover:bg-secondary transition-colors"
        >
          <Download className="w-3.5 h-3.5" />
          Export CSV
        </button>
      </div>

      {open && (
        <div className="overflow-x-auto max-h-96 overflow-y-auto">
          <table className="w-full text-sm">
            <thead className="bg-secondary sticky top-0 z-10">
              <tr>
                {headers.map((h, i) => (
                  <th
                    key={h}
                    className={`px-4 py-2.5 text-[11px] font-mono uppercase tracking-wider text-muted-foreground border-b border-border whitespace-nowrap ${
                      i === 0 ? 'text-left' : 'text-right'
                    }`}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border/50">
              {rows.map((row, rIdx) => (
                <tr key={rIdx} className="hover:bg-secondary/40 transition-colors">
                  {row.map((cell, cIdx) => (
                    <td
                      key={cIdx}
                      className={`px-4 py-2.5 font-mono text-xs tabular-nums whitespace-nowrap ${
                        cIdx === 0 ? 'text-left font-medium text-foreground' : 'text-right text-muted-foreground'
                      }`}
                    >
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
