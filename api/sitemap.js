import { generateSitemaps } from '../utils/generateSitemap.js';

export default async function handler(req, res) {
  try {
    const { xml, html } = await generateSitemaps();
    const wantsHtml = req.query?.format === 'html';
    res.setHeader('Content-Type', wantsHtml ? 'text/html; charset=utf-8' : 'text/xml; charset=utf-8');
    res.status(200).end(wantsHtml ? html : xml);
  } catch (error) {
    console.error('Error generating sitemap.xml', error);
    res.setHeader('Retry-After', '60');
    res.status(503).send('Sitemap temporarily unavailable.');
  }
}
