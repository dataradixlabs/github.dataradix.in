import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const BASE_URL = 'https://dataradix.in';

// 1. Define Static Routes
const staticRoutes = [
  '',
  '/about',
  '/services',
  '/case-studies',
  '/learn',
  '/tools',
  '/blog',
  '/contact',
  '/3d-capabilities',
  '/showreel',
  '/privacy',
  '/terms',
  '/cookies'
];

// 2. Extract Dynamic Routes
async function generateSitemap() {
  const dataPath = path.resolve(__dirname, '../src/app/data/index.ts');
  const dataContent = fs.readFileSync(dataPath, 'utf-8');

  const catalogPath = path.resolve(__dirname, '../src/app/data/catalog/generatedCatalog.ts');
  let queuedBlogIds = [];
  if (fs.existsSync(catalogPath)) {
    try {
      const catalogContent = fs.readFileSync(catalogPath, 'utf-8');
      const jsonStr = catalogContent.replace(/^[\s\S]*?export const QUEUED_BLOG_POSTS: CatalogPost\[\] =\s*/, '').replace(/;\s*$/, '');
      const posts = JSON.parse(jsonStr);
      
      const todayIso = new Date().toISOString().split('T')[0];
      queuedBlogIds = posts
        .filter(p => !p.comingSoon && p.publishDate <= todayIso)
        .map(p => p.id);
    } catch (e) {
      console.error('Error reading generatedCatalog in generate-seo:', e);
    }
  }

  // Phase 4 Generated Blog Batches (exclude comingSoon placeholder posts)
  let phase4BlogIds = [];
  for (let b = 1; b <= 5; b++) {
    const batchFile = path.resolve(__dirname, `../src/app/data/catalog/generatedCatalog_batch_${b}.ts`);
    if (fs.existsSync(batchFile)) {
      try {
        const batchContent = fs.readFileSync(batchFile, 'utf-8');
        const start = batchContent.indexOf('= [');
        const end = batchContent.lastIndexOf(']');
        if (start !== -1 && end !== -1) {
          const batchPosts = JSON.parse(batchContent.slice(start + 2, end + 1));
          const ids = batchPosts.filter(p => !p.comingSoon).map(p => p.id);
          phase4BlogIds.push(...ids);
        }
      } catch (e) {
        console.error(`Error reading generatedCatalog_batch_${b} in generate-seo:`, e);
      }
    }
  }

  // Phase 2 Landing Page Slugs
  const landingPagesPath = path.resolve(__dirname, '../src/app/data/landingPages.ts');
  let landingPageSlugs = [];
  if (fs.existsSync(landingPagesPath)) {
    try {
      const landingContent = fs.readFileSync(landingPagesPath, 'utf-8');
      landingPageSlugs = [...landingContent.matchAll(/slug:\s*['"]([^'"]+)['"]/g)].map(m => `/${m[1]}`);
    } catch (e) {
      console.error('Error reading landingPages in generate-seo:', e);
    }
  }

  const servicesMatch = dataContent.match(/export const SERVICES = \[([\s\S]*?)\n\];/);
  const baseBlogPostsMatch = dataContent.match(/const BASE_BLOG_POSTS = \[([\s\S]*?)\n\];/);
  const caseStudiesMatch = dataContent.match(/export const CASE_STUDIES = \[([\s\S]*?)\n\];/);

  const scalaDataPath = path.resolve(__dirname, '../src/app/data/scalaLeetCode.ts');
  let scalaSlugs = [];
  if (fs.existsSync(scalaDataPath)) {
    const scalaContent = fs.readFileSync(scalaDataPath, 'utf-8');
    scalaSlugs = [...scalaContent.matchAll(/slug:\s*['"]([^'"]+)['"]/g)].map(m => m[1]);
  }

  const toolsDataPath = path.resolve(__dirname, '../src/app/data/tools.ts');
  let toolSlugs = [];
  if (fs.existsSync(toolsDataPath)) {
    const toolsContent = fs.readFileSync(toolsDataPath, 'utf-8');
    toolSlugs = [...toolsContent.matchAll(/slug:\s*['"]([^'"]+)['"]/g)].map(m => m[1]);
  }

  const extractIds = (block) => {
    if (!block) return [];
    return [...block.matchAll(/id:\s*['"]([^'"]+)['"]/g)].map(m => m[1]);
  };

  const services = extractIds(servicesMatch ? servicesMatch[1] : '');
  const baseBlogs = extractIds(baseBlogPostsMatch ? baseBlogPostsMatch[1] : '');
  const caseStudies = extractIds(caseStudiesMatch ? caseStudiesMatch[1] : '');

  const dynamicRoutes = [
    ...landingPageSlugs,
    ...services.map(id => `/services/${id}`),
    ...baseBlogs.map(id => `/blog/${id}`),
    ...queuedBlogIds.map(id => `/blog/${id}`),
    ...phase4BlogIds.map(id => `/blog/${id}`),
    ...caseStudies.map(id => `/case-studies/${id}`),
    ...scalaSlugs.map(slug => `/learn/scala/${slug}`),
    ...toolSlugs.map(slug => `/tools/${slug}`)
  ];

  const allRoutes = [...new Set([...staticRoutes, ...dynamicRoutes])];

  // Generate XML with Google Image Sitemap namespace
  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${allRoutes.map(route => {
  let imageTag = '';
  if (route.startsWith('/blog/')) {
    const slug = route.replace('/blog/', '');
    const imgUrl = slug === 'most-relevant-technologies-for-software-engineers-in-2027' 
      ? `${BASE_URL}/blog-technologies-2027.jpg` 
      : `${BASE_URL}/blog/${slug}.svg`;
    imageTag = `\n    <image:image>\n      <image:loc>${imgUrl}</image:loc>\n      <image:title>${slug.replace(/-/g, ' ')}</image:title>\n    </image:image>`;
  } else if (route.startsWith('/case-studies/')) {
    const slug = route.replace('/case-studies/', '');
    imageTag = `\n    <image:image>\n      <image:loc>${BASE_URL}/case-studies/${slug}.svg</image:loc>\n      <image:title>${slug.replace(/-/g, ' ')} architecture case study</image:title>\n    </image:image>`;
  }

  return `  <url>
    <loc>${BASE_URL}${route === '' ? '/' : `${route}/`}</loc>
    <lastmod>${new Date().toISOString().split('T')[0]}</lastmod>
    <changefreq>${route === '' ? 'daily' : 'weekly'}</changefreq>
    <priority>${route === '' ? '1.0' : route.split('/').length > 2 ? '0.7' : '0.8'}</priority>${imageTag}
  </url>`;
}).join('\n')}
</urlset>`;

  // Generate Robots.txt
  const robotsTxt = `User-agent: *
Allow: /

Sitemap: ${BASE_URL}/sitemap.xml`;

  // Write to public directory
  const publicDir = path.resolve(__dirname, '../public');
  if (!fs.existsSync(publicDir)) {
    fs.mkdirSync(publicDir, { recursive: true });
  }

  fs.writeFileSync(path.join(publicDir, 'sitemap.xml'), sitemapXml);
  fs.writeFileSync(path.join(publicDir, 'robots.txt'), robotsTxt);

  console.log(`✅ Sitemap generated with ${allRoutes.length} published routes (including ${queuedBlogIds.length} time-gated blogs active today).`);
  console.log(`✅ Robots.txt generated.`);
}

generateSitemap().catch(console.error);
