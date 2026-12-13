import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';
import { resolve } from 'node:path';

const sitemap = await readFile('dist/sitemap.xml', 'utf8');
const urls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
assert.equal(new Set(urls).size, urls.length, 'Sitemap must not contain duplicates');
const titles = new Set();
for (const url of urls) {
  const path = new URL(url).pathname;
  const html = await readFile(resolve('dist', path === '/' ? 'index.html' : `${path.slice(1)}.html`), 'utf8');
  assert.equal((html.match(/rel="canonical"/g) || []).length, 1, url);
  assert.ok(html.includes(`rel="canonical" href="${url}"`), `Canonical mismatch: ${url}`);
  assert.ok(!html.includes('noindex'), `Indexable page blocked: ${url}`);
  assert.equal((html.match(/<h1(?:\s|>)/g) || []).length, 1, `Expected one H1: ${url}`);
  const title = html.match(/<title>(.*?)<\/title>/)?.[1];
  assert.ok(title && !titles.has(title), `Missing or duplicate title: ${url}`);
  titles.add(title);
  for (const match of html.matchAll(/<script type="application\/ld\+json" id="page-schema">(.*?)<\/script>/g)) JSON.parse(match[1]);
  for (const match of html.matchAll(/href="(\/[^"]*)"/g)) {
    const target = new URL(match[1].replaceAll('&amp;', '&'), url).pathname;
    if (target.startsWith('/assets/') || /\.[a-z0-9]+$/i.test(target)) await access(resolve('dist', target.slice(1)));
    else await access(resolve('dist', target === '/' ? 'index.html' : `${target.slice(1)}.html`));
  }
  if (/class-\d+\//.test(path)) assert.match(html, /href="https:\/\/[^\"]+\/api\/papers\/[^\"]+\/file"/, `Subject page missing PDF links: ${url}`);
}
for (const path of ['papers/results', 'quiz/play', '404']) {
  const html = await readFile(`dist/${path}.html`, 'utf8');
  assert.match(html, /name="robots" content="noindex, follow"/);
  assert.ok(!urls.some((u) => new URL(u).pathname === `/${path}`));
}
console.log(`SEO checks passed for ${urls.length} sitemap pages: unique titles, canonicals, H1s, structured data, internal links and PDF links. Utility pages are noindex.`);
