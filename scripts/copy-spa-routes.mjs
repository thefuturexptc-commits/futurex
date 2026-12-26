import { existsSync, mkdirSync, readFileSync, unlinkSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { build } from 'esbuild';
import { infoRoutes, sitemapRoutes, spaFallbackRoutes } from '../utils/siteRoutes.js';
import { fanGuideRoutes } from '../utils/fanGuideRoutes.js';
import { SITE_URL, mergeProductSeoRecords, resolveUrl } from '../utils/productSeoData.js';
import { generateSitemaps, getRemotePublishedBlogPosts } from '../utils/generateSitemap.js';
import { generateMerchantFeedXML, generateMerchantFeedCSV, getRemoteCatalogCategories, getRemoteProducts } from '../utils/generateMerchantFeed.js';
import { homepageFaqSchema } from '../utils/homepageFaqs.js';
import { renderProductPage } from '../utils/renderProductPage.js';
import { getColorVariants, getListingVariants } from '../utils/productOfferAvailability.js';
import { getProductSlug } from '../utils/productSeoData.js';
import { tfx5BlogPosts } from '../utils/tfx5BlogPosts.js';
import { getBlogProductImage } from '../utils/blogProductImage.ts';
import { publishedBlogPosts, isBlogPostPublic } from '../utils/publishedBlogPosts.ts';
import { normalizeSeoKeywords } from '../utils/seoKeywords.js';

const distDir = 'dist';
const indexFile = join(distDir, 'index.html');
const DEFAULT_IMAGE = `${SITE_URL}/images/tfx-google-logo.webp`;
const BRAND_NAME = 'The Future X';

if (!existsSync(indexFile)) {
  throw new Error('Missing dist/index.html. Run this script after vite build.');
}

// Package the shared TypeScript modules as JavaScript for the Vercel functions.
if (process.env.VERCEL === '1') {
  await build({
    entryPoints: ['utils/renderProductPage.js', 'utils/renderCategoryPage.js', 'utils/publishedBlogPosts.ts'],
    outdir: join(distDir, '_catalog/server'),
    outExtension: { '.js': '.mjs' },
    bundle: true,
    splitting: true,
    format: 'esm',
    platform: 'node',
    target: 'node24',
  });
}

const htmlEscape = (value = '') =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

import { getCatalogCategoryPages } from '../utils/categorySeo.js';
import { renderCategoryPage } from '../utils/renderCategoryPage.js';

const blogSeoOverrides = {
  ...Object.fromEntries(tfx5BlogPosts.map((post) => [`blog/${post.slug}`, { title: post.metaTitle, description: post.metaDescription, post }])),
  'blog/tfx-smart-band-emi-guide': {
    title: 'Buy a TFX Smart Band on EMI — Step-by-Step Guide | TheFutureX',
    description: 'Want a TFX smart band without paying the full amount upfront? Here\'s exactly how EMI works at checkout, what you need, and what it actually costs per month.',
  },
};

const remotePublishedBlogPosts = await getRemotePublishedBlogPosts();
const staticPublishedBlogPosts = publishedBlogPosts
  .filter((post) => isBlogPostPublic(post))
  .map((post) => ({
    path: post.canonicalPath || `/blog/${post.slug}`,
    label: post.title,
    changefreq: 'monthly',
    priority: '0.7',
    post,
  }));
const remoteBlogRoutes = remotePublishedBlogPosts.map((post) => ({
  path: post.path,
  label: post.label,
  changefreq: post.changefreq,
  priority: post.priority,
  keywords: post.keywords,
}));
const unlistedJournalPaths = new Set(fanGuideRoutes.filter(({ listedInJournal }) => !listedInJournal).map(({ path }) => path));

const blogPages = Object.fromEntries(
  [...sitemapRoutes, ...remoteBlogRoutes, ...staticPublishedBlogPosts]
    .filter((route) => route.path === '/blog' || /^\/blogs?\//.test(route.path))
    .map((route) => {
      const cleanRoute = route.path.replace(/^\//, '');
      return [
        cleanRoute,
        {
          title: route.path === '/blog'
            ? 'TheFutureX Blog'
            : route.post?.metaTitle || `${route.label} | TheFutureX Blog`,
          keywords: route.keywords || route.post?.keywords,
          description:
            route.path === '/blog'
              ? 'Explore TheFutureX smart wearable guides, smart band articles, smart ring articles, smart fan guides, heart rate monitoring posts, and sleep tracking resources.'
              : route.post?.metaDescription || `Read ${route.label} on TheFutureX for practical smart wearable guidance, buying tips, and connected lifestyle insights.`,
          post: route.post,
          ...blogSeoOverrides[cleanRoute],
        },
      ];
    })
);

const infoPages = Object.fromEntries(
  infoRoutes
    .filter((route) => route.path.startsWith('/info/'))
    .map((route) => [route.path.replace(/^\//, ''), route])
);
const publicPages = Object.fromEntries(
  sitemapRoutes.map((route) => [route.path.replace(/^\//, '') || '', route])
);

const upsertTag = (html, pattern, tag) => {
  if (pattern.test(html)) return html.replace(pattern, tag);
  return html.replace('</head>', `    ${tag}\n  </head>`);
};

const escapeHtml = (value = '') => String(value)
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#39;');

const renderBlogInline = (value = '') => escapeHtml(value)
  .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
  .replace(/\[([^\]]+)\]\(([^\s)]+)\)/g, (_match, label, href) => {
    if (!/^(https?:\/\/|mailto:|tel:|\/(?!\/)|#)/i.test(href)) return label;
    const safeHref = escapeHtml(href);
    return href.startsWith('/') || href.startsWith('#')
      ? `<a href="${safeHref}">${label}</a>`
      : `<a href="${safeHref}" rel="noopener noreferrer">${label}</a>`;
  });

const renderBlogContentHtml = (content = '', imageLink = '') => {
  const lines = content.split(/\r?\n/);
  const output = [];
  for (let index = 0; index < lines.length;) {
    const line = lines[index].trim();
    if (!line) { index += 1; continue; }
    const image = line.match(/^!\[([^\]]*)\]\(([^\s)]+)\)$/);
    if (image && image[2].startsWith('/')) {
      const imageHtml = `<img src="${escapeHtml(image[2])}" alt="${escapeHtml(image[1])}" loading="lazy">`;
      output.push(`<figure>${imageLink ? `<a href="${escapeHtml(imageLink)}" aria-label="Shop the Touch Smart Ring">${imageHtml}</a>` : imageHtml}<figcaption>${escapeHtml(image[1])}</figcaption></figure>`);
      index += 1;
      continue;
    }
    const heading = line.match(/^(#{2,3})\s+(.+)$/);
    if (heading) {
      const level = heading[1].length;
      output.push(`<h${level}>${renderBlogInline(heading[2])}</h${level}>`);
      index += 1;
      continue;
    }
    const isList = /^(?:-\s|\d+\.\s)/.test(line);
    if (isList) {
      const ordered = /^\d+\.\s/.test(line);
      const tag = ordered ? 'ol' : 'ul';
      const marker = ordered ? /^\d+\.\s/ : /^-\s/;
      const items = [];
      while (index < lines.length && marker.test(lines[index].trim())) {
        items.push(`<li>${renderBlogInline(lines[index].trim().replace(marker, ''))}</li>`);
        index += 1;
      }
      output.push(`<${tag}>${items.join('')}</${tag}>`);
      continue;
    }
    if (line.startsWith('|') && /^\|[\s:|\-]+\|$/.test(lines[index + 1]?.trim() || '')) {
      const cells = (row) => row.trim().slice(1, -1).split('|').map((cell) => cell.trim());
      const headers = cells(line).map((cell) => `<th scope="col">${renderBlogInline(cell)}</th>`).join('');
      index += 2;
      const rows = [];
      while (index < lines.length && lines[index].trim().startsWith('|')) {
        rows.push(`<tr>${cells(lines[index++]).map((cell) => `<td>${renderBlogInline(cell)}</td>`).join('')}</tr>`);
      }
      output.push(`<div class="blog-static-table"><table><thead><tr>${headers}</tr></thead><tbody>${rows.join('')}</tbody></table></div>`);
      continue;
    }
    const paragraph = [line];
    index += 1;
    while (index < lines.length && lines[index].trim() && !/^(#{2,3}\s|[-*]\s|\d+\.\s|\|)/.test(lines[index].trim()) && !/^!\[/.test(lines[index].trim())) {
      paragraph.push(lines[index++].trim());
    }
    output.push(`<p>${renderBlogInline(paragraph.join(' '))}</p>`);
  }
  return output.join('\n');
};

const renderStaticBlogArticle = (post) => {
  const productHref = post.featuredProduct?.href || '';
  const heroImage = post.image
    ? `<figure>${productHref ? `<a href="${escapeHtml(productHref)}" aria-label="Shop the Touch Smart Ring">` : ''}<img src="${escapeHtml(post.image)}" alt="${escapeHtml(post.imageAlt || post.title)}">${productHref ? '</a>' : ''}<figcaption>${escapeHtml(post.imageAlt || post.title)}</figcaption></figure>`
    : '';
  return `<noscript>
  <main class="static-blog-article">
    <article>
      <header><p>TheFutureX Journal | Wearable Technology</p><h1>${escapeHtml(post.title)}</h1><p>${escapeHtml(post.excerpt || '')}</p></header>
      ${heroImage}
      <div class="static-blog-article__content">${renderBlogContentHtml(post.content, productHref)}</div>
      ${post.faqs?.length ? `<section><h2>Frequently asked questions</h2>${post.faqs.map((faq) => `<details><summary>${escapeHtml(faq.question)}</summary><p>${renderBlogInline(faq.answer)}</p></details>`).join('')}</section>` : ''}
      <p><a href="${escapeHtml(post.featuredProduct?.href || '/blog')}">${escapeHtml(post.featuredProduct ? `Explore ${post.featuredProduct.name}` : 'Explore TheFutureX')}</a></p>
    </article>
  </main>
</noscript>`;
};

const crawlerDisallowRules = [
  '/admin',
  '/api/',
  '/checkout',
  '/payment',
  '/profile',
  '/login',
  '/signup',
  '/cart',
  '/verify-phone',
];

const buildRobotsBlock = (userAgent) =>
  `User-agent: ${userAgent}\nAllow: /\n${crawlerDisallowRules.map((path) => `Disallow: ${path}`).join('\n')}`;

const buildHomepageJsonLd = () => `    <script id="homepage-json-ld" type="application/ld+json">${JSON.stringify({
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': `${SITE_URL}/#organization`,
      name: BRAND_NAME,
      alternateName: ['TFX', 'TheFutureX'],
      url: `${SITE_URL}/`,
      logo: `${SITE_URL}/images/tfx-google-logo.webp`,
      sameAs: [
        'https://www.instagram.com/thefuturex.in/',
        'https://www.linkedin.com/in/thefuture-x-088216419/',
        'https://x.com/x_the19117',
      ],
    },
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      name: BRAND_NAME,
      url: `${SITE_URL}/`,
      publisher: { '@id': `${SITE_URL}/#organization` },
    },
  ],
})}</script>`;

const getProductUrl = (product) => `${SITE_URL}/product/${product.canonicalSlug || product.slug}`;

const injectPageSeo = (html, { title, description, url, image = DEFAULT_IMAGE, type = 'website', jsonLd = '', keywords = [] }) => {
  const imageUrl = resolveUrl(image);
  const normalizedKeywords = normalizeSeoKeywords(keywords);
  let next = html
    .replace(/<meta\s+name="keywords"\s+[^>]*>/gi, '')
    .replace(/<title>[\s\S]*?<\/title>/i, `<title>${htmlEscape(title)}</title>`)
    .replace(/<meta\s+property="og:type"\s+content="[^"]*"\s*\/?>/i, `<meta property="og:type" content="${htmlEscape(type)}" />`);

  next = upsertTag(next, /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i, `<meta name="description" content="${htmlEscape(description)}" />`);
  if (normalizedKeywords.length) {
    next = next.replace('</head>', () => `    <meta name="keywords" content="${htmlEscape(normalizedKeywords.join(', '))}" />\n  </head>`);
  }
  next = upsertTag(next, /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i, `<link rel="canonical" href="${htmlEscape(url)}" />`);
  next = upsertTag(next, /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i, `<meta property="og:title" content="${htmlEscape(title)}" />`);
  next = upsertTag(next, /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i, `<meta property="og:description" content="${htmlEscape(description)}" />`);
  next = upsertTag(next, /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i, `<meta property="og:url" content="${htmlEscape(url)}" />`);
  next = upsertTag(next, /<meta\s+property="og:image"\s+content="[^"]*"\s*\/?>/i, `<meta property="og:image" content="${htmlEscape(imageUrl)}" />`);
  next = upsertTag(next, /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i, `<meta name="twitter:title" content="${htmlEscape(title)}" />`);
  next = upsertTag(next, /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i, `<meta name="twitter:description" content="${htmlEscape(description)}" />`);
  next = upsertTag(next, /<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/?>/i, `<meta name="twitter:image" content="${htmlEscape(imageUrl)}" />`);

  return jsonLd ? next.replace('</head>', `${jsonLd}\n  </head>`) : next;
};

const baseHtml = readFileSync(indexFile, 'utf8');
// Keep the compiled SPA shell for live product pages, including products added after a build.
writeFileSync(join(distDir, 'product-shell.html'), baseHtml, 'utf8');
let catalogAvailable = true;
const remoteProducts = await getRemoteProducts({ includeReviews: true }).catch((error) => {
  catalogAvailable = false;
  console.warn('Could not build catalog snapshots:', error.message);
  return [];
});
// A production snapshot must represent the live catalog. Vercel exposes VERCEL=1
// during builds; other CI systems can opt in with REQUIRE_LIVE_PRODUCT_DATA=true.
// This turns a transient Firestore/network problem into a failed deploy rather
// than quietly publishing stale fallback pricing, stock, or specifications.
const requireLiveProductData = process.env.VERCEL === '1' || process.env.REQUIRE_LIVE_PRODUCT_DATA === 'true';
if (requireLiveProductData && !catalogAvailable) {
  throw new Error('Live Firestore product data was unavailable. Refusing to publish SEO snapshots from static fallbacks.');
}
const productRecords = (catalogAvailable && !remoteProducts.length ? [] : mergeProductSeoRecords(remoteProducts)).filter(product => product.slug === product.canonicalSlug);
const remoteCategories = await getRemoteCatalogCategories().catch((error) => {
  console.warn('Could not load category SEO during build:', error.message);
  return [];
});
const categoryPages = getCatalogCategoryPages(remoteCategories);
Object.values(blogPages).forEach((page) => {
  if (page.post) page.post.image = getBlogProductImage(page.post, productRecords) || page.post.image;
});
const publishedRoutes = [...sitemapRoutes, ...staticPublishedBlogPosts, ...remoteBlogRoutes].map(({ path }) => path.replace(/^\//, ''));
const standaloneBlogPaths = new Set(fanGuideRoutes.map(({ path }) => path));
const routes = new Set(['', ...spaFallbackRoutes, ...publishedRoutes, ...Object.keys(categoryPages)].filter((route) =>
  !standaloneBlogPaths.has('/' + route) && !route.startsWith('product/')
));

let snapshotCount = 0;
for (const product of remoteProducts) {
  const slug = getProductSlug(product);
  if (!slug) continue;
  for (const color of ['', ...getColorVariants(product).map(({ slug }) => slug)]) {
    const html = renderProductPage(baseHtml, product, color);
    const target = join(distDir, process.env.VERCEL === '1' ? '_catalog/products' : 'product', slug, color, 'index.html');
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, html, 'utf8');
    snapshotCount += 1;
  }
  for (const { slug: colour, sizeKey } of getListingVariants(product)) {
    if (!sizeKey) continue;
    const target = join(distDir, '_catalog/variant-options', slug, colour, sizeKey + '.html');
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, renderProductPage(baseHtml, product, colour, sizeKey), 'utf8');
    snapshotCount += 1;
  }
}

const getRouteHtml = (route) => {
  if (route === 'shop') return renderCategoryPage(baseHtml, 'shop/all', productRecords, categoryPages);
  if (route === '') {
    const title = 'Smart Bands & Fitness Trackers Online India | TheFutureX';
    const description = 'Buy smart bands, fitness trackers, smart rings & bladeless fans online in India. Heart rate, sleep & health tracking with the TheFutureX SmartWear app.';
    const html = injectPageSeo(baseHtml, {
      title,
      description,
      url: `${SITE_URL}/`,
      image: DEFAULT_IMAGE,
      jsonLd: `${buildHomepageJsonLd()}\n    <script id="homepage-faq-json-ld" type="application/ld+json">${JSON.stringify(homepageFaqSchema)}</script>`,
    });
    return html;
  }

  if (Object.hasOwn(categoryPages, route)) return renderCategoryPage(baseHtml, route, productRecords, categoryPages);

  const blogPage = blogPages[route];
  if (blogPage) {
    const title = blogSeoOverrides[route]?.title || blogPage.title;
    const html = injectPageSeo(baseHtml, {
      title,
      description: blogPage.description,
      url: `${SITE_URL}/${route}`,
      image: blogPage.post?.image || DEFAULT_IMAGE,
      keywords: blogPage.keywords,
      type: 'article',
      jsonLd: blogPage.post ? `<script id="blog-article-json-ld" type="application/ld+json">${JSON.stringify({
        '@context': 'https://schema.org', '@type': 'Article', headline: blogPage.post.title,
        description: blogPage.description, image: resolveUrl(blogPage.post.image),
        mainEntityOfPage: `${SITE_URL}/${route}`, datePublished: blogPage.post.updatedAt, dateModified: blogPage.post.updatedAt,
        author: { '@type': 'Organization', name: 'TheFutureX' },
      }).replace(/</g, '\\u003c')}</script>` : '',
    });
    return blogPage.post
      ? html.replace('</body>', `${renderStaticBlogArticle(blogPage.post)}\n  </body>`)
      : html;
  }

  const infoPage = infoPages[route];
  if (infoPage) {
    const html = injectPageSeo(baseHtml, {
      title: `${infoPage.label} | TheFutureX`,
      description: `${infoPage.label} information and guidance from TheFutureX.`,
      url: `${SITE_URL}/${route}`,
      image: DEFAULT_IMAGE,
    });
    return html;
  }

  const publicPage = publicPages[route];
  if (publicPage) {
    const html = injectPageSeo(baseHtml, {
      title: `${publicPage.label} | TheFutureX`,
      description: `${publicPage.label} from TheFutureX.`,
      url: `${SITE_URL}/${route}`,
      image: DEFAULT_IMAGE,
    });
    return html;
  }

  return baseHtml;
};

for (const route of routes) {
  const cleanRoute = String(route || '').replace(/^\/+/, '').replace(/\/+$/, '');
  const categorySnapshot = process.env.VERCEL === '1' && (cleanRoute === 'shop' || Object.hasOwn(categoryPages, cleanRoute));
  const target = cleanRoute ? join(distDir, categorySnapshot ? '_catalog/categories' : '', cleanRoute, 'index.html') : indexFile;
  const html = getRouteHtml(cleanRoute);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, html, 'utf8');
}

if (process.env.VERCEL === '1') {
  for (const file of ['sitemap.xml', 'sitemap.html', 'product-feed.xml', 'product-feed.csv']) {
    const target = join(distDir, file);
    if (existsSync(target)) unlinkSync(target);
  }
} else {
  const { xml, html } = await generateSitemaps(remoteProducts, remoteCategories, remotePublishedBlogPosts);
  writeFileSync(join(distDir, 'sitemap.xml'), xml, 'utf8');
  writeFileSync(join(distDir, 'sitemap.html'), html, 'utf8');
  writeFileSync(join(distDir, 'product-feed.xml'), await generateMerchantFeedXML(remoteProducts), 'utf8');
  writeFileSync(join(distDir, 'product-feed.csv'), await generateMerchantFeedCSV(remoteProducts), 'utf8');
}
writeFileSync(
  join(distDir, 'robots.txt'),
  `${['*', 'OAI-SearchBot', 'GPTBot', 'Google-Extended', 'ClaudeBot', 'PerplexityBot', 'Applebot-Extended'].map(buildRobotsBlock).join('\n\n')}\n\nSitemap: ${SITE_URL}/sitemap.xml\nLLMS: ${SITE_URL}/llms.txt\n`,
  'utf8'
);

console.log(`Copied ${routes.size} SPA route fallbacks with ${snapshotCount} product snapshots.`);
process.exit(0);
