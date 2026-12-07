// Core: data loading, helpers, icons, responsive images, URL maps.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const read = (f) => JSON.parse(fs.readFileSync(path.join(ROOT, 'content', f), 'utf8'));

export const site = read('site.json');
// Build flags: BASE_PATH=/center.biomed for a sub-path host (GitHub Pages), PREVIEW=1 for a demo build
// (noindex, no analytics, forms don't send real requests).
export const BUILD = { base: (process.env.BASE_PATH || '').replace(/\/$/, ''), preview: !!process.env.PREVIEW };
export const D = {
  doctors: read('doctors.json'),
  prices: read('prices.json'),
  lab: read('lab.json'),
  packages: read('packages.json'),
  services: read('services.json'),
  posts: read('posts.json'),
  reviews: read('reviews.json'),
  promos: read('promos.json'),
  servicesHub: read('services_hub.json'),
  diagnostics: read('diagnostics.json'),
  home: read('home.json'),
  about: read('about.json'),
  vacancies: read('vacancies.json'),
  contacts: read('contacts.json'),
  symptom: read('symptom.json'),
  blog: read('blog.json'),
  imgmeta: read('_imgmeta.json'),
};

/* ---------- strings ---------- */
export const esc = (s = '') => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const strip = (h = '') => String(h).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
export const truncate = (s, n) => (s.length > n ? s.slice(0, n - 1).replace(/\s+\S*$/, '') + '…' : s);
export const capFirst = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);
export const titleCaseName = (s) => (s === s.toUpperCase() ? s.toLowerCase().replace(/(^|[\s-])(\S)/g, (m, a, b) => a + b.toUpperCase()) : s);
export const tidyTitle = (s) => {
  // "МЕТАБОЛІЧНИЙ СИНДРОМ ..." -> sentence case; keep abbreviations (УЗД, ЕКГ, ЛОР ...)
  if (s !== s.toUpperCase()) return s;
  const keep = new Set(['УЗД', 'ЕКГ', 'ЕЕГ', 'ЛОР', 'ЕРІ', 'COVID-19', 'ШКТ', 'НСЗУ', 'ФЕГДС']);
  return s.split(' ').map((w, i) => (keep.has(w) ? w : (i === 0 ? capFirst(w.toLowerCase()) : w.toLowerCase()))).join(' ');
};
export const plural = (n, one, few, many) => {
  const m10 = n % 10, m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return one;
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few;
  return many;
};
const MONTHS = ['січня', 'лютого', 'березня', 'квітня', 'травня', 'червня', 'липня', 'серпня', 'вересня', 'жовтня', 'листопада', 'грудня'];
export const fmtDate = (iso) => { const [y, m, d] = iso.split('-').map(Number); return `${d} ${MONTHS[m - 1]} ${y}`; };
export const fmtPrice = (p) => {
  const s = String(p || '').trim();
  if (!s) return '';
  if (/^\d[\d\s]*$/.test(s)) return `${Number(s.replace(/\s/g, '')).toLocaleString('uk-UA').replace(/,/g, ' ')} <small>грн</small>`;
  const m = s.match(/^(\d[\d\s]*)\s*грн\.?$/);
  if (m) return `${Number(m[1].replace(/\s/g, '')).toLocaleString('uk-UA').replace(/,/g, ' ')} <small>грн</small>`;
  return esc(s);
};
export const priceNum = (p) => { const m = String(p || '').replace(/\s/g, '').match(/\d+/); return m ? Number(m[0]) : null; };
export const slugify = (s) => {
  const map = { а: 'a', б: 'b', в: 'v', г: 'h', ґ: 'g', д: 'd', е: 'e', є: 'ie', ж: 'zh', з: 'z', и: 'y', і: 'i', ї: 'i', й: 'i', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'kh', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'shch', ь: '', ю: 'iu', я: 'ia' };
  return s.toLowerCase().split('').map((c) => (map[c] ?? c)).join('').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);
};

/* ---------- icons (lucide-static, ISC) ---------- */
const iconCache = new Map();
export const icon = (name, cls = '') => {
  if (!iconCache.has(name)) {
    const f = path.join(ROOT, 'node_modules', 'lucide-static', 'icons', `${name}.svg`);
    let svg = fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : '';
    svg = svg.replace(/<!--.*?-->/s, '').replace(/\s*\n\s*/g, ' ').trim();
    const inner = (svg.match(/<svg[^>]*>(.*)<\/svg>/s) || [, ''])[1].trim();
    iconCache.set(name, inner);
  }
  return `<svg class="i${cls ? ' ' + cls : ''}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${iconCache.get(name)}</svg>`;
};
export const googleIcon = '<svg class="review__g" viewBox="0 0 24 24" aria-label="Google"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>';

/* ---------- images ---------- */
export const img = (src, alt = '', { sizes = '100vw', eager = false, cls = '', w, h } = {}) => {
  if (!src) return '';
  const m = D.imgmeta[src];
  const width = w || (m && m.w);
  const height = h || (m && m.h);
  const srcset = m && m.sm ? ` srcset="${m.sm} 480w, ${src} ${m.w}w" sizes="${sizes}"` : '';
  return `<img src="${src}"${srcset} alt="${esc(alt)}"${width ? ` width="${width}" height="${height}"` : ''}${eager ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async"${cls ? ` class="${cls}"` : ''}>`;
};
// Upgrade <img> tags inside rich HTML from content
export const enhanceHtml = (html, altFallback = '') => html.replace(/(<(?:ul|ol)[^>]*>|<\/li>)\s*(?:<br\s*\/?>\s*)+/g, '$1').replace(/<img alt="([^"]*)" src="([^"]+)"\s*\/?>/g, (_, alt, src) => img(src, alt || altFallback, { sizes: '(max-width: 900px) 100vw, 760px' }));

/* ---------- URLs ---------- */
export const serviceUrl = (slug) => (slug.startsWith('poslugi__') ? `/${slug.replace('__', '/')}/` : `/${slug}/`);
export const doctorUrl = (slug) => `/specialists/${slug}/`;
export const postUrl = (slug) => `/${slug}/`;
export const promoUrl = (slug) => `/akcii/${slug}/`;
export const telHref = `tel:${site.phoneHref}`;

/* ---------- lookups ---------- */
export const doctorsBySlug = new Map(D.doctors.doctors.map((d) => [d.slug, d]));
export const packagesById = new Map(D.packages.items.map((p) => [p.id, p]));
export const postsBySlug = new Map(D.posts.map((p) => [p.slug, p]));
export const servicesByUrl = new Map(D.services.map((s) => [serviceUrl(s.slug), s]));

// URL -> { group, groupHref?, icon, kind }
export const groupOf = new Map();
for (const dir of site.directions) for (const [, href] of dir.links) if (!groupOf.has(href)) groupOf.set(href, { title: dir.title, icon: dir.icon, kind: 'service', id: dir.id, href: dir.links[0][1] });
for (const g of site.diagnostics) for (const [, href] of g.links) if (!groupOf.has(href.split('#')[0])) groupOf.set(href.split('#')[0], { title: g.title, icon: g.icon, kind: 'diag', href: g.href });
groupOf.set('/poslugi/uzd/', { title: 'Ультразвукова діагностика', icon: 'scan-line', kind: 'diag', href: '/poslugi/uzd/' });

export const serviceTitle = (s) => (s.hero.h1 || strip(s.meta_title).split(/ [–-] /)[0]).trim();
export const cleanDoctorRole = (d) => d.role.replace(/\s*,\s*/g, ', ');
