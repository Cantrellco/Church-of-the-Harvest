#!/usr/bin/env node
/**
 * Builds index-fused.html.  v3 — the verbatim transplant.
 *
 * The brief (2026-08-19, third revision): the translated body wasn't it.
 * Scrape coth-main's (localhost:3002) home body VERBATIM — its markup, its
 * CSS, its GSAP choreography — and seat it between :3000's frozen hero and
 * parchment footer, under the static bar.
 *
 *   hero    :3000's frozen painterly hero, untouched
 *   bar     static; wheat mark + stacked name; white letterspaced links
 *   body    :3002's home sections verbatim: feature band, pinned manifesto,
 *           story collage + stat band, sermon card, events, pinned
 *           horizontal ministries, CTA band with the felt diorama
 *   footer  :3000's parchment footer, untouched
 *
 * Mechanics of the transplant:
 *   - their whole stylesheet is scoped under .v2body so it cannot touch the
 *     hero, bar, footer, or site.css components
 *   - fonts stay self-hosted, and since 2026-08-19 they are the church's own
 *     sign: Inter -> Jost (the geometric), Pinyon Script -> Great Vibes (the
 *     joined script). Their --serif drove uppercase letterspaced headings, which on
 *     the sign is the geometric too, so it is shimmed to Jost and only the
 *     mixed-case <em> inside a heading takes the script.
 *   - GSAP + ScrollTrigger load from assets/vendor/ (no CDN, no third-party
 *     requests); ScrollSmoother is deliberately NOT used - it would replace
 *     native scrolling and break site.js's bar/dust/reveal couplings
 *   - their [data-reveal] hidden state arms only under .v2-armed, which JS
 *     adds - if scripting dies, every section is simply visible (the same
 *     failsafe philosophy as the host site)
 *   - facts corrected in passing: "35+" -> 37; the invented sermon title in
 *     an aria-label; SPA hash routes -> real pages. Copy is otherwise theirs.
 *
 * Sources: index-estate.html (hero/bar/footer) + C:/Users/cantr/coth-main/index.html (body).
 * OUTPUT IS index.html — the live home page. index-estate.html is the frozen base;
 * edit hero/footer THERE, then rebuild.
 * Re-runnable: never edits in place, always regenerates.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const SRC2 = 'C:/Users/cantr/coth-main/index.html';

let src = readFileSync(`${ROOT}index-estate.html`, 'utf8');   // the preserved :3000 home
const two = readFileSync(SRC2, 'utf8');

const swap = (find, replace, label) => {
  if (!src.includes(find)) throw new Error(`anchor not found: ${label}`);
  // replacer FUNCTION, or String.replace eats $$ / $& patterns in the payload
  src = src.replace(find, () => replace);
};

/* ================= 1. slice :3002's home body ================= */
const featIdx = two.indexOf('<!-- Feature band -->');
const aboutIdx = two.indexOf('VIEW: ABOUT');
if (featIdx === -1 || aboutIdx === -1) throw new Error('3002 slice anchors missing');
const viewClose = two.lastIndexOf('</section>', aboutIdx);          // closes #view-home
const ctaClose = two.lastIndexOf('</section>', viewClose - 1);      // closes .cta-band
let body = two.slice(featIdx, ctaClose + '</section>'.length);

/* The eight ministries (owner, 2026-08-19). Names and age ranges are the owner's; the
   subtitles carry only the one known fact (Sundays at 10:00 AM) and no other times. */
const MINISTRY_RAIL = `<div class="htrack">
        <div class="ministry-card">
          <img src="./assets/v2/worship-team-h1000.webp" alt="Worship team silhouetted in warm amber stage light" loading="lazy">
          <div class="ministry-body">
            <div><h3>Sunday Morning Service</h3><p>Sundays at 10:00 AM</p></div>
          </div>
        </div>
        <div class="ministry-card">
          <img src="./assets/v2/bible-study-800.webp" alt="Open Bibles on a wooden table under one warm lamp, hands resting on the pages" loading="lazy">
          <div class="ministry-body">
            <div><h3>Sunday Evening Service / Bible Study</h3><p>Go deeper in the Word together</p></div>
          </div>
        </div>
        <div class="ministry-card">
          <img src="./assets/v2/prayer-800.webp" alt="A few people bowed in prayer in a quiet wooden sanctuary, one warm shaft of light across them" loading="lazy">
          <div class="ministry-body">
            <div><h3>Wednesday Night Prayer</h3><p>Learning how to pray, together</p></div>
          </div>
        </div>
        <div class="ministry-card">
          <img src="./assets/v2/nursery-800.webp" alt="A quiet nursery corner: a wooden crib with a knitted blanket, a rocking chair, soft toys and a warm lamp" loading="lazy">
          <div class="ministry-body">
            <div><h3>Nursery</h3><p>Ages 0 to 3</p></div>
          </div>
        </div>
        <div class="ministry-card">
          <img src="./assets/v2/kids-h1000.webp" alt="Young children doing crafts at a long table in warm morning light" loading="lazy">
          <div class="ministry-body">
            <div><h3>Kinderchurch</h3><p>Ages 4 through kindergarten</p></div>
          </div>
        </div>
        <div class="ministry-card">
          <img src="./assets/v2/childrens-church-800.webp" alt="Children seated on a rug with hands raised, listening to a teacher read from a storybook Bible in warm window light" loading="lazy">
          <div class="ministry-body">
            <div><h3>Children's Church</h3><p>1st through 4th grade</p></div>
          </div>
        </div>
        <div class="ministry-card">
          <img src="./assets/v2/bonfire-h1000.webp" alt="Teens and young adults laughing around a bonfire at night" loading="lazy">
          <div class="ministry-body">
            <div><h3>Harvest Rush Youth Group</h3><p>9th through 12th grade</p></div>
          </div>
        </div>
        <div class="ministry-card">
          <img src="./assets/v2/lobby-h1000.webp" alt="Young adults talking over coffee at a long candlelit table in a timber-framed hall" loading="lazy">
          <div class="ministry-body">
            <div><h3>Young Lions</h3><p>Young adults</p></div>
          </div>
        </div>
      </div>`;

/* facts + destinations (everything else stays verbatim) */
body = body
  .split('35+').join('37')
  .replace('aria-label="Play sermon: Planted by Water"',
           'aria-label="Watch the latest message on YouTube"')
  .split('href="#/visit"').join('href="visit.html"')
  .split('href="#/about"').join('href="about.html"')
  .split('href="#/media"').join('href="media.html"')
  .split('href="#/events"').join('href="visit.html"')
  .split('src="assets/').join('src="./assets/v2/')
  /* the salvation-prayer art (owner, 2026-08-19): the felt diorama is replaced by a
     painting in the Passion series' hand, the cross-bearer on the road to the hill,
     generated from the owner's reference photo. Lives in assets/v2/ with the rest. */
  .replace(/<img src="\.\/assets\/v2\/kingdom-diorama\.jpg" alt="[^"]*"/,
           '<img src="./assets/v2/cross-road.webp" srcset="./assets/v2/cross-road-800.webp 800w, ./assets/v2/cross-road.webp 1172w" sizes="(max-width:900px) min(100vw,605px), min(51vw,658px)" alt="An oil painting of a lone figure bent under a heavy wooden cross, climbing a dark rocky hill as one shaft of gold light breaks through the clouds"')
  /* no caption on the painting (owner, 2026-08-19) */
  .replace(/\s*<figcaption class="cta-cap">A felt miniature of the Kingdom · MMXXVI<\/figcaption>/, '')
  /* ministry cards are not links (owner, 2026-08-19): the card and its photo
     are display only, so drop the anchor and the arrow that promised a click */
  .replace(/<a class="ministry-card" href="[^"]*">([\s\S]*?)<\/a>/g,
           (_, inner) => '<div class="ministry-card">' + inner + '</div>')
  .replace(/\s*<span class="ministry-arrow" aria-hidden="true">→<\/span>/g, '')
  /* the pastors' portrait (owner, 2026-08-19): the floating collage photo is the
     Musgraves — the owner's circular photo, Higgsfield-upscaled to 2K with the faces
     untouched, circle keyed to alpha at 1080px in assets/v2/pastors.webp. The inline
     style rounds the .photo frame to the circle. */
  .replace('<figure class="photo collage-float" data-speed="1.1">',
           '<figure class="photo collage-float" data-speed="1.1" style="aspect-ratio:1/1;border-radius:50%;background:none">')
  .replace(/<img src="\.\/assets\/v2\/lobby\.jpg" alt="Coffee and conversation in The Commons" loading="lazy">/,
           '<img src="./assets/v2/pastors.webp" alt="Pastors Laythan and Kristin Musgrave" loading="lazy" width="1080" height="1080">')
  /* the collage building photo (owner, 2026-08-19): the real church at 110 Industrial
     Drive, the owner's own exterior photo run through Higgsfield (nano_banana_2,
     image-to-image) for a golden-hour regrade only — same camera, same roofline,
     every window and door where it was. 1600px webp in assets/v2/building.webp. */
  .replace(/<img src="\.\/assets\/v2\/building\.jpg" alt="[^"]*" loading="lazy">/,
           '<img src="./assets/v2/building.webp" srcset="./assets/v2/building-1000.webp 1000w, ./assets/v2/building.webp 1600w" sizes="(max-width:900px) 104vw, min(69vw,904px)" alt="Church of the Harvest at 110 Industrial Drive, Wayne City, at golden hour" loading="lazy" width="1600" height="1195">')
  /* the sermon still and the ministry rail's photographs ship as phone-sized WebP
     (2026-08-19): tools/responsive.mjs writes the variants beside the masters. The
     still gets two candidates because it grows to ~614px on desktop; the rail cards
     never exceed 400px so their 800w file is the only one needed (see MINISTRY_RAIL). */
  .replace('<img src="./assets/v2/sermon.jpg" alt="Teaching under warm stage light" loading="lazy">',
           '<img src="./assets/v2/sermon-1400.webp" srcset="./assets/v2/sermon-800.webp 800w, ./assets/v2/sermon-1400.webp 1400w" sizes="(max-width:900px) 115vw, min(45vw,586px)" alt="Teaching under warm stage light" loading="lazy" width="1400" height="939">')
  .replace(/<figcaption class="photo-cap">110 Industrial Drive · Golden hour<\/figcaption>/,
           '<figcaption class="photo-cap">110 Industrial Drive · Wayne City</figcaption>')
  /* the Our Story button (owner, 2026-08-19): the ghost link into about.html reads
     "What we believe", not "Our Story & Values". */
  .replace('href="about.html">Our Story &amp; Values <span class="arrow"',
           'href="about.html">What we believe <span class="arrow"')
  /* no "Find us online" section on the home page (owner, 2026-08-19): the social
     links already live in the footer and on media.html. Drop the whole block,
     comment through its closing </section>. */
  .replace(/\s*<!-- Follow along: social media -->[\s\S]*?<\/section>\n/, '\n')
  /* the ministries rail (owner, 2026-08-19): their five placeholder cards (Kids, Youth,
     Worship, Groups, Outreach) become the church's real eight. Four photos are reused,
     four were generated in the same film look and live in assets/v2/ as .webp. The
     regex runs from the rail's opening tag to the section close, so the closers are
     put back by the replacement. Replacer FUNCTION for the same $-pattern reason as swap(). */
  .replace(/<div class="htrack">[\s\S]*?<\/div>\s*<\/div>\s*<\/section>/,
           () => MINISTRY_RAIL + '\n    </div>\n  </section>');

/* ================= 2. scope :3002's stylesheet ================= */
const cssStart = two.indexOf('<style>') + '<style>'.length;
const cssEnd = two.indexOf('</style>');
const rawCss = two.slice(cssStart, cssEnd);

/** Prefix every top-level selector with .v2body; rename keyframes. */
function scope(css) {
  let out = '';
  let i = 0;
  const n = css.length;
  const prefixSel = sel => sel.split(',').map(s => {
    s = s.trim();
    if (!s) return s;
    if (s === ':root' || s === 'body' || s === 'html') return '.v2body';
    if (s.startsWith('body.')) return '.v2body' + s.slice(4) === '.v2body.no-scroll' ? '.v2body-noop' : '.v2body' + s.slice(4);
    if (s.startsWith('body ')) return '.v2body ' + s.slice(5);
    return '.v2body ' + s;
  }).join(',');

  while (i < n) {
    const brace = css.indexOf('{', i);
    if (brace === -1) { out += css.slice(i); break; }
    let sel = css.slice(i, brace);

    // pass comments through untouched
    const lastComment = sel.lastIndexOf('*/');
    let lead = '';
    if (lastComment !== -1) { lead = sel.slice(0, lastComment + 2); sel = sel.slice(lastComment + 2); }
    out += lead;
    const selTrim = sel.trim();

    // find the matching close for this block
    let depth = 1, j = brace + 1;
    while (j < n && depth) {
      if (css[j] === '{') depth++;
      else if (css[j] === '}') depth--;
      j++;
    }
    const inner = css.slice(brace + 1, j - 1);

    if (selTrim.startsWith('@media') || selTrim.startsWith('@supports')) {
      out += sel + '{' + scope(inner) + '}';
    } else if (selTrim.startsWith('@keyframes')) {
      out += sel.replace(/@keyframes\s+/, '@keyframes v2-') + '{' + inner + '}';
    } else if (selTrim.startsWith('@')) {
      out += sel + '{' + inner + '}';
    } else {
      out += prefixSel(sel) + '{' + inner + '}';
    }
    i = j;
  }
  return out;
}

let css = scope(rawCss)
  /* renamed keyframes */
  .split('animation:maniDrift').join('animation:v2-maniDrift')
  .split('animation:spinSlow').join('animation:v2-spinSlow')
  /* the ✦ was filled from an SVG gradient def that lives in their chrome; solid gold reads the same */
  .split('fill:url(#goldGrad)').join('fill:#FFD1A3')
  /* their asset URLs */
  .split('url("assets/').join('url("./assets/v2/')
  /* the reveal hidden state arms only when JS is alive (script-dead = visible page) */
  .replace('.v2body [data-reveal]{', '.v2body.v2-armed [data-reveal]{');

/* ================= 2b. palette: :3002's warm-umber/gold -> Caffeine dark =================
   Owner direction 2026-08-19: the 21st.dev "Caffeine" dark theme, site wide. The body's
   markup, CSS, and choreography stay verbatim; only its colour literals are translated, at
   build time, so coth-main stays untouched. The v2 palette is a closed set (its :root tokens
   plus a handful of raw literals), so this is a lookup, not a guess. Caffeine values:
   background #111111, card #191919, muted #222222, accent #2A2A2A, foreground #EEEEEE,
   muted-foreground #B4B4B4, primary #FFE0C2, secondary #393028, light primary #644A40,
   light secondary #FFDFB5. Two derived: #FFF0DF (primary lit for hover), #808080 (faint). */
const V2_PALETTE = [
  /* their tokens */
  ['--bg:#12100F', '--bg:#111111'], ['--bg-raise:#1C1917', '--bg-raise:#191919'],
  ['--bg-soft:#262019', '--bg-soft:#222222'], ['--bg-deep:#0E0C0B', '--bg-deep:#0B0B0B'],
  ['--night:#1C2230', '--night:#191919'],
  ['--cream:#F2EAD9', '--cream:#FFE0C2'], ['--cream-dim:#E7DCC4', '--cream-dim:#FFDFB5'],
  ['--ink:#2B2419', '--ink:#111111'], ['--ink-dim:#5C503B', '--ink-dim:#393028'],
  ['--text:#F0E9DC', '--text:#EEEEEE'], ['--text-dim:#BBB0A0', '--text-dim:#B4B4B4'],
  ['--text-faint:#877C6C', '--text-faint:#808080'],
  ['--cedar:#C99943', '--cedar:#FFD1A3'], ['--cedar-bright:#E8C273', '--cedar-bright:#FFE6CC'],
  ['--bronze:#8A6642', '--bronze:#644A40'],
  ['--sage:#8FA882', '--sage:#B4B4B4'],          /* green: banned hue, neutralised */
  ['--olive:#C99943', '--olive:#FFD1A3'], ['--olive-bright:#E8C273', '--olive-bright:#FFE6CC'],
  ['--rust:#A45A3D', '--rust:#644A40'], ['--pine:#333824', '--pine:#222222'],
  /* raw literals in their rules and inline SVG */
  ['#E8C273', '#FFE6CC'], ['#C99943', '#FFD1A3'], ['#8A6642', '#644A40'],
  ['#FBF8F1', '#FFF0DF'], ['#2A2723', '#2A2A2A'], ['#131110', '#111111'], ['#12100F', '#111111'],
  ['rgba(201,153,67,', 'rgba(255,209,163,'],
  ['rgba(240,233,220,', 'rgba(238,238,238,'],
  ['rgba(19,17,16,', 'rgba(17,17,17,'], ['rgba(18,16,15,', 'rgba(17,17,17,'],
  ['rgba(13,11,9,', 'rgba(17,17,17,'], ['rgba(34,31,26,', 'rgba(17,17,17,'],
  ['rgba(43,36,25,', 'rgba(17,17,17,'],
];
const recolour = s => V2_PALETTE.reduce((acc, [a, b]) => acc.split(a).join(b), s);
css = recolour(css);
body = recolour(body);

/* self-hosted faces stand in for the three Google faces; see assets/site.css > fonts */
css += `
/* ---- transplant shims (the only non-verbatim CSS) ---- */
.v2body{
  --sans:"Jost",-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;
  /* their --serif drives the uppercase letterspaced h1/h2, and on the sign a
     letterspaced cap line is the geometric. Only the mixed-case <em> inside a
     heading is the script, so --script is the only Great Vibes here. */
  --serif:"Jost",-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;
  --script:"Great Vibes",cursive;
}
/* Cormorant's capitals ran small and their heading scale was built up around
   that ("Cormorant runs small - scaled up" above). Jost sets caps 18.7% higher
   at the same px, so the scale comes back down by the same amount and the <em>
   words come back up by its inverse: every heading keeps the size it rendered
   at and its own internal proportion. */
.v2body h1{font-size:clamp(2.86rem,7.24vw,6.4rem)}
.v2body h2{font-size:clamp(2.27rem,4.88vw,4.12rem)}
.v2body h3{font-size:clamp(1.18rem,2.1vw,1.64rem)}
.v2body h1 em,.v2body h2 em,.v2body h3 em{font-family:var(--script);font-weight:400;font-size:1.19em}
.v2body #h-story em{font-size:1.57em}
/* the manifesto's last word is the one place the sign's other hand is allowed
   (owner direction, 2026-08-19): Lobster Two, upright, since the face is already
   a drawn script and must not take a synthetic oblique. Its caps sit within 2% of
   Jost's and each word sets ~9% narrower, so nothing reflows. */
.v2body .mani-line em{font-family:"Lobster Two",cursive;font-style:normal;font-weight:400}
.v2body .story-sig,.v2body .cta-note{font-style:italic}  /* Pinyon was an upright script */
.v2body{position:relative;z-index:1}                      /* above the host's dust canvas */
/* the manifesto sits on the same flat field as the rest of the body: no starfield, no glow */
.v2body .manifesto .heavens,.v2body .manifesto .mani-glow{display:none}
/* the CTA band too: no deeper floor, no starfield - it sits on the body's own field */
.v2body .cta-band{background:transparent}
.v2body .cta-band .heavens{display:none}
/* ministry cards are display only: no lift, no zoom, no pointer, nothing that reads as a link */
.v2body .ministry-card:hover{transform:none;box-shadow:var(--shadow)}
.v2body .ministry-card:hover img{transform:none}
/* the desktop rail only moves under GSAP. Until the pin callback marks .v2-rail (scripts
   blocked, the vendor files missing, reduced motion, or the script dying before the pin)
   the pin is dropped and the eight cards wrap into rows, all of them reachable (law 4).
   Keyed to the v2 script's own state, not html.js: site.js's failsafe strips that flag
   when site.js 404s or throws while GSAP, a separate file, is still pinning. Under 900px
   the rail is a plain CSS swipe that needs no script, so it is left alone. */
@media (min-width:900px){
  .v2body:not(.v2-rail) .hpin{min-height:0;display:block;padding-block:48px}
  .v2body:not(.v2-rail) .hpin > .container{margin-bottom:28px}
  .v2body:not(.v2-rail) .htrack{width:auto;flex-wrap:wrap}
}
/* ---- phones (2026-08-19) ----
   The manifesto only pins on desktop (the GSAP matchMedia splits at 767px); under
   that it is three lines lit as they scroll past, so a full-screen min-height was an
   844px box holding 337px of words. Each statement now sets on ONE line at a size
   that fits a 360px phone: 8.6vw is what it always was, only the 3rem floor moved,
   so nothing at 558px and up changes. The section paddings step down the same way
   the shared .l-sec does at this width, and the rail's snap points line up with its
   own gutter (padding on a scroller is not scroll-padding). */
@media (max-width:767px){
  .v2body .manifesto{min-height:0;padding-block:72px 56px}
  .v2body .mani-line{font-size:clamp(1.9rem,8.6vw,7.6rem)}
}
@media (max-width:899px){
  .v2body .htrack{scroll-padding-inline:max(4vw,calc((100vw - var(--container)) / 2))}
}
@media (max-width:900px){
  /* the story panel overlaps the photo by 56px at this width and was sitting on
     the caption chip; the chip moves up clear of the panel's edge */
  .v2body .collage-photo .photo-cap{bottom:70px}
}
@media (max-width:640px){
  .v2body .section{padding-block:64px}
  .v2body .collage-room{padding-bottom:72px}
  /* 9.6px at 390 wide is not a caption; the two 10.56px labels step up with it,
     and the signature's role loses the monospace, a third face the sign does
     not have */
  .v2body .photo-cap{font-size:.72rem;letter-spacing:.18em}
  .v2body .stat .l,.v2body .story-sig span{font-size:.72rem}
  .v2body .story-sig span{font-family:var(--sans)}
  /* 'Who you are in Christ.' breaks to two lines here and the script C of
     Christ (1.57em on a .9 line) climbed into YOU above it; 1.3 clears it */
  .v2body #h-story em{line-height:1.3}
}
/* a phone on its side: the pinned manifesto (the pin is live from 768 up) was
   taller than the screen, and the story photo and rail cards each ran past it */
@media (max-height:500px){
  .v2body .manifesto{padding-block:40px}
  .v2body .collage-photo{aspect-ratio:16/9}
  .v2body .htrack .ministry-card{aspect-ratio:4/3;width:min(60vw,360px)}
}
`;

/* ================= 3. the ported choreography ================= */
const js = `
(function () {
  'use strict';
  var root = document.querySelector('.v2body');
  if (!root) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function $(s, c) { return (c || root).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || root).querySelectorAll(s)); }

  root.classList.add('v2-armed');   // arms [data-reveal] hiding; without JS nothing hides

  /* reveal groups: stagger children */
  $$('[data-reveal-group]').forEach(function (group) {
    $$('[data-reveal]', group).forEach(function (el, i) {
      if (!el.style.getPropertyValue('--d')) el.style.setProperty('--d', (i * 0.08).toFixed(2) + 's');
    });
  });

  /* IO reveals */
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('revealed'); io.unobserve(e.target); }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -3% 0px' });
    $$('[data-reveal]').forEach(function (el) { io.observe(el); });
  } else {
    $$('[data-reveal]').forEach(function (el) { el.classList.add('revealed'); });
  }

  /* the play button goes to the real channel */
  $$('[data-play]').forEach(function (b) {
    b.addEventListener('click', function () {
      window.open('https://www.youtube.com/@churchoftheharvesttoday4667', '_blank', 'noopener');
    });
  });

  var gsapReady = typeof window.gsap !== 'undefined' &&
                  typeof window.ScrollTrigger !== 'undefined' && !reduce;
  if (!gsapReady) return;
  gsap.registerPlugin(ScrollTrigger);

  var mm = gsap.matchMedia();

  /* manifesto: pinned full-screen build on desktop, per-line scrub on small */
  mm.add('(min-width: 768px)', function () {
    var mani = $('.manifesto');
    if (!mani) return;
    var lines = $$('.mani-line', mani);
    var mtl = gsap.timeline({
      scrollTrigger: { trigger: mani, start: 'top top', end: '+=190%', pin: true, scrub: 1 }
    });
    lines.forEach(function (line, i) {
      var words = $$('.w', line);
      gsap.set(words, { opacity: 0.06, y: 46 });
      mtl.to(words, { opacity: 1, y: 0, ease: 'none', duration: 1, stagger: 0.28 }, i * 1.05);
    });
    mtl.to({}, { duration: 0.55 });
  });
  mm.add('(max-width: 767px)', function () {
    $$('.mani-line').forEach(function (line) {
      gsap.fromTo($$('.w', line), { opacity: 0.08, y: 34 }, {
        opacity: 1, y: 0, ease: 'none', stagger: 0.12,
        scrollTrigger: { trigger: line, start: 'top 92%', end: 'top 48%', scrub: true }
      });
    });
  });

  /* photos drift inside their frames */
  $$('.photo[data-inner] img').forEach(function (img) {
    gsap.fromTo(img, { yPercent: -6, scale: 1.13 }, {
      yPercent: 6, scale: 1.13, ease: 'none',
      scrollTrigger: { trigger: img.closest('.photo'), start: 'top bottom', end: 'bottom top', scrub: true }
    });
  });

  /* feature cards rise and settle */
  $$('[data-rise]').forEach(function (el) {
    gsap.fromTo(el, { y: 70, scale: 0.955 }, {
      y: 0, scale: 1, ease: 'none',
      scrollTrigger: { trigger: el, start: 'top 96%', end: 'top 45%', scrub: true }
    });
  });

  /* photos develop from a mask as they enter */
  $$('.photo, .player-frame, .ministry-card').forEach(function (el) {
    gsap.fromTo(el, { clipPath: 'inset(12% 9% 12% 9% round 18px)' }, {
      clipPath: 'inset(0% 0% 0% 0% round 18px)', duration: 1.15, ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 88%', once: true }
    });
  });

  /* CTA diorama settles from a gentle zoom */
  $$('.cta-art img').forEach(function (media) {
    gsap.fromTo(media, { scale: 1.08, y: 24 }, {
      scale: 1, y: 0, ease: 'none',
      scrollTrigger: { trigger: media.closest('.cta-band'), start: 'top bottom', end: 'center center', scrub: true }
    });
  });

  /* ministries: pinned horizontal gallery (desktop) */
  mm.add('(min-width: 900px)', function () {
    var track = $('.htrack');
    var wrap = $('.hwrap');
    if (!track || !wrap) return;
    root.classList.add('v2-rail');   // the rail is pinned: lets the CSS drop its no-pin fallback
    gsap.to(track, {
      x: function () { return -Math.max(0, track.scrollWidth - window.innerWidth + 48); },
      ease: 'none',
      scrollTrigger: {
        trigger: wrap, start: 'top top',
        end: function () { return '+=' + Math.max(600, track.scrollWidth - window.innerWidth + 48); },
        pin: true, scrub: 1, invalidateOnRefresh: true
      }
    });
    return function () { root.classList.remove('v2-rail'); };   // matchMedia teardown
  });

  window.addEventListener('load', function () { ScrollTrigger.refresh(); });
})();
`;

/* ================= 4. assemble ================= */
/* promoted: this IS the home page now — real title, no draft marker, no noindex */

/* the floating bar lives in index-estate.html + site.css now — nothing to swap */

const barCss = `
<style id="fused">
  /* The floating cluster replaces the hero's own chrome: its top strip and
     floating nav duplicate the bar's links. Hidden here, not edited out of
     the frozen hero markup. */
  .hero .hero-nav{display:none}
  .hero .hero-top{display:none}
</style>
<style id="v2css">
${css}
</style>`;
swap('</head>', barCss + '\n</head>', 'head close');

/* the body: :3002's sections, wrapped and scoped */
const mainOpen = src.indexOf('<main id="main">');
const mainClose = src.indexOf('</main>');
if (mainOpen === -1 || mainClose === -1) throw new Error('main not found');
src = src.slice(0, mainOpen + '<main id="main">'.length) +
  '\n\n<div class="v2body">\n' + body + '\n</div>\n\n' +
  src.slice(mainClose);

/* strip the dead drivers of the removed :3000 sections (site.js loader stays) */
{
  const cut = src.indexOf('</footer>');
  if (cut === -1) throw new Error('footer not found');
  let tail = src.slice(cut);
  tail = tail.replace(/<style>[^<]*?\.panel-sec\{[\s\S]*?<\/style>\s*/m, '');
  tail = tail.replace(/<script>(?![^<]*src=)[\s\S]*?<\/script>\s*/g, m =>
    /case-word|\.cross|fin-word|cross-pin/.test(m) ? '' : m);
  src = src.slice(0, cut) + tail;
}

/* choreography: vendored GSAP, then the port */
swap(
  '</body>',
  `<script src="./assets/vendor/gsap.min.js"></script>
<script src="./assets/vendor/ScrollTrigger.min.js"></script>
<script>${js}</script>
</body>`,
  'body close'
);

writeFileSync(`${ROOT}index.html`, src);
console.log(`index.html written, ${src.split(/\r?\n/).length} lines (v3 verbatim transplant, promoted)`);
