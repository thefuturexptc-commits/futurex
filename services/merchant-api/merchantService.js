import { isCatalogProductPublished } from '../../utils/catalogVisibility.js';
import { getMerchantPricing } from '../../utils/merchantPricing.js';
import { getListingIdentifiers, getListingVariants, getMerchantAvailability, getMerchantVariantOptions, getVariantAvailability, getVariantUrl } from '../../utils/productOfferAvailability.js';
import { getMerchantListingId, getMerchantListingOptions, getStaleColorOnlyRingOfferIds, isManagedColorOnlyRing } from '../../utils/merchantListingOptions.js';
import { withVariantPricing } from '../../utils/catalogPricing.js';
import { getMerchantProductId, getMerchantTitle, buildDescription } from '../../utils/generateMerchantFeed.js';
import { getFallbackProductImageUrl } from '../../utils/productImageFallback.js';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { isDeepStrictEqual } from 'node:util';
import { google } from 'googleapis';
import { Impersonated } from 'google-auth-library';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const loadLocalEnvFile = (filePath) => {
  if (!fs.existsSync(filePath)) return;
  for (const line of fs.readFileSync(filePath, 'utf8').split(/\r?\n/)) {
    const match = line.trim().match(/^([A-Za-z_][A-Za-z0-9_]*)=(.*)$/);
    if (!match || process.env[match[1]]) continue;
    process.env[match[1]] = match[2].replace(/^['"]|['"]$/g, '');
  }
};

// Vercel supplies environment variables directly; local development reads .env.local.
loadLocalEnvFile(path.resolve(process.cwd(), '.env.local'));

const merchantId = process.env.GOOGLE_MERCHANT_ID || process.env.MERCHANT_ID || '';
const siteUrl = (process.env.SITE_URL || process.env.PUBLIC_SITE_URL || process.env.VITE_PUBLIC_SITE_URL || 'https://thefuturex.in').replace(/\/+$/, '');
const configuredDataSource = process.env.GOOGLE_MERCHANT_DATA_SOURCE || '';
let cachedDataSource = configuredDataSource;
let dataSourceInitialization = null;
let merchantApiRegistered = false;

const getAuthConfig = () => {
  const credentialsJson = process.env.GOOGLE_SERVICE_ACCOUNT_JSON || process.env.GOOGLE_APPLICATION_CREDENTIALS_JSON;
  if (credentialsJson) return { credentials: JSON.parse(credentialsJson) };

  const credentialsPath = process.env.GOOGLE_APPLICATION_CREDENTIALS;
  if (credentialsPath) {
    const keyFile = path.isAbsolute(credentialsPath) ? credentialsPath : path.resolve(process.cwd(), credentialsPath);
    if (fs.existsSync(keyFile)) return { keyFile };
    throw new Error(`Google service account key file was not found at ${keyFile}.`);
  }

  const localKeyFile = path.join(__dirname, 'service-account.json');
  if (fs.existsSync(localKeyFile)) return { keyFile: localKeyFile };
  throw new Error('Missing Google service account credentials. Set GOOGLE_APPLICATION_CREDENTIALS or GOOGLE_SERVICE_ACCOUNT_JSON.');
};

const merchantApiScope = 'https://www.googleapis.com/auth/content';
const impersonationSourceScope = 'https://www.googleapis.com/auth/cloud-platform';
const impersonatedServiceAccount = String(process.env.GOOGLE_IMPERSONATE_SERVICE_ACCOUNT || '').trim();

let auth;

let impersonatedAuthClient;
const getAuthClient = async () => {
  const directAuth = process.env.GOOGLE_MERCHANT_DIRECT_AUTH === 'true';
  // Credentials are needed for submission, not for building or validating payloads.
  auth ||= new google.auth.GoogleAuth({
    ...getAuthConfig(),
    scopes: [impersonatedServiceAccount && !directAuth ? impersonationSourceScope : merchantApiScope],
  });
  if (directAuth || !impersonatedServiceAccount) return auth.getClient();
  if (!impersonatedAuthClient) {
    const sourceClient = await auth.getClient();
    impersonatedAuthClient = new Impersonated({
      sourceClient,
      targetPrincipal: impersonatedServiceAccount,
      targetScopes: [merchantApiScope],
      lifetime: 3600,
    });
  }
  return impersonatedAuthClient;
};
const accountName = () => {
  if (!merchantId) throw new Error('Missing GOOGLE_MERCHANT_ID.');
  return `accounts/${merchantId}`;
};

const apiRequest = async ({ version, path: apiPath, method = 'GET', params, data }) => {
  const client = await getAuthClient();
  const response = await client.request({
    url: `https://merchantapi.googleapis.com/${version}/${apiPath}`,
    method,
    params,
    data,
  });
  return response.data;
};

// Read processed listings to verify what Merchant Center actually received.
export const listMerchantProducts = async () => {
  const products = [];
  let pageToken = '';
  do {
    const page = await apiRequest({
      version: 'products/v1',
      path: `${accountName()}/products`,
      params: { pageSize: 250, ...(pageToken ? { pageToken } : {}) },
    });
    products.push(...(page.products || []));
    pageToken = page.nextPageToken || '';
  } while (pageToken);
  return products;
};

const ensureProductDataSource = async ({ allowCreate = true } = {}) => {
  if (cachedDataSource) return cachedDataSource;
  if (dataSourceInitialization) return dataSourceInitialization;

  dataSourceInitialization = (async () => {
    const parent = accountName();
    let pageToken = '';
    do {
      const page = await apiRequest({
        version: 'datasources/v1',
        path: `${parent}/dataSources`,
        params: { pageSize: 1000, ...(pageToken ? { pageToken } : {}) },
      });
      const sources = page.dataSources || [];
      const primaryApiSource = sources.find((source) =>
        source.input === 'API' && source.primaryProductDataSource &&
        (!(source.primaryProductDataSource.countries || []).length ||
          source.primaryProductDataSource.countries.includes('IN'))
      );
      if (primaryApiSource?.name) {
        cachedDataSource = primaryApiSource.name;
        return cachedDataSource;
      }
      pageToken = page.nextPageToken || '';
    } while (pageToken);

    if (!allowCreate) throw new Error('Configure an existing primary API data source before enabling scheduled sync.');
    const created = await apiRequest({
      version: 'datasources/v1',
      path: `${parent}/dataSources`,
      method: 'POST',
      data: {
        displayName: 'TheFutureX API Product Listings',
        primaryProductDataSource: { countries: ['IN'] },
      },
    });
    if (!created.name) throw new Error('Merchant API created a data source but did not return its resource name.');
    cachedDataSource = created.name;
    return cachedDataSource;
  })();

  try {
    return await dataSourceInitialization;
  } finally {
    dataSourceInitialization = null;
  }
};

export const ensureMerchantDataSource = async () => ensureProductDataSource();

const registerMerchantApiProject = async (developerEmail) => {
  const email = String(developerEmail || '').trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error('A valid developer contact email is required for Merchant API registration.');
  }
  return apiRequest({
    version: 'accounts/v1',
    path: `${accountName()}/developerRegistration:registerGcp`,
    method: 'POST',
    data: { developerEmail: email },
  });
};

export const ensureMerchantApiRegistration = async (developerEmail) => {
  if (merchantApiRegistered) return { registeredNow: false };
  const registrationName = `${accountName()}/developerRegistration`;
  const configuredProjectNumber = String(process.env.GOOGLE_CLOUD_PROJECT_NUMBER || '').trim();
  const configuredProjectId = String(process.env.GOOGLE_CLOUD_PROJECT_ID || process.env.VITE_FIREBASE_PROJECT_ID || '').trim();
  try {
    const registration = await apiRequest({ version: 'accounts/v1', path: registrationName });
    const registeredGcpIds = (registration.gcpIds || []).map(String);
    const registeredForThisProject = [configuredProjectNumber, configuredProjectId]
      .filter(Boolean)
      .some((projectId) => registeredGcpIds.includes(projectId));
    if (registeredForThisProject) {
      merchantApiRegistered = true;
      return { registeredNow: false };
    }
  } catch (error) {
    if (error?.response?.status !== 404) throw error;
  }
  await registerMerchantApiProject(developerEmail);
  merchantApiRegistered = true;
  return { registeredNow: true };
};

const toAbsoluteUrl = (value = '') => {
  const url = String(value).trim();
  if (!url || url.startsWith('data:') || url.startsWith('blob:')) return '';
  if (/^https?:\/\//i.test(url)) return url;
  if (url.startsWith('//')) return `https:${url}`;
  if (url.startsWith('/')) return `${siteUrl}${url}`;
  return `${siteUrl}/${url.replace(/^\/+/, '')}`;
};

const flattenImageValues = (value) => {
  if (!value) return [];
  if (typeof value === 'string') return [value];
  if (Array.isArray(value)) return value.flatMap(flattenImageValues);
  if (typeof value === 'object') return Object.values(value).flatMap(flattenImageValues);
  return [];
};

const collectProductImages = (product) => {
  const values = [
    ...(Array.isArray(product.images) ? product.images : []),
    product.image, product.imageLink, product.additionalImageLink, product.additionalImageLinks,
    product.additional_image_link, product.additional_image_links,
    ...(Array.isArray(product.colors) ? product.colors.flatMap((color) => color.images || []) : []),
    ...(Array.isArray(product.variants) ? product.variants.flatMap((variant) => variant.images || []) : []),
    ...flattenImageValues(product.imagesByColor),
  ];
  const seen = new Set();
  return flattenImageValues(values).map(toAbsoluteUrl)
    .filter((url) => /^https?:\/\//i.test(url))
    .filter((url) => !seen.has(url) && seen.add(url));
};

const getSpec = (product, names) => {
  const specs = product.specs || {};
  const key = Object.keys(specs).find((candidate) => names.includes(candidate.toLowerCase()));
  return key ? String(specs[key] || '').trim() : '';
};

const getColors = (product) => [...new Set([
  ...(Array.isArray(product.colors) ? product.colors.map((color) => typeof color === 'string' ? color : color?.name) : []),
  ...(Array.isArray(product.variants) ? product.variants.map((variant) => variant?.color || variant?.colorName) : []),
  ...(Array.isArray(product.variations) ? product.variations.map((variation) => variation?.color) : []),
].map((color) => String(color || '').trim()).filter(Boolean))];

const toMerchantPrice = (amount) => ({
  amountMicros: String(Math.round(Number(amount || 0) * 1_000_000)),
  currencyCode: 'INR',
});

export const buildProductInput = (product, variant = null, variants) => {
  if (!isCatalogProductPublished(product)) throw new Error('This product is excluded from the published catalog.');
  if (!product?.id) throw new Error('Product id is required for Merchant sync.');
  const variantImages = (variant?.images || []).map(toAbsoluteUrl).filter(Boolean);
  const images = variantImages.length ? variantImages : collectProductImages(product);
  const imageLink = images[0] || toAbsoluteUrl(getFallbackProductImageUrl(product));
  if (!imageLink) throw new Error(`Product ${product.id} needs a public image URL.`);

  const offer = getMerchantPricing(withVariantPricing(product, variant));
  const productAttributes = {
    title: getMerchantTitle(product, variant),
    description: buildDescription(product) || product.name || product.id,
    link: getVariantUrl(product, variant),
    imageLink,
    availability: (variant ? getVariantAvailability(variant) : getMerchantAvailability(product)).toUpperCase(),
    condition: 'NEW',
    price: toMerchantPrice(offer.onSale ? offer.regularPrice : offer.currentPrice),
    brand: product.brand || 'TheFutureX',
  };

  if (variant) {
    productAttributes.color = variant.color || variant.name;
    productAttributes.itemGroupId = getMerchantProductId(product);
    productAttributes.itemGroupTitle = getMerchantTitle(product);
    const variantOptions = getMerchantVariantOptions(product, variant, variants);
    if (variantOptions.length) productAttributes.variantOptions = variantOptions;
  }

  const additionalImageLinks = images.filter((image) => image !== imageLink).slice(0, 10);
  if (additionalImageLinks.length) productAttributes.additionalImageLinks = additionalImageLinks;
  const category = product.googleProductCategory || product.google_product_category;
  if (category) productAttributes.googleProductCategory = category;
  const colors = getColors(product);
  if (!variant && colors.length) productAttributes.color = colors.join(' / ');
  const material = variant?.material || getSpec(product, ['material']);
  const size = variant ? variant.size : getSpec(product, ['size']);
  if (material) productAttributes.material = material;
  if (size) productAttributes.size = size;
  const { gtin, mpn } = getListingIdentifiers(product, variant);
  if (gtin) productAttributes.gtins = [String(gtin)];
  if (mpn) productAttributes.mpn = String(mpn);
  if (!gtin && !mpn) productAttributes.identifierExists = false;
  if (offer.onSale) productAttributes.salePrice = toMerchantPrice(offer.currentPrice);

  return {
    offerId: getMerchantListingId(product, variant),
    contentLanguage: 'en',
    feedLabel: 'IN',
    productAttributes,
  };
};

const indexProcessedProducts = (products) => new Map(products
  .filter((product) => product.contentLanguage === 'en' && product.feedLabel === 'IN')
  .map((product) => [product.offerId, product]));

export const assertMerchantOfferCanBeUpdated = (input, current, dataSource, { allowLinkChange = false } = {}) => {
  if (!current) return;
  if (current.dataSource && current.dataSource !== dataSource)
    throw new Error(`Review the primary data source for offer ${input.offerId} before syncing.`);
  if (!allowLinkChange && current.productAttributes?.link && current.productAttributes.link !== input.productAttributes.link)
    throw new Error(`Review the landing URL change for offer ${input.offerId} before syncing.`);
};

export const upsertProduct = async (product, processedOffers, { onlyChanged = false, pruneRingSizeOffers = true } = {}) => {
  if (!isCatalogProductPublished(product)) {
    return { merchantId, skipped: true, offerId: getMerchantProductId(product) };
  }
  const dataSource = await ensureProductDataSource({ allowCreate: !onlyChanged });
  const currentOffers = processedOffers ?? indexProcessedProducts(await listMerchantProducts());
  const variants = getListingVariants(product);
  const listingVariants = getMerchantListingOptions(product, variants);
  const inputs = listingVariants.map((variant) => buildProductInput(product, variant, listingVariants));
  const version = Date.parse(product.updatedAt);
  const synced = [];
  const blockedOffers = [];
  for (const input of inputs) {
    const current = currentOffers.get(input.offerId);
    try {
      assertMerchantOfferCanBeUpdated(input, current, dataSource, {
        allowLinkChange: isManagedColorOnlyRing(product),
      });
    } catch (error) {
      blockedOffers.push({ offerId: input.offerId, reason: error.message });
      continue;
    }
    const currentAttributes = current?.productAttributes;
    if (onlyChanged && currentAttributes &&
      Object.entries(input.productAttributes).every(([key, value]) => isDeepStrictEqual(currentAttributes[key], value)) &&
      (input.productAttributes.salePrice || !currentAttributes.salePrice)) continue;
    const inserted = await apiRequest({
      version: 'products/v1',
      path: `${accountName()}/productInputs:insert`,
      method: 'POST',
      params: { dataSource },
      data: Number.isFinite(version) ? { ...input, versionNumber: String(version) } : input,
    });
    synced.push({
      id: inserted.name,
      offerId: inserted.offerId || input.offerId,
      title: input.productAttributes.title,
      imageLink: input.productAttributes.imageLink,
      imageCount: 1 + Number(input.productAttributes.additionalImageLinks?.length || 0),
    });
  }
  const removedSizeOffers = [];
  if (pruneRingSizeOffers && isManagedColorOnlyRing(product) && inputs.length === 3 && blockedOffers.length === 0) {
    const expectedIds = new Set(inputs.map((input) => input.offerId));
    const staleIds = getStaleColorOnlyRingOfferIds(product, currentOffers, expectedIds, dataSource);
    for (const staleId of staleIds) {
      await deleteMerchantOffer(staleId, dataSource);
      removedSizeOffers.push(staleId);
    }
  }

  return { merchantId, dataSource, variantsSynced: synced.length, products: synced, blockedOffers, removedSizeOffers };
};

export const syncAllProducts = async (products = [], options = {}) => {
  if (!products.length) return [];
  const currentOffers = indexProcessedProducts(await listMerchantProducts());
  const results = new Array(products.length);
  let nextIndex = 0;
  const worker = async () => {
    while (nextIndex < products.length) {
      const index = nextIndex++;
      const product = products[index];
      try {
        const synced = await upsertProduct(product, currentOffers, options);
        const error = synced.blockedOffers?.[0]?.reason;
        results[index] = { ok: !error, productId: product.id, synced, ...(error ? { error } : {}) };
      } catch (error) {
        results[index] = {
          ok: false,
          productId: product?.id || '',
          error: error instanceof Error ? error.message : 'Merchant API sync failed.',
          status: error?.response?.status,
        };
      }
    }
  };
  await Promise.all(Array.from({ length: Math.min(4, products.length) }, worker));
  return results;
};

export const getMerchantSyncConfig = () => ({
  merchantId,
  siteUrl,
  dataSource: cachedDataSource || null,
  authMode: process.env.GOOGLE_MERCHANT_DIRECT_AUTH === 'true' ? 'direct-google-auth' : impersonatedServiceAccount ? 'service-account-impersonation' : 'service-account',
  merchantApiScope,
  impersonatedServiceAccount: impersonatedServiceAccount || null,
  hasServiceAccountJson: Boolean(process.env.GOOGLE_SERVICE_ACCOUNT_JSON || process.env.GOOGLE_APPLICATION_CREDENTIALS_JSON),
  hasCredentialsPath: Boolean(process.env.GOOGLE_APPLICATION_CREDENTIALS),
  hasLocalKeyFile: fs.existsSync(path.join(__dirname, 'service-account.json')),
});

const deleteMerchantOffer = async (offerId, dataSource) => {
  const encodedInputId = Buffer.from(`en~IN~${offerId}`).toString('base64url');
  try {
    await apiRequest({
      version: 'products/v1',
      path: `${accountName()}/productInputs/${encodedInputId}`,
      method: 'DELETE',
      params: { dataSource },
    });
  } catch (error) {
    if (error?.response?.status !== 404) throw error;
  }
};

export const deleteProductFromMerchant = async (productId) => {
  if (!productId) throw new Error('Product id is required for Merchant delete.');
  const dataSource = await ensureProductDataSource();
  await deleteMerchantOffer(getMerchantProductId({ id: productId }), dataSource);
  return { productId, dataSource };
};
