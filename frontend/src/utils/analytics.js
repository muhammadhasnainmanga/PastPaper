// Click intent, not a claim that the PDF finished downloading. Keep enhanced
// measurement's page_view/file_download events separate from these events.
export function trackResource(event, resourceType, resourceId) {
  if (typeof window !== 'undefined' && window.location.hostname === 'pastpaper.hasnainmanga.dev') {
    window.gtag?.('event', event, { resource_type: resourceType, resource_id: String(resourceId), transport_type: 'beacon' });
  }
}
