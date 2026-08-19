// Key a generated painted object off its black ground and write assets/obj/o-<name>.webp.
//
//   node tools/key-object.mjs <source.png|jpg|webp> <name> [FLOOR]
//
// alpha = smoothstep(brightness, LO, LO + 26) — a short, near-binary ramp. The obvious
// alpha = brightest * 3 makes the alpha channel a near-copy of luminance: high entropy,
// ~200 KB a file. Throwing away the halo gradation is the whole saving. FLOOR raises the
// ramp's start per file, to kill a faint lit panel behind a subject without touching paint.
//
// Then trim() to the real bounding box, fit inside 680px, quality 76 / alphaQuality 55.
import sharp from 'sharp';
import path from 'node:path';
import fs from 'node:fs';

const [src, name, floorArg] = process.argv.slice(2);
if (!src || !name) {
  console.error('usage: node tools/key-object.mjs <source> <name> [FLOOR]');
  process.exit(1);
}

const FLOOR = Number(floorArg ?? 0);
const LO = 10 + FLOOR;
const RAMP = 26;
// Anything fainter than this is not paint, it is the canvas weave and the halo in the void,
// and it survives any FLOOR low enough to keep a subject's own shadow side. It costs nothing
// on the black field, where near-black over near-black is invisible, but the footer object
// is `mix-blend-mode:multiply` on cream parchment, and there a whole rectangle of 5%-opaque
// haze multiplies down into a visible bounding box around the art. Cut it to zero.
const CUT = 64;

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const out = path.join(root, 'assets', 'obj', `o-${name}.webp`);

// Read the raw pixels and trust the channel count the decoder reports. Asking for a fixed
// 3 with ensureAlpha().removeAlpha() can still hand back 4, and reading a 4-channel buffer
// at a 3-channel stride skews every row: the object comes out silently repeated across the
// canvas and nothing downstream complains.
const { data: raw, info } = await sharp(src).raw().toBuffer({ resolveWithObject: true });
const { width, height, channels } = info;

const rgb = Buffer.allocUnsafe(width * height * 3);
const alpha = Buffer.allocUnsafe(width * height);
for (let i = 0; i < width * height; i++) {
  const s = i * channels;
  const r = raw[s], g = raw[s + 1], b = raw[s + 2];
  rgb[i * 3] = r; rgb[i * 3 + 1] = g; rgb[i * 3 + 2] = b;
  // brightness = the brightest channel, so a warm ochre highlight keys as strongly as a
  // bone-white one. Luma would under-key the warms this palette is made of.
  const t = Math.min(1, Math.max(0, (Math.max(r, g, b) - LO) / RAMP));
  const a = Math.round(255 * t * t * (3 - 2 * t)); // smoothstep
  alpha[i] = a < CUT ? 0 : a;
}

// Two passes on purpose. Trimming and resizing in the same pipeline as the raw joinChannel
// silently leaves the image at its full source size — both ops read the raw input geometry
// and no-op. Materialise the keyed PNG first, then trim and resize a decoded image.
const keyed = await sharp(rgb, { raw: { width, height, channels: 3 } })
  .joinChannel(alpha, { raw: { width, height, channels: 1 } })
  .png()
  .toBuffer();

await sharp(keyed)
  .trim({ background: { r: 0, g: 0, b: 0, alpha: 0 }, threshold: 1 })
  .resize({ width: 680, height: 680, fit: 'inside', withoutEnlargement: true })
  .webp({ quality: 76, alphaQuality: 55 })
  .toFile(out);

const meta = await sharp(out).metadata();
const kb = fs.statSync(out).size / 1024;
console.log(`${path.relative(root, out)}  ${meta.width}x${meta.height}  ${kb.toFixed(1)} KB  (LO ${LO})`);
