import type { Product } from '../types';
import { getCatalogOffer, withVariantPricing } from './catalogPricing.js';
import { getMerchantProductId, getVariantProductId } from './merchantProductId.js';
import { getColorVariants, getListingIdentifiers, getListingVariants, getMerchantAvailability, getVariantAvailability, getVariantUrl } from './productOfferAvailability.js';
import { buildProductSeoRecord, getProductSlug, resolveUrl, SITE_URL, stripHtml } from './productSeoData.js';
import { buildReviewSchema, buildSalePriceSpecification, productOfferPolicies } from './productSchema.js';
import { getProductOverview } from './productOverviews.js';
import { getProductDetailContent } from './productDetailContent.ts';
import { correctRingModel, getProductModelNumbers } from './productModel.ts';
import { getProductFaqs, getProductWarranty } from './productFaqs.ts';
import { buildFaqSchema } from './faqSchema.js';
import { getQ8ProContent, Q8_PRO_TITLE } from './q8ProContent.ts';
import { get4319bContent, WALL_MOUNT_4319B_TITLE } from './wallMount4319bContent.ts';
import { QG830_TITLE } from './qg830Content.ts';
import { TP09_PRO_LISTING_TITLE } from './tp09ProContent.ts';
import { TP02_PLUS_LISTING_TITLE } from './tp02PlusContent.ts';
import { TP12_LISTING_TITLE } from './tp12Content.ts';
import { TP02_THREE_IN_ONE_LISTING_TITLE } from './tp02ThreeInOneContent.ts';
import { DISPLAY_PRO_RING_TITLE } from './displayProRingContent.ts';
import { TOUCH_SMART_RING_TITLE } from './touchSmartRingContent.ts';
import { SMART_BAND_2208A_SLUG, SMART_BAND_2208A_TITLE, SMART_BAND_2208A_SPECS } from './smartBand2208AContent.ts';
import { SMART_SLEEP_MONITOR_SLUG, SMART_SLEEP_MONITOR_SPECS } from './smartSleepMonitoringContent.ts';

const categoryPaths: Record<string, string> = {
  'smart bands': '/smart-bands',
  'smart rings': '/smart-rings',
  'smart fans': '/bladeless-fan',
  'smart monitoring': '/smart-monitoring',
};

export const organizationSchema = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  '@id': SITE_URL + '/#organization',
  name: 'The Future X',
  url: SITE_URL + '/',
  logo: resolveUrl('/images/tfx-google-logo.webp'),
};

export const buildBreadcrumbSchema = (items: Array<{ name: string; url: string }>) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [{ name: 'Home', url: SITE_URL + '/' }, ...items].map(({ name, url }, index) => ({
    '@type': 'ListItem', position: index + 1, name, item: url,
  })),
});

const listingTitles: Record<string, string> = {
  'tfx-smart-10x-air': QG830_TITLE,
  'tfxhot-and-coolair-pro': TP09_PRO_LISTING_TITLE,
  'tfx-breeze-pro': TP02_PLUS_LISTING_TITLE,
  'tfx-luxair-pro': TP12_LISTING_TITLE,
  'tfx-pureair-3-in-1': TP02_THREE_IN_ONE_LISTING_TITLE,
  'tfx-display-pro-smart-ring': DISPLAY_PRO_RING_TITLE,
  'tfx-touch-smart-ring': TOUCH_SMART_RING_TITLE,
  [SMART_BAND_2208A_SLUG]: SMART_BAND_2208A_TITLE,
};

export const getProductHeading = (product: Product) =>
  product.useCatalogTitle ? product.name :
    getQ8ProContent(product) ? Q8_PRO_TITLE :
    get4319bContent(product) ? WALL_MOUNT_4319B_TITLE :
      listingTitles[getProductSlug(product)] || product.name;

const availabilityNames = {
  in_stock: ['InStock', 'In stock'],
  out_of_stock: ['OutOfStock', 'Out of stock'],
  preorder: ['PreOrder', 'Preorder'],
  backorder: ['BackOrder', 'Backorder'],
};

export const getProductPresentation = (input: Product, colorSlug = '', sizeKey = '') => {
  const product = correctRingModel({ ...input, slug: getProductSlug(input) });
  const seo = buildProductSeoRecord(product);
  if (!seo) return null;
  const colors = getColorVariants(product);
  const variants = getListingVariants(product);
  const variant = colors.find(({ slug }) => slug === colorSlug);
  const listing = sizeKey ? variants.find((item) => item.slug === colorSlug && item.sizeKey === sizeKey)
    : variants.find((item) => item.slug === colorSlug && !item.sizeKey);
  if ((colorSlug && !variant) || (sizeKey && !listing)) return null;
  const url = getVariantUrl(product, variant);
  const name = getProductHeading(product);
  const title = seo.seoTitle + (variant ? ' – ' + variant.name : '') + (listing?.size ? ' – Size ' + listing.size : '');
  const detail = getProductDetailContent(product);
  const overview = stripHtml(product.shortDescription || '') ||
    (product.useCatalogDescription ? stripHtml(product.description || '') : getProductOverview(product, seo.canonicalSlug)?.description) ||
    detail?.description || stripHtml(product.description || '') || seo.metaDescription;
  const description = stripHtml(product.description || '') || stripHtml(detail?.html || '') || overview;
  const features = product.features?.length ? product.features : detail?.features || [];
  const defaultSpecs = seo.slug === SMART_BAND_2208A_SLUG ? SMART_BAND_2208A_SPECS :
    seo.slug === SMART_SLEEP_MONITOR_SLUG ? SMART_SLEEP_MONITOR_SPECS : detail?.specs;
  const specs = { ...defaultSpecs, ...seo.specs };
  const model = getProductModelNumbers({ ...product, specs })[0];
  const warranty = getProductWarranty(product);
  const faqs = getProductFaqs(product);
  const reviews = buildReviewSchema(product.reviews);
  const getImages = (option?: { images: string[] }) => {
    const optionImages = option?.images.map(resolveUrl).filter(Boolean);
    return optionImages?.length ? optionImages : seo.images;
  };
  const images = getImages(listing || variant);
  const offer = getCatalogOffer(withVariantPricing(product, listing || variants.find((item) => item.slug === colorSlug)));
  const availabilityKey = listing || variant ? getVariantAvailability(listing || variant) : getMerchantAvailability(product);
  const stockLabel = availabilityNames[availabilityKey][1];
  const category = { name: product.category || 'Products', url: SITE_URL + (categoryPaths[product.category?.toLowerCase().trim()] || '/shop/all') };
  const groupUrl = getVariantUrl(product, null);
  const groupId = groupUrl + '#product-group';
  const merchantGroupId = getMerchantProductId(product);
  const shared = {
    name,
    description: overview,
    brand: { '@type': 'Brand', name: product.brand || 'TheFutureX' },
    category: category.name,
    ...(model ? { model } : {}),
  };
  const buildOffer = (offerUrl: string, price: ReturnType<typeof getCatalogOffer>, availability: keyof typeof availabilityNames) =>
    Number.isFinite(price.currentPrice) && price.currentPrice > 0 ? { offers: {
      '@type': 'Offer',
      url: offerUrl,
      price: price.currentPrice,
      priceCurrency: 'INR',
      availability: 'https://schema.org/' + availabilityNames[availability][0],
      itemCondition: 'https://schema.org/NewCondition',
      seller: { '@id': organizationSchema['@id'] },
      ...productOfferPolicies,
      ...buildSalePriceSpecification(price.regularPrice, price.currentPrice),
    } } : {};
  const identifiers = (option?: typeof listing) => Object.fromEntries(
    Object.entries(getListingIdentifiers(product, option)).filter(([, value]) => value)
  );
  const schema = variants.length > 1 ? {
    '@context': 'https://schema.org',
    '@type': 'ProductGroup',
    '@id': groupId,
    url: groupUrl,
    ...shared,
    image: seo.images,
    ...reviews,
    productGroupID: merchantGroupId,
    variesBy: (['color', 'size', 'material'] as const)
      .filter((attribute) => new Set(variants.map((item) => String(item[attribute] || '').trim().toLowerCase()).filter(Boolean)).size > 1)
      .map((attribute) => 'https://schema.org/' + attribute),
    hasVariant: variants.map((item) => {
      const variantUrl = getVariantUrl(product, item);
      return {
        '@type': 'Product',
        '@id': variantUrl + '#product',
        ...shared,
        name: name + ' – ' + item.name,
        url: variantUrl,
        sku: item.sku || getVariantProductId(product, item),
        image: getImages(item),
        color: item.color,
        ...(item.size ? { size: item.size } : {}),
        ...(item.material ? { material: item.material } : {}),
        ...identifiers(item),
        ...buildOffer(variantUrl, getCatalogOffer(withVariantPricing(product, item)), getVariantAvailability(item)),
      };
    }),
  } : {
    '@context': 'https://schema.org',
    '@type': 'Product',
    '@id': url + '#product',
    url,
    ...shared,
    image: images,
    sku: listing?.sku || (variant ? getVariantProductId(product, listing || variant) : product.sku?.trim() || merchantGroupId),
    ...(variant ? { color: listing?.color || variant.name } : {}),
    ...(listing?.size ? { size: listing.size } : {}),
    ...(listing?.material ? { material: listing.material } : {}),
    ...identifiers(listing),
    ...reviews,
    ...buildOffer(getVariantUrl(product, listing || variant), offer, availabilityKey),
  };
  const schemas = {
    'product-json-ld': schema,
    'product-breadcrumb-json-ld': buildBreadcrumbSchema([category, { name, url }]),
    'product-faq-json-ld': buildFaqSchema(faqs),
    'organization-json-ld': organizationSchema,
  };
  return {
    url, name, title, overview, description, features, specs, model, stockLabel, warranty,
    faqs, reviews, images, offer, category, schemas, variant, listing, metaDescription: seo.metaDescription, keywords: seo.keywords,
  };
};
