# Scroll/drag/horizontal-flow personal sites, 2025-2026 (partial: 3 confirmed, rest unverified)

Scope note: tools were WebSearch, WebFetch (text extraction only, cannot see motion) and curl of page source. Search engines returned mostly templates and tutorials. I could not verify 6-8 sites. Only the entries marked CONFIRMED have the interaction supported by page text or source. Do not treat the rest as findings.

## Which personal sites make scrolling or dragging itself the idea, without heavy WebGL spectacle?

### Takeaway
Three live sites have real evidence: Gianluca Boccia (scroll-driven story with a non-animated alternative), Frederic Lord (scroll-snap horizontal strip of numbered work plus a 50-row index) and, weakly, Sam Thies (Swiper slider, Lenis). Several other gallery listings were fetched live but their interaction could not be confirmed.

### Cited Findings
- Gianluca Boccia, UI designer / design systems (Senior UI Designer at Candid). Live (HTTP 200). Page text: "Scroll to begin", "00 The beginning" chapter marker, bottom bar showing current chapter, tagline "Made in Italy. Still drawing." Encodes: a career told as chapters, with Work (09 projects), CV and Contact as separate routes. Source has Framer-free custom build (module script, GSAP and canvas strings present; no `generator` tag found). Fonts and colours: not extracted, mark as unconfirmed. — [site](https://www.gianlucaboccia.me/)
  - Accessibility (CONFIRMED in source): a "Read the story without animation" link; a `<noscript>` block that hides `#journey` and shows a plain `<main class="noscript">` with name and role; `aria-label="Main navigation"`; a "Close panel" control. No `prefers-reduced-motion` string in the HTML (may live in a linked JS/CSS file; unchecked).
- Frederic Lord, independent creative director, Montreal. Live (HTTP 200), listed on siteinspire dated 2026-11-11. Hero is a horizontally scrolling strip of numbered project figures (e.g. "006 - Luminaire Authentik, eCommerce website"). CSS in source: `.carousel{overflow-x:auto; scroll-snap-type:x mandatory; overscroll-behavior-x:contain; scrollbar-width:none}` and `.fig{scroll-snap-align:start}`. Below it: a 50-row project index (number, project, industry, type, year) with "Show all 50 projects", a live Montreal clock, EN/FR links. Encodes: work as a numbered archive, the strip is native scroll not a JS drag. — [site](https://fredericlord.com/), [siteinspire listing](https://www.siteinspire.com/websites?categories=14)
  - Colours from source CSS variables: `--bg:#171209`, `--text:#b5a96f`, `--muted:#8c7f54`, `--hover:#c9c2a1`, `--line:#312a19`, `--img:#211b0f`, `--new:#dfc767`, `--online:#a5d035`, `--status:#e5483a`. Font: Inter (`font-family:Inter,system-ui,sans-serif`). Built with Astro (source count of "astro" strings).
  - Accessibility (CONFIRMED in source): `@media (prefers-reduced-motion:reduce){*,:before,:after{transition:none!important;animation:none!important}}`. Native overflow scrolling means the strip is scrollable by touch, trackpad and (if focusable) keyboard; focusability not checked.
  - Caution: dark brown with a single yellow-olive accent is close to the "near-black plus one accent" default the brief excludes. Its distinction is the monochrome olive tint and the archive/index structure, not the colour.
- Sam Thies, filmmaker and photographer, Australia. Live (HTTP 200), siteinspire 2026-09-30. Page text shows numbered project sets (1.1-1.4, 2.1-2.4) and "= Menu" toggle. Source contains Swiper (CSS scroll-snap mode) and Lenis, so some horizontal slide and smooth scroll exist, but WebFetch text shows a vertical card layout and I could not confirm the slider's location or behaviour. Font in source: Quadrant Text Mono. Colours seen in CSS: #121212, #2b2728, #f5f5f5, #fff. Images are base64 SVG placeholders; alt text not confirmed. Gatsby site. — [site](https://samthies.com/)

### Inferences
- The two best-evidenced sites use scroll as narrative structure (Boccia) or as a numbered archive reel (Lord), and both ship a plain-reading alternative or reduced-motion CSS. That pairing is the pattern worth copying.
- Native `overflow-x` plus `scroll-snap` (Lord) is a low-weight way to get a "strip" without a drag library.

### Gaps
- Could not confirm 6-8 sites. Fetched live and listed but interaction unconfirmed: [Felix Peault](https://felixpeault.com/) (photographer, 11-image cluster linking to Series, no scripts besides analytics in head), [Marek Sevcik](https://www.mareksevcik.com/) (checked, it is a services page with a looping logo strip, NOT a fit), plus Jon Pilkington, Alicia Dubuis, Zach Allott (Webflow, canvas), Daniel Vignal (Nuxt, Saans font), Marcin Borowski, all HTTP 200 but not inspected for interaction.
- Awwwards entry "Horizontal Scroll - Rauno Portfolio 2025" has no domain on the page and I could not tie it to rauno.me; rauno.me page text showed no horizontal scroll. Do not cite it. Henri Heymans (henriheymans.com) is 2021 and WebGL-tagged, out of range.
- Codrops case studies (Gradogna 2025, Stefan Vitasovic 2025, Stas Bondar 2025) exist per search snippets; Gradogna article returned 403 and the others are shader/R3F-heavy, so not fetched or recommended.
- Fonts/colours for Boccia, Thies fonts beyond one family, and all keyboard behaviour (focus order, arrow-key support on strips) were not verifiable with text-only fetch.
- I did not find confirmed examples of scroll-linked drawing or a pannable map.

## How do the best ones keep text readable and keyboard-operable?

### Takeaway
Only partial evidence: explicit non-animated route (Boccia), noscript fallback (Boccia), global reduced-motion kill switch (Lord), and plain-text index alongside the strip (Lord).

### Cited Findings
- Boccia offers "Read the story without animation" and a `<noscript>` plain page — [site](https://www.gianlucaboccia.me/)
- Lord disables all transitions/animations under prefers-reduced-motion and repeats the work as a text table of 50 projects — [site](https://fredericlord.com/)

### Inferences
- A text index duplicating the visual reel gives screen-reader and keyboard users the same content without needing the strip.

### Gaps
- No site was tested with a keyboard or screen reader; claims above are from source and extracted text only.

## Which of these patterns are tired?

### Takeaway
Only weakly evidenced from search results, which skew to templates; treat as hypotheses.

### Cited Findings
- Horizontal-scroll portfolios are heavily productised as Framer/Webflow templates ("Horizontal", "Rail Folio", "My Art Gallery", "Folios"), which makes the bare pattern read as templated — [Framer Horizontal template](https://www.framer.com/marketplace/templates/horizontal/), [Webflow Folios](https://webflow.com/templates/html/folios-portfolio-website-template)
- Scroll-drawn SVG lines are sold as a Framer component (published Oct 2025) and appear in many tutorials, so a bare drawn line is a commodity effect — [Framer Line draw SVG](https://www.framer.com/marketplace/components/line-draw-svg/)
- Smooth-scroll (Lenis) plus Swiper plus GSAP appears in the source of several sites (Thies, Julie Shannon), a common stack signature — observed in page source, [samthies.com](https://samthies.com/)

### Inferences
- Sideways scroll alone is no longer a differentiator; the identity has to come from what the strip encodes (numbered archive, chapter markers).

### Gaps
- No primary source says which patterns designers consider tired; this is inference from template markets.
