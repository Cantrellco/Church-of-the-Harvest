# Church of the Harvest — Wayne City, Illinois

Static site. Five pages, no build step, no framework, no dependencies at runtime.
**[DESIGN.md](DESIGN.md) is the constitution.** This file is the short form; read DESIGN.md
before changing motion, layout, imagery, or `jesus.html`.

```
npm install && npm run dev     # http://localhost:3000, live reload
```

## The facts. Never invent alternatives.

| | |
|---|---|
| Address | 110 Industrial Drive, Wayne City, IL 62895 |
| Service | Sundays at 10:00 AM, one service |
| Phone | (618) 895-3229 |
| Email | contactcoth@yahoo.com |
| Planted | 1989, by Bill & Vicki Clark (led until 2019) |
| Now led by | Laythan & Kristin Musgrave (since 2019) |
| Purpose | "to teach people who they are in Christ and how to pray" |
| Ministries | Sunday Morning Service (10:00 AM) · Sunday Evening Service / Bible Study · Wednesday Night Prayer · Nursery (ages 0 to 3) · Kinderchurch (ages 4 through kindergarten) · Children's Church (1st through 4th grade) · Harvest Rush Youth Group (9th through 12th grade) · Young Lions (young adults). Owner-supplied 2026-08-19; these ranges are the only other numbers allowed; no clock time exists for the evening service or Wednesday prayer |

No other numbers, dates, prices, or statistics may appear anywhere. No invented staff
names, no fabricated event dates, no sermon titles until real ones exist. Do not tell a
visitor to ask Bill or Vicki anything on a Sunday — they have not led the church since 2019.

## Files

```
index.html about.html visit.html media.html jesus.html   the site
404.html                                                 not-found, in the site's voice
assets/site.css   every shared rule
assets/site.js    every shared behaviour
assets/obj/       19 keyed painted objects      assets/fonts/  2 self-hosted faces
assets/passion/   the 15 Passion paintings      assets/cross/  32-frame turntable
tools/og.html     the share-card generator      _retired/      out of the nav
tools/key-object.mjs  keys a generated object off its black ground into assets/obj/
tools/responsive.mjs  writes the phone-sized WebP beside each photo master in assets/v2/ (srcset candidates)
```

Everything else at the repo root (`direction-*`, `fusion-*`, `index-*-backup`, `options`,
`compare`, `shots*/`) is exploration. Not the site. Do not edit it and do not cite it.

## The home page is a special case (2026-08-19)

`index.html` is GENERATED — never edit it by hand. `node tools/build-fused.mjs` rebuilds it
from `index-estate.html` (the frozen hero/bar/footer) plus `C:\Users\cantr\coth-main\
index.html` (the body, transplanted verbatim as `.v2body` at the owner's direction). The
`.v2body` block carries the old build's design language — gradients, pills, rounded cards —
and is EXEMPT from the laws below; design-law-guard skips index.html entirely. The laws
still bind the hero, bar, footer, and every other page. To change the home hero or footer,
edit `index-estate.html` and rebuild.

## The four laws

1. **The home hero is frozen.** In `index-estate.html`, `<!DOCTYPE html>` through the
   hero's closing `</header>` is locked — paint, type, layout, inline CSS. (One amendment,
   2026-08-19: its colour literals were retokened to Caffeine with the rest of the site.)
2. **One continuous field.** `html` and `body` both `#111111`. Every section between header
   and footer computes to `rgba(0,0,0,0)` — no section paints its own background, ever. No
   section-level `border-top`/`border-bottom`. No full-bleed photo bands. The parchment
   footer (now cream, `--cream`) is the single deliberate break.
3. **Motion has three classes and they never mix.** Narrative = content arriving, one-shot,
   never reverses. Device = indicates position/state, scrubbed to scroll, always reverses.
   None = information, present at first paint. *Scrub what indicates position. Trigger what
   delivers content. **Never animate a fact.*** No infinite loops; the dust canvas is the
   only ambient system.
4. **The authored HTML is the finished page.** Reveals hide only under `html.js`; `site.js`
   gives them back, guarded by a 1800ms failsafe timeout + `onerror` + `safe()`. Re-test
   script-blocked, script-throws, and normal after any change to the head script.

`jesus.html` is an interior page like the others since 2026-08-19 (shared chrome, `site.css`,
`.ph` hero, standard footer, law 4 via `html.film`). Its film keeps its own inline CSS and its
own easing, and its fifteen paintings are the one licensed full-bleed. **Do not touch its
pacing or smoothness architecture.** See DESIGN.md > Jesus.

## Tokens — nothing may be invented at a call site

Palette: the 21st.dev "Caffeine" dark theme, site wide since 2026-08-19 (owner direction).
Token names are the original roles, kept so call sites never changed. Raw theme and the
script that applied it live in `research/caffeine/`. The fused home body gets the same
palette via `V2_PALETTE` in `tools/build-fused.mjs`.

```
--black #111111   --black-deep #0B0B0B   --surface #191919     --parchment #EEEEEE (brightest text)
--ivory #EEEEEE   --cream #FFE0C2 (footer) --gold #FFD1A3 (accent) --gold-lit #FFE6CC
--gold-deep #644A40  --gold-label #582D1D  --ink #111111  --ink-soft #393028
--dim .62         the floor for any real text on the field. .4 fails AA. This is a law.
```

Five curves, seven durations, no eighth of either:

```
--e-out cubic-bezier(.22,1,.36,1)      arrivals, ~90% of the site
--e-in  cubic-bezier(.5,0,.75,0)       exits only, never an arrival
--e-inout cubic-bezier(.83,0,.17,1)    A to B, both ends on screen
--e-micro cubic-bezier(.33,1,.68,1)    under 40px, and colour
--e-lin linear                         scroll-driven timelines only

--t-tap 90ms  --t-micro 140ms  --t-ui 260ms  --t-panel 460ms
--t-nav 520ms --t-veil 700ms   --t-rise 820ms
```

Hover is asymmetric on purpose: in over `--t-micro`, out over `calc(var(--t-micro)*2.1)`
with `--e-in`. Leave on the base rule, enter on the state rule.

Type: the church's own sign (owner direction, 2026-08-19). **Jost** 200/300/400/500
structural, the sign's geometric; **Great Vibes** for the voice, the sign's script.
A letterspaced line of capitals is always the geometric, never the script.
**The script must JOIN.** The sign is cursive; a face whose letters stand apart reads wrong
beside it. Test any replacement by rendering `Harvest` and counting islands of ink: Great
Vibes draws it in one, Lobster Two drew it in four and was removed for exactly that.
One heading scale sitewide, `clamp(38px,4.4vw,52px)`. `tabular-nums lining` on every time,
date, phone and index number.

## Hard bans — each came from a client correction

- **No CSS gradients anywhere.** Flat `rgba()` only.
- No glow shadows, blurred blobs, glassmorphism, `backdrop-filter`.
- **No `mix-blend-mode`**, except `.foot-obj` (`multiply`, so the object engraves into the
  parchment). Never inside anything `position:sticky`. Never in the cross frames.
- No pill buttons, no icon-in-circle buttons. `border-radius:2px` or none.
- No wood textures. No blue or green accents. Cool photos get `sepia()` until warm.
- **No em-dashes in visible copy.** Check `&mdash;` as well as the character.
- No magnetic buttons, tilt cards, parallax on a painting, smooth-scroll library, preloader,
  back-to-top button, cookie banner, or count-up statistics.
- Banned fonts: Inter, Roboto, Arial, Helvetica, Fraunces, Instrument Serif, Playfair,
  Montserrat, Lato, Open Sans, Space Grotesk, Plus Jakarta Sans, Geist, and now Archivo,
  Cormorant Garamond and Lobster Two, whose files all left `assets/fonts/` on 2026-08-19.
  **Lobster Two has one licensed exception since 2026-08-19:** the last word of each
  manifesto line on the home page (`Way`, `Truth`, `Life`) and nothing else. Its face is
  declared once in `site.css`; the call site is `.v2body .mani-line em`, in `index.html`
  and in `tools/build-fused.mjs`. It is never the voice and never sets a heading.
- Avoid the "X. No Y. Just Z." cadence. "No pressure. Come as you are." once per page, max.
- **Zero third-party requests.** Fonts are self-hosted. Nothing loads from a CDN.
- The site renders entirely from `.webp`. No shipped file references a `.png`.

## Quality floor

390px with no horizontal scroll (and 320, 360, 430 and 844x390 since the 2026-08-19 mobile
pass; see DESIGN.md > Phones for what a phone gets: the hero object in the corner under the
pill, 44px rows under a finger, the field standing down on the home page, phone-sized WebP). Visible `:focus-visible` everywhere. All text WCAG AA.
`prefers-reduced-motion` degrades every animation to static **without hiding content**.
Zero console errors. The whole site must stay readable with `site.js` blocked.

Each page carries only its own layout CSS inline. If a rule would help a second page, it
belongs in `site.css`.

## Before you edit

Run `/launch-check` for the pre-launch checklist. The `design-law-guard` and `facts-guard`
hooks run automatically on every edit — if one fires, fix the cited line rather than
working around it.
