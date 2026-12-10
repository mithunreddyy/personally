# CLAUDE.md

Personal portfolio for Mithun Reddy: case studies, an editorial blog, and a live availability status. Stack: React 19, Vite, TypeScript, Tailwind CSS v4, Motion, Markdown content files, GitHub Pages.

## Commands

- `npm run dev`: dev server on port 3000
- `npm run build`: production build, then `build/scripts/prerender.mjs` renders every route to its own HTML file (with its head tags), a real `404.html`, `llms.txt`, and the service worker `sw.js` from `build/scripts/sw.template.js`
- `npm run lint`: type check (`tsc --noEmit`)
- `npm test`: smoke test of the built `dist/` (run `npm run build` first); `.github/workflows/ci.yml` runs lint, build and test on every push
- Deploy: `npm run deploy` builds and publishes to https://mithun.fyi as a Cloudflare Worker with static assets (`wrangler.jsonc`, `worker/index.ts` sends www to the bare domain). Run `npx wrangler login` once first. GitHub Pages backup publishes to https://mithunreddyy.github.io/Portfolio/. Production builds use `import.meta.env.BASE_URL` to reference public assets.

No forms or environment variables. The worker serves `/api/github` (when each public repo was last pushed, edge-cached for 30 minutes, for the project rows); it only works under the worker (`npx wrangler dev` locally, after a build), and `npm run dev` and the GitHub Pages backup quietly go without it. The site no longer shows a visit count, but the `VisitCounter` Durable Object and `/api/visits` are still deployed with their stored total and last city; removing them deletes that data, so it needs the owner's go-ahead.

## Layout

- `src/app/` (App, Shell, footer, command palette), `src/features/` (home, projects, writing, cv, stack, activity, play: each owns its views and helpers), `src/shared/` (SEO, List, theme, hooks used by more than one feature)
- `content/`: all site content as Markdown with frontmatter (`profile.md`, `skills.md`, `experience/`, `projects/`, `blog/`). Edit these to change details.
- `src/lib/content.ts`: parses `content/` at build time; `src/constants.ts` re-exports it
- `src/index.css` imports `src/styles/*.css` in cascade order: `tokens.css` holds the Tailwind `@theme` tokens, the rest are one file per area

## Design

- Direction lives in `DESIGN.md`. Read it before any UI, copy, or layout work.
- Colors, fonts, and radii come from the `@theme` tokens in `src/index.css`. Do not hardcode new colors.
- Dark (warm brown-black `#17130F`, the Tiles ground) is the default. Colours are retro print sets from `src/lib/palette.ts`: every page picks new ones on every load (a designed look is the fallback), both, inlined into `<head>` by `build/plugins/palette.ts`. Light is a working toggle via `data-theme="light"`. Test both.

<!-- antislop:start -->
## antislop
For UI, copy, people, mobile layout, or code comments work, use the `antislop` skill (core) together with the matching skill:
- UI / visual: `antislop-ui`
- Copy & text: `antislop-copywriting`
- People: `antislop-human`
- Mobile / responsive: `antislop-layoutmobile`
- Code comments: `antislop-code`

Read `DESIGN.md` for direction first. Then apply the core filter.
Before the first antislop edit in a session, state the active mode (`during` or `after`) and its source.
<!-- antislop:end -->
