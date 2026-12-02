# Variable fonts on Google Fonts: axes, ranges, css2 URLs (checked 2026-12-02)

How this was checked: each family's `METADATA.pb` in google/fonts (main), the `fvar` table of the TTF in google/fonts read with fontTools, and the `fvar` of the woff2 files the live css2 API actually serves (Chrome UA). For all seven families the served woff2 has the same axes and min/default/max as the repo TTF. Every css2 URL below returned HTTP 200 with CSS.

General css2 notes (tested live):
- Canonical axis order is lowercase registered axes alphabetically, then uppercase custom axes alphabetically. The URLs below follow it. In testing, the API also accepted reversed order (`Tilt+Warp:YROT,XROT@...` and `Handjet:ELGR,ELSH,wght@...` returned 200 and byte-identical CSS), but keep canonical order anyway.
- A range outside the font's range returns an error: `Tilt+Warp:XROT@-90..90` gave HTTP 400.
- `ital` is not an `fvar` axis in Anybody or Roboto Serif. Each has a separate Italic file, and css2 `ital,...@0,...;1,...` requests both.
- The default is the `fvar` default, which the browser uses for any custom axis you leave out of `font-variation-settings`. CSS `font-weight` (400 when unset) drives `wght` and overrides the fvar default. CSS `font-stretch` drives `wdth`.
- Without a browser User-Agent (plain curl), css2 serves static TTF instances with no `fvar`. Browsers get variable woff2.

## 1. Tilt Warp

### Takeaway
Andy Clymer, OFL. The axes are **XROT and YROT, not HROT/VROT**. Both run from -45 to 45 with default 0. There is no wght axis; css2 reports `font-weight: 400`.

### Cited Findings
- Designer "Andy Clymer", license "OFL", added 2022-12-02, copyright "2019 The Tilt Project Authors", repo googlefonts/Tilt-Fonts. [METADATA.pb](https://github.com/google/fonts/blob/main/ofl/tiltwarp/METADATA.pb)
- File `TiltWarp[XROT,YROT].ttf`. Axes from fvar (served woff2 and repo TTF): [METADATA.pb](https://github.com/google/fonts/blob/main/ofl/tiltwarp/METADATA.pb)

| Tag | Name | Min | Default | Max |
|---|---|---|---|---|
| XROT | Rotation in X | -45 | 0 | 45 |
| YROT | Rotation in Y | -45 | 0 | 45 |

- "Rotation is limited to ±45° so that the letterforms never rotate past a readable range." XROT is horizontal rotation in degrees and YROT is vertical rotation in degrees. Tilt Warp "resembles peeling vinyl stickers". [Tilt-Fonts README](https://github.com/googlefonts/Tilt-Fonts)
- Registry: XROT means "Glyphs rotate left and right, negative values to the left and positive values to the right". YROT means "negative values tilt down and positive values tilt up". [axisregistry x_rotation](https://github.com/googlefonts/axisregistry/blob/main/Lib/axisregistry/data/x_rotation.textproto), [y_rotation](https://github.com/googlefonts/axisregistry/blob/main/Lib/axisregistry/data/y_rotation.textproto)
- css2 URL (200, 3 @font-face blocks: vietnamese, latin-ext, latin):
  `https://fonts.googleapis.com/css2?family=Tilt+Warp:XROT,YROT@-45..45,-45..45&display=swap`

### Inferences
- To animate it: `font-variation-settings: 'XROT' <x>, 'YROT' <y>;`

### Gaps
- None.

## 2. Wavefont

### Takeaway
Dmitry Ivanov (dy), OFL. Axes are ROND 0..100 (default 100), YELA -100..100 (default -100), and wght 4..1000 (default 100). Bar height is set by the character. For an exact 1-step mapping, use `String.fromCharCode(0x100 + v)` with v clamped to 1..127. Value 100 is the full em height.

### Cited Findings
- Designer "Dmitry Ivanov", license "OFL", added 2023-06-16, repo dy/wavefont at commit 76c80f2. The registry default overrides are ROND=100 and YELA=-100. [METADATA.pb](https://github.com/google/fonts/blob/main/ofl/wavefont/METADATA.pb)

| Tag | Name | Min | Default | Max | Meaning (README) |
|---|---|---|---|---|---|
| ROND | Roundness | 0 | 100 | 100 | Bar corner radius (percent) |
| YELA | Vertical Element Alignment | -100 | -100 | 100 | -100 bottom, 0 centre, 100 top |
| wght | Weight | 4 | 100 | 1000 | Bar width. Advance scales with it: 100 = 0.025em, 400 = 0.1em, 1000 = 0.25em |

Source: fvar of the served woff2 and repo TTF; meanings from the [dy/wavefont readme](https://github.com/dy/wavefont/blob/master/readme.md).

- README ranges: "0-9 chars are for simplified manual input with step 10 (bar height = number)". "a-zA-Z for manual input with step 2, softened at edges a and Z". "U+0100-017F for 0..127 values with step 1 (`char = String.fromCharCode(0x100 + value)`)". "`-–._*` map to 1 value, `|` maps to max value, `▁▂▃▄▅▆▇█` map to corresponding bars". Characters outside the visible ranges (space, tab) render blank. [readme](https://github.com/dy/wavefont/blob/master/readme.md)
- Combining marks shift a bar: U+0301 is +1 step, U+0302 is +10, U+0300 is -1, U+030C is -10. Put the 10-step marks first. [readme](https://github.com/dy/wavefont/blob/master/readme.md)
- **Exact mapping from the cmap of the Google Fonts TTF** (also checked against the served file). The glyph `_N` is a bar of height N×10 units (UPM 1000), so `_100` is a full-em bar. `_1` is a dot (bounds y -15..25). There is no `_0` glyph. [google/fonts Wavefont TTF](https://github.com/google/fonts/tree/main/ofl/wavefont)

| Characters | Bar value |
|---|---|
| space, tab, most punctuation, Latin-1 letters | blank |
| `0` | 1 (dot) |
| `1`..`9` | 10, 20, ..., 90 |
| `a`..`z` | 1, 2, 4, 6, ..., 50 (`a`=1, then 2×index: b=2, c=4, ..., z=50) |
| `A`..`X` | 52, 54, ..., 98 |
| `Y`, `Z` | 99, 100 |
| `-` `.` `_` `*` `–` `—` | 1 |
| `\|` | 100 |
| `▁▂▃▄▅▆▇█` (U+2581–2588) | 1, 14, 28, 42, 56, 72, 86, 100 |
| U+0100 `Ā` | 1 (dot, not blank) |
| U+0101..U+017F | 1..127 (U+0100+v gives v) |
| U+0180 | 100 in the GF build |

- The served css2 for Wavefont is a single `/* fallback */` @font-face with no unicode-range. Its cmap covers all of U+0100–017F (verified).
- css2 URL (200):
  `https://fonts.googleapis.com/css2?family=Wavefont:wght,ROND,YELA@4..1000,0..100,-100..100&display=block`

JS helper (from the verified cmap):
```js
// v: 0..100 (or up to 127). 0 has no glyph, so it renders as the dot used for 1.
const bar = v => String.fromCharCode(0x100 + Math.max(1, Math.min(127, Math.round(v))));
const bars = values => values.map(bar).join('');
// Use ' ' (space) for a true empty slot.
```

### Inferences
- Use `display=block`, as the README's own @font-face does with `font-display: block`, so the raw letters never show before the font loads.
- CSS `font-weight` drives `wght` (bar width). If font-weight is unset, normal (400) gives 0.1em bars, not the fvar default of 100. Set `font-weight` explicitly or put `'wght'` in `font-variation-settings`.
- Mapping 0..N data to 0..100: `bar(v / N * 100)`.

### Gaps
- The README claims U+0180 renders "as max bar". In the GF build it maps to `_100`, not `_127`. The README (master) may be newer than the GF build (commit 76c80f2). Trust the cmap table above for Google-hosted use.
- The README says "0-9 ... bar height = number", but `0` maps to the 1-value dot in the GF build.
- I did not test whether the combining marks shift bars correctly in browsers.

## 3. Roboto Flex

### Takeaway
Font Bureau and team, OFL. It has 13 axes, listed below. Full-range css2 URL verified.

### Cited Findings
- Designers: "Font Bureau, David Berlow, Santiago Orozco, Irene Vlachou, Ilya Ruderman, Yury Ostromentsky, Mikhail Strukov". OFL, added 2022-05-01, repo googlefonts/roboto-flex. [METADATA.pb](https://github.com/google/fonts/blob/main/ofl/robotoflex/METADATA.pb)

| Tag | Name | Min | Default | Max |
|---|---|---|---|---|
| opsz | Optical Size | 8 | 14 | 144 |
| slnt | Slant | -10 | 0 | 0 |
| wdth | Width | 25 | 100 | 151 |
| wght | Weight | 100 | 400 | 1000 |
| GRAD | Grade | -200 | 0 | 150 |
| XOPQ | Parametric Thick Stroke | 27 | 96 | 175 |
| XTRA | Parametric Counter Width | 323 | 468 | 603 |
| YOPQ | Parametric Thin Stroke | 25 | 79 | 135 |
| YTAS | Parametric Ascender Height | 649 | 750 | 854 |
| YTDE | Parametric Descender Depth | -305 | -203 | -98 |
| YTFI | Parametric Figure Height | 560 | 738 | 788 |
| YTLC | Parametric Lowercase Height | 416 | 514 | 570 |
| YTUC | Parametric Uppercase Height | 528 | 712 | 760 |

Source: fvar of the served woff2 and the [google/fonts TTF](https://github.com/google/fonts/tree/main/ofl/robotoflex).
- css2 URL (200, 6 faces; CSS shows `font-style: oblique 0deg 10deg; font-weight: 100 1000; font-stretch: 25% 151%`):
  `https://fonts.googleapis.com/css2?family=Roboto+Flex:opsz,slnt,wdth,wght,GRAD,XOPQ,XTRA,YOPQ,YTAS,YTDE,YTFI,YTLC,YTUC@8..144,-10..0,25..151,100..1000,-200..150,27..175,323..603,25..135,649..854,-305..-98,560..788,416..570,528..760&display=swap`

### Gaps
- None.

## 4. Roboto Serif

### Takeaway
Commercial Type and Greg Gazdowicz, OFL. Axes are GRAD, opsz, wdth, and wght, with roman and italic as separate files.

### Cited Findings
- Designers "Commercial Type, Greg Gazdowicz". OFL, added 2022-02-10, repo googlefonts/roboto-serif (v1.008). Files are `RobotoSerif[GRAD,opsz,wdth,wght].ttf` and `RobotoSerif-Italic[...]`. [METADATA.pb](https://github.com/google/fonts/blob/main/ofl/robotoserif/METADATA.pb)

| Tag | Name | Min | Default | Max |
|---|---|---|---|---|
| opsz | Optical Size | 8 | 20 | 144 |
| wdth | Width | 50 | 100 | 150 |
| wght | Weight | 100 | 400 | 900 |
| GRAD | Grade | -50 | 0 | 100 |
| (ital) | separate italic file | 0 | 0 | 1 |

- css2 URL (200, 10 faces, roman and italic):
  `https://fonts.googleapis.com/css2?family=Roboto+Serif:ital,opsz,wdth,wght,GRAD@0,8..144,50..150,100..900,-50..100;1,8..144,50..150,100..900,-50..100&display=swap`

### Gaps
- I only read the fvar of the served roman woff2. The italic's axes come from METADATA, which lists one axes block for both files.

## 5. Handjet

### Takeaway
David Březina / Rosetta, OFL. In this pixel or modular font, ELSH (0..16, default 2) morphs the shape of each element through 23 shapes. ELGR (1..2, default 1) switches each grid unit from a single element to a 2×2 group. wght (100..900, default 400) sets the element size.

### Cited Findings
- Designer "Rosetta, David Březina". OFL, added 2020-09-11, copyright "2018 The Handjet Project Authors", source googlefonts/handjet. Registry default override ELSH=2. [METADATA.pb](https://github.com/google/fonts/blob/main/ofl/handjet/METADATA.pb)

| Tag | Name | Min | Default | Max |
|---|---|---|---|---|
| wght | Weight (element size) | 100 | 400 | 900 |
| ELGR | Element Grid | 1 | 1 | 2 |
| ELSH | Element Shape | 0 | 2 | 16 |

- README: "every glyph is composed using multiple copies of the same element. Each element can take 1 of 23 shapes and transition smoothly between them." wght "controls the size of the element". ELGR "controls how many elements are used per one grid unit": 1 = single element, 2 = group of 2×2 elements. Interpolating along ELSH "creates a rotation or disappearing effect for some of them". It was made for handjet printers (32-pixel vertical matrix), started in 2018, and Google sponsored the extension in 2019. [rosettatype/handjet README](https://github.com/rosettatype/handjet)
- ELSH stops (README table; named instances marked *): 0 Blank*, 1 Triangle*, 2 Square (default)*, 2.25 Lozenge*, 3.19 Block*, 3.36 Rectangle*, 4.00 Bar vertical*, 4.25 Bar diagonal up*, 4.50 Bar horizontal*, 4.75 Bar diagonal down*, 6.90 Rounded square*, 7.63 Squircle*, 8 Circle*, 8.69 Egg*, 8.86 Oval*, 9.50 Thinner oval*, 12 Clover*, 13 Flower*, 14 Star*, 14.25 Diagonal star*, 14.75 Big star*, 15 Spindle*, 15.37 Pin*, 16 Heart*. Between 2 and 2.5 the square rotates, and between 4 and 5 the bar rotates. [README](https://github.com/rosettatype/handjet). The STAT names match (read from the font).
- css2 URL (200, 9 faces incl. arabic, armenian, cyrillic, greek, hebrew, korean subsets):
  `https://fonts.googleapis.com/css2?family=Handjet:wght,ELGR,ELSH@100..900,1..2,0..16&display=swap`

### Inferences
- The README notes Safari artifacts at small sizes, and `-webkit-font-smoothing: antialiased` fixes them.

### Gaps
- The registry's generic ELSH range is 0..100. Handjet's actual range is 0..16, and that is what css2 accepts.

## 6. Doto

### Takeaway
Óliver Lalan, OFL, 2024 (added to Google Fonts 2024-09-27). Axes are ROND 0..100 (default 0) and wght 100..900. **The fvar default for wght is 900.**

### Cited Findings
- Designer "Óliver Lalan". OFL, added 2024-09-27, copyright "2024-2024 The Doto Project Authors (github.com/oliverlalan/Doto)". [METADATA.pb](https://github.com/google/fonts/blob/main/ofl/doto/METADATA.pb)

| Tag | Name | Min | Default | Max |
|---|---|---|---|---|
| ROND | Roundness | 0 | 0 | 100 |
| wght | Weight | 100 | 900 | 900 |

- Doto is "bit-map inspired, ... variable, monospace and geometric", built on a 6×10 matrix. One axis controls the size of the dots (wght) and one controls their roundness (ROND). [oliverlalan/Doto README](https://github.com/oliverlalan/Doto)
- css2 URL (200, latin-ext and latin):
  `https://fonts.googleapis.com/css2?family=Doto:wght,ROND@100..900,0..100&display=swap`

### Inferences
- ROND 0 gives square dots and 100 gives round dots, which follows the registry's definition (angular to rounded). In the browser, CSS font-weight (400 by default) controls wght, so unset weight does not render as 900.

### Gaps
- None.

## 7. Anybody

### Takeaway
Tyler Finck (Etcetera Type Co), OFL. wdth runs 50..150 and wght 100..900. Italic is a separate file (ital 0/1), not an axis.

### Cited Findings
- Designer "Tyler Finck". OFL, added 2022-03-02, copyright "2020 The Anybody Project Authors (github.com/Etcetera-Type-Co/Anybody)". Files are `Anybody[wdth,wght].ttf` and `Anybody-Italic[wdth,wght].ttf`. [METADATA.pb](https://github.com/google/fonts/blob/main/ofl/anybody/METADATA.pb)

| Tag | Min | Default | Max |
|---|---|---|---|
| wdth | 50 | 100 | 150 |
| wght | 100 | 100 | 900 |
| ital | 0 (roman file) | | 1 (italic file) |

The fvar values are identical in the roman and italic repo TTFs.
- css2 URL (200, 6 faces; CSS shows `font-stretch: 50% 150%`):
  `https://fonts.googleapis.com/css2?family=Anybody:ital,wdth,wght@0,50..150,100..900;1,50..150,100..900&display=swap`

### Gaps
- None.
