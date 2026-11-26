import { useState } from 'react';
import { useParams, Link, Navigate } from 'react-router';
import { motion } from 'framer-motion';
import { ArrowLeft, ExternalLink, Code2, Copy, Check, CheckCircle2, Sparkles, Clock, HardDrive, Share2 } from 'lucide-react';
import { SCALA_LEETCODE_PROBLEMS, ScalaLeetCodeProblem } from '@/app/data/scalaLeetCode';
import { SEOManager } from '@/app/components/ui/SEOManager';
import { DiscussionSection } from '@/app/components/DiscussionSection';

export function LearnDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const [copied, setCopied] = useState(false);
  const [shareCopied, setShareCopied] = useState(false);

  const problem = SCALA_LEETCODE_PROBLEMS.find(p => p.slug === slug || p.id.toString() === slug);

  if (!problem) {
    return <Navigate to="/learn" replace />;
  }

  const handleCopy = () => {
    navigator.clipboard.writeText(problem.solutionCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setShareCopied(true);
    setTimeout(() => setShareCopied(false), 2000);
  };

  const getDifficultyBadge = (difficulty: ScalaLeetCodeProblem['difficulty']) => {
    switch (difficulty) {
      case 'Easy':
        return 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20';
      case 'Medium':
        return 'text-amber-500 bg-amber-500/10 border-amber-500/20';
      case 'Hard':
        return 'text-rose-500 bg-rose-500/10 border-rose-500/20';
    }
  };

  return (
    <div className="overflow-x-hidden min-h-screen">
      <SEOManager
        title={`LeetCode ${problem.id}: ${problem.title} (Scala Solution) | DataRadix Learn`}
        description={`Master ${problem.title} (LeetCode #${problem.id}) using idiomatic Scala. Detailed complexity analysis, step-by-step functional breakdown, and code explanations.`}
        keywords={`LeetCode ${problem.id}, ${problem.title} Scala, Scala LeetCode Solution, ${problem.scalaConcepts.join(', ')}`}
        canonicalUrl={`https://dataradix.in/learn/scala/${problem.slug}`}
        breadcrumbs={[
          { name: 'Home', url: '/' },
          { name: 'Learn', url: '/learn' },
          { name: `${problem.id}. ${problem.title}`, url: `/learn/scala/${problem.slug}` }
        ]}
        schema={{
          '@type': 'TechArticle',
          headline: `LeetCode ${problem.id}: ${problem.title} - Scala Solution and Complexity Analysis`,
          description: problem.summary,
          proficiencyLevel: problem.difficulty,
          url: `https://dataradix.in/learn/scala/${problem.slug}`,
          author: {
            '@type': 'Organization',
            name: 'DataRadix'
          }
        }}
      />

      {/* Breadcrumb & Navigation Bar */}
      <section className="py-8 border-b border-border bg-background">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <Link
              to="/learn"
              className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition group"
            >
              <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
              <span>Back to all Scala problems</span>
            </Link>

            <button
              onClick={handleShare}
              className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground px-3 py-1.5 rounded-md border border-border transition"
            >
              {shareCopied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-500" />
                  <span className="text-emerald-500">Link Copied!</span>
                </>
              ) : (
                <>
                  <Share2 className="w-3.5 h-3.5" />
                  <span>Share URL</span>
                </>
              )}
            </button>
          </div>
        </div>
      </section>

      {/* Header Info */}
      <section className="py-12 border-b border-border bg-secondary/30">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="space-y-4"
          >
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-sm font-mono font-bold px-2.5 py-0.5 rounded bg-muted text-muted-foreground border border-border">
                LeetCode #{problem.id}
              </span>
              <span className={`text-xs px-3 py-1 rounded-full font-semibold border ${getDifficultyBadge(problem.difficulty)}`}>
                {problem.difficulty}
              </span>
              <span className="text-xs font-medium text-muted-foreground bg-secondary px-3 py-1 rounded">
                {problem.category}
              </span>
              <a
                href={problem.leetcodeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs text-primary hover:underline ml-auto"
              >
                Official LeetCode Link
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>

            <h1 className="text-3xl sm:text-5xl font-extrabold font-display tracking-tight text-foreground">
              {problem.title}
            </h1>

            <p className="text-base sm:text-lg text-muted-foreground leading-relaxed">
              {problem.summary}
            </p>

            {/* Scala Idioms / Concept Tags */}
            <div className="flex flex-wrap items-center gap-2 pt-2">
              <span className="text-xs text-muted-foreground font-mono">Key Idioms:</span>
              {problem.scalaConcepts.map(concept => (
                <span
                  key={concept}
                  className="text-xs font-mono px-2.5 py-1 rounded bg-primary/10 text-primary border border-primary/20 font-medium"
                >
                  {concept}
                </span>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Main Content: Solution, Analysis, and Walkthrough */}
      <section className="py-12">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          {/* Solution Code Box */}
          <div className="rounded-xl bg-neutral-950 text-neutral-100 border border-neutral-800 shadow-xl overflow-hidden font-mono">
            <div className="flex items-center justify-between px-6 py-3.5 bg-neutral-900/90 border-b border-neutral-800 text-neutral-400">
              <div className="flex items-center gap-2.5">
                <Code2 className="w-5 h-5 text-primary" />
                <span className="text-xs uppercase tracking-wider font-semibold text-neutral-200">
                  Scala Solution ({problem.title})
                </span>
              </div>
              <button
                onClick={handleCopy}
                className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded bg-neutral-800 hover:bg-neutral-700 text-neutral-200 transition"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-400" />
                    <span className="text-emerald-400">Copied to Clipboard</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    <span>Copy Solution</span>
                  </>
                )}
              </button>
            </div>

            <pre className="p-6 overflow-x-auto text-sm leading-relaxed text-neutral-200">
              <code>{problem.solutionCode}</code>
            </pre>
          </div>

          {/* Complexity Analysis Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-6 rounded-xl border border-border bg-card shadow-sm">
              <div className="flex items-center gap-3 mb-2">
                <Clock className="w-5 h-5 text-primary" />
                <h3 className="font-semibold text-foreground">Time Complexity</h3>
              </div>
              <p className="text-2xl font-mono font-bold text-foreground mb-1">{problem.timeComplexity}</p>
              <p className="text-sm text-muted-foreground">
                Optimal single or linear pass without nested iterations or redundant computation.
              </p>
            </div>

            <div className="p-6 rounded-xl border border-border bg-card shadow-sm">
              <div className="flex items-center gap-3 mb-2">
                <HardDrive className="w-5 h-5 text-primary" />
                <h3 className="font-semibold text-foreground">Space Complexity</h3>
              </div>
              <p className="text-2xl font-mono font-bold text-foreground mb-1">{problem.spaceComplexity}</p>
              <p className="text-sm text-muted-foreground">
                Memory allocated for frequency maps or auxiliary hash tables.
              </p>
            </div>
          </div>

          {/* Functional Approach Breakdown */}
          <div className="space-y-6">
            <div className="flex items-center gap-2 text-xl font-bold font-display text-foreground">
              <Sparkles className="w-5 h-5 text-primary" />
              <h2>Functional Approach & Idioms</h2>
            </div>
            <p className="text-muted-foreground leading-relaxed">
              {problem.explanation.approach}
            </p>

            <div className="bg-card border border-border rounded-xl p-6 space-y-4">
              <h4 className="text-sm font-semibold uppercase tracking-wider text-foreground">Why this is idiomatic Scala:</h4>
              <ul className="space-y-2.5">
                {problem.explanation.keyPoints.map((point, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm text-muted-foreground leading-relaxed">
                    <CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Step-by-Step Code Walkthrough */}
          <div className="space-y-6">
            <h2 className="text-xl font-bold font-display text-foreground">
              Step-by-Step Execution Walkthrough
            </h2>

            <div className="space-y-4">
              {problem.explanation.walkthrough.map((step, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-border bg-card p-5 space-y-3"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-full bg-primary/10 text-primary text-xs font-bold flex items-center justify-center font-mono">
                      {idx + 1}
                    </span>
                    <h3 className="font-semibold text-foreground text-sm">
                      {step.step}
                    </h3>
                  </div>

                  {step.codeSnippet && (
                    <div className="bg-neutral-950 rounded-lg p-3 text-xs font-mono text-neutral-200 border border-neutral-800">
                      <code>{step.codeSnippet}</code>
                    </div>
                  )}

                  <p className="text-sm text-muted-foreground leading-relaxed pl-9">
                    {step.details}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Community Discussion Section */}
          <DiscussionSection
            problemSlug={problem.slug}
            problemTitle={problem.title}
            githubIssueNumber={problem.githubIssueNumber}
          />

          {/* Bottom CTA / Navigation */}
          <div className="pt-8 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-4">
            <Link
              to="/learn"
              className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
            >
              <ArrowLeft className="w-4 h-4" />
              Explore more Scala LeetCode problems
            </Link>

            <a
              href={problem.leetcodeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-primary text-primary-foreground font-medium text-sm hover:opacity-90 transition"
            >
              Solve on LeetCode
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
