import { mkdirSync, writeFileSync } from 'node:fs';
import { generateSitemaps } from '../utils/generateSitemap.js';

const { xml, html } = await generateSitemaps();
mkdirSync('public', { recursive: true });
writeFileSync('sitemap.xml', xml, 'utf8');
writeFileSync('public/sitemap.xml', xml, 'utf8');
writeFileSync('public/sitemap.html', html, 'utf8');

console.log(`Generated XML and HTML sitemaps with ${[...xml.matchAll(/<loc>/g)].length} XML entries.`);
process.exit(0);
