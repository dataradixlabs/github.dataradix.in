import { motion } from 'framer-motion';
import { Link } from 'react-router';
import { CheckCircle2, ArrowRight, Sparkles, ShieldCheck, Zap, Layers, Activity } from 'lucide-react';
import { LandingPageData } from '@/app/data/landingPages';
import { SEOManager } from '@/app/components/ui/SEOManager';

interface GenericLandingPageProps {
  data: LandingPageData;
}

export function GenericLandingPage({ data }: GenericLandingPageProps) {
  return (
    <div className="overflow-x-hidden min-h-screen">
      <SEOManager
        title={`${data.title} | DataRadix`}
        description={data.description}
        keywords={`${data.title}, ${data.highlights.slice(0, 3).join(', ')}, DataRadix Architecture, Software Engineering`}
        canonicalUrl={`https://dataradix.in/${data.slug}`}
        breadcrumbs={[
          { name: 'Home', url: '/' },
          { name: data.title, url: `/${data.slug}` }
        ]}
        schema={{
          '@type': 'WebPage',
          name: data.title,
          description: data.description,
          url: `https://dataradix.in/${data.slug}`,
          provider: {
            '@type': 'Organization',
            name: 'DataRadix',
            url: 'https://dataradix.in',
            logo: 'https://dataradix.in/logo.svg'
          }
        }}
      />

      {/* Hero Section */}
      <section className="relative py-28 sm:py-36 overflow-hidden border-b border-border bg-gradient-to-b from-background via-background to-secondary/30">
        <div className="absolute inset-0 grid-pattern opacity-60" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-4xl"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono font-medium tracking-wide bg-primary/10 text-primary border border-primary/20 mb-6">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{data.badge}</span>
            </div>

            <h1 className="font-display font-bold text-4xl sm:text-6xl lg:text-7xl mb-6 leading-tight tracking-tight">
              {data.title}
            </h1>

            <p className="text-xl sm:text-2xl font-light text-primary/90 mb-6">
              {data.tagline}
            </p>

            <p className="text-base sm:text-lg text-muted-foreground leading-relaxed max-w-3xl mb-10">
              {data.description}
            </p>

            <div className="flex flex-wrap items-center gap-4">
              <Link
                to={data.ctaLink}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg bg-primary text-primary-foreground font-medium text-sm hover:opacity-90 transition-opacity shadow-lg shadow-primary/20"
              >
                <span>{data.ctaText}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/services"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg bg-secondary text-secondary-foreground font-medium text-sm hover:bg-secondary/80 border border-border transition-colors"
              >
                <span>Explore All Services</span>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Metrics Bar */}
      {data.metrics && data.metrics.length > 0 && (
        <section className="py-12 bg-secondary/50 border-b border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-2 md:grid-cols-3 gap-8">
              {data.metrics.map((metric, idx) => (
                <div key={idx} className="border-l-2 border-primary/40 pl-6">
                  <div className="font-display font-bold text-3xl sm:text-4xl text-foreground mb-1">
                    {metric.value}
                  </div>
                  <div className="text-xs sm:text-sm text-muted-foreground uppercase tracking-wider font-mono">
                    {metric.label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Highlights & Key Features */}
      <section className="py-20 bg-background border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-12 max-w-2xl">
            <h2 className="font-display font-bold text-2xl sm:text-3xl mb-4">
              Core Architectural Highlights
            </h2>
            <p className="text-muted-foreground text-sm sm:text-base">
              Key engineering capabilities and production standards delivered by our specialized squads.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {data.highlights.map((highlight, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: idx * 0.08 }}
                className="p-6 rounded-xl border border-border/80 bg-secondary/30 hover:border-primary/40 transition-colors"
              >
                <div className="w-10 h-10 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center text-primary mb-4">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <p className="text-foreground font-medium text-sm leading-relaxed">
                  {highlight}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Detailed Content Sections */}
      {data.sections && data.sections.map((section, idx) => (
        <section key={idx} className={`py-20 border-b border-border ${idx % 2 === 1 ? 'bg-secondary/20' : 'bg-background'}`}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl">
              <h3 className="font-display font-bold text-2xl sm:text-3xl mb-4">
                {section.heading}
              </h3>
              <p className="text-muted-foreground text-base sm:text-lg leading-relaxed mb-6">
                {section.description}
              </p>
              {section.items && section.items.length > 0 && (
                <ul className="space-y-4 my-6">
                  {section.items.map((item, itemIdx) => (
                    <li key={itemIdx} className="flex items-start gap-3 text-sm text-foreground/90">
                      <div className="w-1.5 h-1.5 rounded-full bg-primary mt-2 shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </section>
      ))}

      {/* Bottom CTA */}
      <section className="py-24 bg-gradient-to-t from-secondary/60 to-background">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="font-display font-bold text-3xl sm:text-5xl mb-6">
            Ready to Accelerate Your Platform?
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto mb-10">
            Connect with our principal architects to review your technical challenges and design an actionable solution.
          </p>
          <Link
            to={data.ctaLink}
            className="inline-flex items-center gap-2 px-8 py-4 rounded-lg bg-primary text-primary-foreground font-semibold text-base hover:opacity-90 shadow-xl shadow-primary/20 transition-opacity"
          >
            <span>{data.ctaText}</span>
            <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </section>
    </div>
  );
}
