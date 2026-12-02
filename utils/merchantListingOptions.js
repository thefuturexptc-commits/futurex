import { getMerchantProductId, getVariantProductId } from './merchantProductId.js';
import { getListingVariants } from './productOfferAvailability.js';

const retainedRingOffers = {
  p_1772611457450_saczr: 'p-1772611457450-saczr-black',
  p_1772608609188_n1aiy: 'p-1772608609188-n1aiy-rose-gold',
  p_1772605499360_t17c8: 'p-1772605499360-t17c8-silver',
};

const representativeRingSizes = {
  p_1772611457450_saczr: '10',
  p_1772608609188_n1aiy: '8',
  p_1772605499360_t17c8: '9',
};

export const isManagedColorOnlyRing = (product) => Object.hasOwn(retainedRingOffers, product?.id);

const isSmartRing = (product) => /smart rings?/i.test(`${product?.category || ''} ${product?.name || ''} ${product?.slug || ''}`);

export const getStaleColorOnlyRingOfferIds = (product, offers, expectedOfferIds, dataSource) => {
  if (!isManagedColorOnlyRing(product) || expectedOfferIds.size !== 3) return [];
  const groupId = getMerchantProductId(product);
  const rows = offers instanceof Map ? [...offers.values()] : offers;
  return rows
    .filter((offer) => offer.productAttributes?.itemGroupId === groupId &&
      offer.dataSource === dataSource &&
      !expectedOfferIds.has(offer.offerId))
    .map((offer) => offer.offerId);
};

export const getMerchantListingOptions = (product, variants = getListingVariants(product)) => {
  if (isSmartRing(product)) {
    const byColor = new Map();
    for (const variant of variants) {
      const color = String(variant.color || variant.optionName || variant.name || '').trim();
      if (!color) continue;
      const options = byColor.get(color) || [];
      options.push(variant);
      byColor.set(color, options);
    }
    const preferredSize = representativeRingSizes[product.id];
    const colorOptions = [...byColor.values()];
    const sizeKey = (variant) => String(variant.sizeKey || variant.size || '');
    const sharedSizes = colorOptions.length
      ? [...new Set(colorOptions[0].map(sizeKey).filter(Boolean))]
        .filter((size) => colorOptions.every((options) => options.some((variant) => sizeKey(variant) === size)))
      : [];
    const selectedSize = sharedSizes.includes(preferredSize)
      ? preferredSize
      : sharedSizes.find((size) => colorOptions.every((options) => {
        const match = options.find((variant) => sizeKey(variant) === size);
        return Number(match?.stock) > 0;
      })) || sharedSizes.sort((left, right) => Number(left) - Number(right))[0];

    return colorOptions.map((options) => {
      const representative = (selectedSize && options.find((variant) =>
        sizeKey(variant) === selectedSize && Number(variant.stock) > 0)) ||
        options.find((variant) => Number(variant.stock) > 0) ||
        options.find((variant) => sizeKey(variant) === selectedSize) ||
        options[0];
      if (!representative) return null;
      return {
        ...representative,
        name: representative.color,
        slug: representative.slug || representative.optionName,
        offerKey: representative.slug || representative.optionName,
        size: undefined,
        sizeKey: undefined,
        stock: Math.max(...options.map((variant) => Number(variant.stock) || 0)),
      };
    }).filter(Boolean);
  }
  return variants.length ? variants : [null];
};

export const getMerchantListingId = (product, variant) =>
  variant ? getVariantProductId(product, variant) : getMerchantProductId(product);
