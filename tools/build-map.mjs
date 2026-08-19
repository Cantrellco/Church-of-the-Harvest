/*  build-map.mjs — the schematic map on visit.html
 *
 *  The map is drawn from OpenStreetMap road data, once, and ships as markup:
 *  nothing is fetched to show it. This script is how the markup was made, so a
 *  future correction is a re-run and not a hand edit of a thousand numbers.
 *
 *    node tools/build-map.mjs > /tmp/map.svg     (needs network, hits Overpass)
 *    node tools/build-map.mjs --from cache.json  (offline, from a saved reply)
 *
 *  It prints the four <g> road groups and the <g class="m-pin">, ready to paste
 *  between the <desc> and the </svg> in visit.html. Labels stay hand-placed.
 *
 *  Data (c) OpenStreetMap contributors, ODbL.
 */

// 110 N Industrial Drive sits at the bend where Route 15 leaves County Road
// 600 North and starts its climb north-east into town. That bend is the anchor:
// the frame is built around it and around Main Street.
const CHURCH = { lat: 38.34214, lon: -88.61195 };

// The window the map shows, in degrees. Chosen so the church bend, the whole
// town grid and the Main Street corner are all in frame with air around them.
const FRAME = { west: -88.6190, east: -88.5735, north: 38.35640, south: 38.33750 };

const OUT_W = 640;                                  // viewBox width, unchanged
const LAT_C = (FRAME.north + FRAME.south) / 2;
const KX = Math.cos((LAT_C * Math.PI) / 180);       // flatten longitude at this latitude
const S = OUT_W / ((FRAME.east - FRAME.west) * KX); // one scale, both axes
const OUT_H = Math.round((FRAME.north - FRAME.south) * S);

const X = lon => (lon - FRAME.west) * KX * S;
const Y = lat => (FRAME.north - lat) * S;

const QUERY = `[out:json][timeout:80];
(
  way["highway"~"^(motorway|trunk|primary|secondary|tertiary|unclassified|residential|living_street)$"](${FRAME.south - 0.01},${FRAME.west - 0.01},${FRAME.north + 0.01},${FRAME.east + 0.01});
  way["railway"~"^(rail|abandoned|disused)$"](${FRAME.south - 0.01},${FRAME.west - 0.01},${FRAME.north + 0.01},${FRAME.east + 0.01});
);
out geom;`;

async function load() {
  const i = process.argv.indexOf('--from');
  if (i > -1) return JSON.parse(await (await import('node:fs/promises')).readFile(process.argv[i + 1], 'utf8'));
  const r = await fetch('https://overpass-api.de/api/interpreter', {
    method: 'POST',
    body: new URLSearchParams({ data: QUERY }),
  });
  if (!r.ok) throw new Error(`Overpass ${r.status}`);
  return r.json();
}

/* ---- geometry ---- */

const PAD = 7;                                       // bleed, so roads reach the edge
const BOX = { x0: -PAD, y0: -PAD, x1: OUT_W + PAD, y1: OUT_H + PAD };

// Liang-Barsky. A road that leaves the frame is cut at the frame, not stored
// whole: nothing ships that cannot be drawn.
function clip(a, b) {
  let [x0, y0] = a, [x1, y1] = b, t0 = 0, t1 = 1;
  const dx = x1 - x0, dy = y1 - y0;
  const edge = (p, q) => {
    if (p === 0) return q >= 0;
    const r = q / p;
    if (p < 0) { if (r > t1) return false; if (r > t0) t0 = r; }
    else { if (r < t0) return false; if (r < t1) t1 = r; }
    return true;
  };
  if (!edge(-dx, x0 - BOX.x0) || !edge(dx, BOX.x1 - x0) ||
      !edge(-dy, y0 - BOX.y0) || !edge(dy, BOX.y1 - y0)) return null;
  return [[x0 + t0 * dx, y0 + t0 * dy], [x0 + t1 * dx, y0 + t1 * dy]];
}

function clipRun(pts) {
  const runs = [];
  let run = [];
  const flush = () => { if (run.length > 1) runs.push(run); run = []; };
  for (let i = 0; i < pts.length - 1; i++) {
    const c = clip(pts[i], pts[i + 1]);
    if (!c) { flush(); continue; }
    const [p, q] = c;
    if (!run.length) run.push(p);
    else if (Math.hypot(run.at(-1)[0] - p[0], run.at(-1)[1] - p[1]) > 0.05) { flush(); run.push(p); }
    run.push(q);
  }
  flush();
  return runs;
}

// Douglas-Peucker. A survey-grade polyline carries detail no reader can see at
// this size; a third of a unit is under a hairline.
function simplify(pts, tol = 0.34) {
  if (pts.length < 3) return pts;
  const d2 = (p, a, b) => {
    const dx = b[0] - a[0], dy = b[1] - a[1];
    const L = dx * dx + dy * dy;
    const t = L === 0 ? 0 : Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L));
    return Math.hypot(p[0] - (a[0] + t * dx), p[1] - (a[1] + t * dy));
  };
  let far = 0, idx = 0;
  for (let i = 1; i < pts.length - 1; i++) {
    const d = d2(pts[i], pts[0], pts.at(-1));
    if (d > far) { far = d; idx = i; }
  }
  if (far <= tol) return [pts[0], pts.at(-1)];
  return [...simplify(pts.slice(0, idx + 1), tol).slice(0, -1), ...simplify(pts.slice(idx), tol)];
}

const len = r => r.reduce((a, _, i) => i ? a + Math.hypot(r[i][0] - r[i - 1][0], r[i][1] - r[i - 1][1]) : 0, 0);
const num = v => (Math.round(v * 10) / 10).toString();

function pathFor(ways) {
  const runs = [];
  for (const w of ways) {
    const pts = w.geometry.map(p => [X(p.lon), Y(p.lat)]);
    for (const r of clipRun(pts)) {
      const s = simplify(r);
      if (len(s) >= 4) runs.push(s);         // a stub shorter than this is noise
    }
  }
  return runs.map(r => 'M' + r.map(([x, y]) => `${num(x)} ${num(y)}`).join('L')).join('');
}

/* ---- emit ---- */

const data = await load();
const ways = data.elements.filter(e => e.geometry?.length > 1);
const tag = e => e.tags || {};

const groups = [
  ['m-minor', 'fill="none" stroke-linecap="round" stroke-linejoin="round"',
    ways.filter(e => ['residential', 'unclassified', 'living_street', 'tertiary'].includes(tag(e).highway))],
  ['m-rail', 'fill="none" stroke-linecap="butt"',
    ways.filter(e => tag(e).railway)],
  ['m-sec', 'fill="none" stroke-linecap="round" stroke-linejoin="round"',
    ways.filter(e => tag(e).ref === 'IL 242')],
  ['m-pri', 'fill="none" stroke-linecap="round" stroke-linejoin="round"',
    ways.filter(e => tag(e).ref === 'IL 15')],
];

const lines = [];
for (const [cls, attrs, sel] of groups) {
  lines.push(`          <g class="${cls}" ${attrs}><path d="${pathFor(sel)}"/></g>`);
}
const px = num(X(CHURCH.lon)), py = num(Y(CHURCH.lat));
lines.push(`          <g class="m-pin">`);
lines.push(`            <circle cx="${px}" cy="${py}" r="12" class="ring"/>`);
lines.push(`            <circle cx="${px}" cy="${py}" r="4.5" class="dot"/>`);
lines.push(`            <text x="${num(+px + 18)}" y="${num(+py + 32)}">110 Industrial Drive</text>`);
lines.push(`          </g>`);

console.error(`viewBox 0 0 ${OUT_W} ${OUT_H}   scale ${S.toFixed(0)}   pin ${px},${py}`);
console.log(lines.join('\n'));
