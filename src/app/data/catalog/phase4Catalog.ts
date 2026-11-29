// Aggregator for all Phase 4 Generated Technical Knowledge Batches
import { CatalogPost } from './generatedCatalog';
import { BATCH_1_BLOG_POSTS } from './generatedCatalog_batch_1';
import { BATCH_2_BLOG_POSTS } from './generatedCatalog_batch_2';
import { BATCH_3_BLOG_POSTS } from './generatedCatalog_batch_3';
import { BATCH_4_BLOG_POSTS } from './generatedCatalog_batch_4';
import { BATCH_5_BLOG_POSTS } from './generatedCatalog_batch_5';

export const ALL_PHASE_4_BLOG_POSTS: CatalogPost[] = [
  ...BATCH_1_BLOG_POSTS, 
  ...BATCH_2_BLOG_POSTS, 
  ...BATCH_3_BLOG_POSTS, 
  ...BATCH_4_BLOG_POSTS, 
  ...BATCH_5_BLOG_POSTS
];
