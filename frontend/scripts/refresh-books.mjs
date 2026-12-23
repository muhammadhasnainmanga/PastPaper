import { writeFile } from 'node:fs/promises';

const base = process.env.VITE_API_URL || 'https://pastpaper-c9amhhdududhbcgw.eastasia-01.azurewebsites.net';
const snapshot = {};
try {
  for (const level of [11, 12]) {
    const response = await fetch(`${base}/api/books?class=${level}`, { signal: AbortSignal.timeout(15000) });
    if (!response.ok) throw new Error(`Class ${level}: ${response.status}`);
    const data = await response.json();
    snapshot[level] = data.items;
  }
  await writeFile('src/data/booksSnapshot.json', `${JSON.stringify(snapshot, null, 2)}\n`);
  console.log('Refreshed book catalog snapshot for prerendering.');
} catch (error) {
  console.warn(`Keeping existing book snapshot: ${error.message}`);
}
