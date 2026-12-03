# DESIGN.md: mithun.fyi

Status: direction chosen on 2 December 2026. The owner picked **Tiles** from the mockup canvas
(https://claude.ai/artifact/3Y6qWz6c6neBKnexy47aGQ) and asked for it across the whole site, with Micro 5
for the name and better sans-serif faces than the mockup's Unbounded and Figtree.
The previous DESIGN.md is in git: `git show HEAD:DESIGN.md`.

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

## Direction: Tiles

A phone home screen of live tiles, some of them holding smaller tiles. Every place on the site is an app with
its own colour family: every page repaints on every load, with one pick that holds while you move around, so the tile that is opened grows
into a band of the same colour. There is no header and no nav bar. The tiles are the navigation: on home,
the grid; on every other page, the band's back button at the top. The footer repeats no places.

The home grid is three rows at eight columns: About and Writing; the four projects; Stack, Activity and Play.
The games open under it.

Design read: a portfolio for hiring managers and engineers, in a live-tile language, dial
ENERGY 3 / RHYTHM 3 / MOTION 2.

### Type

| Face | Use | Why |
|---|---|---|
| Micro 5 | The name "mithun", large on the home page and small in the footer. Nothing else | A 5-pixel-high bitmap face: a data engineer's name drawn in the smallest grid that still reads |
| Bricolage Grotesque (variable: opsz, wght) | Tile figures, page titles, section heads, the app bands | Its optical-size axis keeps it thin and tight at 200px and sturdy at 15px, so one face carries every size of display type |
| Hanken Grotesk (variable) | Body text, labels, lists | A plain grotesk with open shapes that reads well at 15 to 17px and stays out of the display face's way |
| Geist Mono | Code blocks in posts only | Code needs fixed width; nothing else on the site is set in mono |

All four are self-hosted through @fontsource. No Inter, no Google Fonts request.

### Colour

Retro print colour (direction given by the owner on 3 December 2026: the Garage, Fruit crate and Roadside sets,
and more in the same style). The ground, text and accent are fixed and warm:

| Token | Dark (default) | Light | Use |
|---|---|---|---|
| bg | #17130F | #F8F3E9 | The ground behind the tiles: a brown-black, or warm paper |
| ink | #F3ECDF | #241A10 | Text |
| body | #CDC4B4 | #4B4034 | Running prose |
| muted | #A89F90 | #675B4D | Dates, labels |
| accent | #F5B52E | #8A4B00 | Focus rings and the dot after the name |

**The library** is data in `src/lib/palette.ts`, about thirty colours in sets:

| Set | Colours |
|---|---|
| Garage (owner) | bone #EFE8DD, dusty teal #76ABAE, flame #FF5722, charcoal #303841 |
| Fruit crate (owner) | leaf #4F7D32, butter #FFD16A, marigold #F5B52E, tomato #D9361E |
| Roadside (owner) | ochre #CE7F20, parchment #EEDFC7, moss #607938, brown #533416 |
| Added | Harbour (faded navy, mustard, sand, coral), Adobe (terracotta, sage, apricot), Diner (petrol, salmon, mint), Kitchen 1972 (avocado, harvest gold, rust, pear), Jukebox (plum, wine, rose, duck egg, lemon) |

- **Charcoal and brown are text colours**, never tile fills: as tiles they would sink into the dark ground.
- **Designed bands:** CV marigold, writing plum, stack avocado, activity navy, sieve flame, stepboard teal, dropster
  leaf, nook butter, 404 tomato. One per page, so a colour names a place.
- **Every page repaints.** `paint()` writes a new pick onto the root on each load, so home, the CV and every other page share
  it until the next reload. `DESIGNED` in `src/lib/palette.ts` is the fallback for share cards and visits without scripts.
- **Three levels, three colours.** A band or panel wears a colour field, never a near-white. A tile inside it
  wears a different colour. A cell on that tile wears one of the tile's two companion colours, never its own.
- **Each section has three looks**, six colours each. On home, each page load picks one per section before the first
  paint, and shades 1, 2 and 4 change places. Play is always bone.
- A cell also differs from the panel two levels up, borrowing another light colour when its own would repeat
  it. Anything sitting straight on the page (a band, a panel, a home tile, a project or post tile) is never a
  near-white. No two sections lead with the same colour.
- Two more added colours serve experience: washed denim and bluebell.
- A pick is checked before use: all text 4.5:1 or more (WCAG's floor; muted text falls back to the full text
  colour where a softer one would miss it), no repeated or near-identical colour inside a section, different
  colours where two sections touch, and every band and panel clear of the page ground. If no pick passes, the
  built-in one stays.
- Pointing at a tile or chip moves it; its colour holds, so its text keeps its contrast.
- Many colours is the point here: each section is told apart by them.
- Which tile wears which shade is decided in one place, the functions at the foot of `src/lib/palette.ts`.
  A project's shade follows its position in the list. A tile and its band share a shade number, but home repaints, so their colours can differ.
- Light tiles on the light ground get a 1px edge.
- Nothing is stored. A refresh picks new home colours; other pages never change.

### Shape and motion

- Tiles, panels and app bands have an 18px radius, 14px on phones; the cells inside a panel 6px less.
  Chips and buttons are pills. Flat fills only: no gradients, drop shadows or glows. The one shadow on the
  site is a project mark's flat silhouette.
- A section that holds content is a panel: one tile the width of the grid, in one tone. Inside a panel the
  page's colour tokens become the tile's, so text, links, focus rings and the game canvas use its ink.
- Nested tiles: Writing and Stack are parent tiles holding smaller ones. The parent is not a link; the inner
  tiles and its title are. An inner surface is either one of the parent's two cell colours or a whole shade
  of its family.
- Each section has its own layout:
  - Writing page: a parent tile per category, its name down the side, a tile per post led by a large day number.
  - Stack page: a ruled row per group, its name in the margin, tools set inline with their logos; chips in the band
    show one group at a time.
  - Activity: one monitor panel (the year in one band on wide screens, two or three on narrow ones) with the
    three figures as small tiles inside it, and one line on the source under it.
  - CV: the band, then ruled rows on plain ground (profile, experience, stack, projects, every section of
    `content/cv.md`). No tiles or cells. Experience opens with the signature: the career as a run grid, a row per
    job and a square per year. Colour there means state only: the accent is the run still going, grey a
    finished one, and a State column says it in words.
    A tool carries no "used in" note and never a level.
  - Reading pages (case studies and posts) wear one colour: the band's. It holds everything a reader looks up:
    for a project the result set large and the facts, stack and links as ruled lines; for a post the title,
    category, date, reading time and the share link. Under it the page is plain ground: rows split by hairlines,
    each section's name in the margin beside its text, then one line to the next project or post.
- Icons never load at run time: stack logos are inline SVG (`src/lib/stackIcons.ts`) and project marks (`src/assets/marks/`) are
  embedded in the bundle, so no service worker or slow network can blank them.
- Dropster and sieve show their own mark file, drawn as a mask in the tile's ink, with the same silhouette cast
  behind it in a darker mix of the tile colour. It plays twice on a project page and follows the live tiles'
  Pause on home.
- The footer: one quiet line under a hairline: the name as the way home (not on home), the contact links, and
  © with the build year.
- The games draw in the same language: a figure of capsule limbs and a rounded-square head, a solid ball,
  flat ground, and clouds as stacked rounded bars.
- One load moment on the home page: the name builds up row by row, then the tiles turn in.
- Live tiles flip and roll through real facts: results from frontmatter, post titles, the Hyderabad
  clock, the last push to each repo, a year of GitHub activity. They pause off screen, when the tab is
  hidden, when the visitor presses Pause, and they never move under reduced motion.
- A tile press tilts the tile. Opening a tile grows it into the next page's band (View Transitions).
  The band's back button grows it back.
- Hover and keyboard focus always look the same.

## Hard rules

- No Inter. No purple gradients. No glowing buttons, borders or cards.
- No serif headline with one word in italic. No row of four stat cards.
- No em dashes in UI text. Sentence case. No uppercase, wide-tracked labels.
- Every number is real and comes from `content/` or a live API. A missing fact is left out.
- Text contrast of at least 4.5:1, or 3:1 at 24px and over, checked with the antislop-human script. New text on
  a coloured tile uses only the pairs `src/lib/palette.ts` checks.
- Tap targets of at least 44px.
- No horizontal scroll at 320px. Tile text is never clipped: tiles grow with their words.
- Anything that moves on its own can be paused, and stops under reduced motion.
- No stick figures or characters outside the games.
- Writing and Stack have pages of their own and a parent tile on home (Writing's only while a post is published). The games stay on the home page, under
  the tiles.

## Consistency rules

- **A project:** always name, one line on what it is, the measured result if there is one, in that order, on every page.
- **Labels:** nouns in sentence case: Work, Writing, Experience. No numbering unless the content is a sequence.
- **Frame:** no header. Every band has the way back on its left and the appearance chip on its right; home
  has the appearance chip in the bar over the tiles. Every page ends with the footer line. No contents rail and
  no repeated place links.
- **Pages:** every page opens with an app band in its app's colour.

## Done means

- **Widths and themes:** checked at 320, 375, 768, 1024 and 1440px, in dark and light.
- **Phone layout:** no horizontal scroll, and tap targets of 44px or more.
- **Hover and focus:** every hover state has a matching `focus-visible` state.
- **Build:** `npm run lint` and `npm run build` pass, with no console errors.
