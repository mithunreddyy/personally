# Five visual and interaction traditions for a minimal, dynamic personal site

Method note: WebSearch and WebFetch only. The Met essay, Smithsonian blog, Magnum page detail and USGS spec pages could not be fully read (HTTP 429/403 or empty fetch). Several facts come via search summaries or Wikipedia and are flagged "secondary". Anything marked UNCONFIRMED should not be quoted as fact.

## 1. East Asian handscrolls (emakimono / shoujuan): what are the checkable visual rules, and how would one translate to a page with one interaction?

### Takeaway
An emakimono is a long, short-height strip viewed one arm-span at a time, right to left, so time and place are revealed only by moving. The rule that carries over to the web is "a narrow window onto a long continuous strip, with a slow reveal and no jump cuts"; the cliché to avoid is a hijacked, sideways-scrolling "journey" page.

### Cited Findings
- Read right to left; the reader unrolls with one hand and rewinds with the other, matching Japanese writing direction. About 60 cm visible at a time, the rest rolled out of sight — [Wikipedia: Emakimono](https://en.wikipedia.org/wiki/Emakimono) (secondary)
- Typical proportions: height about 30–39 cm, length about 9–12 m, some reported up to 12 m (40 ft) — [Wikipedia: Emakimono](https://en.wikipedia.org/wiki/Emakimono) (secondary). A different source gives handscrolls generally as 25–40 cm high, "up to several meters" long, viewed unrolled flat on a table one section at a time — [Wikipedia: Handscroll](https://en.wikipedia.org/wiki/Handscroll). Sources vary on the visible width (30 cm, 50 cm, 60 cm in different texts); treat as "roughly an arm's span", not a fixed number.
- Two text/image modes: one alternates calligraphy (kotobagaki) and painting (e), each picture illustrating the preceding text; the other is continuous painting uninterrupted by text — [Wikipedia: Emakimono](https://en.wikipedia.org/wiki/Emakimono)
- Proportion of text: literary works give the text at least two-thirds of the space; popular works (e.g. Choju-jinbutsu-giga) favour images — [Wikipedia: Emakimono](https://en.wikipedia.org/wiki/Emakimono)
- Continuous scenes use "technical measures" for fluid transitions between scenes; the format makes the maker choose transitions and rhythm — [Wikipedia: Emakimono](https://en.wikipedia.org/wiki/Emakimono). The handscroll format "allows for the depiction of a continuous narrative or journey" — [Wikipedia: Handscroll](https://en.wikipedia.org/wiki/Handscroll)
- Fukinuki yatai (roofs removed to show building interiors) and an oblique viewpoint with long diagonals from top right to bottom left, in the Genji Monogatari Emaki — [Wikipedia: Emakimono](https://en.wikipedia.org/wiki/Emakimono)
- Emakimono more often depict narrative subjects than Chinese handscrolls; earliest extant Japanese example is eighth century; Nezame Monogatari Emaki is twelfth century — [Wikipedia: Handscroll](https://en.wikipedia.org/wiki/Handscroll)
- Search summary of the Met essay (page itself returned HTTP 429, so not read): [Met: Japanese Illustrated Handscrolls](https://www.metmuseum.org/essays/japanese-illustrated-handscrolls). Re-fetch before quoting.

### Inferences
- Concrete rules to adopt: (a) window much wider than tall in feel, content on one continuous strip; (b) text blocks and images alternate in a fixed rhythm, with the text given most of the space for prose; (c) no hard section breaks, scenes joined by a shared device (a ground line, a band of tone); (d) the reader controls pace.
- One-interaction translation: a single horizontal strip of the four projects (sieve, stepboard, dropster, nook), moved by dragging, arrow keys, or vertical scroll mapped to the strip's x position, with a visible focusable position marker. Keyboard: Left/Right (or Home/End), real anchors for each section so it works without JS. Caution: right-to-left direction is a Japanese convention; for an English site, flipping direction would be costume, so keep left-to-right and borrow only the window/rhythm.
- Cliché to avoid: scroll-jacked horizontal "journey" pages and ink-wash/torii/red-circle-sun imagery. The scroll-jacking warning is supported (see Q6).

### Gaps
- Met, Library of Congress, British Museum and Freer|Sackler pages not read; no primary museum source for dimensions. Visible-width figure unresolved. Mist device (suyari-gasumi) not confirmed from the page text read. Wikipedia Emakimono page was read only for the first 100,000 of about 260,000 characters.

## 2. Topographic survey maps and contour lines: what are the rules?

### Takeaway
Elevation is encoded by lines of equal height at a fixed printed interval, with every fourth or fifth line heavier and labelled; spacing encodes slope and colour encodes feature class (brown contours, blue water, black/red roads). The strong idea for a page is "density equals steepness" with one emphasised line in every five, not a decorative contour texture.

### Cited Findings
- Brown lines are contours, "lines of equal elevation that show the shape of the terrain" — [Univ. of South Carolina copy of USGS "Reading USGS Topographic Maps"](https://people.cas.sc.edu/ajames/201/_1.USGS.How2Read/reading.html)
- Index contours are usually every fourth or fifth contour, drawn wider or darker, with elevation printed at frequent intervals on them — same source
- Contour interval is printed near the scale; flat areas 10 ft or less, mountainous 100 ft or more — same source; consistent with the USGS spec summary at [USGS US Topo elevation spec](https://www.usgs.gov/ngp-standards-and-specifications/us-topo-cartographic-specifications-elevation)
- Close spacing means steep slope; wide spacing or none means level ground — [South Carolina copy](https://people.cas.sc.edu/ajames/201/_1.USGS.How2Read/reading.html)
- Colour classes: blue lines for lakes, streams and ditches; red for land grids and important roads; black for other roads, trails, railroads, boundaries; green tint vegetation; blue tint water; purple tint updated areas; grey or red tint urban — same source
- Depression contours are closed lines with inward hachures; depression index contours are thick brown with the hash pointing downhill — [USGS US Topo elevation spec](https://www.usgs.gov/ngp-standards-and-specifications/us-topo-cartographic-specifications-elevation) (via search summary; page body returned empty on direct fetch)
- US Topo spec line weights, via search summary only: index contour solid line 0.504 pt; depression index hash layer 1.44 pt over solid 0.36 pt. Colour values given inconsistently (166,116,66 vs 145,88,40 for index contour; 207,164,142 for depression hash) — [USGS US Topo elevation spec](https://www.usgs.gov/ngp-standards-and-specifications/us-topo-cartographic-specifications-elevation). UNCONFIRMED; another USGS product page lists 0.216 pt, 179/134/89, so the numbers differ by product.

### Inferences
- Concrete rules: one interval for the whole page, every fifth line heavier (roughly 2x to 3x weight, not a certainty), labels only on the heavy lines, single brown-family hue for contours plus at most one accent for a different class (the blue/red/black split shows each colour means one thing).
- One-interaction translation: a single field where the content is a real quantity (for example commits or posts per week per project) drawn as contours; hover or arrow keys move a cursor that reads out the elevation value as text. Keyboard: arrows move the cursor, value is exposed in an aria-live region, with the same data as a plain table beneath it.
- Cliché: decorative topographic-line backgrounds with no data behind them (see Q6; unconfirmed by source).

### Gaps
- Ordnance Survey specification not retrieved. USGS spec pages returned empty on direct fetch; line weights and colours are secondhand and conflicting. Scale of the ratio between index and intermediate weights is not confirmed.

## 3. Chart-recorder and seismograph drum charts: what are the rules?

### Takeaway
A pen on a revolving drum writes a continuous spiral; unrolled flat it is rows of fixed duration (USGS: 15 minutes per row, four rows per hour), read like text, with time marks added as ticks. The distinctive, usable idea is "time wraps like lines of text", so a year of activity or a long record is read left to right, top to bottom.

### Cited Findings
- Paper wraps a slowly revolving drum; the pen shifts across as it turns, making a helical record that fills the page. Flat, it looks like horizontal lines like a book — [USGS: What is a Drum Recorder?](https://earthquake.usgs.gov/monitoring/seismograms/about.php)
- Each line is 15 minutes, four lines per hour, read left to right and top to bottom; right end connects to left end of the next line — same
- Vertical lines show equal time intervals and are not part of the record; time labelled on the left in local Pacific time and on the right in UTC — same
- Line colours have no particular significance; they help tell lines apart and mark the quarter-hour — same
- Wave height is "a greatly magnified representation of the actual ground motion"; plots are magnified according to background noise — same
- Modern digital displays digitize at about 100 samples per second and are styled to look like paper drum records — same
- Each minute has a tick; hour ticks are larger and appear every fourth line; WWVB time-code lines in five places on most records; clock drift written as a signed offset such as +2.4 or -1.2 (minutes); hand-written hour labels like 12, 06, 18 help locate events — [SCEDC drum record guide](https://local.scedc.caltech.edu/data/drum-info.html)
- A Wikipedia seismogram article says 30 minutes per line; this conflicts with USGS and SCEDC (15 minutes). The 15-minute figure is better sourced; the 30-minute claim likely reflects a different recorder or an error — noted from search results, [Wikipedia: Seismogram](https://en.wikipedia.org/wiki/Seismogram)
- Left-local, right-UTC convention also in the [University of Utah webicorder guide](https://quake.utah.edu/resources/reading-a-webicorder/) (search summary only).

### Inferences
- Concrete rules: fixed duration per row; row ends wrap to the next row; small tick per unit and a bigger tick every fourth row; a single thin trace, amplitude clipped by the row height; annotations are hand-written labels sitting at known times.
- One-interaction translation: a wrapped trace of the writing or build activity over a year (one row per week, say); hover or arrow keys step along time, and a note appears for dated events. Keyboard: left/right step one unit, up/down jump a row. Provide a text list of events as the accessible equivalent.
- Cliché risk is low; the common failure is a fake "ECG/seismograph" decorative squiggle with no time axis.

### Gaps
- Paper speed in mm per minute not found (only lines-per-hour); drum rotation speed not given on the USGS page; no grid-paper spacing standards found.

## 4. Photographic contact sheets: what are the rules?

### Takeaway
A contact sheet is a grid of positive frames printed at negative size, in roll order, edited by marking. The workable idea is a sequence shown in capture order with editor's marks laid over it, leaving the "pick" visibly chosen from many.

### Cited Findings
- Contact sheets are a "record of one's shooting, a tool for editing, and an index to an archive of negatives" (Kristen Lubben, quoted) — [Magnum: contact sheets](https://www.magnumphotos.com/theory-and-practice/magnum-photographers-contact-sheets-the-images-behind-the-image/)
- Edit marks "come in, layered and superimposed" and show how choices were honed with returns to the sheet — same
- Prints are "still aligned as they are on the negative strips", divided into squares by the black borders of the film; selection usually done with a loupe — [Wikipedia: Contact print](https://en.wikipedia.org/wiki/Contact_print) (secondary)
- Grease pencil or china marker notations in different colours carry personal observations; each marker's habits differ; there can be several contact sets with different markings or even different sequences, so no single master sheet — from [Magnum Contact Sheets book coverage](https://www.imaging-resource.com/news/2015/02/03/a-look-inside-magnum-contact-sheets-with-ted-forbes) and [Eric Kim notes](https://erickimphotography.com/blog/?p=8960) (secondary; Eric Kim is a blog)
- Circles for keepers, X for rejects — described in search results from photographer sources (secondary; no single primary source confirmed)
- Eve Arnold example: Magnum notes images marked in grease pencil with an "E" — [Magnum](https://www.magnumphotos.com/theory-and-practice/making-the-image-eve-arnold-unseen-portrait-marilyn-monroe-arthur-miller-contact-sheet/) (search summary; page not fetched)
- 35mm edge markings: frame numbers run 1, 1A, 2, 2A ... with the "A" half-markers disambiguating a frame between numbers; normal rolls to 37, bulk-loaded to 40 (forum, UNCONFIRMED); manufacturer edge codes identify year and emulsion; Kodak latent-image edge numbering began on 35mm raw stock in 1919 and KeyKode in 1990 (search summary of Wikipedia/NFSA) — [Wikipedia: Keykode](https://en.wikipedia.org/wiki/Keykode), [NFSA film identification](https://www.nfsa.gov.au/technical-preservation-guides/handbook/what-is-film/film-identification), [Photrio edge markings thread](https://www.photrio.com/forum/threads/edge-markings-ilford-kodak.24364)
- A 36-exposure roll: the Magnum article frames a roll of 36 as making each frame carry value (paraphrase of its framing).

### Inferences
- Concrete rules: frames in strips in shooting order (strips of six is common for 35mm, UNCONFIRMED here); black frame borders; edge text and frame numbers in small mono type; marks in a single waxy colour (red or yellow), applied over, not instead of, the frame; the chosen frame circled or bracketed, rejects crossed.
- One-interaction translation: the six writing pieces (or the walker's drawings) as a sheet of frames; Tab/arrow keys move a loupe; Enter opens the chosen piece; a mark toggle draws the grease-pencil circle. Mark state must be exposed as text ("selected").
- Cliché: faux film-strip borders with sprocket holes on every image carousel; the "Polaroid" and "film grain overlay" look.

### Gaps
- No primary page found for how editors select (Magnum page lacked mark detail); no authoritative source for strip length or exact edge-text format of current stock; Kodak's "Manufacture for KODAK Motion Picture Films" PDF suggested but not read.

## 5. Library card catalogue drawers: what are the rules?

### Takeaway
A standard card is 3 x 5 inches with a hole at the bottom edge, stood on edge in a drawer and locked by a rod, with heavier guide cards (cut tabs) separating alphabetical sections; browsing is flipping through the cards and jumping by guide. The workable idea is a flat list that is flipped like cards with alphabet tabs, giving one fast index.

### Cited Findings
- Cards 3 x 5 inches; the 3 x 5 size won out over the 2 x 5 Harvard size by late 19th century, partly because it was already the postal-card size; the ALA set card-size standards in 1908 — [Wikipedia: Library catalog](https://en.wikipedia.org/wiki/Library_catalog), [Wikipedia: Card catalog](https://en.wikipedia.org/wiki/Card_catalog) (secondary; the two Wikipedia pages are not fully consistent on the Harvard size wording)
- Anatomy of a typed card (Folger example): hole punched at the bottom; call number upper left; accession or case number lower left; the main entry holds the full record, filed under first author's surname (or title); other entries refer back; subject entries sometimes typed in red — [Folgerpedia: Card catalog](https://folgerpedia.folger.edu/Card_catalog)
- Rod: a metal rod through the drawer's front passes through all card holes; cards stand on edge hole-down — from an old patent text (search summary), [Google Patents US528692](https://patents.google.com/patent/US528692) and [US533988](https://patents.google.com/patent/US533988) (not fetched)
- Guide cards are heavier, cut to separate sections; suppliers list 3 x 5 "1/3 cut" manila guides with pre-cut holes (search summary; vendor page, secondary) — [The Library Store](https://www.thelibrarystore.com/product/44-0201/catalog-cards)
- Filing: word-by-word ("Nothing before something", so "New York" precedes "Newark"); initial articles ignored; abbreviations and numbers file as spelled out; "Mc" files as "Mac"; works by a person before works about — [Folgerpedia: Card catalog](https://folgerpedia.folger.edu/Card_catalog)
- Ezra Abbot (1860) held cards on edge between two wooden blocks; Dewey set up the supplies department that became the Library Bureau; LC printed and sold cards 1901–1997 per one section (the same article gives 1911 as the start in another section, so the date conflicts); OCLC printed its last cards October 2015 — [Wikipedia: Library catalog](https://en.wikipedia.org/wiki/Library_catalog)
- Smithsonian Library Bureau catalog object and blog: [Smithsonian NMAH 1247621](https://www.si.edu/object/nmah_1247621) (not read; blog returned 403)

### Inferences
- Concrete rules: fixed 3:5 aspect cards; a punched circle at the bottom centre; call-number top-left, small; a typewriter-style monospace for the entry; guide tabs offset along the top edge, staggered in thirds; word-by-word alphabetical sorting.
- One-interaction translation: one list of the pieces and projects as cards in a drawer; arrow keys flip the front card forward and back; typing a letter jumps to the guide tab. Keyboard is natural (arrows plus type-ahead). Expose as a listbox with the front card announced.
- Cliché: skeuomorphic wood-drawer "library" or "vintage index card" decoration with a handwriting font.

### Gaps
- No Library of Congress or OCLC primary page found on card dimensions or rod/tab layout; the rod and guide-card statements rest on patents and vendor text. Exact tab cut positions and drawer length/capacity not confirmed.

## 6. Which of these are overused on the web as a trend?

### Takeaway
No source found that names any of these five traditions as a trend. Only the underlying interaction patterns have documented criticism (horizontal scroll, parallax, scroll-jacking); the rest of the cliché ranking below is inference, not evidence.

### Cited Findings
- Horizontal scrolling gained popularity around 2021 and visitors who scroll down by default may assume a sideways-scrolling page is broken; hijacking default scroll is a usability problem, though horizontal scroll has value if it clearly improves the experience — [Creative Bloq: best and worst web design trends 2021](https://www.creativebloq.com/features/best-and-worst-web-design-trends-2021) and related results (search summary only)
- Parallax once striking, now common enough that it can slow pages and make navigation harder — [Creative Bloq: 6 web design trends that have had their day](https://www.creativebloq.com/features/6-web-design-trends-that-have-had-their-day) (search summary only)
- Portfolio sites that keep loading images as you scroll, and endless scroll used without thought, appear on an outdated-trends list — [Web Designer Depot: 10 outdated web design trends](https://www.webdesignerdepot.com/2019/11/10-outdated-web-design-trends/) (search summary only)
- A search for topographic contour backgrounds as a portfolio trend returned nothing specific, so that claim is UNCONFIRMED.

### Inferences
- Likely most worn (based on general observation, not sourced): decorative contour-line backgrounds; fake film-strip and polaroid frames; horizontal scroll-jack "journeys". Least worn: drum-chart row wrapping and card-catalogue flipping, but a vintage-library skin would still read as costume.
- A usable test across all five: the page's data must be real (actual projects, dates, counts), the form must change what the reader can read or reach, and the same content must exist as plain text for keyboard and screen-reader use.

### Gaps
- No post-2022 trend evidence; the trend sources are old and from search summaries only. Nothing found on how common each tradition is on personal sites.
