import occurrencesComments from './1207-unique-number-of-occurrences.json';
import twoSumComments from './1-two-sum.json';
import palindromeComments from './9-palindrome-number.json';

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
  '1-two-sum': twoSumComments as DiscussionComment[],
  '1': twoSumComments as DiscussionComment[],
  '9-palindrome-number': palindromeComments as DiscussionComment[],
  '9': palindromeComments as DiscussionComment[],
};

export function getInitialDiscussions(slug: string): DiscussionComment[] {
  return DISCUSSIONS_REGISTRY[slug] || [];
}
