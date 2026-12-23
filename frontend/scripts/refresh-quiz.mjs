import { writeFile } from 'node:fs/promises';

const base = process.env.VITE_API_URL || 'https://pastpaper-c9amhhdududhbcgw.eastasia-01.azurewebsites.net';
const snapshot = { subjects: {}, sets: {} };
try {
  for (const level of [11, 12]) {
    const response = await fetch(`${base}/api/quiz/subjects?class=${level}`, { signal: AbortSignal.timeout(12000) });
    if (!response.ok) throw new Error(`Class ${level}: ${response.status}`);
    snapshot.subjects[level] = (await response.json()).items;
  }
  const jobs = [11, 12].flatMap((level) => snapshot.subjects[level].map((subject) => ({ level, slug: subject.slug })));
  for (let i = 0; i < jobs.length; i += 6) {
    await Promise.all(jobs.slice(i, i + 6).map(async ({ level, slug }) => {
      const response = await fetch(`${base}/api/quiz/sets?class=${level}&subject=${slug}`, { signal: AbortSignal.timeout(12000) });
      if (!response.ok) throw new Error(`Class ${level} ${slug}: ${response.status}`);
      snapshot.sets[`${level}/${slug}`] = (await response.json()).items;
    }));
  }
  snapshot.sets = Object.fromEntries(Object.entries(snapshot.sets).sort(([a], [b]) => a.localeCompare(b)));
  await writeFile('src/data/quizSnapshot.json', `${JSON.stringify(snapshot, null, 2)}\n`);
  console.log('Refreshed quiz subjects and sets for prerendering.');
} catch (error) {
  console.warn(`Keeping existing quiz snapshot: ${error.message}`);
}
