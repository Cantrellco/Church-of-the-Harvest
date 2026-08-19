---
name: project-conventions
description: Deep procedures for the Church of the Harvest site — regenerating painted objects, re-capturing the self-hosted fonts, the browser keying math, the reveal failsafe, and the dust field constants. Load before generating an asset, touching the head script, editing site.js, or changing anything on jesus.html.
user-invocable: false
---

CLAUDE.md carries the laws, tokens, facts and bans — assume they are already in context.
This skill is the procedural half: the things that were learned expensively and are easy to
get wrong a second time. DESIGN.md is the full record; this is the operating manual.

## The reveal failsafe — re-test after any head-script change

`site.css` hides every `.rv` on the strength of `html.js`, and `site.js` is what gives them
back. **Those two can fail apart.** The inline head script always runs; an external file can
404 or throw. Shipped naively, a failed script load leaves a page of invisible paragraphs —
measured on the first build as **0 of 14 elements visible** on the home page.

Three things fix it and all three are load-bearing:

1. The head script arms a **1800ms timeout** that removes the `js` class unless
   `window.COTH.revealed` has appeared.
2. The `<script>` tag carries `onerror`, so an outright load failure does not wait 1800ms.
3. `site.js` sets `COTH.revealed` at the top of the reveal block, which runs **first**, and
   every other component is called through `safe(name, fn)` so a throw in the carousel
   cannot take the reveal observer down with it.

**Verify in all three modes after any change here: script blocked, script throws, normal.**

**Watch the escaping.** A `\b` written into these files through a shell once landed as an
actual backspace (0x08), producing a regex that silently never matched — and it *renders*
as valid in a terminal, because the backspaces eat the preceding characters, so `grep` and
`sed` both appear to confirm the wrong thing. `classList.remove('js')` needs no regex and is
what is there now. Keep it that way.

## The fonts, and why a naive re-download breaks the type hierarchy

Two woff2 files, ~62 KB, self-hosted in `assets/fonts/`, and **zero third-party requests
on the whole site**. Since 2026-08-19 they are the church's own sign: **Jost** (the sign's
geometric, replacing Archivo) and **Great Vibes** (the sign's script, replacing Cormorant
Garamond, and replacing Lobster Two which shipped for a few hours the same day). Two rules
settle every call site, both taken from the sign itself: **a letterspaced line of capitals
is the geometric, never the script**, and **the script must JOIN**. Lobster Two was pulled
for failing the second: render `Harvest` and count the islands of ink, Great Vibes gives
one and Lobster Two gave four. A third file joined them later that day, by owner
direction: **Lobster Two** regular, 21 KB, for the last word of each manifesto line on the
home page (`Way`, `Truth`, `Life`) and nothing else. Three single words never reach the next
word, so the joining test does not bind them. Declared in `site.css` with
`design-law:allow banned-font`; used from `.v2body .mani-line em` in `index.html` and
`tools/build-fused.mjs` both. Upright, no `size-adjust`: its caps land within 2% of Jost's
and each word sets ~9% narrower, so nothing reflows.

**Google serves a different build of these files depending on how the CSS is asked for.** A
`curl`, or a `fetch()` from inside a page, is handed a variation-stripped copy; only a real
`<link rel=stylesheet>` load gets the one with the outline deltas. The stripped copy is
convincing — valid `wOF2` header, an `fvar` table, a sensible file size — and it renders
every weight from 200 to 500 **identically at 400**, silently flattening the entire type
hierarchy.

Measured: **0% ink difference** between weight 200 and 500 on the stripped file, against
**58.7%** on the correct one.

That trap is why the current files never touch the CDN. **Build them from the upstream
source TTFs**, which are always the full build:

```bash
python3 -m venv /tmp/f && /tmp/f/bin/pip install fonttools brotli
B=https://raw.githubusercontent.com/google/fonts/main/ofl
curl -sSfL -o 'Jost[wght].ttf' "$B/jost/Jost%5Bwght%5D.ttf"       # variable, wght 100-900
curl -sSfL -o GreatVibes.ttf "$B/greatvibes/GreatVibes-Regular.ttf"
U="U+0000-00FF,U+2000-206F,U+2122,U+2190-21FF,U+25C6,U+2726"
/tmp/f/bin/pyftsubset 'Jost[wght].ttf' --output-file=jost.woff2 --flavor=woff2 \
  --unicodes="$U" --layout-features='*' --no-hinting
```

`--layout-features='*'` is not laziness. Named lists drop things that matter: `tnum`, which
the site needs because it sets `tabular-nums lining` on every time, date, phone and index
number, and `calt`/`init`/`fina`, which is how a joining script picks its connectors. Jost
has no `↑ → ↗ ◆ ✦` — neither did Archivo or Cormorant, so those five already fall back to a
system face and nothing regressed.

**Verify by measuring ink, not by eye**: render the same word at two weights, count the lit
pixels, compare. A flattened hierarchy is almost invisible in a screenshot and obvious in a
measurement. `fontTools.pens.areaPen.AreaPen` over an instantiated variable font does this
without a browser; Jost as shipped measures **225.7%** more ink at 500 than at 200. Once the
file is right, the plain range form (`font-weight:100 900`) works.

**Then re-derive `size-adjust` before shipping.** Jost carries `106%`, computed from `OS/2`
metrics and not chosen: its x-height sits 12.5% under Archivo's, and 106% is the most that
still leaves every uppercase line narrower than Archivo set it, which is what keeps the
frozen hero safe. Great Vibes carries none, on purpose — at 100% it reproduces the outgoing
line widths to within 2%, so nothing reflows. `tools/og.html` repeats Jost's value in its
own `@font-face` block; if it drifts, every share card drifts with it.

Great Vibes is declared **twice from one file**, once `font-style:italic` and once `normal`.
It is already a slanted hand, so neither a synthetic upright nor a fake oblique may be
applied. Its ink runs 16% taller than the outgoing face (up to 0.807em, down to -0.351em)
and escapes the tight display line boxes by up to 17px at hero scale. That was measured on
real renders and clears every neighbour; re-measure if you touch those line-heights.

## Painted objects

`assets/obj/*.webp` — eighteen oil-painted objects in the hero's exact hand, generated at
2k/1:1 passing `assets/painterly.webp` as an `image`-role style reference.

The prompt structure: use the attachment **only** as a style reference for brushwork,
palette and value key; then a fixed style block (19th-century tonalist oil on linen,
impasto, canvas weave, strictly warm, no blue and no green, not photographic); then the
subject as an **isolated object study floating in a pure black void** — no table, no floor,
no backdrop, and no light spill reaching the frame edge.

**That last constraint is the whole ballgame.** The ground has to be genuinely black or the
key has nothing to work with.

**Keying happens at build time, not in the browser** (the cross is the exception — 32 frames
of alpha webp is 6 MB, a single still is not).

```
alpha = smoothstep(brightness, LO, LO + 26)     a short ramp, near binary
```

The obvious `alpha = brightest * 3` produces an alpha channel that is a near-copy of the
luminance channel — high-entropy, ~200 KB a file. The short ramp throws away the halo
gradation, which is the one thing not needed, and the same object lands at **35 KB**. Then
`trim()` to the real bounding box, fit inside 680px, `quality 76 / alphaQuality 55`.
Eighteen objects, 955 KB total, average 53 KB.

`FLOOR` raises the ramp's start per file, which removes a faint lit panel behind a subject
without touching the paint. Some generations come back unusable — drop them. The safety
filter also rejects innocuous prompts at random (a stone basin, a chapel bench and a pocket
watch all returned `nsfw`). Do not fight it; generate something else.

**Sizing:** objects are trimmed to their own bounding boxes, so aspect ratios differ wildly.
Anywhere several appear together, size by **height** with `object-fit:contain`. Matching
widths makes a tall lantern read as half the weight of a wide open book and knocks every
heading beneath them off a shared baseline.

## The turning cross

32 stills preloaded, keyed transparent in the browser, drawn to a canvas; scroll progress
picks the frame. `.cross-pin` and `.cross-notes` share one grid cell so they overlap — the
notes give the cell its height, the pin sticks inside it. No JS drives the pinning.

- The cross survives a full turn **only because it is chunky timber**. Prompt it as thick
  beams "like a railway sleeper" or the model paints a flat cut-out that collapses to a
  stick past 90°.
- **A flat wreath cannot turn in depth at all** — rotating a ring collapses it to a vertical
  sliver twice per revolution. Depth rotation is for solid volumes only; anything flat spins
  in-plane.
- The frames must keep a **pure black ground** (the key depends on it) and **never** take a
  `mix-blend-mode`.
- Frame 00 loads immediately because it is what the canvas shows at rest; the other 31 wait
  for an IntersectionObserver at `rootMargin: 200%`. Loading all 32 up front cost 1.15 MB
  before a visitor had scrolled anywhere.

## The dust field

`litness()` is the whole trick — a shaft of light at `LX 0.32, LY -0.14, ANG 0.19,
SPREAD 0.25`, tilted to echo the break in the hero. Dust clusters and brightens in the shaft
and all but vanishes away from it. **Uniform lighting is what made the first version read as
outer space; directional lighting is what makes it a room.** Per-particle alpha on flat
`fillStyle` circles — no gradient, no `shadowBlur`, no glow. The moment the shaft is painted
rather than made of discrete motes, it becomes a lens flare.

Other tells that were fixed: mote radius is `0.35 + pow(random(), 2.4) * 2.9` rather than a
uniform 1–1.6px; alpha scales with `litness(x,y)`; two thirds of motes settle and a third
rides a thermal, all with a sine wander. `.tooth` is `feTurbulence` at
`baseFrequency='0.86 0.42'` — denser across than down, so it reads as weave rather than TV
static — tiled at 200px, rasterised once, never animated.

Three couplings live inside `step()`: parallax by depth (`z` derived from mote size, not
randomised), a `swirl` that integrates scroll delta and pushes motes **sideways**, and
`shaftX` sliding `LX → LX + 0.14` across the page so the shaft reads as a window being
walked past. The pointer stirs motes within 140px (`p.hot`, decaying 0.93 a frame). Scroll
delta is clamped to ±260px so an anchor jump does not fling the field.

If you change these constants, **re-measure** rather than eyeballing. The field currently
moves 4.3× more while scrolling than at idle.

## The answering desk (removed 2026-08-19)

The automated `Ask A Question` panel was removed from every page, `site.css` and `site.js`
at the owner's request. Nothing automated answers for the church. Do not reintroduce a
bot or chat launcher; questions go to the phone number, the email, or a Sunday.

## Share cards

Five 1200×630 JPEGs in `assets/og/`, 373 KB total, generated by `tools/og.html` **in the
browser**, so they use the site's own type and painted objects and can never drift from it.
Open it with `?card=home|beliefs|visit|media|jesus` and screenshot `#card`.

The structured data deliberately has **no `geo` block**: the coordinates are not known, and
a wrong pin on a map is worse than no pin.

## Content rules that are not visual

- **Do not list individual sermon titles.** The site makes zero third-party requests by
  design, so any list would be hardcoded and stale within a week. Link the channel instead.
- **Do not tell a visitor to ask Bill or Vicki anything on a Sunday.** They planted the
  church in 1989 and led it until 2019. An earlier draft of the About page did exactly that.
- The Visit page has **no form, on purpose**, and says so. A form that quietly posts nowhere
  is worse than a phone number that works.
- **One home for each fact.** The FAQ lives on Visit, the beliefs on About, the media on
  Media. If the home page explains something twice, the second one is the bug.
