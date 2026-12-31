const VISITOR_KEY = 'pastpaper:tracker-visitor-v1';
const SESSION_KEY = 'pastpaper:tracker-session-v1';
const SESSION_TIMEOUT_MS = 30 * 60 * 1000;
let memoryVisitorId;
let memorySession = { id: '', lastSeen: 0 };

function newId() {
  if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID();
  const hex = Array.from(globalThis.crypto?.getRandomValues?.(new Uint8Array(16)) || Array.from({ length: 16 }, () => Math.floor(Math.random() * 256)))
    .map(value => value.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

function deviceType() {
  const ua = navigator.userAgent || '';
  if (/ipad|tablet|playbook|silk/i.test(ua)) return 'tablet';
  if (navigator.userAgentData?.mobile || /iphone|ipod|android.*mobile|windows phone/i.test(ua)) return 'mobile';
  return ua ? 'desktop' : 'unknown';
}

function trackingContext() {
  const now = Date.now();
  let visitorId = memoryVisitorId;
  let session = memorySession;
  try {
    visitorId = localStorage.getItem(VISITOR_KEY) || visitorId || newId();
    localStorage.setItem(VISITOR_KEY, visitorId);
    const saved = JSON.parse(localStorage.getItem(SESSION_KEY) || 'null');
    if (saved?.id && Number.isFinite(saved.lastSeen) && now - saved.lastSeen < SESSION_TIMEOUT_MS) session = saved;
    else session = { id: newId(), lastSeen: now };
    session.lastSeen = now;
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  } catch {
    if (!visitorId) visitorId = newId();
    if (!session.id || now - session.lastSeen >= SESSION_TIMEOUT_MS) session = { id: newId(), lastSeen: now };
    session.lastSeen = now;
  }
  memoryVisitorId = visitorId;
  memorySession = session;
  return { visitorId, sessionId: session.id, deviceType: deviceType() };
}

export function trackLocal(event) {
  if (!trackerEndpoint) return;
  const body = JSON.stringify({ ...event, ...trackingContext() });
  fetch(trackerEndpoint, { method: 'POST', mode: 'cors', body, headers: { 'Content-Type': 'text/plain' }, keepalive: true }).catch(() => {});
}

// Click intent, not a claim that the PDF finished downloading. Keep enhanced
// measurement's page_view/file_download events separate from these events.
export function trackResource(event, resourceType, resourceId) {
  if (typeof window !== 'undefined' && window.location.hostname === 'pastpaper.hasnainmanga.dev') {
    window.gtag?.('event', event, { resource_type: resourceType, resource_id: String(resourceId), transport_type: 'beacon' });
  }
  trackLocal({ type: event === 'resource_open' ? 'resource_open' : 'resource_download', resourceType, resourceId });
}

const trackerEndpoint = import.meta.env.VITE_TRACKER_ENDPOINT ||
  (typeof window !== 'undefined' && window.location.hostname === 'pastpaper.hasnainmanga.dev'
    ? 'https://tracker-h4dchebycjdhguf7.eastasia-01.azurewebsites.net/api/events'
    : typeof window !== 'undefined' && ['localhost', '127.0.0.1'].includes(window.location.hostname)
      ? 'http://127.0.0.1:4317/api/events' : null);

export function trackLoadFailure(resourceType, failureCode) {
  trackLocal({ type: 'load_failure', resourceType, resourceId: String(failureCode).replace(/[^a-z0-9_-]/gi, '_').slice(0, 80) });
}

export async function trackedApiFetch(url, options, resourceType, endpoint) {
  try {
    const response = await fetch(url, options);
    if (!response.ok) trackLoadFailure(resourceType, `${endpoint}_http_${response.status}`);
    return response;
  } catch (error) {
    if (error?.name !== 'AbortError') trackLoadFailure(resourceType, `${endpoint}_network`);
    throw error;
  }
}

export function installLocalLinkTracking() {
  if (!trackerEndpoint) return () => {};
  const onClick = event => {
    const link = event.target.closest?.('a[href]');
    if (!link) return;
    const href = link.href;
    const note = href.match(/\/notes\/([a-zA-Z0-9_-]+)\/(file|download)(?:[?#]|$)/);
    if (note) return trackLocal({ type: note[2] === 'file' ? 'resource_open' : 'resource_download', resourceType: 'note', resourceId: note[1] });
    if (href.includes('chat.whatsapp.com/')) return trackLocal({ type: 'group_click' });
    let profile = null;
    if (href.includes('linkedin.com/')) profile = 'LinkedIn';
    else if (href.includes('github.com/')) profile = 'GitHub';
    else if (href.includes('wa.me/')) profile = 'WhatsApp';
    else if (href.includes('leetcode.com/')) profile = 'LeetCode';
    else if (href.includes('codeforces.com/')) profile = 'Codeforces';
    else if (href.includes('hackerrank.com/')) profile = 'HackerRank';
    if (profile) trackLocal({ type: 'profile_click', profile });
  };
  document.addEventListener('click', onClick, { capture: true, passive: true });
  return () => document.removeEventListener('click', onClick, true);
}
