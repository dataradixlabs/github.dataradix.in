import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router';
import { Calendar, Clock, ArrowRight, Search, X, Sparkles, BookOpen } from 'lucide-react';
import { BLOG_POSTS } from '@/app/data';
import { SEOManager } from '@/app/components/ui/SEOManager';

export function BlogPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  // Helper to extract timestamp for reliable latest (modified) sorting
  const getSortTimestamp = (post: any): number => {
    if (post.modifiedDate) {
      const parsed = Date.parse(post.modifiedDate);
      if (!isNaN(parsed)) return parsed;
    }
    if (post.publishDate) {
      const parsed = Date.parse(post.publishDate);
      if (!isNaN(parsed)) return parsed;
    }
    if (post.date) {
      const parsed = Date.parse(post.date);
      if (!isNaN(parsed)) return parsed;
    }
    return 0;
  };

  // 1. Separate published unique posts from Coming Soon roadmap titles
  const publishedPosts = useMemo(() => {
    return BLOG_POSTS.filter((p: any) => !p.comingSoon);
  }, []);

  const comingSoonPosts = useMemo(() => {
    return BLOG_POSTS.filter((p: any) => Boolean(p.comingSoon));
  }, []);

  const sortedPosts = useMemo(() => {
    return [...publishedPosts].sort((a, b) => getSortTimestamp(b) - getSortTimestamp(a));
  }, [publishedPosts]);

  // 2. Extract categories for dynamic filter pills
  const categories = useMemo(() => {
    const set = new Set<string>();
    publishedPosts.forEach(p => {
      if (p.category) set.add(p.category.trim());
    });
    return ['All', ...Array.from(set).sort()];
  }, [publishedPosts]);

  // 3. Search and filter query filtering
  const filteredPosts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return sortedPosts.filter(post => {
      const matchesCategory = selectedCategory === 'All' || post.category === selectedCategory;
      if (!matchesCategory) return false;

      if (!q) return true;
      const titleMatch = post.title?.toLowerCase().includes(q);
      const excerptMatch = post.excerpt?.toLowerCase().includes(q);
      const categoryMatch = post.category?.toLowerCase().includes(q);
      const authorMatch = post.author?.name?.toLowerCase().includes(q);

      return titleMatch || excerptMatch || categoryMatch || authorMatch;
    });
  }, [sortedPosts, searchQuery, selectedCategory]);

  // 4. Divide into Featured Articles (latest 10 modified) and Latest Articles (rest)
  // When search/filter is active, if results <= 10, all are displayed directly in the search view;
  // if not searching, top 10 are Featured and remaining are in Latest Articles.
  const isSearchActive = searchQuery.trim().length > 0 || selectedCategory !== 'All';

  const featuredPosts = useMemo(() => {
    if (isSearchActive) {
      // In active search, show top matching as featured only if there are enough results
      return filteredPosts.slice(0, Math.min(10, Math.ceil(filteredPosts.length / 3)));
    }
    return sortedPosts.slice(0, 10);
  }, [isSearchActive, filteredPosts, sortedPosts]);

  const regularPosts = useMemo(() => {
    if (isSearchActive) {
      return filteredPosts.slice(featuredPosts.length);
    }
    return sortedPosts.slice(10);
  }, [isSearchActive, filteredPosts, featuredPosts, sortedPosts]);

  return (
    <div className="overflow-x-hidden">
      <SEOManager 
        title="Insights & Tech Trends - Our Blog" 
        description="Expert perspectives on software development, cloud architecture, AI, and digital transformation from the DataRadix team."
        keywords="Tech Blog, Software Engineering, AI Trends, Cloud Computing Insights, Digital Transformation"
        canonicalUrl="https://dataradix.in/blog"
        breadcrumbs={[
          { name: 'Home', url: '/' },
          { name: 'Blog', url: '/blog' }
        ]}
        schema={{
          '@type': 'Blog',
          name: 'DataRadix Engineering Insights & Tech Trends',
          description: 'Technical articles and deep architectural perspectives from DataRadix.',
          url: 'https://dataradix.in/blog',
          publisher: {
            '@type': 'Organization',
            name: 'DataRadix',
            url: 'https://dataradix.in'
          }
        }}
      />

      {/* Hero Section */}
      <section className="relative py-24 md:py-32 overflow-hidden border-b border-border">
        <div className="absolute inset-0 grid-pattern opacity-100" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="max-w-4xl"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-secondary border border-border text-xs text-muted-foreground tracking-widest uppercase mb-4">
              <Sparkles className="w-3.5 h-3.5 text-primary" />
              <span>Engineering Knowledge Base</span>
            </div>
            <h1 className="font-display font-bold text-5xl sm:text-6xl lg:text-7xl mb-6 leading-none tracking-tight">
              Insights &<br />
              <span className="gradient-text">Tech Trends</span>
            </h1>
            <p className="text-xl text-muted-foreground leading-relaxed max-w-2xl mb-10">
              In-depth technical guides, distributed systems blueprints, and production-tested perspectives from the DataRadix engineering team.
            </p>

            {/* Live Search & Filter Bar */}
            <div className="max-w-2xl bg-background/95 backdrop-blur border border-border p-2 rounded-xl shadow-xl">
              <div className="relative flex items-center">
                <Search className="w-5 h-5 text-muted-foreground absolute left-3 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search articles by title, tech stack (Scala, Kafka, Akka, Loom), or topic..."
                  className="w-full pl-11 pr-10 py-3 bg-transparent text-sm focus:outline-none placeholder:text-muted-foreground"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search"
                    className="absolute right-3 p-1 text-muted-foreground hover:text-foreground transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            {/* Quick Category Filter Pills */}
            <div className="mt-6 flex flex-wrap items-center gap-2">
              <span className="text-xs text-muted-foreground mr-1">Filter by:</span>
              {categories.slice(0, 8).map(cat => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`text-xs px-3 py-1.5 transition-all border rounded-full font-medium ${
                    selectedCategory === cat
                      ? 'bg-primary text-primary-foreground border-primary shadow-sm'
                      : 'bg-background hover:bg-muted text-muted-foreground border-border'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Active Results Summary when Searching */}
            {isSearchActive && (
              <div className="mt-4 flex items-center justify-between text-xs text-muted-foreground">
                <span>
                  Showing {filteredPosts.length} article{filteredPosts.length === 1 ? '' : 's'}
                  {searchQuery ? ` matching "${searchQuery}"` : ''}
                  {selectedCategory !== 'All' ? ` in ${selectedCategory}` : ''}
                </span>
                <button
                  onClick={() => { setSearchQuery(''); setSelectedCategory('All'); }}
                  className="text-primary hover:underline font-medium"
                >
                  Reset filters
                </button>
              </div>
            )}
          </motion.div>
        </div>
      </section>

      {/* Zero Results State */}
      {filteredPosts.length === 0 && (
        <section className="py-24 text-center">
          <div className="max-w-md mx-auto px-4">
            <BookOpen className="w-12 h-12 text-muted-foreground/40 mx-auto mb-4" />
            <h3 className="font-display font-bold text-xl mb-2">No matching articles found</h3>
            <p className="text-sm text-muted-foreground mb-6">
              We couldn't find any articles matching your search query. Try searching for broader terms like "Scala", "Kubernetes", "Architecture", or "Cloud".
            </p>
            <button
              onClick={() => { setSearchQuery(''); setSelectedCategory('All'); }}
              className="px-4 py-2 bg-primary text-primary-foreground text-xs font-semibold uppercase tracking-wider rounded-md"
            >
              Clear Search Query
            </button>
          </div>
        </section>
      )}

      {/* Featured Posts: Top 10 Latest Modified */}
      {featuredPosts.length > 0 && (
        <section className="py-16 bg-secondary border-b border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 gap-4">
              <div>
                <p className="text-xs text-primary font-mono tracking-widest uppercase mb-2 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Curated & Updated</span>
                </p>
                <h2 className="font-display font-bold text-2xl sm:text-3xl">
                  {isSearchActive ? 'Top Relevant Articles' : 'Featured Articles'}
                </h2>
              </div>
              <p className="text-xs text-muted-foreground font-mono">
                {isSearchActive ? `${featuredPosts.length} priority matches` : '10 Latest Modified & Featured'}
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-px bg-border">
              {featuredPosts.map((post, index) => (
                <motion.div
                  key={post.id}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: (index % 4) * 0.06 }}
                >
                  <Link to={`/blog/${post.id}`} className="block group h-full">
                    <div className="bg-background hover:bg-muted/80 transition-colors overflow-hidden h-full flex flex-col">
                      {/* Image */}
                      <div className="aspect-[16/9] bg-muted flex items-center justify-center relative overflow-hidden border-b border-border">
                        {post.image ? (
                          <img
                            src={post.image}
                            alt={post.title}
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                            loading="lazy"
                            width={1200}
                            height={675}
                          />
                        ) : (
                          <>
                            <div className="absolute inset-0 grid-pattern opacity-100" />
                            <post.icon className="w-24 h-24 text-muted-foreground/30 relative z-10" />
                          </>
                        )}
                        {post.modifiedDate && (
                          <div className="absolute top-3 right-3 bg-background/90 backdrop-blur border border-emerald-500/30 text-emerald-400 font-mono text-[10px] px-2.5 py-1 rounded-full uppercase tracking-wider font-semibold z-10 shadow-sm">
                            Recently Updated
                          </div>
                        )}
                      </div>

                      {/* Content */}
                      <div className="p-8 flex-1 flex flex-col">
                        <div className="flex items-center gap-4 mb-4">
                          <span className="text-xs text-muted-foreground tracking-widest uppercase border border-border px-2 py-0.5">
                            {post.category}
                          </span>
                          <div className="flex items-center gap-1 text-xs text-muted-foreground">
                            <Clock className="w-3 h-3" />
                            {post.readTime}
                          </div>
                        </div>

                        <h3 className="font-display font-semibold text-xl mb-3 group-hover:text-primary transition-colors line-clamp-2">
                          {post.title}
                        </h3>

                        <p className="text-sm text-muted-foreground mb-6 flex-1 leading-relaxed line-clamp-3">
                          {post.excerpt}
                        </p>

                        <div className="flex items-center justify-between pt-4 border-t border-border">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 border border-border bg-muted flex items-center justify-center text-xs font-bold">
                              {post.author?.avatar || 'U'}
                            </div>
                            <div>
                              <div className="font-medium text-xs">{post.author?.name || 'Utkarsh'}</div>
                              <div className="text-xs text-muted-foreground flex items-center gap-1">
                                <Calendar className="w-3 h-3" />
                                {post.date}
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-1 text-xs font-medium text-primary">
                            Read Deep Dive
                            <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
                          </div>
                        </div>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Latest Articles: Rest of the Blogs in Similar Sorted Order */}
      {regularPosts.length > 0 && (
        <section className="py-24">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 gap-4">
              <div>
                <p className="text-xs text-muted-foreground tracking-widest uppercase mb-2">Chronological Catalog</p>
                <h2 className="font-display font-bold text-2xl sm:text-3xl">Latest Articles</h2>
              </div>
              <p className="text-xs text-muted-foreground font-mono">
                Showing {regularPosts.length} articles
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-px bg-border">
              {regularPosts.map((post, index) => (
                <motion.div
                  key={post.id}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: (index % 6) * 0.04 }}
                >
                  <Link to={`/blog/${post.id}`} className="block group h-full">
                    <div className="bg-background hover:bg-secondary/70 transition-colors overflow-hidden h-full flex flex-col">
                      {/* Image */}
                      <div className="aspect-video bg-muted flex items-center justify-center relative overflow-hidden border-b border-border">
                        {post.image ? (
                          <img
                            src={post.image}
                            alt={post.title}
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                            loading="lazy"
                            width={600}
                            height={338}
                          />
                        ) : (
                          <>
                            <div className="absolute inset-0 grid-pattern opacity-100" />
                            <post.icon className="w-16 h-16 text-muted-foreground/30 relative z-10" />
                          </>
                        )}
                      </div>

                      {/* Content */}
                      <div className="p-6 flex-1 flex flex-col">
                        <div className="flex items-center gap-3 mb-3">
                          <span className="text-xs text-muted-foreground tracking-widest uppercase border border-border px-2 py-0.5">
                            {post.category}
                          </span>
                          <div className="flex items-center gap-1 text-xs text-muted-foreground">
                            <Clock className="w-3 h-3" />
                            {post.readTime}
                          </div>
                        </div>

                        <h3 className="font-display font-semibold text-base mb-2 group-hover:text-primary transition-colors line-clamp-2">
                          {post.title}
                        </h3>

                        <p className="text-xs text-muted-foreground mb-4 flex-1 line-clamp-2 leading-relaxed">
                          {post.excerpt}
                        </p>

                        <div className="flex items-center gap-2 pt-4 border-t border-border">
                          <div className="w-7 h-7 border border-border bg-muted flex items-center justify-center text-[10px] font-bold">
                            {post.author?.avatar || 'U'}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="font-medium text-xs truncate">{post.author?.name || 'Utkarsh'}</div>
                            <div className="text-xs text-muted-foreground">{post.date}</div>
                          </div>
                          <ArrowRight className="w-3.5 h-3.5 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all" />
                        </div>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Coming Soon / Upcoming Topics */}
      {comingSoonPosts.length > 0 && (
        <section className="py-20 border-t border-border bg-background">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div>
                <p className="text-xs text-muted-foreground tracking-widest uppercase mb-2">
                  Editorial Roadmap
                </p>
                <h2 className="font-display font-bold text-2xl sm:text-3xl">
                  Coming Soon ({comingSoonPosts.length} Upcoming Topics)
                </h2>
                <p className="text-sm text-muted-foreground mt-2 max-w-2xl">
                  Original deep dives currently planned and in review. These topics are kept in our editorial queue until full articles are published.
                </p>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-px bg-border border border-border">
              {comingSoonPosts
                .filter(post => {
                  const q = searchQuery.trim().toLowerCase();
                  if (!q) return true;
                  return (
                    post.title?.toLowerCase().includes(q) ||
                    post.category?.toLowerCase().includes(q)
                  );
                })
                .map((post: any) => (
                  <Link
                    key={post.id}
                    to={`/blog/${post.id}`}
                    className="p-5 bg-background hover:bg-muted transition-colors group flex flex-col justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="text-[10px] text-muted-foreground tracking-widest uppercase truncate">
                          {post.category}
                        </span>
                        <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 border border-amber-500/40 bg-amber-500/10 text-amber-600 dark:text-amber-400 shrink-0">
                          Coming Soon
                        </span>
                      </div>
                      <h3 className="font-display font-semibold text-sm group-hover:text-primary transition-colors line-clamp-2">
                        {post.title}
                      </h3>
                    </div>
                  </Link>
                ))}
            </div>
          </div>
        </section>
      )}

      {/* Newsletter CTA */}
      <section className="py-24 bg-secondary border-t border-border">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <p className="text-xs text-muted-foreground tracking-widest uppercase mb-3">Newsletter</p>
            <h2 className="font-display font-bold text-3xl mb-4">
              Stay in the Loop
            </h2>
            <p className="text-muted-foreground mb-8 max-w-md">
              Subscribe to our newsletter for the latest insights, tutorials, and tech news.
            </p>
            <div className="flex flex-col sm:flex-row gap-0 max-w-md">
              <input
                type="email"
                placeholder="Enter your email"
                className="flex-1 px-4 py-3 bg-background border border-border focus:outline-none focus:ring-1 focus:ring-foreground text-sm"
              />
              <button className="px-6 py-3 bg-foreground text-background text-sm font-medium hover:bg-primary transition-colors border border-foreground">
                Subscribe
              </button>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
