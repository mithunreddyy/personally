# DESIGN.md: mithun.fyi

Status: research done; direction not chosen. Three mockups wait for the owner's pick:
https://claude.ai/artifact/H14rVX91RJVQr7BpTNFrey. Nothing gets built until one is chosen.
The previous DESIGN.md (October to November 2026) is in git: `git show HEAD:DESIGN.md`.

## Who it is for

Mithun is a data engineer at HSBC who builds local tools for AI coding agents and small Mac apps.
His readers are hiring managers and engineers. In the first screen they need two things: what he does,
and proof. The proof is sieve, dropster and nook, each with a measured result where one exists.

## References

All ten come from directoryyy.com, a hand-picked directory of 353 personal sites. Each one belongs to
an engineer or a design engineer. Screenshots taken 1 December 2026 at 1440 and 375px are in
`docs/references/`. Fonts, sizes, colours and column widths are computed styles read from the live
pages. Spacing is estimated from the screenshots.

| Site | Layout | Type | Colour | Spacing | What makes it work |
|---|---|---|---|---|---|
| emilkowal.ski | 447px column: name and title, then labelled lists | Sans 14/23 | #fdfdfc ground, #21201c text, #63635e details | About 150px between sections, 24px between rows | Restraint. Whitespace does all the separating |
| arlan.me | 480px column: short bio, then Work and Projects as name-plus-year rows | Gstaad 15/23 | #fcfcfc ground, #1b1b1b text, pale grey years | 14px rows, 40px between groups | A long list stays calm because every row has the same two parts |
| chroxify.com | 606px column between two full-height hairlines | Geist 14/20, name 18px weight 550 | White, near-black text, grey descriptions | 36px between entries | The vertical rules frame the page like a document, so nothing else needs decoration |
| mattrothenberg.com | 720px column of large sentences, with company names as inline chips | Allo 30/41 | Warm charcoal, near-white text | 28px between paragraphs | The bio is the index: each chip in a sentence is a link to a place he worked |
| minwookshin.com | 550px column with a table: year, name, status, description | Inter 14/20 | White, #111 text, grey columns | 20px rows, years in their own column | Work reads as a dated record you can scan in seconds |
| qray.dev | 608px column: name, one line of role, then projects with stacks | Georgia 40 for the name, Nunito Sans 20/24 | Pale yellow #f5f0d5, dark green-grey text | 28px between projects | The closest to his niche: an LLM product engineer listing tools with what they run on |
| zaidmukaddam.com | 544px column: bio with inline product logos, then project screenshots in two columns | Geist 15/24 | oklch near-black, white text | 40px between blocks | Real screenshots of shipped products are the proof, with no adjectives |
| ruru.build | 520px column: a cat mark, bio with inline tech logos, then Work and Projects | System sans 15/24 | White, black text, grey meta | 24px rows | A tiny mascot gives a text-only page a face |
| z1han.com | Full-screen yellow field with one hand-drawn circle and the name | A display face at 18/28 | #fff070-ish yellow, black line | The whole screen is the margin | One drawn shape carries the identity before any text |
| kushchaudhary.com | 768px column: bio, a year of GitHub contributions as a heatmap, then experience | Fustat 18/29, name 26px | White, dark text, one orange | 32px between sections | It shows data about his work instead of describing it |

What the ten share:
- **One idea carries the identity:** a table, a drawing, inline chips or a heatmap. Never three at once.
- **Measure:** the reading column is 450 to 770px wide.
- **Body text:** 14 to 18px, except the one site that makes big type its idea.
- **Work as evidence:** a dated row, a screenshot or a number, not a card grid.
- **Restraint:** none of them has a dock, a status pill, a game or a cursor effect.

## Hard rules

These come from the owner on 1 December 2026, plus antislop.
- No Inter. No purple gradients. No glowing buttons, borders or cards.
- No serif headline with one word in italic. No row of four stat cards.
- No em dashes in UI text. Sentence case. No uppercase, wide-tracked labels.
- Every number is real and comes from `content/`. A missing fact shows as `[placeholder]`.
- Text contrast of at least 4.5:1, or 3:1 at 24px and over, checked with the antislop-human script.
- Tap targets of at least 44px. Links inside a sentence are exempt under WCAG 2.5.8, but get a wider hit area anyway.
- No horizontal scroll at 375px.
- Motion answers the reader: hover, open, scroll position. There is one load moment at most, and none under reduced motion.
- The walker, the stick figure, stays as the mascot, drawn in ink.
- If a page could belong to anyone's portfolio, it is not done.

## The three directions

### 1. Ledger, after minwookshin.com and arlan.me
- **Layout:** a 600px column. Work, jobs and writing are one table: year, name, what it is, result. Below 560px the last two columns drop under the name.
- **Type:** IBM Plex Sans, 14/22, tabular figures. Names at weight 500.
- **Colour:** ground #fafaf8, ink #161616 (17.3:1), muted #6b6b66 (5.1:1), and one green #1f6f43 (5.9:1) used only for measured results.
- **Why it is his:** a data engineer's portfolio as a clean dataset, where the result column is the point.

### 2. Spoken, after mattrothenberg.com
- **Layout:** a 720px column of 28px sentences, 22px on phones. sieve, dropster and nook are inline chips with their real logos, and each sentence says what one does and what it measured. Writing is a small list below.
- **Type:** Schibsted Grotesk, 28/40, at -0.012em.
- **Colour:** warm charcoal #1c1a17, ink #f2efe9 (15.1:1), muted #a39d93 (6.5:1) for the figures and the asides.
- **Why it is his:** reads like someone explaining their work out loud, which suits a person who writes explainers.

### 3. Drawing, after z1han.com
- **Layout:** a pale steel field with one line drawing on top. The walker carries a big block of data into a sieve, and a small block comes out. Below it: the name, one line, then sieve, dropster and nook in three columns, stacked on phones.
- **Type:** Public Sans 16/26; name at 40px, weight 600.
- **Colour:** #dfe7ea ground, ink #10202a (13.3:1), muted #42525b (6.5:1).
- **Why it is his:** the drawing is sieve's idea, a lot in and a little out, done by his own mascot.

## Components

The owner asked for shadcn/ui for every component and Magic UI for the small animated details.
- **shadcn/ui:** copied into `src/components/ui/` and restyled with the chosen direction's tokens. Its default zinc palette, rounded cards and shadows go; that default is what makes sites look alike.
- **shadcn/ui parts in use:** Button (link and ghost variants only), Command in Dialog for ⌘K, Collapsible for job details, Toggle for the theme, Tooltip.
- **Magic UI allowed:** NumberTicker for a measured result, counted once when it scrolls into view. BlurFade for one load moment on the home page only. AnimatedBeam only if direction 3 animates its line.
- **Magic UI banned by the rules above:** ShimmerButton, ShineBorder, BorderBeam, MagicCard, RainbowButton, Meteors, Particles, SparklesText, RetroGrid, DotPattern.
- **Names:** check them against the Magic UI registry at install time.

## Consistency rules

- **A project:** always name, one line on what it is, the measured result if there is one, in that order, on every page.
- **Labels:** nouns in sentence case: Work, Writing, Experience. No numbering unless the content is a sequence.
- **Links:** one style per direction. Hover and keyboard focus always look the same.
- **Spacing:** comes from one scale: 4, 8, 12, 16, 24, 32, 48, 72, 96.
- **Frame:** the same header and footer on every route.

## Done means

- **Widths and themes:** checked at 375, 768 and 1440px, in every theme the chosen direction ships.
- **Phone layout:** no horizontal scroll, and tap targets of 44px or more.
- **Hover and focus:** every hover state has a matching `focus-visible` state.
- **Build:** `npm run lint` and `npm run build` pass, with no console errors.
