import { useState } from 'react';
import { Copy, Check, RefreshCw } from 'lucide-react';
import { getToolBySlug } from '@/app/data/tools';
import { ToolLayout } from '@/app/components/tools/ToolLayout';
import { CodeBlock } from '@/app/components/ui/CodeBlock';
import { copyText } from '@/lib/toolUtils';

function makeUuid(): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID();
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
  });
}

export function EncodingUuidPage() {
  const tool = getToolBySlug('encoding-uuid')!;
  const [tab, setTab] = useState<'base64' | 'url' | 'uuid'>('base64');
  const [input, setInput] = useState('https://dataradix.in/tools?hello=world');
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');
  const [uuidCount, setUuidCount] = useState(5);
  const [uuids, setUuids] = useState<string[]>(() => Array.from({ length: 5 }, makeUuid));
  const [copied, setCopied] = useState(false);

  const handleEncode = () => {
    setError('');
    try {
      if (tab === 'base64') {
        setOutput(btoa(unescape(encodeURIComponent(input))));
      } else {
        setOutput(encodeURIComponent(input));
      }
    } catch {
      setError('Could not encode input.');
    }
  };

  const handleDecode = () => {
    setError('');
    try {
      if (tab === 'base64') {
        setOutput(decodeURIComponent(escape(atob(input.trim()))));
      } else {
        setOutput(decodeURIComponent(input));
      }
    } catch {
      setError('Invalid encoded string.');
    }
  };

  const handleCopy = async (text: string) => {
    if (await copyText(text)) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <ToolLayout tool={tool}>
      <div className="flex border border-border bg-background w-fit">
        {(
          [
            ['base64', 'Base64'],
            ['url', 'URL Encode'],
            ['uuid', 'UUID v4 Generator'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => {
              setTab(id);
              setError('');
              setOutput('');
            }}
            className={`px-4 py-2 text-xs font-mono transition-colors ${
              tab === id ? 'bg-foreground text-background' : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'uuid' ? (
        <div className="border border-border bg-card p-6 space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <label className="text-xs font-mono text-muted-foreground">Count:</label>
            <input
              type="number"
              min={1}
              max={100}
              value={uuidCount}
              onChange={(e) => setUuidCount(Math.min(100, Math.max(1, Number(e.target.value) || 1)))}
              className="w-20 px-2.5 py-1.5 font-mono text-xs border border-border bg-background"
            />
            <button
              type="button"
              onClick={() => setUuids(Array.from({ length: uuidCount }, makeUuid))}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-mono bg-foreground text-background hover:bg-primary"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Generate
            </button>
            <button
              type="button"
              onClick={() => handleCopy(uuids.join('\n'))}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono border border-border hover:bg-secondary"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
              Copy All
            </button>
          </div>
          <CodeBlock
            code={uuids.join('\n')}
            language="text"
            title="uuid"
            maxHeightClass="max-h-96 overflow-y-auto"
            className="my-0"
          />
        </div>
      ) : (
        <div className="space-y-4">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            rows={5}
            spellCheck={false}
            className="w-full p-4 font-mono text-sm border border-border bg-card focus:outline-none focus:border-foreground"
            placeholder="Enter text..."
          />
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleEncode}
              className="px-4 py-2 text-xs font-mono bg-foreground text-background hover:bg-primary"
            >
              Encode
            </button>
            <button
              type="button"
              onClick={handleDecode}
              className="px-4 py-2 text-xs font-mono border border-border bg-background hover:bg-secondary"
            >
              Decode
            </button>
            {output && (
              <button
                type="button"
                onClick={() => handleCopy(output)}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-mono border border-border bg-background hover:bg-secondary"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                Copy Output
              </button>
            )}
          </div>
          {error && <p className="text-xs font-mono text-rose-500">{error}</p>}
          {output && (
            <textarea
              value={output}
              readOnly
              rows={5}
              className="w-full p-4 font-mono text-sm border border-border bg-secondary/40 focus:outline-none"
            />
          )}
        </div>
      )}
    </ToolLayout>
  );
}
