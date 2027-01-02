import React, { useEffect, useId, useMemo, useState, useCallback, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useParams, useNavigate, Link, useSearchParams } from 'react-router-dom';
import { LoadingFallback } from '../components/LoadingFallback';
import { Product, ProductColor, ProductPublicReview } from '../types';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useAuthModal } from '../context/AuthModalContext';
import { auth } from '../services/firebaseConfig';
import { addOfferLead, addProductNotifyRequest, addProductReview, getProductById, getProductFallbackById, getProductReviews, getProductSlug, getProducts, getUserOrders, toProductSlug, uploadFile } from '../services/backend';
import { ProductImageCarousel } from '../components/ProductImageCarousel';
import { getYouTubeEmbed } from '../utils/youtube';
import { ReviewPhotos } from '../components/ReviewPhotos';
import { BandAppShowcase } from '../components/BandAppShowcase';
import { ProductFeatureList, ProductSpecifications } from '../components/ProductDetailsSections';
import tp09Cutout from '../assets/images/fan-hero-tp09-cutout.webp';
import { getFanShowcaseCards, getFeatureCards } from '../utils/featureCards';
import { ProductFeatureGrid } from '../components/ProductFeatureGrid';
import { getProductFallbackImage } from '../utils/productImages';
import { ProductCard } from '../components/ProductCard';
import { ProductComparisonSection } from '../components/ProductComparisonSection';
import { removeJsonLd, setJsonLd, setProductSocialMetadata, setSeoMetadata, stripHtml } from '../services/seo';
import { formatInrAmount, getAutomaticOfferItemPricing, getPrepaidDiscountForItems, isTfxV5Band as isTfxV5OfferExcluded } from '../utils/coupons';
import { getProductModelIdentifiers } from '../utils/productSearch';
import { getFanFlipkartListing } from '../utils/fanListings';
import { formatRingSizeLabel, formatRingSizeList, getRingInnerDiameterMm } from '../utils/ringSizing';
import { getStorefrontFlipkartListings } from '../utils/storefrontFlipkartListings.js';
import { productToAnalyticsItem, pushDataLayerEvent } from '../services/analytics';
import { getProductHeading, getProductPresentation } from '../utils/productPresentation';
import { getProductOverview, TP09_PRO_DESCRIPTION } from '../utils/productOverviews.js';
import { getSchemaReviews, withProductReviewSummary } from '../utils/productSchema.js';
import { getCatalogOffer, withVariantPricing } from '../utils/catalogPricing.js';
import { getColorVariants, getListingVariants, getVariantSizeKey } from '../utils/productOfferAvailability.js';
import {
  TP09_PRO_FEATURES,
  TP09_PRO_CARDS,
  TP09_PRO_LISTING_DESCRIPTION_HTML,
  TP09_PRO_LISTING_SPECS,
  TP09_PRO_SPECS,
} from '../utils/tp09ProContent';
import {
  TP02_PLUS_LISTING_DESCRIPTION_HTML,
  TP02_PLUS_LISTING_SPECS,
} from '../utils/tp02PlusContent';
import {
  TP02_THREE_IN_ONE_LISTING_DESCRIPTION_HTML,
  TP02_THREE_IN_ONE_LISTING_SPECS,
} from '../utils/tp02ThreeInOneContent';
import {
  TP12_LISTING_DESCRIPTION_HTML,
  TP12_LISTING_SPECS,
} from '../utils/tp12Content';
import { getProductFamily, getProductFaqs, getProductWarranty } from '../utils/productFaqs';
import { getProductDetailContent } from '../utils/productDetailContent';
import { DISPLAY_PRO_RING_DESCRIPTION_HTML } from '../utils/displayProRingContent';
import { TOUCH_SMART_RING_DESCRIPTION_HTML } from '../utils/touchSmartRingContent';
import {
  get4319bContent,
  WALL_MOUNT_4319B_DESCRIPTION_HTML,
  WALL_MOUNT_4319B_SPECS,
} from '../utils/wallMount4319bContent';
import {
  SMART_BAND_2208A_DESCRIPTION_HTML,
  SMART_BAND_2208A_FEATURES,
  SMART_BAND_2208A_SLUG,
  SMART_BAND_2208A_SPECS,
  SMART_BAND_2208A_TITLE,
} from '../utils/smartBand2208AContent';
import {
  SMART_SLEEP_MONITOR_DESCRIPTION_HTML,
  SMART_SLEEP_MONITOR_SLUG,
  SMART_SLEEP_MONITOR_SPECS,
} from '../utils/smartSleepMonitoringContent';
import { getQ8ProContent, Q8_PRO_DESCRIPTION_HTML, Q8_PRO_SPECS } from '../utils/q8ProContent';
import { QG830_DESCRIPTION_HTML } from '../utils/qg830Content';
import ringLowProfile from '../assets/images/ring-low-profile.webp';
import ringWellness from '../assets/images/ring-wellness.webp';
import ringDailySync from '../assets/images/ring-daily-sync.webp';
import ringAiWellness from '../assets/images/ring-ai-wellness.webp';
import ringSleepHero from '../assets/images/ring-sleep-hero.webp';
import ringProCharging from '../assets/images/tfx-ring-pro-charging.webp';
import ringProSportsBanner from '../assets/images/tfx-ring-pro-sports-banner.webp';
import ringProLoversBanner from '../assets/images/tfx-ring-pro-lovers-banner.webp';
import ringProSizeGuideBanner from '../assets/images/tfx-ring-pro-size-guide-banner.webp';
import ringProPremiumBuildBanner from '../assets/images/tfx-ring-pro-premium-build-banner.webp';
import ringProWellnessBanner from '../assets/images/tfx-ring-pro-wellness-banner.webp';
import ringTouchProOverviewVideo from '../assets/images/ring-touch-pro-overview.mp4';
import ringOverviewWaterproof from '../assets/images/ring-overview-waterproof.jpg';
import ringOverviewColors from '../assets/images/ring-overview-colors.jpg';
import displayRingOverviewHand from '../assets/images/display-ring-overview-hand.webp';
import displayRingOverviewGoldBanner from '../assets/images/display-ring-overview-gold-banner.webp';
import displayProSportsBanner from '../assets/images/tfx-display-pro-sports-banner.webp';
import displayProHealthBanner from '../assets/images/tfx-display-pro-health-banner.webp';
import displayProWaterResistanceBanner from '../assets/images/tfx-display-pro-water-resistance-banner.webp';
import displayProScreenBanner from '../assets/images/tfx-display-pro-screen-banner.webp';
import tfxRingBannerWaterResistant from '../assets/images/tfx-ring-banner-22.webp';
import tfxRingBannerStyleIntelligence from '../assets/images/tfx-ring-banner-23.webp';
import tfxRingBannerLastingPower from '../assets/images/tfx-ring-banner-21.webp';
import tfxVitalDashboard from '../assets/images/tfxvital-wellness-dashboard.jpeg';
import tfxVitalAge from '../assets/images/tfxvital-vital-age-estimate.jpg';
import tfxVitalAppOverviewBanner from '../assets/images/tfx-vital-app-overview-banner.webp';
import bandProof from '../assets/images/band-proof.webp';
import bandLongBattery from '../assets/images/band-long-battery.webp';
import bandScreenlessComfort from '../assets/images/band-screenless-comfort.webp';
import bandFashionableWear from '../assets/images/band-fashionable-wear.webp';
import bandLifestyle from '../assets/images/band-men-women-lifestyle.webp';
import tfxV5BannerOne from '../assets/images/tfx-v5-banner-01.webp';
import tfxV5BannerTwo from '../assets/images/tfx-v5-banner-02.webp';
import tfx5FitnessTrackingBanner from '../assets/images/tfx5-overview-fitness-tracking.webp';
import tfx5PrecisionSensorsBanner from '../assets/images/tfx5-overview-precision-sensors.webp';
import tfx5OverviewCollage from '../assets/images/tfx5-overview-collage.webp';
import premiumBandModelBanner from '../assets/images/premium-band-model-banner.webp';
import premiumBandLifestyleHiking from '../assets/images/premium-band-lifestyle-hiking.webp';
import premiumBandWaterproofPool from '../assets/images/premium-band-waterproof-pool.webp';
import premiumBandFashionTravel from '../assets/images/premium-band-fashion-travel.webp';
import fanFamilyHero from '../assets/images/fan-family-hero.webp';
import fanSlideOne from '../assets/images/fan-slide-1.webp';
import fanSlideTwo from '../assets/images/fan-slide-2.webp';
import fanSlideThree from '../assets/images/fan-slide-3.webp';
import q8ProOverviewStructure from '../assets/images/q8-pro-overview-01.webp';
import q8ProOverviewAssembly from '../assets/images/q8-pro-overview-02.webp';
import q8ProOverviewCare from '../assets/images/q8-pro-overview-03.webp';
import q8ProOverviewModes from '../assets/images/q8-pro-overview-04.webp';
import fanUsageBanner from '../assets/images/fan_usage_banner.webp';
import fanProductBanner from '../assets/images/fan_product_banner.webp';
import fanWarningBanner from '../assets/images/fan_warning_banner.webp';
import maintenanceUpdatedBanner from '../assets/images/maintenance_updated.webp';
import fanInstallationMaintenanceBanner from '../assets/images/fan_installation_maintenance.webp';
import remoteWallMountBanner from '../assets/images/remote_wall_mount_banner.webp';
import monitoringHero from '../assets/images/monitoring-proactive-wellness-hero.webp';
import monitoringHeartRate from '../assets/images/monitoring-hero-heart-rate.webp';
import monitoringPhonePhoto from '../assets/images/monitoring-phone-photo.webp';
import './Q8ProMobile.css';

const Q8_PRO_OVERVIEW_BANNERS = [
  { src: q8ProOverviewStructure, alt: 'Q8 Pro fan parts, remote and touch controls, and specifications' },
  { src: q8ProOverviewAssembly, alt: 'Q8 Pro base assembly and display controls' },
  { src: q8ProOverviewCare, alt: 'Q8 Pro cleaning, clearing blockages, heater precautions, and remote battery replacement' },
  { src: q8ProOverviewModes, alt: 'Q8 Pro cool and hot modes, airflow, cleaning, and direction adjustment' },
];

const WALL_MOUNT_OVERVIEW_BANNERS = [
  { src: fanProductBanner, alt: '4319B wall mount fan product introduction, controls, and included accessories' },
  { src: fanUsageBanner, alt: '4319B fan usage method, controls, and adjustable airflow ring' },
  { src: remoteWallMountBanner, alt: '4319B remote control operation and wall mounting method' },
  { src: fanInstallationMaintenanceBanner, alt: '4319B wall installation and filter replacement guide' },
  { src: maintenanceUpdatedBanner, alt: '4319B cleaning and maintenance guide' },
  { src: fanWarningBanner, alt: '4319B important safety and warning instructions' },
];

const WallMountOverviewBanners: React.FC<{ showAll: boolean; onToggle: () => void }> = ({ showAll, onToggle }) => (
  <div className="mt-6 grid min-w-0 grid-cols-1 gap-3 sm:gap-4" aria-label="Wall mount fan product guides">
    <h2 className="sr-only">Wall mount fan overview</h2>
    {WALL_MOUNT_OVERVIEW_BANNERS.slice(0, showAll ? undefined : 3).map(({ src, alt }) => (
      <img key={src} src={src} alt={alt} loading="lazy" decoding="async" className="block h-auto w-full max-w-full rounded-lg object-contain sm:rounded-xl" />
    ))}
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={showAll}
      className="w-full rounded-xl border border-slate-200 bg-[#fbfaf7] px-4 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-slate-700 transition hover:border-slate-950 hover:text-slate-950"
    >
      {showAll ? 'View Fewer Banners' : 'View More Banners'}
    </button>
  </div>
);

const featureMarkerPattern = /^\s*(?:[-*\u2022]\s*|\d+[.)]\s*)/;
const cleanFeatureText = (feature: string) => feature.replace(featureMarkerPattern, '').trim();
const PRODUCT_DESCRIPTION_TAGS = new Set(['p', 'br', 'h1', 'h2', 'h3', 'strong', 'b', 'em', 'i', 'u', 's', 'del', 'mark', 'ul', 'ol', 'li', 'blockquote', 'a']);
const PRODUCT_DESCRIPTION_BLOCKED_TAGS = new Set(['script', 'style', 'iframe', 'object', 'embed', 'svg', 'math', 'template']);

const sanitizeProductDescriptionHtml = (html: string): string => {
  const parsed = new DOMParser().parseFromString(html, 'text/html');
  const cleanNode = (node: Node): Node | null => {
    if (node.nodeType === Node.TEXT_NODE) return document.createTextNode(node.textContent || '');
    if (!(node instanceof Element)) return null;

    const tag = node.tagName.toLowerCase();
    if (PRODUCT_DESCRIPTION_BLOCKED_TAGS.has(tag)) return null;
    if (!PRODUCT_DESCRIPTION_TAGS.has(tag)) {
      const fragment = document.createDocumentFragment();
      node.childNodes.forEach((child) => {
        const cleaned = cleanNode(child);
        if (cleaned) fragment.appendChild(cleaned);
      });
      return fragment;
    }

    const cleanedElement = document.createElement(tag);
    if (tag === 'a') {
      const href = node.getAttribute('href') || '';
      try {
        const safeUrl = new URL(href, window.location.origin);
        if (['http:', 'https:', 'mailto:', 'tel:'].includes(safeUrl.protocol)) {
          cleanedElement.setAttribute('href', href);
          cleanedElement.setAttribute('rel', 'noopener noreferrer');
        }
      } catch {
        // Drop invalid links and keep their text.
      }
    }
    node.childNodes.forEach((child) => {
      const cleaned = cleanNode(child);
      if (cleaned) cleanedElement.appendChild(cleaned);
    });
    return cleanedElement;
  };

  const output = document.createElement('div');
  parsed.body.childNodes.forEach((child) => {
    const cleaned = cleanNode(child);
    if (cleaned) output.appendChild(cleaned);
  });
  return output.innerHTML;
};

const ProductOverviewVideo: React.FC<{ src: string; title: string; className: string }> = ({ src, title, className }) => {
  const wrapper = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (!wrapper.current) return;
    if (typeof IntersectionObserver === 'undefined') { setVisible(true); return; }
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) { setVisible(true); observer.disconnect(); }
    }, { rootMargin: '200px' });
    observer.observe(wrapper.current);
    return () => observer.disconnect();
  }, []);
  const embedUrl = getYouTubeEmbed(src)?.url;

  if (embedUrl) {
    return (
      <div ref={wrapper} className={className}>{visible && <iframe
        src={`${embedUrl}?rel=0&modestbranding=1&playsinline=1&controls=1&enablejsapi=1&origin=${encodeURIComponent(window.location.origin)}`}
        title={title}
        className="block h-full min-h-0 w-full"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        allowFullScreen
        loading="lazy"
        referrerPolicy="strict-origin-when-cross-origin"
      />}</div>
    );
  }

  return (
    <div ref={wrapper} className={className}><video className="h-full w-full" muted playsInline preload="none" controls aria-label={title}>
      {visible && <source src={src} type="video/mp4" />}
    </video></div>
  );
};
const normalizeOptionKey = (value?: string) =>
  String(value || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
const uniqueCleanValues = (values: Array<string | number | undefined | null>): string[] =>
  Array.from(
    new Set(
      values
        .map((value) => String(value ?? '').replace(/\s+/g, ' ').trim())
        .filter(Boolean)
    )
  );
const sortRingSizeLabels = (sizes: string[]): string[] =>
  [...sizes].sort((a, b) => {
    const aNumber = Number(a);
    const bNumber = Number(b);
    if (Number.isFinite(aNumber) && Number.isFinite(bNumber)) return aNumber - bNumber;
    return a.localeCompare(b, undefined, { numeric: true });
  });
const STANDARD_RING_SIZE_OPTIONS = ['7', '8', '9', '10', '11', '12', '13'];
type RingCatalogSizeOption = { size: string; inStock: boolean };
const ringCatalogSizes = (sizes: string[], outOfStockSizes: string[] = []): RingCatalogSizeOption[] =>
  sizes.map((size) => ({ size, inStock: !outOfStockSizes.includes(size) }));
const RING_COLOR_SIZE_CATALOGS: Record<'display' | 'nonDisplay' | 'metal', Record<string, RingCatalogSizeOption[]>> = {
  display: {
    black: ringCatalogSizes(STANDARD_RING_SIZE_OPTIONS, ['7']),
    silver: ringCatalogSizes(STANDARD_RING_SIZE_OPTIONS, ['7']),
    'rose-gold': ringCatalogSizes(STANDARD_RING_SIZE_OPTIONS, ['7', '12']),
  },
  nonDisplay: {
    black: ringCatalogSizes(['8', '9', '10', '11', '12', '13'], ['9']),
    silver: ringCatalogSizes(['8', '9', '12', '13']),
    'rose-gold': ringCatalogSizes(['8', '9', '10', '11', '12', '13']),
  },
  metal: {
    black: ringCatalogSizes(STANDARD_RING_SIZE_OPTIONS),
    silver: ringCatalogSizes(STANDARD_RING_SIZE_OPTIONS),
    'rose-gold': ringCatalogSizes(STANDARD_RING_SIZE_OPTIONS),
  },
};
const RING_CATALOG_COLOR_LABELS: Record<string, string> = {
  black: 'Black',
  silver: 'Silver',
  'rose-gold': 'Rose Gold',
};
const normalizeRingCatalogColorKey = (color?: string): string => {
  const key = normalizeOptionKey(color);
  if (key.includes('rose') || key === 'gold' || key.includes('gold')) return 'rose-gold';
  if (key.includes('silver')) return 'silver';
  if (key.includes('black')) return 'black';
  return key;
};
const getRingColorSizeCatalog = (productName?: string): Record<string, RingCatalogSizeOption[]> | null => {
  const text = String(productName || '').toLowerCase();
  if (/\btouch\s+smart\s+ring\b|\br08\b/.test(text)) return RING_COLOR_SIZE_CATALOGS.nonDisplay;
  if (/\b(display|screen|oled)\b/.test(text)) return RING_COLOR_SIZE_CATALOGS.display;
  if (/\b(touch|non\s*-?\s*display)\b/.test(text)) return RING_COLOR_SIZE_CATALOGS.nonDisplay;
  if (/\b(metal|ring\s*pro|pro\s*smart\s*ring)\b/.test(text)) return RING_COLOR_SIZE_CATALOGS.metal;
  return null;
};
const getRingCatalogSizesForColor = (catalog: Record<string, RingCatalogSizeOption[]>, color?: string): RingCatalogSizeOption[] => {
  const key = normalizeRingCatalogColorKey(color);
  return catalog[key] || [];
};
const formatRingColorSizeCatalog = (catalog: Record<string, RingCatalogSizeOption[]>): string =>
  Object.entries(catalog)
    .map(([color, sizes]) =>
      `${RING_CATALOG_COLOR_LABELS[color] || formatSpecLabel(color)}: ${sizes
        .map((option) => (option.inStock ? option.size : `${option.size} (Out of stock)`))
        .join(', ')}`
    )
    .join(' | ');
const getFanProfileKey = (name?: string): keyof typeof FAN_PROFILES => {
  const text = String(name || '').toLowerCase();
  if (/\btp\s*-?\s*09\b|\btp09\b/i.test(text)) return 'tp09Pro';
  if (/\btfx\s*hot\b|cool\s*air\s*pro|coolair\s*pro|hot\s*&\s*coolair\s*pro|hot\s+and\s+coolair\s+pro/i.test(text)) return 'tp09Pro';
  if (/\b(10x|10\s*x|smart\s*10)\b/.test(text)) return 'smart10x';
  if (/\b(hepa|pureair\s*pro|pure\s*air\s*pro)\b/.test(text)) return 'hepaPureAir';
  if (/\b(breeze|upgraded\s*airflow)\b/.test(text)) return 'breezePro';
  if (/\b(pure|3\s*-?\s*in\s*-?\s*1|tp\s*-?\s*02|tp02|filter|filtration|purifier)\b/.test(text)) return 'pureAir';
  if (/\b(lux|premium)\b/.test(text)) return 'luxAir';
  if (/\b(wall|airwall|wall\s*mounted)\b/.test(text)) return 'airWall';
  if (/\b(hot|coolair|cool\s*air|heat|heater|tp\s*-?\s*09|tp09)\b/.test(text)) return 'hotCool';
  return 'advance';
};
const getMonitoringProfileKey = (name?: string): keyof typeof MONITORING_PROFILES => {
  const text = String(name || '').toLowerCase();
  if (/\b(sleep|recovery|rest)\b/.test(text)) return 'sleepTracker';
  return 'heartRateChestBelt';
};
const formatSpecLabel = (key: string) =>
  key
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\b\w/g, (char) => char.toUpperCase());

const WARRANTY_SPEC_LABELS = new Set([
  'Warranty Period',
  'Coverage Included',
  'Coverage Excluded',
  'Water Resistance & Water-Damage Claims',
  'Exchange For Delivery Issues',
  'Return & Refund Policy',
  'How To Claim',
  'Request Documents',
  'Support Contact',
  'Warranty Eligibility',
]);

const getWarrantySpecEntries = (
  productFamily: 'band' | 'ring' | 'fan' | 'monitoring' | 'glasses' | 'wearable'
): Record<string, string> => {
  const isFan = productFamily === 'fan';
  // Warranty Period is always the fixed policy default for the product's family
  // (fans = 1 year, everything else = 6 months) — deliberately not read from any
  // backend "warranty"/"Warranty" field, or from any hardcoded per-product profile,
  // since those can carry unrelated, stale, or generic placeholder values that
  // should never override the stated policy.
  const warrantyPeriod = isFan
    ? '1-year warranty on the motor and internal components, from the delivery date'
    : '6-month limited warranty, from the delivery date';

  const coverageIncluded = isFan
    ? 'Motor malfunction, internal electrical fault, and the fan not operating correctly under normal use'
    : 'Device connection issues, internal electronic malfunction, and the product not functioning under normal use';

  const coverageExcluded = isFan
    ? 'Physical damage to the fan frame, improper installation, and damage caused by misuse'
    : 'Physical damage, water damage (unless the listing states it is covered), and misuse or unauthorized repair';

  return {
    'Warranty Period': warrantyPeriod,
    'Coverage Included': coverageIncluded,
    'Coverage Excluded': coverageExcluded,
    'Water Resistance & Water-Damage Claims':
      'Where the product listing specifies IP68, 5 ATM, or another water-resistance rating, use the product only within the limits of that specific rating. IP68 and 5 ATM are different standards; an IP68 rating or stated water-resistant depth does not automatically mean the product is 5 ATM rated. Water-damage claims are considered only where the product listing or warranty terms specifically cover water damage, and remain subject to inspection and verification of the rating, product condition, and exposure circumstances.',
    'Exchange For Delivery Issues':
      'Verified delivery-time defects (product not turning on, shipping damage, missing parts/accessories, or not functioning correctly on first use) can be reviewed for exchange of the same model within 7 days of delivery.',
    'Return & Refund Policy':
      'Purchases are final once confirmed. Returns and cash refunds are not available after purchase; only verified delivery-time defects are reviewed for exchange. Email return, refund, exchange, or delivery questions to thefuturex.ptc@gmail.com.',
    'How To Claim':
      'For a warranty claim, register the product first, then email thefuturex.ptc@gmail.com or call 8530340676. Include your order ID or invoice, product name and model, delivery date, issue description, clear photos, and a short issue video.',
    'Request Documents':
      'Return, refund, exchange, or delivery issue: order ID/invoice, product name/model, reason, clear product photos, issue video, and packaging photos/videos where applicable. Warranty claim: order ID/invoice, product name/model, delivery date, issue description, clear photos, and an issue video.',
    'Support Contact':
      'Warranty claims, return/refund questions, exchanges, delivery issues, and product support: thefuturex.ptc@gmail.com | 8530340676',
    'Warranty Eligibility':
      'Warranty support is available only to the original purchaser and is not transferable. Original purchase proof or invoice is required for exchange, repair, replacement, or warranty review.',
  };
};

const getSpecGroupLabel = (key: string) => {
  if (WARRANTY_SPEC_LABELS.has(key)) return 'Warranty & Support';
  const text = key.toLowerCase();
  if (/(shape|style|colour|color|finish|design|material|body|case|band)/.test(text)) return 'Style';
  if (/(battery|charging|charge|recharge|power|mah|watt|voltage|runtime|standby)/.test(text)) return 'Battery';
  if (/(display|screen|touch\s*display|resolution|brightness)/.test(text)) return 'Display';
  if (/(compatibility|compatible|operating\s*system|android|ios|phone|app\s*support)/.test(text)) return 'Compatibility';
  if (/(guide|manual|care|instructions|package|box|included|items\s*included|contents)/.test(text)) return 'User guide';
  if (/(connectivity|bluetooth|wifi|wireless|app|sync|remote)/.test(text)) return 'Connectivity';
  if (/(measurement|dimension|height|width|length|depth|size|weight|diameter|sweep|capacity)/.test(text)) return 'Measurements';
  if (/(warranty|brand|model|product|highlights|suitable|type|series|sku|code|item)/.test(text)) return 'Item details';
  return 'Additional details';
};

const buildSpecGroups = (entries: Array<[string, unknown]>, productFamily?: string) => {
  const isHotAndColdProduct = productFamily === 'fan';
  const order = [
    'Item details',
    'Style',
    ...(isHotAndColdProduct ? ['Hot & Cold'] : ['Battery']),
    'Display',
    'Compatibility',
    'Connectivity',
    'Measurements',
    'Additional details',
    'User guide',
    'Warranty & Support',
  ];
  const grouped = entries.reduce<Record<string, Array<[string, unknown]>>>((acc, entry) => {
    const baseGroup = getSpecGroupLabel(entry[0]);
    const group = isHotAndColdProduct && baseGroup === 'Battery' ? 'Hot & Cold' : baseGroup;
    acc[group] = [...(acc[group] || []), entry];
    return acc;
  }, {});

  return order
    .filter((title) => grouped[title]?.length)
    .map((title) => ({ title, entries: grouped[title] }));
};

const SPEC_GROUP_ICON_PATHS: Record<string, React.ReactNode> = {
  Style: (
    <>
      <circle cx="9" cy="12" r="4.2" />
      <circle cx="15" cy="12" r="4.2" />
    </>
  ),
  Battery: (
    <>
      <rect x="2.5" y="8" width="16" height="8" rx="2" />
      <path d="M18.5 10.2v3.6" strokeWidth="2.4" />
      <path d="M6.5 10.5v3" />
    </>
  ),
  Display: (
    <>
      <rect x="3" y="5" width="18" height="12" rx="2" />
      <path d="M8 21h8" />
      <path d="M12 17v4" />
    </>
  ),
  Compatibility: (
    <>
      <rect x="7.5" y="2" width="9" height="20" rx="2" />
      <path d="M11 18h2" strokeWidth="2.4" />
    </>
  ),
  'User guide': (
    <>
      <path d="M6 2.5h8.5L19 7v14.5H6z" />
      <path d="M14.5 2.5V7H19" />
      <path d="M9 12.5h6M9 16.5h6" />
    </>
  ),
  Connectivity: <path d="M7 6.5l10 11-5 4.5v-19l5 4.5-10 11" />,
  Measurements: (
    <>
      <rect x="2.5" y="8.5" width="19" height="7" rx="1.4" />
      <path d="M6.5 8.5v2.6M10.5 8.5v2.6M14.5 8.5v2.6M18.5 8.5v2.6" />
    </>
  ),
  'Item details': (
    <>
      <path d="M20 12.3L11.7 20.6 2.9 11.8 3 3l8.8-.1z" />
      <circle cx="7.6" cy="7.6" r="1.6" />
    </>
  ),
  'Additional details': (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 8.2h.01M11 11.3h1.2v5.4h.8" strokeWidth="2.1" />
    </>
  ),
  'Warranty & Support': (
    <>
      <path d="M12 3l7 3.2v5.9c0 4.4-2.9 7.3-7 8.9-4.1-1.6-7-4.5-7-8.9V6.2z" />
      <path d="M9.2 12.3l1.8 1.8 3.8-4" />
    </>
  ),
};

const SpecGroupIcon: React.FC<{ title: string; className?: string; size?: number }> = ({ title, className = 'h-5 w-5', size = 20 }) => (
  <svg
    viewBox="0 0 24 24"
    width={size}
    height={size}
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    style={{ display: 'block', flexShrink: 0 }}
  >
    {SPEC_GROUP_ICON_PATHS[title] || SPEC_GROUP_ICON_PATHS['Additional details']}
  </svg>
);

const FEATURED_BAND_PRODUCT_SLUG = 'ai-v5-smart-band-heart-rate-spo2-fitness-tracker';
const MEGA_PRICE_DROP_BAND_SLUGS = ['tfx5-ai-smart-band', FEATURED_BAND_PRODUCT_SLUG];
const DISPLAY_PRO_PRODUCT_SLUG = 'tfx-display-pro-smart-ring';
const DISPLAY_PRO_YOUTUBE_URL = 'https://www.youtube.com/watch?v=3hO1-gjdWhg';
const TFX5_BAND_CARDS = [
  { title: 'GPS tracking', description: 'Review GPS activity alongside distance and other workout records.' },
  { title: '100 sports modes', description: 'Track your activity across a choice of sports modes.' },
  { title: 'AI guidance in the TFX Vital App', description: 'Get exercise and recovery guidance based on your profile and synced activity.' },
  { title: 'Screenless, lightweight design', description: 'Wear the lightweight band during workouts and sleep without a screen on your wrist.' },
  { title: 'Heart rate and SpO2 tracking', description: 'Review heart rate and blood oxygen readings in the TFX Vital App.' },
  { title: 'HRV, stress, and sleep insights', description: 'Follow heart rate variability, stress and sleep trends in one place.' },
  { title: 'Recovery and metabolism insights', description: 'Review recovery insights alongside your nutrition and calorie goals.' },
  { title: 'Steps, calories, and daily energy tracking', description: 'Follow your movement, walking distance and estimated calories burned.' },
  { title: 'Meal photo calorie estimates', description: 'Capture or upload a meal photo for a calorie estimate. Portion sizes and ingredients can affect the result.' },
  { title: 'Women’s wellness tracking', description: 'Review supported wellness features in the companion app.' },
  { title: 'IP68 water and dust resistance', description: 'Designed for sweat, everyday splashes and light rain.' },
  { title: 'Approximately 7–10 day battery life', description: 'Battery life varies with use, settings and syncing.' },
  { title: 'Charging dock included', description: 'Use the supplied wireless dock to recharge the band.' },
  { title: 'Five color options', description: 'Black, Silver, Pink, Blue, and White' },
];
const TFX5_BAND_FEATURES = TFX5_BAND_CARDS.map(({ title, description }) =>
  title === 'Five color options' ? `${title}: ${description}` : title
);

const TFX_SMART_BAND_DESCRIPTION =
  'Meet the FutureX TFX Smart Band, a light and slim fitness band for simple everyday activity, sleep, and wellness tracking. Sync it with your phone to review your day in one place. Its minimalist design fits work, workouts, travel, and home.';

const TFX_SMART_BAND_PRODUCT_DESCRIPTION_HTML = `
  <p>Meet the FutureX TFX Smart Band, a light, slim fitness band made for simple, reliable everyday tracking. It follows your activity, sleep, and wellness trends and syncs with your phone, so your day is easy to review in one place. Its minimalist design looks at home at work, at the gym, while travelling, or relaxing at home.</p>
  <h3>What You Can Track</h3>
  <ul>
    <li><strong>Heart rate:</strong> See your heart rate trends through the day.</li>
    <li><strong>SpO2:</strong> Check your blood oxygen readings.</li>
    <li><strong>HRV and stress:</strong> Review insights into how your body responds to your day.</li>
    <li><strong>Sleep:</strong> Check your sleep patterns each morning.</li>
    <li><strong>Daily activity:</strong> Follow steps, walking, calories, and daily energy trends.</li>
  </ul>
  <h3>How to Use</h3>
  <ol>
    <li>Fully charge the band before first use.</li>
    <li>Download the companion app and turn on Bluetooth on your phone.</li>
    <li>Pair the band with the app and allow the requested permissions.</li>
    <li>Wear it snugly, just above your wrist bone, for better readings.</li>
    <li>Wear it during your day; supported activity and heart rate tracking runs automatically.</li>
    <li>Open the app to review activity, sleep, and wellness trends.</li>
  </ol>
  <h3>Lightweight for Everyday Wear</h3>
  <p>Light and comfortable enough for all-day and overnight wear, with a modern, minimal look for students, professionals, and active routines.</p>
  <h3>IP68 Water and Dust Protection</h3>
  <p>Designed to handle sweat, workouts, splashes, and light rain. It is not rated for swimming or diving. Keep the band away from hot water, saunas, soap, and chemicals.</p>
  <p><strong>Available colors:</strong> Black and Silver.</p>
  <h3>Warranty and Support</h3>
  <p>Includes a 6-month limited warranty from the delivery date. For help, email <a href="mailto:thefuturex.ptc@gmail.com">thefuturex.ptc@gmail.com</a> or call <a href="tel:8530340676">8530340676</a>.</p>
`;

const TFX5_SMART_BAND_DESCRIPTION =
  'Train smarter and recover better with the FutureX AI Smart Band TFX5. This screenless fitness tracker follows your workouts, routes, sleep, recovery, and daily energy, then brings your information together in the TFX Vital App with simple AI guidance.';

const TFX5_SMART_BAND_PRODUCT_DESCRIPTION_HTML = `
  <p><strong>Everyday fitness, made easier to understand.</strong> The FutureX AI Smart Band V5 is a lightweight, screenless fitness tracker that brings supported activity, sleep, recovery, and wellness information together in the TFX Vital App.</p>
  <h3>Fitness and Activity Tracking</h3>
  <ul>
    <li>Heart rate and blood oxygen (SpO₂)</li>
    <li>Sleep, stress, mood, and recovery insights</li>
    <li>Steps, calories, distance, and workout activity</li>
  </ul>
  <h3>AI Guidance in the TFX Vital App</h3>
  <p>The app can turn available profile details and synced activity into simple wellness summaries and general guidance for exercise, walking, recovery, sleep, and everyday fitness. Information that has not been recorded or synced may appear as unavailable.</p>
  <h3>Metabolism and Nutrition</h3>
  <p>Keep everyday nutrition information together in the app, including your calorie goal, calories consumed and burned, remaining calories, protein, fat, carbohydrates, and fiber.</p>
  <h3>Meal Photo Estimates</h3>
  <p>Capture or upload a meal photo to receive an estimated calorie value, then manage saved meals in the app. Estimates can vary with portion size, ingredients, preparation, and image quality.</p>
  <h3>Designed for Everyday Wear</h3>
  <p>The lightweight, screenless design helps reduce on-wrist distractions and supports comfortable wear during daily activities, workouts, and sleep. Supported women’s wellness features are also available in the app.</p>
  <h3>Water Resistance and Battery</h3>
  <p>IP68 water and dust resistance is designed for everyday use, workouts, sweat, and light rain. Battery life is approximately 7–10 days, depending on use, settings, and syncing. Recharge the band with the included charging dock.</p>
  <p><strong>For general wellness only.</strong> Measurements, AI guidance, nutrition information, and calorie estimates are informational and are not intended for medical diagnosis or treatment. Features and displayed information may vary with recorded data, app version, device settings, syncing, and usage conditions.</p>
`;
const TFX_SMART_BAND_FEATURES = [
  'Heart rate tracking',
  'SpO2 readings',
  'HRV and stress insights',
  'Sleep tracking',
  'Daily activity tracking',
  'IP68 water and dust protection',
  'Bluetooth app sync',
  'Slim, lightweight design',
  'Black and Silver colors',
  '6-month limited warranty',
];

const TFX_SMART_BAND_SPECS: Record<string, string> = {
  'Product Highlights': 'Fitness and activity tracking, sleep monitoring, heart rate monitoring, lightweight wearable design, Bluetooth connectivity, companion mobile app support, comfortable daily use, modern minimalist appearance',
  'Suitable For': 'Daily activity monitoring, walking and fitness routines, wellness tracking, students, professionals, and general lifestyle monitoring',
  'Sweatproof & Swimming Use': 'Sweatproof for workouts and daily wear. Waterproof protection is subject to the rating shown on this listing: 5 ATM-rated models are suitable for surface swimming within the stated limits, while IP68 alone does not automatically certify swimming. Avoid diving, hot water, sauna, soap, and chemicals.',
  'Package Contents': 'The FutureX Smart Band, charging cable, user manual',
  Connectivity: 'Bluetooth connectivity with compatible mobile devices',
  'App Support': 'Companion mobile app support',
  Design: 'Slim, lightweight, comfortable wearable design',
  'Battery Performance': 'Long battery performance with efficient power management',
};

const TFX5_SMART_BAND_SPECS: Record<string, string> = {
  'Product Highlights': 'Screenless AI smart band with heart rate, SpO2, blood pressure wellness trends, VO2, vital age, sleep quality, stress, mood, recovery, GPS activity, steps, calories, distance, and workout tracking',
  'Suitable For': 'Unisex daily use, health monitoring, workouts, gym, running, walking, cycling, yoga, sports, outdoor use, casual wear, sleep tracking, and fitness routines',
  'Technical Features': 'Multiple sensors, digital readings, screenless LED indicator, Bluetooth 5.0, Bluetooth Low Energy app sync, IP68 water and dust resistance, wireless charging, and rechargeable Li-Po battery',
  'Package Contents': '1 x TFX5 AI Smart Band, 1 x wireless charging dock, 1 x user manual',
  Material: 'Stainless steel',
  'Display Type': 'Screenless design with LED status indicator',
  Sensors: 'Heart rate, SpO2, blood pressure wellness trends, VO2, sleep, stress, mood, recovery, activity, step, calorie, distance, and GPS activity sensors',
  Connectivity: 'Bluetooth 5.0 with Bluetooth Low Energy app-based sync and up to 10 m connectivity range',
  'App Support': 'The FutureX Vital app support for Android and iOS smartphones',
  Battery: 'Rechargeable lithium polymer battery with 7-10 days battery life and about 1 hour charge time',
  'Water Resistance': 'IP68 water and dust resistant design with listed 10 m water-resistant depth',
  'Sweatproof & Swimming Use': 'Sweatproof for workouts and daily wear. IP68 supports rain, splashes, and brief freshwater immersion within the stated limits; it is not automatically a 5 ATM swimming rating. Do not swim, dive, or expose the band to hot water, sauna, soap, or chemicals unless the product listing specifically confirms that use.',
  'Activity Tracking': 'GPS tracking, recovery check, stress count, calories count, step count, sleep tracking, activity duration, calories burned, and distance',
  'Health Features': 'AI Health Score, AI-powered insights, 24/7 vitals tracking, women\'s health tracking, and complete health management',
  'Care Instructions': 'Avoid prolonged exposure to soap or chemicals, wipe dry after use, and charge with the provided dock only',
  'Charging Instructions': 'Device: place it in the charging slot at the bottom of the Battery Pack to start charging - the green light flashes slowly while charging and stays on solid once full; tap the button to wake the device from sleep mode. Battery Pack: insert a Type-C cable to start charging (about 90 minutes for a full charge) - the green light stays on for 3 seconds then turns off when full; double tap the top of the Battery Pack to wake it from sleep. The Battery Pack indicator also shows the device battery level - red flashing for 0-25%, yellow flashing for 25-80%, green flashing for 80-100% - and flashes red 3 times before shutting down below 5%. Supports about 7+ days of normal use and 20 days of standby, depending on usage.',
  'Operating Temperature': 'Operate between 32°F to 113°F (0°C to 45°C) and store between -4°F to 158°F (-20°C to 70°C). Using or storing the device outside these ranges can damage it and shorten battery life; avoid sudden changes in temperature or humidity.',
  'Safety Instructions': 'Not a medical device - do not use as a substitute for professional medical advice. Handle with care: avoid dropping, burning, puncturing, or crushing the device, keep it away from heavy dust or sand, do not use if damaged, and supervise children around it. Do not attempt to replace the battery yourself; the lithium-ion battery should only be serviced by the manufacturer or an authorized provider, must not be incinerated, and should be recycled separately rather than thrown in household waste. Avoid extreme temperatures or direct sunlight, and never sleep on the device or cover it with a blanket, pillow, or your body while it is charging or connected to power. If you experience skin irritation, itching, or any allergic reaction, stop wearing the device immediately and seek medical help right away if a severe reaction occurs.',
};

const isInvalidTfx5BandSpec = ([key, value]: [string, unknown]): boolean => {
  const text = `${key} ${String(value || '')}`.toLowerCase();
  if (/\b(chest\s*strap|chest\s*belt|cycling|running|endurance|cardio|sports\s*performance)\b/.test(text)) {
    return true;
  }
  if (/\b(battery\s*capacity|charging)\b/.test(key.toLowerCase()) && /\b(60\s*mah|210\s*mah)\b/.test(text)) {
    return true;
  }
  return false;
};

const TFX5_SUPPLIED_DESCRIPTION_HTML = `
  <h2>The FutureX AI Smart Band TFX5</h2>
  <p><strong>Track smarter. Understand better. Live healthier.</strong> The FutureX AI Smart Band TFX5 is a screenless fitness tracker that brings supported activity, sleep and wellness information together in the TFX Vital App.</p>
  <p>Review supported heart rate, SpO2, HRV, stress, sleep, steps, calories, distance and workout activity, with app-based wellness summaries, recovery insights and nutrition tools.</p>
  <h3>Fitness, Activity and Sleep Tracking</h3>
  <ul><li><strong>Heart rate and SpO2:</strong> Review supported readings and trends in the app.</li><li><strong>HRV, stress and recovery:</strong> Explore general wellness and recovery-related information.</li><li><strong>Sleep:</strong> Wear the band overnight to review available sleep duration and pattern insights.</li><li><strong>Daily movement:</strong> Follow steps, calories, distance and workout activity.</li></ul>
  <h3>AI Guidance and Nutrition</h3>
  <p>The TFX Vital App can turn available profile details and synchronised activity into general wellness summaries and guidance for exercise, walking, recovery, sleep and daily fitness. It also supports calorie goals, meals and estimated meal-photo calorie values. Estimates can vary with portion size, ingredients, preparation and image quality.</p>
  <h3>Setup and Charging</h3>
  <ol><li>Wear the band 2â€“3 cm above the wrist bone, with the sensor against clean skin.</li><li>Before first use, remove the battery pack, place it in the charging dock and connect the Type-C cable to a compatible power source.</li><li>Download the TFX Vital App, enable Bluetooth and pair the detected TFX5 band.</li><li>Allow the band to synchronise, then review supported wellness information in the app.</li></ol>
  <h3>Everyday Wear, Water Resistance and Battery</h3>
  <p>The lightweight, screenless design supports comfortable daily activities, workouts and overnight wear. It is available in Black, Pink, Blue, White and Silver variants. IP68 water and dust resistance is designed for sweat and light rain. Avoid hot water, steam, high-pressure water and prolonged immersion.</p>
  <p>Battery life is approximately 7â€“10 days depending on use, settings and synchronisation. Recharge using the included charging dock and Type-C cable. Keep the sensor and charging contacts clean and dry, and do not charge when wet.</p>
  <p><strong>For general wellness only.</strong> Measurements, AI guidance, nutrition information and calorie estimates are informational and are not intended for medical diagnosis, treatment or emergency decisions.</p>
`;

const TFX5_SUPPLIED_SPECS: Record<string, string> = {
  Brand: 'The FutureX',
  'Product Name': 'AI Smart Band TFX5',
  'Manual Product Name': 'Smart Health Band V5',
  'Device Type': 'Screenless smart fitness band',
  'Heart Rate Monitoring': 'Supported',
  'SpO2 Monitoring': 'Supported',
  'HRV Monitoring': 'Supported',
  'Sleep and Stress Monitoring': 'Supported',
  'Activity Tracking': 'Steps, distance, calories and workouts',
  'AI Wellness Guidance': 'Through the TFX Vital App',
  'Nutrition and Meal Estimates': 'Through the TFX Vital App',
  Bluetooth: 'BLE 5.0',
  'Battery Capacity': '120mAh',
  Charging: 'Charging dock with Type-C charging cable',
  'Advertised Battery Life': 'Approximately 7â€“10 days',
  'Water and Dust Resistance': 'IP68',
  'Strap Size': '29 Ã— 16 mm (manual listing)',
  'Battery Pack Weight': '20 g (manual listing)',
  'Available Colours': 'Black, Pink, Blue, White and Silver',
  Warranty: '6-month limited warranty',
};

const TFX_DISPLAY_PRO_RING_DESCRIPTION =
 'The FutureX Display Pro Smart Ring combines wearable technology with a compact ring design, offering convenient access to essential and activity information directly from the ring. Featuring an integrated display, this smart ring allows users to view selected data while maintaining a lightweight and comfortable form factor suitable for everyday wear. Designed for fitness tracking, activity monitoring and wellness insights, the FutureX Display Pro Smart Ring helps users stay connected to their daily metrics throughout work, exercise, travel and daily activities.';

const TFX_RING_PRO_DESCRIPTION =
 'The FutureX Smart Ring with App Control is designed for users who want a compact wearable for daily fitness, sleep, and wellness tracking. With companion app connectivity, the ring helps users review activity, heart rate trends, sleep patterns, and everyday progress from a lightweight stainless steel form factor. Its comfortable design supports day and night wear, making it practical for workouts, routines, travel, and connected daily use.';

const TFX_TOUCH_RING_DESCRIPTION =
 'The FutureX Touch Smart Ring combines a sleek wearable design with fitness tracking functionality. Designed for users who prefer a discreet alternative to traditional smartwatches, this smart ring helps monitor daily activities, wellness metrics and fitness progress while maintaining a lightweight and comfortable profile. Its compact design makes it suitable for continuous wear throughout the day, supporting users in tracking movement, sleep and wellness trends through connected mobile app integration.';

const TFX_DISPLAY_PRO_RING_FEATURES = [
  'OLED display',
  'Touch navigation',
  '24/7 heart rate monitoring',
  'Blood oxygen SpO2 monitoring',
  'Sleep tracking',
  'Temperature monitoring',
  'Step counter',
  'Calories burned',
  'Bluetooth BLE',
  'IP68 waterproof',
  '4-5 days rechargeable battery life',
];

const TFX_RING_PRO_FEATURES = [
  '24/7 heart rate monitoring',
  'Blood oxygen SpO2',
  'Sleep tracking',
  'Body temperature',
  'Activity tracking',
  'Calories burned',
  'Step counter',
  'Bluetooth BLE',
  'IP68 water resistant',
  '4-5 days rechargeable battery life',
];

const TFX_TOUCH_RING_FEATURES = [
  'Heart rate monitoring',
  'Blood oxygen SpO2',
  'Sleep tracking',
  'Steps',
  'Calories',
  'Sports modes',
  'Touch display',
  'BLE 5.0',
  'IP68 water resistant',
  '4-5 days rechargeable battery life',
];

const TFX_DISPLAY_PRO_RING_SPECS: Record<string, string> = {
  Brand: 'The FutureX',
  Material: 'Steel',
  'Product Highlights': 'OLED display, touch navigation, heart rate monitoring, blood oxygen SpO2 monitoring, sleep tracking, temperature monitoring, step counter, calories, Bluetooth BLE, IP68 waterproof design, and long battery life',
  'Suitable For': 'Daily wellness monitoring, fitness tracking, sleep monitoring, activity tracking, quick on-ring viewing, and everyday wearable technology',
  'Package Contents': 'Smart ring, magnetic charging cable, charging dock, and user manual',
  'Product Overview': 'OLED display, touch button, heart rate sensor, SpO2 sensor, and charging contacts',
  'Display Screens': 'Time, heart rate, SpO2, steps, calories, battery, and sports',
  Charging: 'Place the ring on the magnetic charger, connect the USB cable, and fully charge before first use',
  'App Pairing': 'Install the Qring app, turn Bluetooth on, pair the device, and sync health data',
  'App Name': 'Qring',
  Compatibility: 'Compatible with iOS and Android smartphones',
  Sensors: 'Heart rate sensor, SpO2 sensor, and temperature monitoring sensor',
  Display: 'OLED display with touch navigation and quick viewing of supported health, activity, battery, and sports screens',
  Connectivity: 'Bluetooth BLE app sync with compatible smartphones',
  Battery: 'Rechargeable battery with 4-5 days usage on a full charge',
  'Water Resistance': 'IP68 waterproof',
  'Sweatproof & Swimming Use': 'Sweatproof for workouts and everyday wear. Use for surface swimming only when the listing confirms a swimming/5 ATM rating; IP68 is not automatically a swimming certification. Avoid diving, hot water, sauna, soap, and chemicals.',
  'User Manual': 'The FutureX The FutureX Smart Ring user manual included in the box',
};

const TFX_RING_PRO_SPECS: Record<string, string> = {
  Brand: 'The FutureX',
  Material: 'Premium Stainless Steel',
  'Product Highlights': '24/7 heart rate monitoring, blood oxygen SpO2, sleep tracking, body temperature, activity tracking, calories burned, step counter, Bluetooth BLE, IP68 water resistance, and rechargeable battery',
  'Suitable For': 'Active lifestyles, wellness monitoring, fitness enthusiasts, daily activity tracking, sleep tracking, and everyday smart ring use',
  'Package Contents': 'Smart ring, magnetic charging cable, charging dock, and user manual',
  'Product Overview': 'Heart rate sensor, SpO2 sensor, temperature sensor, water-resistant design, and charging contacts',
  Charging: 'Place the ring on the magnetic charger, connect the USB cable, check the LED charging indicator, and fully charge before first use',
  'App Name': 'Qring',
  'App Connection': 'Download the Qring app, enable Bluetooth, open the app, tap Add Device, and select Smart Ring',
  Compatibility: 'Compatible with iOS and Android smartphones',
  'Wearing Guide': 'Wear on the index finger recommended, middle finger, or ring finger, and ensure the sensor touches the skin',
  Sensors: 'Heart rate sensor, SpO2 sensor, and temperature sensor',
  Connectivity: 'Bluetooth BLE app sync with compatible mobile devices',
  Design: 'Metal edition smart ring form factor designed for day and night wear',
  Battery: 'Rechargeable battery with 4-5 days usage on a full charge',
  'Water Resistance': 'IP68 water resistant',
  'Sweatproof & Swimming Use': 'Sweatproof for workouts and everyday wear. Use for surface swimming only when the listing confirms a swimming/5 ATM rating; IP68 is not automatically a swimming certification. Avoid diving, hot water, sauna, soap, and chemicals.',
  'User Manual': 'The FutureX The FutureX Smart Ring user manual included in the box',
};

const TFX_TOUCH_RING_SPECS: Record<string, string> = {
  Brand: 'The FutureX',
  Material: 'Stainless Steel',
  'Product Highlights': 'Heart rate, SpO2, sleep, steps, calories, sports modes, touch display, BLE 5.0, IP68 water resistance, and rechargeable battery',
  'Suitable For': 'Fitness tracking, daily activity monitoring, sleep analysis, wellness tracking, touch controls, and everyday wearable technology',
  'Box Specifications': 'Smart ring, magnetic charging cable, charging dock, user manual, Qring app support, iOS and Android compatibility, BLE 5.0 connectivity, touch display, IP68 water resistance, and rechargeable battery',
  'Package Contents': 'Smart ring, magnetic charging cable, charging dock, and user manual',
  'Product Overview': 'Heart rate sensor, SpO2 sensor, temperature sensor, touch display, and charging contacts',
  Charging: 'Place the ring on the magnetic charger, connect the USB cable, check the LED charging indicator, and fully charge before first use',
  'App Name': 'Qring',
  'App Connection': 'Download the Qring app, enable Bluetooth, open the app, tap Add Device, and select Smart Ring',
  Compatibility: 'Compatible with iOS and Android smartphones',
  'Wearing Guide': 'Wear on the index finger recommended, middle finger, or ring finger, and ensure the sensor touches the skin',
  'Touch Controls': 'Single tap wakes the display, double tap changes the screen, and long press starts measurement',
  Controls: 'Touch operation with single tap, double tap, and long press gestures',
  Connectivity: 'BLE 5.0 app sync with compatible smartphones',
  Sensors: 'Heart rate sensor, SpO2 sensor, and temperature sensor',
  Design: 'Touch edition smart ring with touch display for convenient interaction',
  Battery: 'Rechargeable battery with 4-5 days usage on a full charge',
  'Water Resistance': 'IP68 water resistant',
  'Sweatproof & Swimming Use': 'Sweatproof for workouts and everyday wear. Use for surface swimming only when the listing confirms a swimming/5 ATM rating; IP68 is not automatically a swimming certification. Avoid diving, hot water, sauna, soap, and chemicals.',
  'User Manual': 'The FutureX The FutureX Smart Ring user manual included in the box',
};

const FAN_PROFILES = {
  advance: {
    description:
      'The FutureX Advance All-Season Bladeless Fan is designed to provide smooth and consistent airflow throughout the year. Featuring bladeless air circulation technology, the fan delivers comfortable cooling while maintaining a modern and space-efficient design suitable for homes, offices, bedrooms, and living areas. Its streamlined construction helps improve safety around children and pets while offering convenient operation and adjustable airflow settings for everyday comfort.',
    features: [
      'Bladeless airflow technology',
      'Multi-season comfort',
      'Adjustable airflow settings',
      'Quiet operation',
      'Modern tower design',
      'Easy maintenance',
      'Child-friendly design',
      'Space-saving construction',
    ],
    specs: {
      'Product Highlights': 'Bladeless airflow technology, adjustable airflow settings, modern tower design, quiet operation, easy maintenance, suitable for home and office use, child-friendly design, space-saving construction',
      'Suitable For': 'Homes, offices, bedrooms, living areas, and year-round indoor comfort',
      'Power Rating': '35W (Cool) / 1450W (Hot) / 1650W (Hot)',
      Airflow: 'Smooth and uninterrupted bladeless airflow without exposed blades',
      Modes: 'Multi-season indoor comfort with adjustable airflow intensity',
      Design: 'Modern tower design with a compact, space-efficient footprint',
      Maintenance: 'Bladeless construction simplifies routine cleaning and upkeep',
    },
  },
  tp09Pro: {
    description: TP09_PRO_DESCRIPTION,
    features: TP09_PRO_FEATURES,
    specs: TP09_PRO_SPECS,
  },
  hotCool: {
    description:
      'The FutureX Hot & CoolAir Pro combines cooling and heating functions in a single bladeless appliance, making it suitable for changing indoor temperature requirements throughout the year. The system provides airflow circulation for cooling during warmer months and heated airflow for added comfort during cooler conditions. Designed with a modern bladeless structure, the unit supports comfortable operation while complementing a variety of residential and office environments.',
    features: [
      'Cooling and heating functions',
      'Bladeless technology',
      'Adjustable temperature control',
      'Oscillation function',
      'Remote operation',
      'Modern design',
      'Year-round comfort solution',
      'Suitable for multiple room types',
    ],
    specs: {
      'Product Highlights': 'Hot and cool functionality, bladeless airflow system, adjustable temperature settings, oscillation support, remote control operation, modern indoor design, year-round comfort solution',
      'Suitable For': 'Bedrooms, offices, living rooms, workspaces, and year-round temperature comfort',
      Modes: 'Cooling airflow and heated airflow modes',
      Control: 'Remote operation with adjustable fan functions and settings',
      Oscillation: 'Oscillation function helps distribute airflow across a wider area',
      Design: 'Modern bladeless structure for residential and office environments',
    },
  },
  airWall: {
    description:
      'The FutureX AirWall Pro Smart Wall-Mounted Bladeless Fan is designed for efficient airflow distribution while maximizing floor space. Its wall-mounted installation makes it suitable for homes, offices, retail spaces, and commercial environments where space optimization is important. The bladeless design helps provide smooth airflow while maintaining a modern appearance and convenient operation.',
    features: [
      'Wall-mounted design',
      'Bladeless airflow system',
      'Smart operation',
      'Wide air distribution',
      'Modern appearance',
      'Easy cleaning',
      'Space-saving design',
      'Suitable for home and office environments',
    ],
    specs: {
      'Product Highlights': 'Wall-mounted installation, bladeless technology, smart airflow controls, space-saving design, wide air circulation, modern appearance, suitable for home and office environments',
      'Suitable For': 'Homes, offices, retail spaces, commercial environments, and floor-space optimization',
      Installation: 'Wall-mounted design helps save floor space',
      Airflow: 'Wide bladeless air distribution for larger indoor spaces',
      Control: 'Smart operation with convenient airflow adjustment',
      Maintenance: 'Accessible design for routine cleaning',
    },
  },
  luxAir: {
    description:
      'The FutureX LuxAir Pro Premium Bladeless Fan combines modern aesthetics with efficient airflow performance. Designed for users seeking a refined cooling solution, the fan delivers smooth airflow while maintaining a compact and visually appealing design. Suitable for bedrooms, offices, lounges, and living spaces, the LuxAir Pro provides comfortable air circulation with adjustable operating modes.',
    features: [
      'Premium bladeless design',
      'Adjustable airflow modes',
      'Quiet performance',
      'Compact footprint',
      'Easy maintenance',
      'Premium design',
      'Space-efficient construction',
      'Residential and office use',
    ],
    specs: {
      'Product Highlights': 'Premium design, bladeless airflow technology, adjustable airflow settings, quiet operation, space-efficient construction, suitable for residential and office use',
      'Suitable For': 'Bedrooms, offices, lounges, living spaces, and refined indoor cooling',
      Airflow: 'Smooth bladeless airflow with adjustable operating modes',
      Design: 'Modern premium appearance for contemporary interiors',
      Noise: 'Quiet performance for everyday indoor environments',
      Maintenance: 'Bladeless construction supports convenient cleaning',
    },
  },
  breezePro: {
    description:
      'The FutureX Breeze Pro Bladeless Tower Fan is designed to provide smooth, consistent airflow for homes, offices, bedrooms, and living spaces. Featuring an upgraded airflow system and modern bladeless technology, the fan helps circulate air efficiently while maintaining a sleek and space-saving design. Its streamlined construction supports everyday comfort while reducing the maintenance typically associated with traditional exposed-blade fans. Suitable for modern interiors, the FutureX Breeze Pro combines functionality with contemporary styling.',
    features: [
      'Upgraded airflow technology',
      'Bladeless design',
      'Multiple speed settings',
      'Oscillation function',
      'Quiet operation',
      'Modern tower design',
      'Space-saving construction',
      'Easy maintenance',
    ],
    specs: {
      'Product Highlights': 'Bladeless airflow technology, upgraded air circulation system, multiple speed settings, oscillation support, quiet performance, modern tower design, space-saving construction, easy maintenance',
      'Suitable For': 'Bedrooms, living rooms, offices, apartments, home workspaces, and indoor cooling applications',
      'Package Contents': 'The FutureX Breeze Pro Bladeless Tower Fan, remote control, user manual',
      Airflow: 'Upgraded airflow technology delivers consistent and balanced air circulation',
      Speed: 'Multiple speed settings for room conditions and personal preference',
      Oscillation: 'Oscillation function distributes airflow across a wider area',
      Design: 'Modern bladeless tower design with a compact footprint',
    },
  },
  hepaPureAir: {
    description:
      'The FutureX HEPA PureAir Pro Bladeless Tower Fan combines advanced airflow technology with integrated HEPA filtration support to help improve indoor air circulation. Designed for modern homes and workspaces, the unit delivers smooth bladeless airflow while incorporating a filtration system intended to capture airborne particles as air passes through the unit. Its sleek tower design makes it suitable for bedrooms, offices, living rooms, and shared indoor environments where efficient airflow and air management are priorities.',
    features: [
      'HEPA filtration system',
      'Bladeless airflow technology',
      'Air circulation support',
      'Multiple airflow settings',
      'Oscillation function',
      'Modern tower design',
      'User-friendly controls',
      'Remote operation support',
    ],
    specs: {
      'Product Highlights': 'HEPA filtration support, bladeless airflow technology, air circulation system, multiple speed settings, oscillation support, modern tower design, home and office suitability, easy maintenance',
      'Suitable For': 'Living rooms, bedrooms, offices, indoor environments, home workspaces, and everyday air circulation',
      'Technical Features': 'HEPA filtration system, bladeless airflow technology, oscillation function, adjustable airflow modes, tower fan design, remote operation support',
      Filtration: 'HEPA filtration components support indoor air management',
      Airflow: 'Smooth and uninterrupted bladeless airflow without exposed blades',
      Controls: 'User-friendly controls with convenient airflow adjustment',
      Design: 'Space-efficient tower fan design for modern homes and workspaces',
    },
  },
  pureAir: {
    description:
      'The FutureX PureAir 3-in-1 Bladeless Tower Fan combines air circulation, filtration support, and modern bladeless airflow technology in a single appliance. Designed for indoor comfort, the unit helps circulate air efficiently while incorporating filtration components that assist with air management. Its tower-style design makes it suitable for homes, offices, bedrooms, and shared indoor spaces.',
    features: [
      '3-in-1 functionality',
      'Bladeless airflow technology',
      'Air filtration support',
      'Oscillation function',
      'Modern tower design',
      'User-friendly controls',
      'Home and office suitability',
      'Easy maintenance',
    ],
    specs: {
      'Product Highlights': '3-in-1 functionality, bladeless technology, air filtration support, oscillation function, modern tower design, home and office suitability, easy maintenance',
      'Suitable For': 'Homes, offices, bedrooms, shared indoor spaces, and air circulation with filtration support',
      Functionality: 'Combines airflow circulation with integrated filtration support',
      Filtration: 'Filtration components assist indoor air management',
      Oscillation: 'Oscillation function helps distribute airflow throughout the room',
      Controls: 'User-friendly controls for convenient operation and airflow adjustment',
    },
  },
  smart10x: {
    description:
      'The FutureX Smart 10X Air Bladeless Hot & Cool Fan is designed to provide versatile indoor comfort through cooling and heating functionality combined with modern airflow technology. Its bladeless construction helps deliver smooth airflow while supporting safer operation in family environments. Suitable for year-round use, the Smart 10X Air is designed for bedrooms, living rooms, offices, and personal workspaces.',
    features: [
      'Hot and cool functionality',
      'Bladeless airflow system',
      'Adjustable operating modes',
      'Oscillation support',
      'Smart control features',
      'Modern compact design',
      'Year-round use',
      'Family-safe airflow',
    ],
    specs: {
      'Product Highlights': 'Cooling and heating modes, bladeless airflow technology, adjustable settings, oscillation support, smart controls, modern design, suitable for year-round use',
      'Suitable For': 'Bedrooms, living rooms, offices, personal workspaces, and family environments',
      Modes: 'Cooling and heated airflow modes for year-round comfort',
      Controls: 'Smart control features for airflow settings and operating modes',
      Oscillation: 'Oscillation support improves air distribution across the room',
      Design: 'Modern compact bladeless design for contemporary indoor spaces',
    },
  },
};

const MONITORING_PROFILES = {
  heartRateChestBelt: {
    description:
      'The Future X Bluetooth Heart Rate Monitor Chest Belt is designed for users seeking accurate heart rate tracking during workouts, training sessions, and daily fitness activities. Using chest-strap sensor technology, the device captures heart rate data and transmits it wirelessly to compatible fitness apps, smart devices, and training platforms. Suitable for running, cycling, gym workouts, endurance training, and sports activities, the chest belt provides real-time heart rate monitoring to help users better understand workout intensity and performance metrics. Its adjustable and lightweight chest strap is designed for comfort during extended training sessions while maintaining a secure fit throughout movement.',
    features: [
      'Real-time heart rate monitoring',
      'Bluetooth connectivity',
      'Chest strap sensor technology',
      'Fitness training support',
      'Adjustable chest belt',
      'Lightweight construction',
      'App compatibility',
      'Workout performance monitoring',
    ],
    specs: {
      'Product Highlights': 'Bluetooth heart rate monitoring, chest strap sensor technology, real-time heart rate tracking, wireless connectivity, adjustable chest belt, fitness app compatibility, workout performance monitoring, lightweight and comfortable design',
      'Suitable For': 'Running, cycling, gym workouts, fitness training, cardio exercise, sports performance monitoring, and endurance training',
      'Package Contents': 'Heart rate monitor sensor, adjustable chest strap, user manual',
      Connectivity: 'Bluetooth connectivity with compatible smartphones, fitness applications, sports watches, and training platforms',
      Sensor: 'Chest strap sensor technology captures heart rate information directly from the chest area',
      Design: 'Adjustable and lightweight chest belt for extended training sessions',
      'App Support': 'Compatible fitness and training applications',
    },
  },
  sleepTracker: {
    description:
      'TheFutureX Smart Sleep Tracking Monitoring System is designed to help users monitor sleep habits and gain insights into sleep patterns through advanced sleep-tracking technology. The device collects sleep-related data and provides information that may help users better understand their nightly rest and recovery routines. Its compact design allows convenient placement and integration into daily sleep environments, making it suitable for individuals focused on sleep awareness, wellness tracking, and lifestyle monitoring. The system works alongside compatible applications to provide detailed sleep reports and trend analysis over time.',
    features: [
      'Sleep monitoring',
      'Sleep pattern analysis',
      'Wellness insights',
      'Compact monitoring design',
      'Wireless connectivity',
      'Long-term sleep tracking',
      'Companion app support',
      'Home monitoring solution',
    ],
    specs: {
      'Product Highlights': 'Sleep monitoring technology, sleep pattern tracking, wellness insights, wireless connectivity, companion app support, compact design, long-term sleep trend analysis, home monitoring solution',
 'Suitable For': 'Sleep awareness, wellness monitoring, lifestyle tracking, recovery tracking and daily monitoring',
      'Package Contents': 'Smart sleep monitoring device, charging cable, user manual',
      Tracking: 'Sleep duration, sleep cycle patterns, sleep trends, and historical sleep information',
      Connectivity: 'Wireless connectivity with compatible devices and applications',
      Design: 'Compact monitoring design suitable for bedrooms and personal sleep environments',
      'App Support': 'Connected applications provide detailed sleep reports and trend analysis over time',
    },
  },
};

type ProductDetailTabKey = 'description' | 'features' | 'comparison' | 'more-information' | 'specs' | 'battery' | 'faq' | 'warranty' | 'return-refund' | 'reviews';

const getCategoryPathForSchema = (category = '') => {
  const normalized = category.trim().toLowerCase();
  if (normalized === 'smart bands') return '/smart-bands';
  if (normalized === 'smart rings') return '/smart-rings';
  if (normalized === 'smart fans') return '/bladeless-fan';
  if (normalized === 'smart monitoring') return '/smart-monitoring';
  if (normalized === 'smart glasses') return '/smart-glasses';
  return '/shop/all';
};

const TRUST_TILE_ICONS: Record<'shipping' | 'warranty' | 'secure' | 'exchange', React.ReactNode> = {
  shipping: (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 7h11v9H3z" />
      <path d="M14 10h4l3 3v3h-7z" />
      <circle cx="7.5" cy="18" r="1.6" />
      <circle cx="17.5" cy="18" r="1.6" />
    </svg>
  ),
  warranty: (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3l7 3.2v5.9c0 4.4-2.9 7.3-7 8.9-4.1-1.6-7-4.5-7-8.9V6.2z" />
      <path d="M9.2 12.3l1.8 1.8 3.8-4" />
    </svg>
  ),
  secure: (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="4.5" y="10.5" width="15" height="9.5" rx="2" />
      <path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" />
    </svg>
  ),
  exchange: (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M9 14 4 9l5-5M4 9h10a6 6 0 0 1 0 12h-1" />
    </svg>
  ),
};

const productCheckoutTrustSignals: Array<{ title: string; mobileTitle: string; text: string; icon: keyof typeof TRUST_TILE_ICONS; target?: 'warranty' | 'return-refund' }> = [
  { title: 'Free Shipping', mobileTitle: 'Free Shipping', text: 'Across India on COD and online orders.', icon: 'shipping' },
  { title: 'TheFutureX Warranty', mobileTitle: 'TheFutureX Warranty', text: 'Warranty support from TheFutureX.', icon: 'warranty', target: 'warranty' },
  { title: 'Secure Checkout', mobileTitle: 'Secure Checkout', text: 'Cards, UPI, COD and online payments.', icon: 'secure' },
  { title: 'Return & Refund', mobileTitle: 'Return & Refund', text: '7-day review for verified delivery defects.', icon: 'exchange', target: 'return-refund' },
];

const getWarrantyDisplayText = (productFamily: string) => {
  // Fixed per-family policy — deliberately ignores product.warranty / product.specs.Warranty
  // so a stray backend value never overrides the stated 1-year (fan) / 6-month (everything else) policy.
  if (productFamily === 'fan') return '1-year limited motor warranty';
  return '6-month limited warranty';
};

const ProductCheckoutTrustBlock: React.FC<{
  product?: Product;
  productFamily?: string;
  dark?: boolean;
  mobileDetails?: boolean;
  onNavigateToTrustSection?: (target: 'warranty' | 'return-refund') => void;
}> = ({
  product,
  productFamily = 'wearable',
  dark = false,
  mobileDetails = false,
  onNavigateToTrustSection,
}) => {
  const [isWarrantyExpanded, setIsWarrantyExpanded] = useState(false);
  const warrantyText = product ? getWarrantyDisplayText(productFamily) : 'Brand-backed help';
  const warrantyAssistanceText = productFamily === 'fan' ? '1-year warranty assistance.' : '6-month warranty assistance.';
  const trustSignals = productCheckoutTrustSignals.map((signal) => signal.icon === 'warranty'
    ? { ...signal, text: warrantyAssistanceText, target: 'warranty' as const }
    : signal);
  const navigateToTrustSection = (target?: 'warranty' | 'return-refund') => {
    if (!target) return;
    if (onNavigateToTrustSection) {
      onNavigateToTrustSection(target);
      return;
    }
    const section = document.getElementById(target);
    if (!section) return;
    if (section instanceof HTMLDetailsElement) section.open = true;
    section.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  const registrationPath = product ? `/register-warranty?product=${encodeURIComponent(product.name)}` : '/register-warranty';
  const tileTitleClass = dark
    ? 'break-words text-[10px] font-semibold leading-3 text-primary-200 sm:text-xs sm:leading-normal'
    : 'break-words text-[10px] font-semibold leading-3 text-slate-950 sm:text-xs sm:leading-normal';
  const tileTextClass = dark
    ? 'mt-1 break-words text-[11px] font-medium leading-4 text-gray-300'
    : 'mt-1 break-words text-[11px] font-medium leading-4 text-slate-600';
  const tileMutedClass = dark
    ? 'mt-1 break-words text-[10px] font-medium leading-4 text-gray-400'
    : 'mt-1 break-words text-[10px] font-medium leading-4 text-slate-500';
  const registerBadgeClass = dark
    ? 'inline-flex items-center rounded-md bg-white/15 px-2 py-0.5 text-[10px] font-semibold leading-4 text-primary-100 transition hover:bg-white/25 hover:text-white'
    : 'inline-flex items-center rounded-md bg-[#eddcae] px-2 py-0.5 text-[10px] font-semibold leading-4 text-[#6b4f14] transition hover:bg-[#e3cd8e] hover:text-slate-950';
  const warrantyPolicyBadgeClass = dark
    ? 'inline-flex items-center rounded-md bg-sky-400/20 px-2 py-0.5 text-[10px] font-semibold leading-4 text-sky-100 transition hover:bg-sky-400/30 hover:text-white'
    : 'inline-flex items-center rounded-md bg-sky-200 px-2 py-0.5 text-[10px] font-semibold leading-4 text-sky-900 transition hover:bg-sky-300 hover:text-sky-950';
  const tileBaseClass = dark
    ? 'tfx-trust-tile min-h-[4.5rem] min-w-0 cursor-pointer rounded-xl border border-slate-700/80 bg-[#11151d] px-3 py-3 text-left shadow-[0_10px_24px_rgba(0,0,0,0.3)] transition-transform active:scale-[.98] sm:min-h-[5rem] sm:px-4 sm:py-3.5'
    : 'tfx-trust-tile min-h-[4rem] min-w-0 rounded-xl border border-slate-200 bg-[#fbfaf7] px-2.5 py-2.5 text-left shadow-[0_1px_2px_rgba(15,23,42,0.04)] sm:min-h-[4.5rem] sm:px-3 sm:py-3';
  const tileAccentClasses: Record<keyof typeof TRUST_TILE_ICONS, string> = {
    shipping: 'border-emerald-200 bg-emerald-50/80',
    warranty: 'border-sky-200 bg-sky-50/80',
    secure: 'border-violet-200 bg-violet-50/80',
    exchange: 'border-amber-200 bg-amber-50/80',
  };
  const iconAccentClasses: Record<keyof typeof TRUST_TILE_ICONS, string> = {
    shipping: 'bg-emerald-600/10 text-emerald-700',
    warranty: 'bg-sky-600/10 text-sky-700',
    secure: 'bg-violet-600/10 text-violet-700',
    exchange: 'bg-amber-500/15 text-amber-800',
  };
  const iconChipClass = (icon: keyof typeof TRUST_TILE_ICONS) => dark
    ? 'tfx-trust-tile-icon flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary-500/15 text-primary-300'
    : `tfx-trust-tile-icon flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${iconAccentClasses[icon]}`;
  return (
    <div className="product-checkout-trust-block relative isolate mt-4 overflow-hidden rounded-2xl px-4 py-7 text-slate-900 sm:px-5 sm:py-8">
      <div className="relative z-10 mx-auto mb-5 max-w-[680px] border-b border-slate-200 pb-4 text-center">
        <h2 className="relative text-2xl font-semibold tracking-tight text-[#a9812f]">TheFutureX Promise.</h2>
      </div>
      <style>{`
        .product-checkout-trust-block { background: #fff !important; color: #0f172a !important; }
        #root .site-main-content .product-detail-page .product-checkout-trust-block h2 { color: #a9812f !important; -webkit-text-fill-color: #a9812f !important; }
        #root .site-main-content .product-detail-page .product-checkout-trust-block h2 { font-size: 24px !important; line-height: 1.2 !important; font-weight: 600 !important; letter-spacing: -.025em !important; }
        #root .site-main-content .product-detail-page .product-checkout-trust-block > div > p { font-size: 1rem !important; font-weight: 400 !important; color: #64748b !important; -webkit-text-fill-color: #64748b !important; }
        .product-checkout-trust-block .tfx-trust-tile { min-height: 0 !important; padding: 14px !important; background: #fff !important; border: 1px solid #e2e8f0 !important; border-radius: 14px; backdrop-filter: none; -webkit-backdrop-filter: none; color: #0f172a !important; }
        .product-checkout-trust-block .tfx-trust-tile:hover { transform: translateY(-1px); box-shadow: none; }
        #root .site-main-content .product-detail-page .product-checkout-trust-block .tfx-trust-tile { min-height: 0 !important; padding: 14px !important; background: #fff !important; border: 1px solid #e2e8f0 !important; color: #0f172a !important; }
        .product-checkout-trust-block .tfx-trust-tile > div { display: block !important; }
        .product-checkout-trust-block .tfx-trust-tile-icon { width: 28px !important; height: 28px !important; margin-bottom: 8px; flex: 0 0 28px; background: transparent !important; color: #475569 !important; border-radius: 0 !important; }
        .product-checkout-trust-block .tfx-trust-tile p:first-child { color: #0f172a !important; }
        .product-checkout-trust-block .tfx-trust-tile p + p,
        .product-checkout-trust-block .tfx-trust-tile a { color: #64748b !important; }
        #root .site-main-content .product-detail-page .product-checkout-trust-block .tfx-trust-tile p:first-child { color: #0f172a !important; -webkit-text-fill-color: #0f172a !important; font-weight: 500 !important; }
        #root .site-main-content .product-detail-page .product-checkout-trust-block .tfx-trust-tile p + p { color: #64748b !important; -webkit-text-fill-color: #64748b !important; font-size: 13px !important; }
        #root .site-main-content .product-detail-page .product-checkout-trust-block .tfx-trust-tile p:first-child { font-size: 16px !important; }
        .product-checkout-trust-block .product-mobile-detail { background: #fff !important; border-color: #e2e8f0 !important; color: #0f172a !important; }
        .product-checkout-trust-block .product-mobile-detail > summary { color: #0f172a !important; }
        .product-checkout-trust-block .product-mobile-detail-body { color: #64748b !important; }
        .product-checkout-trust-block { box-sizing: border-box; width: 100%; max-width: 100%; min-width: 0; margin-inline: 0; }
        .product-checkout-trust-block .product-trust-grid { width: 100%; max-width: 680px; min-width: 0; margin: 0 auto; gap: 14px 28px !important; }
        .product-checkout-trust-block .product-mobile-detail { min-width: 0; max-width: 100%; margin-top: 0 !important; overflow: hidden; }
        .product-checkout-trust-block .product-mobile-detail-body { min-width: 0; overflow-wrap: anywhere; }
        .product-checkout-trust-block .product-trust-summary { display: flex; align-items: center; gap: 10px; min-height: 48px; padding: 10px 12px; color: #0f172a; font-size: 13px; font-weight: 600; line-height: 1.35; }
        .product-checkout-trust-block .product-trust-summary .tfx-trust-tile-icon { margin-bottom: 0; }
        @media (max-width: 767px) {
          .product-checkout-trust-block {
            margin-top: 14px !important;
            padding: 22px 14px 18px !important;
            border-radius: 16px !important;
          }
          .product-checkout-trust-block > div:first-child {
            margin-bottom: 16px !important;
            padding-bottom: 12px !important;
          }
          #root .site-main-content .product-detail-page .product-checkout-trust-block h2 {
            font-size: 21px !important;
            line-height: 1.25 !important;
          }
          #root .site-main-content .product-detail-page .product-checkout-trust-block > div > p {
            font-size: 13px !important;
            line-height: 1.45 !important;
          }
          .product-checkout-trust-block .product-trust-grid {
            width: 100% !important;
            grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
            gap: 8px !important;
          }
          .product-checkout-trust-block .tfx-trust-tile,
          #root .site-main-content .product-detail-page .product-checkout-trust-block .tfx-trust-tile {
            min-height: 0 !important;
            padding: 10px !important;
            border-radius: 12px !important;
          }
          .product-checkout-trust-block .tfx-trust-tile-icon {
            width: 24px !important;
            height: 24px !important;
            margin-bottom: 6px;
          }
          #root .site-main-content .product-detail-page .product-checkout-trust-block .tfx-trust-tile p:first-child {
            font-size: 13px !important;
            line-height: 1.35 !important;
          }
          #root .site-main-content .product-detail-page .product-checkout-trust-block .tfx-trust-tile p + p {
            font-size: 11px !important;
            line-height: 1.45 !important;
          }
        }
        @media (max-width: 380px) {
          .product-checkout-trust-block { padding-inline: 10px !important; }
          .product-checkout-trust-block .product-trust-grid { gap: 8px !important; }
          .product-checkout-trust-block .tfx-trust-tile,
          #root .site-main-content .product-detail-page .product-checkout-trust-block .tfx-trust-tile { padding: 10px !important; }
          #root .site-main-content .product-detail-page .product-checkout-trust-block .tfx-trust-tile p:first-child { font-size: 13px !important; }
          .product-checkout-trust-block > div:first-child p:last-child { max-width: 260px; margin-inline: auto; }
        }
        .tfx-trust-tile {
          position: relative;
          overflow: hidden;
          opacity: 0;
          transform: translateY(10px);
          animation: tfx-trust-tile-in 550ms ease-out forwards;
          transition: transform 220ms ease, box-shadow 220ms ease, border-color 220ms ease, width 220ms ease;
        }
        .tfx-trust-tile:hover {
          transform: translateY(-3px);
          border-color: rgba(169,129,47,0.35);
          box-shadow: 0 16px 32px rgba(15,23,42,0.10);
        }
        @keyframes tfx-trust-tile-in {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .tfx-trust-tile-icon svg { display: block; }
        .tfx-trust-tile--shipping .tfx-trust-tile-icon svg {
          animation: tfx-trust-truck-drive 2.4s ease-in-out infinite;
        }
        @keyframes tfx-trust-truck-drive {
          0% { transform: translateX(0); }
          45% { transform: translateX(3px); }
          50% { transform: translateX(3px); }
          95% { transform: translateX(0); }
          100% { transform: translateX(0); }
        }
        .tfx-trust-tile--secure .tfx-trust-tile-icon svg {
          transform-origin: 50% 85%;
          animation: tfx-trust-lock-secure 3s ease-in-out infinite;
        }
        @keyframes tfx-trust-lock-secure {
          0%, 55%, 100% { transform: rotate(0deg); }
          62% { transform: rotate(-9deg); }
          69% { transform: rotate(7deg); }
          76% { transform: rotate(-4deg); }
          83% { transform: rotate(0deg); }
        }
        .tfx-trust-tile--warranty .tfx-trust-tile-icon svg {
          animation: tfx-trust-shield-pop 3s ease-in-out infinite;
        }
        @keyframes tfx-trust-shield-pop {
          0%, 50%, 100% { transform: scale(1); }
          58% { transform: scale(1.18); }
          66% { transform: scale(0.96); }
          74% { transform: scale(1.06); }
          82% { transform: scale(1); }
        }
        @media (prefers-reduced-motion: reduce) {
          .tfx-trust-tile { opacity: 1; transform: none; animation: none; }
          .tfx-trust-tile--shipping .tfx-trust-tile-icon svg,
          .tfx-trust-tile--secure .tfx-trust-tile-icon svg,
          .tfx-trust-tile--warranty .tfx-trust-tile-icon svg,
          .tfx-trust-tile--exchange .tfx-trust-tile-icon svg {
            animation: none;
          }
        }
      `}</style>
      <div className="product-trust-grid grid grid-cols-2 items-stretch gap-2 sm:gap-3">
        {trustSignals.map((signal, index) => {
          const { title, mobileTitle, text, icon } = signal;
          const target = signal.target;
          const isWarrantyTile = title === 'Brand warranty support';
          const tileClass = `${tileBaseClass} ${dark ? '' : tileAccentClasses[icon]} tfx-trust-tile--${icon} ${target ? 'cursor-pointer' : ''} ${isWarrantyTile && isWarrantyExpanded ? 'col-span-2' : ''}`;
          const tileStyle = { animationDelay: `${index * 90}ms` };
          const warrantyLinks = (
            <div className="mt-2 flex flex-wrap gap-1.5">
              <Link to={registrationPath} className={registerBadgeClass}>Register product</Link>
              <Link to="/info/warranty-policy" className={warrantyPolicyBadgeClass}>Warranty policy</Link>
            </div>
          );
          const mobileTile = mobileDetails && (
            <div
              className={`product-mobile-detail product-trust-disclosure product-trust-disclosure--${icon} ${dark ? 'border border-slate-700/80 bg-[#11151d] text-white' : ''}`}
              onClick={() => navigateToTrustSection(target)}
              onKeyDown={(event) => { if (target && (event.key === 'Enter' || event.key === ' ')) { event.preventDefault(); navigateToTrustSection(target); } }}
              role={target ? 'button' : undefined}
              tabIndex={target ? 0 : undefined}
            >
              <div className="product-trust-summary">
                <span className={iconChipClass(icon)}>{TRUST_TILE_ICONS[icon]}</span>
                <span>{mobileTitle}</span>
              </div>
              <div className="product-mobile-detail-body">
                <p>{isWarrantyTile ? warrantyText : text || 'Across India'}</p>
                {isWarrantyTile && (
                  <>
                    <a href="mailto:thefuturex.ptc@gmail.com" className="break-words underline">thefuturex.ptc@gmail.com</a>
                    {' · '}
                    <a href="tel:+918530340676" className="underline">8530340676</a>
                    {warrantyLinks}
                  </>
                )}
              </div>
            </div>
          );
          const desktopTileClass = `${tileClass} ${mobileDetails ? 'product-desktop-detail' : ''}`;

          if (isWarrantyTile && product) {
            return (
              <React.Fragment key={title}>
                {mobileTile}
                <div className={desktopTileClass} style={tileStyle} onClick={() => navigateToTrustSection(target)} onKeyDown={(event) => { if (target && (event.key === 'Enter' || event.key === ' ')) { event.preventDefault(); navigateToTrustSection(target); } }} role={target ? 'button' : undefined} tabIndex={target ? 0 : undefined}>
                  <div className="flex items-start gap-3">
                    <span className={iconChipClass(icon)}>{TRUST_TILE_ICONS[icon]}</span>
                    <div className="min-w-0">
                      <p className={tileTitleClass}><span className="sm:hidden">{mobileTitle}</span><span className="hidden sm:inline">{title}</span></p>
                      <a href="mailto:thefuturex.ptc@gmail.com" className={`${tileTextClass} hidden hover:underline sm:block`}>
                        {text}
                      </a>
                      {isWarrantyExpanded ? (
                        <>
                          <p className={tileMutedClass}>{warrantyText}</p>
                          {warrantyLinks}
                        </>
                      ) : null}
                      <button
                        type="button"
                        aria-expanded={isWarrantyExpanded}
                        className={`product-warranty-toggle mt-2 inline-flex text-[11px] font-semibold underline-offset-2 hover:underline ${dark ? 'text-primary-200' : 'text-[#8a6a20]'}`}
                        onClick={() => setIsWarrantyExpanded((prev) => !prev)}
                      >
                        {isWarrantyExpanded ? 'Show less' : 'Read more'}
                      </button>
                    </div>
                  </div>
                </div>
              </React.Fragment>
            );
          }

          return (
            <React.Fragment key={title}>
              {mobileTile}
              <div className={desktopTileClass} style={tileStyle} onClick={() => navigateToTrustSection(target)} onKeyDown={(event) => { if (target && (event.key === 'Enter' || event.key === ' ')) { event.preventDefault(); navigateToTrustSection(target); } }} role={target ? 'button' : undefined} tabIndex={target ? 0 : undefined}>
                <div className="flex items-start gap-3">
                  <span className={iconChipClass(icon)}>{TRUST_TILE_ICONS[icon]}</span>
                  <div className="min-w-0">
                    <p className={tileTitleClass}><span className="sm:hidden">{mobileTitle}</span><span className="hidden sm:inline">{title}</span></p>
                    {text && <p className={`${tileTextClass} hidden sm:block`}>{text}</p>}
                  </div>
                </div>
              </div>
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};

const formatInr = (amount: number) => formatInrAmount(Math.max(0, amount || 0));

const RazorpayEmiStrip: React.FC<{ price: number; onOpen: () => void; mobileDetails?: boolean }> = ({ price, onOpen, mobileDetails = false }) => {
  const payNowAmount = price / 9;
  const sixMonthAmount = price / 6;
  const nineMonthAmount = price / 9;
  const upfront = `Pay only ${formatInr(payNowAmount)} now`;
  const terms = `${formatInr(sixMonthAmount)}/month for 6 months or ${formatInr(nineMonthAmount)}/month for 9 months.`;

  return (
    <>
      {mobileDetails && (
        <details className="product-mobile-detail product-emi-disclosure">
          <summary><span>Razorpay EMI</span><span>{upfront}</span></summary>
          <div className="product-mobile-detail-body">
            <p>{terms}</p>
            <button type="button" onClick={onOpen} className="product-emi-options-link">View EMI options</button>
          </div>
        </details>
      )}
      <button
        type="button"
        onClick={onOpen}
        className={`product-detail-emi-strip mt-4 w-full max-w-sm rounded-lg border-2 border-slate-950 bg-white px-3 py-2 text-left shadow-[0_8px_18px_rgba(15,23,42,0.08)] transition hover:-translate-y-0.5 hover:shadow-[0_12px_24px_rgba(15,23,42,0.12)] sm:max-w-none ${mobileDetails ? 'product-desktop-detail' : ''}`}
        aria-label="View Razorpay EMI options"
      >
        <span className="product-detail-emi-badge mb-1 inline-flex rounded bg-slate-950 px-3 py-0.5 text-[10px] font-black text-white">
          Razorpay EMI
        </span>
        <span className="block text-sm font-black leading-5 text-slate-950 sm:text-base">
          {upfront}
        </span>
        <span className="mt-1 block text-[11px] font-bold leading-4 text-slate-600">
          {terms}
        </span>
      </button>
    </>
  );
};

const ProductPaymentOfferOptions: React.FC<{ product: Product; price: number; dark?: boolean; mobileDetails?: boolean }> = ({ product, price, dark = false, mobileDetails = false }) => {
  const [selectedPayment, setSelectedPayment] = useState<'online' | 'cod'>('online');
  const [showDetails, setShowDetails] = useState(false);
  const detailsId = useId();
  const captionClass = mobileDetails && !showDetails ? 'product-desktop-detail' : '';
  const prepaidDiscount = getPrepaidDiscountForItems([product], price);
  const onlinePrice = Number(Math.max(0, price - prepaidDiscount).toFixed(2));
  const panelClass = dark
    ? 'mt-3 w-full max-w-sm overflow-hidden rounded-xl border border-white/10 bg-white/[0.04] text-white sm:max-w-none'
    : 'mt-3 w-full max-w-sm overflow-hidden rounded-xl border border-slate-200 bg-white text-slate-950 shadow-[0_6px_16px_rgba(15,23,42,0.07)] sm:max-w-none';
  const mutedClass = dark ? 'text-slate-300' : 'text-slate-500';
  const codPriceClass = dark ? 'text-white' : 'text-slate-950';
  const selectedRowClass = dark ? 'is-selected bg-emerald-400/10' : 'is-selected bg-emerald-50/90';
  return (
    <div className={`${panelClass} product-payment-offers ${dark ? 'product-payment-offers-dark' : ''}`}>
      <div className="product-payment-heading">
        <h3 className={`px-3 pt-3 text-[13px] font-black sm:text-sm ${dark ? 'text-white' : 'text-slate-950'}`}>Payment offers</h3>
        {mobileDetails && (
          <button
            type="button"
            className="product-payment-detail-toggle"
            aria-expanded={showDetails}
            aria-controls={`${detailsId}-online ${detailsId}-cod`}
            onClick={() => setShowDetails((visible) => !visible)}
          >
            Details
          </button>
        )}
      </div>
      <div className="mt-2 grid gap-1.5 px-2.5 pb-2.5" role="group" aria-label="Choose payment offer">
        <button
          type="button"
          onClick={() => setSelectedPayment('online')}
          aria-pressed={selectedPayment === 'online'}
          className={`product-payment-offer-option grid w-full grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-2 rounded-lg px-3 py-2.5 text-left transition ${selectedPayment === 'online' ? selectedRowClass : ''}`}
        >
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-sm font-black sm:text-[15px]">Pay Online</p>
              {prepaidDiscount > 0 && (
                <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-black text-emerald-700">
                  Flat {formatInrAmount(prepaidDiscount)} off
                </span>
              )}
            </div>
            <p id={`${detailsId}-online`} className={`mt-0.5 text-[11px] font-semibold ${mutedClass} ${captionClass}`}>UPI, Card, Wallets</p>
          </div>
          <p className="product-payment-price text-base font-black text-emerald-600 sm:text-[17px]">{formatInrAmount(onlinePrice)}</p>
          <span className={`product-payment-radio ${selectedPayment === 'online' ? 'is-selected' : ''}`} aria-hidden="true">
            <span className="product-payment-radio-dot" />
          </span>
        </button>
        <button
          type="button"
          onClick={() => setSelectedPayment('cod')}
          aria-pressed={selectedPayment === 'cod'}
          className={`product-payment-offer-option grid w-full grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-2 rounded-lg px-3 py-2.5 text-left transition ${selectedPayment === 'cod' ? selectedRowClass : ''}`}
        >
          <div className="min-w-0">
            <p className="text-sm font-black sm:text-[15px]">Cash on Delivery</p>
            <p id={`${detailsId}-cod`} className={`mt-0.5 text-[11px] font-semibold ${mutedClass} ${captionClass}`}>Pay when your order arrives</p>
          </div>
          <p className={`product-payment-price text-base font-black sm:text-[17px] ${codPriceClass}`}>{formatInrAmount(price)}</p>
          <span className={`product-payment-radio ${selectedPayment === 'cod' ? 'is-selected' : ''}`} aria-hidden="true">
            <span className="product-payment-radio-dot" />
          </span>
        </button>
      </div>
    </div>
  );
};

const RazorpayEmiModal: React.FC<{
  price: number;
  firstName: string;
  lastName: string;
  phone: string;
  onFirstNameChange: (value: string) => void;
  onLastNameChange: (value: string) => void;
  onPhoneChange: (value: string) => void;
  onClose: () => void;
  onContinue: () => void;
}> = ({ price, firstName, lastName, phone, onFirstNameChange, onLastNameChange, onPhoneChange, onClose, onContinue }) => {
  const monthlyAmount = price / 9;
  const installmentOptions = [
    { amount: price / 3, label: '3 Months' },
    { amount: price / 6, label: '6 Months' },
    { amount: price / 9, label: '9 Months' },
  ];

  return (
    <div className="fixed inset-0 z-[95] flex items-center justify-center overflow-y-auto bg-slate-950/70 px-3 py-3 backdrop-blur-sm sm:p-4">
      <div className="product-emi-dialog relative my-auto max-h-[calc(100dvh-1.5rem)] w-full max-w-[380px] overflow-x-hidden overflow-y-auto rounded-2xl bg-white text-slate-950 shadow-[0_28px_90px_rgba(0,0,0,0.35)] sm:max-h-[calc(100dvh-2rem)]">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 z-10 rounded-full px-2 py-1 text-xl leading-none text-slate-500 transition hover:bg-slate-100 hover:text-slate-950"
          aria-label="Close Razorpay EMI details"
        >
          x
        </button>
        <div className="px-4 pb-4 pt-5 text-center sm:px-5 sm:pb-5 sm:pt-6">
          <p className="text-sm font-bold text-slate-700">Pay with Razorpay EMI</p>
          <h2 className="mt-1 text-xl font-semibold text-slate-950 min-[380px]:text-2xl">Pay only {formatInr(monthlyAmount)} now</h2>
          <p className="mt-1 text-xs font-semibold leading-5 text-slate-500">
            Indicative split. Final EMI plans, bank eligibility, interest, and charges are shown by Razorpay at checkout.
          </p>
        </div>
        <div className="product-detail-emi-graph-card mx-3 rounded-xl border border-slate-200 bg-slate-50 p-3 sm:mx-5 sm:p-4">
          <div className="grid grid-cols-3 gap-1.5 min-[380px]:gap-3">
            {installmentOptions.map((installment) => (
              <div key={installment.label} className="text-center">
                <div className="product-detail-emi-donut mx-auto grid h-14 w-14 place-items-center rounded-full min-[380px]:h-16 min-[380px]:w-16">
                  <span className="product-detail-emi-donut-hole" />
                </div>
                <p className="mt-2 text-xs font-black text-slate-950 min-[380px]:text-sm">{formatInr(installment.amount)}</p>
                <p className="text-[11px] font-bold text-slate-500">{installment.label}</p>
              </div>
            ))}
          </div>
          <div className="mt-4 flex items-center justify-between rounded-lg bg-white px-3 py-2 text-xs font-black">
            <span>Total order value</span>
            <span>{formatInr(price)}</span>
          </div>
        </div>
        <div className="mt-4 grid grid-cols-3 divide-x divide-slate-300 px-3 text-center text-[10px] font-black leading-4 text-slate-700 sm:mt-5 sm:px-5 sm:text-[11px]">
          <span>Razorpay secure</span>
          <span>EMI options</span>
          <span>Cards accepted</span>
        </div>
        <div className="mt-4 bg-slate-100 px-4 py-4 sm:mt-5 sm:px-5 sm:py-5">
          <h3 className="text-center text-sm font-black text-slate-950">Get started with Razorpay EMI</h3>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            <input
              value={firstName}
              onChange={(event) => onFirstNameChange(event.target.value)}
              placeholder="First Name"
              className="h-10 rounded border border-slate-300 bg-white px-3 text-sm font-semibold outline-none focus:border-slate-950 focus:ring-2 focus:ring-slate-950/10"
            />
            <input
              value={lastName}
              onChange={(event) => onLastNameChange(event.target.value)}
              placeholder="Last Name"
              className="h-10 rounded border border-slate-300 bg-white px-3 text-sm font-semibold outline-none focus:border-slate-950 focus:ring-2 focus:ring-slate-950/10"
            />
          </div>
          <div className="mt-3 grid gap-2 sm:grid-cols-[minmax(0,1fr)_156px]">
            <div className="flex h-11 rounded border border-slate-300 bg-white">
              <span className="grid w-12 place-items-center border-r border-slate-200 text-sm font-bold text-slate-500">+91</span>
              <input
                value={phone}
                onChange={(event) => onPhoneChange(event.target.value.replace(/\D/g, '').slice(0, 10))}
                placeholder="Enter Mobile No."
                inputMode="numeric"
                className="min-w-0 flex-1 px-3 text-sm font-semibold outline-none"
              />
            </div>
            <button
              type="button"
              onClick={onContinue}
              className="product-detail-action-button h-11 rounded bg-slate-950 px-4 text-sm font-semibold text-white transition hover:bg-slate-800"
            >
              Buy on EMI
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const getDisplayReviews = (reviews: ProductPublicReview[]) => {
  return getSchemaReviews(reviews);
};

const DetailIcon: React.FC<{ kind: 'delivery' | 'shield' | 'support' | 'payment' | 'location' }> = ({ kind }) => {
  const shared = 'h-4 w-4 stroke-current drop-shadow-[0_1px_6px_rgba(255,255,255,0.08)]';
  if (kind === 'delivery') {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={shared} strokeWidth="1.8">
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 8.5h10.5v6.5H3z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 11h3.2l3.3 3v1H13.5z" />
        <circle cx="7.5" cy="18" r="1.5" />
        <circle cx="17.5" cy="18" r="1.5" />
      </svg>
    );
  }
  if (kind === 'shield') {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={shared} strokeWidth="1.8">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 3l7 3.2v5.9c0 4.4-2.9 7.3-7 8.9-4.1-1.6-7-4.5-7-8.9V6.2z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M9.2 12.3l1.8 1.8 3.8-4" />
      </svg>
    );
  }
  if (kind === 'support') {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={shared} strokeWidth="1.8">
        <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.8a7.5 7.5 0 0115 0" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M5.5 12.8v4h2.8v-4" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M15.7 12.8v4h2.8v-4" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 20.5h2.2" />
      </svg>
    );
  }
  if (kind === 'payment') {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={shared} strokeWidth="1.8">
        <rect x="3" y="6" width="18" height="12" rx="2.5" />
        <path strokeLinecap="round" d="M3 10h18" />
        <path strokeLinecap="round" d="M7 15h3.5" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" fill="none" className={shared} strokeWidth="1.8">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 21s7-4.5 7-11a7 7 0 10-14 0c0 6.5 7 11 7 11z" />
      <circle cx="12" cy="10" r="2.5" />
    </svg>
  );
};

const RevealOnScroll: React.FC<{
  children: React.ReactNode;
  className?: string;
  delayMs?: number;
  as?: 'article' | 'div';
}> = ({ children, className = '', delayMs = 0, as = 'article' }) => {
  const ref = useRef<HTMLElement | null>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (typeof IntersectionObserver === 'undefined') {
      setIsVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsVisible(true);
            observer.unobserve(entry.target);
          }
        });
      },
      // Tall banners must reveal as soon as they enter the viewport.
      { threshold: 0, rootMargin: '0px 0px -8% 0px' }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const Tag = as as any;
  return (
    <Tag
      ref={ref as any}
      className={`product-reveal ${isVisible ? 'product-reveal-visible' : ''} ${className}`}
      style={{ transitionDelay: isVisible ? `${delayMs}ms` : '0ms' }}
    >
      {children}
    </Tag>
  );
};

export const ProductDetail: React.FC = () => {
  const { id, color: colorSlug } = useParams<{ id: string; color?: string }>();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { addToCart } = useCart();
  const { user } = useAuth();
  const { openLogin } = useAuthModal();

  const [product, setProduct] = useState<Product | null>(null);
  const [productRouteId, setProductRouteId] = useState<string>();
  const isQ8ProProduct = Boolean(getQ8ProContent(product));
  const productSlug = product ? getProductSlug(product) : '';
  const isStandardBand = productSlug === SMART_BAND_2208A_SLUG;
  const isSmartSleepMonitor = productSlug === SMART_SLEEP_MONITOR_SLUG;
  const isDisplayProProduct = Boolean(product && (
    productSlug === DISPLAY_PRO_PRODUCT_SLUG ||
    toProductSlug(product.name) === DISPLAY_PRO_PRODUCT_SLUG
  ));
  const isTouchSmartRingListing = productSlug === 'tfx-touch-smart-ring';
  const catalogOverview = product?.shortDescription?.trim() || (product?.useCatalogDescription ? product.description : '');
  const productOverview = catalogOverview ? { description: stripHtml(catalogOverview), html: undefined } : getProductOverview(product, isDisplayProProduct ? DISPLAY_PRO_PRODUCT_SLUG : productSlug);
  const overviewDescription = productOverview?.description;
  const isWallMount4319bListing = Boolean(get4319bContent(product));
  const isQg830Listing = productSlug === 'tfx-smart-10x-air';
  const isTp09ProListing = productSlug === 'tfxhot-and-coolair-pro';
  const isTp02PlusListing = productSlug === 'tfx-breeze-pro';
  const isTp12Listing = productSlug === 'tfx-luxair-pro';
  const isTp02ThreeInOneListing = productSlug === 'tfx-pureair-3-in-1';
  const supplementalSpecs = isTp12Listing ? TP12_LISTING_SPECS
    : isTp02ThreeInOneListing ? TP02_THREE_IN_ONE_LISTING_SPECS
    : isTp02PlusListing ? TP02_PLUS_LISTING_SPECS : null;
  const suppliedProductTitle = product?.useCatalogTitle ? getProductHeading(product)
    : isDisplayProProduct || isTouchSmartRingListing ? product?.name || ''
    : isStandardBand ? SMART_BAND_2208A_TITLE : '';
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const relatedProductsScrollerRef = useRef<HTMLDivElement | null>(null);

  const [selectedColor, setSelectedColor] = useState<ProductColor | null>(null);
  const [selectedSize, setSelectedSize] = useState('');
  const [sizeError, setSizeError] = useState('');
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const productThumbnailStripRef = useRef<HTMLDivElement | null>(null);
  const [addedToCart, setAddedToCart] = useState(false);

  const [activeMobileDetailTab, setActiveMobileDetailTab] = useState<ProductDetailTabKey>('more-information');
  const [activeDesktopDetailTab, setActiveDesktopDetailTab] = useState<ProductDetailTabKey>('more-information');
  const [isDescriptionExpanded, setIsDescriptionExpanded] = useState(true);
  const [activeTfx5DescriptionTab, setActiveTfx5DescriptionTab] = useState<'description' | 'additional' | 'warranty'>('description');
  const [isTfx5DescriptionExpanded, setIsTfx5DescriptionExpanded] = useState(false);
  const [isHeroDescriptionExpanded, setIsHeroDescriptionExpanded] = useState(false);
  const [showAllMobileOverview, setShowAllMobileOverview] = useState(false);
  const [showAllWallMountBanners, setShowAllWallMountBanners] = useState(false);
  const [visibleReviewCount, setVisibleReviewCount] = useState(2);
  const [reviewName, setReviewName] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewImages, setReviewImages] = useState<File[]>([]);
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewMessage, setReviewMessage] = useState('');
  const [showNotifyModal, setShowNotifyModal] = useState(false);
  const [showSizeRequiredModal, setShowSizeRequiredModal] = useState(false);
  const [pendingSizeAction, setPendingSizeAction] = useState<'cart' | 'buy' | null>(null);
  const [notifySubmitting, setNotifySubmitting] = useState(false);
  const [notifyMessage, setNotifyMessage] = useState('');
  const [couponMessage, setCouponMessage] = useState('');
  const [surprisePhone, setSurprisePhone] = useState('');
  const [showEmiModal, setShowEmiModal] = useState(false);
  const [showVideoOfferCard, setShowVideoOfferCard] = useState(false);
  const [emiFirstName, setEmiFirstName] = useState('');
  const [emiLastName, setEmiLastName] = useState('');
  const [emiPhone, setEmiPhone] = useState('');
  const [surprisePriceRevealed, setSurprisePriceRevealed] = useState(false);
  const [showMobileStickyCta, setShowMobileStickyCta] = useState(false);
  useEffect(() => {
    if (loading || !product || window.location.hash !== '#reviews') return;
    const frame = window.requestAnimationFrame(() => document.getElementById('reviews')?.scrollIntoView({ block: 'start' }));
    return () => window.cancelAnimationFrame(frame);
  }, [loading, product?.id]);
  const [isBuyNowPressed, setIsBuyNowPressed] = useState(false);
  const [detailTabsFixed, setDetailTabsFixed] = useState(false);
  const [detailTabsHeight, setDetailTabsHeight] = useState(48);
  const mobileCtaAnchorRef = useRef<HTMLDivElement | null>(null);
  const productGalleryRef = useRef<HTMLDivElement | null>(null);
  const detailTabsAnchorRef = useRef<HTMLDivElement | null>(null);
  const detailTabsBarRef = useRef<HTMLElement | HTMLDivElement | null>(null);
  const trackedProductViewRef = useRef('');
  const reviewImagePreviews = useMemo(
    () => reviewImages.map((file) => ({ file, url: URL.createObjectURL(file) })),
    [reviewImages]
  );

  useEffect(() => {
    if (!id) return;
    let requestVersion = 0;
    let displayedProduct: Product | undefined;
    setLoading(true);
    setShowEmiModal(false);
    setActiveMobileDetailTab('more-information');
    setShowAllMobileOverview(false);
    setShowAllWallMountBanners(false);

    const displayProduct = (nextProduct: Product) => {
      const isFirstDisplay = !displayedProduct;
      displayedProduct = nextProduct;
      setProduct(nextProduct);
      setProductRouteId(id);
      if (isFirstDisplay) setVisibleReviewCount(2);
      setSelectedColor((current) => (
        (!isFirstDisplay && nextProduct.colors?.find((color) => color.name === current?.name)) ||
        nextProduct.colors?.[0] ||
        null
      ));
      setLoading(false);
    };

    const refreshReviews = async (currentProduct: Product, version: number) => {
      const publicReviews = await getProductReviews(currentProduct.id);
      if (version !== requestVersion || displayedProduct !== currentProduct) return;
      setProduct((current) => current?.id === currentProduct.id ? withProductReviewSummary(current, publicReviews) : current);
    };

    const loadProduct = async () => {
      const version = ++requestVersion;
      setError(null);
      try {
        const nextProduct = await getProductById(id);
        if (version !== requestVersion) return;
        if (nextProduct) {
          displayProduct(nextProduct);
          await refreshReviews(nextProduct, version);
        } else if (!displayedProduct) {
          setError('Product not found');
        }
      } catch {
        if (version === requestVersion && !displayedProduct) setError('Failed to load product');
      } finally {
        if (version === requestVersion) setLoading(false);
      }
    };

    const fallback = getProductFallbackById(id);
    if (fallback) displayProduct(fallback);
    void loadProduct();
    if (fallback) void refreshReviews(fallback, requestVersion).catch(() => {});
    window.addEventListener('products-updated', loadProduct);
    return () => {
      requestVersion += 1;
      window.removeEventListener('products-updated', loadProduct);
    };
  }, [id]);

  useEffect(() => {
    if (!product || !id || productRouteId !== id) return;
    const canonicalSlug = getProductSlug(product);
    if (!canonicalSlug || id === canonicalSlug) return;
    navigate(`/product/${canonicalSlug}${colorSlug ? '/' + colorSlug : ''}${window.location.search}`, { replace: true });
  }, [id, colorSlug, navigate, product, productRouteId]);

  useEffect(() => {
    if (!product) return;
    const viewKey = `${product.id}:${getProductSlug(product)}`;
    if (trackedProductViewRef.current === viewKey) return;
    trackedProductViewRef.current = viewKey;
    const price = Number(product.salePrice || product.price || 0);
    pushDataLayerEvent('product_view', {
      ecommerce: {
        currency: 'INR',
        value: Number.isFinite(price) ? price : 0,
        items: [productToAnalyticsItem(product)],
      },
      page_path: `/product/${getProductSlug(product)}`,
      page_location: window.location.href,
      page_title: document.title,
    });
  }, [product]);

  useEffect(() => {
    const scroller = relatedProductsScrollerRef.current;
    if (!scroller || relatedProducts.length < 2 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const timer = window.setInterval(() => {
      if (document.hidden || scroller.matches(':hover') || scroller.contains(document.activeElement)) return;
      const maxScroll = scroller.scrollWidth - scroller.clientWidth;
      if (maxScroll <= 4) return;

      if (scroller.scrollLeft >= maxScroll - 12) {
        scroller.scrollTo({ left: 0, behavior: 'smooth' });
        return;
      }

      const firstCard = scroller.firstElementChild as HTMLElement | null;
      const gap = Number.parseFloat(getComputedStyle(scroller).columnGap || '0') || 0;
      scroller.scrollBy({ left: (firstCard?.offsetWidth || 220) + gap, behavior: 'smooth' });
    }, 3200);

    return () => window.clearInterval(timer);
  }, [relatedProducts.length]);

  useEffect(() => {
    if (!product) return;

    let cancelled = false;
    getProducts()
      .then((products) => {
        if (cancelled) return;
        const candidates = products.filter((item) => item.id !== product.id);
        const selected: Product[] = [];
        const takeFamily = (family: ReturnType<typeof getProductFamily>, limit: number) => {
          candidates
            .filter((item) => getProductFamily(item) === family && !selected.some((chosen) => chosen.id === item.id))
            .slice(0, limit)
            .forEach((item) => selected.push(item));
        };

        const family = getProductFamily(product);
        if (family === 'band') {
          takeFamily('band', 2);
          takeFamily('ring', 2);
          takeFamily('fan', 2);
        } else if (family === 'ring') {
          takeFamily('ring', 3);
          takeFamily('band', 2);
          takeFamily('fan', 1);
        } else if (family === 'fan') {
          takeFamily('fan', 2);
          takeFamily('band', 2);
          takeFamily('ring', 2);
        } else {
          candidates.filter((item) => item.category === product.category).slice(0, 4).forEach((item) => selected.push(item));
        }

        candidates.filter((item) => !selected.some((chosen) => chosen.id === item.id)).slice(0, 6 - selected.length).forEach((item) => selected.push(item));
        setRelatedProducts(selected.slice(0, 6));
      })
      .catch(() => {
        if (!cancelled) setRelatedProducts([]);
      });

    return () => {
      cancelled = true;
    };
  }, [product]);

  const listingVariants = useMemo(() => product ? getListingVariants(product) : [], [product]);
  const requestedSize = searchParams.get('size') || '';
  const colorListings = listingVariants.filter((item) => item.optionName === selectedColor?.name);
  const selectedListing = colorListings.find((item) => item.sizeKey === requestedSize) ||
    colorListings.find((item) => !item.sizeKey) || colorListings[0];
  const pricedProduct = product ? withVariantPricing(product, selectedListing) : null;

  const activeImages = useMemo(() => {
    if (!product) return [];
    const selectedColorKey = normalizeOptionKey(selectedColor?.name);
    if (selectedListing?.images.length) return selectedListing.images;
    if (selectedColor?.images?.length) return selectedColor.images;
    if (selectedColorKey && product.imagesByColor) {
      const colorImages =
        product.imagesByColor[selectedColor?.name || ''] ||
        Object.entries(product.imagesByColor).find(([key]) => normalizeOptionKey(key) === selectedColorKey)?.[1];
      if (colorImages?.length) return colorImages;
    }
    const variantImages = product.variants?.find((variant) => normalizeOptionKey(variant.colorName || variant.color) === selectedColorKey)?.images;
    if (variantImages?.length) return variantImages;
    return product?.images ?? [];
  }, [selectedColor, selectedListing, product]);

  const getColorAvailableStock = useCallback(
    (color: ProductColor) => {
      if (product?.inStock === false) return 0;
      return Math.max(0, Number(color.stock || 0) - Number(color.reservedStock || 0));
    },
    [product?.inStock]
  );

  const handleSelectColor = useCallback(
    (color: ProductColor) => {
      const colorStock = getColorAvailableStock(color);
      if (colorStock <= 0) return;
      setSelectedColor(color);
      setSelectedSize('');
      setSizeError('');
      setSelectedImageIndex(0);
      if (product) {
        const next = new URLSearchParams(searchParams);
        next.delete('color');
        next.delete('size');
        const query = next.toString();
        const optionSlug = getColorVariants(product).find((item) => item.name === color.name)?.slug || normalizeOptionKey(color.name);
        navigate(`/product/${getProductSlug(product)}/${optionSlug}${query ? `?${query}` : ''}`, { replace: true });
      } else {
        setSearchParams((current) => {
          const next = new URLSearchParams(current);
          next.set('color', normalizeOptionKey(color.name));
          return next;
        }, { replace: true });
      }
      if (window.matchMedia('(max-width: 1023px)').matches) {
        window.setTimeout(() => {
          productGalleryRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 60);
      }
    },
    [getColorAvailableStock, navigate, product, searchParams, setSearchParams]
  );

  const salePrice = Number(pricedProduct?.salePrice || pricedProduct?.price || 0);
  const productSlugForPricing = product ? getProductSlug(product) : '';
  const mrp = pricedProduct ? getCatalogOffer(pricedProduct).regularPrice : 0;
  const savings = Math.max(0, mrp - salePrice);
  const percent = mrp > 0 ? Math.round((savings / mrp) * 100) : 0;
  const hidePercentageOffer = product ? isTfxV5OfferExcluded(product) : false;
  const showPercentageOffer = !hidePercentageOffer || productSlugForPricing === 'tfx5-ai-smart-band';
  const automaticOfferPricing = pricedProduct ? getAutomaticOfferItemPricing(pricedProduct) : null;
  const couponRate = automaticOfferPricing?.rate || 0;
  const couponDiscount = automaticOfferPricing?.unitDiscount || 0;
  const couponPrice = automaticOfferPricing?.unitOfferPrice || salePrice;
  const isProductCouponApplied = couponRate > 0;
  const couponRateLabel = automaticOfferPricing?.rateLabel || '';
  const productOfferCode = '';
  const displayedPrice = couponPrice;
  const displayedSavings = Math.max(0, mrp - displayedPrice);
  const displayedPercent = mrp > 0 ? Math.round((displayedSavings / mrp) * 100) : 0;
  const videoOfferMrp = mrp;
  const videoOfferSavings = Math.max(0, videoOfferMrp - displayedPrice);
  const videoOfferPercent = videoOfferMrp > 0 ? Math.round((videoOfferSavings / videoOfferMrp) * 100) : 0;
  const isFeaturedBandProduct = Boolean(product && (id === FEATURED_BAND_PRODUCT_SLUG || getProductSlug(product) === FEATURED_BAND_PRODUCT_SLUG || toProductSlug(product.name) === FEATURED_BAND_PRODUCT_SLUG));
  const isMegaPriceDropBand = Boolean(product && (
    MEGA_PRICE_DROP_BAND_SLUGS.includes(id || '') ||
    MEGA_PRICE_DROP_BAND_SLUGS.includes(getProductSlug(product)) ||
    MEGA_PRICE_DROP_BAND_SLUGS.includes(toProductSlug(product.name))
  ));
  const normalizedCategory = String(product?.category || '').trim().toLowerCase();
  const isRingProduct = normalizedCategory === 'smart rings' || /\bsmart\s+rings?\b/.test(normalizedCategory);
  const isSmartGlassesProduct = /\b(glass|glasses|eyewear|ai\s*glass)\b/i.test(`${product?.name || ''} ${product?.category || ''}`);
  const isComingSoonProduct = isSmartGlassesProduct;

  useEffect(() => {
    if (couponRate > 0) {
      setSurprisePriceRevealed(true);
      setCouponMessage('');
    }
  }, [couponRate]);

  const stockCount = useMemo(() => {
    if (selectedColor) {
      return Number(selectedColor.stock || 0) - Number(selectedColor.reservedStock || 0);
    }
    return Number(product?.stock || 0) - Number(product?.reservedStock || 0);
  }, [selectedColor, product]);

  const canAdd = product?.inStock !== false && stockCount > 0 &&
    (!requestedSize || !selectedListing?.sizeKey || selectedListing.stock > 0) && !isComingSoonProduct;
  const productModelIdentifiers = useMemo(() => (product ? getProductModelIdentifiers(product) : []), [product]);
  const primaryProductModel = productModelIdentifiers[0] || '';
  const specEntries = useMemo(() => {
    const productText = `${product?.name || ''} ${product?.category || ''}`.toLowerCase();
    const isBandProduct = /\b(band|bracelet)\b/.test(productText);
    const isFanProductForSpecs = /\b(fan|bladeless|tower|air\s*circulation|cooling)\b/.test(productText);
    const isMonitoringProductForSpecs = /\b(monitor|watch|belt|spo2|ecg|blood\s*pressure|glucose|sleep\s*tracking|sleep\s*tracker)\b/.test(productText);
    const isV5BandProduct = isBandProduct && /\btfx\s*5\b|\btfx5\b|\bv5\b|\bai\s*v5\b/i.test(product?.name || '');
    const isRingProductForSpecs = /\bring\b/.test(productText);
    const isSuppliedTouchRing = getProductDetailContent(product)?.specs['Model Number'] === 'R08';
    const isDisplayRingForSpecs = isRingProductForSpecs && !isSuppliedTouchRing && /\b(display|screen|touch\s*display)\b/.test(productText);
    const isRingProForSpecs = isRingProductForSpecs && /\bring\s*pro\b/.test(productText);
    const isTouchRingForSpecs = isSuppliedTouchRing || (isRingProductForSpecs && !isDisplayRingForSpecs && !isRingProForSpecs && /\b(touch|ip68)\b/.test(productText));
    const bandSpecs = isV5BandProduct
      ? TFX5_SUPPLIED_SPECS
      : isBandProduct
        ? TFX_SMART_BAND_SPECS
        : {};
    const ringSpecs = isDisplayRingForSpecs
      ? TFX_DISPLAY_PRO_RING_SPECS
      : isTouchRingForSpecs
        ? TFX_TOUCH_RING_SPECS
        : isRingProductForSpecs
          ? TFX_RING_PRO_SPECS
          : {};
    const fanSpecs = isFanProductForSpecs ? FAN_PROFILES[getFanProfileKey(product?.slug?.replace(/-/g, ' ') || product?.name)].specs : {};
    const monitoringSpecs = isMonitoringProductForSpecs && !isRingProductForSpecs ? MONITORING_PROFILES[getMonitoringProfileKey(product?.name)].specs : {};
    const warrantyFamily = isFanProductForSpecs
      ? 'fan'
      : isBandProduct
        ? 'band'
        : isRingProductForSpecs
          ? 'ring'
          : isMonitoringProductForSpecs
            ? 'monitoring'
            : 'wearable';
    const detailedProductContent = getProductDetailContent(product);
    const catalogSpecs = product?.specs || {};
    const listingSpecs = supplementalSpecs || isQg830Listing
      ? {
          ...detailedProductContent?.specs,
          ...Object.fromEntries(Object.entries(catalogSpecs).filter(([, value]) => {
            const text = String(value ?? '').trim();
            return text && !/^not (?:provided|specified)$/i.test(text);
          })),
        }
      : { ...detailedProductContent?.specs, ...catalogSpecs };
    const baseMergedSpecs: Record<string, string> = {
      ...supplementalSpecs,
      ...bandSpecs,
      ...ringSpecs,
      ...fanSpecs,
      ...monitoringSpecs,
      ...listingSpecs,
    };
    const warrantySpecs = product ? { ...getWarrantySpecEntries(warrantyFamily), 'Warranty Period': getWarrantyDisplayText(warrantyFamily) } : {};
    const mergedSpecs: Record<string, string> = { ...baseMergedSpecs, ...warrantySpecs };
    if (isQg830Listing) mergedSpecs.Power = '35W (Cool) to 1950W (Hot)';
    const hasModelSpec = Object.keys(mergedSpecs).some((key) => /model|sku|serial|code|item\s*no|product\s*id|pid/i.test(key));
    const specsWithModel = primaryProductModel && !hasModelSpec
      ? { 'Model Number': primaryProductModel, ...mergedSpecs }
      : mergedSpecs;

    return Object.entries(specsWithModel)
      .filter(([, value]) => String(value || '').trim().length > 0)
      .filter(([key, value]) => !isTp09ProListing || !/\b(?:hepa|filter\w*|purif\w*|air quality|ion\w*|plasma|disinfect\w*|sterili[sz]\w*)\b/i.test(`${key} ${value}`))
      .filter((entry) => !isV5BandProduct || !isInvalidTfx5BandSpec(entry));
  }, [isQg830Listing, isTp09ProListing, primaryProductModel, product?.category, product?.name, product?.specs, supplementalSpecs]);
  const topSpecEntries = useMemo(() => specEntries.slice(0, 6), [specEntries]);
  const selectedColorStock = selectedColor
    ? Math.max(0, Number(selectedColor.stock || 0) - Number(selectedColor.reservedStock || 0))
    : stockCount;

  useEffect(() => {
    if (!product?.colors?.length) return;
    const queryColor = normalizeOptionKey(colorSlug || searchParams.get('color') || '');
    if (!queryColor) return;
    const option = getColorVariants(product).find(({ slug }) => slug === queryColor);
    const matchingColor = product.colors.find((color) => color.name === option?.name || normalizeOptionKey(color.name) === queryColor);
    if (!matchingColor || selectedColor?.name === matchingColor.name) return;
    setSelectedColor(matchingColor);
    setSelectedImageIndex(0);
  }, [product, colorSlug, searchParams, selectedColor?.name]);

  const selectedVariant = useMemo(() => {
    if (!product?.variants?.length) return null;
    const selectedColorKey = normalizeOptionKey(selectedColor?.name);
    return (
      product.variants.find((variant) => normalizeOptionKey(variant.colorName || variant.color) === selectedColorKey) ||
      product.variants[0]
    );
  }, [product?.variants, selectedColor?.name]);
  const ringColorSizeCatalog = useMemo(
    () => (isRingProduct ? getRingColorSizeCatalog(product?.name) : null),
    [isRingProduct, product?.name]
  );
  const availableSizes = useMemo(() => {
    const savedSizes = listingVariants.filter((item) => item.optionName === selectedColor?.name && item.sizeKey);
    if (savedSizes.length) return savedSizes.map(({ size, stock }) => ({ size, stock }));
    if (isRingProduct && ringColorSizeCatalog) {
      const catalogSizes = getRingCatalogSizesForColor(
        ringColorSizeCatalog,
        selectedColor?.name || product?.colors?.[0]?.name
      );
      if (catalogSizes.length > 0) {
        return catalogSizes.map((option) => ({ size: option.size, stock: option.inStock ? 1 : 0 }));
      }
    }

    const explicitSizes = (selectedVariant?.sizes || [])
        .map((item) => ({ ...item, stock: Number(item.stock || 0) }))
        .filter((item) => String(item.size || '').trim().length > 0 && (!isRingProduct || Number(item.stock || 0) > 0));
    if (explicitSizes.length > 0) return explicitSizes;
    if (!isRingProduct) return [];

    return STANDARD_RING_SIZE_OPTIONS.map((size) => ({ size, stock: 1 }));
  }, [listingVariants, isRingProduct, product?.colors, ringColorSizeCatalog, selectedColor?.name, selectedVariant?.sizes]);
  const requiresRingSize = availableSizes.some((item) => item.size !== 'Standard') && (isRingProduct || colorListings.some((item) => item.sizeKey));
  const handleSelectSize = (size: string) => {
    setSelectedSize(size);
    setSizeError('');
    setShowSizeRequiredModal(false);
    if (!product) return;
    const option = colorListings.find((item) => item.sizeKey === getVariantSizeKey(size, product));
    if (!option) return;
    const next = new URLSearchParams(searchParams);
    next.delete('color');
    next.set('size', option.sizeKey);
    navigate(`/product/${getProductSlug(product)}/${option.slug}?${next}`, { replace: true });
  };
  const infoBadges = useMemo(() => {
    const isFanProductForBadges = /\bfan\b/i.test(`${product?.category || ''} ${product?.name || ''}`);
    return [
      { title: 'Secure Payment', text: 'Trusted checkout and support', icon: 'payment' as const },
      { title: 'Warranty', text: isFanProductForBadges ? '1-year limited motor warranty' : '6-month limited warranty', icon: 'shield' as const },
      {
        title: 'Cash on Delivery',
        text: 'COD available on eligible orders.',
        icon: 'support' as const,
      },
    ];
  }, [product?.category, product?.name]);

  useEffect(() => {
    if (!product || productRouteId !== id) return;

    const page = getProductPresentation(product, colorSlug, requestedSize);
    if (!page) return;
    setSeoMetadata({
      title: page.title, exactTitle: true, description: page.metaDescription, path: page.url,
      image: page.images[0], keywords: page.keywords, type: 'product',
    });
    setProductSocialMetadata(page.offer.currentPrice);
    for (const [key, schema] of Object.entries(page.schemas)) {
      if (schema) setJsonLd(key, schema);
      else removeJsonLd(key);
    }
    return () => Object.keys(page.schemas).forEach(removeJsonLd);
  }, [product, productRouteId, id, colorSlug, requestedSize]);

  useEffect(() => {
    if (user?.name && !reviewName) {
      setReviewName(user.name);
    }
  }, [reviewName, user]);

  useEffect(() => {
    return () => {
      reviewImagePreviews.forEach((preview) => URL.revokeObjectURL(preview.url));
    };
  }, [reviewImagePreviews]);

  useEffect(() => {
    const anchor = mobileCtaAnchorRef.current;
    if (!anchor || typeof window === 'undefined') return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setShowMobileStickyCta(!entry.isIntersecting);
      },
      { threshold: 0.15 }
    );

    observer.observe(anchor);
    return () => observer.disconnect();
  }, [product]);

  useEffect(() => {
    const page = document.querySelector('.product-detail-page');
    if (!page) return;

    const sections = Array.from(page.querySelectorAll<HTMLElement>('.product-scroll-section'));
    if (!sections.length) return;
    if (typeof IntersectionObserver === 'undefined') {
      sections.forEach((section) => section.classList.add('product-scroll-section-visible'));
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('product-scroll-section-visible');
        observer.unobserve(entry.target);
      });
    // A banner section can be many viewports tall, so a percentage may never be visible.
    }, { threshold: 0, rootMargin: '0px 0px -6% 0px' });

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [product]);

  useEffect(() => {
    if (!requiresRingSize) {
      setSelectedSize('');
      setSizeError('');
      return;
    }
    setSelectedSize((current) => {
      if (requestedSize && product) {
        const match = availableSizes.find((item) => getVariantSizeKey(item.size, product) === requestedSize);
        if (match) return match.size;
      }
      if (!current) return '';
      const stillAvailable = availableSizes.some((item) => item.stock > 0 && item.size === current);
      return stillAvailable ? current : '';
    });
    setSizeError('');
  }, [availableSizes, product, requestedSize, requiresRingSize]);

  const handleAddToCart = useCallback((options?: { openCart?: boolean; showFeedback?: boolean }) => {
    if (!product || !pricedProduct) return;
    const productToAdd = {
      ...pricedProduct,
      selectedColorName: selectedColor?.name,
      selectedColorHex: selectedColor?.hex,
      selectedSize: selectedSize || undefined,
      images: activeImages.length > 0 ? activeImages : product.images,
    };
    addToCart(productToAdd, 1, { openCart: options?.openCart });
    if (options?.showFeedback !== false) {
      setAddedToCart(true);
      setTimeout(() => setAddedToCart(false), 2000);
    }
  }, [product, pricedProduct, selectedColor, selectedSize, activeImages, addToCart]);

  const scrollToRequiredSize = useCallback(() => {
    const selectors = Array.from(document.querySelectorAll<HTMLElement>('[data-product-size-selector]'));
    const visibleSelector = selectors.find((selector) => selector.getClientRects().length > 0);
    visibleSelector?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, []);

  const handleApplyProductCoupon = useCallback(() => {
    const digits = surprisePhone.replace(/\D/g, '');
    const normalizedPhone = digits.length === 12 && digits.startsWith('91')
      ? digits.slice(2)
      : digits.length === 11 && digits.startsWith('0')
        ? digits.slice(1)
        : digits;

    if (!/^[6-9]\d{9}$/.test(normalizedPhone)) {
      setCouponMessage('Enter a valid 10-digit mobile number to unlock this offer.');
      return;
    }

    window.localStorage.setItem('tfx_surprise_coupon_phone', normalizedPhone);
    addOfferLead({
      phone: normalizedPhone,
      source: 'product_offer',
      couponCodes: productOfferCode ? [productOfferCode] : [],
      message: productOfferCode ? `${productOfferCode} for ${product?.category || product?.name || 'this product'}` : undefined,
      productId: product?.id,
      productName: product?.name,
    }).catch(() => undefined);
    setSurprisePriceRevealed(true);
    setCouponMessage('');
  }, [couponRateLabel, product, productOfferCode, surprisePhone]);

  const handleOpenNotify = useCallback(async () => {
    if (!product) return;
    if (!user) {
      openLogin('/product/' + id);
      return;
    }

    const contact = (user.email || user.phone || '').trim();
    if (!contact) {
      setNotifyMessage('Please add an email or phone number to your profile so we can notify you.');
      setShowNotifyModal(true);
      return;
    }

    setNotifySubmitting(true);
    setNotifyMessage('');
    try {
      await addProductNotifyRequest({
        productId: product.id,
        productName: product.name,
        contact,
        userId: user?.id,
        userEmail: user?.email,
        userName: user?.name,
        selectedColorName: selectedColor?.name,
      });
      setNotifyMessage('Done. We will notify you when this product is back in stock.');
      setShowNotifyModal(true);
      window.setTimeout(() => setShowNotifyModal(false), 1600);
    } catch (error) {
      setNotifyMessage(error instanceof Error ? error.message : 'Unable to save your request.');
      setShowNotifyModal(true);
    } finally {
      setNotifySubmitting(false);
    }
  }, [id, openLogin, product, selectedColor?.name, user]);

  const handleAddButtonClick = useCallback(() => {
    if (!canAdd) {
      handleOpenNotify();
      return;
    }
    if (requiresRingSize && !selectedSize) {
      setSizeError('Please select a ring size before adding to cart.');
      setPendingSizeAction('cart');
      setShowSizeRequiredModal(true);
      scrollToRequiredSize();
      return;
    }
    setSizeError('');
    handleAddToCart();
  }, [canAdd, handleOpenNotify, requiresRingSize, selectedSize, handleAddToCart, scrollToRequiredSize]);

  const handleBuyNowClick = useCallback((options?: { preferredPayment?: 'emi' }) => {
    if (!canAdd) {
      handleOpenNotify();
      return;
    }
    if (requiresRingSize && !selectedSize) {
      setSizeError('Please select a ring size before buying.');
      setPendingSizeAction('buy');
      setShowSizeRequiredModal(true);
      scrollToRequiredSize();
      return;
    }
    setSizeError('');
    if (options?.preferredPayment === 'emi') {
      window.sessionStorage.setItem('tfx_preferred_payment', 'emi');
    } else {
      window.sessionStorage.removeItem('tfx_preferred_payment');
    }
    handleAddToCart({ openCart: false, showFeedback: false });
    navigate('/checkout');
  }, [canAdd, handleAddToCart, handleOpenNotify, navigate, requiresRingSize, selectedSize, scrollToRequiredSize]);

  useEffect(() => {
    if (!selectedSize || !pendingSizeAction) return;
    const action = pendingSizeAction;
    setPendingSizeAction(null);
    if (action === 'buy') handleBuyNowClick();
    else handleAddButtonClick();
  }, [selectedSize, pendingSizeAction, handleAddButtonClick, handleBuyNowClick]);

  const handleReviewImageSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []).filter((file) => file.type.startsWith('image/')).slice(0, 2);
    setReviewImages(files);
    if ((event.target.files?.length || 0) > 2) {
      setReviewMessage('Only 2 images are allowed for one review.');
    }
  };

  const handleSubmitReview = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!product) return;
    const cleanName = reviewName.trim();
    const cleanComment = reviewComment.trim();
    if (!cleanName || !cleanComment) {
      setReviewMessage('Please enter your name and review.');
      return;
    }

    setReviewSubmitting(true);
    setReviewMessage('');
    try {
      const imageUrls: string[] = [];
      for (const file of reviewImages.slice(0, 2)) {
        if (!auth.currentUser) { setReviewMessage('Please sign in to upload review photos.'); return; }
        if (!/^image\/(jpeg|png|webp)$/.test(file.type) || file.size > 5 * 1024 * 1024) {
          setReviewMessage('Review photos must be JPG, PNG or WebP and at most 5 MB each.');
          return;
        }
        const url = await uploadFile(file, `reviews/${auth.currentUser.uid}/${product.id}/${Date.now()}_${file.name}`);
        if (url) imageUrls.push(url);
      }

      const savedReview = await addProductReview(product.id, {
        productId: product.id,
        name: cleanName,
        rating: reviewRating,
        comment: cleanComment,
        images: imageUrls,
        userId: user?.id,
        userEmail: user?.email,
      });

      setProduct((current) => {
        if (!current) return current;
        const nextReviews = getDisplayReviews([savedReview, ...(current.reviews || [])]);
        return {
          ...current,
          reviews: nextReviews,
          reviewCount: nextReviews.length,
          rating: Number((nextReviews.reduce((sum, item) => sum + Number(item.rating || 0), 0) / nextReviews.length).toFixed(1)),
        };
      });
      setReviewComment('');
      setReviewImages([]);
      setReviewRating(5);
      setVisibleReviewCount(2);
      setReviewMessage('Your review has been saved. Thank you for sharing your experience.');
      window.dispatchEvent(new Event('reviews-updated'));
      window.dispatchEvent(new Event('products-updated'));
    } catch {
      setReviewMessage('Unable to submit review. Please try again.');
    } finally {
      setReviewSubmitting(false);
    }
  };

  useEffect(() => {
    if (!product) return;

    const sectionIds: ProductDetailTabKey[] = [
      'features',
      'more-information',
      'description',
      'specs',
      'faq',
      'warranty',
      'return-refund',
      'reviews',
    ];

    const updateActiveTabFromScroll = () => {
      if (window.innerWidth < 640) return;
      const headerHeight = Number.parseInt(
        getComputedStyle(document.documentElement).getPropertyValue('--tfx-sticky-header-height'),
        10
      ) || 80;
      const offset = headerHeight + detailTabsHeight + 16;
      let currentTab: ProductDetailTabKey = 'more-information';

      for (const id of sectionIds) {
        const element = document.getElementById(id);
        if (element && element.getBoundingClientRect().top <= offset) {
          currentTab = id;
        }
      }

      setActiveDesktopDetailTab(currentTab);
    };

    updateActiveTabFromScroll();
    window.addEventListener('scroll', updateActiveTabFromScroll, { passive: true });
    window.addEventListener('resize', updateActiveTabFromScroll);

    return () => {
      window.removeEventListener('scroll', updateActiveTabFromScroll);
      window.removeEventListener('resize', updateActiveTabFromScroll);
    };
  }, [detailTabsHeight, product]);

  useEffect(() => {
    if (!product) return;

    const updateDetailTabsPosition = () => {
      const anchor = detailTabsAnchorRef.current;
      const bar = detailTabsBarRef.current;
      if (!anchor) return;

      if (bar) {
        setDetailTabsHeight(bar.offsetHeight || 48);
      }

      const headerHeight = Number.parseInt(
        getComputedStyle(document.documentElement).getPropertyValue('--tfx-sticky-header-height'),
        10
      ) || 80;
      setDetailTabsFixed(anchor.getBoundingClientRect().top <= headerHeight);
    };

    updateDetailTabsPosition();
    window.addEventListener('scroll', updateDetailTabsPosition, { passive: true });
    window.addEventListener('resize', updateDetailTabsPosition);

    return () => {
      window.removeEventListener('scroll', updateDetailTabsPosition);
      window.removeEventListener('resize', updateDetailTabsPosition);
    };
  }, [product]);

  if (loading || (!error && productRouteId !== id)) {
    return <LoadingFallback label="Loading product" />;
  }

  if (error || !product) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 px-4">
        <p className="text-2xl font-bold text-white">Product Not Found</p>
        <p className="text-gray-400 text-center">{error || 'This product does not exist or has been removed.'}</p>
        <button
          onClick={() => navigate(-1)}
          className="mt-4 px-6 py-3 bg-primary-600 text-white rounded-full font-semibold hover:bg-primary-500 transition-colors"
        >
          Go Back
        </button>
      </div>
    );
  }

  const baseDisplayedImages = activeImages.length > 0 ? activeImages : [];
  const displayedImages = baseDisplayedImages.length > 0 ? baseDisplayedImages : [getProductFallbackImage(product)];
  const selectedColorKeyForVideo = normalizeOptionKey(selectedColor?.name);
  const selectedVariantVideoUrl = selectedVariant?.videoUrl || '';
  const selectedColorVideoUrl =
    selectedColorKeyForVideo && product.videoByColor
      ? product.videoByColor[selectedColor?.name || ''] ||
        Object.entries(product.videoByColor).find(([key]) => normalizeOptionKey(key) === selectedColorKeyForVideo)?.[1] ||
        ''
      : '';
  const productVideoUrl = isWallMount4319bListing ? '' :
    selectedVariantVideoUrl ||
    selectedColorVideoUrl ||
    product.videoUrl ||
    (isDisplayProProduct ? DISPLAY_PRO_YOUTUBE_URL : '');
  const popupVideoUrl = isWallMount4319bListing ? undefined : [
    selectedVariantVideoUrl,
    selectedColorVideoUrl,
    product.videoUrl,
    ...Object.values(product.videoByColor || {}),
    ...(product.variants || []).map(variant => variant.videoUrl),
    isDisplayProProduct ? DISPLAY_PRO_YOUTUBE_URL : undefined,
  ].find(url => {
    const embed = url && getYouTubeEmbed(url);
    if (!embed) return false;
    // The catalog currently links the TP02 3-in-1 demo from the TP02 PLUS listing too.
    return productSlug !== 'tfx-breeze-pro' ||
      embed.url !== 'https://www.youtube-nocookie.com/embed/6YTVSq_zM6E';
  });
  const galleryVideoUrl = productVideoUrl || popupVideoUrl;
  const productVideoIndex = displayedImages.length;
  const displayedMediaCount = displayedImages.length + (galleryVideoUrl ? 1 : 0);
  const detailedProductContent = getProductDetailContent(product);
  const detailedProductSpecs: Record<string, string> = {
    ...detailedProductContent?.specs,
    ...(selectedListing?.material ? { Material: selectedListing.material } : {}),
  };
  const displayProductName = suppliedProductTitle || (detailedProductSpecs['Model Number'] === 'TP-02 (3IN1)'
    ? product.name.replace(/LED\s+Light\b/gi, 'LED Display')
    : ['Q11', 'Q10'].includes(detailedProductSpecs['Model Number'])
      ? product.name.replace(/wireless\s+charging/gi, 'Magnetic Charging')
    : product.name);
  const shortDescription = detailedProductContent?.description || stripHtml(product.description);
  const productSubtitle = stripHtml(product.shortDescription || product.seoDescription || '') || detailedProductContent?.description || '';
  const productFamily = getProductFamily(product);
  const isRingOverview = productFamily === 'ring';
  const useMarketplaceArrangement = true;
  const isFanMarketplacePage = productFamily === 'fan';
  const productGalleryVideoFit: 'contain' | 'cover' = productFamily === 'fan' ? 'contain' : 'cover';
  const showProductOverview = productFamily !== 'fan' && !isQ8ProProduct;
  const overviewTab = { key: 'more-information' as const, label: 'Overview' };
  const descriptionTab = { key: 'description' as const, label: 'Description' };
  const detailTabs: Array<{ key: ProductDetailTabKey; label: string }> = [
    { key: 'features', label: 'Features' },
    overviewTab,
    ...(!isWallMount4319bListing ? [descriptionTab] : []),
    { key: 'specs', label: 'Specifications' },
    { key: 'faq', label: 'FAQs' },
    { key: 'warranty', label: 'Warranty Terms' },
    { key: 'return-refund', label: 'Return & Refund' },
    { key: 'reviews', label: 'Reviews' },
  ];
  const getDetailTabLabel = (tab: (typeof detailTabs)[number]) => {
    return tab.label;
  };
  const mobileDetailTabs: Array<{ key: ProductDetailTabKey; label: string }> = [
    overviewTab,
    ...(!isWallMount4319bListing ? [descriptionTab] : []),
    { key: 'features', label: 'Features' },
    { key: 'specs', label: 'Specs' },
    ...(!detailedProductContent || productFamily === 'ring' ? [{ key: 'battery' as const, label: 'Battery' }] : []),
    { key: 'faq', label: 'FAQ' },
    { key: 'warranty', label: 'Warranty Terms' },
    { key: 'return-refund', label: 'Return & Refund' },
    { key: 'reviews', label: 'Reviews' },
  ];
  const familyProfiles = {
    band: {
 fallbackFeatures: ['Screenless Comfort', 'Long Battery Life', 'Monitoring', 'Sleep Tracking', 'Fitness Tracking', 'Stress and Recovery', 'SpO2', 'Heart Rate', 'Fashionable Wear'],
      images: [bandLifestyle, bandScreenlessComfort, bandProof, bandLongBattery, bandFashionableWear, tfxVitalDashboard, tfxVitalAge],
      sections: [
        ['Screenless Comfort for Everyday Wear', 'A quiet, lightweight band form keeps tracking comfortable through sleep, work, training, and daily movement.'],
        ['Long Battery Life for Steady Monitoring', 'Extended battery support helps keep biometric tracking consistent between charges, making the wearable easier to trust every day.'],
        ['Reliable Wellness Signals at a Glance', 'App-based summaries turn sleep, recovery, heart rate, activity, and wellness data into simple daily insights.'],
        ['Fashionable Wear for Work and Training', 'Minimal band finishes are designed to feel polished with training wear, daily outfits, and wellness routines.'],
 ['Connected App Flow for Better Habits', 'The companion app helps users review trends, reports and recovery cues without needing another distracting screen on the wrist.'],
 ['7x24 Monitoring, Always On', 'Continuous monitoring keeps heart rate, blood oxygen, sleep, activity, stress and recovery signals available across the day.'],
      ],
    },
    ring: {
 fallbackFeatures: ['Ultra-Thin Body', 'Monitoring', 'AI Insights', 'Accurate Sleep Monitor', 'Fitness Tracking', 'Stress and Recovery', 'SpO2', 'Heart Rate', '5ATM Waterproof'],
 images: [ringLowProfile, ringWellness, ringAiWellness, ringDailySync, ringSleepHero, tfxVitalDashboard, tfxVitalAge],
      sections: [
 ['Ultra Thin Comfort Without Awareness', 'A precision-built ring profile keeps the product comfortable for all-day and overnight use while supporting continuous wellness monitoring.'],
        [`Explore the power of ${product.name}`, 'Daily insights from vital-sign monitoring help users understand routines, recovery, sleep quality, and wellness trends with clear app-based summaries.'],
 ['AI Wellness Insight, Always Helping You Achieve Better ', 'AI-assisted reports make trends easier to review with weekly and monthly comparisons, practical signals and better visibility into wellness changes.'],
 ['Precise Temperature Monitoring and Wellness Trends', 'Temperature, recovery and trend-based reporting make it easier to understand body signals and daily changes over time.'],
 ['Family Sharing, Family Care Made Simple', 'Connected app workflows help users review summaries and support family wellness with a clear, simple, shareable view.'],
      ],
    },
    fan: {
      fallbackFeatures: ['Bladeless Airflow', 'Hot and Cool Modes', 'Air Purification', 'Quiet Operation', 'Remote Control', 'Safe for Home', 'Low Maintenance', 'Modern Design'],
      images: [fanFamilyHero, fanSlideOne, fanSlideTwo, fanSlideThree, fanFamilyHero, fanSlideOne, fanSlideTwo],
      sections: [
        ['Comfortable Airflow for Every Season', 'Bladeless fan engineering supports smooth cooling, warming, and air circulation for daily home comfort.'],
        ['Designed for Safe Family Spaces', 'The bladeless structure keeps airflow comfortable while making the product easier to place around children, pets, and busy rooms.'],
        ['Purification and Fresh-Air Support', 'Selected models combine circulation with purifier-style filtration features for cleaner everyday indoor air.'],
        ['Quiet Operation for Bedrooms and Workspaces', 'Low-noise airflow makes the fan suitable for sleep, work, study, and relaxed home routines.'],
        ['Modern Controls and Flexible Use', 'Remote, touch, and app-ready control flows help users adjust speed, timer, and comfort modes quickly.'],
        ['Reliable Everyday Performance', 'Strong airflow, stable construction, and easy maintenance support long-term household use.'],
      ],
    },
    glasses: {
      fallbackFeatures: ['Built-in HD Camera', 'First-Person Recording', 'Bluetooth Calling', 'Music Playback', 'Voice Assistant Support', 'Long Battery Life', 'Lightweight Eyewear', 'App Connected'],
      images: [displayedImages[0], displayedImages[1] || displayedImages[0], displayedImages[2] || displayedImages[0], displayedImages[0], displayedImages[1] || displayedImages[0], displayedImages[2] || displayedImages[0]],
      sections: [
        ['Capture Everyday Moments', 'Built-in camera support helps record quick first-person clips while keeping your hands free.'],
        ['Smart Audio on the Go', 'Bluetooth music, hands-free calling, and voice assistant support make daily use simple and connected.'],
        ['Modern Connected Eyewear', 'A lightweight smart glasses design blends lifestyle styling with practical recording and app-based controls.'],
        ['Ready for Travel and Daily Use', 'Long battery support and easy pairing keep the glasses useful for commutes, trips, and everyday moments.'],
        ['Designed for Daily Style', 'A clean eyewear profile keeps the smart features easy to wear with casual, travel, and work outfits.'],
        ['Hands-Free Utility', 'Quick controls help with calls, music, recording, and assistant access without reaching for your phone.'],
      ],
    },
    monitoring: {
 fallbackFeatures: ['Remote Monitoring', ' Dashboard', 'Heart Rate Insights', 'SpO2 Tracking', 'ECG Support', 'Risk Assessment', 'Cloud Sync', 'Care Reports'],
      images: [monitoringHero, monitoringHeartRate, monitoringPhonePhoto, tfxVitalDashboard, tfxVitalAge, monitoringHero, monitoringPhonePhoto],
      sections: [
 ['Remote Monitoring Made Practical', 'Connected monitoring tools support continuous review, risk signals and care workflows for home and professional use.'],
 ['Clinical-Style Signals in a Simple Flow', ' readings can be translated into clear summaries for users, caregivers, wellness teams and digital platforms.'],
        ['Cloud Dashboard and App-Based Review', 'Data sync and dashboard views help make long-term monitoring easier to understand and act on.'],
        ['Early Insight for Better Care Decisions', 'Trend-based reports can support earlier awareness around sleep, heart, recovery, and risk patterns.'],
 ['Built for Connected Programs', 'Monitoring products can support SDK/API integration, custom apps and enterprise deployments.'],
        ['Always-On Wellness Visibility', 'Reliable tracking keeps important indicators accessible across daily routines and care plans.'],
      ],
    },
    wearable: {
 fallbackFeatures: ['Monitoring', 'App Support', 'Sleep Tracking', 'Fitness Tracking', 'Stress Insights', 'Long Battery Life', 'Comfortable Wear', 'Connected Reports'],
 images: [displayedImages[1] || displayedImages[0], tfxVitalDashboard, tfxVitalAge, ringWellness, bandProof, monitoringPhonePhoto, ringDailySync],
      sections: [
 ['Comfortable Connected Wellness', 'A practical wearable design supports daily tracking, app summaries and wellness routines.'],
 ['App-Based Insights', 'Connected reports help users review activity, sleep, recovery and key signals with less friction.'],
        ['Reliable Signals for Daily Use', 'Biometric monitoring helps make wellness trends easier to understand over time.'],
 ['Built for Modern Programs', 'Flexible product support helps brands, wellness teams and connected platforms launch faster.'],
        ['Designed for Everyday Routines', 'The product balances comfort, battery, and simple app review for long-term use.'],
 ['Always-On Visibility', 'Continuous tracking keeps important wellness indicators available across daily life.'],
      ],
    },
  };
  const familyProfile = familyProfiles[productFamily];
  const allProductImages = [
    ...displayedImages,
    ...(product.images || []),
    ...(product.colors || []).flatMap((color) => color.images || []),
    ...(product.variants || []).flatMap((variant) => variant.images || []),
  ].filter((image) => image && !/picsum\.photos/i.test(image));
  const uniqueProductImages = Array.from(new Set(allProductImages));
  const storyImages = uniqueProductImages.length > 0
    ? Array.from({ length: 8 }, (_, index) => uniqueProductImages[index % uniqueProductImages.length])
    : familyProfile.images;
  const isDisplayProduct = detailedProductSpecs['Model Number'] === 'Q11' || (detailedProductSpecs['Model Number'] !== 'R08' && /\bdisplay\b/i.test(product.name));
  const isRingProProduct = productFamily === 'ring' && (
    detailedProductSpecs['Model Number'] === 'Q10' ||
    product.slug === 'tfx-ring-pro-smart-ring-with-app-control-and-gesture-features' || /\bring\s*pro\b/i.test(product.name)
  );
  const isTouchRingProduct = productFamily === 'ring' && (detailedProductSpecs['Model Number'] === 'R08' || (!isDisplayProduct && !isRingProProduct && /\b(touch|ip68)\b/i.test(product.name)));
  const showAllProductBannersOnMobile = isRingProProduct || (productFamily === 'ring' && isDisplayProduct);
  const fanProfile = productFamily === 'fan' ? FAN_PROFILES[getFanProfileKey(product.slug?.replace(/-/g, ' ') || product.name)] : null;
  const monitoringProfile = productFamily === 'monitoring' ? MONITORING_PROFILES[getMonitoringProfileKey(product.name)] : null;
  const isTfxV5Band = productFamily === 'band' && /\btfx\s*5\b|\btfx5\b|\bv5\b|\bai\s*v5\b/i.test(product.name);
  const isPremiumSmartBand = productFamily === 'band' && /premium|modern\s+fitness|smart\s+band/i.test(product.name) && !isTfxV5Band;
  const productFlipkartLink = product.marketplaceLinks?.find((link) => /flipkart/i.test(link.label) || /flipkart\.com/i.test(link.url));
  const tfx5FlipkartListing = {
    product: 'AI Smart Band V5',
    code: 'SBNHJY8KNNW3KWY4',
    url: 'https://www.flipkart.com/futurex-ai-smart-band-v5-wireless-charging-screenless-men-women/p/itmd2cf34f0308e8?pid=SBNHJY8KNNW3KWY4',
  };
  const fallbackFlipkartListings: Array<{
    family: typeof productFamily;
    match: RegExp;
    product: string;
    code: string;
    url: string;
  }> = [
    {
      family: 'band',
      match: /\bv5\b|\bai\s*v5\b/i,
      ...tfx5FlipkartListing,
    },
    {
      family: 'ring',
      match: /\brq11\b.*display|display.*\brq11\b/i,
      product: 'The FutureX RQ11 Smart Ring Display',
      code: 'STNHJKY3URWEFBBV',
      url: 'https://www.flipkart.com/futurex-tfx-rq11-smart-ring-display/p/itm0b66b77950f87?pid=STNHJKY3URWEFBBV',
    },
    {
      family: 'ring',
      match: /\brq11\b/i,
      product: 'The FutureX RQ11 Smart Ring',
      code: 'STNHGXDFAFGRMNFF',
      url: 'https://www.flipkart.com/futurex-tfx-rq11-smart-ring/p/itm71a8a8da3869e?pid=STNHGXDFAFGRMNFF',
    },
    {
      family: 'ring',
      match: /\bsrq11\b/i,
      product: 'The FutureX SRQ11 Smart Ring',
      code: 'STNHFUJZEMQPGBBK',
      url: 'https://www.flipkart.com/futurex-tfx-srq11-smart-ring/p/itmfd3d19e1e6110?pid=STNHFUJZEMQPGBBK',
    },
    {
      family: 'ring',
      match: /\bq11\b|tfxq11/i,
      product: 'The FutureX Q11 Smart Ring',
      code: 'STNHHGRGPGZFJG4J',
      url: 'https://www.flipkart.com/futurex-tfxq11-smart-ring/p/itmc14673293d022?pid=STNHHGRGPGZFJG4J',
    },
    {
      family: 'ring',
      match: /\bsr8\b/i,
      product: 'The FutureX SR8 Smart Ring',
      code: 'STNHEWD6C7FYEBGT',
      url: 'https://www.flipkart.com/futurex-tfx-sr8-smart-ring/p/itm325cbdf5b55fa?pid=STNHEWD6C7FYEBGT',
    },
    {
      family: 'ring',
      match: /\bq10\b|tfxq10/i,
      product: 'The FutureX Q10 Smart Ring',
      code: 'STNHGC9MUBNWSPXX',
      url: 'https://www.flipkart.com/futurex-tfxq10-smart-ring/p/itm51deb48effded?pid=STNHGC9MUBNWSPXX',
    },
    {
      family: 'ring',
      match: /display.*heart|heart.*display|water\s*resistant/i,
      product: 'Display Smart Ring Heart Rate Monitor',
      code: 'STNHHGJPPSZURFZP',
      url: 'https://www.flipkart.com/futurex-smart-ring-display-heart-rate-monitor-water-resistant/p/itmb6e4d35a87a86?pid=STNHHGJPPSZURFZP',
    },
    {
      family: 'ring',
      match: /display|fitness\s+tracker.*ring|ring.*fitness\s+tracker/i,
      product: 'Display Smart Ring',
      code: 'STNHE5HHE3RNR7PD',
      url: 'https://www.flipkart.com/futurex-display-smart-ring/p/itmc98b789a01bad?pid=STNHE5HHE3RNR7PD',
    },
    {
      family: 'ring',
      match: /ip68|touch\s+control|\s+fitness/i,
      product: 'IP68 Waterproof Smart Ring',
      code: 'STNHFTPCFRWVPURC',
      url: 'https://www.flipkart.com/futurex-smart-ring-ip68-waterproof-fitness-touch-control/p/itm1e23c316ef1ea?pid=STNHFTPCFRWVPURC',
    },
    {
      family: 'ring',
      match: /stainless|5atm|gesture|smart\s+ring/i,
      product: 'Smart Ring Stainless Steel Build',
      code: 'STNHE5EHC9TW3QZN',
      url: 'https://www.flipkart.com/futurex-smart-ring-stainless-steel-build-5atm-waterproof-app-gesture-control/p/itme30f0c5daa85c?pid=STNHE5EHC9TW3QZN',
    },
  ];
  const matchedFallbackFlipkartListing =
    getFanFlipkartListing(product) || fallbackFlipkartListings.find((listing) => listing.family === productFamily && listing.match.test(product.name));
  const flipkartListing = (isTfxV5Band || isMegaPriceDropBand)
    ? tfx5FlipkartListing
    : matchedFallbackFlipkartListing || (product.flipkartUrl || productFlipkartLink?.url
    ? {
        product: product.name,
        code: '',
        url: product.flipkartUrl || productFlipkartLink?.url || '',
      }
    : undefined);
  const suppliedFlipkartListings = getStorefrontFlipkartListings(getProductSlug(product), selectedColor?.name, selectedSize);
  const visibleFlipkartListings = suppliedFlipkartListings.length
    ? suppliedFlipkartListings.map(({ url, color, size, label }) => ({
        url,
        product: label || (color ? `${color} · Size ${size}` : product.name),
      }))
    : flipkartListing ? [flipkartListing] : [];
  const heroSpecProfiles = {
    band: [
      ['Battery life', product.specs?.['Battery life'] || product.specs?.Battery || product.specs?.battery || 'Up to 14 Days'],
      ['Waterproof', isPremiumSmartBand ? 'IP68' : product.specs?.Waterproof || product.specs?.WaterResistant || product.specs?.['Water Resistant'] || '5ATM'],
      ['App Support', product.specs?.['App Support'] || product.specs?.Compatibility || 'Android and iOS'],
      ['Weight', product.specs?.Weight || product.weight || 'Lightweight'],
      ['Sensors', product.specs?.Sensors || product.specs?.Hardware || 'Heart rate, SpO2, motion'],
    ],
    ring: [
      ['Battery life', detailedProductSpecs['Battery Life'] || product.specs?.['Battery life'] || product.specs?.Battery || product.specs?.battery || '7 Days'],
      ['Water Resistance', detailedProductSpecs['Water Resistance'] || product.specs?.Waterproof || product.specs?.WaterResistant || product.specs?.['Water Resistant'] || '5ATM'],
      ['OTA Support', product.specs?.['OTA Support'] || product.specs?.OTA || 'Support OTA via BT'],
      ['Size', product.specs?.Size || product.specs?.Width || product.weight || 'Width 8.0mm, Thickness 2.2mm (Min)'],
      ['App Support', product.specs?.['App Support'] || product.specs?.Compatibility || 'Android 5.0 or above, iOS 10.0 or above'],
    ],
    fan: [
      ['Airflow', product.specs?.Airflow || product.specs?.Speed || 'Multi-speed airflow'],
      ['Modes', detailedProductSpecs['Operating Modes'] || detailedProductSpecs['Operating Function'] || product.specs?.Modes || product.specs?.Mode || 'Cool and warm'],
      ['Control', product.specs?.Control || product.specs?.Connectivity || 'Remote control'],
      ['Noise', product.specs?.Noise || 'Quiet operation'],
      ['Warranty', '1-year limited motor warranty'],
    ],
    glasses: [
      ['Camera', product.specs?.Camera || product.specs?.['HD Camera'] || 'Built-in HD camera'],
      ['Recording', product.specs?.Recording || product.specs?.Video || 'First-person video capture'],
      ['Connectivity', product.specs?.Connectivity || product.specs?.Bluetooth || 'Bluetooth connected'],
      ['Controls', product.specs?.Controls || product.specs?.Control || 'Hands-free calling and voice assistant'],
      ['Battery', product.specs?.Battery || product.specs?.['Battery life'] || 'Long battery life'],
    ],
    monitoring: [
      ['Accuracy', product.specs?.Accuracy || product.specs?.Sensor || 'Clinical-style insights'],
      ['Connectivity', product.specs?.Connectivity || product.specs?.Bluetooth || 'Bluetooth/WiFi'],
      ['Memory', product.specs?.Memory || product.specs?.Storage || 'Long-term reports'],
      ['App Support', product.specs?.['App Support'] || product.specs?.Compatibility || 'Android and iOS'],
 ['Use Case', product.specs?.['Use Case'] || product.category || 'Monitoring'],
    ],
    wearable: [
      ['Battery life', product.specs?.['Battery life'] || product.specs?.Battery || product.specs?.battery || 'Long battery life'],
      ['App Support', product.specs?.['App Support'] || product.specs?.Compatibility || 'Android and iOS'],
 ['Sensors', product.specs?.Sensors || product.specs?.Hardware || 'Tracking'],
      ['Weight', product.specs?.Weight || product.weight || 'Comfortable wear'],
      ['Warranty', '6-month limited warranty'],
    ],
  } as const;
  const heroSpecs = heroSpecProfiles[productFamily].filter(([, value]) => String(value || '').trim().length > 0);
  const rawFeatureList = (product.features?.length
    ? product.features.map(cleanFeatureText).filter(Boolean)
    : familyProfile.fallbackFeatures
  ).filter((feature) => isDisplayProduct || !/\bdisplay\b/i.test(feature));
  const bandDescription = isTfxV5Band
    ? TFX5_SMART_BAND_DESCRIPTION
    : isPremiumSmartBand
      ? TFX_SMART_BAND_DESCRIPTION
      : '';
  const ringDescription = productFamily === 'ring'
    ? isDisplayProduct
      ? TFX_DISPLAY_PRO_RING_DESCRIPTION
      : isTouchRingProduct
        ? TFX_TOUCH_RING_DESCRIPTION
        : TFX_RING_PRO_DESCRIPTION
    : '';
  const featureList = product.features?.length
    ? product.features.map(cleanFeatureText).filter(Boolean)
    : isTfxV5Band
      ? TFX5_BAND_FEATURES
      : isPremiumSmartBand
        ? TFX_SMART_BAND_FEATURES
        : ringDescription
        ? isDisplayProduct
          ? TFX_DISPLAY_PRO_RING_FEATURES
          : isTouchRingProduct
            ? TFX_TOUCH_RING_FEATURES
            : TFX_RING_PRO_FEATURES
      : fanProfile
        ? fanProfile.features
      : monitoringProfile
        ? monitoringProfile.features
      : rawFeatureList;
  const topFeatureText = featureList.slice(0, 6).map(cleanFeatureText).filter(Boolean).join(', ');
  const batterySpecEntries = specEntries.filter(([key, value]) => {
    const haystack = `${key} ${value}`.toLowerCase();
    return /(battery|charging|charge|recharge|power|mah|watt|voltage|standby|usage|runtime|day)/.test(haystack);
  });
  const batteryFeatureEntries = featureList.filter((feature) => /(battery|charging|charge|power|day)/i.test(feature));
  const fallbackBatteryEntry: [string, string] = [
    productFamily === 'fan' ? 'Power' : 'Battery',
    productFamily === 'fan'
      ? 'Power details are listed with the product specifications and package information.'
      : productFamily === 'ring'
        ? 'Rechargeable battery designed for everyday smart ring use.'
        : productFamily === 'band'
? 'Rechargeable battery designed for daily fitness tracking.'
          : productFamily === 'glasses'
            ? 'Rechargeable battery for Bluetooth calling, music, and smart eyewear functions.'
            : 'Rechargeable battery designed for regular everyday use.',
  ];
  const mobileBatterySpecEntries = batterySpecEntries.length > 0 ? batterySpecEntries : [fallbackBatteryEntry];
  const selectedColorName = selectedColor?.name || product.colors?.[0]?.name || '';
  const selectedSizeLabel = selectedSize || availableSizes[0]?.size || '';
  const selectedSizeDisplay = productFamily === 'ring' ? formatRingSizeLabel(selectedSizeLabel) : String(selectedSizeLabel);
  const availableColorNames = uniqueCleanValues([
    ...(product.colors || []).map((color) => color.name),
    ...(product.variants || []).map((variant) => variant.colorName || variant.color),
  ]);
  const availableRingSizeLabels = sortRingSizeLabels(
    uniqueCleanValues((product.variants || []).flatMap((variant) => (variant.sizes || []).map((sizeRow) => sizeRow.size)))
  );
  const ringColorText = detailedProductSpecs['Available Colours'] || (ringColorSizeCatalog
    ? Object.keys(ringColorSizeCatalog).map((color) => RING_CATALOG_COLOR_LABELS[color] || formatSpecLabel(color)).join(', ')
    : availableColorNames.length > 0
      ? availableColorNames.join(', ')
      : 'Black, Silver, Rose Gold');
  const ringSizeText = formatRingSizeList(detailedProductSpecs['Available Ring Sizes'] || (ringColorSizeCatalog
    ? formatRingColorSizeCatalog(ringColorSizeCatalog)
    : availableRingSizeLabels.length > 0
      ? availableRingSizeLabels.join(', ')
      : STANDARD_RING_SIZE_OPTIONS.join(', ')));
  const styleSpecEntries: Array<[string, string]> = [
    ...(productFamily === 'ring' ? [['Shape', 'Round'] as [string, string]] : []),
    ['Style Name', 'Modern'],
    ...(productFamily === 'ring' ? [['Available Colors', ringColorText] as [string, string]] : []),
    ...(productFamily === 'ring' ? [['Available Sizes', ringSizeText] as [string, string]] : []),
    ...(selectedColorName
      ? [['Colour', `${selectedColorName}${selectedSizeLabel ? ` - Size ${selectedSizeDisplay}` : ''}`] as [string, string]]
      : []),
    ...(selectedColorName && productFamily === 'band'
      ? [['Band Color', selectedColorName] as [string, string]]
      : []),
    ...(selectedColorName && productFamily === 'ring'
      ? [['Ring Color', selectedColorName] as [string, string]]
      : []),
  ];
  const existingSpecKeys = new Set(specEntries.map(([key]) => key.trim().toLowerCase()));
  const existingProductInformationSpecEntries = [
    ...styleSpecEntries.filter(([key]) => !existingSpecKeys.has(key.trim().toLowerCase())),
    ...specEntries,
  ].filter(([key]) => !detailedProductContent || (!WARRANTY_SPEC_LABELS.has(key) && key !== 'Warranty'));
  const warrantySpecEntries = Object.entries(getWarrantySpecEntries(productFamily));
  const suppliedSpecs = isQ8ProProduct ? Q8_PRO_SPECS
    : isTp09ProListing ? TP09_PRO_LISTING_SPECS
    : isWallMount4319bListing ? WALL_MOUNT_4319B_SPECS
    : isStandardBand ? SMART_BAND_2208A_SPECS
    : isSmartSleepMonitor ? SMART_SLEEP_MONITOR_SPECS : null;
  const specGroups = buildSpecGroups(suppliedSpecs
    ? Object.entries({
        ...Object.fromEntries(existingProductInformationSpecEntries),
        ...suppliedSpecs,
      })
    : existingProductInformationSpecEntries, productFamily);
  const whyBuyCopy = shortDescription || (isSmartGlassesProduct
    ? `${product.name} is designed for hands-free capture, Bluetooth calling, music, voice assistant support, and everyday smart eyewear convenience in one modern frame.`
    : isTfxV5Band
      ? TFX5_SMART_BAND_DESCRIPTION
      : isPremiumSmartBand
        ? TFX_SMART_BAND_DESCRIPTION
      : ringDescription
        ? ringDescription
      : fanProfile
        ? fanProfile.description
      : monitoringProfile
        ? monitoringProfile.description
      : `${product.name} is a practical choice if you want reliable technology, useful everyday performance, and a premium TheFutureX experience in one product. It focuses on the things customers actually use most, including ${topFeatureText || 'smart performance, daily comfort, easy setup, and dependable support'}.`);
  const existingProductDescriptionHtml = product.useCatalogDescription && product.description?.trim()
    ? sanitizeProductDescriptionHtml(product.description)
    : detailedProductContent
    ? sanitizeProductDescriptionHtml([detailedProductContent.html, detailedProductContent.careHtml].join('\n'))
    : isTfxV5Band
    ? sanitizeProductDescriptionHtml(TFX5_SUPPLIED_DESCRIPTION_HTML)
    : product.description?.trim()
      ? sanitizeProductDescriptionHtml(product.description)
      : isPremiumSmartBand
        ? sanitizeProductDescriptionHtml(TFX_SMART_BAND_PRODUCT_DESCRIPTION_HTML)
        : '';
  const suppliedDescriptionHtml = isDisplayProProduct ? DISPLAY_PRO_RING_DESCRIPTION_HTML
    : isTouchSmartRingListing ? TOUCH_SMART_RING_DESCRIPTION_HTML
    : isQ8ProProduct ? Q8_PRO_DESCRIPTION_HTML
    : isQg830Listing ? QG830_DESCRIPTION_HTML
    : isTp09ProListing ? TP09_PRO_LISTING_DESCRIPTION_HTML
    : isTp02PlusListing ? TP02_PLUS_LISTING_DESCRIPTION_HTML
    : isTp12Listing ? TP12_LISTING_DESCRIPTION_HTML
    : isTp02ThreeInOneListing ? TP02_THREE_IN_ONE_LISTING_DESCRIPTION_HTML
    : isWallMount4319bListing ? WALL_MOUNT_4319B_DESCRIPTION_HTML
    : isStandardBand ? SMART_BAND_2208A_DESCRIPTION_HTML
    : isSmartSleepMonitor ? SMART_SLEEP_MONITOR_DESCRIPTION_HTML : '';
  const baseProductDescriptionHtml = product.useCatalogDescription && product.description?.trim() ? existingProductDescriptionHtml : suppliedDescriptionHtml
    ? sanitizeProductDescriptionHtml(suppliedDescriptionHtml) + (isSmartSleepMonitor ? '' : existingProductDescriptionHtml)
    : existingProductDescriptionHtml;
  const ringMeasuringGuideHtml = isRingProduct
    ? `<h3>How to Measure Your Ring Size</h3>
       <p>Follow these steps to find your ring size at home:</p>
       <ol>
         <li>Wrap a long, non-elastic piece of string or paper around your finger.</li>
         <li>Adjust it to fit closely without being too loose or too tight.</li>
         <li>Mark where the string or paper meets.</li>
         <li>Lay it flat and measure its length. Measure several times for a more accurate result.</li>
       </ol>`
    : '';
  const ringWarrantyDescriptionHtml = isRingProduct
    ? `<h3>Warranty Terms</h3>${Object.entries(getWarrantySpecEntries('ring')).map(([label, value]) => `<p><strong>${formatSpecLabel(label)}:</strong> ${value}</p>`).join('')}`
    : '';
  const safeRingMeasuringGuideHtml = sanitizeProductDescriptionHtml(ringMeasuringGuideHtml);
  const safeRingWarrantyDescriptionHtml = sanitizeProductDescriptionHtml(ringWarrantyDescriptionHtml);
  const ringSizingStepPattern = /(<p>\s*<strong>Step 1:\s*Choose the Correct Ring Size<\/strong>\s*<\/p>[\s\S]*?<\/ul>)/i;
  const hasRingSizingStep = ringSizingStepPattern.test(baseProductDescriptionHtml || '');
  const descriptionWithRingSizing = safeRingMeasuringGuideHtml
    ? hasRingSizingStep
      ? (baseProductDescriptionHtml || '').replace(ringSizingStepPattern, `$1${safeRingMeasuringGuideHtml}`)
      : `${baseProductDescriptionHtml || ''}${safeRingMeasuringGuideHtml}`
    : baseProductDescriptionHtml;
  const productDescriptionHtml = safeRingWarrantyDescriptionHtml
    ? `${descriptionWithRingSizing || ''}${safeRingWarrantyDescriptionHtml}`
    : descriptionWithRingSizing;
  const ringOverviewSections = [
    {
      title: 'Smart Ring',
      copy:
        TFX_RING_PRO_DESCRIPTION,
      image: ringProCharging,
    },
    {
      title: 'Water Resistant Design',
      copy:
        'IP68 water-resistant construction supports daily wear, workouts, travel, and wellness tracking through active routines.',
      image: ringOverviewWaterproof,
    },
    {
      title: 'App-Connected Wellness',
      copy:
        'Connect to a compatible mobile application for viewing activity, wellness data, sleep quality patterns, heart rate trends, and daily fitness progress.',
      image: ringOverviewColors,
    },
    {
      title: 'Built for Active Lifestyles',
      copy:
        'Designed for active lifestyles, wellness monitoring, fitness enthusiasts, daily activity tracking, and sleep tracking.',
      image: ringProCharging,
    },
  ];
  const ringProBannerSections = [
    {
      title: 'TFX Smart Ring multiple sports tracking and real-time activity recording',
      copy: '',
      image: ringProSportsBanner,
      imageWidth: 3334,
      imageHeight: 7675,
      cleanBanner: true,
    },
    {
      title: 'TFX Smart Ring lovers rings in gold and silver',
      copy: '',
      image: ringProLoversBanner,
      imageWidth: 3334,
      imageHeight: 6309,
      cleanBanner: true,
    },
    {
      title: 'TFX Smart Ring premium design, ring size chart and how to measure your ring size',
      copy: '',
      image: ringProSizeGuideBanner,
      imageWidth: 4267,
      imageHeight: 6400,
      cleanBanner: true,
    },
    {
      title: 'TFX Smart Ring premium build and curved metal design',
      copy: '',
      image: ringProPremiumBuildBanner,
      imageWidth: 3617,
      imageHeight: 7550,
      cleanBanner: true,
    },
    {
      title: 'TFX Smart Ring heart rate, activity, wellness tracking and reminders',
      copy: '',
      image: ringProWellnessBanner,
      imageWidth: 3334,
      imageHeight: 5021,
      cleanBanner: true,
    },
  ];
  const displayRingOverviewSections = [
    {
      title: 'TFX Display Pro screen showing time, steps, heart rate and battery level',
      copy: '',
      image: displayProScreenBanner,
      imageWidth: 1044,
      imageHeight: 1507,
      cleanBanner: true,
    },
    {
      title: 'TFX Display Pro multiple sports modes and real-time activity tracking',
      copy: '',
      image: displayProSportsBanner,
      imageWidth: 1024,
      imageHeight: 1536,
      cleanBanner: true,
    },
    {
      title: 'TFX Display Pro app-connected heart rate, blood oxygen and sleep tracking',
      copy: '',
      image: displayProHealthBanner,
      imageWidth: 941,
      imageHeight: 1672,
      cleanBanner: true,
    },
    {
      title: 'TFX Display Pro 5ATM water resistance',
      copy: '',
      image: displayProWaterResistanceBanner,
      imageWidth: 941,
      imageHeight: 1672,
      cleanBanner: true,
    },
    {
      title: 'The FutureX TFX Display Pro Smart Ring',
      copy:
        TFX_DISPLAY_PRO_RING_DESCRIPTION,
      video: ringTouchProOverviewVideo,
      cleanBanner: true,
    },
    {
      title: 'Built-In Display',
      copy:
 'An integrated display gives quick access to supported and activity information directly from the ring.',
      image: displayRingOverviewHand,
    },
    {
 title: 'Activity and Tracking',
      copy:
        'Monitor daily movement, activity levels, fitness progress, supported wellness metrics, sleep duration, and sleep patterns.',
      image: tfxRingBannerLastingPower,
      cleanBanner: true,
    },
    {
      title: 'App Sync and Rechargeable Battery',
      copy:
 'Sync and activity data with compatible smartphones and use the rechargeable battery for everyday routines.',
      image: displayRingOverviewGoldBanner,
    },
    {
      title: 'Everyday Wear Comfort',
      copy:
        'A lightweight ring design supports work, exercise, travel, daily wellness monitoring, and everyday wearable technology.',
      image: tfxRingBannerStyleIntelligence,
      cleanBanner: true,
    },
  ];
  const touchRingOverviewSections = [];
  const tfxV5OverviewSections = [
    {
      title: 'The FutureX TFX5 fitness tracking and everyday activity banner',
      copy: '',
      image: tfx5FitnessTrackingBanner,
      cleanBanner: true,
    },
    {
      title: 'The FutureX TFX5 precision sensors and durable design banner',
      copy: '',
      image: tfx5PrecisionSensorsBanner,
      cleanBanner: true,
    },
    {
      title: 'The FutureX Vital App Experience',
      copy:
        'The FutureX Vital app brings exercise tracking, recovery insights, and AI health assistance together for the TFX5 AI Smart Band.',
      image: tfxVitalAppOverviewBanner,
      overlayText: 'One App. Total Wellness.',
    },
    {
      title: 'The FutureX AI Smart Band TFX5',
      copy:
        TFX5_SMART_BAND_DESCRIPTION,
      image: tfxV5BannerOne,
    },
    {
 title: 'Fitness and App Connectivity',
      copy:
        'Track heart rate patterns, blood oxygen SpO2, sleep duration, activity, steps, and estimated calories while syncing data with compatible smartphones through the companion application.',
      image: tfxV5BannerTwo,
    },
  ];
  const premiumBandOverviewSections = [
    {
      title: 'The FutureX Smart Band',
      copy:
        TFX_SMART_BAND_DESCRIPTION,
      image: premiumBandModelBanner,
    },
    {
      title: 'Daily Activity and Wellness Tracking',
      copy:
        'Monitor daily movement including steps, walking activity, general fitness progress, sleep patterns, and heart rate trends in a slim band built for extended daily wear.',
      image: premiumBandFashionTravel,
    },
    {
      title: 'Bluetooth App Support',
      copy:
        'Sync data with compatible mobile devices through the companion application and review activity, wellness, and routine insights from one convenient connected flow.',
      image: premiumBandWaterproofPool,
    },
    {
      title: 'Everyday Wearability',
      copy:
        'A modern minimalist appearance makes the band suitable for work, exercise, travel, students, professionals, and everyday lifestyle monitoring.',
      image: premiumBandLifestyleHiking,
    },
  ];
  const lifestyleOverviewSections = isTp09ProListing
    ? TP09_PRO_FEATURES.slice(3, 9).map((feature) => feature.split(': ', 2))
    : familyProfile.sections;
  const overviewSections: Array<{ title: string; copy: string; image?: string; imageWidth?: number; imageHeight?: number; video?: string; cleanBanner?: boolean; overlayText?: string }> = [
    {
      title: 'Product Overview',
      copy:
        bandDescription ||
        ringDescription ||
        monitoringProfile?.description ||
        (isRingOverview
          ? `${product.name} brings smart wellness tracking into a compact ring made for daily wear.`
          : shortDescription || `${product.name} is designed for proactive wellness management with continuous biometric insights, everyday comfort, and connected app support.`),
    },
    ...(isTfxV5Band
      ? tfxV5OverviewSections
      : isPremiumSmartBand
        ? premiumBandOverviewSections
      : productFamily === 'ring'
        ? isDisplayProduct
          ? displayRingOverviewSections.filter((section) => detailedProductSpecs['Model Number'] !== 'Q11' || section.image !== displayProWaterResistanceBanner)
          : isTouchRingProduct
            ? touchRingOverviewSections
          : isRingProProduct
            ? [...ringProBannerSections, ...ringOverviewSections]
            : ringOverviewSections
      : productFamily === 'fan'
        ? []
        : lifestyleOverviewSections.map(([title, copy], index) => ({
            title,
            copy,
            image: storyImages[index + 1] || storyImages[0],
          }))),
  ];
  const overviewMediaSections = [
    ...(productVideoUrl
      ? [{ title: `${product.name} video`, copy: '', video: productVideoUrl, cleanBanner: true }]
      : []),
    ...overviewSections.slice(1),
  ];
  const mobileProductBannerSections = isQ8ProProduct ? [] : overviewMediaSections.filter((section) => section.image || section.video);
  const overviewFallback = (
    <>
      {!productOverview && <h2 className="store-section-heading mb-4">Product Overview</h2>}
      <img src={displayedImages[0]} alt={displayProductName} loading="lazy" decoding="async" className="mx-auto max-h-80 w-full object-contain" />
    </>
  );
  const bandAppShowcaseAfterTitle = productFamily === 'band'
    ? overviewMediaSections.find(section => section.image)?.title
    : undefined;
  const tfx5SecondOverviewImageTitle = isTfxV5Band
    ? overviewMediaSections.filter((section) => section.image)[1]?.title
    : undefined;
  const productFaqs = getProductFaqs(product);
  const fanMarketplaceDescription =
    shortDescription ||
    fanProfile?.description ||
    `${product.name} is a modern tower fan designed for year-round comfort, smooth airflow, quiet indoor use, and convenient remote operation.`;
  const offerLine = (
    <RazorpayEmiStrip price={displayedPrice || salePrice} onOpen={() => setShowEmiModal(true)} mobileDetails={isQ8ProProduct} />
  );
  const paymentOfferBlock = product ? (
    <ProductPaymentOfferOptions product={product} price={displayedPrice || salePrice} mobileDetails={isQ8ProProduct} />
  ) : null;
  const darkPaymentOfferBlock = product ? (
    <ProductPaymentOfferOptions product={product} price={displayedPrice || salePrice} dark />
  ) : null;
  const scrollToDetailSection = (key: ProductDetailTabKey) => {
    if (window.innerWidth < 640) {
      selectMobileDetailTab(key);
      return;
    }
    if (window.innerWidth >= 640) setActiveDesktopDetailTab(key);
    window.setTimeout(() => {
      const element = document.getElementById(key);
      if (!element) return;
      if (element instanceof HTMLDetailsElement) element.open = true;
      const headerHeight = Number.parseInt(
        getComputedStyle(document.documentElement).getPropertyValue('--tfx-sticky-header-height'),
        10
      ) || 80;
      const offset = headerHeight + detailTabsHeight + 12;
      const top = element.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    }, 0);
  };
  const scrollRelatedProducts = (direction: -1 | 1) => {
    const scroller = relatedProductsScrollerRef.current;
    if (!scroller) return;
    const firstCard = scroller.firstElementChild as HTMLElement | null;
    const gap = Number.parseFloat(getComputedStyle(scroller).columnGap || '0') || 0;
    scroller.scrollBy({ left: direction * ((firstCard?.offsetWidth || 220) + gap), behavior: 'smooth' });
  };
  const selectMobileDetailTab = (key: ProductDetailTabKey) => {
    if (detailTabsFixed && key !== activeMobileDetailTab) {
      const anchor = detailTabsAnchorRef.current;
      const tabs = detailTabsBarRef.current;
      if (anchor && tabs) {
        const top = window.scrollY + anchor.getBoundingClientRect().top - tabs.getBoundingClientRect().top;
        window.scrollTo({ top, behavior: 'instant' });
      }
    }
    if (key === 'description') setIsDescriptionExpanded(true);
    setActiveMobileDetailTab(key);
    window.setTimeout(() => {
      if (window.innerWidth >= 640) return;
      const anchor = detailTabsAnchorRef.current;
      const tabs = detailTabsBarRef.current;
      if (!anchor) return;
      const tabsHeight = tabs?.getBoundingClientRect().height || 0;
      const top = anchor.getBoundingClientRect().top + window.scrollY - tabsHeight - 8;
      window.scrollTo({ top, behavior: 'smooth' });
    }, 0);
  };
  const tfx5Showcase = (
    <img
      src={tfx5OverviewCollage}
      alt="The FutureX TFX5 AI Smart Band: everyday wear, tech specifications, included items, colour options, and key tracking features"
      className="mx-auto block h-auto w-full max-w-7xl rounded-xl"
      loading="lazy"
      decoding="async"
    />
  );
  const tfx5ArrangedDescription = (
    <div className="product-information-card overflow-hidden rounded-[1.5rem] border border-slate-200 bg-white shadow-sm">
      <div role="tablist" aria-label="TFX5 product information" className="product-information-tabs grid grid-cols-3 border-b border-slate-200 bg-[#fbf7f7]">
        {([
          ['description', 'Description'],
          ['additional', 'Additional Detail'],
          ['warranty', 'Warranty Terms'],
        ] as const).map(([key, label]) => (
          <button
            key={key}
            id={`tfx5-description-tab-${key}`}
            type="button"
            role="tab"
            aria-selected={activeTfx5DescriptionTab === key}
            onClick={() => setActiveTfx5DescriptionTab(key)}
            className={`min-h-14 border-b-[3px] px-2 py-3 text-[10px] font-bold uppercase tracking-wide transition sm:min-h-16 sm:px-4 sm:text-sm ${activeTfx5DescriptionTab === key ? 'border-[#8f2428] text-[#8f2428]' : 'border-transparent text-slate-700 hover:text-[#8f2428]'}`}
          >
            {label}
          </button>
        ))}
      </div>
      <div role="tabpanel" aria-labelledby={`tfx5-description-tab-${activeTfx5DescriptionTab}`} className={`p-4 sm:p-6 ${activeTfx5DescriptionTab === 'description' ? 'description-panel-dark' : activeTfx5DescriptionTab === 'warranty' ? 'warranty-panel-dark' : ''}`}>
        {activeTfx5DescriptionTab === 'description' && (
          <div>
            {productDescriptionHtml ? (
              <div
                className={`product-rich-description description-panel-white text-sm leading-6 text-white sm:text-base sm:leading-8 ${isTfx5DescriptionExpanded ? '' : 'line-clamp-3'}`}
                dangerouslySetInnerHTML={{ __html: productDescriptionHtml }}
              />
            ) : (
              <p className={`text-sm leading-6 text-white sm:text-base sm:leading-8 ${isTfx5DescriptionExpanded ? '' : 'line-clamp-3'}`}>
                {TFX5_SMART_BAND_DESCRIPTION}
              </p>
            )}
            <button type="button" onClick={() => setIsTfx5DescriptionExpanded((expanded) => !expanded)} className="mt-4 text-sm font-bold text-white transition hover:text-slate-200">
              {isTfx5DescriptionExpanded ? 'Read Less ▲' : 'Read More ▼'}
            </button>
          </div>
        )}
        {activeTfx5DescriptionTab === 'additional' && (
          <div className="product-specifications-panel space-y-6">
            <section>
              <h3 className="mb-3 text-sm font-bold uppercase tracking-wide text-slate-900 sm:text-base">Product specifications</h3>
              <div className="overflow-hidden rounded-xl border border-slate-200">
            {existingProductInformationSpecEntries.filter(([key]) => !WARRANTY_SPEC_LABELS.has(key)).map(([key, value], index) => (
                  <div key={key} className={`grid grid-cols-[0.38fr_0.62fr] gap-3 px-3 py-3 text-xs sm:px-4 sm:text-sm ${index % 2 ? 'bg-slate-50' : 'bg-white'}`}>
                    <span className="font-medium text-slate-500">{formatSpecLabel(key)}</span>
                    <span className="leading-5 text-slate-800">{String(value ?? '')}</span>
                  </div>
                ))}
              </div>
            </section>
            <section>
              <h3 className="mb-3 text-sm font-bold uppercase tracking-wide text-slate-900 sm:text-base">Connected app features</h3>
              <div className="grid gap-3 sm:grid-cols-2">
                {featureList.slice(0, 6).map((feature) => (
                  <article key={feature} className="rounded-xl border border-slate-200 bg-[#fbfaf7] p-4">
                    <p className="text-sm font-bold text-slate-900">{cleanFeatureText(feature)}</p>
                  </article>
                ))}
              </div>
            </section>
            <p className="rounded-lg bg-slate-50 px-4 py-3 text-xs leading-6 text-slate-600">
              Calorie and nutrition values are estimates. App information depends on synced data, settings, feature availability, and usage conditions.
            </p>
          </div>
        )}
        {activeTfx5DescriptionTab === 'warranty' && (
          <div className="divide-y divide-slate-100">
            {warrantySpecEntries.length > 0 ? warrantySpecEntries.map(([key, value]) => (
              <div key={key} className="py-3 first:pt-0 last:pb-0 sm:py-4">
                <h3 className="text-sm font-bold text-slate-900 sm:text-base">{formatSpecLabel(key)}</h3>
                <p className="mt-1.5 whitespace-pre-line text-xs leading-6 text-slate-600 sm:text-sm sm:leading-7">{String(value ?? '')}</p>
              </div>
            )) : <p className="text-sm leading-6 text-slate-600">Please refer to the warranty information supplied with your order or contact TheFutureX support for assistance.</p>}
          </div>
        )}
      </div>
    </div>
  );
  const generalArrangedDescription = (
    <div className="product-information-card overflow-hidden rounded-[1.5rem] border border-slate-200 bg-white shadow-sm">
      <div role="tablist" aria-label={`${product.name} product information`} className="product-information-tabs grid grid-cols-3 border-b border-slate-200 bg-[#fbf7f7]">
        {([
          ['description', 'Description'],
          ['additional', 'Additional Detail'],
          ['warranty', 'Warranty Terms'],
        ] as const).map(([key, label]) => (
          <button
            key={key}
            id={`product-description-tab-${key}`}
            type="button"
            role="tab"
            aria-selected={activeTfx5DescriptionTab === key}
            onClick={() => setActiveTfx5DescriptionTab(key)}
            className={`min-h-14 border-b-[3px] px-2 py-3 text-[10px] font-bold tracking-wide transition sm:min-h-16 sm:px-4 sm:text-sm ${activeTfx5DescriptionTab === key ? 'border-[#8f2428] text-[#8f2428]' : 'border-transparent text-slate-700 hover:text-[#8f2428]'}`}
          >
            {label}
          </button>
        ))}
      </div>
      <div role="tabpanel" aria-labelledby={`product-description-tab-${activeTfx5DescriptionTab}`} className={`p-4 sm:p-6 ${activeTfx5DescriptionTab === 'description' ? 'description-panel-dark' : activeTfx5DescriptionTab === 'warranty' ? 'warranty-panel-dark' : ''}`}>
        {activeTfx5DescriptionTab === 'description' && (
          <div>
            {productDescriptionHtml ? (
              <div
                className={`product-rich-description description-panel-white text-sm leading-6 text-white sm:text-base sm:leading-8 ${isTfx5DescriptionExpanded ? '' : 'line-clamp-3'}`}
                dangerouslySetInnerHTML={{ __html: productDescriptionHtml }}
              />
            ) : (
              <p className={`text-sm leading-6 text-white sm:text-base sm:leading-8 ${isTfx5DescriptionExpanded ? '' : 'line-clamp-3'}`}>
                {overviewSections[0]?.copy || whyBuyCopy}
              </p>
            )}
            {(suppliedDescriptionHtml || (shortDescription || overviewSections[0]?.copy || whyBuyCopy).length > 240) && (
              <button type="button" onClick={() => setIsTfx5DescriptionExpanded((expanded) => !expanded)} className="mt-3 text-sm font-bold text-white">
                {isTfx5DescriptionExpanded ? 'Read Less' : 'Read More'}
              </button>
            )}
          </div>
        )}
        {activeTfx5DescriptionTab === 'additional' && (
          <div className="product-specifications-panel space-y-5">
            {existingProductInformationSpecEntries.filter(([key]) => !WARRANTY_SPEC_LABELS.has(key)).length > 0 && (
              <section>
                <h3 className="mb-3 text-sm font-bold uppercase tracking-wide text-slate-900 sm:text-base">Product specifications</h3>
                <div className="overflow-hidden rounded-xl border border-slate-200">
                  {existingProductInformationSpecEntries.filter(([key]) => !WARRANTY_SPEC_LABELS.has(key)).map(([key, value], index) => (
                    <React.Fragment key={key}>
                      <div className={`grid grid-cols-[0.38fr_0.62fr] gap-3 px-3 py-3 text-xs sm:px-4 sm:text-sm ${index % 2 ? 'bg-slate-50' : 'bg-white'}`}>
                        <span className="font-medium text-slate-500">{formatSpecLabel(key)}</span>
                        <span className="leading-5 text-slate-800">{String(value ?? '')}</span>
                      </div>
                      {isRingProduct && /available.*sizes/i.test(key) && (
                        <div className="product-ring-sizing-guide col-span-2 border-t border-slate-200 bg-[#35414b] px-3 py-4 text-white sm:px-4">
                          <div
                            className="product-rich-description text-sm leading-6 text-slate-700 sm:text-base sm:leading-7"
                            dangerouslySetInnerHTML={{ __html: safeRingMeasuringGuideHtml }}
                          />
                        </div>
                      )}
                    </React.Fragment>
                  ))}
                </div>
              </section>
            )}
            {featureList.length > 0 && (
              <section>
                <h3 className="mb-3 text-sm font-bold uppercase tracking-wide text-slate-900 sm:text-base">Features</h3>
                {detailedProductContent ? (
                  <ul className="list-disc space-y-3 pl-5 text-sm leading-7 text-slate-700 sm:text-base">
                    {featureList.map((feature) => {
                      const text = cleanFeatureText(feature);
                      const separator = text.indexOf(':');
                      return (
                        <li key={feature} className="pl-1">
                          {separator >= 0 ? <><strong className="product-feature-heading">{text.slice(0, separator)}:</strong> {text.slice(separator + 1).trim()}</> : text}
                        </li>
                      );
                    })}
                  </ul>
                ) : <div className="grid gap-2 sm:grid-cols-2">
                  {featureList.map((feature) => <p key={feature} className="rounded-lg bg-[#fbfaf7] px-3 py-2 text-xs leading-5 text-slate-700 sm:text-sm">{cleanFeatureText(feature)}</p>)}
                </div>}
              </section>
            )}
          </div>
        )}
        {activeTfx5DescriptionTab === 'warranty' && (
          <div className="divide-y divide-slate-100">
            {warrantySpecEntries.length > 0 ? warrantySpecEntries.map(([key, value]) => (
              <div key={key} className="py-3 first:pt-0 last:pb-0 sm:py-4">
                <h3 className="text-sm font-bold text-slate-900 sm:text-base">{formatSpecLabel(key)}</h3>
                <p className="mt-1.5 whitespace-pre-line text-xs leading-6 text-slate-600 sm:text-sm sm:leading-7">{String(value ?? '')}</p>
              </div>
            )) : <p className="text-sm leading-6 text-slate-600">{getWarrantyDisplayText(productFamily)}. Contact TheFutureX support for warranty assistance.</p>}
          </div>
        )}
      </div>
    </div>
  );
  const arrangedProductInformation = isTfxV5Band ? tfx5ArrangedDescription : generalArrangedDescription;
  const useFeatureGrid = ['fan', 'band', 'ring'].includes(productFamily);
  const featureContent = detailedProductContent ?? (useFeatureGrid && product.slug !== productSlug
    ? getProductDetailContent({ ...product, slug: productSlug })
    : null);
  const featureCards = !useFeatureGrid ? [] :
    isTp09ProListing ? TP09_PRO_CARDS :
    isStandardBand ? SMART_BAND_2208A_FEATURES :
    isTfxV5Band || productSlug === 'tfx5-ai-smart-band' ? TFX5_BAND_CARDS :
    productFamily === 'fan' ? getFanShowcaseCards(
      featureContent?.features ?? featureList,
      { ...fanProfile?.specs, ...featureContent?.specs, ...product.specs, ...suppliedSpecs },
      `${product.slug || ''} ${product.name || ''}`,
    ) : getFeatureCards(
      featureContent?.features ?? featureList,
      { ...fanProfile?.specs, ...featureContent?.specs, ...product.specs, ...suppliedSpecs },
      false
    );
  const detailedProductFeatureHighlights = featureCards.length ? (
    <ProductFeatureGrid
      key={productSlug}
      features={featureCards}
      fanImage={isTp09ProListing ? tp09Cutout : undefined}
      images={displayedImages}
      family={productFamily}
    />
  ) : detailedProductContent ? (
    <ProductFeatureList features={detailedProductContent.highlights} />
  ) : null;

  return (
    <div className={`product-detail-page min-h-screen bg-white text-slate-950 ${isQ8ProProduct ? 'q8-pro-product' : ''} ${isRingOverview ? 'product-ring-overview' : ''}`}>
      <style>{`
        @keyframes productPanelIn {
          from { opacity: 0; transform: translateY(14px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes productShimmer {
          from { transform: translateX(-120%) skewX(-12deg); }
          to { transform: translateX(220%) skewX(-12deg); }
        }
        @keyframes productBadgePulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.05); }
        }
        .product-panel-in {
          animation: productPanelIn 0.6s cubic-bezier(0.22, 1, 0.36, 1) both;
        }
        .product-reveal {
          opacity: 0;
          transform: translateY(32px);
          transition: opacity 0.75s cubic-bezier(0.22, 1, 0.36, 1), transform 0.75s cubic-bezier(0.22, 1, 0.36, 1);
          will-change: opacity, transform;
        }
        .product-reveal-visible {
          opacity: 1;
          transform: translateY(0);
        }
        .product-cta-shine {
          position: relative;
          overflow: hidden;
        }
        .product-cta-shine::after {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          width: 40%;
          height: 100%;
          background: linear-gradient(115deg, transparent, rgba(255,255,255,0.35), transparent);
          transform: translateX(-120%) skewX(-12deg);
          pointer-events: none;
        }
        .product-cta-shine:hover::after {
          animation: productShimmer 1.1s ease;
        }
        .product-offer-badge {
          animation: productBadgePulse 2.6s ease-in-out infinite;
        }
        .product-offer-badge--mega {
          animation: productMegaPriceDropPulse 1.6s ease-in-out infinite;
          color: #fff;
        }
        @keyframes productMegaPriceDropPulse {
          0%, 100% { box-shadow: 0 4px 14px rgba(20,83,45,0.2), 0 0 0 0 rgba(20,83,45,0.18); }
          50% { box-shadow: 0 6px 22px rgba(20,83,45,0.34), 0 0 0 5px rgba(20,83,45,0.08); }
        }
        .product-banner-media {
          transition: transform 0.9s cubic-bezier(0.22, 1, 0.36, 1);
        }
        .product-banner-group:hover .product-banner-media {
          transform: scale(1.045);
        }
        .product-scroll-section {
          opacity: 0;
          transform: translate3d(0, 42px, 0) scale(0.99);
          transition: opacity 750ms cubic-bezier(0.22, 1, 0.36, 1), transform 900ms cubic-bezier(0.22, 1, 0.36, 1);
          will-change: opacity, transform;
        }
        .product-scroll-section-visible {
          opacity: 1;
          transform: translate3d(0, 0, 0) scale(1);
        }
        .product-scroll-section .product-banner-media {
          transform: scale(1.035);
          transition: transform 1100ms cubic-bezier(0.22, 1, 0.36, 1);
        }
        .product-scroll-section-visible .product-banner-media {
          transform: scale(1);
        }
        @media (max-width: 639px) {
          .product-mobile-banners {
            width: 100%;
            min-width: 0;
            padding-inline: 8px;
            box-sizing: border-box;
          }
          .product-mobile-banners .product-banner-group {
            width: 100%;
            min-width: 0;
            max-width: 100%;
          }
          .product-mobile-banners img.product-banner-media {
            display: block;
            width: 100%;
            max-width: 100%;
            height: auto;
            object-fit: contain;
          }
          .product-mobile-banners .product-banner-media {
            transform: none !important;
            transition: none;
          }
          .product-mobile-banners--display > div {
            display: flex;
            flex-direction: column;
            gap: 16px;
          }
          .product-mobile-banners--display > div > * {
            margin-top: 0;
          }
          .product-mobile-banners--display .product-banner-group {
            border-radius: 12px;
            box-shadow: none;
            opacity: 1;
            transform: none;
            transition: none;
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .product-panel-in,
          .product-reveal,
          .product-scroll-section,
          .product-scroll-section .product-banner-media,
          .product-cta-shine::after,
          .product-offer-badge,
          .product-banner-media {
            animation: none !important;
            transition: none !important;
            transform: none !important;
          }
          .product-reveal { opacity: 1; }
          .product-scroll-section { opacity: 1; }
        }
      `}</style>
      {showEmiModal && (
        <RazorpayEmiModal
          price={displayedPrice || salePrice}
          firstName={emiFirstName}
          lastName={emiLastName}
          phone={emiPhone}
          onFirstNameChange={setEmiFirstName}
          onLastNameChange={setEmiLastName}
          onPhoneChange={setEmiPhone}
          onClose={() => setShowEmiModal(false)}
          onContinue={() => {
            setShowEmiModal(false);
            handleBuyNowClick({ preferredPayment: 'emi' });
          }}
        />
      )}
      {showVideoOfferCard && (
        createPortal(<div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-slate-950/70 px-3 py-3 backdrop-blur-sm sm:p-4" role="dialog" aria-modal="true" aria-labelledby="video-offer-title">
          <div className="my-auto max-h-[calc(100dvh-1.5rem)] w-full max-w-md overflow-x-hidden overflow-y-auto rounded-2xl bg-white shadow-2xl sm:max-h-[calc(100dvh-2rem)]">
            <div className="video-offer-card__header relative bg-gradient-to-r from-[#17213b] to-[#071326] px-6 py-5 !text-white">
              <p className="text-[10px] font-black uppercase tracking-[0.2em] !text-[#f2d29a]">Special offer</p>
              <h2 id="video-offer-title" className="mt-1 text-2xl font-black !text-white">Your exclusive savings</h2>
              <button type="button" onClick={() => setShowVideoOfferCard(false)} aria-label="Close offer" className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full border border-white/30 text-lg font-bold !text-white transition hover:bg-white/15">
                ×
              </button>
            </div>
            <div className="video-offer-body relative p-4 min-[380px]:p-6">
              <div className="video-offer-savings-copy relative z-[1]">
                <p className="text-xs font-bold text-slate-600">{displayProductName}</p>
                <p className="text-3xl font-black text-slate-950">
                  {videoOfferSavings > 0 ? `Save ${formatInrAmount(videoOfferSavings)}` : 'Special price today'}
                </p>
                {videoOfferSavings > 0 && !hidePercentageOffer && <p className="mt-1 text-sm font-bold text-emerald-700">{videoOfferPercent}% off the regular price</p>}
                <p className="mt-2 text-sm font-semibold text-slate-700">
                  Now {formatInrAmount(displayedPrice)}{videoOfferMrp > displayedPrice && <> · <span className="text-slate-500">MRP </span><span className="text-slate-500 line-through">{formatInrAmount(videoOfferMrp)}</span></>}
                </p>
              </div>
              <div className="mt-5 rounded-xl bg-[#f5f8ff] p-4">
                <p className="text-sm font-black text-slate-950">Easy EMI available</p>
                <p className="mt-1 text-xs leading-5 text-slate-600">Choose EMI at checkout to spread your payment into monthly instalments.</p>
              </div>
              <div className="mt-5 grid grid-cols-2 gap-3">
                <button type="button" onClick={() => setShowVideoOfferCard(false)} className="rounded-lg border border-slate-300 bg-white px-4 py-3 text-xs font-black uppercase tracking-[0.08em] !text-slate-800 transition hover:border-slate-950 hover:bg-slate-50">
                  Continue
                </button>
                <button type="button" onClick={() => { setShowVideoOfferCard(false); setShowEmiModal(true); }} className="rounded-lg bg-slate-950 px-4 py-3 text-xs font-black uppercase tracking-[0.08em] !text-white transition hover:bg-slate-800">
                  View EMI
                </button>
              </div>
            </div>
          </div>
        </div>, document.body)
      )}
      {useMarketplaceArrangement && (
        <>
          <div className="border-b border-slate-200 bg-white">
            <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 text-xs font-bold text-slate-600 sm:px-6 lg:px-8">
              <div className="flex flex-wrap items-center gap-3">
                <span>Ship to India</span>
                <span className="hidden h-4 w-px bg-slate-200 sm:block" />
                <span>Buyer protection</span>
                <span>30-day support</span>
              </div>
              <div className="flex items-center gap-3">
                <Link to="/track-order" className="hover:text-slate-950">Track order</Link>
                <Link to="/cart" className="hover:text-slate-950">Cart</Link>
              </div>
            </div>
          </div>
        </>
      )}
      <section className="border-b border-[#e9e5dd] bg-[#faf9f6]">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
          <nav className="flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-500 sm:text-sm">
            <Link to="/" className="hover:text-slate-950">Home</Link>
            <span>/</span>
            <Link to={'/shop/' + product.category?.toLowerCase()} className="capitalize hover:text-slate-950">{product.category}</Link>
            <span>/</span>
            <span className="max-w-[260px] truncate text-slate-900">{displayProductName}</span>
          </nav>
        </div>
      </section>

      <section data-product-hero className="product-scroll-section overflow-hidden bg-[#faf9f6] px-3 py-6 sm:px-6 lg:overflow-visible lg:px-8 lg:py-12">
        <div
          className={`mx-auto grid w-full max-w-[calc(100vw-1.5rem)] min-w-0 ${isTfxV5Band ? 'gap-4' : 'gap-7'} sm:max-w-2xl lg:max-w-7xl lg:items-start ${
            useMarketplaceArrangement
              ? 'lg:grid-cols-[minmax(0,1.08fr)_minmax(420px,0.92fr)] lg:gap-x-16 lg:gap-y-6'
              : 'lg:grid-cols-[minmax(0,1.14fr)_minmax(0,0.86fr)] lg:gap-14'
          }`}
        >
          <div ref={productGalleryRef} className="product-festive-gallery order-1 min-w-0 max-w-full scroll-mt-28 space-y-4 overflow-hidden sm:space-y-6 lg:sticky lg:top-24 lg:order-none lg:row-span-2 lg:overflow-visible">
            <ProductImageCarousel
              key={product.id}
              productId={product.id}
              images={displayedImages}
              fallbackImage={getProductFallbackImage(product)}
              videoUrl={galleryVideoUrl}
              popupVideoUrl={popupVideoUrl}
              onVideoPreviewClose={() => setShowVideoOfferCard(true)}
              alt={product.name}
              selectedIndex={selectedImageIndex}
              onSelectIndex={setSelectedImageIndex}
              bannerMode
              videoFit={productGalleryVideoFit}
            />
            {displayedMediaCount > 1 && (
              <div className="mx-auto flex w-full max-w-full items-center gap-2 rounded-2xl border border-[#e8e4dc] bg-white/80 px-3 py-2.5 shadow-[0_8px_24px_rgba(28,32,38,0.04)] backdrop-blur">
                <div ref={productThumbnailStripRef} className="flex min-w-0 flex-1 snap-x justify-start gap-2 overflow-x-auto [-ms-overflow-style:none] [scrollbar-width:none] sm:justify-center sm:gap-3 [&::-webkit-scrollbar]:hidden">
                  {displayedImages.map((imgUrl, imgIdx) => (
                  <button
                    key={imgUrl + imgIdx}
                    type="button"
                    onClick={() => setSelectedImageIndex(imgIdx)}
                    className={`h-14 w-14 shrink-0 snap-start overflow-hidden rounded-xl border bg-white p-1.5 transition duration-200 min-[360px]:h-16 min-[360px]:w-16 sm:h-20 sm:w-20 ${
                      selectedImageIndex === imgIdx ? 'border-[#b89452] opacity-100 ring-2 ring-[#b89452]/35' : 'border-slate-200 opacity-65 hover:border-slate-400 hover:opacity-100'
                    }`}
                  >
                    <img src={imgUrl} alt={`${product.name} ${imgIdx + 1}`} className="h-full w-full object-contain object-center transition duration-200 hover:scale-105" loading="lazy" decoding="async" onError={(event) => {
                      const image = event.currentTarget;
                      if (image.dataset.fallbackApplied) return;
                      image.dataset.fallbackApplied = 'true';
                      image.src = getProductFallbackImage(product);
                    }} />
                  </button>
                ))}
                  {galleryVideoUrl && (
                  <button
                    type="button"
                    onClick={() => setSelectedImageIndex(productVideoIndex)}
                    className={`relative h-14 w-14 shrink-0 snap-start overflow-hidden rounded-xl border border-slate-200 bg-white p-0 transition duration-200 min-[360px]:h-16 min-[360px]:w-16 sm:h-20 sm:w-20 ${
                      selectedImageIndex === productVideoIndex ? 'border-[#b89452] opacity-100 ring-2 ring-[#b89452]/35' : 'opacity-75 hover:opacity-100'
                    }`}
                    aria-label={`Play ${product.name} video`}
                  >
                    <img src={activeImages[0] || product.images[0]} alt="" className="h-full w-full object-cover" loading="lazy" />
                    <span className="absolute inset-0 grid place-items-center bg-black/20">
                          <span className="grid h-6 w-6 place-items-center rounded-full bg-white/90 text-slate-950 shadow-lg min-[360px]:h-7 min-[360px]:w-7 sm:h-8 sm:w-8">
                        <svg className="ml-0.5 h-3.5 w-3.5 sm:h-4 sm:w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                          <path d="M8 5v14l11-7z" />
                        </svg>
                      </span>
                    </span>
                  </button>
                  )}
                </div>
                <button
                  type="button"
                  aria-label="Show more product thumbnails"
                  onClick={() => productThumbnailStripRef.current?.scrollBy({ left: 360, behavior: 'smooth' })}
                  className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-sm transition hover:border-slate-950 hover:text-slate-950 focus:outline-none focus:ring-2 focus:ring-slate-950/20 lg:flex"
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="m9 18 6-6-6-6" strokeLinecap="round" strokeLinejoin="round" /></svg>
                </button>
              </div>
            )}
          </div>

          <div className={`product-panel-in order-2 min-w-0 rounded-[1.5rem] border border-[#ebe7df] bg-white text-center shadow-[0_16px_44px_rgba(28,32,38,0.055)] sm:p-7 lg:order-none lg:p-8 lg:text-left ${isTfxV5Band ? 'p-4' : 'p-5'}`}>
            <div className="hidden">
              {product.colors && product.colors.length > 0 && (
                <div className="rounded-xl bg-[#f5fbfb] p-3 text-left sm:p-4">
                  <p className="mb-3 text-xs font-black text-slate-950 sm:text-sm">Select Color{selectedColor?.name ? ` - ${selectedColor.name}` : ''}</p>
                  <div className="-mx-1 flex snap-x gap-2 overflow-x-auto px-1 pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                    {product.colors.map((color) => {
                      const isSelected = normalizeOptionKey(selectedColor?.name) === normalizeOptionKey(color.name);
                      const colorStock = getColorAvailableStock(color);
                      return (
                        <button
                          key={color.name}
                          type="button"
                          onClick={() => handleSelectColor(color)}
                          disabled={colorStock <= 0}
                          className={`min-w-[112px] shrink-0 snap-start rounded-lg px-2.5 py-2 text-left transition sm:min-w-[132px] sm:px-3 ${
                            isSelected ? 'bg-slate-50 shadow-[0_4px_14px_rgba(15,23,42,0.08)] ring-2 ring-slate-950/25' : 'bg-white ring-1 ring-slate-100 hover:bg-slate-50 hover:ring-slate-300'
                          } ${colorStock <= 0 ? 'cursor-not-allowed opacity-40' : ''}`}
                        >
                          <span className="flex min-w-0 items-center gap-2">
                            <span className="h-3.5 w-3.5 shrink-0 rounded-full ring-1 ring-slate-300" style={{ backgroundColor: color.hex }} />
                            <span className="min-w-0 truncate text-[11px] font-bold text-slate-950 sm:text-sm">{color.name}</span>
                          </span>
                          {colorStock <= 0 && <span className="mt-1 block text-[10px] text-red-600 sm:text-xs">Out of stock</span>}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {requiresRingSize && (
                <div data-product-size-selector className="rounded-xl bg-[#f5fbfb] p-3 text-left sm:p-4">
                  <p className="mb-3 text-xs font-black text-slate-950 sm:text-sm">Select {isRingProduct ? 'Ring Size' : 'Size'}{selectedSize ? ` - ${isRingProduct ? formatRingSizeLabel(selectedSize) : selectedSize}` : ' *'}{isRingProduct && <span className="ml-1 text-[10px] font-medium text-slate-500">(US size · inner diameter)</span>}</p>
                  <div className="grid grid-cols-3 gap-2">
                    {availableSizes.map((sizeRow) => {
                      const sizeLabel = String(sizeRow.size).trim();
                      const outOfStock = sizeRow.stock <= 0;
                      return (
                        <button
                          key={sizeLabel}
                          type="button"
                          onClick={() => {
                            if (outOfStock) return;
                            handleSelectSize(sizeLabel);
                          }}
                          disabled={outOfStock}
                          className={`min-w-0 rounded-lg px-2 py-2 text-center text-[10px] font-black transition sm:px-3 sm:text-sm ${
                            selectedSize === sizeLabel ? 'bg-slate-950 text-white ring-0' : 'bg-white text-slate-800 ring-1 ring-slate-200 hover:ring-slate-400'
                          } ${outOfStock ? 'cursor-not-allowed opacity-40' : ''}`}
                        >
                          <span className="block">{sizeLabel}</span>
                          {isRingProduct && getRingInnerDiameterMm(sizeLabel) && <span className="mt-0.5 block text-[10px] font-medium opacity-75">{getRingInnerDiameterMm(sizeLabel)} mm</span>}
                          {outOfStock && <span className="mt-0.5 block text-[10px] font-bold normal-case text-red-600">Out of stock</span>}
                        </button>
                      );
                    })}
                  </div>
                  {sizeError && <p role="alert" className="mt-2 text-xs font-semibold text-red-600">{sizeError}</p>}
                </div>
              )}
            </div>
            {(isFeaturedBandProduct || isMegaPriceDropBand) && (
              <div className={`product-offer-badge ${isMegaPriceDropBand ? 'product-offer-badge--mega border-[#14532d] bg-[#14532d] !text-white shadow-[0_8px_18px_rgba(20,83,45,0.22)]' : 'border-[#a9812f]/30 bg-[#fbf6ea] text-[#8a6a20] shadow-[0_1px_6px_rgba(169,129,47,0.18)]'} ${isTfxV5Band ? 'mt-2 px-3 py-1 text-[9px] tracking-[0.16em]' : 'mt-4 px-3.5 py-1.5 text-[10px] tracking-[0.2em]'} inline-flex w-fit items-center gap-1.5 rounded-full border font-extrabold uppercase sm:px-4 sm:py-2 sm:text-xs`}>
                {isMegaPriceDropBand ? <span aria-hidden="true">⚡</span> : <span className="h-1 w-1 rounded-full bg-[#a9812f]" />}
                {isMegaPriceDropBand ? 'Mega Price Drop' : 'Limited Time Offer'}
              </div>
            )}
            <h1 className={`${isFeaturedBandProduct || isMegaPriceDropBand ? (isTfxV5Band ? 'mt-2' : 'mt-3') : 'mt-4'} product-detail-title max-w-[560px] break-words text-left ${isTfxV5Band ? 'text-[1.12rem] leading-[1.16]' : 'text-[1.3rem] leading-[1.22]'} font-semibold tracking-[-0.01em] text-slate-950 sm:text-[1.5rem] md:text-[1.65rem] lg:text-[1.78rem] xl:text-[1.9rem] 2xl:text-[2.05rem]`}>
              {getProductHeading(product)}
            </h1>
            <span className={`${isTfxV5Band ? 'mt-2' : 'mt-3'} inline-flex w-fit items-center rounded-full border border-[#b89452]/25 bg-[#fbf8f0] px-3 py-1 text-[10px] font-black uppercase tracking-[0.2em] text-[#8a6a20]`}>
              Overview
            </span>
            {productOverview ? (
              <div className="mt-1.5 max-w-[680px]">
                <div
                  className={`product-overview-summary text-left text-sm leading-6 text-slate-700 sm:text-base sm:leading-7 ${!isHeroDescriptionExpanded ? 'line-clamp-4' : ''}`}
                  dangerouslySetInnerHTML={productOverview.html ? { __html: productOverview.html } : undefined}
                >
                  {productOverview.html ? undefined : productOverview.description}
                </div>
                {String(productOverview.description || '').length > 220 && (
                  <button
                    type="button"
                    onClick={() => setIsHeroDescriptionExpanded((previous) => !previous)}
                    aria-expanded={isHeroDescriptionExpanded}
                    className="mt-1.5 inline-flex min-h-8 items-center gap-1 text-xs font-bold text-[#8a6a20] transition hover:text-slate-950 sm:text-sm"
                  >
                    {isHeroDescriptionExpanded ? 'Read less −' : 'Read more +'}
                    <span aria-hidden="true">{isHeroDescriptionExpanded ? '↑' : '↓'}</span>
                  </button>
                )}
              </div>
            ) : (
              <>
                <div className={`relative max-w-none ${isTfxV5Band ? 'mt-1' : 'mt-1.5'}`}>
                  <p className={`text-left text-xs font-medium leading-5 text-slate-700 sm:text-sm sm:leading-6 ${!isHeroDescriptionExpanded ? (isTfxV5Band ? 'line-clamp-2' : 'line-clamp-3') : ''}`}>
                    {productSubtitle || shortDescription || (isFanMarketplacePage ? fanMarketplaceDescription : overviewSections[0]?.copy || whyBuyCopy)}
                  </p>
                  {!isHeroDescriptionExpanded && (
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 h-4 bg-gradient-to-t from-white to-transparent sm:h-5" />
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setIsHeroDescriptionExpanded((prev) => !prev)}
                  className={`${isTfxV5Band ? 'mt-1' : 'mt-1.5'} w-fit text-xs font-bold text-[#8a6a20] transition hover:text-slate-950 sm:text-sm`}
                >
                  {isHeroDescriptionExpanded ? 'Read Less −' : 'Read More +'}
                </button>
              </>
            )}
            <div className={`${isTfxV5Band ? 'mt-2 gap-2' : 'mt-4 gap-3'} flex flex-wrap items-center justify-start`}>
              <div className={`flex items-center gap-2 rounded-full border border-slate-200 bg-white ${isTfxV5Band ? 'px-2.5 py-1 text-xs' : 'px-3 py-1.5 text-sm'} font-semibold text-slate-800 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_6px_16px_rgba(15,23,42,0.1)]`}>
                <span className="tracking-tight text-[#a9812f]">
                  {Array.from({ length: 5 }).map((_, index) => (
                    <span key={index}>{index < Math.round(Number(product.rating || 0)) ? '\u2605' : '\u2606'}</span>
                  ))}
                </span>
                <span>{Number(product.rating || 0).toFixed(1)}</span>
                <span className="text-xs font-medium text-slate-400">({product.reviewCount || product.reviews?.length || 0} reviews)</span>
              </div>
              <a
                href="#reviews"
                onClick={(event) => {
                  event.preventDefault();
                  scrollToDetailSection('reviews');
                }}
                className={`product-detail-review-link inline-flex ${isTfxV5Band ? 'h-8 px-3 text-[10px]' : 'h-9 px-4 text-xs'} items-center justify-center rounded-full border border-slate-950 bg-slate-950 font-semibold uppercase tracking-[0.06em] text-white transition duration-300 hover:-translate-y-0.5 hover:border-teal-700 hover:bg-teal-700 hover:text-white hover:shadow-[0_6px_16px_rgba(15,23,42,0.1)]`}
              >
                Write Review
              </a>
            </div>

          </div>

          {useMarketplaceArrangement && (
            <aside className="product-purchase-panel product-panel-in order-3 w-full min-w-0 max-w-full overflow-hidden bg-white text-left lg:col-start-2 lg:row-start-2 lg:order-none">
              <div className="product-pricing-card rounded-2xl border border-slate-100 bg-gradient-to-br from-[#f8fbfb] to-white p-4 shadow-[0_2px_14px_rgba(15,23,42,0.05)] transition-shadow duration-300 hover:shadow-[0_6px_22px_rgba(15,23,42,0.08)] sm:p-5">
                <div className="product-price-summary flex flex-col items-start gap-2">
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                    {mrp > displayedPrice && (
                    <span className="text-sm font-medium text-slate-400">
                      <span className="mr-1 text-xs text-slate-500">MRP</span>
                      <span className="line-through">{formatInrAmount(mrp)}</span>
                    </span>
                    )}
                  </div>
                  {displayedSavings > 0 && (
                    <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700">
                      Save {formatInrAmount(displayedSavings)}{showPercentageOffer ? ` (${displayedPercent}% off)` : ''}
                    </span>
                  )}
                  <span className={`product-current-price font-display text-2xl font-semibold tracking-tight sm:text-3xl ${couponRate > 0 ? 'text-emerald-700' : 'text-slate-950'}`}>{formatInrAmount(displayedPrice)}</span>
                </div>

                {offerLine}
                {paymentOfferBlock}

              </div>

              {product.colors && product.colors.length > 0 && (
                <div className="mt-5 min-w-0 max-w-full">
                  <p className="text-sm font-medium text-slate-500">
                    Color <span className="mx-1 text-slate-300">-</span>
                    <span className="font-semibold text-slate-950">{selectedColor?.name || product.colors[0]?.name}</span>
                  </p>
                  <div className="mt-3 flex max-w-full snap-x gap-3 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                    {product.colors.map((color) => {
                      const isSelected = normalizeOptionKey(selectedColor?.name) === normalizeOptionKey(color.name);
                      const colorStock = getColorAvailableStock(color);
                      const matchingVariantImage = product.variants?.find(
                        (variant) => normalizeOptionKey(variant.colorName || variant.color) === normalizeOptionKey(color.name)
                      )?.images?.[0];
                      const colorImage = color.images?.[0] || matchingVariantImage || displayedImages[0] || '';
                      return (
                        <button
                          key={color.name}
                          type="button"
                          onClick={() => handleSelectColor(color)}
                          disabled={colorStock <= 0}
                          className={`group relative flex h-[6.25rem] w-[5.5rem] shrink-0 snap-start flex-col items-center gap-1 overflow-hidden rounded-2xl border-2 bg-gradient-to-b from-white to-slate-50 p-1.5 transition-all duration-300 ease-out ${
                            isSelected
                              ? 'scale-[1.04] border-[#a9812f] shadow-[0_8px_20px_rgba(169,129,47,0.28)] ring-4 ring-[#a9812f]/15'
                              : 'border-slate-200 hover:-translate-y-1 hover:border-slate-400 hover:shadow-[0_6px_16px_rgba(15,23,42,0.1)]'
                          } ${colorStock <= 0 ? 'cursor-not-allowed opacity-40' : ''}`}
                          aria-label={`Select ${color.name}`}
                        >
                          {colorImage ? (
                            <img
                              src={colorImage}
                              alt={color.name}
                              className="h-[4rem] w-full object-contain object-center transition-transform duration-300 ease-out group-hover:scale-110"
                              loading="lazy"
                              decoding="async"
                            />
                          ) : (
                            <span className="grid h-[4rem] w-full place-items-center">
                              <span className="h-8 w-8 rounded-full ring-1 ring-slate-300" style={{ backgroundColor: color.hex }} />
                            </span>
                          )}
                          <span className="max-w-full truncate text-[9px] font-bold leading-none text-slate-700">{color.name}</span>
                          {isSelected && (
                            <span className="product-detail-color-selected-check absolute -right-1.5 -top-1.5 flex h-6 w-6 items-center justify-center rounded-full border-2 border-white bg-[#a9812f] text-white shadow-[0_2px_6px_rgba(169,129,47,0.5)]">
                              <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="3.5">
                                <path strokeLinecap="round" strokeLinejoin="round" d="m5 13 4 4L19 7" />
                              </svg>
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {requiresRingSize && (
                <div data-product-size-selector className="mt-5 min-w-0 max-w-full rounded-xl border border-slate-200 bg-white p-3">
                  <p className="text-sm font-medium text-slate-500">
                    {isRingProduct ? 'Ring Size' : 'Size'}
                    <span className="mx-1 text-slate-300">-</span>
                    <span className="font-semibold text-slate-950">
                      {selectedSize ? (isRingProduct ? formatRingSizeLabel(selectedSize) : selectedSize) : `Select for ${selectedColor?.name || product.colors?.[0]?.name || 'this color'}`}
                    </span>
                  </p>
                  <div className="mt-3 grid grid-cols-3 gap-2 min-[420px]:grid-cols-4 sm:grid-cols-7">
                    {availableSizes.map((sizeRow) => {
                      const sizeLabel = String(sizeRow.size).trim();
                      const isSelected = selectedSize === sizeLabel;
                      const outOfStock = sizeRow.stock <= 0;
                      return (
                        <button
                          key={sizeLabel}
                          type="button"
                          onClick={() => {
                            if (outOfStock) return;
                            handleSelectSize(sizeLabel);
                          }}
                          disabled={outOfStock}
                          aria-label={`Select ${isRingProduct ? `ring size ${formatRingSizeLabel(sizeLabel)}` : `size ${sizeLabel}`}`}
                          className={`flex min-h-12 min-w-0 flex-col items-center justify-center rounded-lg border px-2 py-2 text-center text-sm font-semibold leading-tight transition-all duration-300 ease-out ${isSelected ? 'product-detail-action-button' : ''} ${
                            isSelected
                              ? 'scale-[1.03] border-slate-950 bg-slate-950 text-white shadow-[0_4px_12px_rgba(15,23,42,0.18)]'
                              : 'border-slate-200 bg-white text-slate-900 hover:-translate-y-0.5 hover:border-slate-400 hover:bg-slate-50'
                          } ${outOfStock ? 'cursor-not-allowed opacity-40' : ''}`}
                        >
                          <span className="block">{sizeLabel}</span>
                          {isRingProduct && getRingInnerDiameterMm(sizeLabel) && <span className="mt-0.5 block text-[10px] font-medium opacity-75">{getRingInnerDiameterMm(sizeLabel)} mm</span>}
                          {outOfStock && <span className="mt-0.5 block text-[9px] font-semibold normal-case text-red-500 sm:text-[10px]">Out of stock</span>}
                        </button>
                      );
                    })}
                  </div>
                  {sizeError && <p role="alert" className="mt-2 text-xs font-semibold text-red-600">{sizeError}</p>}
                </div>
              )}

              <div ref={mobileCtaAnchorRef} className={`product-purchase-actions mt-5 grid min-w-0 gap-2.5 sm:grid-cols-2 ${canAdd ? 'product-purchase-actions--in-stock' : ''}`}>
                <button
                  type="button"
                  onClick={handleAddButtonClick}
                  className={`product-holiday-add-cart product-detail-action-button product-cta-shine flex min-h-[3.25rem] w-full min-w-0 items-center justify-center gap-2 rounded-xl px-4 py-3 text-center text-sm font-semibold uppercase tracking-[0.04em] shadow-[0_1px_0_rgba(255,255,255,0.12)_inset,0_10px_24px_rgba(15,23,42,0.22)] transition-all duration-300 ease-out hover:-translate-y-0.5 hover:shadow-[0_14px_30px_rgba(15,23,42,0.28)] active:translate-y-0 active:scale-[0.98] ${
                    addedToCart
                      ? 'bg-gradient-to-b from-emerald-600 to-emerald-700 text-white'
                      : 'bg-gradient-to-b from-slate-900 to-slate-950 text-white hover:from-slate-800 hover:to-slate-900'
                  }`}
                >
                  {addedToCart ? (
                    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="3">
                      <path strokeLinecap="round" strokeLinejoin="round" d="m5 13 4 4L19 7" />
                    </svg>
                  ) : canAdd ? (
                    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2">
                      <circle cx="9" cy="21" r="1" />
                      <circle cx="19" cy="21" r="1" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="M2.5 3h2l2.4 12.2a2 2 0 0 0 2 1.6h8.6a2 2 0 0 0 2-1.6L21 7H6" />
                    </svg>
                  ) : null}
                  {notifySubmitting ? 'Saving...' : addedToCart ? 'Added to Cart' : canAdd ? 'Add to cart' : 'Notify me'}
                </button>
                {canAdd && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsBuyNowPressed(true);
                      handleBuyNowClick();
                    }}
                    className={`product-holiday-buy-now product-buy-now flex min-h-[3.25rem] w-full min-w-0 items-center justify-center rounded-xl border-2 px-4 py-3 text-center text-sm font-semibold uppercase tracking-[0.04em] shadow-[0_1px_0_rgba(255,255,255,0.15)_inset] transition-all duration-300 ease-out active:translate-y-0 active:scale-[0.98] ${
                      isBuyNowPressed
                        ? 'product-detail-buy-now-active border-[#a9812f] bg-gradient-to-b from-[#c79a3d] to-[#a9812f] text-white shadow-[0_10px_24px_rgba(169,129,47,0.32)]'
                        : 'border-slate-950 bg-white text-slate-950 hover:border-[#a9812f] hover:text-[#8a6a20]'
                    }`}
                  >
                    Buy Now
                  </button>
                )}
              </div>

              <ProductCheckoutTrustBlock
                product={product}
                productFamily={productFamily}
                mobileDetails
                onNavigateToTrustSection={target => scrollToDetailSection(target)}
              />

              {canAdd && (
                <button
                  type="button"
                  onClick={() => navigate('/cart')}
                  style={{ backgroundColor: '#0f172a', borderColor: '#0f172a', color: '#ffffff' }}
                  className="product-view-cart mt-2.5 flex min-h-11 w-full items-center justify-center rounded-xl border !border-slate-900 !bg-slate-900 px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.08em] !text-white transition hover:!border-slate-800 hover:!bg-slate-800 hover:!text-white"
                >
                  View Cart
                </button>
              )}

              {visibleFlipkartListings.map((listing) => (
                <a
                  key={listing.url}
                  href={listing.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-[#2874f0]/25 bg-[#f3f8ff] p-3 transition hover:border-[#2874f0]"
                >
                  <span className="min-w-0">
                    <span className="block text-[10px] font-black uppercase tracking-[0.16em] text-yellow-500">Also on Flipkart</span>
                    <span className="mt-1 block whitespace-normal break-words text-sm font-bold text-slate-950">{listing.product}</span>
                  </span>
                  <span className="shrink-0 rounded-lg bg-[#ffe500] px-3 py-2 text-[11px] font-black text-slate-950">View</span>
                </a>
              ))}
            </aside>
          )}
        </div>
      </section>

      <div ref={detailTabsAnchorRef} />
      {detailTabsFixed && <div aria-hidden="true" style={{ height: detailTabsHeight }} />}
      <nav
        ref={detailTabsBarRef as React.RefObject<HTMLElement>}
        aria-label="Product information"
        className={`product-detail-sticky-tabs border-y border-slate-200 bg-[#faf8f4]/95 shadow-[0_4px_16px_rgba(15,23,42,0.05)] backdrop-blur ${
          detailTabsFixed ? 'fixed inset-x-0 z-[70]' : 'sticky z-[60]'
        }`}
      >
        <div className="mx-auto flex max-w-7xl snap-x items-center justify-start overflow-x-auto px-3 text-center [-ms-overflow-style:none] [scrollbar-width:none] sm:hidden [&::-webkit-scrollbar]:hidden">
          {mobileDetailTabs.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => {
                if (tab.key === 'comparison' || tab.key === 'reviews') {
                  scrollToDetailSection(tab.key);
                  return;
                }
                selectMobileDetailTab(tab.key);
              }}
              aria-pressed={activeMobileDetailTab === tab.key}
              className={`product-detail-sticky-tab shrink-0 snap-center whitespace-nowrap border-b-2 px-3 py-3 text-xs font-semibold tracking-wide transition sm:px-4 sm:text-sm ${
                activeMobileDetailTab === tab.key ? 'is-active border-[#a9812f]' : 'border-transparent'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <div className="mx-auto hidden max-w-7xl snap-x items-center justify-center overflow-x-auto px-3 text-center [-ms-overflow-style:none] [scrollbar-width:none] sm:flex sm:px-6 [&::-webkit-scrollbar]:hidden">
          {detailTabs.map((tab) => (
            <a
              key={tab.key}
              href={`#${tab.key}`}
              aria-current={activeDesktopDetailTab === tab.key ? 'location' : undefined}
              onClick={(event) => {
                event.preventDefault();
                scrollToDetailSection(tab.key);
              }}
              className={`product-detail-sticky-tab shrink-0 snap-center whitespace-nowrap border-b-2 px-4 py-3 text-sm font-semibold tracking-wide transition sm:px-5 sm:text-base ${
                activeDesktopDetailTab === tab.key ? 'is-active border-[#a9812f]' : 'border-transparent'
              }`}
            >
              {getDetailTabLabel(tab)}
            </a>
          ))}
        </div>
      </nav>

      {activeMobileDetailTab === 'more-information' && (mobileProductBannerSections.length > 0 || isWallMount4319bListing) && (
        <section className={`product-mobile-banners ${productFamily === 'ring' && isDisplayProduct ? 'product-mobile-banners--display' : ''} bg-white px-4 py-4 sm:hidden`}>
          <div className="space-y-3">
            {isWallMount4319bListing && <WallMountOverviewBanners showAll={showAllWallMountBanners} onToggle={() => setShowAllWallMountBanners((value) => !value)} />}
            {(showAllProductBannersOnMobile || showAllMobileOverview ? mobileProductBannerSections : mobileProductBannerSections.slice(0, 3)).map((section, index) => (
              <React.Fragment key={section.title}>
              <RevealOnScroll className="product-banner-group mx-auto w-full max-w-[1200px] overflow-hidden rounded-xl bg-[#f8fbfb] shadow-[0_2px_10px_rgba(15,23,42,0.05)]">
                {section.video ? (
                  <div className="aspect-video w-full overflow-hidden bg-slate-950">
                    <ProductOverviewVideo
                      src={section.video}
                      title={section.title}
                      className="product-banner-media h-full w-full border-0 object-contain object-center"
                    />
                  </div>
                ) : section.image && (
                  <div className="relative overflow-hidden">
                    <img
                      src={section.image}
                      alt={section.title}
                      width={section.imageWidth}
                      height={section.imageHeight}
                      className="product-banner-media block h-auto w-full object-contain object-center"
                      loading="lazy"
                      fetchPriority="low"
                      decoding="async"
                    />
                    {section.overlayText && (
                      <div className="pointer-events-none absolute left-4 top-4 max-w-[70%] text-white drop-shadow-[0_3px_18px_rgba(0,0,0,0.72)]">
                        <h2 className="font-display text-2xl font-black leading-tight">
                          {section.overlayText}
                        </h2>
                      </div>
                    )}
                    {isRingOverview && !section.cleanBanner && (
                      <div className="pointer-events-none absolute left-4 top-4 max-w-[65%] text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.72)]">
                        <p className="text-[9px] font-black uppercase tracking-[0.22em] text-white/85">0{index + 1}</p>
                        <h2 className="mt-1 font-display text-base font-black leading-tight">{section.title}</h2>
                        <p className="mt-1.5 text-xs font-semibold leading-5 text-white/90">{section.copy}</p>
                      </div>
                    )}
                  </div>
                )}
                {!isRingOverview && !isTfxV5Band && !section.cleanBanner && section.copy && (
                  <div className="px-4 py-4">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#8a6a20]">0{index + 1}</p>
                    <h2 className="mt-1.5 font-display text-base font-black leading-tight text-slate-950">{section.title}</h2>
                    <p className="mt-2 text-sm leading-6 text-slate-600">{section.copy}</p>
                  </div>
                )}
              </RevealOnScroll>
              {productFamily === 'band' && section.title === bandAppShowcaseAfterTitle && <BandAppShowcase />}
              {isTfxV5Band && section.title === tfx5SecondOverviewImageTitle && <div className="py-2">{tfx5Showcase}</div>}
              </React.Fragment>
            ))}
          </div>
          {!showAllProductBannersOnMobile && !isWallMount4319bListing && mobileProductBannerSections.length > 3 && (
            <div className="px-4 pt-3">
              <button
                type="button"
                onClick={() => setShowAllMobileOverview((prev) => !prev)}
                className="w-full rounded-xl border border-slate-200 bg-[#fbfaf7] px-4 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-slate-700 transition hover:border-slate-950 hover:text-slate-950"
              >
                {showAllMobileOverview ? 'View Fewer Banners' : 'View More Banners'}
              </button>
            </div>
          )}
        </section>
      )}

      {!isWallMount4319bListing && (!isFanMarketplacePage || overviewMediaSections.length === 0) && !isQ8ProProduct && activeMobileDetailTab === 'more-information' && mobileProductBannerSections.length === 0 && (
        <section className="bg-white px-4 py-5 sm:hidden">{overviewFallback}</section>
      )}

      <section className={`product-mobile-details product-scroll-section bg-white px-4 py-5 sm:hidden ${activeMobileDetailTab === 'more-information' || (isQ8ProProduct && activeMobileDetailTab === 'description') ? 'hidden' : ''}`}>
        {!isQ8ProProduct && activeMobileDetailTab === 'description' && (detailedProductContent ? generalArrangedDescription : (
          <div className="space-y-4">
            <div className={isTfxV5Band ? '' : 'rounded border border-slate-200'}>
              {!isTfxV5Band && <p className="border-b border-slate-200 px-3 py-2.5 text-sm font-bold text-slate-900">
                {isFanMarketplacePage ? 'Description' : 'Product Description'}
              </p>}
              {!isTfxV5Band && (productDescriptionHtml ? (
                <div
                  className={`product-rich-description px-3 py-3 text-sm leading-6 text-slate-700 ${!isDescriptionExpanded ? 'line-clamp-6' : ''}`}
                  dangerouslySetInnerHTML={{ __html: productDescriptionHtml }}
                />
              ) : (
                <p className={`px-3 py-3 text-sm leading-6 text-slate-700 ${!isDescriptionExpanded ? 'line-clamp-6' : ''}`}>
                  {isFanMarketplacePage ? fanMarketplaceDescription : overviewSections[0]?.copy || whyBuyCopy}
                </p>
              ))}
              {isTfxV5Band && tfx5ArrangedDescription}
            </div>
          </div>
        ))}

        {activeMobileDetailTab === 'features' && (
          <div>
            <h2 className="store-section-heading">Key features</h2>
            <p className="store-section-description">The product highlights at a glance.</p>
            {detailedProductFeatureHighlights || (featureList.length > 0 && (
              <ProductFeatureList features={featureList} />
            ))}
          </div>
        )}

        {activeMobileDetailTab === 'specs' && (
          <ProductSpecifications groups={specGroups} formatLabel={formatSpecLabel} renderIcon={title => <SpecGroupIcon title={title} />} />
        )}

        {activeMobileDetailTab === 'battery' && (
          <div>
            <h2 className="store-section-heading">Battery &amp; power</h2>
            {(mobileBatterySpecEntries.length > 0 || batteryFeatureEntries.length > 0) ? (
              <div className="product-battery-grid mt-4 grid grid-cols-1 gap-3">
                {mobileBatterySpecEntries.map(([key, value]) => (
                  <div key={key} className="rounded-xl border border-slate-200 bg-white px-3 py-3">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#8a6a20]">{formatSpecLabel(key)}</p>
                    <p className="mt-1 text-sm font-bold leading-6 text-slate-800">{value}</p>
                  </div>
                ))}
                {batteryFeatureEntries.map((feature) => (
                  <div key={feature} className="rounded-xl border border-slate-200 bg-[#fbfaf7] px-3 py-3 text-sm font-medium leading-6 text-slate-800">
                    {cleanFeatureText(feature)}
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-3 text-sm font-semibold leading-6 text-slate-600">Battery and charging details are listed in the product specifications.</p>
            )}
          </div>
        )}

        {activeMobileDetailTab === 'faq' && (
          <div>
            <h2 className="store-section-heading">Frequently asked questions</h2>
            <div className="store-product-faq mt-4 space-y-3">
              {productFaqs.map((item) => (
                <details key={item.q} className="rounded-xl border border-slate-200 bg-[#f8fbfb] p-4">
                  <summary className="cursor-pointer text-sm font-black text-slate-950">{item.q}</summary>
                  <p className="mt-3 text-xs font-semibold leading-6 text-slate-600">{item.a}</p>
                </details>
              ))}
            </div>
          </div>
        )}

        {activeMobileDetailTab === 'warranty' && (
          <div>
            <h2 className="store-section-heading">Warranty Terms</h2>
            <div className="mt-4 divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white px-4">
              {Object.entries(getWarrantySpecEntries(productFamily)).map(([key, value]) => (
                <div key={key} className="py-3 first:pt-4 last:pb-4">
                  <p className="text-xs font-bold uppercase tracking-wide text-slate-500">{formatSpecLabel(key)}</p>
                  <p className="mt-1 text-sm leading-6 text-slate-700">{value}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeMobileDetailTab === 'return-refund' && (
          <div>
            <h2 className="store-section-heading">Return &amp; Refund</h2>
            <div className="mt-4 divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white px-4">
              {(['Return & Refund Policy', 'Exchange For Delivery Issues'] as const).map((key) => (
                <div key={key} className="py-3 first:pt-4 last:pb-4">
                  <p className="text-xs font-bold uppercase tracking-wide text-slate-500">{formatSpecLabel(key)}</p>
                  <p className="mt-1 text-sm leading-6 text-slate-700">{getWarrantySpecEntries(productFamily)[key]}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      <details id="features" className="product-scroll-section hidden scroll-mt-32 bg-white px-4 py-5 sm:block sm:scroll-mt-36 sm:px-6 lg:px-8 lg:py-8">
        <summary className="mx-auto flex max-w-6xl cursor-pointer list-none items-center justify-between rounded-xl border border-slate-200 bg-[#fbfaf7] px-4 py-4 font-display text-lg font-black text-slate-950 marker:hidden sm:px-5 sm:text-xl">
          <span>Key features</span><svg aria-hidden="true" viewBox="0 0 20 20" className="h-5 w-5 text-[#8a6a20]"><path d="m5 7.5 5 5 5-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </summary>
        <div className="mx-auto max-w-6xl">
          {detailedProductFeatureHighlights || (featureList.length > 0 && (
            <ProductFeatureList features={featureList} />
          ))}
        </div>
      </details>

      {isQ8ProProduct ? (
        <section
          id="more-information"
          aria-labelledby="q8-pro-media-title"
          className={`product-scroll-section scroll-mt-32 bg-white px-4 py-5 sm:block sm:scroll-mt-36 sm:px-6 sm:py-10 ${activeMobileDetailTab === 'more-information' ? '' : 'hidden'}`}
        >
          <div className="mx-auto max-w-[1200px]">
            <h2 id="q8-pro-media-title" className="store-section-heading mb-4">Overview</h2>
            <p className="mb-3 text-sm text-slate-600 sm:hidden">Tap a diagram to enlarge it.</p>
            <div className="space-y-3 sm:space-y-4">
              {Q8_PRO_OVERVIEW_BANNERS.map(({ src, alt }) => (
                <a
                  key={src}
                  href={src}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`Enlarge ${alt} (opens in a new tab)`}
                  className="product-banner-group block cursor-zoom-in overflow-hidden rounded-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700"
                >
                  <img src={src} alt={alt} width={3200} height={1365} loading="lazy" decoding="async" className="block h-auto w-full" />
                </a>
              ))}
            </div>
          </div>
        </section>
      ) : (
        <>
          {isWallMount4319bListing && (
            <section id="more-information" className="product-scroll-section hidden scroll-mt-32 bg-white px-4 py-6 sm:block sm:scroll-mt-36 sm:px-6 sm:py-10 lg:px-8 lg:py-14">
              <div className="mx-auto w-full max-w-[1200px] min-w-0">
                <h2 className="store-section-heading mb-4">Overview</h2>
                <WallMountOverviewBanners showAll={showAllWallMountBanners} onToggle={() => setShowAllWallMountBanners((value) => !value)} />
              </div>
            </section>
          )}
          {showProductOverview && overviewMediaSections.length > 0 && (
            <section id="more-information" className="product-scroll-section hidden scroll-mt-32 bg-white px-0 pb-10 sm:block sm:scroll-mt-36 lg:pb-14">
              <div className="mx-auto w-full max-w-[1200px] space-y-4 px-4 sm:px-6 lg:px-0">
                {overviewMediaSections.map((section, index) => (
                  <React.Fragment key={section.title}>
                  <RevealOnScroll className="product-banner-group overflow-hidden bg-transparent shadow-none">
                    {section.video ? (
                      <div className="aspect-[12/5] overflow-hidden bg-slate-950">
                        <ProductOverviewVideo
                          src={section.video}
                          title={section.title}
                          className="band-hero-video product-banner-media h-full w-full border-0 object-contain object-center"
                        />
                      </div>
                    ) : section.image && (
                      <div className="relative w-full overflow-hidden bg-[#f8fbfb]">
                        <img
                          src={section.image}
                          alt={section.title}
                          width={section.imageWidth}
                          height={section.imageHeight}
                          className={`product-banner-media h-auto w-full object-contain object-center ${isRingOverview && !isRingProProduct && !isDisplayProduct ? 'ring-overview-banner-media' : ''}`}
                          loading="lazy"
                          fetchPriority="low"
                          decoding="async"
                        />
                        {section.overlayText && (
                          <div className="pointer-events-none absolute left-5 top-5 max-w-[62%] text-white drop-shadow-[0_4px_22px_rgba(0,0,0,0.76)] sm:left-8 sm:top-8 lg:left-10 lg:top-10">
                            <h2 className="font-display text-3xl font-black leading-tight sm:text-5xl lg:text-6xl">
                              {section.overlayText}
                            </h2>
                          </div>
                        )}
                        {isRingOverview && !section.cleanBanner && (
                          <div className="pointer-events-none absolute left-4 top-4 max-w-[58%] text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.72)] sm:left-7 sm:top-7 sm:max-w-[42%] lg:left-9 lg:top-9">
                            <p className="text-[10px] font-black uppercase tracking-[0.24em] text-white/85 sm:text-xs">0{index + 1}</p>
                            <h2 className="mt-1 font-display text-lg font-black leading-tight sm:text-2xl lg:text-3xl">{section.title}</h2>
                            <p className="mt-2 max-w-sm text-xs font-semibold leading-5 text-white/90 sm:text-sm sm:leading-6">{section.copy}</p>
                          </div>
                        )}
                      </div>
                    )}
                    {!isRingOverview && !isTfxV5Band && !section.cleanBanner && (
                      <div className="mx-auto max-w-5xl px-4 py-5 sm:px-6 sm:py-7 lg:px-8 lg:py-8">
                        <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#8a6a20] sm:text-xs">0{index + 1}</p>
                        <h2 className="mt-2 font-display text-lg font-black leading-tight text-slate-950 sm:text-2xl lg:text-3xl">{section.title}</h2>
                        <p className="mt-3 text-sm leading-7 text-slate-600 sm:text-base sm:leading-8">{section.copy}</p>
                      </div>
                    )}
                  </RevealOnScroll>
                  {productFamily === 'band' && section.title === bandAppShowcaseAfterTitle && <BandAppShowcase />}
                  {isTfxV5Band && section.title === tfx5SecondOverviewImageTitle && <div className="py-3">{tfx5Showcase}</div>}
                  </React.Fragment>
                ))}
              </div>
            </section>
          )}
          {!isWallMount4319bListing && (!isFanMarketplacePage || overviewMediaSections.length === 0) && (!showProductOverview || overviewMediaSections.length === 0) && (
            <section id="more-information" className="product-scroll-section hidden scroll-mt-36 bg-white px-6 py-10 sm:block">
              <div className="mx-auto max-w-5xl">{overviewFallback}</div>
            </section>
          )}
        </>
      )}

      {!isWallMount4319bListing && <details
        id="description"
        className={`product-scroll-section scroll-mt-32 bg-white px-4 sm:block sm:scroll-mt-36 sm:px-6 lg:px-8 ${isFanMarketplacePage ? 'pt-0 pb-8 sm:pt-0 lg:pb-12' : 'py-5 sm:py-10 lg:py-14'} ${isQ8ProProduct && activeMobileDetailTab === 'description' ? '' : 'hidden'}`}
      >
        <summary className="mx-auto flex w-full max-w-6xl cursor-pointer list-none items-center justify-between rounded-xl border border-slate-200 bg-[#fbfaf7] px-4 py-4 font-display text-lg font-black text-slate-950 marker:hidden sm:text-xl">
          <span>Product description</span><svg aria-hidden="true" viewBox="0 0 20 20" className="h-5 w-5 text-[#8a6a20]"><path d="m5 7.5 5 5 5-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </summary>
        <div className={`mx-auto ${isQ8ProProduct || showProductOverview ? 'max-w-7xl' : 'max-w-5xl'}`}>
          {arrangedProductInformation}
        </div>
      </details>}

      <details id="specs" className="product-scroll-section hidden scroll-mt-32 bg-white px-4 py-10 sm:block sm:scroll-mt-36 sm:px-6 lg:px-8 lg:py-14">
        <summary className="mx-auto flex max-w-6xl cursor-pointer list-none items-center justify-between rounded-xl border border-slate-200 bg-[#fbfaf7] px-4 py-4 font-display text-lg font-black text-slate-950 marker:hidden sm:px-5 sm:text-xl">
          <span>Specifications</span><svg aria-hidden="true" viewBox="0 0 20 20" className="h-5 w-5 text-[#8a6a20]"><path d="m5 7.5 5 5 5-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </summary>
        <div className="mx-auto max-w-6xl">
          <ProductSpecifications groups={specGroups} formatLabel={formatSpecLabel} renderIcon={title => <SpecGroupIcon title={title} />} />
        </div>
      </details>

      <div className="product-review-faq-stack">
      <details id="faq" className="product-scroll-section hidden scroll-mt-32 bg-white px-4 py-10 sm:block sm:scroll-mt-36 sm:px-6 lg:px-8 lg:py-14">
        <summary className="mx-auto flex max-w-5xl cursor-pointer list-none items-center justify-between rounded-xl border border-slate-200 bg-[#fbfaf7] px-4 py-4 font-display text-lg font-black text-slate-950 marker:hidden sm:px-5 sm:text-xl">
          <span>Frequently asked questions</span><svg aria-hidden="true" viewBox="0 0 20 20" className="h-5 w-5 text-[#8a6a20]"><path d="m5 7.5 5 5 5-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </summary>
        <div className="mx-auto max-w-5xl">
          <div className="store-product-faq mt-6 space-y-3">
            {productFaqs.map((item) => (
              <details key={item.q} className="rounded-[1rem] border border-slate-200 bg-[#f8fbfb] p-4 sm:p-5">
                <summary className="cursor-pointer text-sm font-black text-slate-950 sm:text-base">{item.q}</summary>
                <p className="mt-3 text-xs leading-6 text-slate-600 sm:text-sm sm:leading-7">{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </details>

      <details id="warranty" className="product-scroll-section hidden scroll-mt-32 bg-white px-4 py-10 sm:block sm:scroll-mt-36 sm:px-6 lg:px-8 lg:py-14">
        <summary className="mx-auto flex max-w-5xl cursor-pointer list-none items-center justify-between rounded-xl border border-slate-200 bg-[#fbfaf7] px-4 py-4 font-display text-lg font-black text-slate-950 marker:hidden sm:px-5 sm:text-xl">
          <span>Warranty Terms</span><svg aria-hidden="true" viewBox="0 0 20 20" className="h-5 w-5 text-[#8a6a20]"><path d="m5 7.5 5 5 5-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </summary>
        <div className="mx-auto max-w-5xl divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white px-4 sm:px-6">
          {Object.entries(getWarrantySpecEntries(productFamily)).map(([key, value]) => (
            <div key={key} className="py-4">
              <p className="text-xs font-bold uppercase tracking-wide text-slate-500">{formatSpecLabel(key)}</p>
              <p className="mt-1 text-sm leading-7 text-slate-700">{value}</p>
            </div>
          ))}
        </div>
      </details>

      <details id="return-refund" className="product-scroll-section hidden scroll-mt-32 bg-white px-4 py-10 sm:block sm:scroll-mt-36 sm:px-6 lg:px-8 lg:py-14">
        <summary className="mx-auto flex max-w-5xl cursor-pointer list-none items-center justify-between rounded-xl border border-slate-200 bg-[#fbfaf7] px-4 py-4 font-display text-lg font-black text-slate-950 marker:hidden sm:px-5 sm:text-xl">
          <span>Return &amp; Refund</span><svg aria-hidden="true" viewBox="0 0 20 20" className="h-5 w-5 text-[#8a6a20]"><path d="m5 7.5 5 5 5-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </summary>
        <div className="mx-auto max-w-5xl divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white px-4 sm:px-6">
          {(['Return & Refund Policy', 'Exchange For Delivery Issues'] as const).map((key) => (
            <div key={key} className="py-4">
              <p className="text-xs font-bold uppercase tracking-wide text-slate-500">{formatSpecLabel(key)}</p>
              <p className="mt-1 text-sm leading-7 text-slate-700">{getWarrantySpecEntries(productFamily)[key]}</p>
            </div>
          ))}
        </div>
      </details>

      {relatedProducts.length > 0 && (
        <section className="bg-white px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
          <div className="mx-auto max-w-7xl">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#8a6a20]">More to explore</p>
            <div className="mt-2 flex items-center justify-between gap-3">
              <h2 className="font-display text-2xl font-black text-slate-950 sm:text-3xl">You can also try</h2>
              <div className="flex shrink-0 gap-2">
                <button type="button" onClick={() => scrollRelatedProducts(-1)} aria-label="Scroll recommendations left" className="grid h-10 w-10 place-items-center rounded-full border border-slate-300 bg-white text-slate-900 shadow-sm transition hover:border-slate-950 hover:bg-slate-50">
                  <svg aria-hidden="true" viewBox="0 0 20 20" className="h-5 w-5"><path d="m12.5 4.5-5.5 5.5 5.5 5.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                </button>
                <button type="button" onClick={() => scrollRelatedProducts(1)} aria-label="Scroll recommendations right" className="grid h-10 w-10 place-items-center rounded-full border border-slate-300 bg-white text-slate-900 shadow-sm transition hover:border-slate-950 hover:bg-slate-50">
                  <svg aria-hidden="true" viewBox="0 0 20 20" className="h-5 w-5"><path d="m7.5 4.5 5.5 5.5-5.5 5.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                </button>
              </div>
            </div>
            <div ref={relatedProductsScrollerRef} aria-label="Recommended products" className="mt-5 flex snap-x snap-mandatory items-stretch gap-3 overflow-x-auto pb-3 [-ms-overflow-style:none] [scrollbar-width:none] sm:gap-5 [&::-webkit-scrollbar]:hidden">
              {relatedProducts.slice(0, 6).map((relatedProduct) => (
                <div key={relatedProduct.id} className="h-[410px] w-[min(72vw,220px)] shrink-0 snap-start sm:h-[450px] sm:w-[220px]">
                  <ProductCard product={relatedProduct} compact />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      <section id="reviews" className="product-scroll-section scroll-mt-32 bg-[#f8fbfb] px-4 py-10 sm:scroll-mt-36 sm:px-6 lg:px-8 lg:py-14">
        <div className="mx-auto max-w-5xl">
          <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#8a6a20]">Customer Reviews</p>
              <h2 className="mt-2 font-display text-xl font-black text-slate-950 sm:text-3xl lg:text-4xl">Customer reviews</h2>
            </div>
            <p className="max-w-md text-sm font-semibold leading-6 text-slate-500">
              Add your rating, review, and up to 2 product photos.
            </p>
          </div>

          {!!product.reviewCount && <div className="product-review-summary mb-6 flex flex-wrap items-center gap-4 rounded-2xl bg-white p-5">
            <p className="text-3xl font-bold">{product.rating?.toFixed(1)}<span className="ml-1 text-sm font-medium text-slate-500">/ 5</span></p>
            <div><p className="product-review-stars text-lg tracking-widest" aria-label={`${product.rating} out of 5 stars`}>{'★'.repeat(Math.round(product.rating || 0))}{'☆'.repeat(5 - Math.round(product.rating || 0))}</p><p className="text-sm text-slate-600">Based on {product.reviewCount} {product.reviewCount === 1 ? 'review' : 'reviews'}</p></div>
          </div>}

          <form onSubmit={handleSubmitReview} className="product-review-form rounded-[1.25rem] border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <h3 className="text-lg font-black text-slate-950">Share your experience</h3>
              <div className="flex items-center gap-1 text-2xl leading-none text-amber-400">
                {Array.from({ length: 5 }).map((_, index) => {
                  const star = index + 1;
                  return (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setReviewRating(star)}
                      className="transition hover:scale-110"
                      aria-label={`Rate ${star} star${star === 1 ? '' : 's'}`}
                    >
                      {star <= reviewRating ? '\u2605' : '\u2606'}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1 block text-xs font-black uppercase tracking-[0.16em] text-slate-500">Name</span>
                <input
                  value={reviewName}
                  onChange={(event) => setReviewName(event.target.value)}
                  placeholder="Eg: Rahul Sharma"
                  className="h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-950 outline-none focus:border-slate-950 focus:ring-2 focus:ring-slate-950/10"
                  required
                />
              </label>
              <label className="block">
                <span className="mb-1 block text-xs font-black uppercase tracking-[0.16em] text-slate-500">Photos</span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleReviewImageSelect}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600 file:mr-3 file:rounded-md file:border-0 file:bg-slate-950 file:px-3 file:py-1.5 file:text-sm file:font-bold file:text-white"
                />
              </label>
            </div>
            <p className="mt-2 text-xs font-semibold text-slate-500">You can add only 2 images.</p>

            {reviewImagePreviews.length > 0 && (
              <div className="mt-3 flex gap-2">
                {reviewImagePreviews.map(({ file, url }) => (
                  <img
                    key={`${file.name}_${file.size}`}
                    src={url}
                    alt={file.name}
                    width={64}
                    height={64}
                    className="h-16 w-16 rounded-lg border border-slate-200 object-cover"
                  />
                ))}
              </div>
            )}

            <label className="mt-4 block">
              <span className="mb-1 block text-xs font-black uppercase tracking-[0.16em] text-slate-500">Review</span>
              <textarea
                value={reviewComment}
                onChange={(event) => setReviewComment(event.target.value)}
                placeholder="Eg: The product quality is good, delivery was fast, and it works smoothly."
                className="min-h-[120px] w-full rounded-lg border border-slate-200 bg-white px-3 py-3 text-sm font-semibold leading-6 text-slate-950 outline-none focus:border-slate-950 focus:ring-2 focus:ring-slate-950/10"
                required
              />
            </label>

            <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="min-h-5 text-sm font-semibold text-[#8a6a20]">{reviewMessage}</p>
              <button
                type="submit"
                disabled={reviewSubmitting}
                className="h-11 rounded-lg bg-slate-950 px-5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {reviewSubmitting ? 'Submitting...' : 'Submit Review'}
              </button>
            </div>
          </form>

          {product.reviews && product.reviews.length > 0 ? (
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {product.reviews.slice(0, visibleReviewCount).map((review, i) => (
                <article key={review.id || i} className="product-customer-review rounded-[1rem] border border-slate-200 bg-white p-4 shadow-sm">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-black text-slate-950">{review.name}</p>
                    {review.date && Number.isFinite(Date.parse(review.date)) && <time dateTime={new Date(review.date).toISOString().slice(0, 10)} className="text-xs text-slate-500">{new Date(review.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</time>}
                  </div>
                  <p className="product-review-stars mt-2 text-sm font-black" aria-label={`${review.rating} out of 5 stars`}>{'\u2605'.repeat(Math.max(1, Math.min(5, Number(review.rating || 0))))}</p>
                  <p className="mt-3 text-sm font-medium leading-6 text-slate-600">{review.comment}</p>
                  {review.images && review.images.length > 0 && (
                    <ReviewPhotos images={review.images} reviewer={review.name} />
                  )}
                </article>
              ))}
            </div>
          ) : (
            <p className="mt-6 text-sm font-semibold text-slate-500">No reviews yet. Be the first to write one.</p>
          )}

          {product.reviews && product.reviews.length > 2 && (
            <div className="mt-5 flex flex-wrap items-center gap-4"><p className="text-sm text-slate-600">Showing {Math.min(visibleReviewCount, product.reviews.length)} of {product.reviews.length} reviews</p><button
              type="button"
              onClick={() =>
                setVisibleReviewCount((prev) =>
                  prev < (product.reviews?.length ?? 0)
                    ? Math.min(prev + 4, product.reviews?.length ?? 0)
                    : 2
                )
              }
              className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-950 transition hover:border-slate-950 sm:px-5 sm:py-3 sm:text-sm"
            >
              {visibleReviewCount < (product.reviews?.length ?? 0) ? 'View More Reviews' : 'Show Less'}
            </button></div>
          )}
        </div>
      </section>
      </div>

      {showSizeRequiredModal && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-950/55 px-4 backdrop-blur-sm" role="presentation" onClick={() => { setShowSizeRequiredModal(false); setPendingSizeAction(null); }}>
          <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-5 text-center shadow-2xl sm:p-6" role="alertdialog" aria-modal="true" aria-labelledby="size-required-title" onClick={(event) => event.stopPropagation()}>
            <div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-amber-50 text-2xl text-amber-700" aria-hidden="true">!</div>
            <h2 id="size-required-title" className="mt-3 text-lg font-black text-slate-950">Please select the size</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">Choose an available ring size before adding this ring to your cart.</p>
            <button
              type="button"
              onClick={() => {
                setShowSizeRequiredModal(false);
                scrollToRequiredSize();
              }}
              className="mt-5 min-h-11 w-full rounded-xl bg-slate-950 px-4 py-3 text-sm font-bold !text-white transition hover:bg-slate-800"
            >
              Choose ring size
            </button>
            <button type="button" onClick={() => { setShowSizeRequiredModal(false); setPendingSizeAction(null); }} className="mt-3 min-h-10 px-4 text-sm font-semibold text-slate-600 hover:text-slate-950">
              Cancel
            </button>
          </div>
        </div>
      )}

      {showNotifyModal && product && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center bg-slate-950/70 px-4 backdrop-blur">
          <div className="w-full max-w-sm rounded-[1.25rem] bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-black uppercase tracking-[0.22em] text-red-500">Stock Alert</p>
                <h3 className="mt-2 text-2xl font-black text-slate-950">Notify me</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">{product.name}{selectedColor?.name ? ` - ${selectedColor.name}` : ''}</p>
              </div>
              <button type="button" onClick={() => setShowNotifyModal(false)} className="rounded-full border border-slate-200 px-3 py-1 text-sm font-black">X</button>
            </div>
            {notifyMessage && <p className={`mt-4 text-sm font-semibold ${notifyMessage.startsWith('Done') ? 'text-green-700' : 'text-red-600'}`}>{notifyMessage}</p>}
            <button type="button" onClick={() => setShowNotifyModal(false)} className="mt-5 w-full rounded-lg bg-slate-950 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-800">
              Close
            </button>
          </div>
        </div>
      )}

      <div aria-label="Mobile product actions" aria-hidden={!showMobileStickyCta} inert={!showMobileStickyCta} className={`product-mobile-actions fixed inset-x-0 bottom-0 z-[80] border-t border-slate-200 bg-white/95 px-3 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-3 shadow-2xl backdrop-blur transition-transform duration-300 sm:hidden ${showMobileStickyCta ? 'translate-y-0' : 'translate-y-full'}`}>
        <div className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-2">
          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#8a6a20]">Price</p>
            <p className={`truncate text-base font-black ${couponRate > 0 ? 'text-emerald-600' : 'text-slate-950'}`}>{formatInrAmount(displayedPrice)}</p>
            {couponRate > 0 && <p className="truncate text-[10px] font-bold text-emerald-700">Save {formatInrAmount(couponDiscount)} ({couponRateLabel} off)</p>}
          </div>
          <button type="button" onClick={handleAddButtonClick} className="product-detail-action-button product-cta-shine min-h-11 min-w-[86px] rounded-xl bg-gradient-to-b from-slate-900 to-slate-950 px-2.5 py-2 text-center text-[11px] font-semibold uppercase tracking-[0.03em] leading-tight text-white shadow-[0_1px_0_rgba(255,255,255,0.12)_inset,0_8px_18px_rgba(15,23,42,0.25)] transition-all duration-300 ease-out active:scale-[0.96] min-[360px]:min-w-[104px] min-[360px]:text-xs">
            {notifySubmitting ? 'Saving...' : addedToCart ? 'Added' : canAdd ? 'Add to Cart' : 'Notify me'}
          </button>
          {canAdd && (
            <button
              type="button"
              onClick={() => {
                setIsBuyNowPressed(true);
                handleBuyNowClick();
              }}
              className={`product-buy-now min-h-11 min-w-[76px] rounded-xl border-2 px-2.5 py-2 text-center text-[11px] font-semibold uppercase tracking-[0.03em] leading-tight shadow-[0_4px_12px_rgba(15,23,42,0.08)] transition-all duration-300 ease-out active:scale-[0.96] min-[360px]:min-w-[92px] min-[360px]:text-xs ${
                isBuyNowPressed
                  ? 'product-detail-buy-now-active border-[#a9812f] bg-[#a9812f] text-white'
                  : 'border-slate-950 bg-white text-slate-950'
              }`}
            >
              Buy Now
            </button>
          )}
        </div>
        {sizeError && <p role="alert" className="mx-auto mt-2 max-w-7xl text-center text-xs font-bold text-red-600">Please select the size</p>}
      </div>
    </div>
  );
};
