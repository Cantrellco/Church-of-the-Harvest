# Church of the Harvest: Elevation Specification

**Status:** implementable. Every number below is a decision, not a range to pick from later.
**Scope of change:** `index.html`, `about.html`, `visit.html`, `media.html`, plus a new shared `assets/coth.css` and `assets/coth.js`. `gatherings.html` is retired (Section 5). `jesus.html` stays exactly as built and remains reachable only from Home; it is outside the field law by design and outside this spec.

**Three laws this spec never breaks:** one field color on `body`, transparent body sections, parchment footer as the only break. No gradients, no glows, no pills, no blue, no em-dashes in copy. 390px clean, `:focus-visible` always, reduced-motion degrades to static, AA everywhere.

---

## 1. Motion system

### 1.0 The doctrine (decide this first, everything else follows)

Motion on this site falls into exactly three classes, and mixing them is what makes a site read as templated:

| class | what it is | mechanism | reverses on scroll-up? |
|---|---|---|---|
| **Narrative** | content arriving for the first time (reveals, veils, line rises, panel opens) | one-shot, time-based, plays at its own pace | never |
| **Device** | something that indicates position or state (progress rule, lit spine, cross turntable) | scrubbed, welded to scroll | always |
| **None** | information (service time, address, phone, dates, the standing panel, list rows carrying facts) | present at first paint | n/a |

**Scrub what indicates position. Trigger what delivers content. Never animate a fact.**

Second doctrine: **no infinite loops anywhere.** No ambient hero drift, no pulsing dot, no marquee on a clock, no countdown, no typing indicator. The dust canvas is the single ambient system on this site and it is already coupled to scroll. Everything else moves only because the reader moved.

### 1.1 Easing tokens

Current state of the codebase: zero `cubic-bezier` values, six ad-hoc durations, every reveal on `ease`. That is the entire motion problem. Replace with five curves, declared once on `:root`, never hand-typed again.

```css
:root{
  --e-out:   cubic-bezier(.22,1,.36,1);   /* easeOutQuint  */
  --e-in:    cubic-bezier(.5,0,.75,0);    /* easeInQuart   */
  --e-inout: cubic-bezier(.83,0,.17,1);   /* easeInOutQuint*/
  --e-micro: cubic-bezier(.33,1,.68,1);   /* easeOutCubic  */
  --e-lin:   linear;
}
```

| token | job | never use for |
|---|---|---|
| `--e-out` | ~90% of the site. Every arrival: reveals, the veil, panel and menu opens, accordion open, hover-in, view-transition root | exits |
| `--e-in` | exits only. Menu close, panel close, message dismiss. Always paired with `--e-out` on the incoming element | anything a user watches arrive |
| `--e-inout` | A to B moves where both ends are on screen: accordion height, the stacked-label swap, dropdown active-row marker | large-area entrances |
| `--e-micro` | travel under 40px and pure color changes: link color, border-color, the 3px arrow nudge, cursor reticle state | anything over 40px, where it reads as a jump |
| `--e-lin` | scroll-driven timelines **only**, plus opacity-only crossfades. The scroll position is the clock; a bezier on top double-eases | time-based transforms |

**Banned:** `ease` (the browser default, and the current site's only curve), `ease-in-out`, `transition: all`, any `linear()` with overshoot, `easeOutBack` or any curve exceeding 1. Overshoot is comic and it will fight the painting.

Expo (`.19,1,.22,1` / `.16,1,.3,1`) was the alternative and is rejected: it front-loads ~90% of travel into the first third and reads tech-startup. Quint is the same gesture with 10% less performance in it.

### 1.2 Duration scale

Seven values. There is no eighth.

```css
:root{
  --t-tap:   90ms;   /* :active press feedback, nothing else */
  --t-micro: 140ms;  /* hover-in: color, border-color, 3px translate */
  --t-ui:    260ms;  /* dropdown open, accordion, reticle state change, message insert */
  --t-panel: 460ms;  /* nav overlay, chat panel, dialog */
  --t-nav:   520ms;  /* cross-document view transition root */
  --t-veil:  700ms;  /* the curtain wipe, each half */
  --t-rise:  820ms;  /* section reveal, editorial line rise */
}
```

**Exits are a rule, not a token:** `transition-duration: calc(var(--t-panel) * .6)`. Every exit is 0.6x its enter and uses `--e-in`. Implement by putting the leave on the base rule and the enter on the state rule:

```css
.btn{ transition: color calc(var(--t-micro)*2.1) var(--e-in),
                  border-color calc(var(--t-micro)*2.1) var(--e-in); }
.btn:hover,.btn:focus-visible{ transition-duration: var(--t-micro);
                               transition-timing-function: var(--e-out); }
```
Hover responds in 140ms and un-hovers over 294ms. That asymmetry is most of why expensive sites feel responsive without feeling twitchy, and it costs nothing.

The 140ms tier is non-negotiable. If a nav link takes 400ms to change color the site reads broken, not calm. The 820ms tier is where the reverence lives. Nothing sits in the 300 to 450ms mush except panel geometry, which is large enough to earn it.

### 1.3 Stagger

```css
:root{ --s-ui: 55ms; --s-line: 110ms; --s-word: 45ms; }
```

| unit | step | cap | used on |
|---|---|---|---|
| grouped UI items | 55ms | 6 items (330ms); item 7+ shares item 6's delay | menu links, dropdown options, suggested prompts, FAQ rows, archive rows |
| editorial lines | 110ms | 4 lines (330ms) | the manifesto, the beat, the finale |
| words in one line | 45ms | one element per page, ever | the finale line only |

Set `--i` inline (`style="--i:3"`), consume with `transition-delay: calc(var(--i) * var(--s-ui))`. Clamp in CSS with `min(var(--i), 6)`.

**Overlap rule:** duration must be 8x to 15x the step. 820ms / 110ms = 7.5 lines in flight, which reads as one moving mass rather than a queue. If you shorten the duration, shorten the step.

**Exits never stagger.** All delays 0, all at once, 0.6x duration.

### 1.4 Scroll-reveal mechanism

**Decision: one-shot IntersectionObserver, upgraded, kept as the universal path. Not `animation-timeline: view()` for content.**

Why, specifically:
1. Scrubbed reveals make the reader the puppeteer. Prose that fades in and out with the thumb is a toy, and someone re-reading the service-arrival steps five times would watch them re-fade five times. Content must arrive once and then be a document.
2. `view()` is at ~85% support with Firefox stable still flagged. A church audience is not a Chromium audience.
3. `animation-trigger` (Chrome 145) is the right primitive and is worth adopting later behind `@supports`, but it ships to a minority today and the IO version is 22 lines.
4. The site already has the observer. This is a curve-and-guard upgrade, not a rewrite.

Authored state is the **revealed** state, so a JS failure, a crawler, or a Reader-mode view gets a complete page:

```html
<!-- in <head>, before first paint, on every page -->
<script>document.documentElement.className+=' js'</script>
```
```css
.rv{opacity:1;transform:none}
@media (prefers-reduced-motion:no-preference){
  html.js .rv{opacity:0;transform:translateY(20px);
    transition:opacity var(--t-rise) var(--e-out),
               transform var(--t-rise) var(--e-out);
    transition-delay:calc(min(var(--i,0),6) * var(--s-ui))}
  html.js .rv.in{opacity:1;transform:none}
}
```
```js
var SEEN='coth:seen:'+location.pathname;
var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
var els=[].slice.call(document.querySelectorAll('.rv'));
if(reduce||sessionStorage.getItem(SEEN)||!('IntersectionObserver' in window)){
  els.forEach(function(el){el.classList.add('in')});
}else{
  var io=new IntersectionObserver(function(es){
    es.forEach(function(e){ if(!e.isIntersecting)return;
      e.target.classList.add('in'); io.unobserve(e.target); });
  },{threshold:.18, rootMargin:'0px 0px -12% 0px'});
  els.forEach(function(el){io.observe(el)});
}
sessionStorage.setItem(SEEN,'1');
```

Changes from what exists: `translateY(28px)` to `20px` (on a dark field, less travel reads calmer and the mask edge stays coherent), `ease` to `--e-out`, `.9s` to `--t-rise`, plus the stagger delay, the `html.js` guard, and the same-session skip. A returning visitor watching the same fade for the fourth time is worse than no fade.

`animation-timeline` is used in exactly three places, all Device class, all inside `@supports (animation-timeline: view())` and `@media (prefers-reduced-motion:no-preference)`: the progress rule, the lit spine, and the veil's scroll variant. Nowhere else.

### 1.5 Signature device A: THE VEIL

One flat parchment plane sweeps down over an empty frame; as it lifts, the image is behind it. It is literally a veil being drawn. Flat solid, no gradient, compositor-only (`clip-path`), and it is the single clearest tell separating a 2026 build from a 2023 one.

```css
.veil{position:relative;overflow:hidden}
.veil>img{clip-path:inset(0 0 100% 0)}
.veil::after{content:'';position:absolute;inset:0;background:var(--parchment);
             clip-path:inset(0 0 100% 0);pointer-events:none}

@keyframes veil-panel{
  0%  {clip-path:inset(0 0 100% 0)}
  42% {clip-path:inset(0 0 0 0)}
  58% {clip-path:inset(0 0 0 0)}
  100%{clip-path:inset(100% 0 0 0)}
}
@keyframes veil-media{ to{clip-path:inset(0 0 0 0)} }

@media (prefers-reduced-motion:no-preference){
  html.js .veil.in::after{animation:veil-panel 1180ms var(--e-out) both}
  html.js .veil.in>img  {animation:veil-media var(--t-veil) var(--e-out) 180ms both}
}
@media (prefers-reduced-motion:reduce){
  .veil::after{display:none} .veil>img{clip-path:none}
}
```

Rules, all of them load-bearing:
- **Every veil moves down.** One axis site-wide is a grammar; mixed axes are noise. Down, because the hero's light falls from above.
- Curtain color is `--parchment` on the field, `--black` inside the parchment footer. On the field the parchment plane is *seen*; in the footer the wipe is *felt* as timing only.
- Pair with the image at `scale(1.03)` landing at `scale(1)` across the full 1180ms so the uncovering has weight. Nothing larger: over 1.06 the crop change is legible and reads as a different photo.
- **Three uses on the whole site, maximum:** the featured sermon poster on Media, the room photograph on Visit, and one on About. Never above the fold, never on the frozen hero, never on two images in the same viewport. A page of wipes is a slideshow.
- Fires from the same `.rv` observer (`.veil` gets `.in` the same way), so it inherits the one-shot and the session skip.

### 1.6 Signature device B: THE LIT SPINE (scrubbed)

The sticky dim-lit process already exists on four pages and is the site's best structural idea. Today it is IO-lit at `opacity:.4`, which does two wrong things: it is Narrative machinery doing a Device job, and **at 0.4 alpha ivory over `#120E09` it measures 3.18:1 and fails WCAG AA.** Both get fixed in one move.

```css
.lstep{opacity:.62}                                  /* 6.1:1, passes AA */
.lstep .dot{transform:scale(.34);transform-origin:50% 50%}

@supports (animation-timeline: view()){
 @media (prefers-reduced-motion:no-preference){
  .lstep{animation:lit var(--e-lin) both;animation-timeline:view();
         animation-range:cover 18% cover 82%;animation-fill-mode:both}
  .lstep .dot{animation:dot var(--e-lin) both;animation-timeline:view();
              animation-range:cover 18% cover 82%}
 }
}
@keyframes lit{ 0%{opacity:.62} 42%,58%{opacity:1} 100%{opacity:.62} }
@keyframes dot{ 0%{transform:scale(.34)} 42%,58%{transform:scale(1)} 100%{transform:scale(.34)} }
```

The step lights as it reaches viewport center and dims as it leaves, continuously, tracking the reader. Reversible is *correct* here because it is a position indicator, not content. `animation-fill-mode: both` is mandatory or the start keyframe will not hold. When `CSS.supports('animation-timeline','view()')` is true, the JS lighting loop must not bind at all; when false, the existing IO path runs with `.62` as its dim floor.

**Standing contrast law derived from this:** the dim floor for any real text on the field is **`opacity:.62`** (6.1:1). Below 0.50 nothing readable may go. Audit every `opacity:.4` and `opacity:.5` on text in the codebase.

### 1.7 The third device already exists

`.cross` (the 32-frame scroll-driven turntable on Home) stays exactly as built. It is genuinely the best thing on the site, it is already scrubbed, already reduced-motion safe, and it is Device class by definition. Do not touch it, do not add a second one anywhere.

### 1.8 Page transitions (free, and the largest single win)

A warm-black site suffers badly from the white flash of a normal navigation. Two rules on every page:

```css
html{background:#120E09}                     /* or the VT flashes through white canvas */
@media (prefers-reduced-motion:no-preference){ @view-transition{ navigation:auto } }

::view-transition-group(root){ animation-duration:var(--t-nav);
                               animation-timing-function:var(--e-out) }
::view-transition-old(root),::view-transition-new(root){ mix-blend-mode:normal }

.masthead{ view-transition-name:masthead }   /* holds still while the page dissolves */
#dust    { view-transition-name:field    }   /* the field must not blink between pages */
::view-transition-old(field),::view-transition-new(field){ animation:none }
```
```html
<link rel="expect" href="#main" blocking="render">
```

Naming the dust canvas `field` is the detail that matters most here: with the canvas snapshot held still on both sides, the continuous field is now continuous *across navigations*, not just down a page. The building does not move; you move through it.

Crossfade only. No slide, no scale, no clip wipe on navigation. Never crossfade a full-bleed painting into a different painting; the momentary double exposure is the one case where the effect looks like a bug. Catch the 4s abandonment: `event.viewTransition.finished.catch(()=>{})` inside a `pagereveal` listener.

### 1.9 Frame budget

Animate `transform` / `translate` / `scale`, `opacity`, `clip-path`, and color properties. Nothing else, ever. No `width`, `height`, `top`, `left`, `margin`, `background-position`, `box-shadow`, `filter: blur()`. Prefer individual properties (`translate: 0 20px`) so a reveal and a reticle offset cannot clobber each other. `will-change` only on the veil and the cross canvas, removed on `animationend`. `content-visibility:auto; contain-intrinsic-size:0 800px` on every below-fold section. Targets: LCP under 1.5s on 4G, INP under 200ms, CLS 0, 60fps on mid-range mobile under 4x CPU throttle. Self-host Archivo and Cormorant Garamond as woff2, `font-display:swap`, preload exactly the two faces used above the fold.

### 1.10 Reduced motion: the authored path, not a global zero

Do not ship the blanket `*{animation-duration:.01ms!important}` reset alone. It kills state feedback and it would freeze the veil half-open.

| kill | keep |
|---|---|
| all `translate` on reveals (opacity-only fade at 400ms `--e-lin`) | opacity crossfades |
| `animation-timeline` set to `none` (spine, progress rule) | color / border-color transitions at 140ms |
| the veil (`::after{display:none}`, image unclipped) | focus rings and their transitions |
| the reticle's damping (lerp factor to 1, state changes still work) | the standing panel, all information |
| the dust `step()` loop (already handled) | the page crossfade (no motion vector; safe) |
| the cross's scroll binding (draws frame 00, already handled) | instant state changes at 120ms |
| `@view-transition{navigation:none}` if a page ever uses a directional type | |

---

## 2. Component spec

Shared contracts that apply to all eleven and are not repeated below:

- **Focus:** `:focus-visible{outline:2px solid var(--gold);outline-offset:3px}`. Gold on field is 8.6:1. In the footer, `outline-color:var(--ink)`. Any `overflow:hidden` goes on an inner wrapper, never on the focusable element, or the ring gets clipped.
- **Geometry:** `border-radius:2px` or none. No circles except the play triangle's target and the reticle is a square. 44px minimum target, 48px for full-row controls.
- **No hover backgrounds in the body.** Ever. A body element that paints a background on hover blocks the dust and breaks the continuous field. The hover language of this site is line, type, and color only. The single exception is a button, which is an object rather than a surface.
- **Contrast, measured:** parchment on field 16.1:1, ivory on field 14.6:1, gold on field 8.6:1, ink on gold 7.9:1, dim floor 0.62 alpha 6.1:1.
- **Type:** one heading scale `clamp(38px,4.4vw,52px)`. `text-wrap:balance` on all headings, `text-wrap:pretty` on body, `font-optical-sizing:auto`, `font-variant-numeric:tabular-nums lining` on every time, date, phone, and index number, measure capped at 62ch, body line-height 1.55.

---

### 2.1 Buttons

**Anatomy.** `<button>`/`<a class="btn">` > `.btn__lab` (the clip wrapper, `overflow:hidden`, fixed `line-height:1`) > two stacked spans in one grid cell, the second `aria-hidden="true"`. Optional `.btn__arrow`: 1em square, `overflow:hidden`, two 1px-stroke inline SVG arrows at 0deg. Padding `16px 28px`, uppercase, `letter-spacing:.22em`, 13px Archivo 400.

**Three tiers, three different hovers, so hover is hierarchical rather than uniform.**

| tier | rest | hover / focus-visible | motion |
|---|---|---|---|
| Primary (one per page) | gold `#C9A96A` fill, `#1C1712` text, no border | label rolls: span A `translate:0 -100%`, span B `0 0` | 260ms `--e-inout`, span B delayed 30ms so the exit leads the entry |
| Secondary | transparent, 1px `rgba(201,169,106,.34)`, gold text | `::before` solid gold `scaleY(0)` to `scaleY(1)`, `transform-origin:bottom` in the hover rule and `top` in the base rule, so leaving retracts out the opposite edge as one continuous sweep. Text flips to `#1C1712` on an 80ms delay, after the plane covers ~60% | 260ms `--e-out` in, 156ms `--e-in` out |
| Tertiary (text link) | ivory text, 1px rule beneath at `rgba(233,223,203,.22)` | rule `scaleX(0)` to `1` from the left in full gold; text to gold | 420ms `--e-out` |

**Active:** `translate: 0 1px` for `--t-tap` (90ms). No scale, no shadow.
**Arrow:** A goes to `translate:140% 0`, B enters from `-140% 0`, 220ms `--e-out`, B delayed 40ms, both `stroke:currentColor` with `vector-effect:non-scaling-stroke`. Arrow is `aria-hidden`; the accessible name lives in the label.
**Accessibility:** real `<button>` or `<a>`, never a div. Both label spans inside one element so the accessible name is not doubled (the duplicate is `aria-hidden`). Reduced motion: the roll becomes a 120ms opacity crossfade of the two spans; the wipe becomes an instant fill.
**Why it belongs:** the fill is a solid plane sweeping across a square-cut rectangle, which is the same gesture as the veil at a smaller scale, so the button is the site's motion grammar in miniature rather than a UI-kit affordance.

---

### 2.2 Cards

Two variants only, both already named in the design system: `.case-card` (framed documentary photograph) and `.plate` (framed painting, reserved for pages where a painting is the subject).

**Anatomy.** `.card` > `.card__frame` (`overflow:hidden`, `aspect-ratio:4/5` portrait or `3/2` landscape, 1px gold hairline at `.28` alpha, 2px radius, warm mat `rgba(201,169,106,.05)` at `clamp(10px,1.1vw,14px)`) > `img` > sibling `.card__meta` (uppercase tracked label, then one Cormorant italic line).

**Resting:** `img{scale:1.001}` (the .001 kills the 1px hairline of ground that shows at the frame edge during subpixel transitions). Frame hairline `.28`.

**Hover / focus-within:**

| property | from | to | duration | curve |
|---|---|---|---|---|
| `img` scale | 1.001 | 1.045 | 640ms | `--e-out` |
| frame border-color | `rgba(201,169,106,.28)` | `rgba(201,169,106,.52)` | 140ms | `--e-micro` |
| meta rule `scaleX` | 0 | 1 from left | 420ms | `--e-out` |

**The card itself does not move.** No lift, no translate, no tilt, no shadow (a shadow is invisible on this field anyway, so shadow-based elevation is not merely off-brief, it does not function). Slow scale inside a mathematically fixed frame is the entire difference between a crafted card and a Bootstrap card, and 640ms reads as breathing where 300ms reads as a rollover.

**Accessibility:** stretched link (`.card a::after{content:'';position:absolute;inset:0}`) so the whole surface is clickable while text stays selectable and the accessible name stays on the real anchor. `loading="lazy" decoding="async"` with intrinsic `width`/`height` on every image below the fold. Reduced motion: scale and rule both off, border-color kept.

**Why it belongs:** these are framed pictures hanging on a wall, and walls do not move. Only the brushwork drifts inside the frame.

---

### 2.3 Custom cursor: THE RETICLE

The generic version (40px ring chasing the pointer, `mix-blend-mode:difference`, `cursor:none`) is rejected outright: over a warm oil painting a difference blend inverts skin tones and sky every time the pointer passes, and hiding the native cursor breaks system pointer-size, high-contrast pointers, and pointer trails, which matters for exactly the older rural audience this site serves.

**Decision: the native cursor is never hidden. The companion is not a pointer, it is a highlight, and it only exists over targets.**

**Anatomy.** One `position:fixed` div, `pointer-events:none`, `aria-hidden="true"`, `z-index:80`, initialised at `translate3d(-300px,-300px,0)` so nothing flashes at the top-left corner on load. It is an 18px square with a 1px gold border at `.85` alpha, 0 radius, **no fill, no blur, no blend mode**. Below it, a 11px Archivo label at `.14em` tracking.

**States** (driven by `data-cursor` on the hover target, read once via one delegated `pointerover` listener):

| target | square | label | opacity |
|---|---|---|---|
| nothing | not rendered | none | 0 |
| `[data-cursor="link"]` | 12px | none | 1 |
| `[data-cursor="plate"]` (a framed image) | 44px | `ENLARGE` | 1 |
| `[data-cursor="turn"]` (the cross) | 44px | `SCROLL TO TURN` | 1 |
| `:active` on any of the above | current size x 0.86 | unchanged | 1 |

**Motion.** Position via `translate3d()` inside one rAF loop, never `left/top`, never inside the `pointermove` handler (the handler only caches coordinates). Frame-rate-independent damping with a **60ms half-life**: `t = 1 - Math.pow(2, -dt/0.060); pos += (target-pos)*t`, `dt` clamped to `1/30`. Stop the loop when the gap is under 0.05px and no movement for 200ms; restart on `pointermove`. A permanently running rAF is a measurable battery cost. State changes are 260ms `--e-out` on `scale` and `opacity` only.

**Gating, before any listener is registered:**
```js
if(!matchMedia('(any-hover:hover) and (pointer:fine)').matches) return;
```
Under `prefers-reduced-motion:reduce`, do not delete the reticle; set the damping factor to 1 so it tracks exactly. The affordance (the label) survives, the chasing motion does not. Subscribe to the media query's `change` event so a mid-session toggle is honoured.

**Accessibility contract:** meaning is never carried by the reticle alone. `ENLARGE` must also exist in the DOM (the plate's visually-hidden link text). Never the only interactivity indicator, never the only focus indicator, never animated faster than 3Hz, never obscures the thing hovered.

**Why it belongs:** it is a hairline square, the same 1px gold line and the same right angle the whole site is built from, appearing only where the wall is live.

---

### 2.4 Dropdowns

**Honest audit:** a four-page site with six sermons has nothing to filter. A select whose menu contains one year is an advertisement of emptiness. There are exactly two honest jobs:

**Instance A: the Contents jump on About (mobile only, under 900px).** The beliefs page is ten numbered statements plus two distinctives. On desktop that is a sticky metadata column at `top:96px` listing the anchors. Under 900px it collapses into one select-only combobox labelled `CONTENTS`. This is in-page navigation on a long document, which is a real job.

**Instance B: party size on the Visit note.** Use a **native `<select>`** here. Inside a form the OS control is bulletproof, its popup cannot be styled anyway, and it sits beside native inputs. Style only the closed state (transparent field, 1px `rgba(233,223,203,.22)` underline, no rounding, no chevron asset, `appearance:none` with a 1px CSS caret drawn from two borders).

**Instance A anatomy and behavior** (W3C select-only combobox, the normative model):

`<button role="combobox" aria-expanded aria-controls aria-haspopup="listbox" aria-labelledby>` plus a sibling `<div role="listbox">` of `<div role="option" id>`. **DOM focus never enters the listbox**; it stays on the combobox and `aria-activedescendant` moves.

Keyboard, complete: closed, ArrowDown/ArrowUp/Enter/Space/Home/End/any printable char all open. Open, Arrow keys move without wrapping, Home/End jump to first/last, PageUp/PageDown move 10 or clamp, Enter/Space select and close and return focus, Tab selects and closes and moves on, Escape closes without changing the value, Alt+ArrowUp selects and closes. Typeahead buffer resets after 500ms; a repeated single char cycles matches, multi-char does prefix matching. Call `option.scrollIntoView({block:'nearest'})` on every active change (the step everyone skips, and the one zoom users need). Light-dismiss on outside `pointerdown`. No `aria-live`; `aria-activedescendant` does the announcing.

**Rest:** panel absolutely positioned, `--black` at full opacity, 1px `rgba(201,169,106,.34)`, 2px radius, options 44px rows.
**Motion:** open with `clip-path: inset(0 0 100% 0)` to `inset(0)` over `--t-ui` `--e-out`, plus `opacity` and `translate:0 4px`. A wipe rather than a push, and since the panel is absolutely positioned nothing reflows. Options stagger in at 55ms, capped at 6, on open only; close is 156ms, no stagger, `--e-in`.
**Active row marker:** a 1px gold bar in the left gutter, `scaleX(0)` to `1`, `--t-micro`. No layout shift, no checkmark glyph on its own.
**Why it belongs:** the panel is a warm-black rectangle with one hairline and a gold marker, so it reads as a printed index card rather than a floating menu.

---

### 2.5 AI chat bot

Full behavioral spec in Section 3. Component contract only, here.

**Anatomy.** Launcher: a square-cut hairline button pinned `bottom:24px; right:24px`, 44px tall, reading `ASK A QUESTION` in 12px Archivo at `.18em`. No bubble icon, no circle, no avatar, no notification dot. Panel: native `[popover]`, 380px wide x 520px tall on desktop, anchored to the launcher's corner. Under 640px it is not a floating card at all: it is a full sheet at `100dvh` (dvh, not vh, or the iOS URL bar clips the composer), and the launcher becomes its close control.

Inside: header (title, one line of disclosure, `Close`), transcript (`role="log"`), composer (`<textarea>` + send). No bubbles. The assistant's answer is flowing Cormorant italic for its lead line and Archivo for its body, with a 1px gold rule down its left edge. The visitor's question is right-aligned Archivo 400 at `.62` alpha. That single decision removes 90% of the bolted-on quality.

**Motion.** The panel expands *from* the launcher's own geometry rather than sliding in:
```css
[popover].ask{ clip-path:inset(calc(100% - 44px) 0 0 calc(100% - 180px)); opacity:0;
  transition-property:clip-path,opacity,display,overlay;
  transition-duration:calc(var(--t-panel)*.6);
  transition-timing-function:var(--e-in);
  transition-behavior:allow-discrete }
[popover].ask:popover-open{ clip-path:inset(0); opacity:1;
  transition-duration:var(--t-panel); transition-timing-function:var(--e-out) }
@starting-style{ [popover].ask:popover-open{ clip-path:inset(calc(100% - 44px) 0 0 calc(100% - 180px)); opacity:0 } }
```
Two gotchas: declare `transition-behavior` **after** any `transition` shorthand or the shorthand resets it, and list both `display` and `overlay` in `transition-property` or the exit is skipped. `::backdrop` is flat `#120E09` at `.86`. Never blurred, that is glassmorphism.

Messages insert at `opacity:0; translate:0 6px` to `0 0` over `--t-ui`. Six pixels, never twenty, never a scale.

**Accessibility.** Transcript container is `role="log"` and **must exist empty in the DOM before the first message** or nothing is announced. Separate `role="status"` node for transient text. Never `assertive`. Popover gives Escape, light-dismiss, top layer, and focus return for free; on open move focus to the composer. Each message carries a visually-hidden sender prefix (`Automated answer:`). Composer at 16px minimum so iOS does not zoom, Enter sends, Shift+Enter newlines, `field-sizing:content` with a hidden-mirror fallback, max height 40% of the panel.

**Why it belongs:** it is built from the site's own tokens, so it reads as a page of the church's site that happens to answer back, not a third-party embed.

---

### 2.6 Empty states

Three real instances, and no others may be invented.

**Anatomy, four slots in order:** (1) a hairline mark, 40px, one gold rule and one tick, never an illustration and never a cartoon; (2) a heading in the site's voice stating the state; (3) one line giving the consequence and the path; (4) exactly one primary action, plus at most one tertiary text link.

| instance | heading | body | action |
|---|---|---|---|
| Media, archive under 3 entries | `The archive is just beginning.` | `A new message is added every Sunday. The most recent one is above.` | tertiary: `Subscribe on YouTube` |
| Chat, no match | `I do not have an answer for that one.` | (two nearest authored questions as buttons) | primary: `Call the office` (tel:) |
| Visit note, sent | `Your note is open in your email app.` | `Send it and someone will be looking for you on Sunday.` | tertiary: `Back to Sunday details` |

**Mechanics.** The container carries an explicit `min-block-size:22rem` matching the populated state so switching never jolts the page. Copy capped at 48ch, centred on the block axis. If emptiness resulted from a user action, announce it through a polite live region. Errors are **not** empty states and never use this visual; they say what failed and offer retry.

**Motion:** the mark's rule draws `scaleX(0)` to `1` over 420ms once, then nothing. An empty state must not perform.

**Why it belongs:** a real sentence in the church's voice with one hairline mark, where a SaaS would put a gray illustration of a box.

---

### 2.7 Lists

The site's most-used component: the sermon archive, the ten beliefs, the FAQ index, the four arrival steps.

**Anatomy.** `<ol>` of full-width rows. Row grid: `[index 44px] [title 1fr] [meta auto]`, `gap:clamp(16px,2vw,32px)`, 1px `rgba(233,223,203,.14)` between rows, 64px min-height desktop / 56px mobile, no row background at any time.

- index: tabular figures, 13px, `rgba(233,223,203,.62)`
- title: Archivo 300, 22px to 26px
- meta: right-aligned, tabular figures (date, passage reference)

**Hover / focus-within, all three simultaneous:**

| property | value | duration | curve |
|---|---|---|---|
| title `translate` | `10px 0` | 140ms | `--e-micro` |
| index color | to `--gold` | 140ms | `--e-micro` |
| bottom rule | `scaleX(0)` to `1` from left, in full gold, drawn over the dim rule | 420ms | `--e-out` |

**Cut deliberately: the cursor-tracked image preview.** The agency-index signature (a 220x320 preview drifting at the pointer) is the single most tempting pattern in the research and it is banned here by the site's own law that every image must earn its place. A preview image that exists to decorate a hover is decoration. The typographic hover above does the same work and costs zero bytes.

**Accessibility.** Each row is one real `<a>` with the full row as its hit area via a stretched `::after`, minimum 48px tall, `:focus-visible` outline not clipped by any `overflow:hidden` ancestor. Real `<ol>`/`<li>` so counts reach the accessibility tree. Dates in `<time datetime>`.
**Motion on entry:** rows stagger at 55ms, capped at 6.
**Why it belongs:** a dated hairline-ruled list in warm greys with the scripture reference as the only accent is the best-looking object available on a dark editorial page, and it scales from 6 entries to 200 without a redesign.

---

### 2.8 Menus

**No desktop hamburger.** Four links, persistent, visible: `About  Visit  Messages  Contact`. A drawer on desktop reads as lazy on a premium site and there is nothing to hide behind it.

**Header behavior.** Fixed masthead, 1px gold rule beneath at `.22`. Hides on scroll down and returns on scroll up: `transform: translateY(-100%)` / `translateY(0)`, 300ms `--e-out`. Requires 10px of accumulated delta before flipping (trackpad jitter guard) and arms only below 120px of scroll depth so the top of the page never hides the header. Read `scrollY` inside rAF, never in the scroll listener.

**The progress rule** sits on the masthead's bottom edge: 1px, gold, `transform-origin:0 50%`, `scaleX(0)` to `scaleX(1)`, `animation-timeline: scroll(root block)`, zero JS. This is the only "device" the site needs and it substitutes for every glow and shadow that has been banned.

**Mobile (under 900px): native Popover API.** `<button popovertarget="menu" aria-expanded>` + `<nav id="menu" popover>`. Free top layer, Escape, light-dismiss, focus handling.

**Two-beat choreography:**
1. **The field arrives.** `clip-path: inset(0 0 100% 0)` to `inset(0)` over 520ms `--e-out`. `100dvw`/`100dvh`, `contain:paint`. The links are revealed by the wipe rather than dragged in.
2. **The links rise**, overlapping by 40%: each `<li style="--i:n">` at `opacity:0; translate:0 22px` with `transition-delay: calc(180ms + var(--i) * var(--s-ui))`, opacity 380ms and translate 520ms, both `--e-out`. The 1px rule between rows draws `scaleX` from left on the same delay. That rule-draw is the moment that reads as craft.

**Close:** all delays 0, 300ms, `--e-in`. Exits do not perform.

**Accessibility.** Closed state uses `display:none` via the popover, so links are never tabbable or readable while hidden (the single most common bug in this component). On open, focus goes to **Close first**, not the first link, because users need the exit. The trigger's label changes from `Menu` to `Close`, and Close is the **word** with a 1px rule under it, never an X glyph: bigger target, better label, typographically consistent. Scroll lock via `overflow:hidden` on `<html>` plus `scrollbar-gutter:stable` to prevent the 15px content jump. `::backdrop` flat `#120E09` at `.94`, never blurred.

**Why it belongs:** a solid plane wiping down over the page is the veil again, at full-screen scale.

---

### 2.9 Accordions

**One instance on the entire site: the Visit FAQ, six questions.** Never on About. Across every design-forward beliefs page in the research, not one collapses doctrine, and the reason is decisive: collapsed doctrine is unsearchable by Ctrl+F, unlinkable, unprintable, and it reads as concealment on precisely the page where a visitor is checking whether you are hiding something.

**Anatomy.** Native `<details>` / `<summary>`, no `name` attribute (independent panels, not exclusive). Exclusivity is contested on accessibility grounds, it makes content vanish without user action, and it creates a scroll-jump fight between the closing and opening panels. Six rows separated by 1px `rgba(233,223,203,.14)`. `summary{list-style:none; min-height:48px; cursor:pointer}` plus `summary::-webkit-details-marker{display:none}`. Question in Cormorant italic at 20px; answer in Archivo 300 at 17px, 62ch.

**Icon: a hairline plus that becomes a minus.** 14px box, two 1px `currentColor` bars via `::before` (horizontal, permanent) and `::after` (vertical). `details[open] .ico::after{rotate:90deg}` over 260ms `--e-inout`. One continuous move, unambiguous at rest, no SVG asset, no circular background. `aria-hidden` on the icon; `<details>` already conveys state.

**Height motion, two paths:**
```css
details .wrap{display:grid;grid-template-rows:0fr;
  transition:grid-template-rows var(--t-ui) var(--e-inout)}
details .wrap>*{overflow:hidden;min-height:0}      /* both lines mandatory */
details[open] .wrap{grid-template-rows:1fr}

@supports (interpolate-size: allow-keywords){
  :root{interpolate-size:allow-keywords}
  details::details-content{block-size:0;overflow:hidden;
    transition:block-size var(--t-ui) var(--e-inout), content-visibility var(--t-ui) allow-discrete;
    transition-behavior:allow-discrete}
  details[open]::details-content{block-size:calc-size(auto, size)}
}
```
**Accessibility.** Native semantics, native keyboard, and find-in-page expansion for free. 48px summary, focus outline offset 3px. Reduced motion: duration 1ms, never a half-open panel.
**Why it belongs:** a stack of hairline-ruled rows with a gold plus is already the site's look with zero added decoration, and it introduces no gradient, no shadow, and no icon asset.

---

### 2.10 Carousels

**Honest audit:** with 6 sermons there is nothing to carousel, and a photo gallery is decoration under this site's own law. There is one honest job: **the Sunday strip on Visit**, three to five documentary photographs of the actual room, lot, and table, answering "what is it actually like there."

**Decision: it is a carousel only below 900px.** At 900px and up it is a three-column grid with no scroller, no buttons, and no track. Horizontal scroll is a small-screen affordance, and a carousel that is not needed on desktop should not exist there.

**Substrate: native scroll-snap. No transform track, no drag physics, no JS momentum.** The browser's inertia is tuned by the OS and matches system feel; a hand-rolled thrown track will not.

```css
@media (max-width:899px){
 .strip{display:flex;gap:16px;overflow-x:auto;scroll-snap-type:x mandatory;
        overscroll-behavior-x:contain;scrollbar-width:none;
        scroll-padding-inline:var(--gutter)}
 .strip>li{flex:0 0 78vw;scroll-snap-align:start}
}
```
`scroll-padding-inline` is what makes the snapped slide align to the content gutter instead of the viewport edge. That one property is the difference between designed and default. `78vw` leaves the next slide peeking, which is the affordance that tells a thumb it can scroll.

**Progress indicator: no dots.** A `03 / 05` counter in tabular figures with the leading number in gold, updated in a rAF-throttled scroll listener. Dot pagination is the templated tell and the dots would be pills.

**Buttons:** none below 900px (the thumb is the control). If keyboard users need stepping, the container's `tabindex="0"` plus arrow keys is the answer.

**Accessibility.** `<section role="region" aria-label="Sunday mornings">` so it is a landmark. Real `<ul>`/`<li>`. `tabindex="0"` on the scroll container so keyboard users can scroll it and reach it. **No `aria-live`** on a multi-item strip. Off-screen slides get the `inert` attribute toggled by an IntersectionObserver so tabbing does not wander into them. **No autoplay**, therefore no WCAG 2.2.2 pause control is needed, therefore the component cannot be wrong.

**Why it belongs:** photographs at a fixed frame with the browser's own physics, and a typeset counter instead of dots, so nothing about it is a widget.

---

### 2.11 "Dashboard-style panel": THE STANDING PANEL

**A dashboard on a church site is not KPIs.** There is no funnel, no uptime, no engagement. Fabricating stat tiles here would import the one visual language that reads as untrustworthy: round numbers with no denominator, counters that increment while you watch, sparklines invented as ornament. The honest version of "the state of things at a glance" for a rural church with one service is: **when is the next one, what time, where, and who do I call.**

**Anatomy.** A four-cell row under the poster header on Visit, and a two-cell condensation (`NEXT SUNDAY` + `10:00 AM`) in the masthead on every page above 900px. Cells divided by 1px vertical `rgba(233,223,203,.14)` rules, no boxes, no panel background, subgrid-aligned to the page's 12-column grid.

```
NEXT SUNDAY        SERVICE        WHERE                              CALL
Sun 16 Aug         10:00 AM       110 Industrial Drive, Wayne City   (618) 895-3229
```

Labels 12px Archivo `.08em` uppercase in `rgba(233,223,203,.62)`. Values 20px, `font-variant-numeric: tabular-nums lining`, with a reserved `min-inline-size` in `ch` so nothing reflows as the date changes.

**The one computed value.** Next Sunday, client-side, `Intl.DateTimeFormat` with `America/Chicago`:
- Sunday before 10:00 local: `Today, 10:00 AM`
- Sunday between 10:00 and 12:00: `In progress`
- otherwise: the next Sunday's date
Wrapped in `<time datetime>` with the literal fallback `Sundays` rendered in the HTML so a JS failure still says something true.

**States:** address is a maps link, phone is a `tel:` link, both tertiary-tier hovers (rule draws, color to gold). **The panel never animates in.** It is information; it is present at first paint; it has no `.rv` class. Under 640px it stacks to two rows of two and becomes the page's only sticky element (`position:sticky; top:0`), one sticky, never a stack of floating widgets.

**Explicitly forbidden inside it:** count-up animation, a ticking countdown to Sunday (auto-motion over 5s trips WCAG 2.2.2 and reads like a product launch), percentages, charts, attendance figures, "37 years" (that is About's fact, see Section 4), any round number, any KPI vocabulary.

**Accessibility:** a `<dl>` of four label/value pairs. Tabular figures. `tel:` and maps links carry full accessible names.
**Why it belongs:** it is a hairline-divided line of typeset facts, closer to an engraved board in a church porch than to a SaaS panel, and every number on it is verifiable.

---

## 3. AI chat bot

### 3.1 What it actually is

**The answer desk.** It answers the twenty-odd questions a stranger asks before a first visit, from a curated answer set written by the church, entirely client-side. It is not a conversational partner, it has no persona, no name that implies a person, no avatar, and no ability to compose a sentence.

**The central design decision: it cannot generate prose. It can only return an authored string.** That is what makes it honest and what makes it correct. A bot that cannot compose cannot be wrong about the church, cannot hallucinate a service time, and cannot say something pastorally clumsy at 11pm to someone in trouble.

### 3.2 Scope

**Answers (24 entries, authored by the church, verified against the fact table):**
service time, service length, address and directions, parking and which door, what to wear, what happens in the hour, will I be singled out (no), children, step-free access, who the pastor is, when the church started, what we believe in one sentence plus a link, baptism, communion, prayer (what we teach and when we do it), where to find sermons, how to subscribe, giving, weather cancellations, contacting the office, whether visitors are followed up, whether there is coffee, what to do if you arrive late, what to bring.

**Refuses, by design, and hands to a human:**
- prayer requests: never collected by a widget, routed to phone and email
- anything about the visitor's own situation, grief, crisis, or counselling
- theological argument or a doctrinal question outside the ten statements: routed to the beliefs page and the pastor
- anything requiring a fact the site does not have (a specific date, a person's schedule)

**The distress rule.** If the input matches a small distress lexicon, the bot abandons the answer set entirely and renders only the contact card: the church phone as a `tel:` link, and the 988 Suicide and Crisis Lifeline, with one plain sentence. No matched answer, no suggestions, no cleverness. **This wording requires the pastor's sign-off before launch.**

### 3.3 Mechanism (no backend)

`assets/answers.js`, one array, roughly 220 lines:

```js
{ id:'wear',
  tags:['wear','dress','clothes','clothing','tie','suit','jeans','dressed','formal','casual'],
  phrases:['what should i wear','dress code'],
  a:'Whatever you have on. Some people wear a tie, most do not. Nobody is counting.',
  link:{href:'visit.html#faq', label:'More first-visit questions'} }
```

Matching, deterministic and inspectable:
1. Normalise: lowercase, strip punctuation, collapse whitespace.
2. Tokenise, drop a 40-word stopword list.
3. Score: `+2` per matched `tag`, `+3` per matched two-word `phrase`, `+1` for a Levenshtein-1 match on tokens over 5 characters (so "servise" hits "service").
4. `score >= 4`: return that answer.
5. `score 2 to 3`: return the "Did you mean" state with up to three candidate questions as real `<button>`s.
6. `score < 2`: fallback.

No embeddings, no fuzzy ML, no fetch of any kind. The whole file is under 8KB and ships in the page.

### 3.4 Opening state

Never a bare input. On open, the panel shows:

```
ANSWERS ABOUT SUNDAY
Automated. Written by the church. It only knows what is on this site.

[ What time is Sunday?        ]
[ What should I wear?         ]
[ Where do I park?            ]
[ Is there anything for kids? ]

Or call the office: (618) 895-3229
```

Four suggested prompts as real buttons, square-cut 2px, 44px min height, hairline border, staggered in at 55ms. They convert "what can this do" into one click and they double as the teaching surface. The phone number is a tertiary text link and is visible in the panel at all times, not only in the fallback.

### 3.5 Fallback (the most important state)

Three parts, in this order:

1. **Name the limit, in the church's voice:** `I do not have an answer for that one.`
2. **Two nearest authored questions** as buttons, if any scored above 1.
3. **Hand off, and make the hand-off do the work:** a `tel:` link, and a `mailto:` link that **prefills the visitor's own typed question** into the body:

```js
'mailto:contactcoth@yahoo.com?subject=' + encodeURIComponent('Question from the website')
  + '&body=' + encodeURIComponent(q + '\n\n')
```

That is the whole trick of a backendless site: the failure state becomes the contact form. Nothing is stored, nothing is sent by the page, and the visitor's question survives into an email they can see and edit before sending.

### 3.6 Staying honest about being automated

- The panel title is `ANSWERS ABOUT SUNDAY`. The disclosure line is permanent and above the transcript, not buried in a tooltip.
- No name, no face, no avatar, no "Hi! I'm ___". It is a desk, not a person.
- **No typing indicator and no artificial delay.** The answer is a lookup and it is instant; faking 1.4 seconds of "thinking" to seem intelligent is a lie, and it is the single decision that separates this from a costume. The answer appears in one paint with a 200ms rise. There is no async operation on this site, therefore there is no honest use for a spinner, a caret, or three dots.
- Every assistant message carries a visually-hidden `Automated answer:` prefix for screen readers.
- Nothing persists beyond the session and nothing leaves the browser, and the disclosure says so in those words, because it is true.
- No sentence the bot can emit contains a promise a person has to keep.

---

## 4. Content map

**The rule:** no fact appears in the body of two pages. **The declared exception:** the footer and the standing panel are site constants, not page content. Service time and address must be zero-click from anywhere, which every source agrees on, so they live in the footer of all four pages and in the masthead condensation. The no-repeat rule governs body sections.

### 4.0 Fact ledger (the single source of truth for who owns what)

| fact | owning page | appears nowhere else |
|---|---|---|
| Sundays 10:00 AM | Home hero (states it), Visit (owns the detail: length, shape, lateness) | About, Media |
| 110 Industrial Drive, Wayne City, IL 62895 | Visit | Home, About, Media |
| (618) 895-3229 / contactcoth@yahoo.com | Visit | Home, About, Media |
| "to teach people who they are in Christ and how to pray" | Home manifesto, verbatim, once | About expands the two halves as its distinctives without re-quoting the line |
| Planted 1989, Bill & Vicki Clark, 37 years | About | everywhere else |
| Matthew 9:37 (the namesake verse) | Home, the beat | everywhere else |
| What the church believes | About | Home links, never summarises |
| Parking, the door, who greets you, dress, kids, access | Visit | everywhere else |
| Sermon titles, dates, passages, subscribe links | Media | everywhere else |
| "No pressure. Come as you are." | once per page maximum, and only where it is the actual closing beat | |

### 4.1 Home (short: 7 body sections, ceiling 10 screens at 1440x900)

A lobby, not a brochure. Four questions and out: who are you, what happens on Sunday, what will my first visit be like, who is this about.

| # | section | contains | motion |
|---|---|---|---|
| 1 | **Hero (frozen)** | the painting, the wordmark, `SUNDAYS 10:00 AM`, the four-link nav | none. It is present at first paint and it does not drift. Absolutely no change to the locked region. |
| 2 | **Manifesto** | the purpose sentence, verbatim, alone on the field, Cormorant italic, 3 masked lines | the one kinetic-type moment on the site: masked line rise, 110ms step, `--t-rise`, `--e-out`. Nowhere else. |
| 3 | **The Beat** | Matthew 9:37, short centred gold rule, the tracked reference beneath | `.rv` only |
| 4 | **One Sunday** (split panel) | the *character* of the morning in three lines (one service, one room, nobody leaves quickly). No duration, no address, no procedure: those are Visit's. | `.rv`, 55ms stagger |
| 5 | **The Final Hours** | the cross turntable, three notes, the link to `jesus.html` | the existing scroll-driven turntable, unchanged |
| 6 | **Finale** | pure type, the closing line, two CTAs (`Plan your visit`, `Listen to a message`) | per-word rise, 45ms, the only per-word stagger on the site |
| 7 | **Footer** | address, time, phone, email, four links, the ✦ | none |

Cut from Home permanently: any FAQ, any beliefs summary, the story, the sermon list, service duration, a second `Plan Your Visit` button, and every `.l-void`.

### 4.2 About (the beliefs page)

Gospel narrative first, doctrine list second, distinctives get the room. This is the structural choice that matters most: a church whose purpose is teaching should lead with what it teaches, in prose, not with an inventory.

| # | section | contains | notes |
|---|---|---|---|
| 1 | **Poster header** | `What we believe` | dissolves to field via stacked flat rgba bands |
| 2 | **The gospel, in four sentences** | creation, fall, redemption, restoration. 62ch, Cormorant lead line then Archivo. ~110 words. | no citations mid-prose, no jargon, one plain-English gloss for any in-house phrase |
| 3 | **Ten statements** | numbered 01 to 10, plain titles, 30 to 40 words each. Tabular numerals in the left gutter, 1px rule between, one small-caps reference line beneath where one exists. ~400 words total. | the list component. **No accordion.** No PDF link unless a real document exists. |
| 4 | **Two distinctives** | `Who you are in Christ` and `How to pray`, 150 to 200 words each, rule above each, set larger than the list so the weighting is visible | this is the page's second act and the church's actual thesis. Do not restate the purpose sentence; these two headings *are* it, expanded. |
| 5 | **Where this came from** | 1989, Bill & Vicki Clark, 37 years, three to five sentences | the only place any of these appear |
| 6 | **The pastor** | name, one photograph, one paragraph, one way to reach him | **content gap, blocks launch.** The staff page is a top-three destination on every church site measured, and for a church this size one real person is the highest-trust element available. |
| 7 | **Contents** (sticky) | the anchors, `position:sticky; top:96px` on desktop; the combobox under 900px | `scroll-margin-top` on every `h2` to clear the masthead |
| 8 | Footer | | |

No service times, no address, no FAQ, no directions on this page.

### 4.3 Visit (practical)

The page most likely to be opened from a phone in a gravel lot. Nothing decorative goes above the facts.

| # | section | contains |
|---|---|---|
| 1 | **Poster header** | `Plan your visit` |
| 2 | **Standing panel** | next Sunday, 10:00 AM, the address (maps link), the phone (tel:). Directly under the header, above everything. |
| 3 | **The welcome** | one set-off passage in the church's own words, under 60 words, Cormorant at the finale scale, no image. It costs one screen and buys the tone for everything below, which lets the logistics be flat and factual without reading cold. |
| 4 | **When you arrive** | four steps on the lit spine: the lot, the door, who is standing there, where to sit. Second person, 2 to 3 short lines each. **The highest-value block on the site** and the one nearly every rural church site is missing. |
| 5 | **The hour** | what actually happens and how long. `About an hour.` Music, teaching, prayer, and the explicit sentence that no visitor is asked to stand, speak, or introduce themselves. In a small congregation where a stranger is visible, that one sentence is worth more than a hero video. |
| 6 | **Children** | by age, where they go, how check-in works, one sentence on safety |
| 7 | **The Sunday strip** | 3 to 5 documentary photographs, carousel under 900px, grid above. **Content gap: real photography blocks this.** Ship with one photograph and no track until it exists. |
| 8 | **Questions** | six `<details>`: what to wear, how long, where to park, kids, will I be singled out, step-free access |
| 9 | **Tell us you are coming** | two fields (name, and how many) composing a `mailto:` with the values, labelled `This opens your email app.` Beside it, in larger type: the phone, and `Text or call and someone will look for you.` |
| 10 | Footer | |

### 4.4 Media (sermons)

Freshness, not volume, is what this page must communicate. No card grid of identical placeholder rectangles, no filter bar whose dropdown holds one year.

| # | section | contains |
|---|---|---|
| 1 | **Poster header** | `Messages` |
| 2 | **The latest** | title, date (tabular), passage, speaker, one play link. The veil fires here if a poster image exists; if not, it is typographic and better. |
| 3 | **This series** | series title as a heading, its messages listed beneath. Purely typographic grouping, no artwork dependency. |
| 4 | **Earlier messages** | the list component. Row = date · title · passage. Reverse chronological. Empty state if under 3 entries. |
| 5 | **Take it into the week** | for the latest message only: the passage, three questions, or a short prayer. This is what turns a thin archive into a teaching resource, and it is the correct answer to "we do not have a big library yet." It also matches the church's stated purpose better than any layout trick. |
| 6 | **Subscribe** | YouTube, Apple Podcasts, Spotify, RSS as tertiary text links with rules. Never icons in circles. |
| 7 | Footer | |

**Metadata discipline starting with the first entry:** record speaker, date, series, and passage on every sermon even though nothing filters on them today. In five years filtering becomes possible without re-tagging 250 entries.

**Content gap, blocks launch:** real sermon links. The current placeholder modal is honest about being one, which is correct, but it cannot ship.

---

## 5. What to cut

**Retire outright**
- `gatherings.html`. Its weekly-rhythm content is unverified, its Sunday content duplicates Visit, and a fifth nav item pushes a four-page site toward a hamburger. Delete the file, redistribute nothing, and fix the six nav and footer references on every page. Verify no `href="gatherings.html"` survives.
- The three home CTAs pointing at it.

**Never build (each one rots and then broadcasts neglect)**
- An events calendar. A hand-written "what is coming up" list of two or three items, on Visit, only if a named person has agreed to maintain it. Otherwise nothing.
- A blog or news section.
- A photo gallery of past events.
- A newsletter archive.
- A staff directory beyond the one pastor.
- A ministry list without meeting times, places, and a named contact.
- A member login or anything member-facing.
- Any container that must be fed weekly to look alive.

**Motion and interaction to cut**
- Preloader, percentage counter, any loading screen. In 2026 it reads as an admission the site is slow, and an oil painting must simply be there.
- Smooth-scroll or momentum library (Lenis and its kind). Damping the document is scroll hijacking: it breaks find-in-page landing positions, keyboard scroll, and the scrollbar drag, and this audience uses all three.
- Scroll-jacked full-screen slides.
- Parallax on any painting or photograph. Scaling a painting crop resamples it and makes it look like a web image rather than a canvas.
- Magnetic buttons. Magnetism is a playful affordance and this church is not playing. Zero is the correct number.
- Tilt cards. A rotating card breaks the picture plane, which is the entire conceit.
- `mix-blend-mode` anywhere, especially on the cursor.
- Count-up statistics, animated numbers, a ticking countdown to Sunday.
- Autoplay anything: carousel, video, audio, marquee on a clock.
- Any infinite loop, including the hero's ambient scale drift (it would break the hero lock and a still painting is more reverent).
- A back-to-top button.
- A dark/light toggle. There is one field color and it is the site.

**Content and chrome to cut**
- Homepage slider or rotating announcements. Nobody clicks them; a single line of text does the job.
- Stock photography of models in worship poses. A real congregation photographed honestly at dusk carries the register; nothing else will.
- Testimonials.
- An exit-intent popup, a timed modal, a newsletter capture overlay.
- A cookie banner. Nothing is set, nothing is tracked, and saying so in one footer line is better than a banner that lies.
- Third-party JavaScript of any kind, including Google Fonts from the CDN (self-host woff2), analytics embeds, social feeds, and chat SaaS.
- An icon library (Lucide, Feather, Font Awesome). Every mark on this site is drawn from 1px borders and `currentColor`.
- Breadcrumbs on a four-page site.
- A second heading scale.
- A Give page or Give button, **until the church supplies a real destination**. A giving link that goes nowhere is worse than none.
- The eight `p-*.webp` paintings. Already ruled out and staying out; they remain available only for the Passion sequence and for a page where a painting is genuinely the subject.
- The chat's typing indicator, fake latency, avatar, and any name that implies a person.
- The cursor-tracked image preview on list rows.
- A form that posts to nothing.

---

## Appendix: build order

1. **Tokens and the reveal upgrade.** `assets/coth.css` with the five curves, seven durations, three stagger steps, the `--dim:.62` floor; rewrite `.rv` and the observer; add `html.js` to every `<head>`. Audit and fix every `opacity:.4` on text (the lit-spine steps currently measure 3.18:1 and fail AA).
2. **View transitions.** Four lines per page plus the `masthead` and `field` names. Largest perceived win per byte on the site.
3. **Retire `gatherings.html`** and rebuild the content map. Content work blocks everything downstream, so start it now.
4. **The list, the button tiers, the accordion, the standing panel.** These are 80% of the surface area.
5. **The veil**, on three images.
6. **The lit spine**, scrubbed.
7. **The menu**, popover and two-beat.
8. **The chat**, answer set first and the panel second. Get the pastor's sign-off on the distress wording before writing a line of it.
9. **The reticle**, last, and only after everything above passes at 390px.

Blocking launch, all content: real photography, real sermon links, the pastor's name and paragraph, the ten belief statements in the church's own words, the two distinctive essays, and a real giving destination or a decision to omit it.