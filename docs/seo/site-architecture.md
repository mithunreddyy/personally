# Site architecture and navigation map: mithun.fyi

Status: completed (local build). Evidence date: 2 December 2026. Owner: site owner (Mithun).

## Scope

- Domain: `https://mithun.fyi` (www redirects to the bare domain in `worker/index.ts`). GitHub Pages backup out of scope.
- Inventory: every HTML file the production build writes to `dist/` (`npm run build`), crawled from the files themselves, so the graph is the one crawlers receive without running JavaScript.
- Not covered: live server responses, third-party links, the `/api/*` endpoints (JSON, not pages).

## Graph (observed)

13 indexable pages and one 404.

| Page | Template | Inbound internal links | Click depth from home |
| --- | --- | --- | --- |
| `/` | home | 13 (header on every page) | 0 |
| `/cv`, `/activity` | single | 13 each (header) | 1 |
| `/work/{sieve, stepboard, dropster, nook}` | case study | 4 each (home list, other case studies) | 1 |
| `/blog/{6 posts}` | post | 6 each (home list, other posts) | 1 |
| `/404` | not found | 0 (by design) | n/a |

- **Orphans:** none. Every indexable page is linked from the home page's lists or the header.
- **Depth:** everything is one click from home. A 13-page site needs no hubs, so no `/work` or `/blog` index page is proposed; the home sections (`#projects`, `#blog`) are the hubs, and the header links to them.
- **Duplicates and collisions:** none found. Each page has one self-referencing canonical, titles are unique, and Cloudflare serves `/cv` for `cv.html` with no trailing-slash twin.
- **Dead links:** none among internal links in the built HTML.
- **Index control:** the 404 is `noindex, follow` and carries no canonical; drafts (`draft: true`) and unpublished posts get no page, no sitemap entry and no Markdown copy.

## Query families and the page that owns each

No Search Console or keyword-volume data was available, so this maps intent to pages. It doesn't estimate demand.

| Query family | Owning page | Notes |
| --- | --- | --- |
| The owner's name ("Mithun Reddy", "Mithun Reddy Sudireddy", "mithun.fyi") | `/` | Title, ProfilePage and Person schema. Depends on the `name` in `content/profile.md` (see the action plan, A-8). |
| Name + CV / resume / experience | `/cv` | Description names the current role and earlier employers. |
| Each project name ("sieve claude code", "stepboard workflow", "dropster macos", "nook window tiling") | `/work/{id}` | One page per project, SoftwareSourceCode schema with the repository. |
| Each post's topic (MCP statelessness, diffusion language models, `corner-shape`, view transitions, post-quantum TLS, WebGPU) | `/blog/{slug}` | Head terms here are high-volume and competitive. The near-term track is the specific angle each post takes. Leading on the head terms needs authority work that is outside this pass. |
| GitHub activity | `/activity` | Low search intent; kept indexable because it's real content. |

No two pages compete for the same family.

## Navigation map for readers and language models

```
robots.txt  ──(comment)──►  /sitemap.md, /llms.txt
sitemap.xml ──(comment)──►  /sitemap.md
/llms.txt   ──►  every page's HTML address, each followed by its Markdown copy
/sitemap.md ──►  /index.md, /cv.md, /activity.md, /work/*.md, /blog/*.md
every HTML page ──<link rel="alternate" type="text/markdown">──► its own .md copy
```

- Each copy lives at the page's own address with `.md` on the end, so the direct destination is predictable and goes through no HTML navigation.
- Copies are built in the same run as the HTML from the same content files (`src/entry-server.tsx`, `markdownPages()`), and the build fails if any page lacks one.
- The worker serves them as `text/markdown; charset=utf-8` with a `Link: rel="canonical"` header pointing at the HTML page, so search engines treat page and copy as one page.

These are publisher-chosen discovery aids. They are not a crawler requirement, and nothing here shows that any engine reads or cites them.

## Findings

| ID | Finding | Severity | Status |
| --- | --- | --- | --- |
| AR-1 | No orphan, dead-link, duplicate-route or canonical conflict | n/a | verified |
| AR-2 | No machine-readable path from the native entry points to plain-text copies of the content | minor | fixed (navigation map above) |
| AR-3 | Case studies and posts don't link to each other across types (a post never links a related project) | minor | backlog: an editorial choice per post, not a template link |

## Verification and rollback

- Verify: `npm run build`, then rerun the crawl in the action plan's acceptance map.
- Roll back: revert `markdownPages`/`sitemapMd` in `src/entry-server.tsx`, the Markdown block in `scripts/prerender.mjs`, the `.md` branch in `worker/index.ts`, and the comments in `public/robots.txt` and `vite-plugin-sitemap.ts`.
