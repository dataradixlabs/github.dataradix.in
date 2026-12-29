import fs from 'fs';
import path from 'path';
import os from 'os';
import { fileURLToPath, pathToFileURL } from 'url';
import esbuild from 'esbuild';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const BASE_URL = 'https://dataradix.in';
const DEFAULT_OG_IMAGE = `${BASE_URL}/logo.svg`;

function escapeHtml(value = '') {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function escapeJsonForScript(obj) {
  return JSON.stringify(obj).replace(/</g, '\\u003c');
}

function stripHtml(html = '') {
  return String(html)
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function toAbsoluteUrl(url) {
  if (!url) return DEFAULT_OG_IMAGE;
  return url.startsWith('http') ? url : `${BASE_URL}${url.startsWith('/') ? '' : '/'}${url}`;
}

function sanitizeDescription(text, fallback) {
  const clean = stripHtml(text || fallback || '');
  if (!clean) return 'DataRadix delivers enterprise-grade software development, distributed systems architecture, cloud infrastructure, and AI engineering solutions.';
  if (clean.length <= 160) return clean;
  return `${clean.slice(0, 157).trimEnd()}...`;
}

async function loadSiteData() {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'dataradix-prerender-'));
  const entryPath = path.join(tmpDir, 'entry.ts');
  const outPath = path.join(tmpDir, 'bundle.mjs');

  const entrySource = `
    export { SERVICES, CASE_STUDIES, BLOG_POSTS } from ${JSON.stringify(path.join(ROOT_DIR, 'src/app/data/index.ts'))};
    export { LANDING_PAGES_REGISTRY } from ${JSON.stringify(path.join(ROOT_DIR, 'src/app/data/landingPages.ts'))};
    export { TOOLS_REGISTRY } from ${JSON.stringify(path.join(ROOT_DIR, 'src/app/data/tools.ts'))};
    export { SCALA_LEETCODE_PROBLEMS } from ${JSON.stringify(path.join(ROOT_DIR, 'src/app/data/scalaLeetCode.ts'))};
  `;
  fs.writeFileSync(entryPath, entrySource, 'utf-8');

  const stubLucidePlugin = {
    name: 'stub-lucide-react',
    setup(build) {
      build.onResolve({ filter: /^lucide-react$/ }, () => ({
        path: 'lucide-react',
        namespace: 'lucide-stub',
      }));
      build.onLoad({ filter: /.*/, namespace: 'lucide-stub' }, () => ({
        contents: `
          const icon = () => null;
          module.exports = new Proxy({}, { get: () => icon });
        `,
        loader: 'js',
      }));
    },
  };

  try {
    await esbuild.build({
      entryPoints: [entryPath],
      outfile: outPath,
      bundle: true,
      platform: 'node',
      format: 'esm',
      target: 'node20',
      plugins: [stubLucidePlugin],
      logLevel: 'silent',
    });

    const data = await import(pathToFileURL(outPath).href);
    return data;
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

function buildHeadTags(page) {
  const fullTitle = page.title
    ? (page.title.includes('DataRadix') ? page.title : `${page.title} | DataRadix`)
    : 'DataRadix | Enterprise Software Engineering & Digital Transformation';
  const description = sanitizeDescription(page.description);
  const robots = page.robots || 'index, follow';
  const rawCanonical = page.canonical === null
    ? null
    : (page.canonical || `${BASE_URL}${page.route === '/' ? '/' : `${page.route}/`}`);
  const canonicalUrl = rawCanonical === null
    ? null
    : (rawCanonical.endsWith('/') ? rawCanonical : `${rawCanonical}/`);
  const ogType = page.ogType || 'website';
  const ogImage = toAbsoluteUrl(page.ogImage || DEFAULT_OG_IMAGE);

  const lines = [
    `<title>${escapeHtml(fullTitle)}</title>`,
    `<meta name="description" content="${escapeHtml(description)}" />`,
    `<meta name="robots" content="${escapeHtml(robots)}" />`,
  ];

  if (page.keywords) {
    const kw = Array.isArray(page.keywords) ? page.keywords.join(', ') : page.keywords;
    if (kw.trim()) {
      lines.push(`<meta name="keywords" content="${escapeHtml(kw)}" />`);
    }
  }

  if (canonicalUrl) {
    lines.push(`<link rel="canonical" href="${escapeHtml(canonicalUrl)}" />`);
  }

  // OpenGraph
  lines.push(`<meta property="og:title" content="${escapeHtml(fullTitle)}" />`);
  lines.push(`<meta property="og:description" content="${escapeHtml(description)}" />`);
  lines.push(`<meta property="og:type" content="${escapeHtml(ogType)}" />`);
  if (canonicalUrl) {
    lines.push(`<meta property="og:url" content="${escapeHtml(canonicalUrl)}" />`);
  }
  lines.push(`<meta property="og:image" content="${escapeHtml(ogImage)}" />`);
  lines.push(`<meta property="og:site_name" content="DataRadix" />`);
  lines.push(`<meta property="og:locale" content="en_US" />`);

  // Twitter / X
  lines.push(`<meta name="twitter:card" content="summary_large_image" />`);
  lines.push(`<meta name="twitter:title" content="${escapeHtml(fullTitle)}" />`);
  lines.push(`<meta name="twitter:description" content="${escapeHtml(description)}" />`);
  lines.push(`<meta name="twitter:image" content="${escapeHtml(ogImage)}" />`);

  // Article tags
  if (ogType === 'article' && page.articleData) {
    if (page.articleData.publishedTime) {
      lines.push(`<meta property="article:published_time" content="${escapeHtml(page.articleData.publishedTime)}" />`);
    }
    if (page.articleData.modifiedTime) {
      lines.push(`<meta property="article:modified_time" content="${escapeHtml(page.articleData.modifiedTime)}" />`);
    }
    if (page.articleData.authorName) {
      lines.push(`<meta property="article:author" content="${escapeHtml(page.articleData.authorName)}" />`);
    }
    if (page.articleData.section) {
      lines.push(`<meta property="article:section" content="${escapeHtml(page.articleData.section)}" />`);
    }
  }

  // Structured data JSON-LD
  if (page.schemas && page.schemas.length > 0) {
    const jsonLd = page.schemas.length === 1
      ? page.schemas[0]
      : { '@context': 'https://schema.org', '@graph': page.schemas };
    lines.push(`<script id="dr-jsonld" type="application/ld+json">${escapeJsonForScript(jsonLd)}</script>`);
  }

  return lines.join('\n    ');
}

const CRITICAL_SSR_STYLE = `<style id="dr-ssr-style">
      .dr-ssr-shell{min-height:100vh;background:#ffffff;color:#0a0a0a;font-family:'Geist Mono',ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace;line-height:1.7;-webkit-font-smoothing:antialiased;}
      .dr-ssr-header{border-bottom:1px solid #e5e5e5;background:#fafafa;}
      .dr-ssr-nav{max-width:1120px;margin:0 auto;padding:1rem 1.25rem;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:0.75rem 1.5rem;}
      .dr-ssr-brand{font-weight:700;font-size:0.95rem;color:#0a0a0a;text-decoration:none;letter-spacing:-0.02em;}
      .dr-ssr-links{display:flex;flex-wrap:wrap;gap:0.5rem 1.15rem;align-items:center;}
      .dr-ssr-links a{color:#666666;text-decoration:none;font-size:0.8rem;}
      .dr-ssr-links a:hover{color:#0a0a0a;}
      .dr-ssr-main{max-width:860px;margin:0 auto;padding:2.5rem 1.25rem 4rem;}
      .dr-ssr-meta{font-size:0.75rem;color:#666666;text-transform:uppercase;letter-spacing:0.06em;margin:0 0 0.85rem;}
      .dr-ssr-main h1{font-size:clamp(1.65rem,4vw,2.45rem);line-height:1.18;font-weight:700;letter-spacing:-0.025em;margin:0 0 1.25rem;color:#0a0a0a;}
      .dr-ssr-main h2{font-size:clamp(1.2rem,2.6vw,1.5rem);line-height:1.3;font-weight:700;margin:2.25rem 0 0.85rem;color:#0a0a0a;}
      .dr-ssr-main h3{font-size:1.05rem;font-weight:600;margin:1.5rem 0 0.6rem;color:#0a0a0a;}
      .dr-ssr-main p,.dr-ssr-main li{color:#404040;font-size:0.92rem;line-height:1.8;}
      .dr-ssr-main p{margin:0 0 1.15rem;}
      .dr-ssr-main ul,.dr-ssr-main ol{margin:0 0 1.35rem;padding-left:1.5rem;}
      .dr-ssr-main li{margin-bottom:0.5rem;}
      .dr-ssr-main a{color:#0a0a0a;text-decoration:underline;text-underline-offset:3px;}
      .dr-ssr-main code{background:#f5f5f5;border:1px solid #e5e5e5;border-radius:0.35rem;padding:0.1rem 0.35rem;font-size:0.85em;}
      .dr-ssr-main pre{background:#111214;color:#e5e7eb;border:1px solid rgba(255,255,255,0.08);border-radius:1rem;padding:1rem 1.25rem;overflow-x:auto;margin:1.5rem 0;}
      .dr-ssr-main pre code{background:transparent;border:none;padding:0;color:#e5e7eb;}
      .dr-ssr-main table{width:100%;border-collapse:collapse;margin:1.5rem 0;font-size:0.85rem;display:block;overflow-x:auto;}
      .dr-ssr-main th,.dr-ssr-main td{border:1px solid #e5e5e5;padding:0.65rem 0.9rem;text-align:left;vertical-align:top;}
      .dr-ssr-main th{background:#f5f5f5;color:#0a0a0a;font-weight:600;}
      .dr-ssr-lead{font-size:1rem;color:#525252;margin:0 0 2rem;padding-bottom:1.5rem;border-bottom:1px solid #e5e5e5;}
    </style>`;

function renderHtml(template, page) {
  let html = template;

  // Strip existing static SEO tags so we never emit duplicate title/description/robots/canonical tags
  html = html
    .replace(/<title>[\s\S]*?<\/title>\s*/gi, '')
    .replace(/<meta\s+name="description"[^>]*>\s*/gi, '')
    .replace(/<meta\s+name="robots"[^>]*>\s*/gi, '')
    .replace(/<meta\s+name="keywords"[^>]*>\s*/gi, '')
    .replace(/<link\s+rel="canonical"[^>]*>\s*/gi, '')
    .replace(/<meta\s+property="og:[^"]*"[^>]*>\s*/gi, '')
    .replace(/<meta\s+name="twitter:[^"]*"[^>]*>\s*/gi, '')
    .replace(/<meta\s+property="article:[^"]*"[^>]*>\s*/gi, '')
    .replace(/<script\s+id="dr-jsonld"[^>]*>[\s\S]*?<\/script>\s*/gi, '')
    .replace(/<style\s+id="dr-ssr-style"[^>]*>[\s\S]*?<\/style>\s*/gi, '');

  const headTags = buildHeadTags(page);
  html = html.replace('</head>', `    ${headTags}\n    ${CRITICAL_SSR_STYLE}\n  </head>`);

  if (page.bodyHtml) {
    html = html.replace('<div id="root"></div>', `<div id="root">${page.bodyHtml}</div>`);
  }

  return html;
}

function makeBreadcrumbSchema(items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: item.url.startsWith('http') ? item.url : `${BASE_URL}${item.url}`,
    })),
  };
}

function buildNavHtml() {
  return `<header class="dr-ssr-header">
    <nav class="dr-ssr-nav" aria-label="Primary navigation">
      <a class="dr-ssr-brand" href="/">DataRadix</a>
      <div class="dr-ssr-links">
        <a href="/services/">Services</a>
        <a href="/case-studies/">Case Studies</a>
        <a href="/blog/">Blog</a>
        <a href="/learn/">Learn</a>
        <a href="/tools/">Tools</a>
        <a href="/about/">About</a>
        <a href="/contact/">Contact</a>
      </div>
    </nav>
  </header>`;
}

function buildPageShell(innerHtml) {
  return `<div class="dr-ssr-shell">${buildNavHtml()}<main class="dr-ssr-main">${innerHtml}</main></div>`;
}

function buildFallbackBody(heading, description, extraHtml = '') {
  return buildPageShell(`<article>
      <h1>${escapeHtml(heading)}</h1>
      <p class="dr-ssr-lead">${escapeHtml(description)}</p>
      ${extraHtml}
    </article>`);
}

async function prerender() {
  if (!fs.existsSync(DIST_DIR)) {
    throw new Error('dist directory does not exist. Run "vite build" first.');
  }

  const templatePath = path.join(DIST_DIR, 'index.html');
  const template = fs.readFileSync(templatePath, 'utf-8');

  const {
    SERVICES = [],
    CASE_STUDIES = [],
    BLOG_POSTS = [],
    LANDING_PAGES_REGISTRY = {},
    TOOLS_REGISTRY = [],
    SCALA_LEETCODE_PROBLEMS = [],
  } = await loadSiteData();

  const pages = [];

  const publishedBlogs = BLOG_POSTS.filter(p => !p.comingSoon);
  const comingSoonBlogs = BLOG_POSTS.filter(p => p.comingSoon);

  // 1. Static Core Routes
  const staticPages = [
    {
      route: '/',
      title: 'DataRadix | Enterprise Software Engineering & Digital Transformation',
      description: 'DataRadix delivers enterprise-grade software development, distributed systems architecture, cloud infrastructure, and AI engineering solutions.',
      keywords: 'DataRadix, Scala development, distributed systems, cloud infrastructure, AI solutions, custom software development',
      schemas: [
        {
          '@context': 'https://schema.org',
          '@type': 'Organization',
          name: 'DataRadix',
          url: BASE_URL,
          logo: `${BASE_URL}/logo.svg`,
          sameAs: [
            'https://linkedin.com/company/dataradix',
            'https://github.com/dataradixlabs',
          ],
          contactPoint: {
            '@type': 'ContactPoint',
            contactType: 'customer support',
            email: 'info@dataradix.in',
          },
        },
        {
          '@context': 'https://schema.org',
          '@type': 'WebSite',
          name: 'DataRadix',
          url: BASE_URL,
        },
      ],
      bodyHtml: buildFallbackBody(
        'DataRadix — Enterprise Software Engineering & Digital Transformation',
        'Custom software development, Scala & distributed systems architecture, cloud infrastructure, AI engineering, and developer tools.',
        `<section>
          <h2>Core Services</h2>
          <ul>${SERVICES.slice(0, 12).map(s => `<li><a href="/services/${escapeHtml(s.id)}">${escapeHtml(s.title)}</a> — ${escapeHtml(s.tagline || '')}</li>`).join('')}</ul>
        </section>
        <section>
          <h2>Latest Engineering Insights</h2>
          <ul>${publishedBlogs.slice(0, 12).map(p => `<li><a href="/blog/${escapeHtml(p.id)}">${escapeHtml(p.title)}</a></li>`).join('')}</ul>
        </section>`
      ),
    },
    {
      route: '/about',
      title: 'About Us',
      description: 'Learn about DataRadix, our engineering culture, leadership team, and track record building enterprise distributed systems.',
      breadcrumbs: [{ name: 'Home', url: '/' }, { name: 'About', url: '/about' }],
    },
    {
      route: '/services',
      title: 'Enterprise Engineering Services',
      description: 'Explore DataRadix engineering services: Scala backend development, cloud infrastructure, DevOps, data engineering, AI solutions, and web development.',
      breadcrumbs: [{ name: 'Home', url: '/' }, { name: 'Services', url: '/services' }],
      extraHtml: `<ul>${SERVICES.map(s => `<li><a href="/services/${escapeHtml(s.id)}">${escapeHtml(s.title)}</a> — ${escapeHtml(s.tagline || '')}</li>`).join('')}</ul>`,
    },
    {
      route: '/case-studies',
      title: 'Case Studies',
      description: 'Real-world architecture case studies across fintech, telemetry, cloud modernization, and high-throughput distributed systems.',
      breadcrumbs: [{ name: 'Home', url: '/' }, { name: 'Case Studies', url: '/case-studies' }],
      extraHtml: `<ul>${CASE_STUDIES.map(c => `<li><a href="/case-studies/${escapeHtml(c.id)}">${escapeHtml(c.title)}</a></li>`).join('')}</ul>`,
    },
    {
      route: '/blog',
      title: 'Engineering Blog',
      description: 'In-depth technical articles on Scala, Akka Streams, Apache Pekko, Kafka, distributed systems, cloud architecture, and AI engineering.',
      breadcrumbs: [{ name: 'Home', url: '/' }, { name: 'Blog', url: '/blog' }],
      extraHtml: `<h2>Published Articles (${publishedBlogs.length})</h2><ul>${publishedBlogs.map(p => `<li><a href="/blog/${escapeHtml(p.id)}">${escapeHtml(p.title)}</a></li>`).join('')}</ul>${comingSoonBlogs.length ? `<h2>Coming Soon (${comingSoonBlogs.length} Upcoming Topics)</h2><ul>${comingSoonBlogs.map(p => `<li>${escapeHtml(p.title)}</li>`).join('')}</ul>` : ''}`,
    },
    {
      route: '/learn',
      title: 'Learn Scala & Algorithms',
      description: 'Curated Scala solutions and architectural walkthroughs for LeetCode problems, functional programming, and technical interviews.',
      breadcrumbs: [{ name: 'Home', url: '/' }, { name: 'Learn', url: '/learn' }],
      extraHtml: `<ul>${SCALA_LEETCODE_PROBLEMS.map(p => `<li><a href="/learn/scala/${escapeHtml(p.slug)}">${escapeHtml(p.title)}</a> (${escapeHtml(p.difficulty)})</li>`).join('')}</ul>`,
    },
    {
      route: '/tools',
      title: 'Free Finance, Developer & Founder Tools',
      description: 'Free browser-based calculators and engineering utilities: SIP, EMI, FIRE, JSON formatter, JWT decoder, Regex tester, Kafka estimator, and startup runway calculators.',
      breadcrumbs: [{ name: 'Home', url: '/' }, { name: 'Tools', url: '/tools' }],
      extraHtml: `<ul>${TOOLS_REGISTRY.map(t => `<li><a href="/tools/${escapeHtml(t.slug)}">${escapeHtml(t.title)}</a> — ${escapeHtml(t.description)}</li>`).join('')}</ul>`,
    },
    {
      route: '/contact',
      title: 'Contact Us',
      description: 'Get in touch with DataRadix for software engineering consulting, Scala & distributed systems architecture, and digital transformation projects.',
      breadcrumbs: [{ name: 'Home', url: '/' }, { name: 'Contact', url: '/contact' }],
    },
    {
      route: '/3d-capabilities',
      title: '3D & Interactive Web Capabilities',
      description: 'Interactive WebGL, Spline 3D, shader pipelines, and high-performance visual engineering experiences built by DataRadix.',
      breadcrumbs: [{ name: 'Home', url: '/' }, { name: '3D Capabilities', url: '/3d-capabilities' }],
    },
    {
      route: '/showreel',
      title: 'Engineering Showreel',
      description: 'Highlights of DataRadix software architecture, interactive products, and enterprise engineering deliveries.',
      breadcrumbs: [{ name: 'Home', url: '/' }, { name: 'Showreel', url: '/showreel' }],
    },
    {
      route: '/privacy',
      title: 'Privacy Policy',
      description: 'DataRadix privacy policy explaining how we collect, use, and protect personal information.',
      breadcrumbs: [{ name: 'Home', url: '/' }, { name: 'Privacy Policy', url: '/privacy' }],
    },
    {
      route: '/terms',
      title: 'Terms of Service',
      description: 'Terms and conditions governing use of the DataRadix website and services.',
      breadcrumbs: [{ name: 'Home', url: '/' }, { name: 'Terms of Service', url: '/terms' }],
    },
    {
      route: '/cookies',
      title: 'Cookie Policy',
      description: 'Information about how DataRadix uses cookies and analytics technologies.',
      breadcrumbs: [{ name: 'Home', url: '/' }, { name: 'Cookie Policy', url: '/cookies' }],
    },
  ];

  for (const sp of staticPages) {
    pages.push({
      route: sp.route,
      title: sp.title,
      description: sp.description,
      keywords: sp.keywords,
      schemas: sp.schemas || (sp.breadcrumbs ? [makeBreadcrumbSchema(sp.breadcrumbs)] : []),
      bodyHtml: sp.bodyHtml || buildFallbackBody(sp.title, sp.description, sp.extraHtml || ''),
    });
  }

  // 2. Landing Pages Registry
  for (const [slug, data] of Object.entries(LANDING_PAGES_REGISTRY)) {
    const route = `/${slug}`;
    const sectionsHtml = (data.sections || [])
      .map(sec => `<section><h2>${escapeHtml(sec.heading)}</h2><p>${escapeHtml(sec.description)}</p>${sec.items ? `<ul>${sec.items.map(i => `<li>${escapeHtml(i)}</li>`).join('')}</ul>` : ''}</section>`)
      .join('');
    pages.push({
      route,
      title: data.title,
      description: data.description,
      schemas: [
        makeBreadcrumbSchema([
          { name: 'Home', url: '/' },
          { name: data.title, url: route },
        ]),
      ],
      bodyHtml: buildFallbackBody(data.title, data.description, sectionsHtml),
    });
  }

  // 3. Services
  for (const service of SERVICES) {
    const route = `/services/${service.id}`;
    pages.push({
      route,
      title: service.title,
      description: service.description || service.tagline,
      ogImage: service.image || DEFAULT_OG_IMAGE,
      schemas: [
        makeBreadcrumbSchema([
          { name: 'Home', url: '/' },
          { name: 'Services', url: '/services' },
          { name: service.title, url: route },
        ]),
        {
          '@context': 'https://schema.org',
          '@type': 'Service',
          name: service.title,
          description: sanitizeDescription(service.description || service.tagline),
          provider: {
            '@type': 'Organization',
            name: 'DataRadix',
            url: BASE_URL,
          },
          url: `${BASE_URL}${route}`,
        },
      ],
      bodyHtml: buildFallbackBody(
        service.title,
        service.description || service.tagline || '',
        service.tagline ? `<p><strong>${escapeHtml(service.tagline)}</strong></p>` : ''
      ),
    });
  }

  // 4. Case Studies
  for (const study of CASE_STUDIES) {
    const route = `/case-studies/${study.id}`;
    const challengeDesc = typeof study.challenge === 'string' ? study.challenge : (study.challenge?.description || '');
    const challengePoints = Array.isArray(study.challenge?.points) ? study.challenge.points : [];
    const desc = study.description || study.overview || challengeDesc || study.title;
    const extraParts = [];
    if (study.tagline) extraParts.push(`<p><strong>${escapeHtml(study.tagline)}</strong></p>`);
    if (study.overview) extraParts.push(`<section><h2>Overview</h2><p>${escapeHtml(study.overview)}</p></section>`);
    if (challengeDesc || challengePoints.length) {
      extraParts.push(`<section><h2>Challenge</h2>${challengeDesc ? `<p>${escapeHtml(challengeDesc)}</p>` : ''}${challengePoints.length ? `<ul>${challengePoints.map(p => `<li>${escapeHtml(p)}</li>`).join('')}</ul>` : ''}</section>`);
    }
    if (Array.isArray(study.tech) && study.tech.length) {
      extraParts.push(`<section><h2>Technologies</h2><p>${escapeHtml(study.tech.join(', '))}</p></section>`);
    }
    pages.push({
      route,
      title: study.title,
      description: desc,
      ogImage: study.image || `/case-studies/${study.id}.svg`,
      schemas: [
        makeBreadcrumbSchema([
          { name: 'Home', url: '/' },
          { name: 'Case Studies', url: '/case-studies' },
          { name: study.title, url: route },
        ]),
        {
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: study.title,
          description: sanitizeDescription(desc),
          image: toAbsoluteUrl(study.image || `/case-studies/${study.id}.svg`),
          publisher: {
            '@type': 'Organization',
            name: 'DataRadix',
            logo: { '@type': 'ImageObject', url: `${BASE_URL}/logo.svg` },
          },
          mainEntityOfPage: { '@type': 'WebPage', '@id': `${BASE_URL}${route}/` },
        },
      ],
      bodyHtml: buildFallbackBody(study.title, stripHtml(desc), extraParts.join('')),
    });
  }

  // 5. Learn Scala LeetCode Problems
  for (const problem of SCALA_LEETCODE_PROBLEMS) {
    const route = `/learn/scala/${problem.slug}`;
    pages.push({
      route,
      title: `${problem.title} — Scala Solution`,
      description: problem.summary,
      keywords: [problem.title, 'Scala', problem.category, ...(problem.tags || [])].join(', '),
      schemas: [
        makeBreadcrumbSchema([
          { name: 'Home', url: '/' },
          { name: 'Learn', url: '/learn' },
          { name: problem.title, url: route },
        ]),
      ],
      bodyHtml: buildFallbackBody(
        `${problem.title} (${problem.difficulty}) — Scala Solution`,
        problem.summary,
        `<p>Time Complexity: ${escapeHtml(problem.timeComplexity)} | Space Complexity: ${escapeHtml(problem.spaceComplexity)}</p>
         <pre><code>${escapeHtml(problem.solutionCode || '')}</code></pre>`
      ),
    });
  }

  // 6. Tools
  for (const tool of TOOLS_REGISTRY) {
    const route = `/tools/${tool.slug}`;
    const faqHtml = (tool.faqs || [])
      .map(f => `<div><h3>${escapeHtml(f.question)}</h3><p>${escapeHtml(f.answer)}</p></div>`)
      .join('');
    pages.push({
      route,
      title: tool.title,
      description: tool.description,
      keywords: tool.keywords,
      schemas: [
        makeBreadcrumbSchema([
          { name: 'Home', url: '/' },
          { name: 'Tools', url: '/tools' },
          { name: tool.shortTitle || tool.title, url: route },
        ]),
        {
          '@context': 'https://schema.org',
          '@type': 'SoftwareApplication',
          name: tool.title,
          applicationCategory: 'UtilitiesApplication',
          operatingSystem: 'Web',
          description: tool.description,
          url: `${BASE_URL}${route}`,
          offers: {
            '@type': 'Offer',
            price: '0',
            priceCurrency: 'USD',
          },
        },
      ],
      bodyHtml: buildFallbackBody(tool.title, tool.description, faqHtml ? `<section><h2>FAQ</h2>${faqHtml}</section>` : ''),
    });
  }

  // 7. Blog Posts (published = index, follow; comingSoon = noindex, follow)
  for (const post of BLOG_POSTS) {
    const route = `/blog/${post.id}`;
    const ogImage = post.image || `/blog/${post.id}.svg`;
    const publishedTime = post.publishDate || post.date;
    const modifiedTime = post.modifiedDate || publishedTime;
    const authorName = post.author?.name || 'DataRadix Engineering Team';
    const description = sanitizeDescription(post.excerpt, post.content);

    if (post.comingSoon) {
      pages.push({
        route,
        title: `${post.title} (Coming Soon)`,
        description,
        robots: 'noindex, follow',
        ogType: 'website',
        ogImage,
        schemas: [
          makeBreadcrumbSchema([
            { name: 'Home', url: '/' },
            { name: 'Blog', url: '/blog' },
            { name: post.title, url: route },
          ]),
        ],
        bodyHtml: buildFallbackBody(
          `${post.title} — Coming Soon`,
          post.excerpt || `This article on ${post.title} is currently in our editorial queue.`,
          `<p>Browse our <a href="/blog/">published technical articles</a> while this guide is being written.</p>`
        ),
      });
      continue;
    }

    pages.push({
      route,
      title: post.title,
      description,
      ogType: 'article',
      ogImage,
      articleData: {
        publishedTime,
        modifiedTime,
        authorName,
        section: post.category,
      },
      schemas: [
        makeBreadcrumbSchema([
          { name: 'Home', url: '/' },
          { name: 'Blog', url: '/blog' },
          { name: post.title, url: route },
        ]),
        {
          '@context': 'https://schema.org',
          '@type': 'BlogPosting',
          headline: post.title,
          description,
          image: toAbsoluteUrl(ogImage),
          datePublished: publishedTime,
          dateModified: modifiedTime,
          author: {
            '@type': 'Person',
            name: authorName,
          },
          publisher: {
            '@type': 'Organization',
            name: 'DataRadix',
            logo: {
              '@type': 'ImageObject',
              url: `${BASE_URL}/logo.svg`,
            },
          },
          mainEntityOfPage: {
            '@type': 'WebPage',
            '@id': `${BASE_URL}${route}/`,
          },
        },
      ],
      bodyHtml: buildPageShell(`<article>
          <header>
            <p class="dr-ssr-meta">${escapeHtml(post.category || '')} · ${escapeHtml(post.date || publishedTime || '')} · By ${escapeHtml(authorName)}</p>
            <h1>${escapeHtml(post.title)}</h1>
            <p class="dr-ssr-lead">${escapeHtml(post.excerpt || '')}</p>
          </header>
          <div>${post.content || ''}</div>
        </article>`),
    });
  }

  // Write static HTML files for every route so GitHub Pages serves HTTP 200 OK
  for (const page of pages) {
    const html = renderHtml(template, page);
    if (page.route === '/') {
      fs.writeFileSync(path.join(DIST_DIR, 'index.html'), html, 'utf-8');
    } else {
      const targetDir = path.join(DIST_DIR, page.route.replace(/^\/+/, ''));
      fs.mkdirSync(targetDir, { recursive: true });
      fs.writeFileSync(path.join(targetDir, 'index.html'), html, 'utf-8');
    }
  }

  // Generate 404.html with noindex and NO canonical pointing to homepage
  const notFoundHtml = renderHtml(template, {
    route: '/404',
    title: 'Page Not Found',
    description: 'The requested page could not be found on DataRadix.',
    robots: 'noindex, follow',
    canonical: null,
    bodyHtml: buildFallbackBody(
      '404 — Page Not Found',
      'The page you are looking for does not exist or has moved. Browse our main sections using the navigation above.'
    ),
  });
  fs.writeFileSync(path.join(DIST_DIR, '404.html'), notFoundHtml, 'utf-8');

  console.log(`✅ Prerendered ${pages.length} static HTML routes with HTTP 200 SEO metadata + 404.html (noindex).`);
}

prerender().catch((err) => {
  console.error('❌ Prerender failed:', err);
  process.exit(1);
});
