import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { loadEnv } from 'vite';
import { publicRoutes } from '../src/lib/publicRoutes.ts';

const env = loadEnv('production', process.cwd(), 'VITE_SITE_URL');
const configuredUrl = process.env.VITE_SITE_URL || env.VITE_SITE_URL;

if (!configuredUrl) {
  console.error('Configure VITE_SITE_URL com a URL pública antes de gerar o sitemap.');
  process.exit(1);
}

const siteUrl = new URL(configuredUrl);
if (!['http:', 'https:'].includes(siteUrl.protocol)) {
  console.error('VITE_SITE_URL deve usar HTTP ou HTTPS.');
  process.exit(1);
}

if (siteUrl.username || siteUrl.password || siteUrl.search || siteUrl.hash) {
  console.error('VITE_SITE_URL deve ser a URL base, sem credenciais, query ou fragmento.');
  process.exit(1);
}

siteUrl.pathname = siteUrl.pathname.replace(/\/$/, '');
const baseUrl = siteUrl.toString().replace(/\/$/, '');
const routes = publicRoutes;
const lastmod = new Date().toISOString().slice(0, 10);
const escapeXml = (value) => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&apos;');
const urls = routes.map((route) => `  <url><loc>${escapeXml(`${baseUrl}${route}`)}</loc><lastmod>${lastmod}</lastmod></url>`).join('\n');
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;

await writeFile(resolve('dist/sitemap.xml'), sitemap, 'utf8');
console.log(`Sitemap gerado em dist/sitemap.xml com ${routes.length} URLs.`);
