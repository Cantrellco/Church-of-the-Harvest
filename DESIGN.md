# Church of the Harvest — design system

Wayne City, Illinois. Static site, five pages, no build step.

## Run it

```
npm install     # once
npm run dev     # http://localhost:3000 with live reload
```

Save any `.html` file or drop a file in `assets/` and the browser reloads itself.

## The real facts (never invent alternatives)

| | |
|---|---|
| Address | 110 Industrial Drive, Wayne City, IL 62895 |
| Service | Sundays at 10:00 AM, one service |
| Phone | (618) 895-3229 |
| Email | contactcoth@yahoo.com |
| Planted | 1989, by Bill & Vicki Clark |
| Purpose | "to teach people who they are in Christ and how to pray" |

One more date is real but appears only inside the pastors' own letter on the Visit
page: **1987**, the year the Clarks graduated from Rhema Bible Training Center in
Tulsa, Oklahoma. It is the church's own copy, supplied verbatim by the owner
(committed 2026-08-19), and the line carries `facts:allow year`. Do not repeat it
anywhere else.

The ministries are real too, supplied by the owner on 2026-08-19, and their age and grade
ranges are the only other numbers permitted. They appear on the home ministries rail only:
Sunday Morning Service (Sundays at 10:00 AM) · Sunday Evening Service / Bible Study ·
Wednesday Night Prayer · Nursery, ages 0 to 3 · Kinderchurch, ages 4 through kindergarten ·
Children's Church, 1st through 4th grade · Harvest Rush Youth Group, 9th through 12th grade ·
Young Lions, young adults. The evening service and Wednesday prayer carry **no clock time**;
none is known, so write none. Open with the owner: the footer and this table still say
"one service".

Thirty-seven years as of 2026. No other numbers, dates, prices, or statistics may appear anywhere. No invented staff names, no fabricated event dates, and no sermon titles until real ones exist.

## Files

```
index.html   about.html   visit.html   media.html   jesus.html    the site
404.html                               not-found, in the site's own voice
assets/site.css                        every shared rule
assets/site.js                         every shared behaviour
assets/fonts/*.woff2                   3 self-hosted faces, 100 KB
assets/obj/*.webp                      18 keyed painted objects
assets/og/*.jpg                        5 social share cards
assets/passion/*.webp                  the fifteen Passion paintings, full size
assets/passion/w900/                   the same fifteen at carousel size
assets/cross/f-00..31.webp             the turning cross turntable
assets/favicon.svg                     cream ✦ on the field
tools/og.html                          the share-card generator
tools/responsive.mjs                   phone-sized WebP beside each photo master (assets/v2/*-800, -h1000, -1000, -1200, -1400)
sitemap.xml   robots.txt
_retired/                              gatherings.html, out of the nav
DESIGN.md                              this file
DOSSIER.md                             the 2026 research this build was set against
```

## The fonts are the church's own sign

**Since 2026-08-19, at the owner's direction, the type is taken from the sign on the building at 110 Industrial Drive.** (The script went through three rounds that day: Lobster Two, then a flip of the hero lockup, then Great Vibes. Only the last survives.) The sign sets two things and the site now sets the same two: a Futura-class geometric in caps (`OF THE`, `WINNERS IN CHRIST`, `EST. 1989`) and a **joined** script (`Church`, `Harvest`). **Jost** is the geometric and replaces Archivo everywhere it stood; **Great Vibes** is the script and replaces Cormorant Garamond italic everywhere it stood. Both are OFL, and both licences ship in `assets/fonts/`.

**The script has to join, and that is not a preference.** The sign is cursive: a stroke leaves each letter and arrives at the next. Most free "script" faces are brush *flavoured*, every letter drawn standing alone, and they read wrong beside it. Lobster Two shipped here first and is one of those; the owner spotted it immediately. The test that settled it is mechanical: render the site's own words, count the islands of ink. Great Vibes draws `Harvest` in **one** unbroken stroke, Lobster Two in **four**, Kaushan Script in **seven**. Apply that test to any replacement. The joins live in the outlines, not in OpenType substitution, so no feature setting rescues a face that lacks them (verified across `calt`, `clig`, `salt`, `swsh`, `dlig` and `ss01`-`ss12`, none of which changed a single count). It is also why the faces are subset with `--layout-features='*'`: a narrower list drops `calt`, `init` and `fina`, which is how a joining script picks its connectors.

**One amendment, later the same day (owner direction): Lobster Two is back for exactly three words.** The last word of each manifesto line on the home page - `Way`, `Truth`, `Life` - is set in it, and nothing else on the site is. The joining test that removed it is about the voice, and single words that never have to reach the next word do not sit under it. It is declared in `site.css` beside the other two faces, carries `design-law:allow banned-font` there, and is used from one rule in the fused home's shim block (`.v2body .mani-line em`, mirrored in `tools/build-fused.mjs` so a rebuild reproduces it). Built the same way as the others, subset from `ofl/lobstertwo/LobsterTwo-Regular.ttf`: 21 KB, upright, because the face is already a drawn script and must not take a synthetic oblique. **No `size-adjust`, and none is wanted**: its caps sit at 0.754em against Jost's 0.742em after that face's 106%, its x-height within 3%, and each of the three words sets about 9% narrower than Jost set it, so it gains presence without moving a line. Its ink spans 0.750em up to -0.250em, inside the 1.06 line-height. It is not preloaded - the frozen hero owns those two `<link rel=preload>` lines - and `font-display:swap` covers the one screen of distance.

The one rule that decides ambiguous call sites: **a letterspaced line of capitals is the geometric, never the script.** That is what the sign does, and it is why the bar mark, the hero mark, the share-card mark and the fused home page's uppercase `h1`/`h2` all took Jost rather than the script even though they were Cormorant before.

Two woff2 files, 62 KB, and **zero third-party requests on the whole site**.

**Google serves a different build of these files depending on how the CSS is asked for.** A `curl`, or a `fetch()` from inside a page, is handed a variation-stripped copy; only a real `<link rel=stylesheet>` load gets the one with the outline deltas. The stripped copy is convincing: valid `wOF2` header, an `fvar` table, a sensible file size. It renders every weight from 200 to 500 **identically at 400**, silently flattening the entire type hierarchy.

Measured: 0% ink difference between weight 200 and 500 on the stripped file, against 58.7% on the correct one.

The Archivo and Cormorant files were captured by watching what Chrome actually requests while rendering. **The Jost and Lobster Two files sidestep the CDN entirely**, which is better: they were subset with `pyftsubset` from the upstream source TTFs in `github.com/google/fonts` (`ofl/jost`, `ofl/greatvibes`), which are always the full build. Refresh them from source the same way.

**Verify by measuring ink, not by eye**: render the same word at two weights, count the lit pixels, and compare. A flattened hierarchy is almost invisible in a screenshot and obvious in a measurement. Jost as shipped measures **225.7%** more ink at weight 500 than at 200.

Once the file is right, the plain range form (`font-weight:100 900`) works. Discrete per-weight blocks are not required; that was a wrong theory held briefly on the way to the real cause.

**Jost's `size-adjust` is load-bearing and is not a taste call**: its x-height sits 12.5% under Archivo's, so `106%` keeps body copy legible while still leaving every uppercase line *narrower* than Archivo set it, which is what makes the frozen hero safe to reface. Engines without `size-adjust` (Safari 16 and earlier) land within 2% of the old line widths, so the degradation there is weight, not layout.

**Great Vibes deliberately carries none.** It sets `Church of the` at 3.931em where Lobster Two set 3.993em, so at 100% it reproduces the outgoing line widths to within 2% and nothing reflows; its x-height sits 10% under Cormorant's, the same relation the voice has had to the body face since the first build. What it does bring is ink 16% taller, climbing to 0.807em and descending to -0.351em. That escapes the tighter display line boxes by up to 17px at hero scale, which was measured on real renders rather than assumed: it clears every neighbour, and the footer lockup's `H` swash reaching under the line above is deliberate. Re-measure if any of those line-heights change.

One file answers to both `font-style: italic` and `font-style: normal`. The face is already a slanted hand, so a call site asking for normal must not be handed a synthetic upright, and one asking for italic must not be given a fake oblique on top of the real slant.

## Share cards

Five 1200x630 JPEGs in `assets/og/`, about 530 KB total (regenerated 2026-08-19, first for the Caffeine palette and then again for the sign's faces), generated by `tools/og.html` in the browser so they use the site's own type and painted objects and can never drift from it. `tools/og.html` carries its own `@font-face` block: it must repeat `site.css`'s `size-adjust` value for Jost or the cards drift from the pages they advertise. Open it with `?card=home|beliefs|visit|media|jesus` and screenshot `#card`.

Every page carries `og:` and `twitter:` tags, a canonical link, `theme-color` and `color-scheme`. Home and Visit also carry `Church` structured data, which is how a rural church is actually found. It deliberately has **no `geo` block**: the coordinates are not known here and a wrong pin on a map is worse than no pin.

**One launch blocker:** every `og:url`, `og:image` and `canonical` is root-relative. Relative image URLs work in Slack, Discord and iMessage, but several crawlers require absolute. Set the real origin in all six pages, `sitemap.xml` and `robots.txt` at launch.

## Printing

A statement of faith gets printed and handed to people, which is half of why the articles on About are never collapsed. So printing has to work, and there is a `@media print` block that makes it.

**The rule that matters most is the first one.** A reveal that has not been scrolled into view sits at `opacity:0`, and printing takes the document exactly as it stands, so without an override a print of the beliefs page comes out **mostly blank**. Everything else in that block is ink economy: white ground, chrome and painted marks hidden, links underlined with their URLs appended, and `break-inside:avoid` so no article splits across a page.

Two traps found by actually printing it rather than assuming:

- **Hiding a grid child does not remove its column.** `.art` is `58px 1fr`, the 58px column holds the painted mark, and hiding the mark alone left the prose in a 58px column printing one word per line. The grid has to be unset too.
- **Nothing may stay sticky.** A sticky element prints once, in place, on top of whatever is under it.

## Accessibility

Audited with axe-core against WCAG 2.0/2.1 A and AA plus best-practice. **About, Visit, Media and 404 report zero violations.** Two known exceptions, both reasoned:

- **`index.html`, 48 nodes.** The manifesto's word-by-word lit type sits at `opacity:.13` before its section is reached. Measured with the section centred, where a person actually reads it, the minimum is **0.639** and nothing is below the floor; under `prefers-reduced-motion` the words never dim at all. Any scroll-revealed text has this property and axe flags all of it.
- **`jesus.html`, 1 node.** The skip link, measured while parked off-screen. Ink on the accent is 15:1 when visible.

Fixed in this pass, and each one was real:

- **No skip link existed at all.** Every page now opens with one, and it is the first focusable element, so a keyboard user is not walked through the whole masthead on each page. It parks off-screen by `translate`, never `display:none`, because a hidden element cannot take focus.
- **The dim floor compounds, and that is easy to miss.** `.lstep` sits at `--dim` (.62) and its number and prose each carried their own alpha on top, rendering at .38 and .51 effective. Anything inside a dimmed container must use a **solid** colour. Audit for this whenever a component dims a whole block.
- Footer column labels were `<h4>` directly after `<h1>`, breaking heading order. They are `<h2>` now.
- The page hero was a second `<header>`, giving every interior page two banner landmarks. It is a `<section>` inside `<main>` now, which also means the skip link lands on the `h1`.
- The bar sat outside any landmark.
- The ghost word is drawn from a `data-ghost` attribute through `::before`, so there is no text node for a contrast checker or a screen reader to trip over.

## Performance, measured

FCP 84 to 180 ms, CLS 0, no console errors, zero external requests.

| page | first load was | is now |
|---|---|---|
| index | 1815 KB | **728 KB** |
| media | 1401 KB | **599 KB** (634 KB after viewing all fifteen paintings) |

Two things did that, and both are worth keeping:

- **The cross frames no longer load on page load.** Thirty-two frames is 1.15 MB and the cross sits six screens down, so the home page was pulling all of it before a visitor had scrolled anywhere. Frame 00 loads immediately because it is what the canvas shows at rest; the rest wait for an IntersectionObserver at `rootMargin: 200%`, roughly two screens out. By the time the cross is on screen the set is in memory and the turn is never seen half-loaded.
- **The Passion paintings are served at the size they are shown.** The carousel uses `assets/passion/w900/` (4.04 MB down to 574 KB across fifteen) and the featured image a 1400px cut. The full-size originals stay for `jesus.html`, where they are full-bleed. Verified at 2.43x and 2.3x device pixels, so neither is soft.

Each page carries only its own layout CSS inline. If a rule would be useful on a second page it belongs in `site.css`.

## The four laws

**1. The home hero is frozen.** On `index.html`, everything from `<!DOCTYPE html>` through the hero's closing `</header>` is locked: the painterly storm, its type, its layout, its CSS. Those rules stay inline in `index.html` precisely so the lock is literal. To edit the home page, work below `</header>`.

Two amendments, both 2026-08-19 and both owner direction. **Colour:** when the whole site moved to the Caffeine palette (see Tokens) the hero's inline colour literals moved with it, so that the hero and the field under it are one ground. That was a colour substitution only: the same alphas, the same rules, the same layout. **Type:** when the whole site moved to the sign's faces, the hero moved with it, because a hero in the old type is the one place a visitor would see the site disagree with the building. `.hero-mark` took Jost. The title lockup was refaced in place: `.t-serif` took the script at `clamp(74px,12.4vw,168px)` and `.t-sans` kept its geometric, now Jost, at `clamp(55px,9.4vw,136px)`, both grown ~15% purely to hold the lockup's old optical width since each new face sets its string narrower than the old one did. Measured after: within 5% of the width it had, and 390px still has zero horizontal scroll. **A flip of the two lines was tried the same day and reverted at the owner's direction** - the first line in letterspaced geometric caps over the big word in script, which is the sign's own order, but not what the owner wanted on the page. Do not re-propose it. Nothing else in the hero moved, and the lock on everything else stands.

The nav labels inside it are the one thing that has moved, and only to follow the site's page list. It is now `Home · Beliefs · Visit` and `Media · Jesus`.

**2. One continuous field, no section separation.**

- `html` **and** `body` both carry `#111111` (`--black`). Both: a cross-document view transition flashes white canvas if `html` is left unpainted.
- **Every section between the header and the footer computes to `background-color: rgba(0,0,0,0)`.** No section paints its own background. Ever.
- No section-level `border-top` / `border-bottom`. Hairlines live *inside* components only.
- No full-bleed photo bands in the body. Photographs are framed cards floating on the field.
- A fixed drifting particle canvas (`z-index:-1`) sits behind everything and never scrolls away.
- The cream footer (`--cream`, still called "the parchment footer" throughout this document and the class names) is the single deliberate break.

`jesus.html` now shares the field (2026-08-19): `--black` ground, the tooth, a transparent stage. The one licensed exception is the film itself. Its fifteen paintings are full-bleed inside a sticky stage, because they are the content and not a band behind it, and the stage opens from a framed card on the field and falls back to the field at the end so the room is never left.

**3. Motion has three classes and they never mix.**

| class | what it is | mechanism | reverses? |
|---|---|---|---|
| **Narrative** | content arriving for the first time | one-shot, triggered | never |
| **Device** | something indicating position or state | scrubbed, welded to scroll | always |
| **None** | information | present at first paint | n/a |

**Scrub what indicates position. Trigger what delivers content. Never animate a fact.**

No infinite loops anywhere. The dust canvas is the only ambient system on this site and it is already coupled to scroll. No countdown, no pulsing dot, no marquee on a clock, no ambient hero drift (ambient means clocked by time; the interior hero's scrub-driven lag is a Device, reverses with the scroll, and is not this).

The one exception that used to exist (the answering desk's wait indicator, `.msg.wait i`) left with the desk on 2026-08-19. There are no exceptions now.

**4. The authored HTML is the finished page.** Reveals hide themselves only under `html.js`, and `site.js` is what gives them back. See "The failsafe" below, because those two can fail apart and once did.

### The field is a room, not a night sky

**The dust canvas lives on the home page only (2026-08-19).** The owner saw the motes on the interior pages as stray dots and asked for them gone, so `about`, `visit`, `media` and `404` no longer carry `<canvas id="field">`. Those pages are the plain `--black` ground. Everything below describes the home field.

**And on the fused home it stands down (2026-08-19, later the same day).** The transplanted `.v2body` paints an opaque `#111111` from the hero's bottom edge to the footer's top, the hero is a painting and the footer is cream, so nothing can see through to the canvas: measured by filling it solid magenta and diffing screenshots with it shown and hidden at eleven scroll positions, 0 pixels. Running 190 motes at 60fps under that was a battery cost on a phone with no pixel to show for it, so `safe('field')` returns before building its loop when `.v2body` computes to an opaque background. The decision is read from the computed colour, not a flag, so the canvas stays in the markup and lets itself back in the moment that body is made transparent. The pointer tracker bails with it (`COTH.stir` is how it knows).

The first drifting canvas read unmistakably as outer space, for four specific reasons:

| starfield tell | what it is now |
|---|---|
| every mote the same 1–1.6px | `r = 0.35 + Math.pow(random(), 2.4) * 2.9` |
| uniform alpha regardless of position | alpha scales with `litness(x,y)` |
| every mote rising | two thirds settle, a third rides a thermal, all with a sine wander |
| flat black with no surface | `.tooth`, anisotropic noise at `opacity:.055` |

**`litness()` is the whole trick.** A shaft of light high and left of centre at `LX 0.32, LY -0.14, ANG 0.19, SPREAD 0.25`, tilted to echo the break in the hero. Dust clusters and brightens in the shaft and all but vanishes away from it. Uniform lighting is what made it space; directional lighting is what makes it a room. Per-particle alpha on flat `fillStyle` circles: no gradient, no `shadowBlur`, no glow. The moment the shaft is painted rather than made of discrete motes, it becomes a lens flare.

**`.tooth`** is the other half: an SVG `feTurbulence` at `baseFrequency='0.86 0.42'` (denser across than down, so it reads as weave rather than TV static), tiled at 200px, rasterised once, never animated.

### The field answers the scroll, and the pointer

Three couplings, all inside `step()`:

**Parallax by depth.** Every mote carries a `z` read off its own size, `0.16 + ((r-0.35)/2.9)*0.84`. Scroll delta displaces each by `dy * p.z * 0.34`. Deriving depth from size rather than randomising it is what makes it read as a room with air in it.

**A disturbance that settles.** `swirl` integrates scroll delta at `swirl*0.90 + dy*0.10` and pushes motes sideways, scaled by depth. Sideways is the important part: without it, scrolling just slides the dust like a texture.

**The light moves.** `shaftX` slides from `LX` to `LX + 0.14` across the page's scroll range, so the shaft reads as a window being walked past.

**The pointer stirs the air it passes through.** Motes within 140px are pushed outward and brightened (`p.hot`), decaying at 0.93 a frame. This is the one place the pointer and the field meet. `COTH.stir(x,y,speed)` is called from the `pointer` block's rAF loop in `site.js`, which only arms when `#field` is on the page and stops once the pointer settles.

Scroll delta is clamped to ±260px so an anchor jump does not fling the field at once. Measured: the field moves 4.3× more while scrolling than at idle. If you change the constants, re-measure rather than eyeballing.

## Tokens

**The palette is the 21st.dev community theme "Caffeine" (by @serafimcloud), dark mode, adopted site wide on 2026-08-19 at the owner's direction.** The raw theme as captured, in oklch, is in `research/caffeine/caffeine-dark.raw.css`; the translation script that applied it is `research/caffeine/apply-caffeine.mjs`. The token *names* are the site's original ones and were kept so that no call site had to change; read them as roles, not as colours. `--gold` is the accent, `--parchment` the brightest text, `--ivory` body text, `--cream` the one light surface.

```
--black        #111111   the field.                     Caffeine background
--black-deep   #0B0B0B   the Passion page's darker ground (derived: the field stepped down)
--surface      #191919   the opaque bar, any raised plane. Caffeine card
--parchment    #EEEEEE   the brightest text, 16.3:1.    Caffeine foreground
--ivory        #EEEEEE   body text (Caffeine draws body and headline in one ink)
--cream        #FFE0C2   the footer, the single light surface. Caffeine primary
--gold         #FFD1A3   the accent, 13.4:1 on the field. Caffeine primary warmed
                        one step (2026-08-19, owner request): the theme ships the
                        accent and the footer surface as one hex, and at that
                        lightness the accent read washed out on a wide-gamut
                        display. Same hue, same saturation, L .88 to .82.
--gold-lit     #FFE6CC   hover (derived: the accent at L.905, the same step up)
--gold-deep    #644A40   large accent text on cream, 6.4:1. Caffeine light primary
--gold-label   #582D1D   12px labels on cream, 9.2:1.   Caffeine light secondary-foreground
--ink          #111111   text on cream
--ink-soft     #393028   secondary text on cream, 10.3:1. Caffeine secondary
--dim          .62       the floor for any real text on the field
```

Two Caffeine values were refused: `primary-foreground` (a dark teal) and `sidebar-primary` (pure blue), because no blue or green accent may appear on the site. Text on the accent is `--ink` instead. Caffeine's `radius` (0.5rem) was not carried over either; the site stays at 2px or none.

The fused home body (`.v2body`, generated from coth-main) gets the same palette at build time: `tools/build-fused.mjs` carries a `V2_PALETTE` lookup that rewrites coth-main's tokens and raw literals, so coth-main itself stays untouched. The dust motes (`site.js`) are Caffeine's primary, foreground, and light secondary.

**The dim floor is a law.** Foreground at `.62` over the field measures 6.7:1 and passes AA; `.4` measures 3.4:1 and does not. The lit-spine steps used to sit at `.4`. Nothing readable may go below `.62`.

## Motion tokens

Five curves, each with one job. Nothing else may be invented at a call site.

```
--e-out    cubic-bezier(.22,1,.36,1)   arrivals. ~90% of the site
--e-in     cubic-bezier(.5,0,.75,0)    exits only, never an arrival
--e-inout  cubic-bezier(.83,0,.17,1)   A to B, both ends on screen
--e-micro  cubic-bezier(.33,1,.68,1)   under 40px, and colour
--e-lin    linear                      scroll-driven timelines only
```

Quint rather than expo: expo front-loads about 90% of its travel into the first third and reads as a product launch.

Seven durations. There is no eighth.

```
--t-tap    90ms    :active press
--t-micro  140ms   hover-in: colour, border, a few px of travel
--t-ui     260ms   dropdown, accordion, a message arriving
--t-panel  460ms   nav overlay, the ask panel
--t-nav    520ms   the cross-document view transition
--t-veil   700ms   one half of the curtain
--t-rise   820ms   section reveal, editorial line rise
```

**Hover is asymmetric and that is deliberate.** Every hover responds in `--t-micro` and un-hovers over `calc(var(--t-micro)*2.1)` using `--e-in`. Implement by putting the leave on the base rule and the enter on the state rule. That asymmetry is most of why an expensive site feels responsive without feeling twitchy, and it costs nothing.

Stagger: `--s-ui 55ms` for grouped UI (capped at 6 via `min(var(--i),6)`), `--s-line 110ms` for editorial lines, `--s-word 45ms` for words in one line (one element per page, ever). Duration must be 8× to 15× the step or a group reads as a queue instead of one moving mass.

## Type

- **Jost** 200/300/400/500 — everything structural. Display headings at 200. It is the sign's geometric, and it takes every letterspaced line of capitals, including the marks that used to be Cormorant.
- **Great Vibes** — the voice: emphasis words inside headings, marquee words, verse quotes. It is the sign's script, and it is a **joined** hand, which is the property that matters. It never sets a letterspaced capital line, and it never sets a paragraph.
- One heading scale for section headings sitewide: `clamp(38px,4.4vw,52px)`. The interior hero `h1` is display type at `clamp(44px,7.2vw,100px)` (see The interior page hero) and the home hero is frozen; neither is a second section scale. Do not introduce another.
- Eyebrows: 11.5px, `letter-spacing:.24em`, with a `✦` mark.
- `text-wrap:balance` on headings, `pretty` on body, `tabular-nums lining` on every time, date, phone and index number.

## Components

All of these live in `assets/site.css` and `assets/site.js`.

**Buttons** — square-cut `2px`, uppercase, `.22em`. Three tiers with three different hovers, so hover is hierarchical rather than uniform:

- `.btn-gold` (primary, one per page): the label **rolls**, two stacked spans in one clipped box, the incoming 30ms behind so the exit leads.
- `.btn-line` (secondary): a solid gold plane sweeps up behind the label from `transform-origin:bottom`, and retracts out the *opposite* edge on leaving (`origin:top` on the base rule) so it is one continuous move rather than a rewind. This is the veil again at a smaller scale, which is what makes the button belong to this site rather than a UI kit.
- `.go` (tertiary): a rule that draws itself in full gold over a dim one.

**The painted object** — every accent piece on the site is one of these. See below.

**The interior page hero** (`.ph`) — the poster headers are gone. A page now opens with the field running from pixel zero, its own name standing behind the words as a giant ghost, and one painted object leaning in off the top-right corner at 13°. Structure: eyebrow → h1 → lead → an ornament rule broken by the ✦. Adapted from the interior heroes at fusioncoffeeshop.com, measured section by section; the ghost word and the corner object are theirs, the painted object and the palette are ours. It also fixes something the poster headers never could: there is no seam to dissolve, because there is no band.

*Warmed 2026-08-19* (owner: "dull and lifeless", and no painting route, nothing removed). Four moves, all in the system's own vocabulary: the ghost is gold at `rgba(255,224,194,.075)` rather than grey at `.05`, so it reads as light on the field; the h1's italic word takes `--gold`, the one place the accent enters display type; the object stands at `.8` and sits **beside the copy** rather than off the top corner (owner: the hero felt "so left", with the right half empty; left alignment and the top-left ghost stay). It is sized by height, `clamp(320px,66vh,660px)` in a `40vw` right-anchored contained box, seated a little above centre (`top:44%`), so the tall door and the wide open book land at the same weight, still at 13°; it steps down under 1100px so it never runs under the lead, and under 720px it returns to the corner at `.4`. The h1 runs to `18ch` at `clamp(42px,6.6vw,92px)` and the lead to `66ch` (`50ch` under 1000px so it never runs under the object). The object is the one thing in the hero that arrives **from somewhere**, leaning in from a little further off the edge on the `.rv` clock, one-shot, never reversing (the ghost rises with the eyebrow on the same clock); and the ornament is drawn rather than placed, the ✦ landing first and the two rules growing outward from it over `--t-rise` (`.go` and the menu rows, at hero scale). Reduced motion keeps every end state and crossfades. The dust canvas stays off the interiors; see below.

*Second pass, same day* (owner: "still a little dull", naming flatness, quiet type, stillness after landing, and too little colour). **Depth:** the object is seated so the h1 meets it, tall objects nudged further in per page via `--obj-x` inline on the `img` (`-14%` door, `-8%` cross; wide objects keep the `2%` default), and on About the book overlaps the ghost's tail, so the hero has a back, a middle and a front. **Type:** h1 `clamp(44px,7.2vw,100px)`, `line-height:.98`, `-.03em`, the serif word `1.1em`; lead `clamp(16.5px,1.45vw,20px)` to `64ch` (`48ch` under 1100px). **Colour:** object at `.9`; a gold hairline under the h1's italic word, drawn left to right once the line has landed (`.go` at display scale). **The drift:** as the page scrolls away the ghost lags `26vh` and the object `11vh` over the first viewport, the words travel with the page. Device class, `animation-timeline: scroll(root block)` through a registered `--drift` custom property, zero JS, reverses exactly, off under reduced motion and absent in engines without scroll timelines. This is the owner's deliberate exception to "no parallax", scoped to the interior hero's ghost and object; the Passion paintings and every photograph stay unmoved. The hero clips sideways only (`overflow:clip visible` under `@supports`) so the lagging object is never sliced by the section edge. The arrival lives on `transform` and the drift on `translate`, and the `.rv` transition list names only `opacity` and `transform`, so the scrubbed property can never inherit an easing; do not merge the two.

*Phones (2026-08-19, the mobile pass).* Under 720px the corner belongs to the floating MENU pill, so the object keeps the corner but under it: 184x160 (128x112 under 360), `top:calc(var(--bar-h) - 14px)`, hanging 30% off the right edge at the ghost word's height and ending before the h1 begins, so the headline is never set across it. It used to start above the bar with the pill across its face (at 390: pill 14 to 62px, object -58 to 232px). Two placements were tried and rejected: beside the h1 (the church sat under `Industrial Drive`) and bottom-right (it overlapped the lead). The h1 steps to `clamp(38px,10.8vw,44px)` there: 44px from 408px up, 38px (the sitewide heading floor) at 352px and below, the same scale with a lower floor rather than a second scale, so a 360px phone keeps `Drive` off a third line; the lead takes its full measure back. Between 721 and 1100 the object stands beside the copy at its full size and the h1 and lead are capped to `min(18ch,54vw)` and `min(48ch,54vw)`, because at 844x390 and 768x1024 `the Truth,` ran straight across the open Bible and the lead under the church. From 1101 up the desktop composition is as it was, headline meeting the object.

**The bar** — fixed, opaque `#130F0A` (translucent lets parchment type bleed through, and blur is banned as glassmorphism). Interiors carry it from the first pixel and it hides on scroll down / returns on scroll up, requiring 10px of accumulated delta and never arming above 120px. The home page holds it back entirely until the hero has left. Its bottom edge carries the read-progress rule, `animation-timeline: scroll(root block)`, zero JS.

**The overlay menu** — a solid plane wipes down (`clip-path: inset(0 0 100% 0)` to `inset(0)`, 520ms), then the links rise on a 55ms stagger and the rule between each row draws from the left. The trigger is the **word** `Menu` with rules beside it, never an X glyph. Focus goes to **Close first**, not the first link, because someone who opened it by accident needs the exit. Exits do not perform: all delays 0, 300ms, `--e-in`.

**Cards** — hairline frame, a corner tick that draws an L on hover, a canvas tooth inside at `opacity:.05`. **The card itself does not move.** No lift, no tilt, no shadow (a shadow is invisible on this field, so shadow-based elevation does not merely look off-brief, it does not function). Where a card holds a photograph the image scales to 1.045 over 640ms inside a fixed frame. Slow scale inside a mathematically fixed frame is the whole difference between a crafted card and a Bootstrap card.

**Lists** (`.rows`) — the site's most-used component. `[index 44px][title 1fr][meta auto]`, 64px min-height, no row background at any time. Hover does three things at once: the title translates 10px, the index goes gold, and a gold rule draws over the dim one. Scales from three entries to two hundred without a redesign.

**Accordion** — native `<details>`, kept in `site.css` but no longer on any page (the Visit questions opened up on 2026-08-19). `grid-template-rows: 0fr → 1fr` so it animates to a real height with no measured value. The marker is a hairline plus whose upright rotates to 0° to become a minus: one continuous move, no asset. **Never on the beliefs page** — see below.

**Dropdown** — a W3C select-only combobox. DOM focus never enters the listbox; `aria-activedescendant` moves. Full keyboard including PageUp/Down, Home/End, Alt+Arrow, and a 500ms type-ahead buffer. `option.scrollIntoView({block:'nearest'})` on every active change, which is the step everyone skips and the one zoom users need. The panel opens on a clip-path wipe, and the active row is marked by a 1px gold bar in the gutter, never a checkmark glyph. It has a floor width, because inside a flex row it otherwise shrinks to its label and every option wraps to three lines. On a phone, if the list would open below the fold, the control lifts itself to the top of the screen in one move (its `scroll-margin-top` keeps it under the bar, `COTH.barSkip` keeps the bar from reading the jump as a scroll-down), never a smooth travel: under the page's smooth scroll the first cut flew for 300ms while the list wiped open and hid the bar on the way.

**Carousel** — native scroll-snap is the substrate, so the inertia is the platform's own. `scroll-padding-inline` aligns a snapped slide to the content gutter rather than the viewport edge; that one property is the difference between designed and default. Progress is a `01 / 15` counter in tabular figures with the leading number in gold, never dots (dots would be pills). Off-screen slides get `inert`. When a filter hides slides, everything measures the **visible** set, and when nothing overflows the rail fills and both buttons disable.

The rail is a **Device**, so it is welded to the scroll and carries **no transition at all** — the scroll is its clock. It is a full-width bar driven by `--v` (visible fraction) and `--x` (progress offset) through `scale` and `translate`, never `width`. Animating its width was the original implementation and it was wrong twice over: it relayouts the rail, and because the JS rewrites the value on every scroll frame a 200ms ease is restarted continuously and fights the scroll it is meant to report.

`translate` is applied before `scale` and resolves against the element's own full width, which is why the offset is simply `p * (1 - v)`.

**Empty state** — a painted object at low weight, a real sentence in the church's voice, and exactly one thing to do. `min-block-size:22rem` so switching states never jolts the page. An empty state must not perform: the mark's rule draws once and then nothing.

**The standing panel** — a dashboard on a church site is not KPIs. There is no funnel and no uptime, and fabricating stat tiles imports the one visual language that reads as untrustworthy. The honest version of "the state of things at a glance" is *when is the next one, what time, where, who do I call*. A `<dl>` of four label/value pairs on hairline dividers. It is information, so it is present at first paint and carries no `.rv`.

Exactly one value is computed: the next Sunday, via `Intl.DateTimeFormat` in `America/Chicago`, with `Today` before 10:00 and `In progress` between 10:00 and 12:00. The HTML under it reads `Sunday`, which is already true, so a script failure still says something correct.

**Explicitly forbidden inside it:** count-up animation, a ticking countdown (auto-motion over five seconds trips WCAG 2.2.2 and reads like a product launch), percentages, charts, attendance figures, any round number.

**No cursor companion (2026-08-19).** The site once carried a reticle (`.ret`), a gold-hairline square that lerped after the pointer and grew over targets. The owner read it as a weird box following the mouse and asked for it removed, so it is gone from every page, `site.css` and `site.js`. The native cursor is the only pointer on this site. Do not bring back a custom cursor, a trailing highlight, or anything that follows the mouse.

**The lit spine** — a position indicator, therefore scrubbed and therefore reversible. `animation-timeline: view()` with `animation-range: cover 18% cover 82%` where supported; the JS fallback must not bind when it is (`CSS.supports('animation-timeline','view()')`), or the two fight. Dim floor `.62`.

**The veil** — one flat parchment plane sweeps down over an empty frame and lifts to reveal the image behind it. A curtain being drawn, not a fade. Compositor-only (`clip-path`), paired with the image landing from `scale(1.03)`. **Every veil moves down**: one axis is a grammar, mixed axes are noise. **Three uses on the whole site, maximum**, never above the fold and never on two images in one viewport. Currently: the founders' photograph on About and the Passion poster on Media.

## The painted objects

`assets/obj/*.webp` — nineteen oil-painted objects in the hero's exact hand, generated with `nano_banana_pro` at 2k/1:1 passing `assets/painterly.webp` as an `image`-role style reference. The prompt says to use the attachment **only** as a style reference for brushwork, palette and value key, then a fixed style block (19th-century tonalist oil on linen, impasto, canvas weave, strictly warm, no blue and no green, not photographic), then the subject as an **isolated object study floating in a pure black void** with no table, no floor, no backdrop and no light spill reaching the frame edge.

That last constraint is the whole ballgame, exactly as it was for the cross. The ground has to be genuinely black or the key has nothing to work with.

**Keying is done at build time here, not in the browser.** The cross needs browser keying because 32 frames of alpha webp is 6 MB; a single still does not. `alpha = smoothstep(brightness, LO, LO+26)` — a **short ramp, near binary**. The obvious `alpha = brightest × 3` produces an alpha channel that is a near-copy of the luminance channel, which is high-entropy and costs 200 KB a file; the ramp throws away the halo gradation, which is the one thing not needed, and the same object lands at 35 KB. Then `trim()` to the real bounding box, fit inside 680px, `quality 76 / alphaQuality 55`. Eighteen objects, 955 KB total, average 53 KB. `o-church` is the nineteenth, at 61 KB.

A few came back with a faint lit panel behind the subject; `FLOOR` in `tools/key-object.mjs` raises the ramp's start per file and removes it without touching the paint. `o-church` is the case where `FLOOR` could not save a generation. Its first take had a painted glow in the void sitting at the same brightness as the shadowed side of the nave, so every threshold either left the haze or ate the wall: at `FLOOR 22` a 7% rectangle of it multiplied down into a visible bounding box on the cream footer, and at `FLOOR 50` the field showed through the boards. **Measure the void before keying rather than after** — the mean brightness of a strip of empty frame separated three otherwise identical takes at 7.8, 2.7 and 0.4, and only the last keyed clean, at `FLOOR 0`, 61 KB, with a tight `trim()`. A dirty void is a bad generation, not a keying problem. Two came back unusable (a pew painted inside a white picture frame) and were simply dropped. Higgsfield's safety filter also rejects innocuous prompts at random: a stone basin, a chapel bench and a pocket watch all returned `nsfw` and only some of them recovered on a reword. Do not fight it, generate something else.

**Sizing them is not obvious.** They are trimmed to their own bounding boxes, so their aspect ratios differ wildly. Anywhere several appear together they must be sized by **height** with `object-fit:contain` — matching their widths makes a tall lantern read as half the weight of a wide open book, and it knocks every heading beneath them off a shared baseline.

| file | subject | used for |
|---|---|---|
| `o-book` | open gilt-edged Bible | About hero, Scriptures, Teaching |
| `o-church` | clapboard country chapel, bell tower and steeple, windows lit | Visit hero, footer and nav (2026-08-19) |
| `o-door` | plank door ajar, light in the gap | Salvation |
| `o-horn` | brass gramophone horn | Media hero, how to listen |
| `o-key` | two crossed iron keys | Who you are in Christ |
| `o-lamp` | brass oil lamp, lit | Prayer, the nav panel |
| `o-candle` | beeswax candle, lit | unassigned since the answering desk was removed (2026-08-19) |
| `o-wheat` | bound sheaf | the harvest, the home footer |
| `o-cross` | rough-hewn timber cross | Jesus Christ |
| `o-dove` | dove, wings lifted | the Holy Spirit |
| `o-chair` | empty ladderback chair | the Church, the empty state |
| `o-cup` | rough clay cup | baptism and the table |
| `o-bread` | torn country loaf | how we are meant to live |
| `o-window` | small arched church window | God |
| `o-bell` | brass hand bell | Songs |
| `o-letter` | folded letter | unassigned since the pastors' real photograph took its slot (2026-08-19) |
| `o-pot`, `o-basin`, `o-stone` | | unused, available |

### Every image must earn its place

**The hero is the only decorative image on the site.** Its power is not that it is an oil painting; it is one shaft of gold light in an enormous dark with a church small enough to miss. Nothing in a body competes with that.

Below a hero, every image is one of exactly three things:

1. **A document** — a photograph of the real room, table, or people.
2. **A subject** — an image that *is* the content, like the Passion paintings on Media.
3. **A mark** — a keyed painted object standing in the margin of the thing it belongs to, at low opacity and small.

If an image is none of those it is decoration and it comes out. **No `p-*.webp` scene painting appears anywhere on the site**; they hung on three pages at once and moving through the site showed the same lantern again and again. They remain available for the Passion sequence only.

**Type is the other imagery.** Where a picture used to hang for rhythm, the voice carries it: the manifesto, the marquee words, the beat, the finale.

## The answering desk (removed 2026-08-19)

The site used to carry an automated `Ask A Question` launcher, bottom right, on the four main pages: a keyword-scored list of hand-written answers with a phone-number fallback. The owner asked for it to go. **Nothing automated answers for the church now.** A visitor with a question gets the phone number, the email address, and "ask on a Sunday". Do not bring back a chat launcher, a bot, or anything that speaks for the church without a person behind it.

## The failsafe, and why it exists

The stylesheet hides every `.rv` on the strength of `html.js`, and `site.js` is what gives them back. **Those two can fail apart**: the inline head script always runs, an external file can 404 or throw. Shipped naively, a failed script load leaves a page of invisible paragraphs. Measured on the first build: **0 of 14 elements visible on the home page** with `site.js` blocked.

Three things fix it, and all three are load-bearing:

1. The head script arms a 1800ms timeout that removes the `js` class unless `window.COTH.revealed` has appeared.
2. The `<script>` tag carries `onerror` for the outright load failure, so that case does not wait 1800ms.
3. `site.js` sets `COTH.revealed` at the top of the reveal block, which runs **first**, and every other component is called through `safe(name, fn)` so a throw in the carousel cannot take the reveal observer down with it.

Verified in all three modes: script blocked, script throws, and normal. Re-test after any change to that head script.

**Watch the escaping.** `\b` written into these files through a shell once landed as an actual backspace character (0x08), producing `replace(/<BS>js<BS>/,'')`, which silently never matched. It also renders as `/js/` in a terminal, because the backspaces eat the preceding characters, so `grep` and `sed` both appear to confirm the wrong thing. `classList.remove('js')` needs no regex and is what is there now.

## Hard bans (each one came from a client correction)

- **No CSS gradients anywhere.** Flat `rgba()` only.
- No colored glow shadows, blurred blobs, or glassmorphism. No `backdrop-filter`.
- **No `mix-blend-mode`**, with one exception: `.foot-obj` uses `multiply` so the painted object sinks into the cream footer like an engraving instead of sitting on it as a cutout. Never inside anything `position:sticky`, which creates a stacking context and would silently isolate it.
- No pill buttons, no icon-in-circle buttons. `border-radius:2px` or none. **One owner-approved exception (2026-08-19): the floating site bar** — its link pill (the round wheat chip and round gold action that once flanked it were removed at the owner's direction the same day), marked `design-law:allow no-pill` in `site.css`. Nothing else may claim this exception.
- No wood textures. No blue accents of any kind. Cool-cast photos get `sepia()` until they read warm.
- Never use `assets/sign.webp` in a layout.
- No em-dashes in visible copy. Check for `&mdash;` as well as the character: six were hiding as entities on `jesus.html` and did not show up in a grep for `—`.
- No magnetic buttons, no tilt cards, no parallax on a painting (one owner-approved exception, 2026-08-19: the interior hero's ghost word and object lag the scroll over the first viewport, see The interior page hero. The Passion paintings and every photograph stay unmoved, and nothing else may claim this), no smooth-scroll library, no preloader, no back-to-top button, no cookie banner, no count-up statistics.
- Banned fonts: Inter, Roboto, Arial, Helvetica, Fraunces, Instrument Serif, Playfair, Montserrat, Lato, Open Sans, Space Grotesk, Plus Jakarta Sans, Geist.
- Avoid the "X. No Y. Just Z." cadence. "No pressure. Come as you are." may appear once per page.

## Quality floor

390px with no horizontal scroll. Visible `:focus-visible` everywhere. `prefers-reduced-motion` degrades every animation to static **without hiding content** — the authored path, not a blanket `*{animation:none}`, which would freeze the veil half open. All text WCAG AA. Zero console errors.

Measured on the current build: 5 pages, 270 internal references and 0 broken, 0 gradients, 0 em-dashes, 0 stray blend modes, 0 images without `alt`, one `h1` per page, all body sections `rgba(0,0,0,0)`, no horizontal scroll at 390px, nothing stuck hidden under reduced motion, and the whole site readable with `site.js` blocked.

## Phones (2026-08-19)

The 390px floor already held (no horizontal scroll on any page at 320, 360, 390, 430 or 844x390), so this pass was about what a phone actually shows. Everything below was measured in headless Chromium with `is_mobile` and touch, viewport by viewport (a `full_page` screenshot lies about reveal state), and then re-measured against HEAD served beside it.

**The interior hero.** The painted object used to start above the bar and the floating MENU pill sat across its face (at 390: pill 14 to 62px, object -58 to 232px). Under 720px it now keeps the corner but under the pill: 184x160, `top:calc(var(--bar-h) - 14px)`, hanging 30% off the right edge at the ghost word's height, ending before the h1 begins. Two placements were tried and rejected: beside the h1 (the church sat under `Industrial Drive`) and bottom-right (it overlapped the lead). Between 721 and 1100 the h1 is capped to `min(18ch,54vw)` so `the Truth,` no longer runs across the open Bible at 844 wide. The phone h1 is `clamp(38px,10.8vw,44px)`: the fixed 44px floor orphaned `Drive` on a third line at 360.

**Rhythm.** `.l-sec` is 56px on phones (the hero already ends in an ornament). The fused home's manifesto only pins from 768px up (the GSAP `matchMedia` split), so under that its `min-height:100svh` was an 844px box around 337px of words; it is now `min-height:0` and each statement sets on one line, `clamp(1.9rem,8.6vw,7.6rem)` (8.6vw is what it always was, only the floor moved, so nothing from 558px up changed). Home sections are 64px under 640. The footer is 64px on top under 760, its stacked link lists are 44px rows (address lines stay a tight block), and the overlay menu fits a phone on its side in two columns of 44px rows (`max-height:520px`).

**Under a finger.** Footer links, `.go`, the 404's five ways, the overlay's phone/email rows, the visit page's address rows: 44px rows, gated on `(pointer:coarse)` rather than a width so a touch tablet gets them too, and grown inside padding so nothing moves (the overlay's two rows stack rather than overlap, or the lower half of the phone number would answer to the email). The tap flash is the accent (`-webkit-tap-highlight-color:rgba(255,209,163,.14)`), not Android's blue. The Contents jump control lifts itself to the top of the screen when the list would open off the bottom (`scroll-margin-top` keeps it under the bar). Closing the menu puts the page back in one move (`scroll-behavior` forced to auto for that call) and tells the bar to ignore the jump (`COTH.barSkip`), where it used to fly from the top with the bar hiding itself on the way. If `site.js` never arrives, the five links come back into the pill under 1000px and the dead Menu button goes.

**Bytes.** The rail and the story photographs were shipping 2500 to 4100px JPEGs into 296px cards: 4.3 MB for a full scroll of the home page at 390, about 1.1 MB now; visit 683 KB to 375 KB. `node tools/responsive.mjs` (sharp) writes the phone-sized WebP beside each master, sized to the largest CSS box the photo ever occupies at 2x (measured at 390 and 1920): the rail's portrait masters at 800 wide, its landscape ones 1000 TALL because the 4:5 card fits them by height and an 800-wide cut went soft at 2x, the sermon still 800 and 1400, the building 1000 with the 1600 master above it, the road painting 800 with its 1172 master, the sign 800 and 1200 with the 1792 master. The `sizes` attributes were taken from the rendered boxes across 390 to 1920 (the sermon still is height-bound by its `min-height`, so its phone branch says `115vw`), not guessed. Masters stay; the old JPEGs are unreferenced but kept. The dust canvas is never visible on the fused home (opaque `.v2body`, painted hero, cream footer) so `safe('field')` returns early when that body computes opaque: 190 motes at 60fps under a plane was a battery cost with no pixel to show for it. Computed, not flagged, so the field lets itself back in if the body is ever made transparent.

**Small type.** The home caption chip was 9.6px and hidden under the overlapping panel; it is `.72rem` and sits above the panel's edge. The stat labels and `PASTORS` step up the same way and lose the monospace, a third face the sign does not have. `Christ.` in `Who you are in Christ.` climbed into `YOU` at two lines; its line is 1.3 under 640. The scripture references on About use `&nbsp;` between a book and its chapter and glue the separator left, so a line never breaks `Acts / 19:1-7` or starts with a dot. Reading copy is 18px under 420 (19px ran ~31 characters a line at 360). The prayer on Jesus is 23px under 900: the script's x-height is small and 20px was the hardest read on the page. Verse ranges take a non-breaking hyphen (`&#8209;`, which Jost draws) so `3:12-14` never splits either.

Not touched, on purpose: the frozen home hero (its 2200px painting is 399 KB on every phone; a `srcset` there is the next win, but it is inside the frozen block), the Passion film's preloads and pacing, the `.v2body` design language.


## The pages

### Home — a lobby, not a brochure

Six body sections and out: who we are, when to come, what we keep doing, who this is about.

```
hero (frozen) · manifesto · the standing panel · the beat (Matthew 9:37)
GATHER / PRAY / EAT · the turning cross → jesus.html · finale · footer
```

**One home for each fact.** The FAQ lives on Visit, the beliefs on About, the media on Media. If the home page explains something twice, the second one is the bug. Ceiling of ~10 screens at 1440×900 — currently 8.4. Measure it: `document.documentElement.scrollHeight / window.innerHeight`.

Cut and not to be reinstated: the showcase rows, the compass, the stats scatter, the home FAQ, the two verses, all painting plates, every `.l-void`, the split panel that pointed at the retired Gatherings page, and the first-Sunday process (Visit owns it).

### About — what we believe

```
hero · the gospel in four sentences · eleven articles · two distinctives · 1989 · 2019 · close
```

**The articles are never collapsed.** Every design-forward beliefs page in the research leaves its doctrine open, and the reason is decisive: collapsed doctrine is unsearchable by find-in-page, unlinkable, unprintable, and it reads as concealment on precisely the page where a visitor is checking whether anything is being hidden. They are an open `<ol>` with a sticky contents index beside them on desktop and the combobox under 900px, each with its scripture reference and a painted mark in the margin.

The two distinctives are set larger than the articles, because the weighting has to be visible. They are the church's actual thesis.

The page closes on two dated sections, in order: `1989` for Bill and Vicki Clark, who planted it and served until 2019, and `2019` for Laythan and Kristin Musgrave, who lead it now. Same `.yr` treatment, mirrored columns. The founders' side carries the veiled photograph; the current pastors' side carries `o-letter` and a blockquote of their own welcome sentence, because there is no photograph of them yet. **Do not tell a visitor to ask Bill or Vicki anything on a Sunday.** They have not led the church since 2019, and an earlier draft of this page did exactly that.

### Visit — practical

```
hero · meet the pastors · where we are (address + the town map) · the questions
```

Reordered and cut to three acts at the owner's direction (2026-08-19). Each act borrows the beliefs page's vocabulary: a left-set `.l-open` with the fact held in gold serif, a hair-gold rule over each article, 200-weight headings at the `.two` size, 19px reading copy. **The questions are open on the page, not collapsed**, for the same reason the articles are: a collapsed answer cannot be found with find-in-page, and on this page the whole point is that nothing is a surprise. The address `<dl>` and the map carry no `.rv`: they are information, present at first paint.

**The pastors' slot holds their real photograph** (2026-08-19): `assets/v2/pastors.webp`, with the honest alt "Pastors Laythan and Kristin Musgrave". The photo's native circle crop is keyed to true alpha and it sits directly on the field like the painted objects do — the `.fr` mount this paragraph once prescribed was built and the owner turned it down as a box around the circle, so no frame. It was upscaled with the faces untouched, it is already warm so it takes no sepia, and it sits at full opacity because .62 was the ghost-object treatment and a dimmed face reads as a printing error. The same file floats in the home page's story collage. The old warning stands: `assets/pastors.webp` (the repo-root file) is a generated placeholder that earlier explorations captioned as the Clarks; it is not the Musgraves and must never be presented as them.

**The town map is inline SVG, drawn once from public road data** (OpenStreetMap geometry, ODbL; the address located with the US Census geocoder) and shipped as markup. Nothing is fetched to show it, so the zero-third-party rule holds. Hairlines for the town grid, a dashed line for the rail, one gold road for Route 15, one gold point for the door; the whole figure is a link to directions. Strokes are `non-scaling-stroke` and the labels are set larger in viewBox units under 860px and again under 480px so they land near 12px on a phone. The stroke ladder is `--hair-light` for the grid, then ivory at `.24` (rail) and `.34` (Main Street), gold at `.55` (Route 15) and `--gold` for the point: literals, because a ladder for one figure does not earn tokens, and no text sits in it. If the address ever moves, regenerate it rather than nudging the point by hand. **The point has not been confirmed by the church** (see Still to do) and the caption claims nothing beyond "off Route 15". **Structured data still carries no `geo` block**; the schematic is for a human reading it, not a crawler.

Cut, and recoverable from git history if wanted: the welcome passage, the first-Sunday steps, the hour cards, the Sunday photo strip, the close.

**There is no form, on purpose,** and the page says so. A form that quietly posts nowhere is worse than a phone number that works.

### Media — only what exists

```
hero · The Final Hours · the fifteen plates (carousel + act filter)
· what gets taught · the archive (YouTube) · how to hear a message · close
```

Freshness, not volume. The carousel runs over content that genuinely exists and its filter is over real acts of a real sequence, not a year picker with one year in it. The archive is not empty and never was. The church posts its Sunday morning service to YouTube at `@churchoftheharvesttoday4667` — 238 videos, near-weekly, most recently three days before this was written. An earlier draft of this page said recordings were "not posted here yet" and that the room was "the only place a message from this church is currently given." Both were false. The archive block keeps the `.empty` treatment because the visual weight is right, but it is a real destination now. **Do not list individual sermon titles here**: the site makes zero third-party requests by design, so any list would be hardcoded and stale within a week.

### Jesus — The Final Hours

`jesus.html` is a real page of the site, in the primary nav and the footer of all five pages. A ~1-minute cinematic scroll film of the Passion in fifteen paintings, scripted from Michael Koulianos's message.

**Since 2026-08-19 it is an interior page like the others** (owner's direction): the head failsafe script, `site.css`, the floating pill bar, the overlay menu, the `.ph` hero (ghost `Jesus`, `o-cross`), the standard parchment footer, the `.rv` reveal. Only the film's own layout CSS is inline. The old standalone poster header and duplicated footer are gone.

**Beat VII is Barabbas, not the pit (2026-08-19).** The first cut had Jesus lowered into a cistern under the high priest's house (Psalm 88:6). That is a tradition about the site of Caiaphas's house, not anything the gospels record, and the owner asked for it to go. The beat is now Barabbas (Matthew 27:21): it sits exactly where John places it, between the night and the scourging, and it follows the wordless Scapegoat beat as the same idea in a man. The painting, `06-cell.webp` (an open cell door and empty shackles at first light), was generated in the series' own hand from two of its paintings as style references and cut to 2000x1116 and 900x506 like the rest. `06-pit.webp` is no longer referenced anywhere and can be deleted.

**The overture.** The film opens from a framed card, not a full-bleed poster. The first painting sits clipped to a card in the middle of the sticky stage with `The Final` and `HOURS` flanking it (above and below under 760px), and as `--p` runs 0 to 1 the `clip-path: inset()` opens to the full frame, the title slides out of the frame's way, the veil deepens to match the shots, and the slate and rail arrive. Beat I then rises through the open frame. `--p` is written by the film script from the same smoothed playhead as everything else, so it is a Device: scrubbed, reversing, never hijacking the wheel. Compositor-only: `clip-path` and `transform`, no width or height. The idea came from a React "scroll-expansion hero" component the owner liked; it was re-cut in vanilla CSS/JS without its blend mode, rounded corners, glow shadow or wheel capture, all of which are banned here.

**Law 4 now holds on this page.** The authored HTML is a stacked, readable sequence (overture painting, then each painting over its caption). The cinema exists only under `html.film`, inside `@media screen and (prefers-reduced-motion:no-preference)`, set by the head script before first paint and taken back off by the film script on reduced motion or on a throw. So no-JS, reduced motion and print all receive the whole text; `<noscript>` copies of the lazy paintings cover the no-JS case.

The scroll sensitivity is `unit()` in the film script, the vh of travel per beat: 130 on desktop and 108 under 760px since 2026-08-19 (it was 80/68; the owner found a mouse wheel turned the film over too fast). Raise it to slow the film, lower it to quicken it; nothing else needs to move. Its pacing dials, its smoothness architecture (a caption container that fades, an exponential follower with a **half-life in ms** so it glides identically at 60Hz and 120Hz, and smootherstep rather than smoothstep), and the trap that cost two rebuild passes (**an opaque background belongs on `.shot`, never on `.scene`**, because all scenes stack absolutely and one opaque scene paints over every earlier one) are unchanged. Do not touch them. A second trap from the overture: **`.over` carries no `z-index`**, because with one it paints above the scenes and beat I's dissolve becomes a hard cut. The overture title under `html.film` (`.over-a`, `.over-b`) is the film's title card and carries its own display sizes, as the old poster did; it is not a section heading and does not use the heading scale. The head script on this page is a fork of the shared one with the `film` line added, gated on the positive `no-preference` match so it is the same predicate as the cinema CSS block; after any change to it, re-test script-blocked, site.js-throws and normal, each with reduced motion on and off.

### `.cross` — the turning cross

The only scroll-driven feature on the home page and the best thing on the site. 32 stills preloaded, keyed transparent in the browser, drawn to a canvas; scroll progress picks the frame. `.cross-pin` and `.cross-notes` share one grid cell so they overlap; the notes give the cell its height, the pin sticks inside it. No JS drives the pinning.

Two findings learned the expensive way: the cross survives a full turn **only because it is chunky timber** (prompt it as thick beams "like a railway sleeper" or the model paints a flat cut-out that collapses to a stick past 90°), and **a flat wreath cannot turn in depth at all** — rotating the ring collapses it to a vertical sliver twice per revolution. Depth rotation is for solid volumes only; anything flat spins in-plane.

The frames must keep a **pure black ground** (the key depends on it) and **never put `mix-blend-mode` in here**.

## Still to do before launch

**Needs a decision from the church, not from a developer:**

- **The eleven belief articles need the pastors' sign-off.** They are written as a mainstream evangelical statement of faith shaped around the church's own stated purpose, and every scripture reference is correct, but they are not yet the church's own words. This is the one thing on the site that should not go public unread.
- ~~A photograph of Laythan and Kristin Musgrave.~~ **Done** (2026-08-19). The church supplied their photo; it fills the Visit slot, frameless on the field, and floats in the home story collage as `assets/v2/pastors.webp`. The reasoning stands for anything that replaces it: one real person is the highest-trust element available, and it must always be the actual Musgraves, never a stock or generated face.
- ~~A giving destination, or a decision to omit it.~~ **Done.** Venmo `ChurchoftheHarvest-Waynecity` and `paypal.me/churchoftheharvest` are both live and belong to this church (verified against their `og:title`). They are a fourth footer column on all five pages. The rule still stands for anything added later: a giving link that goes nowhere is worse than none.

**Needs real content:**

- Real photography to replace the generated placeholders.
- ~~Real sermon recordings, and a real channel to link.~~ **Done.** The channel is linked from the archive block and is row 01 of "how to hear a message".

**One line of find-and-replace at launch:**

- Set the real origin on every `og:url`, `og:image`, `twitter:image` and `canonical` (six pages), in `sitemap.xml`, and in the `Sitemap:` line of `robots.txt`. They are root-relative today, which several share-card crawlers will not accept.
- Add `geo` and `hasMap` to the structured data once the real coordinates are confirmed, and have the church confirm the point on the Visit map against the building (it comes from the US Census geocoder, which interpolates along address ranges).

**Done, and no longer on this list:** self-hosted fonts, share cards, print stylesheet, skip link, 404 page, sitemap and robots, structured data.
