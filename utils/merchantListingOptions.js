import { getMerchantProductId, getVariantProductId } from './merchantProductId.js';
import { getListingVariants } from './productOfferAvailability.js';

const retainedRingOffers = {
  p_1772611457450_saczr: 'p-1772611457450-saczr-black-size-10',
  p_1772608609188_n1aiy: 'p-1772608609188-n1aiy-rose-gold',
  p_1772605499360_t17c8: 'p-1772605499360-t17c8-silver',
};

export const getMerchantListingOptions = (product, variants = getListingVariants(product)) => {
  const retainedOfferId = Object.hasOwn(retainedRingOffers, product.id) ? retainedRingOffers[product.id] : undefined;
  if (retainedOfferId) {
    // Keep the existing approved ID in the listing set. If its option disappears,
    // avoid silently replacing it with a new offer ID; otherwise include newly
    // configured ring color/size options as separate listings.
    if (!variants.some((variant) => getVariantProductId(product, variant) === retainedOfferId)) return [];
  }
  return variants.length ? variants : [null];
};

export const getMerchantListingId = (product, variant) =>
  variant ? getVariantProductId(product, variant) : getMerchantProductId(product);
