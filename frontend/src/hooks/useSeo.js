import { useContext, useEffect } from 'react';
import { SeoContext, SITE } from '../seo/context.js';

function tag(selector, create) {
    let el = document.head.querySelector(selector);
    if (!el) { el = create(); document.head.appendChild(el); }
    return el;
}
const meta = (attr, key) => tag(`meta[${attr}="${key}"]`, () => { const m = document.createElement('meta'); m.setAttribute(attr, key); return m; });

export function useSeo({ title, description, path = '/', noindex = false, structuredData = null }) {
    const collector = useContext(SeoContext);
    if (collector) collector.current = { title, description, path, noindex, structuredData };
    const json = structuredData ? JSON.stringify(structuredData) : '';
    useEffect(() => {
        const url = `${SITE}${path}`;
        document.title = title;
        meta('name', 'description').setAttribute('content', description);
        meta('property', 'og:title').setAttribute('content', title);
        meta('property', 'og:description').setAttribute('content', description);
        meta('property', 'og:url').setAttribute('content', url);
        meta('name', 'twitter:title').setAttribute('content', title);
        meta('name', 'twitter:description').setAttribute('content', description);
        tag('link[rel="canonical"]', () => { const l = document.createElement('link'); l.rel = 'canonical'; return l; }).setAttribute('href', url);
        meta('name', 'robots').setAttribute('content', noindex ? 'noindex, follow' : 'index, follow');
        let schema = document.getElementById('page-schema');
        if (json) {
            if (!schema) {
                schema = document.createElement('script');
                schema.id = 'page-schema';
                schema.type = 'application/ld+json';
                document.head.appendChild(schema);
            }
            schema.textContent = json;
        } else schema?.remove();
    }, [title, description, path, noindex, json]);
}
