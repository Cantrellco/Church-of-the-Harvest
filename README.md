# Church of the Harvest — the estate build

> **This branch is not the site on `main`.** It is a separate, self-contained
> build of a Church of the Harvest website, pushed here as a parts bin to pull
> design elements out of. It shares **no commit history** with `main` — nothing
> here can collide with or overwrite the site on that branch.

Wayne City, Illinois. Static, five pages, no build step.

```
npm install
npm run dev        # http://localhost:3000, live reload
```

Save any `.html` or drop a file in `assets/` and the browser reloads itself.

---

## Read `DESIGN.md` first

It is the contract for this build: the four laws, the motion tokens, every
component, the hard bans, and the open questions. `dossier.md` beside it is the
research the build was set against. Neither needs re-deriving.

`REAL-CONTENT.md` holds the verified facts — address, service time, pastors,
giving methods — all pulled from the church's own site and Facebook.

## The shipped site

| Page | What it is |
|---|---|
| `index.html` | home |
| `about.html` | what we believe — eleven articles |
| `visit.html` | plan a visit |
| `media.html` | sermons |
| `jesus.html` | the Passion scroll film |
| `404.html` | |

All five share `assets/site.css` and `assets/site.js`. Page files carry only
their own layout CSS inline. `_retired/gatherings.html` is dead — kept for
reference, every link to it re-routed.

## The art language

`assets/obj/*.webp` — 18 oil-painted objects in the hero's exact hand, generated
on pure black and keyed to real transparency so the dust field drifts through
them. They are the accent vocabulary: hero corners, margin marks beside belief
articles, card seals, the chat mark, the empty state, the footer.

**Size them by height with `object-fit: contain`, never by width.** The recipe
and the alpha ramp that keeps them near 50 KB are in `DESIGN.md`.

## The design trail

Every direction considered before the estate build won. Start at
**`options.html`** — it links all of them.

| Hub | Leads to |
|---|---|
| `options.html` | everything, one page |
| `directions.html` | `direction-a` … `direction-d` |
| `fusions.html` | `fusion-1` … `fusion-4` |
| `flows.html` | `luna-flow`, `trbn-flow` |
| `fields.html` | `index-field-dark`, `index-field-light` |
| `luna-doses.html` | `index-luna-a`, `index-luna-b` |
| `compare.html` | the versions side by side |
| `refs.html` | captures of the reference sites |

Also here: `index-grounds-version.html`, and the `index-*-backup` variants
(`amber`, `banded`, `combined`, `firelit`, `pan-final`, `pan-warm`). The four
large ones have their imagery base64-inlined, so they open standalone. The
`direction-*` and `fusion-*` files reference `assets/`, which is in this branch.

## What is deliberately not here

Kept local because it is bulk, not site: PNG masters (167 MB — every one has a
`.webp` twin that is what actually ships), `assets/obj-src/` (74 MB of raw
generations), and the full screenshot archives. The 26 preview thumbnails the
hub pages need were converted to `.webp` and kept.

`photos/` holds 14 photographs that **no shipped page references** — unused,
available.

## Pulling elements into another branch

```bash
git fetch origin estate-build

git checkout origin/estate-build -- assets/site.css      # one file
git checkout origin/estate-build -- assets/obj/          # a whole folder

git show origin/estate-build:DESIGN.md                   # read, touch nothing
git diff main:index.html origin/estate-build:index.html  # compare the builds
```

## Open before any of this goes live

The eleven belief articles in `about.html` are a mainstream evangelical
statement shaped around the church's stated purpose, with correct scripture
references — but they are **not the pastors' own words and have not been signed
off.** Also outstanding: real photography, real sermon links, and a giving
destination or a decision to omit it.
