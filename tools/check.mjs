#!/usr/bin/env node
/* ============================================================================
   CHURCH OF THE HARVEST — the quality floor, enforced

   DESIGN.md claims a set of measured properties: no gradients, no em-dashes,
   no stray blend modes, every image with alt text, one h1 a page, every
   internal reference resolving, and every entry in the jump panel's index
   pointing at something that exists. Claims decay. This runs them.

       npm run check

   Zero dependencies and no DOM parser: the markup here is hand-written and
   consistent, so line-oriented matching is honest about what it can see. It is
   a floor, not a validator, and it is deliberately loud about false positives
   rather than quiet about misses.
   ========================================================================= */
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const PAGES = ['index.html', 'about.html', 'visit.html', 'media.html', 'jesus.html', '404.html'];
const EXTRA = ['components.html'];               /* checked, never shipped in nav or sitemap */
const CSS = 'assets/site.css';
const JS = 'assets/site.js';

const BANNED_FONTS = ['Inter', 'Roboto', 'Arial', 'Helvetica', 'Fraunces', 'Instrument Serif',
  'Playfair', 'Montserrat', 'Lato', 'Open Sans', 'Space Grotesk', 'Plus Jakarta', 'Geist'];

let fails = 0, checks = 0;
const read = (f) => readFileSync(join(ROOT, f), 'utf8');

/* Comments are not copy, and a comment that names a ban is not a breach of it.
   Every ban below is measured against these stripped views, which is the
   difference between a check that is trusted and one that is ignored. */
const noComments = (s) => s
  .replace(/<!--[\s\S]*?-->/g, '')
  .replace(/\/\*[\s\S]*?\*\//g, '')
  .replace(/^\s*\/\/.*$/gm, '');
const noScripts = (s) => noComments(s)
  .replace(/<script[\s\S]*?<\/script>/g, '')
  /* a code sample is not a reference: components.html sets markup in <pre> */
  .replace(/<pre[\s\S]*?<\/pre>/g, '');
const ok = (label) => { checks++; console.log('  ok    ' + label); };
const bad = (label, detail) => {
  checks++; fails++;
  console.log('  FAIL  ' + label);
  (Array.isArray(detail) ? detail : [detail]).slice(0, 12).forEach((d) => console.log('        ' + d));
};
const assert = (cond, label, detail) => (cond ? ok(label) : bad(label, detail));

/* ---------------------------------------------------------------- the ids
   Every id on every page, so a cross-page #anchor can be resolved rather than
   assumed. */
const ids = {};
const html = {};
for (const f of [...PAGES, ...EXTRA]) {
  if (!existsSync(join(ROOT, f))) continue;
  html[f] = read(f);
  ids[f] = new Set([...html[f].matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
}
const css = read(CSS);
const js = read(JS);

console.log('\nreferences');
{
  const broken = [];
  for (const [f, raw0] of Object.entries(html)) {
    /* script-built paths (the cross's 32 frames are one string plus a number)
       cannot be followed from here, so they are checked explicitly below */
    const s = noScripts(raw0);
    for (const m of s.matchAll(/(?:href|src)="([^"]+)"/g)) {
      const raw = m[1];
      /* data-src on the cross holder is a path PREFIX that its script completes
         with a frame number; the frames themselves are checked below */
      if (raw.endsWith('/f-')) continue;
      if (/^(https?:|mailto:|tel:|data:|#|javascript:)/.test(raw)) {
        if (raw.startsWith('#') && !ids[f].has(raw.slice(1))) broken.push(`${f} -> ${raw}`);
        continue;
      }
      const [pathPart, hash] = raw.split('#');
      /* absolute paths are served from the site root, relative ones from here */
      const rel = pathPart.replace(/^\.\//, '').replace(/^\//, '');
      const target = rel === '' ? f : rel;
      if (!existsSync(join(ROOT, target))) { broken.push(`${f} -> ${raw} (no file)`); continue; }
      if (hash) {
        const set = ids[target] || new Set([...read(target).matchAll(/\sid="([^"]+)"/g)].map((x) => x[1]));
        if (!set.has(hash)) broken.push(`${f} -> ${raw} (no #${hash} in ${target})`);
      }
    }
  }
  assert(!broken.length, 'every internal reference resolves', broken);

  /* the turning cross builds its own paths: assets/cross/f-00..31.webp */
  const frames = [];
  for (let i = 0; i < 32; i++) {
    const n = String(i).padStart(2, '0');
    if (!existsSync(join(ROOT, `assets/cross/f-${n}.webp`))) frames.push('missing f-' + n);
  }
  assert(!frames.length, 'all 32 cross frames are on disk', frames);
}

console.log('\nthe jump panel index');
{
  /* the panel is the one place on the site where a link is written in JS, so
     it is the one place a dead link could hide from the check above */
  const start = js.indexOf('var INDEX = [');
  const block = js.slice(start, js.indexOf('];', start));
  const entries = [...block.matchAll(/href:\s*(?:A|V|M)?\s*\+?\s*'([^']*)'/g)].map((m) => m[1]);
  const named = { A: 'about.html', V: 'visit.html', M: 'media.html' };
  const lines = [...block.matchAll(/\{[^}]*\}/g)].map((m) => m[0]);
  const broken = [];
  let counted = 0;
  for (const line of lines) {
    /* three forms in the index: href: 'index.html', href: A, and href: A + '#a-4' */
    const hm = line.match(/href:\s*(?:([AVM])(?:\s*\+\s*'([^']*)')?|'([^']*)')/);
    if (!hm) { if (!/act:/.test(line)) broken.push('entry with neither href nor act: ' + line); continue; }
    counted++;
    const href = (hm[1] ? named[hm[1]] : '') + (hm[2] || hm[3] || '');
    if (/^(tel:|mailto:|https?:)/.test(href)) continue;
    const [p, hash] = href.split('#');
    const file = p || 'index.html';
    if (!existsSync(join(ROOT, file))) { broken.push(`${href} (no file)`); continue; }
    if (hash && !(ids[file] || new Set()).has(hash)) broken.push(`${href} (no #${hash})`);
  }
  assert(counted > 20 && !broken.length, `all ${counted} jump entries point at something real`, broken);
  void entries;
}

console.log('\nthe hard bans');
{
  const all = Object.entries({ ...html, [CSS]: css, [JS]: js })
    .map(([f, s]) => [f, noComments(s)]);
  const grad = all.filter(([, s]) => /(linear|radial|conic)-gradient/.test(s)).map(([f]) => f);
  assert(!grad.length, 'no CSS gradients anywhere', grad);

  const blur = all.filter(([, s]) => /backdrop-filter/.test(s)).map(([f]) => f);
  assert(!blur.length, 'no backdrop-filter', blur);

  const blend = [];
  for (const [f, s] of all) {
    const lines = s.split('\n');
    lines.forEach((line, i) => {
      if (!/mix-blend-mode/.test(line)) return;
      if (/mix-blend-mode\s*:\s*normal/.test(line)) return;      /* the view-transition reset */
      /* the one exception is .foot-obj, whose selector opens the rule this
         declaration sits in, so look back to the top of the block */
      const back = lines.slice(Math.max(0, i - 6), i + 1).join(' ');
      if (/\.foot-obj/.test(back)) return;
      blend.push(`${f}:${i + 1} ${line.trim()}`);
    });
  }
  assert(!blend.length, 'no blend mode outside .foot-obj', blend);

  const dash = [];
  for (const [f, raw0] of Object.entries(html)) {
    noScripts(raw0).split('\n').forEach((line, i) => {
      const visible = line.replace(/<[^>]*>/g, '');
      if (/—|&mdash;/.test(visible)) dash.push(`${f}:${i + 1} ${visible.trim().slice(0, 70)}`);
    });
  }
  assert(!dash.length, 'no em-dashes in visible copy', dash);

  const fonts = BANNED_FONTS.filter((f) => new RegExp('["\\s]' + f + '["\\s,]').test(css));
  assert(!fonts.length, 'no banned typeface in the stylesheet', fonts);

  const pill = [...css.matchAll(/border-radius:\s*(\d+)px/g)].map((m) => +m[1]).filter((n) => n > 2);
  assert(!pill.length, 'no radius above 2px', pill.map(String));
}

console.log('\nthe pages');
{
  const noAlt = [];
  for (const [f, s] of Object.entries(html)) {
    for (const m of s.matchAll(/<img\s[^>]*>/g)) if (!/\salt=/.test(m[0])) noAlt.push(`${f}: ${m[0].slice(0, 70)}`);
  }
  assert(!noAlt.length, 'every image carries alt text', noAlt);

  const heads = [];
  for (const f of PAGES) {
    const n = (html[f].match(/<h1[\s>]/g) || []).length;
    if (n !== 1) heads.push(`${f} has ${n}`);
  }
  assert(!heads.length, 'exactly one h1 a page', heads);

  const chrome = [];
  for (const f of PAGES) {
    if (f === 'jesus.html' || f === '404.html') continue;         /* both take no chrome, on purpose */
    if (!/class="plinth"/.test(html[f])) chrome.push(f + ' has no plinth');
    if (!/class="dock"/.test(html[f])) chrome.push(f + ' has no dock');
    if (!/data-jump-open/.test(html[f])) chrome.push(f + ' has no jump trigger');
    const cur = (html[f].match(/aria-current="page"/g) || []).length;
    if (cur !== 3) chrome.push(`${f} marks the current page ${cur} times, expected 3 (plinth, dock, overlay)`);
  }
  assert(!chrome.length, 'the chrome is complete and marks where you are', chrome);

  const fail = [];
  /* jesus.html carries no shared CSS or JS at all and 404.html is complete at
     first paint with no reveals in it, so neither has anything to fail apart */
  for (const f of ['index.html', 'about.html', 'visit.html', 'media.html']) {
    if (!/COTH\s*&&\s*window\.COTH\.revealed/.test(html[f])) fail.push(f + ' has no failsafe head script');
    if (!/onerror="document\.documentElement\.classList\.remove\('js'\)"/.test(html[f])) {
      fail.push(f + ' script tag has no onerror');
    }
  }
  assert(!fail.length, 'the failsafe is wired on the four shared-system pages', fail);
}

console.log('\nthe sitemap');
{
  const sm = read('sitemap.xml');
  const listed = [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  const missing = PAGES.filter((p) => p !== '404.html' && !listed.some((l) => l.endsWith(p) || (p === 'index.html' && l.endsWith('/'))));
  const leaked = [...EXTRA, '404.html'].filter((p) => listed.some((l) => l.endsWith(p)));
  assert(!missing.length && !leaked.length, 'the sitemap lists the five pages and nothing else',
    [...missing.map((m) => 'missing ' + m), ...leaked.map((l) => 'should not be listed: ' + l)]);

  for (const f of EXTRA) {
    if (!html[f]) continue;
    assert(/name="robots" content="noindex"/.test(html[f]), f + ' is noindex');
    const linked = PAGES.filter((p) => html[p].includes(f));
    assert(!linked.length, 'nothing in the site links to ' + f, linked);
  }
}

console.log('\n' + (fails ? `${fails} of ${checks} checks FAILED\n` : `all ${checks} checks passed\n`));
process.exit(fails ? 1 : 0);
