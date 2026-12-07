// Static build: renders every page to dist/<path>/index.html and copies assets.
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, site, D, BUILD } from './lib/core.mjs';
import * as P from './pages.mjs';

const DIST = path.resolve(ROOT, process.env.OUT_DIR || 'dist');
const B = BUILD.base;
// Prefix root-relative URLs with the base path (for hosting under a sub-path, e.g. GitHub Pages).
const withBase = (html) => (!B ? html : html
  .replace(/(\s(?:href|src|action|poster)=")\/(?!\/)/g, `$1${B}/`)
  .replace(/(\ssrcset=")([^"]+)"/g, (_, a, v) => a + v.split(',').map((x) => x.trim().replace(/^\/(?!\/)/, `${B}/`)).join(', ') + '"')
  .replace(/url\((["']?)\/(?!\/)/g, `url($1${B}/`));
const t0 = Date.now();
fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(DIST, { recursive: true });

const copyDir = (from, to) => fs.cpSync(from, to, { recursive: true });
copyDir(path.join(ROOT, 'src', 'public'), DIST);
copyDir(path.join(ROOT, 'src', 'assets'), path.join(DIST, 'assets'));

const pages = [];
const add = (r) => { if (r) pages.push(r); };

add(P.home());
add(P.servicesHub());
add(P.diagnostics());
add(P.lab());
for (const s of D.services) add(P.servicePage(s));
add(P.doctors());
for (const d of D.doctors.doctors) add(P.doctorPage(d));
add(P.packages());
add(P.prices());
add(P.promos());
for (const p of D.promos.items) add(P.promoPage(p));
add(P.blog());
for (const p of D.posts) add(P.postPage(p));
add(P.about());
add(P.reviewsPage());
add(P.contacts());
add(P.vacancies());
add(P.symptom());
add(P.notFound());

const seen = new Set();
const search = [];
for (const pg of pages) {
  if (seen.has(pg.path)) throw new Error(`Duplicate path ${pg.path}`);
  seen.add(pg.path);
  const file = pg.file ? path.join(DIST, pg.file) : path.join(DIST, pg.path, 'index.html');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, withBase(pg.html));
  if (pg.search) search.push(...[].concat(pg.search));
}

// search index (dedupe by title+url)
const idx = [];
const k = new Set();
for (const e of search) {
  const key = e.t + '|' + e.u;
  if (k.has(key)) continue;
  k.add(key);
  const o = { t: e.t, u: e.u, k: e.k };
  if (e.s) o.s = e.s;
  if (e.k2) o.k2 = e.k2;
  idx.push(o);
}
fs.writeFileSync(path.join(DIST, 'assets', 'search-index.json'), JSON.stringify(idx));

// sitemap + robots
const today = new Date().toISOString().slice(0, 10);
const urls = pages.filter((p) => !p.file).map((p) => {
  const pri = p.path === '/' ? '1.0' : p.path.split('/').length <= 3 ? '0.8' : '0.6';
  return `<url><loc>${site.url}${p.path}</loc><lastmod>${today}</lastmod><priority>${pri}</priority></url>`;
});
fs.writeFileSync(path.join(DIST, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`);
fs.writeFileSync(path.join(DIST, 'robots.txt'), BUILD.preview ? 'User-agent: *\nDisallow: /\n' : `User-agent: *\nAllow: /\n\nSitemap: ${site.url}/sitemap.xml\n`);
fs.writeFileSync(path.join(DIST, 'manifest.webmanifest'), JSON.stringify({
  name: site.name, short_name: site.shortName, lang: 'uk', start_url: `${B}/`, display: 'browser', theme_color: '#0d80c2', background_color: '#ffffff',
  icons: [{ src: `${B}/assets/brand/icon-192.png`, sizes: '192x192', type: 'image/png' }, { src: `${B}/assets/brand/icon-512.png`, sizes: '512x512', type: 'image/png' }],
}, null, 2));

if (B) { const css = path.join(DIST, 'assets/css/main.css'); fs.writeFileSync(css, withBase(fs.readFileSync(css, 'utf8'))); }
if (BUILD.preview) fs.writeFileSync(path.join(DIST, '.nojekyll'), '');
console.log(`Built ${pages.length} pages, ${idx.length} search entries in ${Date.now() - t0} ms`);
