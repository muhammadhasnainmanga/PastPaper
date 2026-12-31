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

export function trackLocal(event) {
  if (!trackerEndpoint) return;
  const body = JSON.stringify(event);
  if (navigator.sendBeacon?.(trackerEndpoint, new Blob([body], { type: 'text/plain' }))) return;
  fetch(trackerEndpoint, { method: 'POST', body, headers: { 'Content-Type': 'text/plain' }, keepalive: true }).catch(() => {});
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
