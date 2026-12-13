import { createContext } from 'react';

// A request-local collector lets the static build use the exact page metadata
// used by client-side navigation, without maintaining a second list of titles.
export const SeoContext = createContext(null);
export const SITE = 'https://pastpaper.hasnainmanga.dev';
