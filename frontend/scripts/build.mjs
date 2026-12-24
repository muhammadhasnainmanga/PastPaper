import { build, loadEnv } from 'vite';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { pathToFileURL } from 'node:url';
import { refreshCatalog } from './refresh-catalog.mjs';

const SITE = 'https://pastpaper.hasnainmanga.dev';
const escape = (s) => String(s).replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const env = loadEnv('production', process.cwd(), '');
process.env.VITE_API_URL ||= env.VITE_API_URL || 'https://pastpaper-c9amhhdududhbcgw.eastasia-01.azurewebsites.net';
await refreshCatalog();
await import('./refresh-books.mjs');
await import('./refresh-notes.mjs');
await import('./refresh-quiz.mjs');
await build();
// Keep server build outside the public deployment directory.
await build({ build: { ssr: 'src/entry-server.jsx', outDir: '.prerender', emptyOutDir: true }, publicDir: false });
const { render, routes } = await import(pathToFileURL(resolve('.prerender/entry-server.js')).href);
const template = await readFile('dist/index.html', 'utf8');
function page({ html, seo }) {
  let output = template.replace(/<title>[\s\S]*?<\/title>/, `<title>${escape(seo.title)}</title>`)
    .replace(/\s*<meta (?:name="(?:description|robots|twitter:title|twitter:description)"|property="og:(?:title|description|url)")[^>]*>/g, '')
    .replace(/\s*<link rel="canonical"[^>]*>/g, '');
  const url = SITE + seo.path;
  const head = `<meta name="description" content="${escape(seo.description)}" />
<meta name="robots" content="${seo.noindex ? 'noindex, follow' : 'index, follow'}" />
<link rel="canonical" href="${escape(url)}" />
<meta property="og:title" content="${escape(seo.title)}" />
<meta property="og:description" content="${escape(seo.description)}" />
<meta property="og:url" content="${escape(url)}" />
<meta name="twitter:title" content="${escape(seo.title)}" />
<meta name="twitter:description" content="${escape(seo.description)}" />
${seo.structuredData ? `<script type="application/ld+json" id="page-schema">${JSON.stringify(seo.structuredData).replaceAll('<', '\\u003c')}</script>` : ''}
<style>#root .reveal--up{opacity:1;transform:none}#root .reveal--line>.reveal__inner{transform:none}</style>`;
  return output.replace('</head>', `${head}\n</head>`).replace('<div id="root"></div>', `<div id="root">${html}</div>`);
}
for (const route of [...routes, '/404']) {
  const file = resolve('dist', route === '/' ? 'index.html' : `${route.slice(1)}.html`);
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, page(render(route)));
}
// Keep the linked developer page available without placing it in the sitemap.
{
  const developer = render('/developer');
  await writeFile(resolve('dist/developer.html'), page({ ...developer, seo: { ...developer.seo, noindex: true } }));
}
// Client-side selection and query-driven routes need HTML entry points with
// Cloudflare's explicit 404-page routing.
for (const [path, title, description] of [
  ['/books', 'Books | PastPaper', 'Find Class 11 and 12 books.'],
  ['/papers/results', 'Past papers | PastPaper', 'Past papers for your selection.'],
  ['/notes/results', 'Notes | PastPaper', 'Find Class 11 and 12 notes.'],
  ['/quiz/play', 'MCQ practice session | PastPaper', 'Practise Karachi Board intermediate MCQs in friendly or exam mode.'],
]) {
  const file = resolve('dist', `${path.slice(1)}.html`);
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, page({ html: '', seo: { path, title, description, noindex: true } }));
}
const lastmod = new Date().toISOString().slice(0, 10);
await writeFile('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${routes.map((path) => `  <url><loc>${SITE}${path}</loc><lastmod>${lastmod}</lastmod></url>`).join('\n')}\n</urlset>\n`);
console.log(`Prerendered ${routes.length} indexable pages, utility routes and a 404 page.`);
