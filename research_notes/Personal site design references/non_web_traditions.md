# Non-web visual traditions for a data engineer's personal site

Scope: references from print, signage, instruments, data graphics and technical documents that a minimal single-column homepage could be built on. Owner context: bank data engineer tracing values through six processing layers in regulatory reporting; builds local tools for AI coding agents (e.g. "sieve", which archives large tool output and returns a short receipt) and small Mac apps; hand-drawn stick-figure mascot ("the walker").

Research budget: about 15 tool calls. Several candidates (Swiss SBB timetables, WPA/national park maps, contour maps, Jacquard/knitting charts, field notebooks) were not researched; see Gaps.

## Which traditions fit his work, and what are their rules?

### Takeaway
The strongest fits are the ones whose subject is the same as his work: Tufte's sparklines (word-sized data inside text), Minard's 1869 flow map (a quantity traced through stages, losing volume as it goes, which mirrors lineage through six layers), Bertin's visual variables (a vocabulary rather than a look), and the engineering title block (ISO 7200: a minimal fixed set of identifying fields). Isotype, the NYCTA manual, Aicher's Munich system, punch cards, catalogue cards and Solari boards are well documented but carry more "costume" risk; each is useful for one rule, not a whole look.

### Cited Findings

**1. Edward Tufte, sparklines (Beautiful Evidence, 2006)**
- Tufte defines a sparkline as "a small intense, simple, word-sized graphic with typographic resolution", and calls them "datawords: data-intense, design-simple, word-sized graphics." — [Tufte, Sparkline theory and practice](https://www.edwardtufte.com/notebook/sparkline-theory-and-practice-edward-tufte/)
- Rules stated on that page: word-sized, "one long dimension and one short"; "Sparklines work at intense resolutions, at the level of good typography and cartography"; "make it wordlike and typographic"; usually "embedded in a full context of words, numbers, images"; show the normal range as "a gray band"; tie the most recent reading to its number "with a color accent" ("The red dot should refer to a specific number"); "Avoid all data frames"; "Background colors, frames and boxes don't add much"; print "in a single color, or by a judicious mix of 2 colors"; "General idea = max[data], min[design]." — [Tufte, Sparkline theory and practice](https://www.edwardtufte.com/notebook/sparkline-theory-and-practice-edward-tufte/)
- Stacked sparklines allow "fast effective parallel comparisons" (adjacent in space rather than stacked in time). — [same](https://www.edwardtufte.com/notebook/sparkline-theory-and-practice-edward-tufte/)
- Origin caveat: Wikipedia notes that in 2020 Tufte credited sparkline-like inline graphics to Donald Knuth's METAFONTbook. — [Wikipedia, Sparkline](https://en.wikipedia.org/wiki/Sparkline) (secondary; not verified against Tufte's own statement)
- Translation: one sparkline per project row inline with the text (e.g. commit activity, or sieve's bytes-archived vs bytes-returned), single ink colour plus one accent dot on the latest value, no frame, no axis. The repo already has `/api/github` push dates and `content/activity.json`, so the data exists.

**2. Charles Joseph Minard, Carte figurative of the 1812 Russian campaign (1869)**
- Full title "Carte figurative des pertes successives en hommes de l'Armée Française dans la campagne de Russie 1812-1813", published 20 November 1869, Paris. — [historyofinformation.com](https://historyofinformation.com/detail.php?id=2787); [Wikipedia, Charles Minard](https://en.wikipedia.org/wiki/Charles_Joseph_Minard)
- Encoding: band width = army size; plus position (longitude/latitude), direction, dates, and temperature on the retreat. Sources list the "six variables" slightly differently. — [American University, Lessons from 'Losses from the Russian Campaign'](https://edspace.american.edu/visualwar/?p=80); [National Geographic](https://www.nationalgeographic.com/culture/article/charles-minard-cartography-infographics-history)
- Tufte (The Visual Display of Quantitative Information, 1983) called it possibly "the best statistical graphic ever produced." — [National Geographic](https://www.nationalgeographic.com/culture/article/charles-minard-cartography-infographics-history)
- Caveat: Minard did not invent flow lines (earlier work credited to Henry Drury Harness), and one art-historical article argues its novelty is overstated. — [Taws, UCL](https://discovery-pp.ucl.ac.uk/10122749/3/Taws_GR83-03-Taws.FOR%20UCL%20IRIS.pdf)
- Translation: the closest historical analogue to "trace a value through six layers". One thin horizontal band on a case-study page whose width narrows (or stays constant) across six labelled stages; two colours max (Minard used tan for the advance, black for the retreat; colour detail from memory, unverified here). Avoid reproducing the map itself, which is a common data-viz poster.

**3. Jacques Bertin, Sémiologie graphique (1967; English 1983)**
- Published in French 1967; English translation Semiology of Graphics 1983. — [Wikipedia, Jacques Bertin](https://en.wikipedia.org/wiki/Jacques_Bertin); [Esri Press sample chapter](https://www.esri.com/content/dam/esrisites/en-us/esri-press/pdfs/semiology-graphics-diagrams-networks-maps-sample-chapter.pdf)
- Visual variables: position, size, shape, value (lightness), colour hue, orientation, texture; non-positional ones are "retinal variables". Counts differ between sources. — [Axis Maps guide](https://axismaps.com/guide/visual-variables); [Roth 2015](https://geography.wisc.edu/cartography/projects/publications/Roth_2015_EG.pdf)
- Value and size are "dissociative" (they change visibility, so can't isolate groups alone). — [Axis Maps](https://axismaps.com/guide/visual-variables)
- Translation: not a look, a constraint. Decide which one variable encodes each kind of fact on the page (e.g. value/lightness = recency; position = order; never hue for status). Produces a disciplined page with no visible "theme".

**4. Engineering drawing title block (ISO 7200)**
- ISO 7200:2004 "Technical product documentation — Data fields in title blocks and document headers"; replaces withdrawn ISO 7200:1984 ("Technical drawings — Title blocks"). — [ISO 7200:2004](https://www.iso.org/standard/35446.html); [ISO 7200:1984](https://www.iso.org/standard/13819.html)
- The 2004 edition limits title-block data fields "to a minimum"; other fields (scale, projection symbol, tolerances, etc.) are placed outside the block only when used. Fields are specified with name, language dependence, recommended character count and obligation level. — [ISO 7200:2004 sample PDF (iTeh)](https://cdn.standards.iteh.ai/samples/35446/d3b0887cb4fa47f49f8718807d3b8903/ISO-7200-2004.pdf); [Wikipedia, ISO 7200](https://en.wikipedia.org/wiki/ISO_7200)
- Translation: a small fixed metadata block at the foot of each case study or post (owner, document type, status, revision/date, identifier) with fixed field order and character lengths. Rule to borrow: "only the fields that are used", nothing decorative. Risk: blueprint blue + grid paper is the costume version; avoid.

**5. Isotype (Otto Neurath, Marie Reidemeister/Neurath, Gerd Arntz; Vienna 1925–1934, then The Hague and England)**
- Developed as the Vienna Method of Pictorial Statistics at the Gesellschafts- und Wirtschaftsmuseum, 1925–1934; named Isotype around 1935; Arntz made the pictograms; Marie Reidemeister was the principal "transformer" turning source data into chart sketches. — [Wikipedia, Isotype](https://en.wikipedia.org/wiki/Isotype_(picture_language))
- Core rule: "greater quantities are not represented by an enlarged pictogram" but by more copies of a same-sized pictogram; pictograms "almost never depicted things in perspective"; Isotype was a "helping language" used with words. — [Wikipedia, Isotype](https://en.wikipedia.org/wiki/Isotype_(picture_language))
- Primary texts: Otto Neurath, International Picture Language (1936); Marie Neurath and Robin Kinross, The Transformer (2009); Burke, Kindel and Walker (eds.), Isotype: design and contexts 1925–1971 (2013). Archive at University of Reading (materials given 1971). — [Wikipedia, Isotype](https://en.wikipedia.org/wiki/Isotype_(picture_language)); [Reading, Marie Neurath design process PDF](https://research.reading.ac.uk/picturingscience/wp-content/uploads/sites/86/Unorganized/designprocessMN.pdf)
- Translation: the walker as a repeated unit. A count is shown as N walkers at one fixed size (e.g. years, layers, tools), never a bigger walker. The "transformer" role (someone who turns raw data into something readable) is also a fair description of a data engineer, usable in copy. Keep it to one instance on the site; full pictogram rows read as infographic.

**6. NYCTA Graphics Standards Manual (Massimo Vignelli and Bob Noorda, Unimark International, 1970)**
- Made by Vignelli and Noorda at Unimark International; dated 1970 in MoMA's collection; MoMA describes it as calling for station signage in a highly legible sans-serif with a simple palette of bright colours plus black and white. — [MoMA collection 89303](https://www.moma.org/collection/works/89303) (page returned 403 to fetch; description taken from search snippet)
- The black stripe at the top of signs began as the place signs hung from, then became a graphic element; the typeface originally specified was Standard Medium (Akzidenz-Grotesk), not Helvetica, which only became official in 1989. — [Untapped Cities](https://untappedcities.com/10-fun-facts-about-the-nyc-transit-authority-graphics-standard) (popular blog; unconfirmed against a primary source)
- Reissued in 2014 via Kickstarter by Standards Manual (Jesse Reed, Hamish Smyth). — [Standards Manual](https://standardsmanual.com/products/nyctacompactedition); [Bloomberg](https://www.bloomberg.com/news/articles/2014-09-15/a-kickstarter-campaign-to-reproduce-a-bit-of-subway-design-history)
- Translation: one rule only, e.g. a single thin black rule above each section heading (the "hanging bar"), or coloured route discs as layer markers. The full look is heavily referenced (see trend question).

**7. Otl Aicher, Munich 1972 Olympics**
- Aicher was commissioned in 1966; system included pictograms built on a grid, posters for 21 sports, signage; Univers used throughout; palette led by light blue and white with green, orange, yellow and silver, avoiding red (contrast with Berlin 1936). Pictogram counts vary by source (about 180 vs 166 on a Cooper Hewitt poster). — [Smithsonian Magazine](https://www.smithsonianmag.com/innovation/this-graphic-artists-olympic-pictograms-changed-urban-design-forever-180978256/); [Cambridge University Library blog](https://languagecollections-blog.lib.cam.ac.uk/2022/05/13/otl-aicher-a-visual-communication-innovator/); [Wikipedia, Otl Aicher](https://en.wikipedia.org/wiki/Otl_Aicher)
- Translation: weak fit to his subject; the useful lesson is "a palette chosen by excluding a colour for a reason". Pictogram grids would compete with the hand-drawn walker.

**8. Dieter Rams / Braun product graphics**
- Braun communication design was led by Wolfgang Schmittel, who issued an in-house manual to each designer; Schmittel refined the Braun wordmark in 1952; Roland Weigend handled scales and product graphics. — [Design Museum, Dieter Rams](https://designmuseum.org/design/dieter-rams); [Wikipedia, Dieter Rams](https://en.wikipedia.org/wiki/Dieter_Rams)
- Claim that Braun used Akzidenz-Grotesk predominantly in lowercase, introduced by Otl Aicher in 1955 — [UX Planet](https://uxplanet.org/braun-iconwerk-braun-linear-74e12d5d8627) (weak source, hedged by its own author; unconfirmed). Product typography examples catalogued at [Fonts In Use, Braun](https://www.fontsinuse.com/designers/3002/braun).
- Translation: control-panel labelling for small Mac apps (short lowercase labels, one accent colour reserved for the single "live" indicator, e.g. the availability status). Rams' look is already a mainstream reference.

**9. Smaller references (one rule each)**
- IBM 80-column card: introduced 1928, rectangular holes, 80 columns, 7⅜ × 3¼ in; 10 rows in 1928, 12 from 1930. — [IBM, The IBM punched card](https://www.ibm.com/history/punched-card); [historyofinformation.com](https://historyofinformation.com/detail.php?id=596). Disputed claim that British Tabulating Machine Co. developed it first — [CHM 1401 restoration PDF](https://ibm1401.computerhistory.org/Who80ColumnRectHolePunchedCard.pdf). Rule to borrow: fixed-width fields with column numbers (fits a mono-set receipt line).
- Library catalogue card: ALA set standard sizes in 1877 under Melvil Dewey's influence, in centimetres; the 7.5 × 12.5 cm "postal size" won; Dewey's Library Bureau sold cards and cabinets. — [Library History Buff](https://libraryhistorybuff.com/cardcatalog-evolution.htm); [historyofinformation.com](https://historyofinformation.com/detail.php?id=2231); [Smithsonian Libraries blog](https://blog.library.si.edu/blog/2021/01/21/the-staple-of-libraries-past). Rule: a blog index entry as call number + title + one-line note, hanging indent.
- Solari split-flap boards: Gino Valle's Cifra 5 clock for Solari di Udine won the Compasso d'Oro in 1956; Valle's alphanumeric airport/station displays won a later Compasso d'Oro (1962 per Fondazione Pirelli) with lettering by Massimo Vignelli; MoMA holds one. Who invented the split-flap board is disputed (Remigio Solari vs Valle). — [Fondazione Pirelli](https://www.fondazionepirelli.org/en/?p=81459); [MoMA 91954](https://www.moma.org/collection/works/91954); [Core77](https://www.core77.com/posts/138912); [Executive Traveller](https://executivetraveller.com/solari-board)

### Inferences
- Ranking by fit to subject (not by fame): 1) Tufte sparklines, 2) Minard flow band, 3) ISO 7200 title block, 4) Bertin's variables as an internal rulebook, 5) Isotype repetition rule applied to the walker. These five can coexist on one page because none prescribes a colour scheme or typeface; they are rules about encoding, which is what keeps them from reading as a costume.
- sieve's "receipt" is better expressed with a title-block or catalogue-card logic (fixed fields, fixed widths) than with a till-roll visual (jagged edge, thermal-paper grey), which is a common UI gimmick (see next section).
- Minard + sparklines together give a concrete page idea: each case study opens with a six-stage band showing what survives each layer; each project row carries one sparkline.
- A hand-drawn walker next to strictly typographic data graphics is a strong contrast in its own right; Tufte's "word-sized" rule also suits a walker drawn at text height.

### Gaps
- Swiss SBB timetables / Kursbuch, WPA and national-park maps (incl. US NPS Unigrid by Vignelli, 1977), USGS contour conventions, Jacquard and knitting charts, and field notebooks were not researched within the call budget. No claims made about them.
- Could not fetch MoMA pages (403); MoMA descriptions rely on search snippets.
- NYCTA typeface history (Standard Medium vs Helvetica, 1989) comes only from a popular blog.
- Braun's lowercase Akzidenz practice and Schmittel manual contents unconfirmed; the book "Less and More: The Design Ethos of Dieter Rams" is the likely primary source.
- Minard's colours (tan advance, black retreat) not verified in this session.
- Exact ISO 7200 field list not retrieved (only scope and structure).

## Which are overused on the web right now (to avoid)?

### Takeaway
I found no reliable source measuring which of these are trending in web design; searches returned only receipt UI components for sale. What follows is evidence of commodification plus inference, and should be treated as such.

### Cited Findings
- Receipt styling is sold as a stock UI component on Framer's marketplace (a "receipt generator" and a pricing card that prints out of a slot). — [Framer marketplace, receipt generator](https://www.framer.com/community/marketplace/components/receiptgenerator/); [Framer, Receipt Reveal Pricing Card](https://www.framer.com/community/marketplace/components/6lLiCVAJnRmfjfj7G2IF/)
- Awwwards lists a site built on the receipt motif. — [Awwwards, bluereceipt](https://www.awwwards.com/sites/bluereceipt)
- The NYCTA manual was reissued commercially in 2014 after a Kickstarter, which widened its reach as a design-culture object. — [Bloomberg](https://www.bloomberg.com/news/articles/2014-09-15/a-kickstarter-campaign-to-reproduce-a-bit-of-subway-design-history); [Standards Manual](https://standardsmanual.com/products/nyctacompactedition)
- A GitHub-hosted "ISOTYPE style guide" from a "swiss design lineage vibecoding" repo exists, i.e. these traditions are already being packaged as prompts for AI-generated design. — [joshua31324324.github.io ISOTYPE guide](https://joshua31324324.github.io/swiss_design_lineage_vibecoding/style-guides/advanced/ISOTYPE-GUIDE.html)

### Inferences (unverified, from observation not data)
- Likely overused as whole looks: till-roll receipts (jagged edges, monospace totals), split-flap animations, terminal/CLI homepages, Swiss-style big Helvetica grids with a red accent, blueprint grid paper, Braun-style knobs and Rams' "ten principles" quotes, subway-map line diagrams of a career. Each signals "a designer's homage" and the vibecoding style-guide finding suggests AI tools now reproduce them on request, which conflicts with "nothing that looks AI-generated".
- Less likely to read as a trend: rules about encoding (sparkline resolution, Isotype repetition, Minard band width, title-block field economy, Bertin variable discipline), because they show up as content behaviour rather than ornament.

### Gaps
- No survey, trend report or dataset was found on prevalence of receipt, terminal, split-flap or Swiss styles in portfolios. A search of Awwwards / Dribbble / Godly tag counts would be needed to support any claim of overuse.
