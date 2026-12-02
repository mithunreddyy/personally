# Typefaces and drawn/playful motifs for a minimal, distinctive personal site (2025-2026)

Method note: Google Fonts facts (designer, licence, weights, axes, date added) come from each family's `METADATA.pb` file in the official google/fonts GitHub repository, fetched directly (URL pattern `https://raw.githubusercontent.com/google/fonts/main/<licence>/<family>/METADATA.pb`). Velvetyne's and Fontshare's own pages render through JavaScript and returned no readable text when fetched, so their facts come from search-indexed copies of their pages plus third-party sources, and are marked where they could not be confirmed. Axis ranges below are the ranges listed in METADATA. Where a file had several axes, the ranges were matched to axes by value (for example 300-800 can only be weight).

## A. Free, self-hostable typefaces with personality (excluding Inter, Geist, Space Grotesk, IBM Plex, JetBrains Mono, Fira Code, DM Sans, Manrope, Playfair Display, Instrument Serif, Fraunces, Schibsted Grotesk, Public Sans)

### Takeaway
At least 13 faces with distinct character have confirmed open licences. Twelve are SIL OFL; Special Elite is Apache 2.0. For a site built around a hand-drawn walker, the best fits are Shantell Sans (handwritten, by line-drawing artist Shantell Martin) and Recursive (a "casual" axis that runs from strict mono to brush-like). Departure Mono, Martian Mono or Courier Prime would cover the technical or teletype side, and Big Shoulders (with a Stencil cut) or League Gothic the condensed-sign side.

### Cited Findings

**1. Shantell Sans**: handwritten / marker, playful
- Designers Shantell Martin, Arrow Type, Anya Danilova. Licence OFL. Category DISPLAY. Added to Google Fonts 2023-01-17 — [google/fonts METADATA](https://raw.githubusercontent.com/google/fonts/main/ofl/shantellsans/METADATA.pb)
- Variable. Weight 300-800, roman and italic. Custom axes BNCE ("bounce", range -100 to 100), INFM ("informality", 0-100) and SPAC (spacing) — [google/fonts METADATA](https://raw.githubusercontent.com/google/fonts/main/ofl/shantellsans/METADATA.pb)
- Get it: https://fonts.google.com/specimen/Shantell+Sans

**2. Recursive**: mono or sans, linear to casual brush
- Designers Arrow Type and Stephen Nixon. Licence OFL. Added 2020-05-01 — [google/fonts METADATA](https://raw.githubusercontent.com/google/fonts/main/ofl/recursive/METADATA.pb)
- Variable axes: wght 300-1000, CASL (casual) 0-1, MONO 0-1, slnt -15 to 0, CRSV (cursive) 0-1. One file covers a sans, a mono and a casual hand-brushed variant — [google/fonts METADATA](https://raw.githubusercontent.com/google/fonts/main/ofl/recursive/METADATA.pb)
- Get it: https://fonts.google.com/specimen/Recursive

**3. Departure Mono**: pixel mono, lo-fi technical
- The project describes it as "a monospaced pixel font with a lo-fi technical vibe", inspired by "early command-line and graphical user interfaces, the tiny pixel fonts of the late 90s/early 00s, and sci-fi" — [departure-mono README](https://github.com/rektdeckard/departure-mono)
- Font licence SIL OFL, by Helena Zhang. The website code is MIT (Helena Zhang and Tobias Fried) — [departure-mono README](https://github.com/rektdeckard/departure-mono)
- Usage advice: "set the font size to increments of 11px" for pixel-perfect results — [departure-mono README](https://github.com/rektdeckard/departure-mono)
- Get it: https://departuremono.com/ or https://github.com/rektdeckard/departure-mono/releases/latest. It was not found in the Google Fonts repository: the `ofl/departuremono` path returned nothing.

**4. Martian Mono**: technical mono, wide to narrow
- Designers Roman Shamin and Evil Martians. Licence OFL. Added 2022-11-25 — [google/fonts METADATA](https://raw.githubusercontent.com/google/fonts/main/ofl/martianmono/METADATA.pb)
- Variable. wght 100-800, wdth 75-112.5 — [google/fonts METADATA](https://raw.githubusercontent.com/google/fonts/main/ofl/martianmono/METADATA.pb)
- Get it: https://fonts.google.com/specimen/Martian+Mono

**5. Courier Prime**: typewriter, screenplay
- Designer Alan Dague-Greene. Licence OFL. Static 400 and 700, each with an italic — [google/fonts METADATA](https://raw.githubusercontent.com/google/fonts/main/ofl/courierprime/METADATA.pb)
- Get it: https://fonts.google.com/specimen/Courier+Prime

**6. Special Elite**: worn typewriter, inked and distressed
- Designer Astigmatic. Licence **Apache 2.0**, not OFL. Single 400 weight. Added 2011 — [google/fonts METADATA](https://raw.githubusercontent.com/google/fonts/main/apache/specialelite/METADATA.pb)
- Get it: https://fonts.google.com/specimen/Special+Elite

**7. Bricolage Grotesque**: grotesque with quirks, ink-trap-ish display at large sizes
- Designer Mathieu Triay. Licence OFL. Added 2023-06-15 — [google/fonts METADATA](https://raw.githubusercontent.com/google/fonts/main/ofl/bricolagegrotesque/METADATA.pb)
- Variable. wght 200-800, wdth 75-100, opsz 12-96 — [google/fonts METADATA](https://raw.githubusercontent.com/google/fonts/main/ofl/bricolagegrotesque/METADATA.pb)
- Get it: https://fonts.google.com/specimen/Bricolage+Grotesque

**8. Big Shoulders and Big Shoulders Stencil**: condensed sign face, industrial, stencil
- Designer Patric King. Licence OFL. Both families listed with date_added 2025-02-06, the date of the current merged family on Google Fonts — [Big Shoulders METADATA](https://raw.githubusercontent.com/google/fonts/main/ofl/bigshoulders/METADATA.pb); [Big Shoulders Stencil METADATA](https://raw.githubusercontent.com/google/fonts/main/ofl/bigshouldersstencil/METADATA.pb)
- Variable. wght 100-900, opsz 10-72, in both regular and Stencil — same sources
- Get it: https://fonts.google.com/specimen/Big+Shoulders and https://fonts.google.com/specimen/Big+Shoulders+Stencil

**9. League Gothic** (The League of Moveable Type): condensed gothic sign face
- Designers Tyler Finck, Caroline Hadilaksono, Micah Rich. Licence OFL. Variable wdth 75-100 at weight 400 — [google/fonts METADATA](https://raw.githubusercontent.com/google/fonts/main/ofl/leaguegothic/METADATA.pb)
- The League's catalogue is 18 faces, among them League Gothic, League Mono, League Spartan, Ostrich Sans, Orbitron, Knewave, Chunk, Sniglet, Blackout and Linden Hill, "subject to the Open Font License" — [theleagueofmoveabletype.com](https://www.theleagueofmoveabletype.com/)
- Get it: https://www.theleagueofmoveabletype.com/league-gothic or https://fonts.google.com/specimen/League+Gothic

**10. Young Serif**: warm, heavy old-style serif with personality
- Designer Bastien Sozeau. Licence OFL. Single 400 weight. Added 2023-08-30 — [google/fonts METADATA](https://raw.githubusercontent.com/google/fonts/main/ofl/youngserif/METADATA.pb)
- Get it: https://fonts.google.com/specimen/Young+Serif

**11. Syne**: art-school display grotesque, wide and odd at heavy weights
- Designers Bonjour Monde, Lucas Descroix, George Triantafyllakos. Licence OFL. Variable wght 400-800 — [google/fonts METADATA](https://raw.githubusercontent.com/google/fonts/main/ofl/syne/METADATA.pb)
- Get it: https://fonts.google.com/specimen/Syne

**12. Basteleur** (Velvetyne): medieval and tarot-inspired soft display serif
- Designer Keussel (Alex André's studio name). First published April 2021, updated June 2022. Two styles, Bold and Moonlight; the 2022 update added Moonlight as a lighter, sharper weight. Designed around the Tarot de Marseille, with a Cooper Black-like softness — [velvetyne.fr (via search index)](https://velvetyne.fr/fonts/basteleur/); [Luc Devroye](https://luc.devroye.org/fonts-104858.html); [Pimp my Type](https://pimpmytype.com/?p=9462)
- Licence: Velvetyne says all fonts it hosts are libre and open source, so they can be used, modified and redistributed — [velvetyne.fr FAQ (via search index)](https://velvetyne.fr/about/faq/). **UNCONFIRMED: the specific licence (OFL) was not verified from a primary page.** Check the LICENSE file in the download.
- Get it: https://velvetyne.fr/fonts/basteleur/

**13. Ronzino** (Collletttivo): neutral, information-driven grotesque
- Designers Luigi Gorlero and Nunzio Mazzaferro. SIL Open Font License. 6 styles, including a Medium Oblique. Version 1.000, released 2025-01-17. Described as keeping "a similar information-driven feeling – anonymous and nondescript" — [Collletttivo, Ronzino](https://www.collletttivo.it/typefaces/ronzino)
- Every Collletttivo face is released under the OFL. The 16-face catalogue includes Apfel Grotezk (Luigi Gorlero, 5 weights), Mattone (Nunzio Mazzaferro, 3), Sprat (Ethan Nakache, 18 + variable), Necto Mono (Marco Condello, 1), Sneaky Times (Jules Durand, 1), Halibut (Matteo Maggi, 6 + variable) and Ortica (Ben Bovani, 4) — [Collletttivo typefaces](https://www.collletttivo.it/typefaces)
- Get it: https://www.collletttivo.it/typefaces/ronzino

**Extras, verified but lower priority**
- Familjen Grotesk: by Familjen STHLM AB, OFL, wght 400-700 with italic; a grotesque with quirks — [METADATA](https://raw.githubusercontent.com/google/fonts/main/ofl/familjengrotesk/METADATA.pb)
- Atkinson Hyperlegible Mono: by Braille Institute, Applied Design Works and others, OFL, wght 200-800 with italic, added 2024-11-20 — [METADATA](https://raw.githubusercontent.com/google/fonts/main/ofl/atkinsonhyperlegiblemono/METADATA.pb)
- Gaegu: by JIKJI SOFT, OFL, weights 300/400/700, category HANDWRITING; a rounded marker hand — [METADATA](https://raw.githubusercontent.com/google/fonts/main/ofl/gaegu/METADATA.pb)

**Fontshare (ITF) licence**
- ITF says Fontshare fonts are closed-source and governed by an ITF EULA, yet "100% free for personal and commercial use" — [ITF announcement](https://www.indiantypefoundry.com/news/introducing-fontshare)
- A third-party summary says the ITF Free Font License allows web use through self-hosted files or the Fontshare CSS API, and forbids reselling or redistributing the font files. It also says Fontshare's open-source fonts are under the OFL — [licenseorg.com](https://licenseorg.com/guide/fonts/fontshare). Not confirmed against ITF's licence text: fontshare.com/licenses rendered empty when fetched.

### Inferences
- Shantell Sans and Recursive match the walker best. Shantell Sans reads as handwriting without being a script, and its "informality" and "bounce" axes could be animated (for example, the walker's speech text bouncing). Recursive's CASL axis allows one family to serve both code and casual labels.
- A workable pairing: a characterful text face (Bricolage Grotesque or Familjen Grotesk) plus one technical mono (Martian Mono or Departure Mono), with Shantell Sans held back for anything the walker "says". Big Shoulders Stencil or League Gothic suit project titles if a condensed sign voice is wanted.
- Departure Mono and Basteleur are strong flavours that are easy to overdo. Use them for display or accents, not for body text. Departure Mono needs 11px multiples to stay crisp.
- Fontshare faces are free to self-host but are not open-source under ITF's EULA. If "open licence" is a hard requirement, prefer the OFL faces above.
- The character labels (warm, mechanical and so on) are my own reading of each design, not quotes, except where a quote is given.

### Gaps
- Typewolf was not consulted to confirm which of these faces are currently overused. Syne and Bricolage Grotesque have become fairly common on design-portfolio sites since 2023 (my impression, unverified).
- Velvetyne's licence for Basteleur, and its other faces (Karrik, Terminal Grotesque), could not be read from primary pages because they render through JavaScript.
- Open Foundry was not reached, and no specific Fontshare face's weights or licence were verified.
- Departure Mono's weight count (believed to be a single regular) was not confirmed from the source.
- Shantell Sans is believed to be based on Shantell Martin's own handwriting. METADATA confirms her as designer but does not state the basis.

## B. Personal sites and small studios that use one drawn, generative or interactive motif as their identity

### Takeaway
I could confirm five examples. Cassie Evans (an animated self-portrait logo), Lynn Fisher (illustrations that change as the window is resized) and the open-source "Portfolio-minimal" moai (waves, follows the cursor, falls asleep) are the closest to "one character, minimal page". acko.net (a math and graffiti WebGL header) and Maggie Appleton (hand-drawn visual essays) show a single drawn or generated voice carrying a site. Most sources are 2017-2019 write-ups, so the current state of each site is unverified.

### Cited Findings
- **Cassie Evans, https://www.cassie.codes**: she drew an illustration of herself and animated it with GreenSock (GSAP) as the site's logo animation — [CSS-Tricks](https://css-tricks.com/?p=317023). She also wrote a multi-part series on building the animated logo for her personal site — [Nicolas Hoizey link post](https://nicolas-hoizey.com/links/2019/07/30/creating-my-logo-animation). In 2026 the live page's text shows a short note about painting and video synthesisers. Whether the animation is still live is unverified — [cassie.codes](https://cassie.codes/)
- **Lynn Fisher, https://lynnandtonic.com**: she redesigns the site every year (the live page shows "v. XIX"). One refresh had 20 layouts, one for each 100px of browser width, and in one design the illustrations "crack open" to reveal more as the window widens. It is built for the designers who resize every site, and it still works for those who don't — [Adobe XD interview](https://xd.adobe.com/ideas/perspectives/interviews/lynn-fishers-annual-portfolio-redesign-skills-sharp); [&yet case study](https://blog.andyet.com/2018/01/09/case-study-lynnandtonic-refresh/); [web.dev](https://web.dev/community-highlight-lynn-fisher/)
- **"Portfolio-minimal" moai mascot, https://github.com/xdelmo/Portfolio-minimal/pull/281**: a moai statue sits beside the About text. It waves after the intro, follows the cursor, looks down while the page scrolls, and falls asleep after a period of inactivity — [GitHub PR #281](https://github.com/xdelmo/Portfolio-minimal/pull/281). The deployed site's URL was not checked.
- **Steven Wittens, https://acko.net**: for the domain's 13th birthday he rewrote the front end. The header draws on street art and graffiti (the artist Daim) "with a math twist", built from fused WebGL, CSS 3D and HTML — [acko.net, "Zero to Sixty in One Second"](https://acko.net/blog/zero-to-sixty-in-one-second/); [acko.net about](https://acko.net/about/)
- **Maggie Appleton, https://maggieappleton.com**: a wiki-like "digital garden" whose identity is hand-drawn illustration in visual essays. She says her drawings are "far more crafted and planned" than sketchnotes — [maggieappleton.com FAQ](https://maggieappleton.com/faq/); [joel.is notes](https://joel.is/notes/Maggie_Appleton/)

### Inferences
- The moai has the closest behaviour to the walker (enter, wave, follow the cursor, idle or sleep). It is a useful reference for idle states, and for keeping the character near the text rather than in a hero banner.
- Lynn Fisher shows how to keep a motif minimal: the joke is found by interacting (resizing), not pushed at the visitor. A comparable move: the walker reacts to scroll, theme toggle or window width.
- Cassie Evans shows that one well-made SVG self-illustration with small GSAP touches can carry a whole identity. Motion (already in this stack) could do the same.

### Gaps
- No small studio with a single drawn mascot was confirmed. Searches returned stock mascot generators and component marketplaces, which are left out as off-brief.
- Candidates I could not verify within the research budget: Julia Evans (jvns.ca and wizardzines.com, hand-drawn comics), Paul Neave (neave.com, interactive toys; a search found only a company listing for Neave Interactive, not the site), Nicky Case (ncase.me, hand-drawn characters), xkcd (stick figures, but a comic, not a personal site).
- None of the sites was inspected visually. Text-only fetches cannot show animation, so each motif description rests on the cited write-ups, several from 2017-2020.
