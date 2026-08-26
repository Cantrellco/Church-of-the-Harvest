---
name: launch-check
description: Pre-launch checklist for the Church of the Harvest site — sets the real origin across all six pages, sitemap.xml and robots.txt, regenerates the share cards, and re-runs the measured quality floor. Usage - /launch-check [https://origin.example]
disable-model-invocation: true
---

Run the launch sequence. If an origin was passed as an argument, use it. If not, **ask for
it and stop** — every other step depends on it and guessing a domain is not recoverable.

Report a pass/fail line per item. Do not mark anything done that you did not verify.

## 1. The origin — the one blocking find-and-replace

Every `og:url`, `og:image`, `twitter:image` and `canonical` is **root-relative today**.
Relative image URLs work in Slack, Discord and iMessage, but several crawlers require
absolute, so the share cards silently fail for them.

Set the real origin in:

- `index.html`, `about.html`, `visit.html`, `media.html`, `jesus.html`, `404.html`
  — `canonical`, `og:url`, `og:image`, `twitter:image`
- `sitemap.xml` — every `<loc>`, and delete the placeholder note at the top
- `robots.txt` — the `Sitemap:` line

Then verify: no root-relative `og:`/`canonical` value survives anywhere.

```bash
grep -nE '(canonical|og:url|og:image|twitter:image)[^>]*"/' *.html
grep -n '<loc>' sitemap.xml
grep -n 'Sitemap:' robots.txt
```

## 2. Share cards

Regenerate only if type, palette or the painted objects changed since the current set. Open
`tools/og.html?card=home|beliefs|visit|media|jesus` in the browser and screenshot `#card` at
1200×630. They are generated in-browser precisely so they cannot drift from the site.

## 3. Structured data

Home and Visit carry `Church` structured data. Confirm it still validates and that the
`employee` entry names Laythan and Kristin Musgrave.

Add `geo` and `hasMap` **only once the real coordinates are confirmed** — DESIGN.md is
explicit that a wrong pin is worse than no pin.

## 4. The measured quality floor

Re-measure rather than assuming. The dev server is `npm run dev` on port 3000.

- 5 pages, every internal reference resolving, 0 broken (was 270/0)
- 0 gradients, 0 em-dashes in copy, 0 stray blend modes, 0 images without `alt`
- one `h1` per page, all body sections computing to `rgba(0,0,0,0)`
- no horizontal scroll at 390px
- nothing stuck hidden under `prefers-reduced-motion`
- the whole site readable with `site.js` blocked — test all three failsafe modes
- zero console errors
- home page under ~10 screens at 1440×900 (`scrollHeight / innerHeight`, was 8.4)

Delegate the accessibility and print half to the `print-a11y-reviewer` subagent and the
design half to `design-law-reviewer`.

## 5. What is NOT a developer decision — report, do not resolve

These need the church, and the site should not go public until at least the first is
answered:

- **The eleven belief articles need the pastors' sign-off.** They are written as a
  mainstream evangelical statement of faith shaped around the church's stated purpose, and
  every scripture reference is correct, but they are **not yet the church's own words**.
  This is the one thing on the site that should not go public unread.
- **A photograph of Laythan and Kristin Musgrave.** Their names, the 2019 handover and their
  welcome sentence are on About; what is missing is a face. For a church this size, one real
  person is the highest-trust element available.
- **Real photography** to replace the generated placeholders.

## 6. Final

List anything still open, then stop. Do not commit, push, or deploy unless explicitly asked.
