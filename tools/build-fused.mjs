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
 *   - fonts stay self-hosted: Inter -> Archivo, Pinyon Script -> Cormorant
 *     italic (the serif was already Cormorant Garamond on both sites)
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
           '<img src="./assets/v2/cross-road.webp" alt="An oil painting of a lone figure bent under a heavy wooden cross, climbing a dark rocky hill as one shaft of gold light breaks through the clouds"')
  /* no caption on the painting (owner, 2026-08-19) */
  .replace(/\s*<figcaption class="cta-cap">A felt miniature of the Kingdom · MMXXVI<\/figcaption>/, '')
  /* ministry cards are not links (owner, 2026-08-19): the card and its photo
     are display only, so drop the anchor and the arrow that promised a click */
  .replace(/<a class="ministry-card" href="[^"]*">([\s\S]*?)<\/a>/g,
           (_, inner) => '<div class="ministry-card">' + inner + '</div>')
  .replace(/\s*<span class="ministry-arrow" aria-hidden="true">→<\/span>/g, '');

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
  .split('fill:url(#goldGrad)').join('fill:#FFE0C2')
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
  ['--cedar:#C99943', '--cedar:#FFE0C2'], ['--cedar-bright:#E8C273', '--cedar-bright:#FFF0DF'],
  ['--bronze:#8A6642', '--bronze:#644A40'],
  ['--sage:#8FA882', '--sage:#B4B4B4'],          /* green: banned hue, neutralised */
  ['--olive:#C99943', '--olive:#FFE0C2'], ['--olive-bright:#E8C273', '--olive-bright:#FFF0DF'],
  ['--rust:#A45A3D', '--rust:#644A40'], ['--pine:#333824', '--pine:#222222'],
  /* raw literals in their rules and inline SVG */
  ['#E8C273', '#FFF0DF'], ['#C99943', '#FFE0C2'], ['#8A6642', '#644A40'],
  ['#FBF8F1', '#FFF0DF'], ['#2A2723', '#2A2A2A'], ['#131110', '#111111'], ['#12100F', '#111111'],
  ['rgba(201,153,67,', 'rgba(255,224,194,'],
  ['rgba(240,233,220,', 'rgba(238,238,238,'],
  ['rgba(19,17,16,', 'rgba(17,17,17,'], ['rgba(18,16,15,', 'rgba(17,17,17,'],
  ['rgba(13,11,9,', 'rgba(17,17,17,'], ['rgba(34,31,26,', 'rgba(17,17,17,'],
  ['rgba(43,36,25,', 'rgba(17,17,17,'],
];
const recolour = s => V2_PALETTE.reduce((acc, [a, b]) => acc.split(a).join(b), s);
css = recolour(css);
body = recolour(body);

/* self-hosted faces stand in for the two Google faces; serif was already Cormorant */
css += `
/* ---- transplant shims (the only non-verbatim CSS) ---- */
.v2body{
  --sans:"Archivo",-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;
  --script:"Cormorant Garamond",Georgia,serif;
}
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
    gsap.to(track, {
      x: function () { return -Math.max(0, track.scrollWidth - window.innerWidth + 48); },
      ease: 'none',
      scrollTrigger: {
        trigger: wrap, start: 'top top',
        end: function () { return '+=' + Math.max(600, track.scrollWidth - window.innerWidth + 48); },
        pin: true, scrub: 1, invalidateOnRefresh: true
      }
    });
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
