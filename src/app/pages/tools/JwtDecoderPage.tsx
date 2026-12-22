import { useMemo, useState } from 'react';
import { getToolBySlug } from '@/app/data/tools';
import { ToolLayout } from '@/app/components/tools/ToolLayout';

const SAMPLE_JWT =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkRhdGFSYWRpeCBFbmdpbmVlciIsInJvbGUiOiJhZG1pbiIsImlhdCI6MTczNTY4OTYwMCwiZXhwIjoxODkzNDU2MDAwfQ.signature-placeholder';

function base64UrlDecode(str: string): string {
  const padded = str.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(str.length / 4) * 4, '=');
  return decodeURIComponent(
    atob(padded)
      .split('')
      .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
      .join('')
  );
}

export function JwtDecoderPage() {
  const tool = getToolBySlug('jwt-decoder')!;
  const [token, setToken] = useState(SAMPLE_JWT);

  const decoded = useMemo(() => {
    const trimmed = token.trim();
    if (!trimmed) return { ok: false as const, error: 'Paste a JWT token to decode.' };
    const parts = trimmed.split('.');
    if (parts.length < 2) {
      return { ok: false as const, error: 'Invalid JWT format — expected header.payload.signature.' };
    }
    try {
      const header = JSON.parse(base64UrlDecode(parts[0]));
      const payload = JSON.parse(base64UrlDecode(parts[1]));
      const exp = typeof payload.exp === 'number' ? payload.exp * 1000 : null;
      const iat = typeof payload.iat === 'number' ? payload.iat * 1000 : null;
      const isExpired = exp !== null ? Date.now() > exp : false;
      return { ok: true as const, header, payload, exp, iat, isExpired, hasSignature: parts.length === 3 };
    } catch {
      return { ok: false as const, error: 'Could not Base64URL-decode header or payload JSON.' };
    }
  }, [token]);

  return (
    <ToolLayout tool={tool}>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 space-y-3">
          <label className="text-xs font-mono uppercase tracking-wider text-muted-foreground block">
            Encoded JWT
          </label>
          <textarea
            value={token}
            onChange={(e) => setToken(e.target.value)}
            rows={12}
            spellCheck={false}
            className="w-full p-4 font-mono text-xs border border-border bg-card focus:outline-none focus:border-foreground break-all"
            placeholder="eyJhbGciOi..."
          />
          <p className="text-xs text-muted-foreground">
            Signature is not verified. Decoding happens strictly inside your browser.
          </p>
        </div>

        <div className="lg:col-span-7 space-y-5">
          {!decoded.ok ? (
            <div className="border border-rose-500/30 bg-rose-500/5 p-4 text-sm font-mono text-rose-500">
              {decoded.error}
            </div>
          ) : (
            <>
              <div className="flex flex-wrap gap-2">
                {decoded.exp !== null && (
                  <span
                    className={`text-xs font-mono px-2.5 py-1 border ${
                      decoded.isExpired
                        ? 'border-rose-500/30 bg-rose-500/10 text-rose-500'
                        : 'border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                    }`}
                  >
                    {decoded.isExpired ? 'Expired' : 'Active'} • Exp: {new Date(decoded.exp).toLocaleString()}
                  </span>
                )}
                {decoded.iat !== null && (
                  <span className="text-xs font-mono px-2.5 py-1 border border-border bg-secondary text-muted-foreground">
                    Issued: {new Date(decoded.iat).toLocaleString()}
                  </span>
                )}
              </div>

              <div className="border border-border bg-card">
                <div className="px-4 py-2 border-b border-border bg-secondary text-xs font-mono uppercase text-muted-foreground">
                  Header (Algorithm & Token Type)
                </div>
                <pre className="p-4 text-xs font-mono overflow-x-auto text-foreground">
                  {JSON.stringify(decoded.header, null, 2)}
                </pre>
              </div>

              <div className="border border-border bg-card">
                <div className="px-4 py-2 border-b border-border bg-secondary text-xs font-mono uppercase text-muted-foreground">
                  Payload (Claims)
                </div>
                <pre className="p-4 text-xs font-mono overflow-x-auto text-foreground">
                  {JSON.stringify(decoded.payload, null, 2)}
                </pre>
              </div>
            </>
          )}
        </div>
      </div>
    </ToolLayout>
  );
}
