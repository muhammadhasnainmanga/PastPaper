import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom/server.js';
import App from './App.jsx';
import { SeoContext } from './seo/context.js';
import { catalog, classPath, subjectPath } from './seo/catalog.js';

export const routes = ['/', '/papers', '/books', '/quiz', '/developer', ...[11,12].map(classPath), ...catalog.subjects.map((s) => subjectPath(s.classLevel, s.slug))];
export function render(path) {
  const collector = { current: null };
  const html = renderToString(<SeoContext.Provider value={collector}><StaticRouter location={path}><App /></StaticRouter></SeoContext.Provider>);
  if (!collector.current) throw new Error(`Missing SEO metadata: ${path}`);
  return { html, seo: collector.current };
}
