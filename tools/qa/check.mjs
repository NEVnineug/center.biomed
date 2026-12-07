// Static QA over dist/: internal links & anchors, images, titles/descriptions, h1 count, alt attributes.
// Usage: node tools/qa/check.mjs
import fs from 'node:fs';
import path from 'node:path';

const DIST = path.resolve('dist');
const files = [];
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).forEach((e) => {
  const p = path.join(d, e.name);
  if (e.isDirectory()) walk(p); else if (e.name.endsWith('.html')) files.push(p);
});
walk(DIST);

const urlOf = (f) => '/' + path.relative(DIST, f).replace(/index\.html$/, '').replace(/\\/g, '/');
const pages = new Map(files.map((f) => [urlOf(f), fs.readFileSync(f, 'utf8')]));
const ids = new Map([...pages].map(([u, h]) => [u, new Set([...h.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]))]));

const problems = [];
const titles = new Map();
const add = (u, msg) => problems.push(`${u}: ${msg}`);

for (const [u, html] of pages) {
  const title = (html.match(/<title>([^<]*)<\/title>/) || [])[1];
  const desc = (html.match(/<meta name="description" content="([^"]*)"/) || [])[1];
  if (!title) add(u, 'missing <title>');
  else { if (titles.has(title) && u !== '/404.html') add(u, `duplicate title with ${titles.get(title)}`); titles.set(title, u); }
  if (!desc || desc.length < 50) add(u, `short/missing description (${desc ? desc.length : 0})`);
  const h1 = (html.match(/<h1[\s>]/g) || []).length;
  if (h1 !== 1) add(u, `${h1} <h1> elements`);
  for (const m of html.matchAll(/<img\b[^>]*>/g)) if (!/\salt="/.test(m[0])) add(u, `img without alt: ${m[0].slice(0, 80)}`);

  const refs = [...html.matchAll(/\s(?:href|src)="([^"]+)"/g)].map((m) => m[1]).concat([...html.matchAll(/srcset="([^"]+)"/g)].flatMap((m) => m[1].split(',').map((s) => s.trim().split(' ')[0])));
  for (const ref of refs) {
    if (/^(https?:|mailto:|tel:|data:|javascript:)/.test(ref) || ref.startsWith('//')) continue;
    const [p, hash] = ref.split('#');
    const target = p === '' ? u : p;
    if (target.startsWith('/') && !/\.[a-z0-9]+$/i.test(target)) {
      if (!pages.has(target)) { add(u, `broken link ${ref}`); continue; }
      if (hash && !ids.get(target).has(decodeURIComponent(hash))) add(u, `missing anchor ${ref}`);
    } else if (target.startsWith('/')) {
      if (!fs.existsSync(path.join(DIST, decodeURIComponent(target)))) add(u, `missing file ${ref}`);
    } else if (!ref.startsWith('#')) add(u, `relative ref ${ref}`);
  }
}

// search index URLs
const idx = JSON.parse(fs.readFileSync(path.join(DIST, 'assets/search-index.json'), 'utf8'));
for (const e of idx) {
  const [p, hash] = e.u.split('#');
  if (!pages.has(p)) problems.push(`search-index: broken ${e.u}`);
  else if (hash && !ids.get(p).has(hash)) problems.push(`search-index: missing anchor ${e.u}`);
}

console.log(`Checked ${pages.size} pages, ${idx.length} search entries.`);
if (problems.length) { console.log(problems.join('\n')); console.log(`\n${problems.length} problem(s)`); process.exitCode = 1; } else console.log('No problems found.');
