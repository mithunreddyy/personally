# Round four design references

Researched 2026-12-02. Every claim has a source next to it. Anything I could not confirm is marked **UNCONFIRMED** or listed under Gaps.

## 1. Rapid serial visual presentation (RSVP) for reading

### Takeaway
Kenneth Forster's 1970 paper is the standard credit for the name "RSVP". RSVP means showing one word at a time in a fixed spot. The 2016 review by Rayner et al. found a trade-off between speed and comprehension. Separate research found that RSVP hurts comprehension because the reader cannot look back at earlier words (these backward eye movements are called regressions).

### Cited Findings
- **Originator.** K. I. Forster, "Visual perception of rapidly presented word sequences of varying complexity", *Perception & Psychophysics* 8(4), July 1970. The paper reports four experiments on whether syntactic complexity affects perception of fast word sequences. [Univ. of Arizona listing](https://experts.arizona.edu/en/publications/visual-perception-of-rapidly-presented-word-sequences-of-varying-/); [Macquarie listing](https://researchers.mq.edu.au/en/publications/visual-perception-of-rapidly-presented-word-sequences-of-varying-/)
- The method was "dubbed rapid serial visual presentation (RSVP) by Forster (1970)". This is a later paper's attribution, not Forster's own wording. [Springer PDF, Perception & Psychophysics](https://link.springer.com/content/pdf/10.3758/BF03202369.pdf)
- **The idea.** Each word appears, one at a time and at a fast rate, in a single fixed position, so the eyes do not have to move. [Springer PDF](https://link.springer.com/content/pdf/10.3758/BF03202369.pdf)
- **2016 review.** Rayner, Schotter, Masson, Potter & Treiman, "So much to read, so little time: How do we read, and can speed reading help?", *Psychological Science in the Public Interest* 17(1), 4–34. The review finds "a trade-off between speed and accuracy". It also finds it "unlikely that readers will be able to double or triple their reading speeds" (from roughly 250 to 500–750 wpm) without losing comprehension, and that "language skill is at the heart of reading speed". Its keywords include RSVP and eye movements, and it addresses speed-reading apps. [WashU profile](https://profiles.wustl.edu/en/publications/so-much-to-read-so-little-time-how-do-we-read-and-can-speed-readi/); [SAGE](https://journals.sagepub.com/doi/10.1177/1529100615625998)
  - DOI conflict: the WashU profile gives 10.1177/1529100615623267, and a search result linked SAGE at .../1529100615625998. Check before citing.
- **Comprehension cost.** Schotter, Tran & Rayner (2014, *Psychological Science*) let readers see each word only once, which copies RSVP's lack of regressions. Comprehension got worse. The authors concluded that regressions help understanding, which calls into question apps that remove eye movements, such as Spritz. [SAGE abstract](https://journals.sagepub.com/doi/abs/10.1177/0956797614531148); [UCSD data record](https://library.ucsd.edu/dc/object/bb4916286v)
- **A counterexample.** A study of second- and third-grade pupils found that the two RSVP layouts tested gave better comprehension, but reading took longer. [PLOS ONE](https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0153786)

### Designer rules (inferred from the findings above, not taken from a guideline)
1. Provide pause, play, and step-back (rewind by word or sentence). Without regressions, comprehension drops (Schotter et al. 2014).
2. Let the user set the speed in wpm. Start near normal reading speed, about 250 wpm, not at 500+ (Rayner et al. 2016).
3. Keep the full text one tap away, and never make RSVP the only way to read. Auto-advancing content should have pause and stop controls. This matches WCAG 2.2.2 "Pause, Stop, Hide" ([W3C Understanding 2.2.2](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html)). That link comes from my own knowledge, and I did not fetch it in this session.

### Gaps
- I could not open the full text of the 2016 review (SAGE and PMC blocked automated access). Its specific statements about Spritz are **UNCONFIRMED** beyond the abstract and keywords.
- I found no source that sets out "required controls" for an RSVP reader. The control list above is my inference.

## 2. Zooming user interfaces (ZUIs) and semantic zoom

### Takeaway
Perlin & Fox's Pad (SIGGRAPH 1993) and Bederson & Hollan's Pad++ (UIST 1994) set up the zooming canvas. The Pad++ paper names "semantic zooming": at different scales an object shows a different representation, not just a smaller copy. Raskin's *The Humane Interface* (2000) proposed a whole desktop built as one zoomable plane, which he called ZoomWorld.

### Cited Findings
- **Pad.** Ken Perlin & David Fox, "Pad: An Alternative Approach to the Computer Interface", Proc. ACM SIGGRAPH 1993, pp. 57–64. Pad++ cites it as reference [18]. [Pad++ UIST '94 PDF](https://www.cs.umd.edu/projects/hcil/jazz/learn/papers/uist-94-pad.pdf)
- **Pad++.** Benjamin B. Bederson & James D. Hollan, "Pad++: A Zooming Graphical Interface for Exploring Alternate Interface Physics", UIST '94, pp. 17–26. [UMD PDF](https://www.cs.umd.edu/projects/hcil/jazz/learn/papers/uist-94-pad.pdf). A 1996 *Journal of Visual Languages and Computing* follow-up adds Perlin, Meyer, and Bacon as co-authors. [NYU PDF](https://mrl.cs.nyu.edu/publications/jvlc-96-pad/jvlc-96-pad.pdf)
- **Semantic zoom, defined (direct quote from the Pad++ paper).** "Pad++ is a natural substrate for representing abstraction of objects using what we term semantic zooming. It is natural to see the details of an object when zoomed in and viewing it up close. When zoomed out, however, instead of simply seeing a scaled down version of the object, it is potentially more effective to see a different representation of it. Perlin [18] described a prototype zooming calendar with this notion." [UMD PDF](https://www.cs.umd.edu/projects/hcil/jazz/learn/papers/uist-94-pad.pdf)
- The same paper adds: "Objects can be represented differently depending on their size" by using procedural objects. [UMD PDF](https://www.cs.umd.edu/projects/hcil/jazz/learn/papers/uist-94-pad.pdf)
- **Raskin.** *The Humane Interface* (Addison-Wesley, 2000) describes ZoomWorld, "a two-dimensional plane containing a graphical representation of every document on the computer". The user "can zoom out to see all the documents, or zoom in on any specific document in order to read and edit it." [Wikipedia](https://en.wikipedia.org/wiki/The_Humane_Interface); book chapter 6.2 on [O'Reilly](https://www.oreilly.com/library/view/humane-interface-the/0201379376/0201379376_ch06lev1sec2.html) (blocked for automated access, not read)
- ZoomWorld was the flagship demo of the Raskin Center's prototypes. [RCHI demos archive](https://www.raskincenter.org/rchi/demos)

### Designer rules
1. Each zoom level shows a different representation: a title or glyph when far, a summary in the middle, the full text when close. Do not just scale the same thing down (Pad++ definition).
2. Keep each object in a fixed place on the canvas so people can find it again by where it sits. This follows Raskin's spatial-memory argument as reported in secondary sources ([Medium/Arup](https://medium.com/arup-digital-news/did-the-father-of-the-mac-predict-miro-3229f71eac7e)).
3. Pair zooming with search. Raskin's ZoomWorld also had content search alongside flying around the plane (secondary sources, same link). **UNCONFIRMED** against the primary text.

### Gaps
- I did not read Raskin's primary text: O'Reilly blocked access, so his exact wording of the "zooming interface paradigm" is not quoted.
- I did not read the Perlin & Fox 1993 full text. Only the citation and Pad++'s description of it (zooming calendar) are confirmed.

## 3. Project Xanadu, visible connections, and OpenXanadu (2014)

### Takeaway
Ted Nelson's Xanadu, founded in 1960, proposes parallel documents shown side by side, with visible connections between matching passages. Quoted text is included by reference (transclusion) and can be traced back to its source. OpenXanadu (2014, built by Nicholas Levin with Nelson) is a browser demo of this idea.

### Cited Findings
- Project Xanadu calls itself "Founded 1960 * The Original Hypertext Project". It argues for "PARALLEL PAGES, VISIBLY CONNECTED" and "electronic documents with visible connections". [xanadu.com](https://xanadu.com/)
- Xanadu rule 6: "Every document can contain links of any type including virtual copies ('transclusions') to other accessible documents." Rule 7: "Links are visible and can be followed from all endpoints." [Wikipedia, Project Xanadu](https://en.wikipedia.org/wiki/Project_Xanadu)
- OpenXanadu "was made available on the World Wide Web in 2014", described as "a working deliverable". It is called open because "you can see all the parts", but as of June 2014 it was "not yet open source". [Wikipedia](https://en.wikipedia.org/wiki/Project_Xanadu)
- **Credits and mechanism.** Nicholas Levin built it with Ted Nelson in 2014. "Using cascading style sheets and other browser methods, Levin scrolls the various text sources." In OpenXanadu, "Only the origins of quotations (transclusions) are shown." [Nelson, "Visibly Connected Pages and Documents" (xUniverse-D6)](https://xanadu.com/xUniverse-D6)
- "The visible connection becomes a structural part of the writing, as fundamental as a paragraph or heading." [xUniverse-D6](https://xanadu.com/xUniverse-D6)
- Contemporary coverage of the June 2014 release. [kottke.org](https://kottke.org/14/06/pioneering-hypertext-project-xanadu-released-after-54-years)
- **Background paper.** Nelson, "Xanalogical Structure, Needed Now More than Ever" (ACM Computing Surveys, 1999). [UVic mirror](https://webhome.cs.uvic.ca/~mstorey/teaching/infovis/articles/Xanalogical%20Structure.htm)

### Designer rules
1. Put the source and the quoting document side by side, and draw a visible band or line between each quoted passage and its origin (xanadu.com, xUniverse-D6).
2. Links work in both directions. Each end of a connection is visible and can be followed (Rule 7).
3. Quoted text is shown in place and keeps a visible path back to its origin. It is never a silent copy (Rule 6; OpenXanadu shows transclusion origins).

### Gaps
- The live URL of the OpenXanadu demo was not confirmed. Neither Wikipedia nor xUniverse-D6 gives it. **UNCONFIRMED.**
- The exact launch day in June 2014 is not confirmed beyond "June 2014" (kottke URL and Wikipedia).

## 4. Natural language ("Mad Libs") forms

### Takeaway
Luke Wroblewski's post of 25 Feb 2010 reported that Vast.com saw conversion rise by 25–40% with Mad Libs-style forms. He noted the test changed other parts of the form at the same time. Later accessibility writing (Adrian Roselli, 2021) found that most implementations work poorly with screen readers, magnifiers, and translation tools. I could not find the "Vitamin T case study".

### Cited Findings
- **Source.** Luke Wroblewski, "'Mad Libs' Style Form Increased Conversion by 25-40%", 25 Feb 2010. The pattern was first seen in Jeremy Keith's Huffduffer sign-up form. [LukeW](https://www.lukew.com/ff/entry.asp?1007)
- **Finding.** Ron Kurti's team at Vast.com A/B tested Contact Dealer forms. "Mad Libs style forms increased conversion across the board by 25-40%." [LukeW](https://www.lukew.com/ff/entry.asp?1007)
- **Confounds.** The same test also changed the comments box into a "personalize this message" link and merged three phone fields into one. Wroblewski thinks these were unlikely to be the only cause. [LukeW](https://www.lukew.com/ff/entry.asp?1007)
- **Accessibility findings.** In browse mode a screen reader can read the sentence as a "muddied sentence". In forms mode the fields are not heard in the context of the sentence. Magnifier users struggled with long lines. Most versions translated poorly with automated tools. Roselli's conclusion: the accessibility, and therefore usability, of most implementations "leaves a lot to be desired". [Adrian Roselli, "Sentence Forms (not Mad Libs)", Aug 2021](https://adrianroselli.com/2021/08/sentence-forms-not-mad-libs.html)
- A 2013 Codrops tutorial, "Natural Language Form with Custom Input Elements", popularised the "natural language form" name. [Codrops tag page](https://tympanus.net/codrops/tag/natural-language) (the article itself was blocked for automated access, so its date and credits are **UNCONFIRMED**)

### Designer rules
1. Keep sentences short, with few blanks. Every blank still needs a real programmatic label (`<label>` or `aria-label`) that makes sense on its own, without the surrounding sentence (Roselli).
2. Keep lines short and blanks close to their words, so magnifier users do not lose the line (Roselli).
3. Do not claim a conversion lift for the pattern alone. The 25–40% came from a test with other changes at the same time (LukeW).

### Gaps
- **"Vitamin T case study": UNCONFIRMED.** Three searches found no source that ties Vitamin T to a natural language or Mad Libs form. It may have been confused with the Codrops or Huffduffer examples. Do not cite it unless the requester has the original link.
- I found no controlled academic usability study comparing sentence forms with standard labelled forms.

## 5. Archivo variable font: width axis

### Takeaway
Confirmed. On Google Fonts, Archivo by Omnibus-Type has a width axis (`wdth`, 62–125) and a weight axis (`wght`, 100–900), under the SIL Open Font License (OFL).

### Cited Findings
- In the google/fonts repo metadata: designer "Omnibus-Type", license "OFL", axes `wdth` 62.0–125.0 and `wght` 100.0–900.0, date added 2016-12-03. [google/fonts METADATA.pb](https://raw.githubusercontent.com/google/fonts/main/ofl/archivo/METADATA.pb)
- Specimen page: [Google Fonts – Archivo](https://fonts.google.com/specimen/Archivo). The page renders with JavaScript, so its content could not be read automatically; the metadata file above is the primary source.

### Designer rules
1. Use width for hierarchy. Narrow widths (toward 62) fit dense labels and long headlines into tight columns, and wide widths (toward 125) suit short display lines. Only values from 62 to 125 are valid.
2. Load it with both axes, for example `family=Archivo:wdth,wght@62..125,100..900` in the Google Fonts CSS2 API. Then set `font-stretch: 62%–125%` or `font-variation-settings: "wdth" N`.
3. OFL allows free use, embedding, and self-hosting. Keep the licence file with any self-hosted copy.

### Gaps
- I did not check the CSS2 API URL syntax against a live request. It follows Google's standard axis-range format.
- `font-stretch` support details are not cited here.
