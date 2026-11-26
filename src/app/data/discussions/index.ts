import occurrencesComments from './1207-unique-number-of-occurrences.json';

export interface DiscussionComment {
  id: string;
  author: string;
  avatar?: string;
  timestamp: string;
  content: string;
  likes?: number;
  role?: string;
}

const DISCUSSIONS_REGISTRY: Record<string, DiscussionComment[]> = {
  '1207-unique-number-of-occurrences': occurrencesComments as DiscussionComment[],
  '1207': occurrencesComments as DiscussionComment[],
};

export function getInitialDiscussions(slug: string): DiscussionComment[] {
  return DISCUSSIONS_REGISTRY[slug] || [];
}
