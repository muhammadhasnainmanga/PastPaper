import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router';
import App from './App.jsx';
import { SeoContext } from './seo/context.js';
import { catalog, classPath, subjectPath } from './seo/catalog.js';
import { noteSubjects, notesPath, booksPath, quizPath } from './seo/resourceRoutes.js';

const subjectRoutes = [11, 12].flatMap((level) => noteSubjects(level).flatMap((subject) => [
  notesPath(level, subject.slug), notesPath(level, subject.slug, 'full'), quizPath(level, subject.slug),
]));
export const routes = ['/', '/papers', '/notes', '/quiz', ...[11,12].flatMap((level) => [classPath(level), booksPath(level)]),
  ...catalog.subjects.map((s) => subjectPath(s.classLevel, s.slug)), ...subjectRoutes];
export function render(path) {
  const collector = { current: null };
  const html = renderToString(<SeoContext.Provider value={collector}><StaticRouter location={path}><App /></StaticRouter></SeoContext.Provider>);
  if (!collector.current) throw new Error(`Missing SEO metadata: ${path}`);
  return { html, seo: collector.current };
}
