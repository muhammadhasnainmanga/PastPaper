import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';
import { resolve } from 'node:path';

const sitemap = await readFile('dist/sitemap.xml', 'utf8');
const catalog = JSON.parse(await readFile('src/data/paperCatalog.json', 'utf8'));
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
  if (path === '/') {
    assert.match(html, /Explore PastPaper/);
    assert.ok(!html.includes('class="container faq"'), 'Homepage must not show FAQs');
    for (const subject of catalog.subjects) {
      const href = `/papers/class-${subject.classLevel}/${subject.slug}`;
      assert.equal(html.split(`href="${href}"`).length - 1, 1, `Explore link missing or duplicated: ${href}`);
    }
  } else if (['/papers', '/notes', '/quiz', '/papers/class-11', '/papers/class-12', '/books/class-11', '/books/class-12'].includes(path) || /^\/quiz\/class-(11|12)\/[a-z-]+$/.test(path)) {
    const expectedFaqs = path === '/notes' || path.startsWith('/books/') ? 8 : 4;
    assert.equal((html.match(/class="faq__item"/g) || []).length, expectedFaqs, `Expected ${expectedFaqs} prerendered FAQs: ${url}`);
    assert.ok(!html.includes('Explore PastPaper'), `Explore should only appear on homepage: ${url}`);
  } else if (/\/papers\/class-\d+\//.test(path)) {
    assert.ok(!html.includes('class="container faq"'), `Paper display page must not show FAQs: ${url}`);
  }
  const subject = catalog.subjects.find((item) => path === `/papers/class-${item.classLevel}/${item.slug}`);
  if (subject) {
    const years = [...new Set(subject.papers.map((paper) => paper.year))].sort((a, b) => a - b);
    assert.ok(title.includes(`${years[0]}–${years.at(-1)}`), `Wrong title years: ${url}`);
  }
  if (path === '/books/class-12') {
    assert.match(html, /<h3 class="bcard__title">Physics<\/h3>/, 'Class 12 book names must be prerendered');
  }
  if (path === '/notes/class-12/botany') {
    assert.match(title, /Class 12 Botany Notes/);
  }
  if (path === '/quiz/class-12/physics') {
    assert.match(title, /Class 12 Physics MCQs/);
  }
  for (const match of html.matchAll(/<script type="application\/ld\+json" id="page-schema">(.*?)<\/script>/g)) JSON.parse(match[1]);
  for (const match of html.matchAll(/href="(\/[^"]*)"/g)) {
    const target = new URL(match[1].replaceAll('&amp;', '&'), url).pathname;
    if (target.startsWith('/assets/') || /\.[a-z0-9]+$/i.test(target)) await access(resolve('dist', target.slice(1)));
    else await access(resolve('dist', target === '/' ? 'index.html' : `${target.slice(1)}.html`));
  }
  if (/^\/papers\/class-\d+\//.test(path)) assert.match(html, /href="https:\/\/[^\"]+\/api\/papers\/[^\"]+\/file"/, `Subject page missing PDF links: ${url}`);
}
for (const path of ['books', 'papers/results', 'notes/results', 'quiz/play', 'developer', '404']) {
  const html = await readFile(`dist/${path}.html`, 'utf8');
  assert.match(html, /name="robots" content="noindex, follow"/);
  assert.ok(!urls.some((u) => new URL(u).pathname === `/${path}`));
}
console.log(`SEO checks passed for ${urls.length} sitemap pages: unique titles, canonicals, H1s, structured data, internal links and PDF links. Utility pages are noindex.`);
