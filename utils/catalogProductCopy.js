import { getProductSlug, stripHtml } from './productSeoData.js';
import { matchesQ8Pro } from './productOverviews.js';

export const Q8_PRO_TITLE = "The FutureX Q8 PRO Bladeless Tower Fan with Hot & Cool Modes, PTC Heating, Remote Control, 71° Oscillation & 180° Adjustable Head";
export const WALL_MOUNT_4319B_TITLE = "The FutureX 4319B Bladeless Wall-Mount Fan with Hot & Cool Modes, Remote Control, PTC Ceramic Heating & 9-Hour Timer | Anti-Fire ABS Body";
export const QG830_TITLE = 'The FutureX QG830 Bladeless Tower Fan with Hot & Cool Modes, 10 Cooling Speeds, PTC Ceramic Heating & Remote Control';
export const TP09_PRO_LISTING_TITLE = "The FutureX TP09 PRO Bladeless Hot & Cool Tower Fan with PTC Ceramic Heating, Remote Control, 180° Oscillation & ABS Body";
export const TP02_PLUS_LISTING_TITLE = "The FutureX TP02 PLUS Bladeless Tower Fan with BLDC Motor & Remote Control";
export const TP12_LISTING_TITLE = "The FutureX TP12 3-in-1 Bladeless Tower Fan with HEPA Air Purifier & Plasma Purification";
export const TP02_THREE_IN_ONE_LISTING_TITLE = "The FutureX TFX-TP02 3-in-1 Bladeless Tower Fan with Air Purifier & LED Display | ABS Body";
export const DISPLAY_PRO_RING_TITLE = "The FutureX TFX Display Pro Smart Ring – OLED Touch Display, Heart Rate, SpO2, Sleep & Fitness Tracking";
export const TOUCH_SMART_RING_TITLE = "The FutureX TFX Touch Smart Ring – Fitness Tracker with Touch Control, Heart Rate, SpO2 & Sleep Monitoring";
export const SMART_BAND_2208A_TITLE = "The FutureX TFX 2208A Smart Band – Screenless Fitness Tracker with Heart Rate, SpO2, HRV, Sleep & Stress Monitoring";

const catalogHeadings = {
  'tfx-smart-10x-air': QG830_TITLE,
  'tfxhot-and-coolair-pro': TP09_PRO_LISTING_TITLE,
  'tfx-breeze-pro': TP02_PLUS_LISTING_TITLE,
  'tfx-luxair-pro': TP12_LISTING_TITLE,
  'tfx-pureair-3-in-1': TP02_THREE_IN_ONE_LISTING_TITLE,
  'tfx-display-pro-smart-ring': DISPLAY_PRO_RING_TITLE,
  'tfx-touch-smart-ring': TOUCH_SMART_RING_TITLE,
  'tfx-smart-band': SMART_BAND_2208A_TITLE,
};

const brandTitle = (value) => {
  const name = String(value || '').replace(/\s+/g, ' ').trim()
    .replace(/^(?:the\s*future\s*x\b[\s:|-]*)+/i, '');
  return name ? `The FutureX ${name}` : '';
};

export const getCatalogHeading = (product) => {
  if (product.useCatalogTitle) return brandTitle(product.name);
  const slug = getProductSlug(product);
  if (matchesQ8Pro(product)) return Q8_PRO_TITLE;
  const model = [product.name, product.specs?.Model, product.specs?.['Model Number']].filter(Boolean).join(' ');
  if (slug === 'tfx-airwall-pro' || /\b4319\s*-?\s*b\b/i.test(model)) return WALL_MOUNT_4319B_TITLE;
  return catalogHeadings[slug] || product.name;
};

export const getCatalogDescription = (product) => {
  const full = stripHtml(product.description || '');
  const short = stripHtml(product.shortDescription || '');
  if (product.useCatalogDescription && full) return full.slice(0, 5000);
  if (short) return short.slice(0, 5000);
  const features = (Array.isArray(product.features) ? product.features : []).map(stripHtml).filter(Boolean);
  const specs = Object.entries(product.specs || {}).filter(([, value]) => String(value || '').trim());
  return [
    full,
    features.length && `Features: ${features.join('; ')}.`,
    specs.length && `Specifications: ${specs.map(([key, value]) => `${key}: ${value}`).join('; ')}.`,
  ].filter(Boolean).join(' ').replace(/\s+/g, ' ').trim().slice(0, 5000);
};

export const getMerchantTitle = (product, variant) => {
  const name = brandTitle(stripHtml(getCatalogHeading(product) || product.id || ''));
  if (!variant?.name) return name.slice(0, 150).trimEnd();
  const isSmartRing = /smart rings?/i.test(`${product.category || ''} ${product.name || ''}`);
  const variantLabel = isSmartRing ? variant.color || variant.optionName || variant.name : variant.name;
  const suffix = (' - ' + variantLabel).slice(0, 100);
  return name.slice(0, 150 - suffix.length).trimEnd() + suffix;
};
