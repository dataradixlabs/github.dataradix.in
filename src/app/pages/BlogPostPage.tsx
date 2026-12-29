import { motion } from 'framer-motion';
import { Link, useParams } from 'react-router';
import { ArrowLeft, Calendar, Clock, Share2, Bookmark, ArrowRight } from 'lucide-react';
import { BLOG_POSTS } from '@/app/data';
import { SEOManager } from '@/app/components/ui/SEOManager';
import { RichArticleContent } from '@/app/components/ui/RichArticleContent';

export function BlogPostPage() {
  const { id } = useParams();
  const post = BLOG_POSTS.find(p => p.id === id);

  if (!post) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="font-display font-bold text-3xl mb-4">Post Not Found</h1>
          <Link to="/blog" className="text-sm underline underline-offset-4 hover:text-primary">
            Back to Blog
          </Link>
        </div>
      </div>
    );
  }

  const isComingSoon = Boolean((post as any).comingSoon);

  return (
    <div className="overflow-x-hidden">
      <SEOManager 
        title={isComingSoon ? `${post.title} (Coming Soon)` : post.title} 
        description={post.excerpt} 
        robots={isComingSoon ? 'noindex, follow' : 'index, follow'}
        ogType={isComingSoon ? 'website' : 'article'}
        ogImage={post.image || '/logo.svg'}
        canonicalUrl={`https://dataradix.in/blog/${post.id}`}
        keywords={[post.title, post.category, 'Software Engineering', post.author.name, 'DataRadix Engineering']}
        articleData={isComingSoon ? undefined : {
          publishedTime: (post as any).publishDate || '2026-11-13T00:00:00Z',
          authorName: post.author.name,
          section: post.category,
          tags: [post.category, 'Tech Architecture', 'Software Development']
        }}
        breadcrumbs={[
          { name: 'Home', url: '/' },
          { name: 'Blog', url: '/blog' },
          { name: post.title, url: `/blog/${post.id}` }
        ]}
        schema={isComingSoon ? undefined : {
          '@type': 'BlogPosting',
          headline: post.title,
          description: post.excerpt,
          image: post.image ? (post.image.startsWith('http') ? post.image : `https://dataradix.in${post.image}`) : 'https://dataradix.in/logo.svg',
          datePublished: (post as any).publishDate || '2026-11-13T00:00:00Z',
          author: {
            '@type': 'Person',
            name: post.author.name,
            jobTitle: post.author.bio
          },
          publisher: {
            '@type': 'Organization',
            name: 'DataRadix',
            url: 'https://dataradix.in',
            logo: {
              '@type': 'ImageObject',
              url: 'https://dataradix.in/logo.svg'
            }
          }
        }}
      />

      {/* Header */}
      <section className="relative py-12 border-b border-border bg-secondary">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link
            to="/blog"
            className="inline-flex items-center gap-2 text-xs text-muted-foreground hover:text-foreground transition-colors mb-8 tracking-wide"
          >
            <ArrowLeft className="w-3 h-3" />
            Back to Blog
          </Link>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="flex items-center gap-4 mb-5">
              {isComingSoon && (
                <span className="text-xs font-semibold tracking-widest uppercase border border-amber-500/40 bg-amber-500/10 text-amber-600 dark:text-amber-400 px-2.5 py-0.5">
                  Coming Soon
                </span>
              )}
              <span className="text-xs text-muted-foreground tracking-widest uppercase border border-border px-2 py-0.5">
                {post.category}
              </span>
              <div className="flex items-center gap-4 text-xs text-muted-foreground">
                <div className="flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  {post.date}
                </div>
                <div className="flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {post.readTime}
                </div>
              </div>
            </div>

            <h1 className="font-display font-bold text-4xl sm:text-5xl mb-8 leading-tight">
              {post.title}
            </h1>

            <div className="flex items-center justify-between border-t border-border pt-6">
              <div className="flex items-center gap-4">
                <div className="w-11 h-11 border border-border bg-muted flex items-center justify-center text-xs font-bold">
                  {post.author.avatar}
                </div>
                <div>
                  <div className="font-display font-semibold text-sm">{post.author.name}</div>
                  <div className="text-xs text-muted-foreground">{post.author.bio}</div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button className="w-8 h-8 border border-border bg-background hover:bg-muted flex items-center justify-center transition-colors">
                  <Share2 className="w-4 h-4" />
                </button>
                <button className="w-8 h-8 border border-border bg-background hover:bg-muted flex items-center justify-center transition-colors">
                  <Bookmark className="w-4 h-4" />
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Featured Image */}
      <section className="relative py-12 overflow-hidden bg-muted border-b border-border">
        <div className="absolute inset-0 grid-pattern opacity-100" />
        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="aspect-video border border-border bg-background flex items-center justify-center overflow-hidden"
          >
            {post.image ? (
              <img
                src={post.image}
                alt={post.title}
                className="w-full h-full object-cover"
                loading="eager"
                width={1200}
                height={675}
              />
            ) : (
              <post.icon className="w-32 h-32 text-muted-foreground/30 relative z-10" />
            )}
          </motion.div>
        </div>
      </section>

      {/* Article Content */}
      <article className="py-16">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          {isComingSoon ? (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              className="border border-border bg-secondary p-8 sm:p-10"
            >
              <p className="text-xs text-muted-foreground tracking-widest uppercase mb-3">
                Editorial Queue · Coming Soon
              </p>
              <h2 className="font-display font-bold text-2xl sm:text-3xl mb-4">
                This deep-dive article is currently being written
              </h2>
              <p className="text-muted-foreground leading-relaxed mb-6">
                {post.excerpt || `Our engineering team is preparing an original, production-focused guide on ${post.title}.`}
              </p>
              <p className="text-sm text-muted-foreground mb-8">
                In the meantime, explore our published technical articles or reach out if you would like to discuss this topic directly with our engineers.
              </p>
              <div className="flex flex-wrap gap-3">
                <Link
                  to="/blog"
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-foreground text-background text-sm font-medium hover:bg-primary transition-colors"
                >
                  Browse Published Articles
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/contact"
                  className="inline-flex items-center gap-2 px-5 py-2.5 border border-border bg-background text-sm font-medium hover:bg-muted transition-colors"
                >
                  Request This Topic
                </Link>
              </div>
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
              className="prose max-w-none"
            >
              <RichArticleContent html={post.content || ''} />
            </motion.div>
          )}
        </div>
      </article>

      {/* Related Posts */}
      {post.relatedPosts && post.relatedPosts.length > 0 && (
        <section className="py-20 bg-secondary border-t border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <p className="text-xs text-muted-foreground tracking-widest uppercase mb-3">Continue Reading</p>
            <h2 className="font-display font-bold text-2xl mb-10">Related Articles</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-px bg-border">
              {post.relatedPosts.map((related: any, index: number) => (
                <motion.div
                  key={related.id}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.08 }}
                >
                  <Link
                    to={`/blog/${related.id}`}
                    className="block p-6 bg-background hover:bg-muted transition-colors group"
                  >
                    <h3 className="font-display font-semibold text-base mb-3 group-hover:text-primary transition-colors">
                      {related.title}
                    </h3>
                    <div className="flex items-center gap-1 text-xs font-medium">
                      Read Article
                      <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Newsletter CTA */}
      <section className="py-20 border-t border-border">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <p className="text-xs text-muted-foreground tracking-widest uppercase mb-3">Newsletter</p>
            <h2 className="font-display font-bold text-3xl mb-4">
              Enjoyed this article?
            </h2>
            <p className="text-muted-foreground mb-8 max-w-md">
              Get more insights like this delivered to your inbox.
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
