#!/usr/bin/env node
/**
 * facts-guard — protects the seven real facts and catches invented ones.
 *
 * PostToolUse hook. DESIGN.md: "No other numbers, dates, prices, or statistics may
 * appear anywhere. No invented staff names, no fabricated event dates, and no sermon
 * titles until real ones exist."
 *
 * Scans VISIBLE COPY ONLY — text nodes plus alt / title / aria-label / meta content.
 * Comments, CSS and JS are masked out, so scripture references, hex colours and the
 * next-Sunday logic never trip it.
 *
 * Escape hatch: `facts:allow <rule-id>` in a comment on the same line, for a fact
 * that has become real and has been added to DESIGN.md.
 */
import { readFileSync } from 'node:fs';
import { basename, resolve, sep } from 'node:path';

const LIVE_HTML = ['index.html', 'about.html', 'visit.html', 'media.html', 'jesus.html', '404.html'];

const PHONE = '6188953229';
const YEARS = new Set(['1989', '2019', '2025', '2026']);

const blank = s => s.replace(/[^\n]/g, ' ');

function maskComments(src) {
  return src.replace(/<!--[\s\S]*?-->/g, blank);
}

function visibleLines(src) {
  const stripped = maskComments(src)
    .replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, blank)
    .replace(/<[^>]*>/g, m => {
      const keep = [...m.matchAll(/\b(?:alt|title|aria-label|content)\s*=\s*"([^"]*)"/gi)]
        .map(a => a[1]).join(' ');
      return keep ? blank(m).slice(0, Math.max(0, m.length - keep.length)) + keep : blank(m);
    });
  return stripped.split(/\r?\n/);
}

const RULES = [
  {
    id: 'phone',
    why: `The only phone number is (618) 895-3229.`,
    test: l => [...l.matchAll(/\(?\b(\d{3})\)?[-.\s]?(\d{3})[-.\s](\d{4})\b/g)]
      .some(m => m[1] + m[2] + m[3] !== PHONE),
  },
  {
    id: 'address',
    why: 'The only address is 110 Industrial Drive, Wayne City, IL 62895.',
    test: l => /\b\d{1,5}\s+[A-Z][a-z]+(\s+[A-Z][a-z]+)*\s+(Street|St|Road|Rd|Avenue|Ave|Drive|Dr|Lane|Ln|Highway|Hwy|Boulevard|Blvd)\b/.test(l)
      && !/110\s+Industrial\s+Drive/i.test(l),
  },
  {
    id: 'service-time',
    why: 'One service, Sundays at 10:00 AM. No other service time exists.',
    // am/pm required, so scripture references like Matthew 9:37 never match
    test: l => [...l.matchAll(/\b(\d{1,2})(?::(\d{2}))?\s*([ap])\.?\s?m\.?\b/gi)]
      .some(m => !(m[1] === '10' && (m[2] === undefined || m[2] === '00') && m[3].toLowerCase() === 'a')),
  },
  {
    id: 'year',
    why: 'The only dates on this site are 1989 (planted) and 2019 (handover).',
    test: l => [...l.matchAll(/\b(?:19|20)\d{2}\b/g)].some(m => !YEARS.has(m[0])),
  },
  {
    id: 'money',
    why: 'No prices. A church site states no dollar figure.',
    test: l => /[$£€]\s?\d/.test(l),
  },
  {
    id: 'statistic',
    why: 'No statistics, percentages, attendance figures, or round numbers.',
    test: l => /\d+(\.\d+)?\s?%/.test(l)
      || /\b\d[\d,]*\+?\s+(members|attendees|regulars|families|households|congregants|seats|souls|baptisms|volunteers)\b/i.test(l),
  },
  {
    id: 'former-pastors',
    why: 'Bill & Vicki Clark have not led the church since 2019. Never send a visitor to them.',
    test: l => /\bask\s+(?:for\s+)?(?:Bill|Vicki|Pastor\s+Bill)\b/i.test(l)
      || /\b(?:Bill|Vicki)\b[^.!?]{0,60}\bon\s+(?:a\s+)?Sunday\b/i.test(l),
  },
];

let payload = '';
process.stdin.on('data', c => (payload += c));
process.stdin.on('end', () => {
  let file;
  try { file = JSON.parse(payload)?.tool_input?.file_path; } catch { process.exit(0); }
  if (!file) process.exit(0);

  const name = basename(file);
  const parts = resolve(file).split(sep);
  if (!LIVE_HTML.includes(name) || parts.includes('_retired')) process.exit(0);

  let src;
  try { src = readFileSync(file, 'utf8'); } catch { process.exit(0); }

  const raw = src.split(/\r?\n/);
  const visible = visibleLines(src);

  const hits = [];
  visible.forEach((line, i) => {
    if (!line.trim()) return;
    for (const rule of RULES) {
      if (raw[i].includes(`facts:allow ${rule.id}`)) continue;
      if (rule.test(line)) {
        hits.push({ n: i + 1, id: rule.id, why: rule.why, text: line.trim().slice(0, 110) });
      }
    }
  });

  if (!hits.length) process.exit(0);

  const out = [`Invented or altered facts in ${name} — verify before continuing:`, ''];
  for (const h of hits) out.push(`  ${name}:${h.n}  [${h.id}] ${h.why}\n    ${h.text}`);
  out.push('', 'The seven real facts are in CLAUDE.md. If something here has genuinely become');
  out.push('true, confirm it with the church, add it to DESIGN.md, then mark the line');
  out.push('`facts:allow <rule-id>`. Never invent an alternative.');
  process.stderr.write(out.join('\n') + '\n');
  process.exit(2);
});
