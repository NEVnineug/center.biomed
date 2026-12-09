// Page renderers. Each returns { path, html, search? }
import {
  site, D, esc, strip, truncate, icon, img, enhanceHtml, telHref, fmtDate, fmtPrice, priceNum, plural, slugify, capFirst, tidyTitle,
  serviceUrl, doctorUrl, postUrl, promoUrl, doctorsBySlug, packagesById, postsBySlug, groupOf, serviceTitle, titleCaseName,
} from './lib/core.mjs';
import {
  layout, breadcrumbs, breadcrumbLd, pageHero, sectionHead, bookBtn, callBtn, dirCard, doctorCard, doctorName, packCard, postCard,
  reviewCard, ratingBox, reviewsSection, priceRows, faqList, hoursList, bookCard, infoCard, ctaBand, locationsBlock, leadForm,
} from './lib/ui.mjs';

const HOME = ['Головна', '/'];
// If rich content skips h2 (starts at h3), promote headings one level for a valid outline.
const liftHeadings = (html) => {
  if (!/<h3[\s>]/.test(html)) return html;
  if (!/<h2[\s>]/.test(html)) return html.replace(/<(\/?)h3([\s>])/g, '<$1h2$2').replace(/<(\/?)h4([\s>])/g, '<$1h3$2');
  const i = html.search(/<h2[\s>]/); // h3s that precede the first h2 become h2
  return html.slice(0, i).replace(/<(\/?)h3([\s>])/g, '<$1h2$2') + html.slice(i);
};

const orgLd = {
  '@context': 'https://schema.org', '@type': 'MedicalClinic', '@id': site.url + '/#clinic',
  name: site.name, alternateName: 'Biomed', url: site.url + '/', logo: site.url + '/assets/brand/logo.png', image: site.url + '/assets/brand/og.jpg',
  telephone: site.phoneHref, email: site.email, priceRange: '₴₴',
  address: { '@type': 'PostalAddress', streetAddress: 'вул. Драгана, 4Б та 9', addressLocality: 'Львів', addressCountry: 'UA' },
  geo: { '@type': 'GeoCoordinates', latitude: site.geo.lat, longitude: site.geo.lng },
  openingHoursSpecification: [
    { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], opens: '08:00', closes: '21:00' },
    { '@type': 'OpeningHoursSpecification', dayOfWeek: 'Saturday', opens: '08:00', closes: '18:00' },
  ],
  aggregateRating: { '@type': 'AggregateRating', ratingValue: D.reviews.rating, reviewCount: D.reviews.count, bestRating: '5' },
  sameAs: [site.social.facebook, site.social.instagram],
};
const faqLd = (items) => ({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: items.map((i) => ({ '@type': 'Question', name: i.q, acceptedAnswer: { '@type': 'Answer', text: strip(i.a) } })) });
const cleanMetaTitle = (t) => t.replace(/&quot;/g, '"');

/* =====================================================================
   HOME
   ===================================================================== */
export function home() {
  const h = D.home;
  const leading = D.doctors.doctors.filter((d) => d.badge).slice(0, 10);
  const posts = D.posts.filter((p) => !p.is_policy).slice(0, 3);
  const slideLinks = { 'Розрахунок коштами соціальної допомоги': '/contacts/', 'УЗД Діагностика': '/poslugi/uzd/', 'Гінекологія': '/poslugi/hinekolohiia/', 'Медичний Центр «Біомед»': '/informatsiyna-medytsyna/' };
  const highlights = [
    ...D.promos.items.map((p) => ({ tag: 'Акція', promo: true, title: p.title, text: p.utp, image: p.image, href: promoUrl(p.slug) })),
    ...h.slides.map((s) => ({ tag: s.title.startsWith('Розрахунок') ? 'Оплата' : 'Напрям', title: s.title.replace(/\.\s*Вірус папіломи людини\.?$/, ''), text: s.text, image: s.image, href: slideLinks[s.title] || s.href || '/poslugi/' })),
  ];
  const deptLinks = ['/poslugi/hinekolohiia/', '/poslugi/hastroenterolohiia/', '/simeyna-medytsyna-u-biomed/', '/poslugi/nevrolohiia/', '/terapiya/', '/poslugi/uzd/'];
  const featuredIds = new Set(['hinekolohiia', 'hastroenterolohiia', 'simeyna', 'nevrolohiia', 'terapiia', 'informatsiyna']);
  const otherDirs = site.directions.filter((d) => !featuredIds.has(d.id));
  const diagAnchors = { 'Сегментарна діагностика': '/poslugi/diahnostyka/#sehmentarna', 'Лабораторна діагностика': '/poslugi/laboratorna-diahnostyka/', 'Гастроскопія': '/poslugi/hastroskopiia-fehds/', 'Швейцарська діагностика ЕРІ': '/poslugi/diahnostyka/#eri', 'Спірографія': '/poslugi/diahnostyka/#spirohrafiia', 'Колоноскопія': '/poslugi/kolonoskopiia/', 'Діагностика по фолю': '/poslugi/diahnostyka/#fol', 'ЕКГ': '/poslugi/diahnostyka/#ekg', 'Кольпоскопія': '/poslugi/kolposkopiia/' };
  const featuredPacks = ['Здорове серце', 'Чекап', 'Здоров’я жінки', 'Комфорт у животі', 'Здорова щитоподібна', 'Комплексне УЗД для жінок № 1'];
  const packs = [];
  for (const k of featuredPacks) { const p = D.packages.items.find((x) => x.name.includes(k) && x.bullets.length && !packs.includes(x)); if (p) packs.push(p); }
  for (const p of D.packages.items) { if (packs.length >= 6) break; if (!packs.includes(p) && p.bullets.length) packs.push(p); }

  const quick = [
    ['scan-line', 'УЗД-діагностика', '/poslugi/uzd/'],
    ['users', 'Сімейна медицина', '/simeyna-medytsyna-u-biomed/'],
    ['stethoscope', 'Консультація спеціалістів', '/fakhyvtsy/'],
    ['flask-conical', 'Аналізи', '/poslugi/laboratorna-diahnostyka/'],
    ['clipboard-list', 'Перевірка симптомів', '/symptom-cheker/'],
  ];

  const body = `
<section class="hero">
  <div class="container hero__grid">
    <div class="reveal">
      <p class="eyebrow">Приватна клініка у Львові · ${site.experienceYears} років досвіду</p>
      <h1 class="hero__title">Медичний центр <em>«Біомед»</em> у Львові</h1>
      <p class="hero__lead">Спеціалізований центр експертного рівня: вузькопрофільні лікарі, сучасна діагностика всього організму та сервіс без черг і довгого очікування.</p>
      <div class="btn-row">
        ${bookBtn('', 'Записатися на прийом')}
        <a class="btn btn--green" href="/paketni-propozytsii/">${icon('clipboard-list')}Комплексне обстеження</a>
      </div>
      <ul class="hero__facts">
        <li>${icon('star')}<div><strong>${D.reviews.rating.replace('.', ',')} / 5</strong><span>${D.reviews.count} відгуків у Google</span></div></li>
        <li>${icon('phone')}<div><strong><a href="${telHref}">${esc(site.phone)}</a></strong><span>Безкоштовно по Україні</span></div></li>
      </ul>
    </div>
    <div class="hero__visual reveal">
      <img class="hero__ribbons no-bg" src="/assets/brand/ribbons.svg" alt="" aria-hidden="true" width="320" height="640">
      <div class="hero__photo">${img('/assets/img/kardiolog-420627.webp', 'Лікар-кардіолог «Біомед» проводить ЕКГ пацієнту', { eager: true, sizes: '(max-width: 980px) 90vw, 560px' })}</div>
      <div class="hero__photo hero__photo--2">${img(h.slides[0] && h.slides.find((s) => s.title.includes('Біомед'))?.image || '/assets/img/69-41e263.webp', 'Медичний центр «Біомед»', { sizes: '260px' })}</div>
      <div class="float-card float-card--rating">
        <span class="float-card__badge">${icon('star')}</span>
        <div><strong>${D.reviews.rating.replace('.', ',')} у Google</strong><span>${D.reviews.count} відгуків пацієнтів</span></div>
      </div>
      <div class="float-card float-card--hours">
        <span class="float-card__badge">${icon('clock')}</span>
        <div><strong>Пн–Пт 08–21, Сб 08–18</strong><span class="open-badge" data-open-badge hidden style="margin-top:.3rem"></span></div>
      </div>
    </div>
  </div>
</section>

<div class="container finder">
  <form class="finder__box reveal" role="search" action="/poslugi/" onsubmit="return false">
    <p class="finder__label">Що вас турбує?<span>Знайдіть лікаря, послугу, аналіз або ціну</span></p>
    <div class="finder__field search-input">
      ${icon('search')}
      <label class="sr-only" for="finder-q">Пошук по сайту</label>
      <input id="finder-q" type="search" placeholder="Наприклад: УЗД щитовидної залози" data-search-inline autocomplete="off">
      <button class="btn btn--sm" type="submit">Знайти</button>
    </div>
    <div class="finder__chips">
      ${quick.map(([ic, t, u]) => `<a class="chip" href="${u}">${icon(ic)}${t}</a>`).join('')}
    </div>
  </form>
</div>

<section class="section">
  <div class="container">
    ${sectionHead({ eyebrow: 'Актуально', title: 'Пропозиції та новини центру', aside: '<div class="slider__nav reveal" data-for="hl"><button type="button" data-prev aria-label="Попередні">' + icon('arrow-left') + '</button><button type="button" data-next aria-label="Наступні">' + icon('arrow-right') + '</button></div>' })}
    <div class="slider" data-slider id="hl">
      <div class="slider__track reveal-stagger">
        ${highlights.map((x) => `
        <article class="highlight">
          ${img(x.image, x.title, { sizes: '(max-width: 640px) 85vw, 420px' })}
          <div class="highlight__body">
            <span class="highlight__tag${x.promo ? ' highlight__tag--promo' : ''}">${x.tag}</span>
            <h3>${esc(x.title)}</h3>
            <p>${esc(truncate(x.text, 130))}</p>
            <span class="highlight__link">Детальніше ${icon('arrow-right')}</span>
          </div>
          <a href="${x.href}" aria-label="${esc(x.title)}"></a>
        </article>`).join('')}
      </div>
    </div>
  </div>
</section>

<section class="section section--ice" id="napriamy">
  <div class="container">
    ${sectionHead({ eyebrow: 'Відділення та напрями', title: 'Вузькопрофільна допомога для всієї родини', lead: 'Головна спеціалізація центру — вузькопрофільна медична допомога. Оберіть напрям, щоб побачити послуги, ціни та лікарів.', aside: `<a class="btn btn--outline reveal" href="/poslugi/">Усі послуги ${icon('arrow-right', 'i--arrow')}</a>` })}
    <div class="grid grid-3 reveal-stagger">
      ${h.departments.map((d, i) => `
      <a class="card feature" href="${deptLinks[i]}">
        <div class="feature__media">${img(d.image, d.title, { sizes: '(max-width: 640px) 100vw, 400px' })}</div>
        <div class="feature__body">
          <span class="feature__num">${String(i + 1).padStart(2, '0')}</span>
          <h3 class="feature__title">${esc(capFirst(d.title.toLowerCase()).replace(/^узд/i, 'УЗД-').replace('УЗД- ', 'УЗД-'))}</h3>
          <p class="feature__text">${esc(d.text)}</p>
          <span class="link-arrow">Детальніше ${icon('arrow-right')}</span>
        </div>
      </a>`).join('')}
    </div>
    <h3 class="h4 mt-5" style="margin-bottom:1.25rem">Інші напрями</h3>
    <div class="dir-grid reveal-stagger">${otherDirs.map(dirCard).join('')}
      <a class="card dir" href="/paketni-propozytsii/" style="background:var(--navy);border-color:var(--navy)"><span class="dir__icon" style="background:rgb(255 255 255 / .1);color:#8fd0f5">${icon('package')}</span><span class="dir__name" style="color:#fff">Пакетні обстеження</span><span class="dir__desc" style="color:#b9cddb">Чекапи та комплексні програми за один візит</span><span class="dir__foot" style="color:#8fb3c9"><span>${D.packages.items.length} пакетів</span>${icon('arrow-right')}</span></a>
    </div>
  </div>
</section>

<section class="section">
  <div class="container">
    <div class="split">
      <div class="reveal">
        <p class="eyebrow">Про центр</p>
        <h2 class="h2 mt-2">Медичний центр «Біомед» у Львові</h2>
        <p class="lead mt-3">${esc(h.about_text)}</p>
        <ul class="values mt-4">${['Професійність', 'Відповідальність', 'Систематичність', 'Командність', 'Небайдужість', 'Інноваційність'].map((v) => `<li>${v}</li>`).join('')}</ul>
        <div class="btn-row mt-4"><a class="btn btn--outline" href="/pro-nas/">Більше про нас ${icon('arrow-right', 'i--arrow')}</a></div>
      </div>
      <div class="reveal">
        <a class="video" href="https://www.youtube.com/watch?v=${h.video}" data-video="${h.video}" aria-label="Переглянути відео про медичний центр «Біомед»">
          ${img('/assets/img/dsc-7204-1-scaled-ec18a2.webp', 'Медичний центр «Біомед»', { sizes: '(max-width: 900px) 100vw, 600px' })}
          <span class="video__play">${icon('play')}</span>
        </a>
      </div>
    </div>
    <div class="stats mt-5 reveal">
      <div class="stat"><strong>${site.experienceYears}<span>+</span></strong><p>років досвіду на медичному ринку</p></div>
      <div class="stat"><strong>${D.reviews.rating.replace('.', ',')}<span>★</span></strong><p>рейтинг у Google на основі ${D.reviews.count} відгуків</p></div>
      <div class="stat"><strong>${D.doctors.doctors.length}</strong><p>лікарів і спеціалістів у команді</p></div>
      <div class="stat"><strong>${site.branches.length}</strong><p>відділення на вул. Драгана у Сихівському районі</p></div>
    </div>
  </div>
</section>

<section class="section section--navy">
  <div class="container">
    <div class="split" style="align-items:start">
      <div class="reveal">
        <p class="eyebrow">Діагностика</p>
        <h2 class="h2 mt-2">Повне обстеження організму в одному центрі</h2>
        <p class="lead mt-3" style="color:#b9cddb">Від УЗД та аналізів до ендоскопії під медикаментозним сном — без пошуку інших клінік для призначених досліджень.</p>
        <ul class="diag-list diag-list--2 mt-4">
          ${h.diagnostics.map((t) => `<li><a href="${diagAnchors[t] || diagAnchors[capFirst(t.toLowerCase())] || '/poslugi/diahnostyka/'}">${icon('check')}${esc(t.replace('по фолю', 'по Фолю'))}${icon('arrow-right', 'i--arrow')}</a></li>`).join('')}
        </ul>
        <div class="btn-row mt-4"><a class="btn btn--white" href="/poslugi/diahnostyka/">Уся діагностика ${icon('arrow-right', 'i--arrow')}</a><a class="btn btn--ghost-light" href="/tsiny/">Ціни на обстеження</a></div>
      </div>
      <div class="grid reveal-stagger" style="--gap:1.25rem">
        ${h.info.map((x) => `
        <a class="card feature" href="${x.href}" style="background:var(--navy-2);border-color:rgb(255 255 255 / .08)">
          <div class="feature__media" style="aspect-ratio:16/8">${img(x.image, x.title.replace(/\s+/g, ' '), { sizes: '(max-width: 900px) 100vw, 560px' })}</div>
          <div class="feature__body">
            <h3 class="feature__title" style="color:#fff">${esc(x.title.replace(/\s+/g, ' '))}</h3>
            <p class="feature__text" style="color:#b9cddb">${esc(x.text)}</p>
            <span class="link-arrow" style="color:#8fd0f5">Детальніше ${icon('arrow-right')}</span>
          </div>
        </a>`).join('')}
      </div>
    </div>
  </div>
</section>

<section class="section">
  <div class="container">
    ${sectionHead({ eyebrow: 'Пакетні пропозиції', title: 'Комплексні обстеження за один візит', lead: 'Готові програми обстежень: кілька досліджень і консультацій разом — зручніше та вигідніше.', aside: `<a class="btn btn--outline reveal" href="/paketni-propozytsii/">Усі ${D.packages.items.length} пакетів ${icon('arrow-right', 'i--arrow')}</a>` })}
    <div class="pack-grid reveal-stagger">${packs.map(packCard).join('')}</div>
  </div>
</section>

<section class="section section--ice">
  <div class="container">
    ${sectionHead({ eyebrow: 'Наші лікарі', title: 'Провідні спеціалісти центру', lead: 'Досвідчені лікарі з науковими ступенями та багаторічною практикою.', aside: '<div class="slider__nav reveal"><button type="button" data-prev aria-label="Попередні лікарі">' + icon('arrow-left') + '</button><button type="button" data-next aria-label="Наступні лікарі">' + icon('arrow-right') + '</button></div>' })}
    <div class="slider" data-slider>
      <div class="slider__track" style="grid-auto-columns:calc((100% - 3 * 1.25rem) / 4)">${leading.map((d) => doctorCard(d)).join('')}</div>
    </div>
    <div class="btn-row mt-4"><a class="btn" href="/fakhyvtsy/">Усі ${D.doctors.doctors.length} лікарів ${icon('arrow-right', 'i--arrow')}</a></div>
  </div>
</section>

<section class="section">
  <div class="container">
    <div class="split" style="align-items:start">
      <div class="reveal" style="position:sticky;top:calc(var(--header-h) + 2rem)">
        <p class="eyebrow">З чим до нас звертаються</p>
        <h2 class="h2 mt-2">Допомагаємо з широким спектром захворювань</h2>
        <p class="lead mt-3">Оберіть групу захворювань, щоб побачити перелік станів, з якими працюють лікарі центру. Якщо вашого симптому немає у списку — зателефонуйте, адміністратор підкаже потрібного спеціаліста.</p>
        <div class="btn-row mt-4">${bookBtn('', 'Записатися на консультацію')}<a class="btn btn--outline" href="/symptom-cheker/">${icon('clipboard-list')}Перевірити симптоми</a></div>
      </div>
      <div class="acc reveal">
        ${h.conditions.slice().sort((a, b) => ['Неврологічні', 'Гастроентерологічні', 'Гінекологічні', 'Кардіологічні', 'Дерматологічні'].findIndex((k) => a.title.startsWith(k)) - ['Неврологічні', 'Гастроентерологічні', 'Гінекологічні', 'Кардіологічні', 'Дерматологічні'].findIndex((k) => b.title.startsWith(k))).map((c, i) => `
        <details class="acc__item"${i === 0 ? ' open' : ''}><summary>${esc(c.title)}<span class="acc__toggle" aria-hidden="true"></span></summary><div class="acc__body prose">${c.html}</div></details>`).join('')}
      </div>
    </div>
  </div>
</section>

${reviewsSection({ ice: true })}

<section class="section">
  <div class="container">
    ${sectionHead({ eyebrow: 'Блог', title: 'Корисні статті від наших лікарів', aside: `<a class="btn btn--outline reveal" href="/novyny/">Усі статті ${icon('arrow-right', 'i--arrow')}</a>` })}
    <div class="post-grid reveal-stagger">${posts.map((p) => postCard(p)).join('')}</div>
  </div>
</section>

${ctaBand({ title: 'Виникли питання? Отримайте консультацію фахівця', id: 'home-cta' })}

<section class="section section--tight" style="padding-top:0">
  <div class="container">
    ${sectionHead({ eyebrow: 'Контакти', title: 'Як нас знайти', aside: '<span class="open-badge reveal" data-open-badge hidden></span>' })}
    ${locationsBlock()}
  </div>
</section>`;
  return {
    path: '/',
    html: layout({ title: cleanMetaTitle(h.meta_title), desc: h.meta_desc, path: '/', body, jsonld: [orgLd, { '@context': 'https://schema.org', '@type': 'WebSite', name: site.name, url: site.url + '/' }] }),
  };
}

/* =====================================================================
   SERVICE PAGE (40 pages)
   ===================================================================== */
export function servicePage(s) {
  const path = serviceUrl(s.slug);
  const title = serviceTitle(s);
  const grp = groupOf.get(path);
  const crumbs = [HOME, grp && grp.kind === 'diag' ? ['Діагностика', '/poslugi/diahnostyka/'] : ['Послуги', '/poslugi/']];
  if (grp && grp.href !== path && grp.title !== title) crumbs.push([grp.title, grp.href]);
  crumbs.push([title]);

  const htmlBlocks = s.blocks.filter((b) => b.type === 'html' || b.type === 'prices');
  const priceBlocks = s.blocks.filter((b) => b.type === 'prices' && b.rows.length);
  const docSlugs = [...new Set(s.blocks.filter((b) => b.type === 'doctors').flatMap((b) => b.slugs))].filter((x) => doctorsBySlug.has(x));
  const docs = docSlugs.map((x) => doctorsBySlug.get(x));
  const packIds = [...new Set(s.blocks.filter((b) => b.type === 'packages').flatMap((b) => b.ids))];
  const packs = packIds.map((i) => packagesById.get(i)).filter(Boolean);
  const faq = s.blocks.filter((b) => b.type === 'faq').flatMap((b) => b.items).filter((i) => i.q && i.a);
  const faqTitle = (s.blocks.find((b) => b.type === 'faq') || {}).title || 'Питання та відповіді';
  const artSlugs = [...new Set(s.blocks.filter((b) => b.type === 'articles').flatMap((b) => b.slugs))].filter((x) => postsBySlug.has(x));

  // lead = first paragraph of first html block
  let lead = '';
  const first = htmlBlocks.find((b) => b.type === 'html');
  if (first) {
    const m = first.html.match(/^<p>(.*?)<\/p>/);
    if (m && strip(m[1]).length > 40 && strip(m[1]).length < 520) { lead = m[1]; first.html = first.html.slice(m[0].length); }
  }
  const prices = priceBlocks.flatMap((b) => b.rows).map((r) => priceNum(r.price)).filter((n) => n && n > 50);
  const minPrice = prices.length ? Math.min(...prices) : null;

  // content with ids on h2 for TOC
  const toc = [];
  const renderHtml = (h) => liftHeadings(enhanceHtml(h, title)).replace(/<h2>(.*?)<\/h2>/g, (_, t) => {
    const id = slugify(strip(t)) || `s${toc.length}`;
    toc.push([strip(t), id]);
    return `<h2 id="${id}">${t}</h2>`;
  });
  let priceIdx = 0;
  const content = htmlBlocks.map((b) => {
    if (b.type === 'html') return `<div class="prose">${renderHtml(b.html)}</div>`;
    if (!b.rows.length) return '';
    const id = priceIdx++ === 0 ? 'tsiny' : `tsiny-${priceIdx}`;
    return `<div class="mt-5 mb-5" id="${id}" style="margin-block:2.5rem">
      <h2 class="h3" style="margin-bottom:1rem">${esc(b.title)}</h2>
      <div class="price-table"><div class="price-table__head"><span>Послуга</span><span>Вартість</span></div>${priceRows(b.rows.slice(0, 10))}${b.rows.length > 12 ? `<details class="price-more"><summary><span data-closed>Показати ще ${b.rows.length - 10} ${plural(b.rows.length - 10, 'позицію', 'позиції', 'позицій')}</span><span data-open>Згорнути</span>${icon('chevron-down')}</summary>${priceRows(b.rows.slice(10))}</details>` : b.rows.length > 10 ? priceRows(b.rows.slice(10)) : ''}</div>
      <p class="price-note">${icon('info')}<span>Актуальні ціни на всі послуги центру — у <a class="link-arrow" style="display:inline" href="/tsiny/">загальному прайсі</a>. Остаточну вартість підтверджує адміністратор під час запису.</span></p>
    </div>`;
  }).join('');

  const subnav = [['opys', 'Про послугу'], ...(priceBlocks.length ? [['tsiny', 'Ціни']] : []), ...(docs.length ? [['likari', 'Лікарі']] : []), ...(packs.length ? [['pakety', 'Пакети']] : []), ...(faq.length ? [['pytannia', 'Питання']] : []), ['vidhuky', 'Відгуки'], ['kontakty', 'Контакти']];
  const ctx = title;
  const siblings = grp ? (site.directions.find((d) => d.title === grp.title) || site.diagnostics.find((d) => d.title === grp.title) || { links: [] }).links.filter(([, h]) => h !== path) : [];
  const related = siblings.length ? siblings : site.directions.filter((d) => d.title !== (grp && grp.title)).slice(0, 6).map((d) => [d.title, d.links[0][1]]);

  const meta = `<ul class="page-hero__meta">
    ${minPrice ? `<li>${icon('receipt')}<span>від <strong>${minPrice.toLocaleString('uk-UA').replace(/,/g, ' ')} грн</strong></span></li>` : ''}
    ${docs.length ? `<li>${icon('user-round')}<span><strong>${docs.length}</strong> ${plural(docs.length, 'лікар', 'лікарі', 'лікарів')}</span></li>` : ''}
    <li>${icon('map-pin')}<span>вул. Драгана, 4Б та 9</span></li>
  </ul>`;
  const extCtas = (s.external_ctas || []).map((c) => `<a class="btn btn--green" href="${c.href}" target="_blank" rel="noopener">${icon('file-text')}${esc(c.label)}</a>`).join('');

  const body = `
${pageHero({
    crumbs, eyebrow: grp ? esc(grp.title) : 'Послуги', title: esc(title), lead,
    meta,
    actions: `${bookBtn(ctx)}${extCtas || (priceBlocks.length ? `<a class="btn btn--outline" href="#tsiny">${icon('receipt')}Ціни</a>` : callBtn())}`,
    media: s.hero.image ? img(s.hero.image, title, { eager: true, sizes: '(max-width: 900px) 100vw, 520px' }) : '',
  })}
<nav class="subnav" aria-label="Розділи сторінки">
  <div class="container subnav__inner">
    <div class="subnav__links" data-spy>${subnav.map(([id, t]) => `<a href="#${id}">${t}</a>`).join('')}</div>
    <button class="btn btn--sm" type="button" data-book="${esc(ctx)}">Записатися</button>
  </div>
</nav>

<section class="section section--tight" id="opys">
  <div class="container article-grid">
    <article>${content}</article>
    <aside class="article-grid__aside">
      ${bookCard(ctx)}
      ${toc.length > 2 ? `<nav class="info-card" aria-label="Зміст"><h2>Зміст сторінки</h2><ul class="link-list" style="gap:.45rem">${toc.map(([t, id]) => `<li><a class="toc-link" href="#${id}">${esc(t)}</a></li>`).join('')}</ul></nav>` : ''}
      ${infoCard()}
    </aside>
  </div>
</section>

${docs.length ? `
<section class="section section--ice" id="likari">
  <div class="container">
    ${sectionHead({ eyebrow: 'Лікарі напрямку', title: `Хто проводить прийом`, lead: 'Оберіть лікаря та запишіться на зручний час — або довірте вибір адміністратору.', aside: `<a class="btn btn--outline reveal" href="/fakhyvtsy/">Усі лікарі ${icon('arrow-right', 'i--arrow')}</a>` })}
    <div class="doc-grid reveal-stagger">${docs.map((d) => doctorCard(d)).join('')}</div>
  </div>
</section>` : ''}

${packs.length ? `
<section class="section" id="pakety">
  <div class="container">
    ${sectionHead({ eyebrow: 'Комплексні обстеження', title: 'Пакети за напрямом', aside: `<a class="btn btn--outline reveal" href="/paketni-propozytsii/">Усі пакети ${icon('arrow-right', 'i--arrow')}</a>` })}
    <div class="pack-grid reveal-stagger">${packs.map(packCard).join('')}</div>
  </div>
</section>` : ''}

${faq.length ? `
<section class="section${packs.length ? ' section--ice' : ''}" id="pytannia">
  <div class="container container--narrow">
    ${sectionHead({ eyebrow: 'FAQ', title: esc(faqTitle), center: true })}
    <div class="reveal">${faqList(faq)}</div>
  </div>
</section>` : ''}

${reviewsSection({ ice: !(faq.length && !packs.length) && !!faq.length === false })}

${artSlugs.length ? `
<section class="section section--ice">
  <div class="container">
    ${sectionHead({ eyebrow: 'Корисна інформація', title: 'Статті на тему', aside: `<a class="btn btn--outline reveal" href="/novyny/">Блог ${icon('arrow-right', 'i--arrow')}</a>` })}
    <div class="post-grid reveal-stagger">${artSlugs.slice(0, 3).map((x) => postCard(postsBySlug.get(x))).join('')}</div>
  </div>
</section>` : ''}

<section class="section section--tight">
  <div class="container">
    <h2 class="h3" style="margin-bottom:1.25rem">${siblings.length ? `Інші послуги напряму «${esc(grp.title)}»` : 'Інші напрями'}</h2>
    <div class="tag-list">${related.map(([t, h]) => `<a class="chip" href="${h}">${esc(t)}</a>`).join('')}<a class="chip" href="/poslugi/">Усі послуги ${icon('arrow-right')}</a></div>
  </div>
</section>

<div id="kontakty">${ctaBand({ title: `Запис: ${esc(title.toLowerCase().startsWith('консультація') ? title.toLowerCase() : title)}`, id: 'svc-cta' })}</div>`;

  const jsonld = [breadcrumbLd(crumbs.map(([n, u], i) => [n, i === crumbs.length - 1 ? path : u])), {
    '@context': 'https://schema.org', '@type': 'MedicalWebPage', name: title, url: site.url + path, about: { '@type': 'MedicalProcedure', name: title },
    provider: { '@id': site.url + '/#clinic' },
    ...(minPrice ? { offers: { '@type': 'AggregateOffer', priceCurrency: 'UAH', lowPrice: minPrice } } : {}),
  }];
  if (faq.length) jsonld.push(faqLd(faq));
  return {
    path,
    html: layout({ title: cleanMetaTitle(s.meta_title), desc: s.meta_desc || truncate(strip(lead) || strip(htmlBlocks.filter((b) => b.type === 'html').map((b) => b.html).join(' ').replace(/<h[1-6][^>]*>.*?<\/h[1-6]>/g, '')) || `${title} у медичному центрі «Біомед», Львів. Запис: ${site.phone}.`, 160), path, body, active: grp && grp.kind === 'diag' ? 'diag' : 'services', jsonld, ogImage: s.hero.image }),
    search: { t: title, u: path, k: grp && grp.kind === 'diag' ? 'diag' : 'service', s: grp ? grp.title + (minPrice ? ` · від ${minPrice} грн` : '') : '' },
  };
}

/* =====================================================================
   SERVICES HUB
   ===================================================================== */
export function servicesHub() {
  const H = D.servicesHub;
  const crumbs = [HOME, ['Послуги']];
  const body = `
${pageHero({ crumbs, eyebrow: 'Послуги', title: 'Послуги медичного центру', lead: 'Консультації вузьких спеціалістів, діагностика та комплексні обстеження в одному центрі. Оберіть напрям або скористайтеся пошуком.', actions: `<button class="btn btn--primary" type="button" data-search-open>${icon('search')}Знайти послугу</button>${bookBtn('', 'Записатися', 'btn btn--outline')}` })}
<section class="section section--tight">
  <div class="container">
    ${sectionHead({ eyebrow: 'Консультації', title: 'Напрями та спеціалісти' })}
    <div class="grid grid-3 reveal-stagger" style="--gap:1.25rem">
      ${site.directions.map((d) => `
      <div class="card dir dir--stack" style="padding:1.6rem">
        <div style="display:flex;gap:1rem;align-items:center"><span class="dir__icon">${icon(d.icon)}</span><a class="dir__name" href="${d.links[0][1]}">${esc(d.title)}</a></div>
        <p class="dir__desc">${esc(d.desc)}</p>
        <ul class="link-list" style="gap:.35rem;margin-top:auto">${d.links.map(([t, h]) => `<li><a class="link-arrow" style="font-weight:600;font-size:.93rem" href="${h}">${esc(t)} ${icon('arrow-right')}</a></li>`).join('')}</ul>
      </div>`).join('')}
    </div>
  </div>
</section>
<section class="section section--ice">
  <div class="container">
    ${sectionHead({ eyebrow: 'Діагностика', title: 'Обстеження та аналізи', aside: `<a class="btn btn--outline reveal" href="/poslugi/diahnostyka/">Уся діагностика ${icon('arrow-right', 'i--arrow')}</a>` })}
    <div class="grid grid-4 reveal-stagger">
      ${site.diagnostics.map((g) => `
      <div class="card dir dir--stack">
        <span class="dir__icon">${icon(g.icon)}</span>
        <a class="dir__name" href="${g.href}">${esc(g.title)}</a>
        ${g.links.length ? `<ul class="link-list" style="gap:.3rem">${g.links.slice(0, 7).map(([t, h]) => `<li><a class="muted" style="font-size:.92rem" href="${h}">${esc(t)}</a></li>`).join('')}${g.links.length > 7 ? `<li><a class="link-arrow" style="font-size:.9rem" href="${g.href}">Ще ${g.links.length - 7} ${icon('arrow-right')}</a></li>` : ''}</ul>` : `<p class="dir__desc">Гормональні, біохімічні, загальноклінічні та інші дослідження.</p><a class="link-arrow" href="${g.href}">Перелік аналізів ${icon('arrow-right')}</a>`}
      </div>`).join('')}
    </div>
  </div>
</section>
${ctaBand({ title: 'Не знаєте, до якого лікаря звернутися?', text: 'Опишіть ситуацію адміністратору — вас запишуть до профільного спеціаліста. Також можна скористатися онлайн симптом-чекером.', id: 'hub-cta' })}`;
  return { path: '/poslugi/', html: layout({ title: cleanMetaTitle(H.meta_title), desc: H.meta_desc || 'Послуги медичного центру «Біомед» у Львові: консультації спеціалістів, УЗД, аналізи, ендоскопія та комплексні обстеження.', path: '/poslugi/', body, active: 'services', jsonld: [breadcrumbLd([HOME, ['Послуги', '/poslugi/']])] }), search: { t: 'Усі послуги', u: '/poslugi/', k: 'page' } };
}

/* =====================================================================
   DIAGNOSTICS
   ===================================================================== */
const DIAG_IDS = { 'Спірографія': 'spirohrafiia', 'Електрокардіографія (ЕКГ)': 'ekg', 'Гастроскопія': 'hastroskopiia', 'Колоноскопія': 'kolonoskopiia', 'Кольпоскопія (розширена)': 'kolposkopiia', 'Сегментарна діагностика': 'sehmentarna', 'Швейцарська діагностика ЕРІ': 'eri', 'Діагностика по Фолю': 'fol', 'Енцефалограма': 'eeh' };
const DIAG_LINKS = { 'Гастроскопія': '/poslugi/hastroskopiia-fehds/', 'Колоноскопія': '/poslugi/kolonoskopiia/', 'Кольпоскопія (розширена)': '/poslugi/kolposkopiia/' };
const methodBody = (x) => {
  let html = enhanceHtml(x.html, x.name).replace(/<h[23]>/g, '<h4>').replace(/<\/h[23]>/g, '</h4>');
  // drop a leading heading that only repeats the method name
  html = html.replace(/^\s*<h4>(.*?)<\/h4>/, (m, t) => (strip(t).toLowerCase().startsWith(x.name.toLowerCase().split(' ')[0].slice(0, 6)) && strip(t).length < x.name.length + 25 ? '' : m));
  const ps = [...html.matchAll(/<p>(.*?)<\/p>/gs)].filter((m) => strip(m[1]).length > 60);
  if (!ps.length) return `<div class="prose">${html}</div>`;
  const first = ps[0];
  const rest = (html.slice(0, first.index) + html.slice(first.index + first[0].length)).trim();
  return `<div class="prose"><p>${first[1]}</p></div>${strip(rest).length > 40 ? `<details><summary>Детальніше про метод ${icon('chevron-down')}</summary><div class="prose mt-2">${rest}</div></details>` : ''}`;
};
export function diagnostics() {
  const G = D.diagnostics;
  const crumbs = [HOME, ['Діагностика']];
  const body = `
${pageHero({ crumbs, eyebrow: 'Діагностика', title: 'Діагностика', lead: 'Сучасні методи обстеження: УЗД експертного класу, ендоскопія під медикаментозним сном, лабораторні аналізи, функціональна та інформаційна діагностика.', actions: `${bookBtn('Діагностика')}<a class="btn btn--outline" href="/tsiny/">${icon('receipt')}Ціни</a>`, media: G.hero.image ? img(G.hero.image, 'Діагностика в «Біомед»', { eager: true, sizes: '520px' }) : '' })}
<section class="section section--tight">
  <div class="container">
    <div class="grid grid-4 reveal-stagger">
      ${site.diagnostics.map((g) => `<a class="card dir" href="${g.href}"><span class="dir__icon">${icon(g.icon)}</span><span class="dir__name">${esc(g.title)}</span><span class="dir__desc">${g.links.length ? `${g.links.length} ${plural(g.links.length, 'метод', 'методи', 'методів')}` : 'Аналізи та дослідження'}</span><span class="dir__foot"><span>Детальніше</span>${icon('arrow-right')}</span></a>`).join('')}
    </div>
    <div class="tag-list mt-3">${[['Комплексні обстеження', '/paketni-propozytsii/'], ['Ціни на УЗД', '/poslugi/uzd/#tsiny'], ['Лабораторна та біохімічна діагностика', '/poslugi/laboratorna-diahnostyka/']].map(([t, h]) => `<a class="chip" href="${h}">${esc(t)} ${icon('arrow-right')}</a>`).join('')}</div>
  </div>
</section>
<section class="section section--ice">
  <div class="container">
    ${sectionHead({ eyebrow: 'Методи', title: 'Функціональна, ендоскопічна та інформаційна діагностика', lead: 'Опис методів і вартість. Натисніть «Записатися» — адміністратор підбере час обстеження.' })}
    <nav class="filters filters--wrap reveal" aria-label="Методи діагностики" style="margin-bottom:1.75rem">${G.items.map((x) => `<a class="filter" href="#${DIAG_IDS[x.name] || slugify(x.name)}">${esc(x.name)}</a>`).join('')}</nav>
    ${G.items.map((x) => `
    <article class="card method reveal" id="${DIAG_IDS[x.name] || slugify(x.name)}" style="scroll-margin-top:calc(var(--header-h) + 1.5rem)">
      <div class="method__media">${img(x.image, x.name, { sizes: '(max-width: 860px) 100vw, 340px' })}</div>
      <div class="method__body">
        <div class="method__head"><h3 class="h3">${esc(x.name)}</h3>${x.price ? `<span class="method__price">${/^\d+$/.test(x.price) ? x.price + ' грн' : esc(x.price)}</span>` : ''}</div>
        ${methodBody(x)}
        <div class="btn-row">${bookBtn(x.name, 'Записатися', 'btn btn--sm')}${DIAG_LINKS[x.name] ? `<a class="btn btn--sm btn--outline" href="${DIAG_LINKS[x.name]}">Сторінка послуги</a>` : ''}</div>
      </div>
    </article>`).join('')}
  </div>
</section>
${ctaBand({ title: 'Запишіться на обстеження', id: 'diag-cta' })}`;
  return {
    path: '/poslugi/diahnostyka/', html: layout({ title: cleanMetaTitle(G.meta_title), desc: G.meta_desc, path: '/poslugi/diahnostyka/', body, active: 'diag', jsonld: [breadcrumbLd([HOME, ['Діагностика', '/poslugi/diahnostyka/']])] }),
    search: [{ t: 'Діагностика', u: '/poslugi/diahnostyka/', k: 'page' }, ...G.items.map((x) => ({ t: x.name, u: `/poslugi/diahnostyka/#${DIAG_IDS[x.name] || slugify(x.name)}`, k: 'diag', s: x.price ? `Вартість: ${/^\d+$/.test(x.price) ? x.price + ' грн' : x.price}` : '' }))],
  };
}

/* =====================================================================
   LAB
   ===================================================================== */
export function lab() {
  const L = D.lab;
  const path = '/poslugi/laboratorna-diahnostyka/';
  const crumbs = [HOME, ['Діагностика', '/poslugi/diahnostyka/'], ['Лабораторна діагностика']];
  const note = (L.groups.find((g) => g.note) || {}).note || '';
  const body = `
${pageHero({ crumbs, eyebrow: 'Аналізи', title: 'Лабораторна діагностика', lead: 'Гормональні, біохімічні, загальноклінічні, ревматоїдні та мікроскопічні дослідження, аналізи на гельмінти.', actions: `${bookBtn('Здати аналізи', 'Записатися на аналізи')}${callBtn()}` })}
<section class="section section--tight">
  <div class="container container--narrow">
    ${note ? `<p class="price-note" style="margin:0 0 1.5rem">${icon('info')}<span>${esc(capFirst(note))}. Телефон: <a href="${telHref}"><strong>${esc(site.phone)}</strong></a></span></p>` : ''}
    <div class="toolbar"><label class="search-input" style="max-width:none;flex:1">${icon('search')}<span class="sr-only">Пошук аналізу</span><input type="search" placeholder="Знайти аналіз, наприклад «ТТГ» або «глюкоза»" data-price-search></label></div>
    <div class="price-cat">
      ${L.groups.map((g, i) => `<details class="price-group" data-title="${esc(g.title)}"${i === 0 ? ' open data-default-open' : ''}><summary>${esc(g.title)}<span class="meta">${g.rows.length} ${plural(g.rows.length, 'позиція', 'позиції', 'позицій')}${icon('chevron-down')}</span></summary>${priceRows(g.rows)}</details>`).join('')}
    </div>
    <p class="empty mt-3" data-price-empty hidden>Нічого не знайдено. Уточніть наявність аналізу в адміністратора за телефоном <a href="${telHref}"><strong>${esc(site.phone)}</strong></a>.</p>
  </div>
</section>
${ctaBand({ title: 'Запишіться на здачу аналізів', id: 'lab-cta' })}`;
  return {
    path, html: layout({ title: cleanMetaTitle(L.meta_title), desc: L.meta_desc, path, body, active: 'diag', jsonld: [breadcrumbLd([HOME, ['Діагностика', '/poslugi/diahnostyka/'], ['Лабораторна діагностика', path]])] }),
    search: [{ t: 'Лабораторна діагностика (аналізи)', u: path, k: 'diag', s: 'Аналізи' }, ...L.groups.flatMap((g) => g.rows.map((r) => ({ t: r.name, u: path, k: 'price', s: `${g.title}${r.price ? ' · ' + strip(fmtPrice(r.price)) : ''}` })))],
  };
}

/* =====================================================================
   DOCTORS
   ===================================================================== */
const SPEC_FILTERS = ['hinekolohy', 'kardiolohy', 'nevrolohy', 'endokrynolohy', 'terapevty', 'likari-uzd', 'hastroenterolohy', 'endoskopisty', 'psykhiatry', 'psykhoterapevty', 'psykholohy', 'urolohy', 'otolarynholohy', 'pulmonolohy', 'revmatolohy', 'ortopedy-travmatolohy', 'khirurhy', 'flebolohy', 'proktolohy', 'simeyni-likari', 'pediatry', 'dermatovenerolohy', 'oftalmolohy', 'informoterapevty', 'seksolohy', 'ftyziatry'];
export function doctors() {
  const all = D.doctors.doctors;
  const labels = new Map(D.doctors.filters.map((f) => [f.id, f.label]));
  const counts = new Map();
  all.forEach((d) => d.cats.forEach((c) => counts.set(c, (counts.get(c) || 0) + 1)));
  const filters = SPEC_FILTERS.filter((f) => counts.get(f));
  const crumbs = [HOME, ['Лікарі']];
  const body = `
${pageHero({ crumbs, eyebrow: 'Команда', title: 'Лікарі медичного центру «Біомед»', lead: 'Разом з вами на шляху до здоров’я. Знайдіть лікаря за спеціальністю або прізвищем і запишіться онлайн.' })}
<section class="section section--tight" data-filter-scope>
  <div class="container">
    <div class="toolbar">
      <label class="search-input">${icon('search')}<span class="sr-only">Пошук лікаря</span><input type="search" placeholder="Прізвище або спеціальність" data-filter-search></label>
      <p class="result-count" aria-live="polite">Знайдено: <strong data-filter-count>${all.length}</strong></p>
    </div>
    <div class="filters filters--wrap-lg" role="group" aria-label="Спеціальність" style="margin-bottom:2rem">
      <button class="filter" type="button" data-filter="all" aria-pressed="true">Усі лікарі <span class="count">${all.length}</span></button>
      ${filters.map((f) => `<button class="filter" type="button" data-filter="${f}" aria-pressed="false">${esc(labels.get(f))} <span class="count">${counts.get(f)}</span></button>`).join('')}
    </div>
    <h2 class="sr-only">Список лікарів</h2>
    <div class="doc-grid">${all.map((d) => doctorCard(d)).join('')}</div>
    <p class="empty mt-3" data-filter-empty hidden>Лікарів не знайдено. Зателефонуйте — адміністратор підкаже потрібного спеціаліста: <a href="${telHref}"><strong>${esc(site.phone)}</strong></a></p>
  </div>
</section>
${ctaBand({ title: 'Допоможемо обрати лікаря', text: 'Розкажіть адміністратору про ваш запит — вас запишуть до профільного спеціаліста на зручний час.', id: 'docs-cta' })}`;
  return { path: '/fakhyvtsy/', html: layout({ title: 'Лікарі - Медичний центр "Біомед"', desc: `Лікарі медичного центру «Біомед» у Львові: ${all.length} спеціалістів — гінекологи, кардіологи, неврологи, ендокринологи, лікарі УЗД та інші. Запис онлайн.`, path: '/fakhyvtsy/', body, active: 'doctors', jsonld: [breadcrumbLd([HOME, ['Лікарі', '/fakhyvtsy/']])] }), search: { t: 'Усі лікарі', u: '/fakhyvtsy/', k: 'page' } };
}

export function doctorPage(d) {
  const path = doctorUrl(d.slug);
  const name = doctorName(d);
  const crumbs = [HOME, ['Лікарі', '/fakhyvtsy/'], [name]];
  const services = D.services.filter((s) => s.blocks.some((b) => b.type === 'doctors' && b.slugs.includes(d.slug)));
  const ICONS = { 'Процедури та послуги': 'stethoscope', 'Досвід роботи': 'briefcase', 'Освіта': 'graduation-cap', 'Лікування захворювань': 'heart-pulse' };
  const same = D.doctors.doctors.filter((x) => x.slug !== d.slug && x.cats.some((c) => d.cats.includes(c))).slice(0, 4);
  const ctx = `Лікар: ${name} (${d.role})`;
  // drop bullets that merely concatenate the others (artefact of the source markup)
  const norm = (x) => x.toLowerCase().replace(/\s+/g, ' ');
  const bullets = d.bullets.map((b) => {
    const nb = norm(b);
    const hits = d.bullets.filter((o) => o !== b).map((o) => nb.indexOf(norm(o).slice(0, 30))).filter((i) => i > 0);
    if (hits.length < 2) return b;
    return capFirst(b.slice(0, Math.min(...hits)).trim().replace(/\s+(?=[А-ЯІЇЄҐ])/g, '; '));
  }).filter(Boolean);
  const body = `
<section class="page-hero"><div class="container page-hero__inner" style="padding-bottom:1.5rem">${breadcrumbs(crumbs)}</div></section>
<section class="section section--tight" style="padding-top:2.5rem">
  <div class="container profile">
    <div class="profile__photo reveal">
      <div class="media-frame">${img(d.photo_large || d.photo, `${name} — ${d.role}`, { eager: true, sizes: '(max-width: 900px) 90vw, 400px' })}</div>
      <button class="btn btn--primary btn--block" type="button" data-book="${esc(ctx)}">Записатися на прийом ${icon('arrow-right', 'i--arrow')}</button>
      <a class="btn btn--outline btn--block mt-1" href="${telHref}">${icon('phone')}${esc(site.phone)}</a>
    </div>
    <div class="reveal">
      ${d.badge ? `<span class="doc__badge" style="position:static;display:inline-flex;box-shadow:none;background:var(--brand-50)">${icon('star')}${esc(capFirst(d.badge.toLowerCase()))}</span>` : ''}
      <h1>${esc(name)}</h1>
      <p class="profile__role">${esc(d.role)}</p>
      ${d.title ? `<p class="profile__title">${esc(d.title)}</p>` : ''}
      ${d.summary ? `<div class="profile__summary prose">${d.summary}</div>` : ''}
      ${bullets.length ? `<ul class="profile__facts">${bullets.map((b) => `<li>${icon('circle-check')}<span>${esc(b)}</span></li>`).join('')}</ul>` : ''}
      ${services.length ? `<div class="profile__section"><h2>${icon('calendar-check')}Послуги з лікарем</h2><div class="tag-list">${services.map((s) => `<a class="chip" href="${serviceUrl(s.slug)}">${esc(serviceTitle(s))}</a>`).join('')}</div></div>` : ''}
      ${(d.sections || []).map((s) => `<div class="profile__section"><h2>${icon(ICONS[s.title] || 'info')}${esc(s.title)}</h2><div class="prose">${enhanceHtml(s.html, name)}</div></div>`).join('')}
      <div class="profile__section">${bookCard(ctx, `Запис до лікаря`, `${esc(name)} — ${esc(d.role.toLowerCase())}. Адміністратор уточнить графік прийому та підбере зручний час.`)}</div>
    </div>
  </div>
</section>
${same.length ? `<section class="section section--ice"><div class="container">${sectionHead({ eyebrow: 'Також приймають', title: 'Лікарі суміжних напрямів', aside: `<a class="btn btn--outline reveal" href="/fakhyvtsy/">Усі лікарі ${icon('arrow-right', 'i--arrow')}</a>` })}<div class="doc-grid reveal-stagger">${same.map((x) => doctorCard(x)).join('')}</div></div></section>` : ''}`;
  const jsonld = [breadcrumbLd([HOME, ['Лікарі', '/fakhyvtsy/'], [name, path]]), {
    '@context': 'https://schema.org', '@type': 'Physician', name, url: site.url + path, image: site.url + (d.photo_large || d.photo),
    medicalSpecialty: d.role, worksFor: { '@id': site.url + '/#clinic' }, telephone: site.phoneHref,
    address: { '@type': 'PostalAddress', streetAddress: 'вул. Драгана, 4Б та 9', addressLocality: 'Львів', addressCountry: 'UA' },
  }];
  return {
    path, html: layout({ title: cleanMetaTitle(d.meta_title || `${name} - Медичний центр "Біомед"`), desc: d.meta_desc || `${name} — ${d.role} медичного центру «Біомед» у Львові. Запис на прийом: ${site.phone}.`, path, body, active: 'doctors', jsonld, ogImage: d.photo_large || d.photo }),
    search: { t: name, u: path, k: 'doctor', s: d.role, k2: d.cats.map((c) => (D.doctors.filters.find((f) => f.id === c) || {}).label || '').join(' ') },
  };
}

/* =====================================================================
   PACKAGES
   ===================================================================== */
export function packages() {
  const P = D.packages;
  const crumbs = [HOME, ['Пакетні пропозиції']];
  const counts = {}; P.items.forEach((p) => { counts[p.cat] = (counts[p.cat] || 0) + 1; });
  const body = `
${pageHero({ crumbs, eyebrow: 'Комплексні обстеження', title: 'Повний чекап організму', lead: 'Обстеження у медичному центрі «Біомед»: пакетні пропозиції, комплексні УЗД-обстеження та повні check-up програми з фіксованою вартістю.', actions: bookBtn('Пакетне обстеження', 'Підібрати пакет') + callBtn() })}
<section class="section section--tight" data-filter-scope>
  <div class="container">
    <div class="toolbar">
      <div class="filters filters--wrap" role="group" aria-label="Тип пакета">
        <button class="filter" type="button" data-filter="all" aria-pressed="true">Усі <span class="count">${P.items.length}</span></button>
        ${P.filters.map((f) => counts[f.id] ? `<button class="filter" type="button" data-filter="${f.id}" aria-pressed="false">${esc(f.label.replace('Сheck-up', 'Check-up'))} <span class="count">${counts[f.id]}</span></button>` : '').join('')}
      </div>
      <label class="search-input">${icon('search')}<span class="sr-only">Пошук пакета</span><input type="search" placeholder="Наприклад: щитоподібна, вагітність" data-filter-search></label>
    </div>
    <p class="result-count" style="margin-bottom:1.25rem">Пакетів: <strong data-filter-count>${P.items.length}</strong></p>
    <h2 class="sr-only">Перелік пакетів</h2>
    <div class="pack-grid">${P.items.map(packCard).join('')}</div>
    <p class="empty mt-3" data-filter-empty hidden>Пакетів не знайдено. Зателефонуйте — допоможемо підібрати обстеження: <a href="${telHref}"><strong>${esc(site.phone)}</strong></a></p>
  </div>
</section>
${ctaBand({ title: 'Допоможемо підібрати обстеження', text: 'Не впевнені, який пакет вам підходить? Залиште заявку — адміністратор проконсультує та запише на зручний час.', id: 'pack-cta' })}`;
  return {
    path: '/paketni-propozytsii/', html: layout({ title: cleanMetaTitle(P.meta_title), desc: P.meta_desc, path: '/paketni-propozytsii/', body, active: 'packages', jsonld: [breadcrumbLd([HOME, ['Пакетні пропозиції', '/paketni-propozytsii/']])] }),
    search: [{ t: 'Пакетні пропозиції (чекап)', u: '/paketni-propozytsii/', k: 'page', s: 'Комплексні обстеження' }, ...P.items.map((p) => ({ t: p.name, u: '/paketni-propozytsii/', k: 'package', s: `${p.price}${p.bullets.length ? ' · ' + truncate(p.bullets.join(', '), 70) : ''}`, k2: p.bullets.join(' ') }))],
  };
}

/* =====================================================================
   PRICES
   ===================================================================== */
const CAT_ICON = { vaktsynatsiia: 'syringe', hastroenterolohiia: 'pill', hinekolohiia: 'flower-2', endokrynolohiia: 'droplet', 'estetychna-hinekolohiia': 'sparkles', kardiolohiia: 'heart-pulse', 'konsultatsii-likariv': 'stethoscope', masazhi: 'hand', nevrolohiia: 'brain', 'ortopediia-ta-travmatolohiia': 'bone', otolarynholohiia: 'ear', 'paketni-propozytsii': 'package', proktolohiia: 'shield-plus', protsedury: 'clipboard-list', psykhiatriia: 'brain-circuit', pulmunolohiia: 'wind', terapiia: 'stethoscope', uzd: 'scan-line', urolohiia: 'shield-plus', flebolohiia: 'activity', khirurhiia: 'scissors' };
export function prices() {
  const P = D.prices;
  const crumbs = [HOME, ['Ціни']];
  const cats = P.categories.map((c) => ({ ...c, slug: slugify(c.title), n: c.groups.reduce((a, g) => a + g.rows.length, 0) }));
  const total = cats.reduce((a, c) => a + c.n, 0);
  const body = `
${pageHero({ crumbs, eyebrow: 'Прайс', title: 'Ціни на послуги та дослідження', lead: `${total} позицій у ${cats.length} розділах: консультації, УЗД, ендоскопія, процедури та пакетні пропозиції. Ціни на аналізи — у розділі лабораторної діагностики.`, actions: `${bookBtn('Запис (зі сторінки цін)')}<a class="btn btn--outline" href="/poslugi/laboratorna-diahnostyka/">${icon('flask-conical')}Ціни на аналізи</a>` })}
<section class="section section--tight">
  <div class="container price-cats">
    <nav class="price-nav" data-spy aria-label="Розділи прайсу">
      ${cats.map((c) => `<a href="#${c.slug}">${esc(c.title)}<span>${c.n}</span></a>`).join('')}
    </nav>
    <div>
      <div class="toolbar" style="position:sticky;top:calc(var(--header-h) + .5rem);z-index:5;background:#fff;padding:.5rem 0;margin-top:-.5rem">
        <label class="search-input" style="max-width:none;flex:1">${icon('search')}<span class="sr-only">Пошук у прайсі</span><input type="search" placeholder="Пошук послуги, наприклад «УЗД нирок» або «консультація»" data-price-search></label>
      </div>
      ${cats.map((c) => `
      <section class="price-cat" id="${c.slug}" style="scroll-margin-top:calc(var(--header-h) + 5.5rem)">
        <h2 class="price-cat__title">${icon(CAT_ICON[c.id] || CAT_ICON[slugify(c.title)] || 'receipt')}${esc(c.title)}</h2>
        ${c.groups.filter((g) => g.rows.length).map((g, i) => `<details class="price-group" data-title="${esc(c.title + ' ' + g.title)}"${c.groups.length === 1 || i === 0 ? ' open data-default-open' : ''}><summary>${esc(g.title)}<span class="meta">${g.rows.length} ${plural(g.rows.length, 'позиція', 'позиції', 'позицій')}${icon('chevron-down')}</span></summary>${priceRows(g.rows)}</details>`).join('')}
      </section>`).join('')}
      <p class="empty mt-3" data-price-empty hidden>За запитом нічого не знайдено. Уточніть вартість за телефоном <a href="${telHref}"><strong>${esc(site.phone)}</strong></a>.</p>
      <p class="price-note mt-4">${icon('info')}<span>Ціни вказані в гривнях. Остаточну вартість підтверджує адміністратор під час запису.</span></p>
    </div>
  </div>
</section>
${ctaBand({ title: 'Запишіться на прийом', id: 'price-cta' })}`;
  return {
    path: '/tsiny/', html: layout({ title: cleanMetaTitle(P.meta_title), desc: P.meta_desc || 'Ціни на послуги медичного центру «Біомед» у Львові: консультації лікарів, УЗД, ендоскопія, процедури, пакети.', path: '/tsiny/', body, active: 'prices', jsonld: [breadcrumbLd([HOME, ['Ціни', '/tsiny/']])] }),
    search: [{ t: 'Ціни на послуги', u: '/tsiny/', k: 'page', s: 'Прайс' }, ...cats.flatMap((c) => c.groups.flatMap((g) => g.rows.map((r) => ({ t: r.name, u: `/tsiny/#${c.slug}`, k: 'price', s: `${c.title} · ${strip(fmtPrice(r.price))}` }))))],
  };
}

/* =====================================================================
   PROMOS
   ===================================================================== */
const untilOf = (p) => { const m = (strip(p.desc_html) + ' ' + p.utp).match(/До\s+(\d{1,2}[.\s]\d{2}[.\s]\d{4}|\d{1,2}\s+\S+\s+\d{4})[^.]*?(включно)?/i); return m ? m[0].replace(/\s+року/, '') : ''; };
const promoCard = (p) => `
<article class="promo reveal">
  <div class="promo__media">${img(p.image, p.title, { sizes: '(max-width: 860px) 100vw, 640px' })}</div>
  <div class="promo__body">
    <span class="promo__tag">${icon('badge-percent')}Акція</span>
    <h2 class="promo__title"><a href="${promoUrl(p.slug)}">${esc(p.title)}</a></h2>
    <p class="muted">${esc(p.utp)}</p>
    ${untilOf(p) ? `<span class="promo__until">${icon('calendar')}${esc(untilOf(p))}</span>` : ''}
    <div class="btn-row">${bookBtn(`Акція: ${p.title}`, 'Скористатися')}<a class="btn btn--outline" href="${promoUrl(p.slug)}">Умови акції</a></div>
  </div>
</article>`;
export function promos() {
  const P = D.promos;
  const crumbs = [HOME, ['Акції']];
  const body = `
${pageHero({ crumbs, eyebrow: 'Спеціальні пропозиції', title: 'Акції', lead: 'Актуальні пропозиції для обстеження у провідних лікарів центру.' })}
<section class="section section--tight"><div class="container grid" style="--gap:1.5rem">${P.items.map(promoCard).join('')}</div></section>
<section class="section section--ice section--tight"><div class="container">${sectionHead({ eyebrow: 'Вигідніше комплексно', title: 'Пакетні пропозиції', lead: 'Окрім акцій, у центрі діють пакети обстежень з фіксованою вартістю.', aside: `<a class="btn reveal" href="/paketni-propozytsii/">Переглянути пакети ${icon('arrow-right', 'i--arrow')}</a>` })}</div></section>
${ctaBand({ id: 'promo-cta' })}`;
  return { path: '/aktsii/', html: layout({ title: cleanMetaTitle(P.meta_title), desc: P.meta_desc, path: '/aktsii/', body, active: 'promos', jsonld: [breadcrumbLd([HOME, ['Акції', '/aktsii/']])] }), search: { t: 'Акції', u: '/aktsii/', k: 'page' } };
}
export function promoPage(p) {
  const path = promoUrl(p.slug);
  const crumbs = [HOME, ['Акції', '/aktsii/'], [p.title]];
  let html = p.page_html;
  // remove duplicated intro lines already shown in hero
  [p.utp, p.badge].filter(Boolean).forEach((t) => { html = html.replace(`<p>${t}</p>`, ''); });
  html = html.replace(/<p>−30% на суміжну консультацію<\/p>/, '').replace(/<p>УЗД у подарунок<\/p>/, '');
  const body = `
${pageHero({ crumbs, eyebrow: `${icon('badge-percent')} Акція`, title: esc(p.h1 || p.title), lead: esc(p.utp), meta: untilOf(p) ? `<ul class="page-hero__meta"><li>${icon('calendar')}<span>${esc(untilOf(p))}</span></li></ul>` : '', actions: bookBtn(`Акція: ${p.title}`, 'Скористатися пропозицією') + callBtn(), media: img(p.image, p.title, { eager: true, sizes: '520px' }) })}
<section class="section section--tight"><div class="container article-grid"><article class="prose prose--lg">${liftHeadings(enhanceHtml(html, p.title))}</article><aside class="article-grid__aside">${bookCard(`Акція: ${p.title}`)}${infoCard()}</aside></div></section>
<section class="section section--ice section--tight"><div class="container"><h2 class="h3" style="margin-bottom:1rem">Інші акції</h2><div class="tag-list">${D.promos.items.filter((x) => x.slug !== p.slug).map((x) => `<a class="chip" href="${promoUrl(x.slug)}">${esc(x.title)}</a>`).join('')}<a class="chip" href="/aktsii/">Усі акції ${icon('arrow-right')}</a></div></div></section>`;
  return { path, html: layout({ title: cleanMetaTitle(p.meta_title), desc: p.meta_desc || p.utp, path, body, active: 'promos', jsonld: [breadcrumbLd([HOME, ['Акції', '/aktsii/'], [p.title, path]])], ogImage: p.image }), search: { t: p.title, u: path, k: 'promo', s: p.utp } };
}

/* =====================================================================
   BLOG
   ===================================================================== */
export function blog() {
  const posts = D.posts.filter((p) => !p.is_policy);
  const crumbs = [HOME, ['Блог']];
  const body = `
${pageHero({ crumbs, eyebrow: 'Блог', title: 'Статті та новини', lead: 'Пояснюємо складне простими словами: симптоми, підготовка до обстежень, профілактика — від лікарів «Біомед».' })}
<section class="section section--tight"><div class="container"><h2 class="sr-only">Усі статті</h2><div class="post-grid">${posts.map((p, i) => postCard(p, { featured: i === 0 })).join('')}</div></div></section>
${ctaBand({ id: 'blog-cta' })}`;
  return { path: '/novyny/', html: layout({ title: cleanMetaTitle(D.blog.meta_title), desc: D.blog.meta_desc || 'Блог медичного центру «Біомед»: корисні статті лікарів про здоров’я, діагностику та профілактику.', path: '/novyny/', body, active: 'about', jsonld: [breadcrumbLd([HOME, ['Блог', '/novyny/']])] }), search: { t: 'Блог', u: '/novyny/', k: 'page' } };
}
export function postPage(p) {
  const path = postUrl(p.slug);
  if (p.is_policy) {
    const crumbs = [HOME, [p.title]];
    const body = `${pageHero({ crumbs, title: esc(p.title) })}<section class="section section--tight"><div class="container container--narrow"><div class="prose">${enhanceHtml(p.html)}</div></div></section>`;
    return { path, html: layout({ title: cleanMetaTitle(p.meta_title), desc: p.meta_desc || 'Політика конфіденційності медичного центру «Біомед».', path, body, jsonld: [breadcrumbLd([HOME, [p.title, path]])] }), search: { t: p.title, u: path, k: 'page' } };
  }
  const t = tidyTitle(p.title);
  const crumbs = [HOME, ['Блог', '/novyny/'], [t]];
  let html = liftHeadings(enhanceHtml(p.html, t));
  // avoid duplicating the cover image at the top of the article
  if (p.image) html = html.replace(new RegExp(`^<img[^>]*src="${p.image.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"[^>]*>`), '');
  const words = strip(p.html).split(' ').length;
  const others = D.posts.filter((x) => !x.is_policy && x.slug !== p.slug).slice(0, 3);
  const linkedServices = D.services.filter((s) => s.blocks.some((b) => b.type === 'articles' && b.slugs.includes(p.slug))).slice(0, 4);
  const body = `
<section class="page-hero">
  <div class="container page-hero__inner">
    ${breadcrumbs(crumbs)}
    <div style="max-width:860px" class="reveal">
      <p class="eyebrow mt-3">Блог · <time datetime="${p.date}">${fmtDate(p.date)}</time> · ${Math.max(1, Math.round(words / 180))} хв читання</p>
      <h1>${esc(t)}</h1>
    </div>
  </div>
</section>
<section class="section section--tight">
  <div class="container article-grid">
    <article>
      ${p.image ? `<div class="media-frame" style="aspect-ratio:16/9;margin-bottom:2.5rem">${img(p.image, t, { eager: true, sizes: '(max-width: 1024px) 100vw, 820px' })}</div>` : ''}
      <div class="prose prose--lg">${html}</div>
      <div class="info-card mt-5" style="grid-template-columns:auto 1fr;align-items:center"><span class="dir__icon">${icon('info')}</span><p>Матеріал має ознайомчий характер і не замінює консультацію лікаря. Для встановлення діагнозу та призначення лікування зверніться до спеціаліста.</p></div>
    </article>
    <aside class="article-grid__aside">
      ${bookCard(`Консультація (стаття: ${t})`, 'Потрібна консультація?', 'Запишіться до профільного спеціаліста «Біомед» — адміністратор підбере зручний час.')}
      ${linkedServices.length ? `<div class="info-card"><h2>Пов’язані послуги</h2>${linkedServices.map((s) => `<a class="link-arrow" href="${serviceUrl(s.slug)}">${esc(serviceTitle(s))} ${icon('arrow-right')}</a>`).join('')}</div>` : ''}
    </aside>
  </div>
</section>
<section class="section section--ice"><div class="container">${sectionHead({ eyebrow: 'Читайте також', title: 'Інші статті', aside: `<a class="btn btn--outline reveal" href="/novyny/">Усі статті ${icon('arrow-right', 'i--arrow')}</a>` })}<div class="post-grid reveal-stagger">${others.map((x) => postCard(x)).join('')}</div></div></section>`;
  const jsonld = [breadcrumbLd([HOME, ['Блог', '/novyny/'], [t, path]]), {
    '@context': 'https://schema.org', '@type': 'Article', headline: t, datePublished: p.date, dateModified: p.modified, mainEntityOfPage: site.url + path,
    ...(p.image ? { image: site.url + p.image } : {}), publisher: { '@id': site.url + '/#clinic' }, author: { '@type': 'Organization', name: site.name },
  }];
  return { path, html: layout({ title: cleanMetaTitle(p.meta_title), desc: p.meta_desc || truncate(p.excerpt || strip(p.html), 160), path, body, active: 'about', jsonld, ogImage: p.image }), search: { t, u: path, k: 'post', s: fmtDate(p.date) } };
}

/* =====================================================================
   ABOUT
   ===================================================================== */
export function about() {
  const A = D.about;
  const crumbs = [HOME, ['Про нас']];
  const aspects = [];
  A.html.replace(/<p><strong>([^<:]+):?\s*(?:“Біомед”)?\s*<\/strong>(.*?)<\/p>/g, (_, t, rest) => { aspects.push([t.replace(/:$/, '').trim(), strip(rest).replace(/^“Біомед”\s*/, '«Біомед» ').replace(/“Біомед”/g, '«Біомед»').replace(/\s+/g, ' ')]); return ''; });
  const ICONS = ['heart-pulse', 'users', 'monitor-check', 'list-checks', 'wallet', 'clock'];
  const fix = (s) => (/^[a-zа-яіїєґ]/.test(s) ? '«Біомед» ' + s : s);
  const body = `
${pageHero({ crumbs, eyebrow: 'Про центр', title: 'Про нас', lead: `Ми пропонуємо вам ${site.experienceYears} років досвіду на медичному ринку — це відповідальність, яку ми несемо з найвищою метою: ваше здоров’я, якісну та сучасну діагностику.`, actions: bookBtn('', 'Записатися на прийом') + callBtn(), media: img(A.gallery[0], 'Вхід до медичного центру «Біомед»', { eager: true, sizes: '520px' }) })}
<section class="section">
  <div class="container">
    <div class="stats reveal">
      <div class="stat"><strong>${site.experienceYears}<span>+</span></strong><p>років досвіду на медичному ринку</p></div>
      <div class="stat"><strong>${D.reviews.rating.replace('.', ',')}<span>★</span></strong><p>рейтинг у Google, ${D.reviews.count} відгуків</p></div>
      <div class="stat"><strong>${D.doctors.doctors.length}</strong><p>лікарів і спеціалістів</p></div>
      <div class="stat"><strong>${site.directions.length}</strong><p>медичних напрямів і програм</p></div>
    </div>
    <div class="split mt-5">
      <div class="reveal">
        <p class="eyebrow">Наш підхід</p>
        <h2 class="h2 mt-2">«Біомед» — для тих, хто хоче бути здоровим</h2>
        <p class="lead mt-3">Ми прагнемо забезпечити вам медичний сервіс найвищого рівня, враховуючи ваші індивідуальні потреби та надаючи особистий підхід до кожного пацієнта.</p>
        <h3 class="h4 mt-4">Цінності нашої команди</h3>
        <ul class="values mt-2">${['Професійність', 'Відповідальність', 'Систематичність', 'Командність', 'Небайдужість', 'Інноваційність'].map((v) => `<li>${v}</li>`).join('')}</ul>
      </div>
      <div class="media-frame reveal" style="aspect-ratio:4/3">${img(A.gallery[1] || A.gallery[0], 'Медичний центр «Біомед» всередині', { sizes: '(max-width: 900px) 100vw, 600px' })}</div>
    </div>
  </div>
</section>
<section class="section section--navy">
  <div class="container">
    <div class="split" style="align-items:start">
      <div class="reveal">
        <p class="eyebrow">Наша місія</p>
        <h2 class="h2 mt-2">Формувати світ здорових та красивих людей</h2>
        <p class="lead mt-3" style="color:#b9cddb">Ми віримо, що ваше здоров’я і ваша зовнішність взаємопов’язані і є невід’ємною частиною вашого щасливого життя. Тому ми прагнемо забезпечити вам доступ до передових методів лікування, професійного та індивідуального підходу до кожного пацієнта.</p>
        <p class="mt-3" style="font-family:var(--font-display);font-weight:700;color:#fff;font-size:1.2rem">І разом з вами ми зможемо цього досягти!</p>
      </div>
      <div class="reveal">
        <h3 style="color:#fff;font-size:1.15rem;margin-bottom:1.25rem">Місія мережі медичних закладів, оптик та аптек «Біомед» включає:</h3>
        <ul class="checklist">${aspects.map(([t, d], i) => `<li><span class="checklist__icon" style="background:rgb(255 255 255 / .08);color:#8fd0f5">${icon(ICONS[i] || 'check')}</span><div><strong style="color:#fff">${esc(t)}</strong><p style="color:#b9cddb">${esc(fix(d))}</p></div></li>`).join('')}</ul>
      </div>
    </div>
  </div>
</section>
<section class="section">
  <div class="container">
    ${sectionHead({ eyebrow: 'Галерея', title: 'Простір центру' })}
    <div class="gallery reveal-stagger">${A.gallery.map((g, i) => `<a href="${g}" target="_blank" rel="noopener" aria-label="Відкрити фото ${i + 1}">${img(g, `Медичний центр «Біомед» — фото ${i + 1}`, { sizes: i === 0 ? '(max-width: 760px) 100vw, 640px' : '(max-width: 760px) 50vw, 320px' })}</a>`).join('')}
      <a class="video" style="aspect-ratio:auto;box-shadow:none;border-radius:var(--r-md)" href="https://www.youtube.com/watch?v=${D.home.video}" data-video="${D.home.video}" aria-label="Відео про центр">${img('/assets/img/dsc-7204-1-scaled-ec18a2.webp', 'Відео про центр «Біомед»', { sizes: '320px' })}<span class="video__play" style="width:64px;height:64px">${icon('play')}</span></a>
    </div>
  </div>
</section>
${reviewsSection({ ice: true })}
${ctaBand({ id: 'about-cta' })}`;
  return { path: '/pro-nas/', html: layout({ title: cleanMetaTitle(A.meta_title), desc: A.meta_desc, path: '/pro-nas/', body, active: 'about', jsonld: [breadcrumbLd([HOME, ['Про нас', '/pro-nas/']]), orgLd] }), search: { t: 'Про нас', u: '/pro-nas/', k: 'page', s: 'Місія, цінності, галерея' } };
}

/* =====================================================================
   REVIEWS
   ===================================================================== */
export function reviewsPage() {
  const R = D.reviews;
  const crumbs = [HOME, ['Про нас', '/pro-nas/'], ['Відгуки']];
  const body = `
${pageHero({ crumbs, eyebrow: 'Відгуки', title: 'Відгуки наших пацієнтів', lead: 'Нам важлива ваша думка. Ознайомтесь з відгуками пацієнтів медичного центру «Біомед» або залиште свій.', meta: `<div class="mt-4">${ratingBox()}</div>`, actions: `<a class="btn btn--primary" href="${R.maps_url}" target="_blank" rel="noopener">${icon('star')}Залишити відгук у Google</a><a class="btn btn--outline" href="${R.maps_url}" target="_blank" rel="noopener">Усі ${R.count} відгуків</a>` })}
<section class="section section--tight"><div class="container"><div class="reviews reveal-stagger">${R.reviews.map(reviewCard).join('')}</div>
<p class="price-note mt-4">${icon('info')}<span>Показано останні відгуки з Google Maps. Повний перелік — на <a class="link-arrow" style="display:inline" href="${R.maps_url}" target="_blank" rel="noopener">сторінці центру в Google</a>.</span></p></div></section>
${ctaBand({ id: 'rev-cta' })}`;
  return { path: '/vidhuky/', html: layout({ title: cleanMetaTitle(R.meta_title), desc: R.meta_desc, path: '/vidhuky/', body, active: 'about', jsonld: [breadcrumbLd([HOME, ['Про нас', '/pro-nas/'], ['Відгуки', '/vidhuky/']])] }), search: { t: 'Відгуки пацієнтів', u: '/vidhuky/', k: 'page', s: `${R.rating} у Google` } };
}

/* =====================================================================
   CONTACTS
   ===================================================================== */
export function contacts() {
  const crumbs = [HOME, ['Контакти']];
  const body = `
${pageHero({ crumbs, eyebrow: 'Контакти', title: 'Контакти та адреси', lead: `Медичний центр «Біомед»: ${site.addressShort}, ${site.district}. Телефонуйте безкоштовно з усіх мобільних і стаціонарних операторів України.`, meta: '<p class="mt-3"><span class="open-badge" data-open-badge hidden></span></p>' })}
<section class="section section--tight">
  <div class="container">
    <div class="grid grid-3 reveal-stagger">
      <div class="card" style="padding:1.75rem"><span class="dir__icon">${icon('phone')}</span><h2 class="h4 mt-2">Телефон</h2><p class="mt-1"><a class="footer__phone" style="color:var(--ink)!important" href="${telHref}">${esc(site.phone)}</a></p><p class="muted mt-1" style="font-size:.92rem">${esc(site.phoneNote)}</p></div>
      <div class="card" style="padding:1.75rem"><span class="dir__icon">${icon('mail')}</span><h2 class="h4 mt-2">Email</h2>
        <ul class="link-list mt-1" style="gap:.6rem">
          <li><a class="link-arrow" href="mailto:${site.email}">${site.email}</a><br><span class="muted" style="font-size:.85rem">Загальні питання</span></li>
          <li><a class="link-arrow" href="mailto:${site.emailPartners}">${site.emailPartners}</a><br><span class="muted" style="font-size:.85rem">Для партнерів та з питань співпраці</span></li>
          <li><a class="link-arrow" href="mailto:${site.emailHr}">${site.emailHr}</a><br><span class="muted" style="font-size:.85rem">З питань працевлаштування</span></li>
        </ul></div>
      <div class="card" style="padding:1.75rem"><span class="dir__icon">${icon('clock')}</span><h2 class="h4 mt-2">Графік роботи</h2><p class="muted" style="font-size:.88rem">${esc(site.hoursNote)}</p><div class="mt-1">${hoursList()}</div></div>
    </div>
  </div>
</section>
<section class="section section--tight" style="padding-top:0"><div class="container">${sectionHead({ eyebrow: 'Адреси', title: 'Два відділення на вул. Драгана' })}${locationsBlock()}</div></section>
${ctaBand({ title: 'Залиште заявку на запис', id: 'contact-cta' })}`;
  return { path: '/contacts/', html: layout({ title: cleanMetaTitle(D.contacts.meta_title), desc: `Медичний центр «Біомед»: ${site.addressShort}. Телефон: ${site.phone} (безкоштовно). Пн–Пт 08:00–21:00, Сб 08:00–18:00.`, path: '/contacts/', body, active: 'about', jsonld: [breadcrumbLd([HOME, ['Контакти', '/contacts/']]), orgLd] }), search: { t: 'Контакти та адреси', u: '/contacts/', k: 'page', s: site.addressShort } };
}

/* =====================================================================
   VACANCIES
   ===================================================================== */
export function vacancies() {
  const V = D.vacancies;
  const crumbs = [HOME, ['Вакансії']];
  const parts = V.html.split(/<h2>/);
  const introHtml = parts[0].replace(/<img[^>]*>/g, '');
  const intro = parts.find((x) => x.startsWith('Запрошуємо')) || '';
  const jobs = parts.filter((x) => !x.startsWith('Запрошуємо') && x.includes('</h2>')).map((x) => {
    const [title, rest] = x.split('</h2>');
    const cols = rest.split(/<h4>/).slice(1).map((c) => { const [h, b] = c.split('</h4>'); return [strip(h).replace(/:$/, ''), b.replace(/<p>Надіслати резюме<\/p>/g, '')]; });
    return { title: strip(title), cols };
  });
  const introBody = intro.split('</h2>')[1] || introHtml;
  const body = `
${pageHero({ crumbs, eyebrow: 'Кар’єра', title: 'Запрошуємо у команду', lead: 'Ми завжди раді співпраці з професіоналами і відкриті для нових напрямків!', actions: `<a class="btn btn--primary" href="mailto:${site.emailPartners}?subject=${encodeURIComponent('Резюме')}">${icon('mail')}Надіслати резюме</a>`, media: V.image ? img(V.image, 'Команда «Біомед»', { eager: true, sizes: '520px' }) : '' })}
<section class="section section--tight">
  <div class="container article-grid">
    <div>
      <div class="prose">${enhanceHtml(introBody.replace(/<p><a href="mailto:[^"]+">[^<]+<\/a><\/p>/, ''))}</div>
      <div class="mt-5">${jobs.map((j) => `
        <article class="card vac reveal">
          <div class="vac__head"><h2 class="h3">${esc(j.title)}</h2><a class="btn btn--sm btn--outline" href="mailto:${site.emailPartners}?subject=${encodeURIComponent('Резюме: ' + j.title)}">${icon('mail')}Надіслати резюме</a></div>
          <div class="vac__cols">${j.cols.map(([h, b]) => `<div><h3>${esc(h)}</h3><div class="prose">${b}</div></div>`).join('')}</div>
        </article>`).join('')}</div>
    </div>
    <aside class="article-grid__aside">
      <div class="book-card"><h2>Надішліть резюме</h2><p>Резюме просимо надсилати за адресою:</p><a class="btn btn--white btn--block" href="mailto:${site.emailPartners}">${icon('mail')}${site.emailPartners}</a><p class="mt-2">З питань працевлаштування: <a style="color:#fff;text-decoration:underline" href="mailto:${site.emailHr}">${site.emailHr}</a></p></div>
    </aside>
  </div>
</section>`;
  return { path: '/vakansii/', html: layout({ title: cleanMetaTitle(V.meta_title), desc: V.meta_desc, path: '/vakansii/', body, active: 'about', jsonld: [breadcrumbLd([HOME, ['Вакансії', '/vakansii/']])] }), search: { t: 'Вакансії', u: '/vakansii/', k: 'page', s: jobs.map((j) => j.title).join(', ') } };
}

/* =====================================================================
   SYMPTOM CHECKER
   ===================================================================== */
export function symptom() {
  const S = site.symptomWidget;
  const crumbs = [HOME, ['Симптом-чекер']];
  const body = `
${pageHero({ crumbs, eyebrow: 'Онлайн-інструмент', title: 'Симптом-чекер', lead: 'Попередня оцінка симптомів і підбір потрібного спеціаліста онлайн. Результат не є діагнозом — для точної діагностики запишіться до лікаря.', actions: bookBtn('Після симптом-чекера', 'Записатися до лікаря') + callBtn() })}
<section class="section section--tight">
  <div class="container container--narrow">
    <div class="card" style="padding:clamp(1rem,.5rem + 2vw,2rem);min-height:520px">
      <mark-widget app-id="${S.appId}" company-id="${S.companyId}"></mark-widget>
      <noscript><p class="empty">Для роботи симптом-чекера увімкніть JavaScript або зателефонуйте нам: ${esc(site.phone)}</p></noscript>
    </div>
    <div class="info-card mt-3" style="grid-template-columns:auto 1fr;align-items:center"><span class="dir__icon">${icon('circle-alert')}</span><p>Якщо стан різко погіршився (сильний біль у грудях, утруднене дихання, втрата свідомості) — негайно телефонуйте <a href="tel:103"><strong>103</strong></a>.</p></div>
  </div>
</section>`;
  return { path: '/symptom-cheker/', html: layout({ title: cleanMetaTitle(D.symptom.meta_title), desc: D.symptom.meta_desc, path: '/symptom-cheker/', body, active: 'about', head: `<script src="${S.script}" defer></script>`, jsonld: [breadcrumbLd([HOME, ['Симптом-чекер', '/symptom-cheker/']])] }), search: { t: 'Симптом-чекер', u: '/symptom-cheker/', k: 'page', s: 'Онлайн-оцінка симптомів' } };
}

/* =====================================================================
   404
   ===================================================================== */
export function notFound() {
  // Illustrated 404 in the spirit of the clinic's lab: the "0" is an empty Petri dish under a magnifier.
  const links = [
    ['stethoscope', 'Послуги', '/poslugi/'],
    ['scan-line', 'Діагностика', '/poslugi/diahnostyka/'],
    ['test-tube', 'Аналізи', '/poslugi/laboratorna-diahnostyka/'],
    ['users', 'Лікарі', '/fakhyvtsy/'],
    ['receipt', 'Ціни', '/tsiny/'],
    ['package', 'Пакети', '/paketni-propozytsii/'],
    ['clipboard-list', 'Симптом-чекер', '/symptom-cheker/'],
    ['map-pin', 'Контакти', '/contacts/'],
  ];
  const body = `
<style>
.bm404{position:relative;overflow:hidden;padding-block:clamp(3rem,2rem + 4vw,6rem) clamp(4rem,3rem + 4vw,7rem);background:radial-gradient(ellipse 60% 70% at 85% 40%,var(--brand-50),transparent 70%),linear-gradient(180deg,#fff,var(--ice-2))}
.bm404__grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.02fr);gap:clamp(2rem,1rem + 4vw,4.5rem);align-items:center}
.bm404__title{margin-top:1rem;font-size:clamp(2rem,1.35rem + 2.6vw,3.4rem);letter-spacing:-.035em;line-height:1.06}
.bm404__lead{margin-top:1.1rem;max-width:40ch}
.bm404 .btn-row{margin-top:1.75rem}
.bm404__search{margin-top:1.5rem;max-width:520px}
.bm404__search input{height:56px;background:#fff}
.bm404__search .btn{min-height:44px}
.bm404__label{margin:2rem 0 .75rem;font-family:var(--font-display);font-size:var(--fs-xs);font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:var(--muted)}
.bm404__links{display:flex;flex-wrap:wrap;gap:.5rem}
.bm404__phone{display:flex;flex-wrap:wrap;align-items:center;gap:.35rem .75rem;margin-top:1.75rem;color:var(--muted);font-size:var(--fs-sm)}
.bm404__phone a{display:inline-flex;align-items:center;gap:.5rem;font-family:var(--font-display);font-weight:800;font-size:1.2rem;color:var(--ink);letter-spacing:-.01em}
.bm404__phone a .i{color:var(--brand)}
.bm404__phone a:hover{color:var(--brand-hover)}
.bm404__phone small{color:var(--green-ink);font-weight:600;font-size:var(--fs-xs)}

.bm404__art{position:relative;width:100%;max-width:580px;justify-self:center;padding:2.25rem 0 4.5rem}
.bm404__art svg{width:100%;height:auto;background:none}
.bm404__lens{transform-origin:280px 214px;animation:bm404Scan 9s ease-in-out infinite}
.bm404__drop{animation:bm404Drop 3.2s cubic-bezier(.55,0,.85,.4) infinite}
.bm404__ripple{transform-origin:280px 226px;transform-box:view-box;animation:bm404Ripple 3.2s ease-out infinite}
.bm404__bub{animation:bm404Bub 3.4s ease-in infinite}
.bm404__bub:nth-of-type(2){animation-delay:-1.1s}
.bm404__bub:nth-of-type(3){animation-delay:-2.2s}
.bm404__card{position:absolute;right:0;bottom:0;width:min(310px,70%);background:#fff;border:1px solid var(--line);border-radius:var(--r-md);box-shadow:var(--shadow-lg);padding:1rem 1.1rem 1.05rem;font-size:.875rem;line-height:1.45}
.bm404__card h2{display:flex;align-items:center;gap:.5rem;margin:0 0 .7rem;font-size:.75rem;font-weight:800;letter-spacing:.1em;text-transform:uppercase;color:var(--brand-ink)}
.bm404__card h2 .i{width:18px;height:18px}
.bm404__card dl{display:grid;grid-template-columns:auto 1fr;gap:.35rem .8rem;margin:0}
.bm404__card dt{color:var(--muted)}
.bm404__card dd{margin:0;font-weight:600;color:var(--ink)}
.bm404__card dd.is-ok{color:var(--green-ink)}
.bm404__badge{position:absolute;left:0;top:0;display:inline-flex;align-items:center;gap:.6rem;padding:.45rem .95rem .45rem .45rem;background:#fff;border-radius:999px;box-shadow:var(--shadow-md);font-family:var(--font-display);font-weight:700;font-size:.9rem;color:var(--ink);animation:bm404Float 6s ease-in-out infinite}
.bm404__badge span{display:grid;place-items:center;width:32px;height:32px;border-radius:50%;background:var(--green-50);color:var(--green-ink)}
.bm404__badge .i{width:18px;height:18px}

@keyframes bm404Scan{0%,100%{transform:translate(-34px,-18px)}25%{transform:translate(30px,-26px)}50%{transform:translate(36px,22px)}75%{transform:translate(-28px,26px)}}
@keyframes bm404Drop{0%{transform:translateY(0);opacity:0}12%{opacity:1}55%{transform:translateY(88px);opacity:1}60%,100%{transform:translateY(88px);opacity:0}}
@keyframes bm404Ripple{0%,55%{transform:scale(.2);opacity:0}60%{opacity:.9}100%{transform:scale(1.6);opacity:0}}
@keyframes bm404Bub{0%{transform:translateY(0);opacity:0}20%{opacity:.9}100%{transform:translateY(-34px);opacity:0}}
@keyframes bm404Float{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
@media (max-width:960px){.bm404__grid{grid-template-columns:minmax(0,1fr)}.bm404__art{max-width:540px}}
@media (max-width:560px){
  .bm404 .btn-row .btn{flex:1 1 100%}
  .bm404__art{padding:2.75rem 0 0}
  .bm404__card{position:relative;width:100%;margin-top:-.5rem}
  .bm404__search input{padding-right:6.25rem}
}
@media (prefers-reduced-motion:reduce){.bm404__lens,.bm404__drop,.bm404__ripple,.bm404__bub,.bm404__badge{animation:none}.bm404__drop,.bm404__ripple{opacity:0}}
</style>
<section class="bm404" aria-labelledby="bm404-title">
  <div class="container bm404__grid">
    <div class="bm404__text">
      <p class="eyebrow">Помилка 404</p>
      <h1 class="bm404__title" id="bm404-title">Аналіз готовий: <span class="accent">сторінку не&nbsp;виявлено</span></h1>
      <p class="lead bm404__lead">Не хвилюйтеся, з вами все гаразд — просто посилання застаріло або в адресі є помилка. Знайдіть потрібного лікаря чи послугу через пошук або перейдіть до основних розділів.</p>
      <div class="btn-row"><a class="btn btn--primary" href="/">На головну ${icon('arrow-right', 'i--arrow')}</a>${bookBtn('', 'Записатися на прийом', 'btn btn--outline')}</div>
      <form class="bm404__search search-input" role="search" action="/poslugi/" onsubmit="return false">
        ${icon('search')}
        <label class="sr-only" for="bm404-q">Пошук по сайту</label>
        <input id="bm404-q" type="search" placeholder="Лікар, послуга або аналіз" data-search-inline autocomplete="off">
        <button class="btn btn--sm" type="submit">Знайти</button>
      </form>
      <p class="bm404__label">Основні розділи</p>
      <nav class="bm404__links" aria-label="Основні розділи">${links.map(([ic, t, h]) => `<a class="chip" href="${h}">${icon(ic)}${t}</a>`).join('')}</nav>
      <p class="bm404__phone">Підкажемо телефоном: <a href="${telHref}">${icon('phone')}${esc(site.phone)}</a><small>${esc(site.phoneNote || 'Безкоштовно по Україні')}</small></p>
    </div>
    <div class="bm404__art" aria-hidden="true">
      <svg viewBox="0 0 560 420" focusable="false">
        <defs>
          <linearGradient id="bm404G1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0d80c2"/><stop offset="1" stop-color="#0a74b1"/></linearGradient>
          <linearGradient id="bm404G2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#09b666"/><stop offset="1" stop-color="#067a45"/></linearGradient>
          <radialGradient id="bm404Agar" cx="45%" cy="40%" r="70%"><stop offset="0" stop-color="#fbfdf9"/><stop offset=".7" stop-color="#eef7f0"/><stop offset="1" stop-color="#dff0e6"/></radialGradient>
          <radialGradient id="bm404Glass" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="#fff" stop-opacity=".85"/><stop offset="1" stop-color="#e3f0f8" stop-opacity=".35"/></radialGradient>
          <clipPath id="bm404DishClip"><circle cx="280" cy="226" r="70"/></clipPath>
        </defs>

        <!-- backdrop -->
        <rect x="26" y="34" width="508" height="352" rx="40" fill="#edf3f6"/>
        <g fill="none" stroke="#c6e0f1" stroke-width="1.5" opacity=".7"><path d="M60 110h70M60 128h44M430 330h70M456 348h44"/></g>
        <!-- logo ribbons -->
        <g opacity=".9"><rect x="486" y="58" width="10" height="44" rx="5" fill="#0d80c2"/><rect x="500" y="48" width="10" height="54" rx="5" fill="#09b666"/><rect x="474" y="76" width="44" height="9" rx="4.5" fill="#e4a830"/><rect x="496" y="88" width="30" height="9" rx="4.5" fill="#ea3036"/></g>

        <!-- 4 . 4 -->
        <g font-family="Manrope,Arial,sans-serif" font-weight="800" font-size="214" text-anchor="middle" letter-spacing="-6">
          <text x="124" y="302" fill="url(#bm404G1)">4</text>
          <text x="436" y="302" fill="url(#bm404G2)">4</text>
        </g>

        <!-- Petri dish = the 0 -->
        <ellipse cx="282" cy="306" rx="84" ry="10" fill="#082c44" opacity=".08"/>
        <circle cx="280" cy="226" r="82" fill="#fff" stroke="#c6e0f1" stroke-width="3"/>
        <circle cx="280" cy="226" r="72" fill="url(#bm404Agar)" stroke="#93c4e4" stroke-width="2"/>
        <g clip-path="url(#bm404DishClip)">
          <g fill="#09b666" opacity=".14"><circle cx="248" cy="200" r="3"/><circle cx="312" cy="252" r="2.5"/><circle cx="300" cy="190" r="1.8"/><circle cx="256" cy="262" r="2"/></g>
          <circle class="bm404__ripple" cx="280" cy="226" r="18" fill="none" stroke="#0d80c2" stroke-width="2"/>
        </g>
        <path d="M228 176a72 72 0 0 1 58-22" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".9"/>

        <!-- pipette -->
        <g>
          <rect x="268" y="40" width="24" height="40" rx="12" fill="#e4a830"/>
          <rect x="271" y="76" width="18" height="8" rx="2" fill="#c98f1c"/>
          <path d="M273 84h14l-4 52h-6z" fill="#fff" stroke="#93c4e4" stroke-width="2" stroke-linejoin="round"/>
          <path d="M276 112h8l-1.6 22h-4.8z" fill="#0d80c2" opacity=".55"/>
          <path class="bm404__drop" d="M280 138c-3.4 5-5 7.6-5 10a5 5 0 0 0 10 0c0-2.4-1.6-5-5-10z" fill="#0d80c2"/>
        </g>

        <!-- magnifier -->
        <g class="bm404__lens">
          <circle cx="280" cy="214" r="34" fill="url(#bm404Glass)" stroke="#082c44" stroke-width="7"/>
          <path d="M304 238l26 26" stroke="#082c44" stroke-width="11" stroke-linecap="round"/>
          <path d="M262 200a22 22 0 0 1 16-8" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>
        </g>

        <!-- test tubes rack -->
        <g transform="translate(64 316)">
          <rect x="0" y="34" width="176" height="14" rx="5" fill="#0b3a59"/>
          <rect x="8" y="48" width="8" height="12" rx="2" fill="#0b3a59"/><rect x="160" y="48" width="8" height="12" rx="2" fill="#0b3a59"/>
          <g stroke="#93c4e4" stroke-width="2" fill="#fff">
            <path d="M20 -6h20v46a10 10 0 0 1-20 0z"/><path d="M54 -6h20v46a10 10 0 0 1-20 0z"/><path d="M88 -6h20v46a10 10 0 0 1-20 0z"/><path d="M122 -6h20v46a10 10 0 0 1-20 0z"/>
          </g>
          <path d="M22 18h16v22a8 8 0 0 1-16 0z" fill="#0d80c2"/>
          <path d="M56 6h16v34a8 8 0 0 1-16 0z" fill="#09b666"/>
          <path d="M90 22h16v18a8 8 0 0 1-16 0z" fill="#e4a830"/>
          <path d="M124 12h16v28a8 8 0 0 1-16 0z" fill="#ea3036" opacity=".85"/>
          <g fill="#fff"><circle class="bm404__bub" cx="30" cy="36" r="2.2"/><circle class="bm404__bub" cx="64" cy="30" r="1.8"/><circle class="bm404__bub" cx="132" cy="34" r="2"/></g>
          <g><rect x="18" y="-12" width="24" height="8" rx="3" fill="#0d80c2"/><rect x="52" y="-12" width="24" height="8" rx="3" fill="#09b666"/><rect x="86" y="-12" width="24" height="8" rx="3" fill="#e4a830"/><rect x="120" y="-12" width="24" height="8" rx="3" fill="#ea3036"/></g>
        </g>
      </svg>
      <div class="bm404__badge"><span>${icon('heart-pulse')}</span>З вами все гаразд</div>
      <div class="bm404__card">
        <h2>${icon('clipboard-list')}Результат дослідження</h2>
        <dl>
          <dt>Показник:</dt><dd>сторінка за адресою</dd>
          <dt>Результат:</dt><dd>не виявлено</dd>
          <dt>Рекомендація:</dt><dd class="is-ok">перейти на головну</dd>
        </dl>
      </div>
    </div>
  </div>
</section>`;
  return { path: '/404.html', file: '404.html', html: layout({ title: 'Сторінку не знайдено — Медичний центр «Біомед»', desc: 'Сторінку не знайдено. Перейдіть до послуг, лікарів, цін або контактів медичного центру «Біомед» у Львові.', path: '/404.html', body, noindex: true }) };
}
