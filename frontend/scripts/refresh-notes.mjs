import { writeFile } from 'node:fs/promises';
import { noteSubjects, noteSelection } from '../src/seo/resourceRoutes.js';

const base = process.env.VITE_API_URL || 'https://pastpaper-c9amhhdududhbcgw.eastasia-01.azurewebsites.net';
const jobs = [11, 12].flatMap((level) => noteSubjects(level).flatMap((subject) => ['chapter', 'full'].map((type) => ({
  level, subject: subject.slug, stream: noteSelection(level, subject.slug).stream.id, type,
}))));
const snapshot = {};
for (let i = 0; i < jobs.length; i += 6) {
  await Promise.all(jobs.slice(i, i + 6).map(async ({ level, subject, stream, type }) => {
    try {
      const query = new URLSearchParams({ class: String(level), stream, subject, type });
      const response = await fetch(`${base}/api/notes?${query}`, { signal: AbortSignal.timeout(8000) });
      if (!response.ok) return;
      const data = await response.json();
      if (data.items?.length) snapshot[`${level}/${subject}/${type}`] = data.items;
    } catch { /* Notes may not have been published yet. */ }
  }));
}
await writeFile('src/data/notesSnapshot.json', `${JSON.stringify(Object.fromEntries(Object.entries(snapshot).sort(([a], [b]) => a.localeCompare(b))), null, 2)}\n`);
console.log(`Refreshed ${Object.keys(snapshot).length} note lists for prerendering.`);
