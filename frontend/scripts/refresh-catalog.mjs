import { writeFile } from 'node:fs/promises';
import { loadEnv } from 'vite';
import { STREAMS, slug } from '../src/data/streams.js';

export async function refreshCatalog() {
  const env = loadEnv('production', process.cwd(), '');
  const root = (process.env.VITE_API_URL || env.VITE_API_URL || 'https://pastpaper-c9amhhdududhbcgw.eastasia-01.azurewebsites.net').replace(/\/+$/, '');
  const api = root.endsWith('/api') ? root : `${root}/api`;
  const subjects = new Map();
  // Six public read-only catalog requests. Never publish an empty or partial
  // snapshot if a backend request fails; retain the previous deployment instead.
  const requests = [11,12].flatMap((classLevel) => STREAMS.map((stream) => ({ classLevel, stream })));
  const results = await Promise.all(requests.map(async ({ classLevel, stream }) => {
    const response = await fetch(`${api}/papers?class=${classLevel}&stream=${stream.id}`, { signal: AbortSignal.timeout(60000) });
    if (!response.ok) throw new Error(`Catalog request failed: ${response.status}, class ${classLevel}, ${stream.id}`);
    const data = await response.json();
    if (!Array.isArray(data.items)) throw new Error('Invalid catalog response');
    return { classLevel, stream, items: data.items };
  }));
  for (const { classLevel, stream, items } of results) {
    for (const item of items) {
      const name = stream.subjects[classLevel].find((n) => slug(n) === item.subject);
      if (!name || !Object.values(item.files).some(Boolean)) continue;
      const key = `${classLevel}/${item.subject}`;
      if (!subjects.has(key)) subjects.set(key, { classLevel, slug: item.subject, name, stream: stream.id, papers: [] });
      const subject = subjects.get(key);
      if (subject.papers.some((p) => p.year === item.year && p.group?.slug === item.group?.slug)) continue;
      const files = Object.fromEntries(Object.entries(item.files).map(([type, f]) => [type, f ? { id: f.id, size: f.size, url: `${api}/papers/${encodeURIComponent(f.id)}/file` } : null]));
      subject.papers.push({ year: item.year, group: item.group, files });
    }
  }
  for (const level of [11,12]) if (![...subjects.values()].some((s) => s.classLevel === level)) throw new Error(`Empty class ${level} catalog; aborting build`);
  const catalog = { subjects: [...subjects.values()].sort((a,b) => a.classLevel-b.classLevel || a.name.localeCompare(b.name)) };
  catalog.subjects.forEach((s) => s.papers.sort((a,b) => b.year-a.year || (a.group?.slug || '').localeCompare(b.group?.slug || '')));
  await writeFile(new URL('../src/data/paperCatalog.json', import.meta.url), JSON.stringify(catalog, null, 2) + '\n');
  console.log(`Refreshed ${catalog.subjects.length} subject catalogs from the public API.`);
}
