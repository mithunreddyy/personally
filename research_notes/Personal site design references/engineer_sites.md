# Distinctive minimal personal sites of engineers (live, Dec 2026)

Method note: every site below was fetched live on 2026-12-02 (HTTP 200). Fonts and colours come from the site's own HTML and linked CSS (the `@font-face` files and `font-family` and hex declarations), not from rendered computed styles and not from screenshots. "Unconfirmed" means I could not see it in source. None of the excluded sites (emilkowal.ski, arlan.me, chroxify.com, and the rest) are included. Directory sites (minimal.gallery, siteinspire and others) were not fetched. The picks are engineers and data people known for their personal sites. The "well regarded" claim rests on that, and is cited only where noted.

## Which personal sites are distinctive and well regarded right now (URL and owner's role)?

### Takeaway
Eight picks are confirmed live. Each one carries its identity on a single device: a loud yellow page with a flashlight dark mode (tonsky.me), multiplayer presence (spencer.place), no CSS at all (danluu.com), a full redesign every year (lynnandtonic.com), the explainer as the whole site (ciechanow.ski), illustrated data essays (wattenberger.com), a seasonal "zine" with live weather and coordinates (henry.codes), and hand-lettered annotations inside interactive posts (nan.fyi). There are three alternates: interconnected.org, notes.andymatuschak.org, and wizardzines.com.

### Cited Findings
- **tonsky.me**: Nikita "Niki" Prokopov, programmer. His intro reads "I'm Niki. Here I write about programming and UI design." The latest posts are from 2026 ("Every Frame Perfect", 6/13) — [tonsky.me](https://tonsky.me/)
- **spencer.place** (spencerchang.me now 301-redirects here): Spencer Chang. His meta description reads "spencer is an artist, engineer, and toymaker based in San Francisco." — [spencer.place](https://spencer.place/)
- **danluu.com**: Dan Luu, software engineer and essayist. The page never states his role. The newest post is dated 11/26 ("Test/verification technique effectiveness with Astra") — [danluu.com](https://danluu.com/)
- **lynnandtonic.com**: Lynn Fisher. Her tagline is "Designer for the Web", and she is a CSS developer and illustrator. The nav shows "v. XIX", the 19th version — [lynnandtonic.com](https://lynnandtonic.com/); [Igalia chat](https://www.igalia.com/chats/lynnandtonic)
- **ciechanow.ski**: Bartosz Ciechanowski. His meta description reads "Interactive articles about science and engineering." The latest article is "Moon" (December 17, 2024), and the site is still live — [ciechanow.ski](https://ciechanow.ski/)
- **wattenberger.com**: Amelia Wattenberger. She describes herself as "a Principal Research Engineer exploring novel UIs + playing with ML on a tiny R&D team within GitHub" and says she likes to "turn data into meaning". The site says "this site is WIP" — [wattenberger.com](https://wattenberger.com/)
- **henry.codes**: Henry Desroches, a "Denver-based creative web developer and designer". The version tag reads "ver. ss25" — [henry.codes](https://henry.codes/)
- **nan.fyi** ("Not a Number"): Nanda Syahrasyad. The site has "Interactive blog posts on computer science and web development" and runs © 2021–2026 — [nan.fyi](https://nan.fyi/)
- Alternate, **interconnected.org**: Matt Webb's blog. It loads a "cursor-party" script, so readers see each other's cursors — [interconnected.org](https://interconnected.org/); the cursor-sharing behaviour is described by a secondary source of unclear authorship — [website-a4k.pages.dev](https://website-a4k.pages.dev/blog/new-design)
- Alternate, **notes.andymatuschak.org**: Andy Matuschak's public notes, a researcher's site — [notes.andymatuschak.org](https://notes.andymatuschak.org/)
- Alternate, **wizardzines.com / jvns.ca**: Julia Evans, software engineer. She makes hand-drawn programming comics and zines — [jvns.ca zines](https://jvns.ca/juliasections/zines-/-comics/); [wizardzines.com](https://wizardzines.com/)
- Data-visualisation reference (not a minimal site): **visualcinnamon.com**, Nadieh Bremer, "Data Visualization Designer" — [visualcinnamon.com](https://visualcinnamon.com/)

### Inferences
- Only Wattenberger and Bremer are true "data people", and Bremer's site works as a client portfolio rather than as a minimal personal site. Personal sites from actual data engineers that look distinctive are rare. I did not find a strong one.
- For an owner with a hand-drawn mascot, the closest relatives are nan.fyi (a handwriting font used only for annotations), Julia Evans (drawings as the identity), and Wattenberger (illustration around data).

### Gaps
- I did not search the curated directories (minimal.gallery, directoryyy, personalsit.es and others), so the "well regarded" claim rests on the owners' reputations and not on directory listings.
- Ciechanowski's and Dan Luu's job titles are not stated on their homepages.

## For each: the single idea, layout, typefaces, colours, motion/interaction

### Takeaway
The recurring pattern is one committed device plus restraint everywhere else. Most use one custom or unusual typeface, or none at all, and the interaction carries meaning: it is tied to time, place, other people, or the content.

### Cited Findings
**1. tonsky.me: loud yellow page, a flashlight for dark mode, a winter palette**
- Body is IBM Plex Sans, code is IBM Plex Mono, both self-hosted woff2. `--bg: #FDDB29` (yellow), `--text: #000`, and `theme-color` is #FDDB29 too — [tonsky.me source](https://tonsky.me/)
- In winter months, `body.winter` switches the background to `#6ADCFF` (sky blue). The script contains `WinterMonth`, `WinterMode` and `winterButton` logic — [tonsky.me/script.js](https://tonsky.me/script.js)
- Dark mode is a flashlight, not a palette swap. The script has `Flashlight`/`flashlight_winter` and a `#darkModeGlow` element with a `#15FB1F` green glow — [tonsky.me source](https://tonsky.me/). A secondary write-up calls the flashlight switch a "fun subversion of expectations" — [voussoir.net](https://voussoir.net/writing/browser_in_the_dark)
- Layout: the post index is a dated list (89 `class="date"` entries, with 24 marked "starred") — [tonsky.me](https://tonsky.me/)

**2. spencer.place: the site is shared with whoever else is on it**
- Built on his own playhtml library. The source has many `playhtml` references plus `cursor-chat`, `cursors`, `presence`, `visitors` and `playhtml-fun` elements, which point to live visitor cursors, cursor chat and interactive "toy" elements — [spencer.place source](https://spencer.place/)
- Dark mode follows the owner's clock, not the viewer's. A script fetches `status.spencer.place/metadata` for his timezone and turns dark between 7 PM and 7 AM in his local time. It falls back to `prefers-color-scheme` — [spencer.place source](https://spencer.place/)
- Fonts: Vulf Sans (demo .otf files), Times as a serif, and Sono with Cousine for mono. The `<title>` is set in Unicode small caps ("ꜱᴘᴇɴᴄᴇʀ ᴄʜᴀɴɢ"). Colours in the CSS include #0a161f (dark navy), #282828, #ebe8e3, #ff9a1f (orange) and #fffae0 (pale yellow) — [spencer.place source](https://spencer.place/)

**3. danluu.com: no design at all**
- The entire stylesheet is one inline line: `d{width:4em}li{display:flex;...}`, plus `<meta name=color-scheme content="light dark">`. There are no web fonts and no colours, so browser defaults render it (Times-like serif, blue links). The homepage is a list of `MM/YY` dates next to titles — [danluu.com](https://danluu.com/)

**4. lynnandtonic.com: a full redesign every year, numbered as a version**
- The current nav reads "v. XIX". The yearly refresh is her stated tradition, used "to experiment with and learn new techniques". One year she made "super dramatic layout and style changes at each responsive breakpoint" — [lynnandtonic.com](https://lynnandtonic.com/); [Adobe XD interview](https://xd.adobe.com/ideas/perspectives/interviews/lynn-fishers-annual-portfolio-redesign-skills-sharp/); [web.dev community highlight](https://web.dev/community-highlight-lynn-fisher/)
- v. XIX fonts are Sydonia Atramentiqua (Light, Regular, Bold, Italic), an antique engraved-style serif, plus Hubano Rough. The tokens are `--beige:#e4e2d7`, `--black:#111` and `--red:#ff3b3b`. There is a "mode" toggle stored in localStorage — [lynnandtonic.com source](https://lynnandtonic.com/)
- Caution: a beige background with a serif and a red accent sits close to the excluded "cream + serif + accent" default. What sets it apart is the rough, decorative typeface and the fact that it is replaced every year.

**5. ciechanow.ski: the article is the interface**
- The homepage opens straight into the latest article ("Moon"), and the reader can drag a 3D Moon and scrub a date/time slider. The site is mostly white text pages with embedded WebGL/canvas figures — [ciechanow.ski](https://ciechanow.ski/)
- Fonts in source: Inter (9 declarations) and IBM Plex Sans from Google Fonts. Colours include #4A79AD and #4172B1 blues and greys (#999, #555) — [ciechanow.ski source](https://ciechanow.ski/)

**6. wattenberger.com: data and interface essays with custom illustration**
- Fonts: Parclo Serif (self-hosted, Black to BoldItalic), with Inter as the sans. There is a white background, an indigo `#3730a3`, and soft gradient stops (#FDEAE3, #c3e4e9). The CSS is Tailwind-generated — [wattenberger.com source](https://wattenberger.com/)
- Content identity: essays such as "Fish eye for text" and "Our interfaces have lost their senses" sit next to D3 and React tutorials ("Combining React and D3", "Speeding up force simulations with spirals") — [wattenberger.com](https://wattenberger.com/)

**7. henry.codes: the personal site as a seasonal zine with live coordinates**
- Header text includes the version ("ver. ss25"), what he is wearing and listening to ("Jeans, Boy Harsher"), live weather and GPS coordinates ("48ºF @ N 39º 43' …, Denver, Colorado") and local time. It describes itself as a "digital garden" with a "brief letter from the editor" — [henry.codes](https://henry.codes/)
- Fonts: PP Neue Montreal (sans), Manuka Black (condensed display), Louize Italic (serif). Colours include #2a2722 (warm near-black), #d9d9d9 and Nord-palette code colours (#81a1c1, #ebcb8b, #b48ead) — [henry.codes source](https://henry.codes/)
- Note: the page carries political statements in its header, which is part of the voice but irrelevant as a design reference.

**8. nan.fyi: interactive explainers annotated in handwriting**
- Font tokens: `--font-sans:"Sans"`, `--font-serif:"PP Editorial New"`, `--font-mono:"Commit Mono"` and `--font-handwriting:"Shantell Sans"`, with Shantell Sans loaded from Google Fonts weight 500. The handwriting face is a utility class (`.font-handwriting`) for annotations, not body text. The light palette is black on white (#000000, #0a0a0a) — [nan.fyi source](https://nan.fyi/)
- Products include "Interactive SVG Animations" and "Build Your Own Database" courses — [nan.fyi](https://nan.fyi/)

**Alternates**
- interconnected.org: `background: #ffde37` (yellow), link blue #357edd, red #ff4136. The body is system-ui on #f0f0f0, and an ASCII-art "The World Wide Web" globe sits in an HTML comment. Cursor-party script loaded — [interconnected.org source](https://interconnected.org/)
- notes.andymatuschak.org: system fonts (-apple-system), background #fafafc, text #333. The identity is the notes interface itself; the sliding stacked-pane mechanic was not confirmed in source — [notes.andymatuschak.org](https://notes.andymatuschak.org/)
- jvns.ca: PT Serif / PT Sans / Alegreya / Montserrat (Octopress-era theme) with an orange accent (#FF5E00). The identity lives in the comics, not the site chrome. wizardzines.com uses Inter on white — [jvns.ca source](https://jvns.ca/); [wizardzines.com](https://wizardzines.com/)

### Inferences
- Interactions that hang on something real (the owner's clock at spencer.place, the season at tonsky.me, the weather and location at henry.codes, other readers at spencer.place and interconnected.org) feel personal rather than decorative. A data engineer could do the same with real data, as this portfolio already does with GitHub push times and the activity feed.
- nan.fyi's split is the most transferable pattern for "the walker". It keeps a clean set of serif, sans and mono, and adds a fourth, hand-made layer used only for marginal annotations and drawings.

### Gaps
- I did not confirm rendered computed styles or appearance with screenshots, so dark-mode palettes, column widths, and motion were mostly unverified. Column width and grid are not reported, because reading them reliably needs a rendered page.
- I could not confirm whether tonsky.me shows other visitors' cursors. Nothing in its `script.js` suggests it does.
- I did not confirm the full concept and look of Lynn Fisher's v. XIX visually.

## Why does each not read as AI-made?

### Takeaway
Each makes a choice an AI default would not make: an odd or rough typeface, a saturated non-dark background, a mechanic tied to the owner's real life, years of version history, or deliberately no CSS. Their content is specific and dated, never generic.

### Cited Findings
- tonsky.me uses a saturated yellow page (#FDDB29), a seasonal blue swap and a flashlight dark mode. None of these is a template default — [tonsky.me](https://tonsky.me/); [voussoir.net](https://voussoir.net/writing/browser_in_the_dark)
- spencer.place has dark mode set by the owner's timezone and live multiplayer playhtml elements from the owner's own library — [spencer.place](https://spencer.place/)
- danluu.com ships one line of CSS and browser-default type, the opposite of polished AI output — [danluu.com](https://danluu.com/)
- lynnandtonic.com is on its 19th yearly version, and the refreshes are explicitly for experiment — [lynnandtonic.com](https://lynnandtonic.com/); [Adobe XD interview](https://xd.adobe.com/ideas/perspectives/interviews/lynn-fishers-annual-portfolio-redesign-skills-sharp/)
- ciechanow.ski is all content, with hand-built interactive 3D figures that would be expensive to fake — [ciechanow.ski](https://ciechanow.ski/)
- henry.codes uses an idiosyncratic first-person voice ("Scroll with caution and with care", "letter from the editor") and live, specific metadata — [henry.codes](https://henry.codes/)

### Inferences
- The anti-AI signal is specificity and accumulated history: dated archives, version numbers, the owner's own tools and libraries, real coordinates and times. Inter or Tailwind can appear (Wattenberger, Ciechanowski, wizardzines) without reading as AI, because the content and illustration carry the identity.
- Several sites still use Inter (ciechanow.ski, wattenberger.com, wizardzines.com), but on white with strong content. This matches the brief's exclusion of "Inter on near-black with grey text" and not Inter itself.

### Gaps
- I found no published critique that judges these sites as "not AI-looking". This section is my analysis of the cited source facts.
