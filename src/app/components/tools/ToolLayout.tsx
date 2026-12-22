import { ReactNode, useState } from 'react';
import { Link } from 'react-router';
import { ChevronRight, Share2, Check, RotateCcw, ShieldCheck, ArrowRight } from 'lucide-react';
import { SEOManager } from '@/app/components/ui/SEOManager';
import { ToolMeta, getRelatedTools, TOOL_CATEGORY_LABELS } from '@/app/data/tools';
import { CurrencyCode, copyText } from '@/lib/toolUtils';

interface ToolLayoutProps {
  tool: ToolMeta;
  children: ReactNode;
  currency?: CurrencyCode;
  onCurrencyChange?: (c: CurrencyCode) => void;
  onReset?: () => void;
}

export function ToolLayout({ tool, children, currency, onCurrencyChange, onReset }: ToolLayoutProps) {
  const [copied, setCopied] = useState(false);
  const related = getRelatedTools(tool, 3);

  const handleShare = async () => {
    const ok = await copyText(window.location.href);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const faqSchema = tool.faqs.length
    ? {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: tool.faqs.map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: faq.answer,
          },
        })),
      }
    : undefined;

  const appSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: tool.title,
    url: `https://dataradix.in/tools/${tool.slug}`,
    applicationCategory:
      tool.category === 'finance' ? 'FinanceApplication' : tool.category === 'developer' ? 'DeveloperApplication' : 'BusinessApplication',
    operatingSystem: 'Any',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' },
  };

  return (
    <div className="min-h-screen pt-20 pb-20">
      <SEOManager
        title={`${tool.title} — Free Online Tool`}
        description={tool.description}
        keywords={tool.keywords}
        canonicalUrl={`https://dataradix.in/tools/${tool.slug}`}
        breadcrumbs={[
          { name: 'Home', url: '/' },
          { name: 'Tools', url: '/tools' },
          { name: tool.shortTitle, url: `/tools/${tool.slug}` },
        ]}
        schema={faqSchema ? [appSchema, faqSchema] : appSchema}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-1.5 text-xs font-mono text-muted-foreground mb-6 pt-4">
          <Link to="/" className="hover:text-foreground transition-colors">
            Home
          </Link>
          <ChevronRight className="w-3 h-3" />
          <Link to="/tools" className="hover:text-foreground transition-colors">
            Tools
          </Link>
          <ChevronRight className="w-3 h-3" />
          <span className="text-foreground">{tool.shortTitle}</span>
        </nav>

        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 border-b border-border mb-8">
          <div className="max-w-3xl">
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <span className="text-[11px] font-mono uppercase tracking-wider px-2 py-0.5 bg-secondary border border-border text-muted-foreground">
                {TOOL_CATEGORY_LABELS[tool.category].label}
              </span>
              {tool.isClientOnly && (
                <span className="inline-flex items-center gap-1 text-[11px] font-mono px-2 py-0.5 bg-emerald-500/10 border border-emerald-500/25 text-emerald-600 dark:text-emerald-400">
                  <ShieldCheck className="w-3 h-3" />
                  100% Client-Side
                </span>
              )}
              {tool.badge && (
                <span className="text-[11px] font-mono px-2 py-0.5 bg-primary/10 border border-primary/25 text-primary">
                  {tool.badge}
                </span>
              )}
            </div>

            <h1 className="font-display font-bold text-3xl sm:text-4xl tracking-tight mb-3">
              {tool.title}
            </h1>
            <p className="text-muted-foreground text-base leading-relaxed">{tool.description}</p>
          </div>

          <div className="flex items-center gap-2 flex-shrink-0">
            {tool.hasCurrencyToggle && currency && onCurrencyChange && (
              <div className="flex border border-border bg-background">
                {(['INR', 'USD'] as CurrencyCode[]).map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => onCurrencyChange(c)}
                    className={`px-3 py-1.5 text-xs font-mono transition-colors ${
                      currency === c
                        ? 'bg-foreground text-background'
                        : 'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    {c === 'INR' ? '₹ INR' : '$ USD'}
                  </button>
                ))}
              </div>
            )}

            {onReset && (
              <button
                type="button"
                onClick={onReset}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono border border-border bg-background hover:bg-secondary transition-colors"
                title="Reset inputs"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset
              </button>
            )}

            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono border border-border bg-background hover:bg-secondary transition-colors"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Share2 className="w-3.5 h-3.5" />}
              {copied ? 'Copied Link' : 'Share'}
            </button>
          </div>
        </div>

        {/* Main Tool Content */}
        <div className="space-y-8">{children}</div>

        {/* Formula Notes & FAQs */}
        {(tool.formulaNotes?.length || tool.faqs.length > 0) && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-14 pt-10 border-t border-border">
            {tool.formulaNotes && tool.formulaNotes.length > 0 && (
              <div>
                <h2 className="font-display font-semibold text-lg mb-4">How It’s Calculated</h2>
                <ul className="space-y-2.5 text-sm text-muted-foreground leading-relaxed">
                  {tool.formulaNotes.map((note, idx) => (
                    <li key={idx} className="flex gap-2.5">
                      <span className="font-mono text-xs text-primary mt-0.5">0{idx + 1}</span>
                      <span>{note}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {tool.faqs.length > 0 && (
              <div>
                <h2 className="font-display font-semibold text-lg mb-4">Frequently Asked Questions</h2>
                <div className="space-y-4">
                  {tool.faqs.map((faq) => (
                    <div key={faq.question} className="border-b border-border/60 pb-3 last:border-b-0">
                      <h3 className="text-sm font-medium text-foreground mb-1">{faq.question}</h3>
                      <p className="text-sm text-muted-foreground leading-relaxed">{faq.answer}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Contextual CTA */}
        {tool.ctaType === 'contact' && (
          <div className="mt-12 border border-border bg-secondary p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="font-display font-semibold text-lg mb-1">Need help planning or building your product?</h3>
              <p className="text-sm text-muted-foreground">
                Talk to our engineering team for a realistic architecture review, timeline, and budget breakdown.
              </p>
            </div>
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-foreground text-background text-sm font-medium hover:bg-primary transition-colors flex-shrink-0"
            >
              Start a Conversation
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}

        {tool.ctaType === 'services' && (
          <div className="mt-12 border border-border bg-secondary p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="font-display font-semibold text-lg mb-1">Designing high-throughput systems?</h3>
              <p className="text-sm text-muted-foreground">
                DataRadix specializes in Scala, Kafka, cloud infrastructure, and cost-efficient distributed architectures.
              </p>
            </div>
            <Link
              to="/services"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-foreground text-background text-sm font-medium hover:bg-primary transition-colors flex-shrink-0"
            >
              Explore Services
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}

        {/* Related Tools */}
        {related.length > 0 && (
          <div className="mt-14 pt-10 border-t border-border">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-display font-semibold text-lg">Related Tools</h2>
              <Link to="/tools" className="text-xs font-mono text-muted-foreground hover:text-foreground">
                View all tools →
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {related.map((r) => (
                <Link
                  key={r.slug}
                  to={`/tools/${r.slug}`}
                  className="border border-border bg-card p-5 hover:border-foreground transition-colors group"
                >
                  <p className="font-medium text-sm text-foreground group-hover:text-primary transition-colors mb-1.5">
                    {r.title}
                  </p>
                  <p className="text-xs text-muted-foreground line-clamp-2">{r.description}</p>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
