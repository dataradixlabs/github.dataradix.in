import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router';
import { Search, ExternalLink, Code2, CheckCircle2, Sparkles, BookOpen, ChevronRight, Copy, Check } from 'lucide-react';
import { SCALA_LEETCODE_PROBLEMS, ScalaLeetCodeProblem } from '@/app/data/scalaLeetCode';
import { SEOManager } from '@/app/components/ui/SEOManager';
import { CodeBlock } from '@/app/components/ui/CodeBlock';

export function LearnPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>('All');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [copiedId, setCopiedId] = useState<number | null>(null);

  const categories = useMemo(() => {
    const cats = Array.from(new Set(SCALA_LEETCODE_PROBLEMS.map(p => p.category)));
    return ['All', ...cats];
  }, []);

  const filteredProblems = useMemo(() => {
    return SCALA_LEETCODE_PROBLEMS.filter(p => {
      const matchesSearch =
        p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.id.toString().includes(searchQuery) ||
        p.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase())) ||
        p.scalaConcepts.some(c => c.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchesDifficulty =
        selectedDifficulty === 'All' || p.difficulty === selectedDifficulty;

      const matchesCategory =
        selectedCategory === 'All' || p.category === selectedCategory;

      return matchesSearch && matchesDifficulty && matchesCategory;
    });
  }, [searchQuery, selectedDifficulty, selectedCategory]);

  const handleCopy = (id: number, code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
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
        title="Learn Scala with LeetCode Solutions | Functional Programming in Scala"
        description="Master Scala and functional programming through clean, idiomatic LeetCode solutions. Explore pattern matching, immutable collections, tail recursion, and category theory concepts."
        keywords="Scala LeetCode, Learn Scala, Functional Programming, Scala Solutions, Scala Algorithms, LeetCode in Scala"
        canonicalUrl="https://dataradix.in/learn"
        breadcrumbs={[
          { name: 'Home', url: '/' },
          { name: 'Learn', url: '/learn' }
        ]}
      />

      {/* Hero Header */}
      <section className="relative py-24 sm:py-32 overflow-hidden border-b border-border">
        <div className="absolute inset-0 grid-pattern opacity-100" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-4xl"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono tracking-wider uppercase bg-primary/10 text-primary border border-primary/20 mb-6">
              <Sparkles className="w-3.5 h-3.5" />
              Interactive Scala Learning Lab
            </div>
            <h1 className="font-display font-bold text-4xl sm:text-6xl lg:text-7xl mb-6 leading-tight">
              LeetCode Solutions in{' '}
              <span className="gradient-text">Idiomatic Scala</span>
            </h1>
            <p className="text-lg sm:text-xl text-muted-foreground leading-relaxed max-w-2xl mb-8">
              Explore clean, expressive, and immutable algorithms in Scala. Learn how to transform imperative loops into elegant functional pipelines.
            </p>

            {/* Quick Stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-border/50">
              <div>
                <p className="text-2xl sm:text-3xl font-mono font-bold text-foreground">
                  {SCALA_LEETCODE_PROBLEMS.length}
                </p>
                <p className="text-xs text-muted-foreground uppercase tracking-wider mt-1">Curated Problems</p>
              </div>
              <div>
                <p className="text-2xl sm:text-3xl font-mono font-bold text-emerald-500">100%</p>
                <p className="text-xs text-muted-foreground uppercase tracking-wider mt-1">Pure Functional</p>
              </div>
              <div>
                <p className="text-2xl sm:text-3xl font-mono font-bold text-primary">Scala 3 / 2.13</p>
                <p className="text-xs text-muted-foreground uppercase tracking-wider mt-1">Modern Idioms</p>
              </div>
              <div>
                <p className="text-2xl sm:text-3xl font-mono font-bold text-foreground">O(N)</p>
                <p className="text-xs text-muted-foreground uppercase tracking-wider mt-1">Optimized Speed</p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Main Filter & Problem List */}
      <section className="py-12 bg-secondary/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Controls: Search and Filters */}
          <div className="flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between mb-8 pb-6 border-b border-border">
            {/* Search Input */}
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search by problem name, #ID, or concept..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-background border border-border text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition"
              />
            </div>

            {/* Category Filter */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-muted-foreground font-mono mr-1">Difficulty:</span>
              {(['All', 'Easy', 'Medium', 'Hard'] as const).map(diff => (
                <button
                  key={diff}
                  onClick={() => setSelectedDifficulty(diff)}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium transition ${
                    selectedDifficulty === diff
                      ? 'bg-primary text-primary-foreground shadow-sm'
                      : 'bg-background hover:bg-muted text-muted-foreground hover:text-foreground border border-border'
                  }`}
                >
                  {diff}
                </button>
              ))}
            </div>
          </div>

          {/* Problem Cards Grid */}
          <div className="space-y-6">
            {filteredProblems.length === 0 ? (
              <div className="py-16 text-center rounded-xl border border-dashed border-border bg-background">
                <BookOpen className="w-10 h-10 mx-auto text-muted-foreground mb-3 opacity-60" />
                <h3 className="text-base font-semibold text-foreground mb-1">No problems found</h3>
                <p className="text-sm text-muted-foreground">Try clearing your filters or searching for another keyword.</p>
              </div>
            ) : (
              filteredProblems.map((problem, idx) => (
                <motion.div
                  key={problem.id}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: idx * 0.05 }}
                  className="rounded-xl border border-border bg-card p-6 shadow-sm hover:border-primary/50 transition-all duration-300"
                >
                  <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
                    {/* Left: Info */}
                    <div className="flex-1 space-y-4">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-muted text-muted-foreground border border-border">
                          #{problem.id}
                        </span>
                        <span className={`text-xs px-2.5 py-0.5 rounded-full font-semibold border ${getDifficultyBadge(problem.difficulty)}`}>
                          {problem.difficulty}
                        </span>
                        <span className="text-xs font-medium text-muted-foreground bg-secondary px-2.5 py-0.5 rounded">
                          {problem.category}
                        </span>
                      </div>

                      <div>
                        <h2 className="text-xl sm:text-2xl font-bold font-display tracking-tight text-foreground hover:text-primary transition">
                          <Link to={`/learn/scala/${problem.slug}`}>
                            {problem.title}
                          </Link>
                        </h2>
                        <p className="text-sm text-muted-foreground mt-2 line-clamp-2">
                          {problem.summary}
                        </p>
                      </div>

                      {/* Scala Concepts Tags */}
                      <div className="flex flex-wrap items-center gap-1.5 pt-1">
                        <span className="text-xs text-muted-foreground mr-1">Scala Idioms:</span>
                        {problem.scalaConcepts.map(concept => (
                          <span
                            key={concept}
                            className="text-xs font-mono px-2 py-0.5 rounded bg-primary/5 text-primary border border-primary/20"
                          >
                            {concept}
                          </span>
                        ))}
                      </div>

                      {/* Complexity details */}
                      <div className="flex items-center gap-4 text-xs font-mono text-muted-foreground">
                        <span>Time: <strong className="text-foreground">{problem.timeComplexity}</strong></span>
                        <span>•</span>
                        <span>Space: <strong className="text-foreground">{problem.spaceComplexity}</strong></span>
                      </div>
                    </div>

                    {/* Right: Code snippet preview & Actions */}
                    <div className="lg:w-1/2 flex flex-col justify-between rounded-lg bg-neutral-950 text-neutral-100 border border-neutral-800 p-4 font-mono text-xs overflow-hidden">
                      <div className="flex items-center justify-between pb-2 mb-3 border-b border-neutral-800 text-neutral-400">
                        <div className="flex items-center gap-2">
                          <Code2 className="w-4 h-4 text-primary" />
                          <span className="text-[11px] uppercase tracking-wider font-semibold">Solution.scala</span>
                        </div>
                        <button
                          onClick={() => handleCopy(problem.id, problem.solutionCode)}
                          className="flex items-center gap-1.5 text-[11px] px-2 py-1 rounded hover:bg-neutral-800 text-neutral-300 hover:text-white transition"
                          title="Copy solution"
                        >
                          {copiedId === problem.id ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-400" />
                              <span className="text-emerald-400">Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span>Copy</span>
                            </>
                          )}
                        </button>
                      </div>

                      <CodeBlock
                        code={problem.solutionCode}
                        language="scala"
                        className="my-2"
                      />

                      <div className="flex items-center justify-between pt-3 mt-3 border-t border-neutral-800/80">
                        <a
                          href={problem.leetcodeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs text-neutral-400 hover:text-white transition"
                        >
                          LeetCode #{problem.id}
                          <ExternalLink className="w-3 h-3" />
                        </a>

                        <Link
                          to={`/learn/scala/${problem.slug}`}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
                        >
                          Deep Dive Explanation
                          <ChevronRight className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
