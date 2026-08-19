# metasense.dev, scraped for design ideas

Captured 2026-08-19. Five pages: `/`, `/about`, `/ai-integrations-new`, `/augmented-resources`,
`/case-studies`. Framer build, server-rendered. Frames in this folder are 1440px viewports
(plus one 390px mobile frame). This is research, not the site. Do not cite it from shipped pages.

The short version: it is the closest thing to a sibling of our own world I have seen. Pure
black field, old-master paintings vignetted into the dark, one serif doing almost everything,
gold as the only warm accent, letter-spaced caps labels, italics for the voice. A lot of it is
directly portable. Some of it is exactly what our hard bans exist to prevent. Both are noted.

---

## 1. The system, measured

| | metasense | ours |
|---|---|---|
| Field | `#000` flat, body and html | `#120E09` |
| Headline | Lora 400, 50px / 60px lh, `-0.04em` to `-0.05em` at display sizes | Archivo 200-500, `clamp(38px,4.4vw,52px)` |
| Body | **Lora 400 everywhere**, 15-18px, ~1.5 lh. The serif is the body face, not a display face | Archivo |
| Voice / emphasis | Lora *italic*, used for the last word or phrase of a headline ("the future. *Today.*", "*services.*", "*Faster.*") | Cormorant Garamond italic |
| Labels | Inter 500, 11-12px, uppercase, tracking `.18em` to `.28em` (some `.34em`) | Archivo, `--gold-label` |
| Display flourish | UnifrakturMaguntia (blackletter) for page titles on About and Case Studies; Cinzel Decorative for Roman numerals; Fragment Mono for code | none |
| Dim text | `rgb(105,105,105)` on black (≈3.6:1). **Fails AA.** It is also by far their most-used colour | `--dim .62` is the floor |
| Accent | `#c19a5b` gold (ours is `#C9A96A`; near-identical) | `--gold` |
| CTA | filled `#022e18` deep green, Lora caps, tracked, radius 6-8px; secondary is a ghost button with a 1px low-alpha border | green is banned here |
| Card tints | `#2b1a0e` brown, `#2a2410` olive, `#14201e` slate, `#1a1a1a` neutral | one field, no cards paint |
| Radii | 6 / 8 / 12 / 16 / 20 / 24px, `999px` pills for tags | 2px or none |
| Painting edges | every painting is masked to black with a `linear-gradient` / `radial-gradient` `mask-image`, top and bottom, sometimes all sides | pre-keyed `.webp` objects on the field |
| Third-party | Google Fonts, Framer runtime (~800KB HTML per page), framerusercontent CDN | zero |

**Heading sizes seen:** 120px (blackletter titles), 56-60px heroes, 40-50px section heads,
32-38px card heads, 24-27px sub-heads. Eyebrow labels 11-12px. Body 15-18px. Numbers 36px.

---

## 2. Ideas worth taking (and how they survive our laws)

### A. The About page is a parchment document floating on a painted sky
`09`-`12`. A cream sheet (`#f5f0e6`-ish) with a torn, deckled top edge, centred over a full-bleed
landscape painting that is blurred at the edges. Inside, in order: a blackletter title, an
italic one-paragraph intro, three tiny stats, a sepia engraving of a boat that bleeds to the
sheet's edge, a blackletter **drop cap** beginning the founding story, a left-aligned two-tone
headline (white-to-grey word fade), two Latin mottoes with an italic translation line and a
hairline rule under each, a marble statue cutout that **breaks out of the sheet's left edge**,
and a team section where portraits sit in ornate gold frames on a cream grid.

*For us:* this is the best idea on the site and it is almost our parchment footer turned into a
whole page. The founding story (1989, Bill & Vicki Clark; Laythan & Kristin Musgrave since
2019) set with a drop cap, and the purpose line ("to teach people who they are in Christ and
how to pray") set the way they set a motto: headline weight, italic gloss beneath, hairline
rule. The engraving is exactly our `.foot-obj` `mix-blend-mode: multiply` trick.
**Caveat, law 2:** a parchment sheet mid-page is a second deliberate break in the field. It
either lives in the footer zone of `about.html` (the footer grows into a document), or it needs
a DESIGN.md amendment. Do not just do it.

### B. Flanking portraits, centred statement
`06`, `16`. Two figures cropped hard at the left and right viewport edges, facing inward, fading
into black toward centre, and a serif statement between them. On `16` the figures are below
the headline; on `06` they flank it. It reads as a stage.

*For us:* directly portable with two keyed Passion paintings on the field. No gradient mask
needed; the keyed `.webp` already does the fade. Good candidate for the `visit.html` "what to
expect" statement or a `jesus.html`-adjacent moment.

### C. The statement that finishes as you scroll
`05`. A four-line centred serif statement where the trailing words are dimmed and brighten as
you scroll, so the sentence "completes" under the reader. Below it the paragraph is also
dimmed, and two buttons.

*For us:* law 3 says this is content, so it must be one-shot and never reverse. Their version
is scrubbed (reverses). The one-shot form (words arrive once, left to right, `--e-out`,
`--t-rise`) is legal and is a better version of the idea anyway. Never do it to a fact.

### D. Intro rhythm: headline left, two dimmed columns right, staggered arrival
`03`. Used on every page. A 40px serif headline in the left third, then two narrow paragraphs
in the right half at different vertical offsets, each arriving slightly later and slightly
dimmer than the last. Lots of air below before the next block.

*For us:* a good section opener pattern; we have the dim token for it. Keep the second column
at or above `--dim`, not at their grey.

### E. FAQ rows numbered in Roman numerals
`13`. I, II, III, IV in a decorative face in the gutter, question in the serif, a `+` / `-` at
the right, one open by default with the answer dimmed beneath. They sit in dark rounded boxes
over a floral painting.

*For us:* the numerals and the one-open-by-default are good for the answering desk on
`visit.html`. Set the numerals in Cormorant italic, drop the boxes (sections do not paint),
use a hairline between rows. Note their markup fakes the numerals with "11", "111", "1V"; a
screen reader says "eleven". Use real characters.

### F. Nav drawer with a status line
`02`. Hamburger only, top right. The drawer is a dark panel with five large serif links divided
by hairlines, then a short dim status sentence ("We are taking new projects for Q2 2026"), then
one button.

*For us:* the status sentence is the part to take. "Sundays at 10:00 AM. 110 Industrial Drive."
is the only status we will ever need. Not an overlay-blur drawer; a plain panel.

### G. Vertical edge labels
`01`, `17`. Brand name rotated 90° on the left edge, tagline rotated on the right, both in
tracked caps, both persist on mobile. Cheap, distinctive, costs no width.

*For us:* the home hero is frozen, so inner-page heroes only. "WAYNE CITY, ILLINOIS" on one
edge, "SUNDAYS AT 10:00 AM" on the other would be the honest version.

### H. Four-corner hero
`15`. Title centred at top, a short subtitle flanked by two hairlines, then two blocks of copy
pinned to lower-left and lower-right corners with a stat pair under each, the painting's
subjects between them.

*For us:* drop the stats (we have none and may invent none). Copy pinned to the corners over a
keyed painting is a good `media.html` hero.

### I. Spotlight carousel
`04`. A large painting in a soft circular spotlight, headline and dim paragraph in the left
third, cards overlapping the painting's lower edge, horizontal swipe, "SWIPE TO VIEW" with
chevrons as a tiny tracked label.

*For us:* the **overlap** is the idea (cards breaking the painting's bottom edge). The cards
themselves are tinted, rounded, glassy, with pill tags: all banned. The "swipe to view"
microlabel is fine.

### J. Case-study detail layout
Home frame 4 (not copied; see text dump). Sidebar list of three items left, detail right:
eyebrow, 40px serif title, two paragraphs, button, hairline, a row of **small-caps label over
big value** stats, hairline, then "Challenges / Solutions" as two columns of short lines with a
bullet and a check.

*For us:* the label-over-value row is the right way to set the address / time / phone on
`visit.html` (tabular lining numerals). The sidebar-list-plus-detail is a future media page
once real sermons exist.

### K. Footer
`08`. Closing painting band that fades to black above and below, two-line serif statement
(second line italic), one button. Then a footer split by a vertical hairline: brand wordmark
in tracked caps with a right-aligned dim paragraph and address on the left; three tiny
tracked labels (QUICK LINKS / LEGAL / SOCIALS) with serif links on the right; newsletter as an
underline input with an arrow; centred copyright.

*For us:* we already have the better footer (parchment). The right-aligned brand column
against a vertical hairline is a nice structural detail if the footer ever gets columns.

### L. Microcopy habits
Tiny instruction labels ("SWIPE TO VIEW & HOVER TO FLIP"), a reassurance line under the CTA
("We typically respond within 24 hours"), and period-voice flourishes ("'Tis the perfect time
to build", "hath arrived"). The last is a brand joke; the first two are real UX.

*For us:* instruction labels yes. Reassurance lines only if true (we cannot promise a response
window). No period voice.

---

## 3. What the site does that our bans exist to stop

Worth seeing in one place, because it is the same world done the way we were told not to.

- `linear-gradient` masks on every painting, `backdrop-filter` frosted cards over paintings
  (`ai-integrations` feature scenes, the "Speak with our team" card), pill tags, `999px` radii,
  `20-24px` card radii, glow rings (the hero circle).
- Count-up number statistics everywhere (107+, 21+, 4M+, 148+, 87%). Six stat rows on the
  home page alone.
- Green CTA, blue link colour, duotone photos tinted red / green / amber.
- Google Fonts, a ~800KB HTML page, Inter.
- Dim body text at `#696969` on black. Readable on a good monitor, fails AA, and the
  staggered-reveal trick makes the second column dimmer still.
- Heading semantics abused (`h1` on FAQ rows, on mottoes, on answers). Roman numerals faked
  as digits. "METASESNSE" typo in the hero edge label. Eight case-study cards sharing one
  placeholder description and one date.
- Full-bleed painting bands between sections (the closing CTA, the FAQ, the globe).

---

## 4. Ranked: what I would actually bring over

1. **B, flanking portraits** — legal as-is with keyed objects, strong, cheap.
2. **C, statement that completes** — one-shot version only. Not on facts.
3. **E, Roman-numeral answering desk** — real glyphs, hairlines, one open.
4. **A, the parchment document** — best idea, but needs an amendment or confinement to the
   footer zone. Decide on paper first.
5. **J, label-over-value row** for the visit facts.
6. **F, drawer status line** and **G, edge labels** on inner pages.
7. **D, the intro rhythm** as a section-opener template.

Everything else is either already ours, banned, or needs content we do not have.

---

## Source text

Full extracted copy of all five pages is in `content.txt` beside this file; the
useful bits are quoted above. The site's own copy is theirs; nothing from it belongs on ours.
