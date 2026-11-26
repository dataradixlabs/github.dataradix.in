import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquare, Send, ThumbsUp, Sparkles, User, Clock, AlertCircle, Github, ExternalLink, RefreshCw } from 'lucide-react';
import { DiscussionComment, getInitialDiscussions } from '@/app/data/discussions';

interface DiscussionSectionProps {
  problemSlug: string;
  problemTitle: string;
  githubIssueNumber?: number;
}

const GITHUB_REPO = 'dataradixlabs/github.dataradix.in';

/**
 * TODO: FIX PROPER CROSS-DEVICE DISCUSSION SYNC
 * 
 * Current status:
 * - Reads from local JSON seed and GitHub Issues API (GET)
 * - On-page form currently saves to client localStorage (does not sync cross-browser/cross-device)
 * 
 * Target Architecture for proper global sync:
 * - Option A: Free Cloudflare Worker or Vercel serverless function as secure proxy with GITHUB_PAT to post comments to GitHub Issues API.
 * - Option B: Free serverless database table (Supabase / Cloudflare D1 / KV) to store comments globally with real-time sync.
 */
export function DiscussionSection({ problemSlug, problemTitle, githubIssueNumber }: DiscussionSectionProps) {
  const storageKey = `dataradix_discussions_${problemSlug}`;
  const likesCountKey = `dataradix_comment_likes_count_${problemSlug}`;
  const userLikesKey = `dataradix_user_likes_${problemSlug}`;

  const [comments, setComments] = useState<DiscussionComment[]>([]);
  const [authorName, setAuthorName] = useState('');
  const [commentText, setCommentText] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [likedComments, setLikedComments] = useState<Record<string, boolean>>({});
  const [isLoadingGh, setIsLoadingGh] = useState(false);

  // Fetch comments: merges local seed JSON + GitHub Issue comments + local storage
  const loadAllComments = async () => {
    const baseComments = getInitialDiscussions(problemSlug);
    let merged: DiscussionComment[] = [...baseComments];

    // 1. Fetch live public comments from GitHub Issue API (Free, zero auth required for GET)
    if (githubIssueNumber) {
      setIsLoadingGh(true);
      try {
        const res = await fetch(`https://api.github.com/repos/${GITHUB_REPO}/issues/${githubIssueNumber}/comments`);
        if (res.ok) {
          const ghComments = await res.json();
          ghComments.forEach((ghItem: any) => {
            merged.push({
              id: `gh-${ghItem.id}`,
              author: ghItem.user?.login || 'GitHub User',
              avatar: ghItem.user?.login?.slice(0, 2).toUpperCase() || 'GH',
              timestamp: ghItem.created_at,
              content: ghItem.body,
              likes: ghItem.reactions?.['+1'] || 0,
              role: ghItem.author_association === 'OWNER' ? 'Maintainer' : 'GitHub Contributor',
            });
          });
        }
      } catch (err) {
        console.warn('GitHub issues fetch failed, falling back to local storage', err);
      } finally {
        setIsLoadingGh(false);
      }
    }

    // 2. Merge local storage comments
    try {
      const stored = localStorage.getItem(storageKey);
      if (stored) {
        const parsed = JSON.parse(stored);
        const existingIds = new Set(merged.map(c => c.id));
        parsed.forEach((c: DiscussionComment) => {
          if (!existingIds.has(c.id)) {
            merged.push(c);
          }
        });
      }
    } catch (e) {
      console.error(e);
    }

    // 3. Load persistent likes
    try {
      const savedLikesCount = localStorage.getItem(likesCountKey);
      if (savedLikesCount) {
        const counts: Record<string, number> = JSON.parse(savedLikesCount);
        merged = merged.map(c => ({
          ...c,
          likes: counts[c.id] !== undefined ? counts[c.id] : (c.likes || 0),
        }));
      }
    } catch (e) {
      console.error(e);
    }

    // 4. Load liked status
    try {
      const userLikes = localStorage.getItem(userLikesKey);
      if (userLikes) {
        setLikedComments(JSON.parse(userLikes));
      }
    } catch (e) {
      console.error(e);
    }

    setComments(merged);
  };

  useEffect(() => {
    loadAllComments();
  }, [problemSlug, githubIssueNumber]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!authorName.trim()) {
      setErrorMsg('Please enter your name.');
      return;
    }
    if (!commentText.trim()) {
      setErrorMsg('Please enter a comment or solution thought.');
      return;
    }

    setErrorMsg('');

    const initials = authorName
      .trim()
      .split(/\s+/)
      .map(part => part[0]?.toUpperCase() || '')
      .slice(0, 2)
      .join('') || 'U';

    const newComment: DiscussionComment = {
      id: `comment-${Date.now()}`,
      author: authorName.trim(),
      avatar: initials,
      timestamp: new Date().toISOString(),
      content: commentText.trim(),
      likes: 0,
    };

    const updated = [newComment, ...comments];
    setComments(updated);

    try {
      const stored = localStorage.getItem(storageKey);
      const userComments = stored ? JSON.parse(stored) : [];
      localStorage.setItem(storageKey, JSON.stringify([newComment, ...userComments]));
    } catch (err) {
      console.error('Failed to save to localStorage', err);
    }

    setCommentText('');
  };

  const handleToggleLike = (id: string) => {
    const isCurrentlyLiked = !!likedComments[id];
    const newLikedStatus = !isCurrentlyLiked;

    const newLikedComments = {
      ...likedComments,
      [id]: newLikedStatus,
    };
    setLikedComments(newLikedComments);

    const updatedComments = comments.map(c => {
      if (c.id === id) {
        const currentLikes = c.likes || 0;
        const newLikes = newLikedStatus ? currentLikes + 1 : Math.max(0, currentLikes - 1);
        return { ...c, likes: newLikes };
      }
      return c;
    });

    setComments(updatedComments);

    try {
      const countsMap: Record<string, number> = {};
      updatedComments.forEach(c => {
        countsMap[c.id] = c.likes || 0;
      });
      localStorage.setItem(likesCountKey, JSON.stringify(countsMap));
      localStorage.setItem(userLikesKey, JSON.stringify(newLikedComments));
    } catch (err) {
      console.error('Failed to persist likes', err);
    }
  };

  const formatDate = (isoString: string) => {
    try {
      const date = new Date(isoString);
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
    } catch {
      return 'Recently';
    }
  };

  const ghIssueUrl = githubIssueNumber
    ? `https://github.com/${GITHUB_REPO}/issues/${githubIssueNumber}`
    : `https://github.com/${GITHUB_REPO}/issues/new?title=${encodeURIComponent(`Discussion: ${problemTitle}`)}`;

  return (
    <section className="pt-12 border-t border-border" id="discussion">
      <div className="space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xl font-bold font-display text-foreground">
              <MessageSquare className="w-5 h-5 text-primary" />
              <h2>Community Discussion & Solutions</h2>
            </div>
            <p className="text-sm text-muted-foreground">
              Share your insights, alternative Scala approaches, or ask questions about {problemTitle}.
            </p>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            <button
              onClick={loadAllComments}
              disabled={isLoadingGh}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border text-xs text-muted-foreground hover:text-foreground hover:bg-muted transition"
              title="Refresh discussion comments"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoadingGh ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>

            <a
              href={ghIssueUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-neutral-900 text-neutral-200 border border-neutral-800 text-xs hover:bg-neutral-800 transition"
            >
              <Github className="w-3.5 h-3.5" />
              <span>GitHub Issue #{githubIssueNumber || 'Thread'}</span>
              <ExternalLink className="w-3 h-3 text-neutral-400" />
            </a>
          </div>
        </div>

        {/* Comment Form */}
        <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="author-name" className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
                Your Name
              </label>
              <div className="relative max-w-sm">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  id="author-name"
                  type="text"
                  placeholder="e.g. Alex Sharma"
                  value={authorName}
                  onChange={e => setAuthorName(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 rounded-lg bg-background border border-border text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition"
                />
              </div>
            </div>

            <div>
              <label htmlFor="comment-text" className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
                Your Comment or Solution
              </label>
              <textarea
                id="comment-text"
                rows={3}
                placeholder="Share your thoughts, ask a question, or paste an alternate Scala/Functional solution..."
                value={commentText}
                onChange={e => setCommentText(e.target.value)}
                className="w-full p-3.5 rounded-lg bg-background border border-border text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition resize-y font-sans leading-relaxed"
              />
            </div>

            {errorMsg && (
              <div className="flex items-center gap-2 text-xs text-rose-500">
                <AlertCircle className="w-3.5 h-3.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
              <span className="text-[11px] text-muted-foreground">
                Markdown / code backticks (`code`) supported.
              </span>
              <div className="flex items-center gap-2">
                <a
                  href={ghIssueUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-muted-foreground hover:text-foreground underline mr-2"
                >
                  Comment via GitHub
                </a>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-primary text-primary-foreground text-xs font-semibold hover:opacity-90 transition shadow-sm cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Post Comment</span>
                </button>
              </div>
            </div>
          </form>
        </div>

        {/* Comments List */}
        <div className="space-y-4">
          <AnimatePresence>
            {comments.map((comment, idx) => (
              <motion.div
                key={comment.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: idx * 0.05 }}
                className="p-5 rounded-xl border border-border bg-card/60 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-primary/10 text-primary font-bold text-xs flex items-center justify-center font-mono border border-primary/20">
                      {comment.avatar || comment.author.slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-foreground">
                          {comment.author}
                        </span>
                        {comment.role && (
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20">
                            {comment.role}
                          </span>
                        )}
                        {comment.id.startsWith('gh-') && (
                          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-neutral-800 text-neutral-300 flex items-center gap-1">
                            <Github className="w-2.5 h-2.5" />
                            GitHub
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground mt-0.5">
                        <Clock className="w-3 h-3" />
                        <span>{formatDate(comment.timestamp)}</span>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => handleToggleLike(comment.id)}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs transition border cursor-pointer ${
                      likedComments[comment.id]
                        ? 'bg-primary text-primary-foreground border-primary font-semibold shadow-xs'
                        : 'bg-background hover:bg-muted text-muted-foreground hover:text-foreground border-border'
                    }`}
                    title={likedComments[comment.id] ? "Unlike" : "Helpful comment"}
                  >
                    <ThumbsUp className={`w-3.5 h-3.5 ${likedComments[comment.id] ? 'fill-current' : ''}`} />
                    <span className="font-mono text-xs">{comment.likes || 0}</span>
                  </button>
                </div>

                <div className="text-sm text-foreground/90 leading-relaxed font-sans pl-11 whitespace-pre-wrap">
                  {comment.content}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
