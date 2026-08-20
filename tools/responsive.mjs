/* tools/responsive.mjs — phone-sized variants of the photographs (2026-08-19)
 *
 *   node tools/responsive.mjs
 *
 * Every photograph on the home and visit pages shipped at its master size: the
 * ministry rail pulled five JPEGs of 2500 to 4100px (up to 985 KB each) into
 * 296px-wide cards, and the sermon still, the building, the road painting and
 * the sign were the same story. On a phone over a rural connection that was
 * 4 to 5 MB of paint for ~300px of screen.
 *
 * This writes WebP variants beside the masters, sized to the largest CSS box
 * each photo ever occupies at 2x: 800w for the rail cards (400px at desktop,
 * 296px at 390 wide), 800w + a larger step for the pictures that grow on
 * desktop. The masters stay in place, untouched, as the top srcset candidate
 * where one is still useful. Nothing is deleted; re-running is idempotent.
 *
 * Sizes come from measuring the rendered boxes at 390 and 1920 wide:
 *   ministry cards    296 x 370 (390) / 400 x 500 (1920)   -> portrait masters 800w; the
 *                     landscape JPEGs 1000 TALL (the 4:5 card fits them by height)
 *   sermon still      341 x 287 / 614 x 476                 -> 800w, 1400w
 *   building          405 x 279 / 904 x 622                 -> 1000w (+ 1600 master; 800 was 11px short of a 2x phone)
 *   cross-road        388 x 291 / 609 x 457                 -> 800w (+ 1172 master)
 *   sign (visit)      328 x 205 / 591 x 369                 -> 800w, 1200w (+ 1792 master)
 */
import sharp from 'sharp';
import { existsSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const V2 = `${ROOT}assets/v2/`;

/* [master, basename, widths]  — a width in the list is a WIDTH target; a
   string like 'h1000' is a HEIGHT target, for the landscape photographs the
   4:5 rail card fits by height (object-fit:cover), where an 800px-wide cut
   showed 493 to 554 CSS px wide at 390 and went soft at 2x. */
const JOBS = [
  ['worship-team.jpg', 'worship-team', ['h1000']],
  ['kids.jpg', 'kids', ['h1000']],
  ['bonfire.jpg', 'bonfire', ['h1000']],
  ['lobby.jpg', 'lobby', ['h1000']],
  ['bible-study.webp', 'bible-study', [800]],
  ['prayer.webp', 'prayer', [800]],
  ['nursery.webp', 'nursery', [800]],
  ['childrens-church.webp', 'childrens-church', [800]],
  ['sermon.jpg', 'sermon', [800, 1400]],
  ['building.webp', 'building', [1000]],
  ['cross-road.webp', 'cross-road', [800]],
  ['sign.webp', 'sign', [800, 1200]],
];

const kb = n => `${(n / 1024).toFixed(0)} KB`;

for (const [master, base, widths] of JOBS) {
  const src = `${V2}${master}`;
  if (!existsSync(src)) { console.warn(`skip ${master}: missing`); continue; }
  const before = statSync(src).size;
  for (const w of widths) {
    const out = `${V2}${base}-${w}.webp`;
    const byHeight = typeof w === 'string' && w[0] === 'h';
    const dim = byHeight ? { height: Number(w.slice(1)) } : { width: w };
    await sharp(src)
      .rotate()                       // honour EXIF orientation, then strip it
      .resize({ ...dim, withoutEnlargement: true })
      .webp({ quality: 74, effort: 6 })
      .toFile(out);
    console.log(`${master} (${kb(before)}) -> ${base}-${w}.webp (${kb(statSync(out).size)})`);
  }
}
