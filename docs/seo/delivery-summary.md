# Delivery summary: page width and SEO, 2 December 2026

Status: **implemented locally**. Not released: `npm run deploy` hasn't been run. No Search Console or Bing action has been taken. Owner: Mithun.

## What changed

- **Page width (qray.dev's system).** qray.dev, measured at 375 to 1920px windows: `main` is `max-w-2xl` (672px) with 20px sides on phones and 32px from 640px, so content is 608px; paragraphs and project rows are `max-w-xl` (576px). This site now uses the same values: `--column: 608px` and `--measure: 576px` in `src/index.css`.
- **Search result text.** The home title is built from the profile's name and role. Descriptions are whole sentences, at least 120 characters, never cut mid-word. The CV description names the current role and earlier employers.
- **Structured data.** `ProfilePage` wraps the home page's Person. Case studies carry `SoftwareSourceCode` with their repository.
- **Sitemap.** Every `lastmod` is the page's real content date instead of the build date.
- **Markdown discovery.** There's a `.md` copy of all 13 pages plus `/sitemap.md`, linked from `robots.txt`, `sitemap.xml`, `llms.txt` and each page's `<link rel="alternate">`. The worker serves them as UTF-8 Markdown with a canonical header pointing at the HTML page. See `site-architecture.md`.
- **Fixed:** a stale `llms.txt` line ("one step a day").

Facts and inferences are kept apart in `action-plan.md`, where each action names its observation, file, check and rollback.

## Verified

- `npm run lint` and `npm run build` pass. The build fails if any page lacks a Markdown copy.
- Crawl of `dist/`: 13 indexable pages, unique titles, one H1 each, self canonicals, 404 `noindex`, no missing alt text, no orphans.
- Browser sweep of home, a post, a case study, the 404 and `/activity`, at 5 widths in both themes: no horizontal overflow, no console errors, and all four games load.

## Not verified

- **Live behaviour:** the `.md` content type and canonical headers are code-reviewed only, until a deploy or `npx wrangler dev`.
- **Demand:** no search-demand or first-party query data, so the query-to-page map is intent only.

## Open owner decisions

- **A-8:** `content/profile.md` now has `name: "mithun"`. Titles, Person schema and the Markdown copies use it, so the full name people search for isn't on the home page. Recommended: keep the full name in `name` and use a separate display field.
- **A-9:** `SITE_NAME` in `SEO.tsx` is still "Mithun Reddy".

## Coverage

All 27 suite skills screened (`orchestration-ledger.json`, validated): 12 completed and 15 not applicable, with a reason for each.
