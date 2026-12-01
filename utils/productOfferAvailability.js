import { getProductStock } from './productAvailability.js';
import { getProductSlug, SITE_URL, slugify } from './productSeoData.js';

/** @returns {'in_stock' | 'out_of_stock' | 'preorder' | 'backorder'} */
export const getMerchantAvailability = (product) => {
  const rawAvailability = String(product.availability || product.availabilityStatus || '').trim().toLowerCase();
  const normalized = rawAvailability.split('/').pop()?.replace(/[^a-z]/g, '') || '';
  if (['instock', 'outofstock', 'preorder', 'backorder'].includes(normalized)) {
    return normalized === 'instock' ? 'in_stock' : normalized === 'outofstock' ? 'out_of_stock' : normalized;
  }
  return getProductStock(product) > 0 && product.inStock !== false ? 'in_stock' : 'out_of_stock';
};

export const getColorVariants = (product) => {
  const colors = Array.isArray(product.colors) ? product.colors : [];
  const variants = Array.isArray(product.variants) ? product.variants : [];
  const variations = Array.isArray(product.variations) ? product.variations : [];
  const names = [
    ...colors.map((color) => typeof color === 'string' ? color : color?.name),
    ...variants.map((variant) => variant?.colorName || variant?.color),
    ...variations.map((variation) => variation?.color),
  ].map((name) => String(name || '').trim());
  const namesBySlug = new Map(names.map((name) => [slugify(name), name]));
  namesBySlug.delete('');
  return [...namesBySlug].map(([key, name]) => {
    const color = colors.find((item) => slugify(typeof item === 'string' ? item : item?.name) === key);
    const variant = variants.find((item) => slugify(item?.colorName || item?.color) === key);
    const legacy = variations.filter((item) => slugify(item?.color) === key);
    const sizeStock = variant?.sizes?.length ? variant.sizes.reduce((sum, row) => sum + Number(row.stock || 0), 0) : undefined;
    const inventory = sizeStock ?? color?.stock ?? variant?.stock ?? legacy.reduce((sum, row) => sum + Number(row.stock || 0), 0);
    const stock = product.inStock === false ? 0 : Math.max(0, Number(inventory) - Number(color?.reservedStock || 0));
    const images = [color?.images, product.imagesByColor?.[name], variant?.images, legacy.flatMap((row) => row.images || [])]
      .find((value) => Array.isArray(value) && value.length) || [];
    return { name: color?.name || variant?.colorName || name, slug: variant?.optionSlug || key, stock, images: images.flat(Infinity) };
  });
};

export const getVariantSizeKey = (value, product) => {
  const text = String(value || '').trim();
  return /\brings?\b/i.test(product.category || '') && /^\d+\b/.test(text)
    ? text.match(/^\d+/)[0]
    : slugify(text);
};

const getSpec = (product, key) => Object.entries(product.specs || {})
  .find(([name]) => name.trim().toLowerCase() === key)?.[1];

export const getListingVariants = (product) => getColorVariants(product).flatMap((option) => {
  const nameKey = slugify(option.name);
  const source = product.variants?.find((item) => slugify(item.colorName || item.color) === nameKey);
  const colorSource = product.colors?.find((item) => slugify(typeof item === 'string' ? item : item?.name) === nameKey);
  const legacySizes = (product.variations || []).filter((row) => slugify(row.color) === nameKey);
  const rows = source?.sizes?.length ? source.sizes : source?.size ? [source] : legacySizes;
  const sizes = new Map();
  for (const entry of rows) {
    if (!entry) continue;
    const label = String(typeof entry === 'string' ? entry : entry.size || '').trim();
    if (!label || /^standard$/i.test(label) || /\d\s*[x×]\s*\d/i.test(label)) continue;
    const sizeKey = getVariantSizeKey(label, product);
    if (!sizeKey || sizes.has(sizeKey)) continue;
    const stock = typeof entry === 'string' ? option.stock : Number(entry.stock || 0);
    sizes.set(sizeKey, { sizeKey, size: /^\d+$/.test(sizeKey) && /\brings?\b/i.test(product.category || '') ? sizeKey : label,
      stock: Math.max(0, Math.min(option.stock, stock - Number(entry.reservedStock || 0))), entry });
  }
  const anchor = source?.merchantDefaultSize || sizes.keys().next().value;
  const suffix = option.name.match(/\s*\((metal|rubber)\)$/i);
  const commonMaterial = product.material || getSpec(product, 'material');
  const material = source?.material || colorSource?.material || suffix?.[1] || commonMaterial;
  const color = source?.attributesColor || (suffix ? option.name.slice(0, suffix.index) : option.name);
  return (sizes.size ? [...sizes.values()] : [{ stock: option.stock }]).map((row) => {
    const entry = row.entry;
    const images = Array.isArray(entry?.images) && entry.images.length ? entry.images.flat(Infinity) : option.images;
    const label = [color, material !== commonMaterial ? material : '', row.size].filter(Boolean).join(' / ');
    return {
      ...option, ...row, images, color, material,
      name: label,
      optionName: option.name,
      offerKey: entry?.merchantOfferKey || (row.sizeKey && row.sizeKey !== anchor ? option.slug + '-size-' + row.sizeKey : option.slug),
      sku: entry?.sku || (!sizes.size ? source?.sku : ''),
      gtin: entry?.gtin || entry?.barcode || (!sizes.size ? source?.gtin || source?.barcode : ''),
      mpn: entry?.mpn || (!sizes.size ? source?.mpn : ''),
      priceOverride: entry?.priceOverride ?? source?.priceOverride,
      mrp: entry?.mrp ?? source?.mrp,
    };
  });
});

export const getVariantUrl = (product, variant) => {
  const base = SITE_URL + '/product/' + getProductSlug(product);
  if (!variant) return base;
  const path = base + '/' + variant.slug;
  return variant.sizeKey ? path + '?size=' + encodeURIComponent(variant.sizeKey) : path;
};

export const getVariantAvailability = (variant) => variant.stock > 0 ? 'in_stock' : 'out_of_stock';

export const getMerchantVariantOptions = (product, variant, listings = getListingVariants(product)) => {
  const axes = ['color', 'material', 'size'].filter((key) =>
    listings.every((item) => item?.[key]) && new Set(listings.map((item) => String(item[key]).trim().toLowerCase())).size > 1
  );
  const combinations = listings.map((item) => JSON.stringify(axes.map((axis) => String(item[axis]).trim().toLowerCase())));
  if (!axes.length || new Set(combinations).size !== listings.length || axes.some((axis) => !variant?.[axis])) return [];
  return axes.map((name) => ({ name, value: String(variant[name]).trim().slice(0, 250) }));
};

export const getValidGtin = (value) => {
  const digits = String(value || '').trim();
  if (!/^(?:\d{8}|\d{12,14})$/.test(digits)) return '';
  const sum = [...digits].reverse().reduce((total, digit, index) => total + Number(digit) * (index % 2 ? 3 : 1), 0);
  return sum % 10 === 0 && !/^0+$/.test(digits) ? digits : '';
};

export const getListingIdentifiers = (product, variant) => ({
  gtin: getValidGtin(variant ? variant.gtin : product.gtin || product.barcode),
  mpn: String((variant ? variant.mpn : product.mpn || product.manufacturerPartNumber) || '').trim(),
});

