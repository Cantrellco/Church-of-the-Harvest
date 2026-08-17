# Church of the Harvest — component architecture

The system behind five pages. `DESIGN.md` is the contract for how it should look
and behave; this is the contract for how it is built and how to call it.

There is a live version of everything below at **`components.html`** — the real
components, not pictures of them, with every state on screen at once. It is
noindex, out of the nav, out of the sitemap, and `npm run check` enforces all
three.

```
npm run dev      localhost:3000, live reload on any .html or asset
npm run check    the quality floor: references, the jump index, the hard bans,
                 alt text, heading levels, the failsafe, the sitemap
```

## The architecture, in one page

**Three files carry the whole site.** `assets/site.css` is every shared rule,
`assets/site.js` is every shared behaviour, and each page holds only its own
layout inline. If a rule would be useful on a second page it belongs in
`site.css`. There is no build step, no bundler, no framework and no third-party
request of any kind, including fonts.

That is a choice, not an omission. The site is five static documents whose job
is to be readable in a rural county on a bad connection, and every layer between
the markup and the reader is a layer that can fail between the church and a
visitor. What a framework buys here — componentised markup — is bought instead
with a documented HTML contract per component, which is what the rest of this
file is.

**Components are CSS classes with an HTML contract and, where they need one, a
behaviour block in `site.js` that finds its own markup.** Nothing is registered,
nothing is imported, and a page pays only for what it uses: each block starts
by querying for its own elements and returns immediately if they are not there.

**Props are attributes.** A component reads its configuration from the DOM:

| kind | form | example |
|---|---|---|
| state | a class the script owns | `.plinth.hide`, `.fr.ok`, `.fr.err` |
| position | `aria-current="page"` | the plinth, dock and overlay all read it |
| binding | `data-*` on the trigger | `data-nav-open`, `data-jump-open`, `data-act-reset` |
| content | `data-*` on the element | `data-ghost="Believe"`, `data-cursor="Drag"`, `data-note` |
| value | `data-value` on an option | `.drop-opt[data-value="upper"]` |
| output | a bubbling `CustomEvent` | `pick` on `.drop`, with `{value, index, label}` |

**Every block is called through `safe(name, fn)`.** Twelve components share one
file, and a throw inside the carousel must not take the reveal observer down
with it. A failure is caught, logged as `[coth] <name> failed`, and isolated.

### The one law that shapes every component

**The authored HTML is the finished page.** The stylesheet hides a reveal only on
the strength of `html.js`, which an inline head script sets before first paint,
and `site.js` is what gives it back. Those two can fail apart: the inline script
always runs, an external file can 404 or throw. So:

1. the head script arms an 1800ms timeout that removes `js` unless
   `window.COTH.revealed` has appeared;
2. the `<script>` tag carries `onerror` for the outright load failure;
3. `site.js` sets `COTH.revealed` at the top of the reveal block, which runs
   first.

Three consequences that every new component has to respect:

- **A scripted control must not exist in the authored HTML.** `.find` is written
  `hidden` and unhidden by the script that builds the panel it opens. The jump
  panel itself has no markup at all. The article tools are constructed. A page
  whose script never ran therefore has no dead buttons on it.
- **Never hide content to animate it in unless `.rv` is doing it.** The frame's
  loading state paints *behind* the image rather than hiding it, precisely so a
  script failure cannot produce a page of invisible photographs.
- **Verify by blocking the file.** Load any page with `assets/site.js` aborted and
  every element must be visible, `.find` still hidden, no tools, no panel.

### The state model

Every interactive component answers the same eight questions. Where an answer is
"nothing", that is a decision:

`default` · `hover` · `focus-visible` · `active` · `current` · `loading` ·
`empty` · `error`

- **Hover is asymmetric everywhere**: 140ms in, ~294ms out, implemented by putting
  the leave on the base rule and the enter on the state rule.
- **`:focus-visible` is a 2px gold outline at 3px offset, sitewide, never removed.**
- **Loading is a frame, never a spinner.** There is no preloader on this site and
  nothing that spins.
- **Empty is a sentence and one action**, never an illustration of a sad box.
- **Error is honest and specific**: what is missing, and what to do instead.

---

## The chrome

### `.plinth` — the navigation, as an object standing in the field

```html
<header class="plinth" id="plinth" role="banner">
  <div class="plinth-in">
    <a class="plinth-mark" href="index.html" aria-label="Church of the Harvest, home">COTH</a>
    <nav class="plinth-nav" aria-label="Primary">
      <a href="index.html">Home</a>
      <a href="about.html" aria-current="page">Beliefs</a>
      <a href="visit.html">Visit</a>
      <a href="media.html">Media</a>
      <a href="jesus.html">Jesus</a>
    </nav>
    <div class="plinth-end">
      <button class="find" type="button" data-jump-open hidden
              aria-label="Find a page, an article or a section">
        <span>Find</span><kbd aria-hidden="true">⌘K</kbd>
      </button>
      <a class="btn btn-line plinth-cta" href="visit.html">…</a>
      <button class="plinth-menu" type="button" data-nav-open aria-label="Open menu">
        <span class="rules" aria-hidden="true"><i></i><i></i></span><span>Menu</span>
      </button>
    </div>
    <span class="plinth-rule" aria-hidden="true"></span>
  </div>
</header>
```

**It never touches the top of the window,** and that inset is the whole
component. A bar at `top:0` belongs to the browser's chrome and borrows its
authority; a framed plane held clear of every edge belongs to the room the site
is built in. The gap is `--plinth-top` and it is never 0.

Its box is `.wrap`'s box, so the plane's own edges land exactly on the column the
page's text stands in, at every width. The object quality comes from the gap
above it, the closed frame and the rule along its bottom edge, not from being
narrower than the words.

| prop | what it does |
|---|---|
| `aria-current="page"` | gold type, and the underline drawn in full. Required on all three navs (plinth, dock, overlay), which is why `npm run check` counts exactly three per page |
| `.hide` | set by `site.js` going down, removed coming up |
| `.plinth-rule` | read progress, `animation-timeline: scroll(root block)`, zero JS |
| `.plinth-cta` | appears at 1180px. One per page, and it is that page's own call: Visit's is the phone number |
| `view-transition-name: plinth` | with no animation on either side, so it is continuous across a navigation instead of blinking out and back |

Three guards in the hide logic, each of which is a defect if you drop it: it
never arms in the top 120px, it needs 10px of accumulated travel in one direction
(a trackpad twitch or a rubber-band must not make it flicker), and it never
leaves while it holds the focus or while an overlay is open. A `focusin` listener
brings it back, because scrolling a focused control off the screen strands a
keyboard user.

Under 1000px `.plinth-nav` is `display:none` and the dock carries the
destinations. Under 430px the plinth is the mark, Find and Menu.

### `.dock` — the same five, in thumb reach

```html
<nav class="dock" aria-label="Pages">
  <div class="dock-in">
    <a href="index.html" aria-current="page">Home</a>
    … five of these
  </div>
</nav>
```

It exists **exactly where `.plinth-nav` does not**, so one of the two always
carries the nav and neither ever lists it twice. Type only: this site already has
a drawn vocabulary and a row of little icons would be a second one. The current
page is a gold rule drawn along the top edge of its own cell, which is the site's
rule-over-a-dim-rule turned ninety degrees.

- `html.nav-on` / `html.jump-on` send it away: it must not sit on top of the thing
  that replaced it.
- `env(safe-area-inset-bottom)` is in its padding, so it clears a phone's home
  indicator rather than sitting under it.
- `--dock-h` is `0` above 999px, its real height below that, and `0` again in
  landscape under 480px tall, where there is no room for both it and the plinth.
  Anything anchored to the bottom of the viewport subtracts `--dock-h` and does
  not need to know which layout it is in. The answering desk's launcher and panel
  both do exactly that.

### `.nav` — the overlay menu

Unchanged in behaviour: a solid plane wipes down, the links rise on a 55ms
stagger, and the rule between each row draws from the left. The trigger is the
**word** `Menu`, never an X glyph. Focus goes to **Close first**, not the first
link, because someone who opened it by accident needs the exit. Exits do not
perform: all delays 0, 300ms, `--e-in`.

Its top row uses `.nav-in` / `.nav-mark` / `.nav-close`, whose padding is the page
gutter **plus** the plinth plane's own inner padding, so Close lands exactly where
the Menu it replaced was standing.

### `.jump` — the jump panel

**Markup: none.** `site.js` builds it. `⌘K` / `Ctrl K`, or the `Find` control.

A native `<dialog>`, so the top layer, the focus trap, Escape, the inert
background and focus restoration are the platform's rather than ours. On top of
that it is the same select-only combobox as `.drop`: DOM focus never leaves the
text field and `aria-activedescendant` moves, which is what lets a screen reader
hear the highlighted row without the field losing focus.

- **The index is hand written** in `site.js`: five pages, eleven articles,
  nineteen sections, four standing facts, one action (`act: 'ask'` opens the
  answering desk). `npm run check` fails the build if any entry points at a file
  or an id that does not exist.
- **Scoring**: title-start (4) > word-start (3) > inside a word (2) > kind label
  only (1). The matched letters are wrapped in `<mark>`, built from text nodes,
  so a typed query can never become markup.
- **Keys**: ↑ ↓ Home End PageUp PageDown Enter Escape. Clicking the ground closes.
- **Empty**: a sentence in the church's voice and the phone number; the list
  stands down rather than showing an empty box.
- `cancel` is prevented so Escape takes the same 300ms exit as everything else
  instead of the dialog's instant close.
- Opening the answering desk from it waits for the dialog to close first: the
  modal makes the rest of the document inert, so the desk could not take focus.

```js
COTH.jump.open(); COTH.jump.close(); COTH.jump.index   // read-only in practice
```

---

## The content components

### `.fr` — the frame, and a picture's three states

```html
<div class="fr">
  <img src="./assets/lobby.webp" alt="The entrance, where the coffee is set out"
       loading="lazy" width="1200" height="800">
</div>
```

| state | what it is |
|---|---|
| waiting | the canvas weave at `opacity .055`, painted **behind** the image. What a primed canvas with no paint on it looks like, and already the site's own texture |
| `.ok` | added on `load`; the weave goes out and stops costing a paint |
| `.err` | added on `error`; the image keeps its box (`visibility`, not `display`) and `data-note` — the picture's own `alt` text — stands in the frame |

Two things that are easy to get wrong and are handled explicitly:

- **A cached image is already `complete` before the script runs and never fires
  `load` again.** That is the usual reason a placeholder sits there forever on a
  second visit.
- The image must carry `width` and `height` so the box is reserved and a failure
  cannot collapse the layout.

**Not for veiled images.** A `.veil` covers its image with a parchment plane and
lifts it; the two state machines would fight.

### `.art-tools` — a link to one article, and one article on one sheet

Built by `site.js` for every `.art[id]`. A statement of faith gets quoted and
handed to people, so each article is addressable and printable on its own.

- **Copy** uses `navigator.clipboard` in a secure context and a hidden textarea
  with `execCommand` where there is not one (a `file://` or plain-http preview is
  not secure). If both refuse, it puts the link in the address bar and says which
  keys to press. Every path ends in a message.
- **Print** sets `body.print-one` and `data-print` on the chosen article; the print
  stylesheet hides every other section and article and keeps the footer, because a
  sheet that leaves the building with no address on it is no use to anybody.
  Cleanup runs on `afterprint`, immediately after `print()` returns, and on a 5s
  backstop, because `afterprint` is not fired everywhere and `print()` blocks in
  some browsers and returns at once in others.
- They rest at `--dim` (.62) and come to full inside the article being read.
  Quiet is not the same as unreadable, and nothing readable on this site goes
  below the floor.
- `.art:target` draws a gold spine in its own left gutter, inside the grid's mark
  column, so nothing overflows the page at any width.

### `COTH.status(message, ms)` — the status line

One polite live region for the whole site, created once, empty, and early: **a
live region inserted at the same moment as its message is not reliably
announced.** The same string twice is cleared and rewritten a frame later, or the
repeat would be silent. It never carries an action and it leaves on its own.

### The rest, unchanged

`.btn-gold` / `.btn-line` / `.btn-ink` / `.go`, `.card`, `.rows`, `.acc`, `.drop`,
`.car`, `.empty`, `.panel`, `.ph`, `.veil`, `.obj`, `.ret`, `.ask`, `.lstep`.
Each is documented in `DESIGN.md` under Components and rendered live in
`components.html`.

Two API notes worth repeating:

- **`.drop` fires `pick`**, a bubbling `CustomEvent` with `{value, index, label}`.
  To set it from script, **click the option element**: the component's own handler
  updates the label, the selection and the event, so nothing outside has to know
  how it works inside. The media page's filter and its reset both do this.
- **`.car` measures the visible set**, not the markup, so a filtered carousel is
  correct. With nothing visible, the carousel stands down (`hidden`) and
  `.car-none` takes its place.

---

## `window.COTH`

| member | what it is |
|---|---|
| `revealed` | `true` once the reveal observer is bound. The head script watches for it |
| `status(msg, ms)` | announce and show one line, default 2600ms |
| `jump` | `{ open(), close(), index }` |
| `stir(x, y, speed)` | push and brighten the field's dust at a point |
| `unstir()` | let it settle |
| `reduce`, `coarse` | the two media queries every component reads |

## Adding a component

1. Does an existing one already do it? `.rows` scales to two hundred entries and
   `.card` holds anything. Most new work is content, not components.
2. Write the markup so it is **complete without script**, and give the state
   classes to the script.
3. Put shared rules in `site.css`, in a commented block that says what the
   component is for and what it must never do.
4. Answer all eight states, or write down why one does not apply.
5. Reuse the tokens. Five curves, seven durations, three staggers, one heading
   scale. Nothing new at a call site.
6. Add it to `components.html` with its markup and its props.
7. `npm run check`, then load the page with `site.js` blocked, then at 390px,
   then with reduced motion on, then print it.
