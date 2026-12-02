# SEO action plan: mithun.fyi

Status: **provisional**. These actions come from a crawl of the local production build, not from a validated SEO Findings bundle with raw captures, so the suite's formal `action-plan.json` was not written. Approval: implementation authorised by the owner on 2 December 2026; release (deploy) and any Search Console or Bing action are **not** authorised. No ranking, traffic or citation result is promised.

Evidence: `dist/` from `npm run build` on 2 December 2026, crawled for title, description, canonical, robots, H1, JSON-LD, image alt text and internal links on all 14 HTML files.

## Actions

| ID | Observation | Change | Owner | Status |
| --- | --- | --- | --- | --- |
| A-1 | Home title was "Mithun Reddy" (12 characters), with no role | Title is now built from `content/profile.md`: name and role (`src/App.tsx`) | Engineering | implemented locally |
| A-2 | Every sitemap `lastmod` was the build date, so the dates said nothing | `lastmod` comes from each page's own date: post or project date, the CV's `updated`, the activity check date, and for home the newest listed item. Pages with no date leave it out (`vite-plugin-sitemap.ts`) | Engineering | implemented locally |
| A-3 | Case-study and post descriptions ran to 175–249 characters and were cut off mid-sentence in results | Descriptions are trimmed to whole sentences, at least 120 characters (`metaDescription` in `src/components/SEO.tsx`). The page copy is unchanged | Engineering | implemented locally |
| A-4 | Case studies had no structured data | `SoftwareSourceCode` with the GitHub repository, or `CreativeWork` when there's no public repository, built from the page's own frontmatter (`src/components/ProjectView.tsx`) | Engineering | implemented locally |
| A-5 | The home page's Person and WebSite data weren't tied to a profile page | Added `ProfilePage` with the Person as `mainEntity` (`src/components/SEO.tsx`) | Engineering | implemented locally |
| A-6 | The CV description was 45 characters | It names the current role and earlier employers from `content/experience/` (`src/components/CvView.tsx`) | Engineering | implemented locally |
| A-7 | `llms.txt` described `/activity` as "one step a day", left over from the walker version | It now says "one square a day, and the latest public pushes" (`src/entry-server.tsx`) | Engineering | implemented locally |
| A-8 | `content/profile.md` is being edited: `name` is now "mithun" and `role` "ai and data Engineer". Titles, Person schema and the Markdown copies all read these fields, so the name people search for ("Mithun Reddy Sudireddy") is no longer on the page that should own it | **Owner decision.** Recommended: keep the full legal name in `name` and use a separate display field for the lowercase brand | Owner | open |
| A-9 | `SITE_NAME` is hard-coded "Mithun Reddy" in `SEO.tsx`, so title suffixes and `og:site_name` stay "Mithun Reddy" whatever the profile says | Follows A-8: once the name is decided, derive `SITE_NAME` from the profile or keep it as the brand on purpose | Owner, then engineering | open |
| A-10 | Owner-required Markdown discovery: no plain-text copy of pages | `/sitemap.md`, a `.md` copy of all 13 pages, discovery comments in `robots.txt` and `sitemap.xml`, two navigation sentences in `llms.txt`, `rel="alternate"` links, and worker delivery as UTF-8 Markdown with a canonical `Link` header | Engineering | implemented locally |
| A-11 | Page width differed from qray.dev's | `--column: 608px` inside a 672px frame, prose at 576px, sides 20px on phones and 32px from 640px (`src/index.css`) | Design | implemented locally |

## Declined or deferred

- **Capitalising post and project titles.** They're lowercase by design. That's a brand choice, and no evidence shows it hurts.
- **`VideoObject` for the case-study films.** They're short demos inside articles, not watch pages. Revisit only if video results become a goal.
- **`/work` and `/blog` index pages.** Not needed at 13 pages, since everything is one click from home.
- **Backlinks, AI-answer monitoring, Search Console baselines.** Out of scope, and there's no access to the data.

## Acceptance map

| Action | Check | Result on 2 Dec 2026 |
| --- | --- | --- |
| A-1, A-6 | Titles and descriptions in each built page's `<head>` | Pass: unique titles; descriptions 100–197 characters, whole sentences |
| A-2 | `dist/sitemap.xml`: every `lastmod` matches a content date | Pass: home 2026-11-30, CV 2026-10-26, posts and projects their own dates |
| A-4, A-5 | JSON-LD types per page | Pass: home `ProfilePage, Person, WebSite`; 4 case studies `SoftwareSourceCode`; 6 posts `BlogPosting` |
| A-10 | Every indexable route has a `.md` file; the build fails otherwise | Pass: 13 copies + `sitemap.md`; no drafts or unpublished posts present |
| A-10 | Worker sets `text/markdown; charset=utf-8` and the canonical header | Code-reviewed only. Needs `npx wrangler dev` or a deploy to observe |
| A-11 | Content width at 375/768/1024/1280/1920 | Pass: 335/608/608/608/608px, no horizontal overflow, no console errors |

## Rollback

Each action is a source change in a named file. Revert that file's hunk and rebuild. Nothing touches an external service.

## Next destination

1. Owner: decide A-8 and A-9.
2. Owner: run `npm run deploy` (release is a separate approval).
3. After release: verify live `.md` delivery and headers, then submit the sitemap in Search Console (a separate provider action).
