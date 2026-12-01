import { getProductPresentation } from './productPresentation.ts';

export const escapeHtml = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[char]));
export const safeJson = (data) => JSON.stringify(data).replace(/</g, '\\u003c');
export const jsonLdTag = (id, data) =>
  `<script id="${id}" type="application/ld+json">${safeJson(data)}</script>`;

export const renderCatalogShell = (shell, { title, url, metaDescription, image, type, schemas, keywords = [], price = 0 }) => {
  const socialProperties = {
    'og:title': title, 'og:description': metaDescription, 'og:url': url, 'og:image': image,
    'og:type': type, 'og:site_name': 'TheFutureX',
    ...(type === 'product' && Number.isFinite(price) && price > 0
      ? { 'product:price:amount': price.toFixed(2), 'product:price:currency': 'INR' }
      : {}),
  };
  const metadata = [
    `<title>${escapeHtml(title)}</title>`,
    `<meta name="description" content="${escapeHtml(metaDescription)}">`,
    ...(keywords.length ? [`<meta name="keywords" content="${escapeHtml(keywords.join(', '))}">`] : []),
    `<link rel="canonical" href="${escapeHtml(url)}">`,
    ...Object.entries(socialProperties)
      .map(([key, value]) => `<meta property="${key}" content="${escapeHtml(value)}">`),
    ...Object.entries({ 'twitter:card': 'summary_large_image', 'twitter:title': title, 'twitter:description': metaDescription, 'twitter:image': image })
      .map(([key, value]) => `<meta name="${key}" content="${escapeHtml(value)}">`),
    ...Object.entries(schemas).filter(([, data]) => data).map(([id, data]) => jsonLdTag(id, data)),
  ].join('\n');
  return shell
    .replace(/<title>[\s\S]*?<\/title>/gi, '')
    .replace(/<meta\b[^>]*(?:name="(?:description|keywords|twitter:(?:card|title|description|image))"|property="(?:og:[^"]*|product:price:(?:amount|currency))")[^>]*>/gi, '')
    .replace(/<link\b[^>]*rel="canonical"[^>]*>/gi, '')
    .replace(/<script\b[^>]*type="application\/ld\+json"[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<noscript>\s*<main\b[\s\S]*?<\/noscript>/gi, '')
    .replace('</head>', () => `${metadata}\n</head>`);
};

export const renderProductPage = (shell, product, colorSlug = '', sizeKey = '') => {
  const page = getProductPresentation(product, colorSlug, sizeKey);
  if (!page) return null;

  const { title, url, images, offer, schemas, metaDescription, keywords } = page;
  return renderCatalogShell(shell, {
    title, url, metaDescription, image: images[0], type: 'product', schemas, keywords, price: offer.currentPrice,
  });
};
