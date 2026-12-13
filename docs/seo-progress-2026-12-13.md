# SEO implementation and growth plan — 13 December 2026

## Student experience

The main journey stays **home CTA → existing filter → paper results → PDF**. Class-specific URLs open that same filter with the class selected. Subject URLs reuse the original paper-results component, including year, paper-type and original-paper controls. Removed the added advice paragraphs, extra subject grids and promotional sections. There is no hidden keyword copy or crawler-only page.

## Technical changes

- 25 sitemap URLs: five existing main pages, two class filters and 18 class/subject pages generated from available papers.
- Build-time HTML rendering makes titles, descriptions, canonical links and the actual paper links available before JavaScript runs. The browser uses the same components.
- Individual subject titles identify class, subject and Karachi Board/BIEK. Descriptions incorporate XI/XII, HSC I/II and first/second-year terminology without creating duplicate pages for every spelling.
- Home retains Sindh Board terminology but describes the actual Karachi Board scope. WebSite structured data identifies the independent site.
- Query variations canonicalize to their base page. Legacy query-based results and quiz sessions are noindex; they remain usable. Unknown URLs have a dedicated noindex 404 page.
- Sitemap is generated from routes on every build; no invented modification dates or pages claiming unavailable papers.
- Public API catalog refresh fails the build if requests fail, so it cannot publish an empty archive. Subject pages can retain a matching build snapshot if a live refresh fails.
- Cloudflare build output explicitly configures clean HTML URLs and real 404 responses instead of the previous homepage SPA fallback.
- Existing GA4 tag reused; local previews do not initialize analytics. Added paper/book open and download-click events. Opens measure intent, not proof of a completed download or reading.

## Google setup completed

- Verified access to the site's Search Console URL-prefix property using existing DNS ownership.
- Linked that property to the existing GA4 web stream.
- Registered `resource_open` as a GA4 key event, once per session, with no default monetary value.
- Resubmitted the live sitemap successfully on Dec 13. Search Console now reports 25 discovered pages, up from four. Discovery is not the same as indexing.
- Homepage indexing request accepted: Google added it to its priority crawl queue.
- Search Console Queries and Google organic search traffic reports are accessible in GA4. The newly linked report had no data yet.

No additional Tag Manager container is needed for this setup. Creating duplicate tags would complicate measurement.

## Baseline observed

The supplied Dec 5–11 screenshots show 23 active users, 171 views and 343 events, with zero recorded key events. There were 19 users in Pakistan and 18 in Karachi. Session sources included 20 direct, 13 Reddit and one Facebook. Direct traffic can include unattributed visits; it is not necessarily typed/bookmarked traffic. This is a small sample.

Search Console showed four total clicks in its overview (not the same confirmed seven-day period). Its indexing report, last updated Dec 7, showed two indexed pages and two crawled but currently not indexed: the homepage and `/quiz`. Being crawlable does not guarantee indexing.

## Validation

Production build and automated SEO checks pass for all 25 sitemap pages: unique titles, matching canonicals, one H1, valid included JSON-LD, local link targets and paper links. Utility routes are noindex. Cloudflare deployment dry-run validates 102 assets. Browser checks verify subject navigation, return to the filter, filter submission, year selection and paper-type selection. Local preview API requests are restricted by the backend's origin policy; the matching catalog fallback works. Live verification confirms all 25 sitemap URLs return HTTP 200 with the correct canonical and rendered HTML; all 18 subject pages contain PDF links. Unknown URLs return HTTP 404, trailing slashes redirect to their canonical form, and legacy query results remain accessible. Live browser checks confirm filter submission and original-paper API results.

An additional dependency audit reports existing React Router advisories whose recommended fix is a major-version upgrade. This needs a separate compatibility-tested maintenance change; the SEO work does not claim to resolve them.

## Deployment and remaining checks

Published commit `2f0f991` to the existing main branch and Cloudflare Worker. Cloudflare build `9fab7943-773d-4a96-aa25-444609660948` completed successfully; deployed version `17d993b0-46b5-45ef-a1e3-518aad4e0d95`. The existing build now uses Node 24 (required by the deployment tooling) and `npm run deploy`. No paid services were added.

The `resource_open` event is implemented and registered as a key event, but end-to-end receipt was not confirmed in GA4 Realtime during the check. Verify its arrival after normal student usage; do not count it as a verified conversion pipeline yet. Search indexing and ranking outcomes also remain pending Google processing.

## What to do next

### First two weeks

1. Check Search Console's sitemap and inspect the homepage plus representative Class 11/12 subject pages. Request indexing once where appropriate; repeated submissions do not force rankings.
2. Check weekly that Google can fetch pages, has chosen the intended canonical, and is discovering subject URLs. Compare Google Search clicks, impressions, queries and landing pages with GA4 organic sessions and resource-open key events.
3. Confirm real student opens arrive as `resource_open`. Do not interpret test clicks or one successful event as growth.
4. Fill genuine gaps in popular subjects and years. Do not claim 2026 papers until those PDFs are available and correctly labelled. Rebuild after catalog additions so HTML and sitemap stay current.

### Weeks 3–6

1. Use actual Search Console queries to refine titles/descriptions for relevant pages with impressions but few clicks. Judge comparable periods and account for exam season.
2. Prioritize complete, legible paper sets, correct examination-group labels and working mobile downloads. This is the product advantage to promote.
3. Ask a small number of Karachi intermediate teachers/coaching centres to review the tool and share it if useful. Seek genuine resource-list links, not purchased backlink bundles.
4. Share short demonstrations in relevant Facebook groups or WhatsApp class groups only where administrators permit resources. Select groups specifically for BIEK intermediate students; a matric group is a different audience. Continue helpful Reddit replies when a student asks for exactly these resources rather than repeating promotional posts.
5. Contact relevant education YouTube creators about a useful resource link in a video description. A 15–30 second filter-to-PDF walkthrough is more persuasive than an SEO claim.

### Weeks 7–12

1. Compare rolling 28-day periods for organic impressions, clicks, engaged visits and resource-open sessions. At this traffic level, avoid conclusions from daily percentage swings.
2. Improve subjects that already gain impressions before adding many new pages. Expand only for genuinely distinct available resources; do not create separate near-identical XI, 11th, HSC I and first-year pages.
3. Review mobile performance, broken files and indexing exclusions. Keep the simple interface; add help only when student feedback shows a real need.
4. Maintain a predictable update routine around new papers and exam dates, with official BIEK sources for time-sensitive announcements.

## Tracking outreach

Use a separate tagged filter link per channel, for example:

`https://pastpaper.hasnainmanga.dev/papers?class=11&utm_source=teacher_partner&utm_medium=referral&utm_campaign=biek_revision`

For social posts use `utm_medium=social` and an accurate source. Do not put student names or other personal information into URLs. No outreach messages or public posts were sent as part of this work.

## Expectations and references

The first objective is discovery and correct indexing, then relevant impressions and useful student visits. No ranking position, traffic number or indexing date is guaranteed. Google says changes can take from hours to months, and suggests allowing weeks to assess their effect: [SEO Starter Guide](https://developers.google.com/search/docs/fundamentals/seo-starter-guide).

Pre-rendering, real crawlable links, consistent canonical metadata and meaningful HTTP statuses follow [Google's JavaScript SEO guidance](https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics). See also [requesting recrawls](https://developers.google.com/search/docs/crawling-indexing/ask-google-to-recrawl) and [GA4–Search Console linking](https://support.google.com/analytics/answer/10737381).
