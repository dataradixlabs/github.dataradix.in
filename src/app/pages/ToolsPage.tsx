import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import { motion } from 'framer-motion';
import {
  Search,
  Calculator,
  Code2,
  Briefcase,
  ArrowRight,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { SEOManager } from '@/app/components/ui/SEOManager';
import {
  TOOLS_REGISTRY,
  TOOL_CATEGORY_LABELS,
  ToolCategory,
} from '@/app/data/tools';

const CATEGORY_ICONS: Record<ToolCategory, typeof Calculator> = {
  finance: Calculator,
  developer: Code2,
  business: Briefcase,
};

export function ToolsPage() {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'all' | ToolCategory>('all');

  const filteredTools = useMemo(() => {
    const q = search.trim().toLowerCase();
    return TOOLS_REGISTRY.filter((tool) => {
      const matchCat = selectedCategory === 'all' || tool.category === selectedCategory;
      const matchQuery =
        !q ||
        tool.title.toLowerCase().includes(q) ||
        tool.description.toLowerCase().includes(q) ||
        tool.keywords.toLowerCase().includes(q);
      return matchCat && matchQuery;
    });
  }, [search, selectedCategory]);

  const counts = useMemo(() => {
    return {
      all: TOOLS_REGISTRY.length,
      finance: TOOLS_REGISTRY.filter((t) => t.category === 'finance').length,
      developer: TOOLS_REGISTRY.filter((t) => t.category === 'developer').length,
      business: TOOLS_REGISTRY.filter((t) => t.category === 'business').length,
    };
  }, []);

  return (
    <div className="min-h-screen overflow-x-hidden">
      <SEOManager
        title="Free Online Tools & Calculators | SIP, EMI, Tax, JSON, Kafka & Startup Tools"
        description="Free, fast, privacy-first browser calculators and utilities: SIP & Step-Up SIP, EMI, Salary/Tax Regime, FIRE, JSON Formatter, JWT Decoder, Regex Tester, Cron Builder, Kafka Estimator, and Startup Runway."
        keywords="SIP calculator, EMI calculator, salary calculator India, JSON formatter, JWT decoder, Kafka estimator, startup runway calculator, free developer tools"
        canonicalUrl="https://dataradix.in/tools"
        breadcrumbs={[
          { name: 'Home', url: '/' },
          { name: 'Tools', url: '/tools' },
        ]}
      />

      {/* Hero */}
      <section className="relative py-24 sm:py-28 border-b border-border overflow-hidden">
        <div className="absolute inset-0 grid-pattern opacity-100" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="max-w-3xl"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 text-xs font-mono uppercase tracking-wider bg-primary/10 text-primary border border-primary/20 mb-6">
              <Sparkles className="w-3.5 h-3.5" />
              Free Client-Side Utilities
            </div>
            <h1 className="font-display font-bold text-4xl sm:text-5xl lg:text-6xl tracking-tight mb-5">
              Practical Calculators &{' '}
              <span className="gradient-text">Developer Tools</span>
            </h1>
            <p className="text-base sm:text-lg text-muted-foreground leading-relaxed mb-8">
              Interactive finance calculators, privacy-first engineering utilities, and founder planning tools. Everything runs directly in your browser—fast, free, and shareable via URL.
            </p>

            {/* Search & Filter */}
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search tools (e.g. SIP, JWT, Kafka)..."
                  className="w-full pl-9 pr-4 py-2.5 text-sm border border-border bg-background focus:outline-none focus:border-foreground"
                />
              </div>

              <div className="flex flex-wrap gap-1.5">
                {(['all', 'finance', 'developer', 'business'] as const).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3 py-2 text-xs font-mono border transition-colors ${
                      selectedCategory === cat
                        ? 'bg-foreground text-background border-foreground'
                        : 'bg-background text-muted-foreground border-border hover:text-foreground'
                    }`}
                  >
                    {cat === 'all' ? 'All' : TOOL_CATEGORY_LABELS[cat].label} ({counts[cat]})
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        {filteredTools.length === 0 ? (
          <div className="border border-border bg-card p-12 text-center">
            <p className="text-muted-foreground text-sm">No tools matched “{search}”. Try another keyword.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredTools.map((tool) => {
              const Icon = CATEGORY_ICONS[tool.category];
              return (
                <Link
                  key={tool.slug}
                  to={`/tools/${tool.slug}`}
                  className="border border-border bg-card p-6 hover:border-foreground transition-colors flex flex-col justify-between group"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-4">
                      <div className="w-9 h-9 border border-border bg-secondary flex items-center justify-center">
                        <Icon className="w-4 h-4 text-foreground" />
                      </div>
                      <div className="flex items-center gap-1.5">
                        {tool.isClientOnly && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-mono px-1.5 py-0.5 border border-emerald-500/25 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                            <ShieldCheck className="w-2.5 h-2.5" />
                            Local
                          </span>
                        )}
                        {tool.badge && (
                          <span className="text-[10px] font-mono px-1.5 py-0.5 border border-primary/25 bg-primary/10 text-primary">
                            {tool.badge}
                          </span>
                        )}
                      </div>
                    </div>

                    <h2 className="font-display font-semibold text-base text-foreground group-hover:text-primary transition-colors mb-2">
                      {tool.title}
                    </h2>
                    <p className="text-sm text-muted-foreground leading-relaxed mb-5">
                      {tool.description}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t border-border/60 text-xs font-mono">
                    <span className="text-muted-foreground">
                      {TOOL_CATEGORY_LABELS[tool.category].label}
                    </span>
                    <span className="inline-flex items-center gap-1 text-foreground group-hover:translate-x-0.5 transition-transform">
                      Open <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
