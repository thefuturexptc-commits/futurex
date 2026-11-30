import { getProductSlug } from './productSeoData.js';
import { getMerchantProductId, getVariantProductId } from './merchantProductId.js';
export { getMerchantProductId };
import { getListingIdentifiers, getListingVariants, getMerchantAvailability, getMerchantVariantOptions, getVariantAvailability, getVariantUrl } from './productOfferAvailability.js';
import { initializeApp, getApps, getApp } from 'firebase/app';
import { collection, doc, getDocFromServer, getDocs, getDocsFromServer, getFirestore, query, where } from 'firebase/firestore';
import { isCatalogProductPublished } from './catalogVisibility.js';
import { withVariantPricing } from './catalogPricing.js';
import { getMerchantPricing } from './merchantPricing.js';
import { withProductReviewSummary } from './productSchema.js';
import { getCatalogDescription as buildDescription, getMerchantTitle } from './catalogProductCopy.js';
export { buildDescription, getMerchantTitle };
import { getFallbackProductImageUrl } from './productImageFallback.js';

const SITE_URL = (process.env.SITE_URL || process.env.PUBLIC_SITE_URL || process.env.VITE_PUBLIC_SITE_URL || 'https://thefuturex.in').replace(/\/+$/, '');
const BRAND = process.env.MERCHANT_FEED_BRAND || 'TheFutureX';

const firebaseConfig = {
  apiKey: process.env.VITE_FIREBASE_API_KEY || process.env.FIREBASE_API_KEY || 'AIzaSyDx62Wa4HSx97I-91AqC3poaMzcNrpfKAc',
  authDomain: process.env.VITE_FIREBASE_AUTH_DOMAIN || process.env.FIREBASE_AUTH_DOMAIN || 'futurexweb-ae46b.firebaseapp.com',
  projectId: process.env.VITE_FIREBASE_PROJECT_ID || process.env.FIREBASE_PROJECT_ID || 'futurexweb-ae46b',
  storageBucket: process.env.VITE_FIREBASE_STORAGE_BUCKET || process.env.FIREBASE_STORAGE_BUCKET || 'futurexweb-ae46b.firebasestorage.app',
  messagingSenderId: process.env.VITE_FIREBASE_MESSAGING_SENDER_ID || process.env.FIREBASE_MESSAGING_SENDER_ID || '721727785001',
  appId: process.env.VITE_FIREBASE_APP_ID || process.env.FIREBASE_APP_ID || '1:721727785001:web:f0ed7c4ed7555e018ef438',
  measurementId: process.env.VITE_FIREBASE_MEASUREMENT_ID || process.env.FIREBASE_MEASUREMENT_ID || 'G-JD32TH0PJS',
};

const xmlEscape = (value = '') =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');

const resolveUrl = (value = '') => {
  const url = String(value || '').trim();
  if (!url || url.startsWith('data:') || url.startsWith('blob:')) return '';
  if (/^https?:\/\//i.test(url)) return url;
  if (url.startsWith('//')) return `https:${url}`;
  if (url.startsWith('/')) return `${SITE_URL}${url}`;
  return `${SITE_URL}/${url.replace(/^\.?\//, '')}`;
};

const flattenValues = (value) => {
  if (!value) return [];
  if (typeof value === 'string') return [value];
  if (Array.isArray(value)) return value.flatMap(flattenValues);
  if (typeof value === 'object') return Object.values(value).flatMap(flattenValues);
  return [];
};

const collectImages = (product) => {
  const values = [
    product.images,
    product.image,
    product.imageLink,
    product.additionalImageLink,
    product.additionalImageLinks,
    product.additional_image_link,
    product.additional_image_links,
    product.imagesByColor,
    ...(Array.isArray(product.colors) ? product.colors.map((color) => color.images) : []),
    ...(Array.isArray(product.variants) ? product.variants.map((variant) => variant.images) : []),
  ];

  const seen = new Set();
  const images = flattenValues(values)
    .map(resolveUrl)
    .filter((url) => /^https?:\/\//i.test(url))
    .filter((url) => {
      if (seen.has(url)) return false;
      seen.add(url);
      return true;
    });
  return images.length ? images : [resolveUrl(getFallbackProductImageUrl(product))];
};

const collectVideos = (product) => {
  const values = [
    product.videoUrl,
    product.videoByColor,
    ...(Array.isArray(product.variants) ? product.variants.map((variant) => variant?.videoUrl) : []),
  ];
  const seen = new Set();
  return flattenValues(values)
    .map(resolveUrl)
    .filter((url) => /^https?:\/\//i.test(url))
    .filter((url) => /(?:youtube\.com|youtu\.be)/i.test(url) || /\.(?:mpg|mp4|wmv|avi|mov|flv|mpeg|mpegps)(?:[?#]|$)/i.test(url))
    .filter((url) => {
      if (seen.has(url)) return false;
      seen.add(url);
      return true;
    })
    .slice(0, 10);
};

const getAvailabilityDate = (product) => {
  const date = String(product.availabilityDate || product.availability_date || '').trim();
  return /^\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}(?::\d{2})?(?:Z|[+-]\d{2}:?\d{2})?)?$/.test(date) ? date : '';
};

const getSpec = (product, names) => {
  const specs = product.specs || {};
  const key = Object.keys(specs).find((candidate) => names.some((name) => candidate.toLowerCase() === name));
  return key ? String(specs[key] || '').trim() : '';
};

const getColors = (product) => {
  const colors = [
    ...(Array.isArray(product.colors) ? product.colors.map((color) => typeof color === 'string' ? color : color?.name) : []),
    ...(Array.isArray(product.variants) ? product.variants.map((variant) => variant?.color || variant?.colorName) : []),
  ];
  return [...new Set(colors.map((color) => String(color || '').trim()).filter(Boolean))];
};

const withTimeout = (promise, timeoutMs) =>
  Promise.race([
    promise,
    new Promise((_, reject) => {
      setTimeout(() => reject(new Error(`Merchant feed product fetch timed out after ${timeoutMs}ms`)), timeoutMs);
    }),
  ]);

export const getRemoteProducts = async ({ includeReviews = false, requireReviews = false } = {}) => {
  const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
  const db = getFirestore(app);
  const snapshot = await withTimeout(getDocsFromServer(collection(db, 'products')), 6500);

  const products = snapshot.docs
    .map((doc) => ({ ...doc.data(), id: doc.id }))
    .filter(isCatalogProductPublished)
    .filter((product) => typeof product?.name === 'string' && product.name.trim().length > 0);
  if (!includeReviews) return products;
  try {
    const reviews = await withTimeout(getDocs(collection(db, 'product_reviews')), 6500);
    const rows = reviews.docs.map((doc) => ({ ...doc.data(), id: doc.id }));
    return products.map((product) => withProductReviewSummary(product, rows.filter((review) => review.productId === product.id)));
  } catch (error) {
    if (requireReviews) throw error;
    console.warn('Public review fetch failed; using saved product reviews.');
    return products.map(product => withProductReviewSummary(product));
  }
};

export const getRemoteProductById = async (id) => {
  const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
  const snapshot = await withTimeout(getDocFromServer(doc(getFirestore(app), 'products', id)), 6500);
  return snapshot.exists() ? { ...snapshot.data(), id: snapshot.id } : null;
};

export const getRemoteCatalogCategories = async () => {
  const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
  const snapshot = await withTimeout(getDocs(collection(getFirestore(app), 'categories')), 3500);
  return snapshot.docs.map((doc) => doc.data());
};

export const getRemoteProductWithReviews = async (product) => {
  const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
  const reviews = query(collection(getFirestore(app), 'product_reviews'), where('productId', '==', product.id));
  try {
    const snapshot = await withTimeout(getDocs(reviews), 3500);
    return withProductReviewSummary(product, snapshot.docs.map((doc) => ({ ...doc.data(), id: doc.id })));
  } catch {
    return withProductReviewSummary(product);
  }
};

export const getMerchantReviewSkus = product => {
  const variants = getListingVariants(product);
  return variants.length ? variants.map(variant => getVariantProductId(product, variant)) : [getMerchantProductId(product)];
};

const tag = (name, value) => {
  const text = String(value ?? '').trim();
  return text ? `    <${name}>${xmlEscape(text)}</${name}>` : '';
};

const buildSingleProductItem = (product, variant = null, variants = []) => {
  if (!isCatalogProductPublished(product)) return '';
  const images = variant?.images?.length ? variant.images.map(resolveUrl).filter(Boolean) : collectImages(product);
  const imageLink = images[0];
  const slug = getProductSlug(product);

  if (!product.id || !product.name || !slug || !imageLink) return '';

  const description = buildDescription(product) || product.name;
  const availability = variant ? getVariantAvailability(variant) : getMerchantAvailability(product);
  const availabilityDate = getAvailabilityDate(product);
  const additionalImages = images.slice(1, 11).map((image) => tag('g:additional_image_link', image));
  const offer = getMerchantPricing(withVariantPricing(product, variant));
  const { gtin, mpn } = getListingIdentifiers(product, variant);

  return [
    '  <item>',
    tag('g:id', variant ? getVariantProductId(product, variant) : getMerchantProductId(product)),
    variant ? tag('g:item_group_id', getMerchantProductId(product)) : '',
    variant ? tag('g:item_group_title', getMerchantTitle(product)) : '',
    ...getMerchantVariantOptions(product, variant, variants).map(({ name, value }) =>
      `    <g:variant_option>${tag('g:name', name).trim()}${tag('g:value', value).trim()}</g:variant_option>`),
    tag('g:title', getMerchantTitle(product, variant)),
    tag('g:description', description),
    tag('g:link', getVariantUrl(product, variant)),
    tag('g:image_link', imageLink),
    ...additionalImages,
    ...collectVideos(product).map((video) => tag('g:video_link', video)),
    tag('g:availability', availability),
    availability === 'preorder' && availabilityDate ? tag('g:availability_date', availabilityDate) : '',
    tag('g:price', `${(offer.onSale ? offer.regularPrice : offer.currentPrice).toFixed(2)} INR`),
    offer.onSale ? tag('g:sale_price', `${offer.currentPrice.toFixed(2)} INR`) : '',
    tag('g:condition', 'new'),
    tag('g:brand', product.brand || BRAND),
    tag('g:product_type', product.category || ''),
    tag('g:google_product_category', product.googleProductCategory || product.google_product_category || ''),
    ...(variant ? [tag('g:color', variant.color)] : getColors(product).map((color) => tag('g:color', color))),
    tag('g:material', variant?.material || getSpec(product, ['material'])),
    tag('g:size', variant ? variant.size : getSpec(product, ['size'])),
    tag('g:gender', getSpec(product, ['gender'])),
    tag('g:age_group', getSpec(product, ['age group', 'age_group'])),
    tag('g:gtin', gtin),
    tag('g:mpn', mpn),
    tag('g:identifier_exists', gtin || mpn ? 'yes' : 'no'),
    '  </item>',
  ]
    .filter(Boolean)
    .join('\n');
};

export const buildProductItems = (product) => {
  if (!isCatalogProductPublished(product)) return [];
  const variants = getListingVariants(product);
  return variants.length
    ? variants.map((variant) => buildSingleProductItem(product, variant, variants)).filter(Boolean)
    : [buildSingleProductItem(product)].filter(Boolean);
};

export const buildProductItem = (product) => buildProductItems(product).join('\n');

export async function generateMerchantFeedXML(products = undefined) {
  products = products || await getRemoteProducts();
  const items = products.flatMap(buildProductItems).join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">
<channel>
  <title>TheFutureX Product Feed</title>
  <link>${xmlEscape(SITE_URL)}</link>
  <description>Live product feed for Google Merchant Center</description>
${items}
</channel>
</rss>`;
}

export async function generateMerchantFeedCSV(products = undefined) {
  products = products || await getRemoteProducts();
  const headers = ['id', 'item_group_id', 'title', 'description', 'link', 'image_link', 'additional_image_link', 'video_link', 'availability', 'availability_date', 'price', 'sale_price', 'condition', 'brand', 'product_type', 'google_product_category', 'color', 'material', 'size', 'gender', 'age_group', 'gtin', 'mpn', 'identifier_exists', 'item_group_title', 'variant_option'];
  const escape = (value) => `"${String(value ?? '').replace(/"/g, '""')}"`;
  const escapeOption = (value) => value.replace(/[\\,:]/g, '\\$&');
  const rows = products.flatMap((product) => {
    if (!buildProductItems(product).length) return [];
    const variants = getListingVariants(product);
    const items = variants.length ? variants : [null];
    return items.map((variant) => {
      const images = variant?.images?.length ? variant.images.map(resolveUrl).filter(Boolean) : collectImages(product);
      const offer = getMerchantPricing(withVariantPricing(product, variant));
      const availability = variant ? getVariantAvailability(variant) : getMerchantAvailability(product);
      const { gtin, mpn } = getListingIdentifiers(product, variant);
      return [
    variant ? getVariantProductId(product, variant) : getMerchantProductId(product), variant ? getMerchantProductId(product) : '', getMerchantTitle(product, variant), buildDescription(product) || product.name,
    getVariantUrl(product, variant), images[0], images.slice(1, 11).join(','),
    collectVideos(product).join(','),
    availability, availability === 'preorder' ? getAvailabilityDate(product) : '',
    `${(offer.onSale ? offer.regularPrice : offer.currentPrice).toFixed(2)} INR`,
    offer.onSale ? `${offer.currentPrice.toFixed(2)} INR` : '', 'new', product.brand || BRAND, product.category || '',
    product.googleProductCategory || product.google_product_category || '', variant?.color || getColors(product).join(', '),
    variant?.material || getSpec(product, ['material']), variant ? variant.size : getSpec(product, ['size']), getSpec(product, ['gender']), getSpec(product, ['age group', 'age_group']),
    gtin, mpn, gtin || mpn ? 'yes' : 'no',
    variant ? getMerchantTitle(product) : '',
    getMerchantVariantOptions(product, variant, variants).map(({ name, value }) => `${name}:${escapeOption(value)}`).join(','),
  ].map(escape).join(',');
    });
  });
  return [headers.join(','), ...rows].join('\n') + '\n';
}
