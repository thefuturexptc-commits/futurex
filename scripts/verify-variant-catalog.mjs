import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { getRemoteProducts } from '../utils/generateMerchantFeed.js';
import { getColorVariants, getListingVariants, getListingIdentifiers, getVariantAvailability, getVariantUrl } from '../utils/productOfferAvailability.js';
import { getMerchantProductId, getVariantProductId } from '../utils/merchantProductId.js';
import { getMerchantListingId, getMerchantListingOptions } from '../utils/merchantListingOptions.js';
import { buildProductInput } from '../services/merchant-api/merchantService.js';
import { getCatalogOffer, withVariantPricing } from '../utils/catalogPricing.js';
import { escapeHtml } from '../utils/renderProductPage.js';

const groups = {
  'tfx-smart-band': ['color'],
  'tfx5-ai-smart-band': ['color', 'material'],
  'tfx-touch-smart-ring': ['color', 'size'],
  'tfx-display-pro-smart-ring': ['color', 'size'],
  'tfx-ring-pro-smart-ring-with-app-control-and-gesture-features': ['color', 'size'],
  'tfx-airwall-pro': ['color'],
};

const parseCsv = (line) => [...line.matchAll(/"((?:""|[^"])*)"(?:,|$)/g)]
  .map(([, value]) => value.replaceAll('""', '"'));
const fromXml = (value) => value.replace(/&(amp|lt|gt|quot|apos);/g, (_, entity) => ({
  amp: '&', lt: '<', gt: '>', quot: '"', apos: "'",
}[entity]));
const getTag = (item, key) => fromXml(item.match(new RegExp('<g:' + key + '>([^<]*)</g:' + key + '>'))?.[1] || '');
const csvCell = (value) => '"' + String(value ?? '').replaceAll('"', '""') + '"';
const getSchema = (html) => JSON.parse(html.match(/id="product-json-ld" type="application\/ld\+json">([^<]+)<\/script>/)[1]);

try {
  const [catalog, xml, csv, sitemap, htmlSitemap] = await Promise.all([
    getRemoteProducts(),
    readFile('dist/product-feed.xml', 'utf8'),
    readFile('dist/product-feed.csv', 'utf8'),
    readFile('dist/sitemap.xml', 'utf8'),
    readFile('dist/sitemap.html', 'utf8'),
  ]);
  const xmlRows = new Map([...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map(([, item]) => [getTag(item, 'id'), item]));
  const [header, ...lines] = csv.trimEnd().split(/\r?\n/);
  const columns = header.split(',');
  const csvRows = new Map(lines.map((line) => {
    const cells = parseCsv(line);
    assert.equal(cells.length, columns.length, 'CSV column count');
    return [cells[0], Object.fromEntries(columns.map((name, index) => [name, cells[index]]))];
  }));
  assert.equal(csvRows.size, lines.length, 'duplicate CSV offer IDs');
  assert.equal(xmlRows.size, [...xml.matchAll(/<item>/g)].length, 'duplicate XML offer IDs');
  const report = [[
    'Product', 'Variant', 'Colour', 'Size', 'Material', 'Existing colour offer ID retained', 'Merchant offer ID',
    'Group ID', 'Schema SKU', 'GTIN', 'MPN', 'Selling price INR', 'MRP INR', 'Availability', 'Landing URL',
    'Canonical URL', 'Image matched', 'HTML JSON-LD XML CSV API matched',
  ]];

  let websiteCount = 0;
  for (const [slug, axes] of Object.entries(groups)) {
    const product = catalog.find((item) => item.slug === slug);
    assert.ok(product, slug);
    const variants = getListingVariants(product);
    const submittedIds = new Set(getMerchantListingOptions(product, variants).map((variant) => getMerchantListingId(product, variant)));
    const groupId = getMerchantProductId(product);
    const base = await readFile('dist/product/' + slug + '/index.html', 'utf8');
    const group = getSchema(base);
    assert.equal(group['@type'], 'ProductGroup', slug);
    assert.equal(group.productGroupID, groupId);
    assert.deepEqual(group.variesBy, axes.map((axis) => 'https://schema.org/' + axis));
    assert.equal(group.hasVariant.length, variants.length);
    assert.ok(base.includes('<h1>') && base.includes('Description') && base.includes('Technical specifications'), slug);
    assert.ok(sitemap.includes('<loc>' + group.url + '</loc>'), slug);
    for (const colour of getColorVariants(product)) {
      const oldId = getVariantProductId(product, { slug: colour.slug });
      assert.ok(variants.some((variant) => getVariantProductId(product, variant) === oldId), oldId);
    }

    for (const variant of variants) {
      const id = getVariantProductId(product, variant);
      const url = getVariantUrl(product, variant);
      const canonical = url.split('?')[0];
      const file = variant.sizeKey ? 'dist/_catalog/variant-options/' + slug + '/' + variant.slug + '/' + variant.sizeKey + '.html'
        : 'dist/product/' + slug + '/' + variant.slug + '/index.html';
      const html = await readFile(file, 'utf8');
      const markup = getSchema(html);
      const child = markup.hasVariant.find((item) => item.url === url);
      const xmlItem = xmlRows.get(id);
      const csvItem = csvRows.get(id);
      const api = buildProductInput(product, variant);
      const offer = getCatalogOffer(withVariantPricing(product, variant));
      const availability = getVariantAvailability(variant);
      const schemaAvailability = availability === 'in_stock' ? 'InStock' : 'OutOfStock';
      assert.ok(child, id);
      assert.equal(markup.productGroupID, groupId);
      assert.equal(api.offerId, id);
      assert.ok(html.includes('<h1>') && html.includes('Product overview') && html.includes('Technical specifications'), url);
      assert.ok(html.includes('rel="canonical" href="' + escapeHtml(canonical) + '"'), url);
      assert.ok(html.includes(escapeHtml(child.image[0])), url);
      assert.ok(html.includes('INR ' + offer.currentPrice.toFixed(2)), url);
      assert.ok(html.includes(availability === 'in_stock' ? '<p>In stock</p>' : '<p>Out of stock</p>'), url);
      if (variant.size) assert.ok(html.includes('Size ' + escapeHtml(variant.size)), url);
      assert.ok(sitemap.includes('<loc>' + canonical + '</loc>'), canonical);
      assert.ok(sitemap.includes('<loc>' + escapeHtml(url) + '</loc>'), url);
      assert.ok(htmlSitemap.includes('href="' + escapeHtml(url) + '"'), url);
      assert.equal(child.offers.url, url);
      assert.equal(child.offers.price, offer.currentPrice);
      assert.equal(child.offers.priceCurrency, 'INR');
      assert.equal(child.offers.availability, 'https://schema.org/' + schemaAvailability);
      if (offer.onSale) assert.equal(child.offers.priceSpecification.price, offer.regularPrice);
      websiteCount += 1;
      if (!submittedIds.has(id)) {
        assert.equal(xmlItem, undefined, id + ' must be omitted from XML');
        assert.equal(csvItem, undefined, id + ' must be omitted from CSV');
        continue;
      }
      assert.ok(xmlItem && csvItem, id);
      const ids = getListingIdentifiers(product, variant);
      const fields = {
        item_group_id: [groupId, api.productAttributes.itemGroupId],
        item_group_title: [group.name, api.productAttributes.itemGroupTitle],
        title: [child.name, api.productAttributes.title],
        description: [child.description, api.productAttributes.description],
        link: [url, api.productAttributes.link],
        image_link: [child.image[0], api.productAttributes.imageLink],
        availability: [availability, api.productAttributes.availability.toLowerCase()],
        color: [child.color, api.productAttributes.color],
        material: [child.material, api.productAttributes.material],
        size: [child.size, api.productAttributes.size],
        gtin: [ids.gtin, api.productAttributes.gtins?.[0]],
        mpn: [ids.mpn, api.productAttributes.mpn],
      };
      for (const [key, [expected = '', actual = '']] of Object.entries(fields)) {
        assert.equal(getTag(xmlItem, key), expected, id + ' XML ' + key);
        assert.equal(csvItem[key], expected, id + ' CSV ' + key);
        assert.equal(actual, expected, id + ' API ' + key);
      }
      const optionTags = [...xmlItem.matchAll(/<g:variant_option><g:name>([^<]*)<\/g:name><g:value>([^<]*)<\/g:value><\/g:variant_option>/g)]
        .map(([, name, value]) => ({ name: fromXml(name), value: fromXml(value) }));
      assert.deepEqual(optionTags, api.productAttributes.variantOptions || [], id);
      assert.equal(csvItem.variant_option, optionTags.map(({ name, value }) => name + ':' + value.replace(/[\\,:]/g, '\\$&')).join(','), id);
      assert.equal(child.gtin || '', ids.gtin, id);
      assert.equal(child.mpn || '', ids.mpn, id);
      for (const [key, amount, apiPrice] of [
        ['price', offer.onSale ? offer.regularPrice : offer.currentPrice, api.productAttributes.price],
        ['sale_price', offer.onSale ? offer.currentPrice : null, api.productAttributes.salePrice],
      ]) {
        const value = amount === null ? '' : amount.toFixed(2) + ' INR';
        assert.equal(csvItem[key], value, id);
        assert.equal(getTag(xmlItem, key), value, id);
        assert.equal(apiPrice?.amountMicros, amount === null ? undefined : String(Math.round(amount * 1e6)), id);
        if (apiPrice) assert.equal(apiPrice.currencyCode, 'INR', id);
      }
      report.push([product.name, variant.name, variant.color, variant.size, variant.material,
        variant.offerKey === variant.slug ? 'Yes' : 'New size offer', id, groupId, child.sku, ids.gtin, ids.mpn,
        offer.currentPrice.toFixed(2), offer.regularPrice.toFixed(2), availability, url, canonical, 'Yes', 'Yes']);
    }
    console.log(slug + ': ' + variants.length + ' website options, ' + submittedIds.size + ' Merchant offers verified');
  }
  if (!process.argv.includes('--check')) {
    await mkdir('docs', { recursive: true });
    await writeFile('docs/variant-verification.csv', report.map((row) => row.map(csvCell).join(',')).join('\n') + '\n', 'utf8');
  }
  console.log(websiteCount + ' website variants and ' + (report.length - 1) + ' submitted Merchant offers verified.');
  process.exit(0);
} catch (error) {
  console.error(error);
  process.exit(1);
}
