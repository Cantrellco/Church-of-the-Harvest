/* Recolour the live site to the 21st.dev "Caffeine" dark theme. 2026-08-19.
   Idempotent: every rule is old -> new literal text; reports counts. */
import { readFileSync, writeFileSync } from 'node:fs';
const ROOT = new URL('../../', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const rd = f => readFileSync(ROOT + f, 'utf8');
const wr = (f, s) => writeFileSync(ROOT + f, s);
const apply = (file, rules) => {
  let s = rd(file); const report = [];
  for (const [a, b] of rules) {
    const n = s.split(a).length - 1;
    if (n) { s = s.split(a).join(b); report.push(`${n}x ${a} -> ${b}`); }
  }
  wr(file, s);
  console.log(`\n# ${file}`); report.forEach(r => console.log('  ' + r));
};

/* ---- the token block in site.css: rewrite whole lines ---- */
apply('assets/site.css', [
  ['  --black:#120E09;          /* the field, a warm umber near-black */',
   '  --black:#111111;          /* the field. Caffeine `background`, a neutral near-black */'],
  ['  --black-deep:#0B0908;     /* the Passion page\'s darker ground */',
   '  --black-deep:#0B0B0B;     /* the Passion page\'s darker ground (derived: the field stepped down; Caffeine has no deeper ground) */\n  --surface:#191919;        /* Caffeine `card`: the opaque bar and any raised plane */'],
  ['  --parchment:#F2EAD9;      /* 16.1:1 on the field */\n  --parchment-dim:#EDE5D4;\n  --ivory:#E9DFCB;          /* 14.6:1 */',
   '  --parchment:#EEEEEE;      /* Caffeine `foreground`. The brightest text. 16.3:1 on the field */\n  --cream:#FFE0C2;          /* Caffeine `primary` used as a surface: the footer, the single light break */\n  --ivory:#EEEEEE;          /* body text; Caffeine draws body and headline in one ink, weight does the work */'],
  ['  --gold:#C9A96A;           /* 8.6:1 */\n  --gold-lit:#D8BC85;\n  --gold-deep:#8A6D3E;      /* large gold text on parchment only */\n  --gold-label:#6E5530;     /* 12px gold on parchment needs this for AA */\n  --ink:#1C1712;\n  --ink-soft:#4A4034;',
   '  --gold:#FFE0C2;           /* Caffeine `primary`, the accent. 15.0:1 on the field */\n  --gold-lit:#FFF0DF;       /* hover (derived: primary raised to L.965) */\n  --gold-deep:#644A40;      /* Caffeine light `primary`: large accent text on the cream footer, 6.4:1 */\n  --gold-label:#582D1D;     /* Caffeine light `secondary-foreground`: 12px labels on cream, 9.2:1 */\n  --ink:#111111;            /* text on cream */\n  --ink-soft:#393028;       /* Caffeine `secondary`, 10.3:1 on cream */'],
  ['  --hair-dark:rgba(28,23,18,.22);\n  --hair-light:rgba(233,223,203,.16);\n  --hair-gold:rgba(201,169,106,.34);',
   '  --hair-dark:rgba(17,17,17,.22);\n  --hair-light:rgba(238,238,238,.16);\n  --hair-gold:rgba(255,224,194,.34);'],
  ['  /* The dim floor. Ivory at .62 alpha over the field measures 6.1:1 and\n     passes AA; .4 measures 3.18:1 and does not.',
   '  /* The dim floor. Ivory at .62 alpha over the field measures 6.7:1 and\n     passes AA; .4 measures 3.4:1 and does not.'],
  ['  --on-field:rgba(233,223,203,.82);\n  --on-field-dim:rgba(233,223,203,.62);',
   '  --on-field:rgba(238,238,238,.82);\n  --on-field-dim:rgba(238,238,238,.62);'],
  /* raw colours at call sites */
  ['color:#1C1712', 'color:var(--ink)'],
  ['background:#130F0A', 'background:var(--surface)'],
  ['rgba(201,169,106,', 'rgba(255,224,194,'],
  ['rgba(233,223,203,', 'rgba(238,238,238,'],
  ['rgba(242,234,217,', 'rgba(238,238,238,'],
  /* the footer surface and the veil */
  ['content:"";position:absolute;inset:0;background:var(--parchment);', 'content:"";position:absolute;inset:0;background:var(--cream);'],
  ['position:relative;z-index:1;background:var(--parchment);color:var(--ink);', 'position:relative;z-index:1;background:var(--cream);color:var(--ink);'],
  ['.btn-ink:hover,.btn-ink:focus-visible{color:var(--parchment);', '.btn-ink:hover,.btn-ink:focus-visible{color:var(--cream);'],
  /* print: the accent hint on paper follows the new accent\'s dark form */
  ['#5a4620', '#644A40'],
]);

const PAGE = [
  ['content="#120E09"', 'content="#111111"'],
  ['rgba(201,169,106,', 'rgba(255,224,194,'],
  ['rgba(233,223,203,', 'rgba(238,238,238,'],
  ['rgba(242,234,217,', 'rgba(238,238,238,'],
  ['rgba(12,10,8,', 'rgba(11,11,11,'],
  ['rgba(11,9,8,', 'rgba(11,11,11,'],
];
for (const f of ['index-estate.html','about.html','visit.html','media.html','jesus.html','404.html']) apply(f, PAGE);

apply('tools/og.html', [
  ...PAGE,
  ['#120E09', '#111111'],
  ['#F2EAD9', '#EEEEEE'],
  ['#C9A96A', '#FFE0C2'],
]);
