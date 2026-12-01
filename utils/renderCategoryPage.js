import { categoryPages } from './categorySeo.js';
import { getCategoryFaqs } from './categoryFaqs.js';
import { buildFaqSchema } from './faqSchema.js';
import { SITE_URL, resolveUrl } from './productSeoData.js';
import { isSameCollection } from './productCollections.ts';
import { buildBreadcrumbSchema, organizationSchema } from './productPresentation.ts';
import { renderCatalogShell } from './renderProductPage.js';

export const renderCategoryPage = (shell, route, catalog, pages = categoryPages) => {
  if (!Object.hasOwn(pages, route)) return null;
  const { name, title, description, category } = pages[route];
  const faqs = getCategoryFaqs(route);
  const url = SITE_URL + '/' + route;
  const products = catalog.filter((product) => !category || isSameCollection(product.category, category));
  const entries = products.map((product) => ({
    ...product, url: SITE_URL + '/product/' + product.canonicalSlug,
  }));
  return renderCatalogShell(shell, {
    title, url, metaDescription: description, image: resolveUrl('/images/tfx-google-logo.webp'), type: 'website',
    schemas: {
      'collection-page-json-ld': {
        '@context': 'https://schema.org', '@type': 'CollectionPage', '@id': url + '#collection', name, description, url,
        ...(entries.length ? { mainEntity: { '@type': 'ItemList', itemListElement: entries.map((product, index) => ({
          '@type': 'ListItem', position: index + 1, url: product.url, name: product.name,
        })) } } : {}),
      },
      'collection-breadcrumb-json-ld': buildBreadcrumbSchema([{ name, url }]),
      'collection-faq-json-ld': buildFaqSchema(faqs),
      'organization-json-ld': organizationSchema,
    },
  });
};
