// Layout + reusable components
import { site, D, esc, strip, icon, img, googleIcon, telHref, doctorUrl, postUrl, fmtDate, fmtPrice, truncate, titleCaseName, capFirst, tidyTitle, plural, enhanceHtml, BUILD } from './core.mjs';

export const ASSET = { css: '/assets/css/main.css', js: '/assets/js/main.js' };

/* ================= NAV ================= */
const megaServices = () => `
<div class="mega" id="mega-services">
  <div class="container mega__inner">
    <div class="mega__cols">
      ${site.directions.map((d) => `
      <div class="mega__group">
        <a class="mega__title" href="${d.links[0][1]}">${icon(d.icon)}${esc(d.title)}</a>
        ${d.links.length > 1 ? `<ul class="mega__links">${d.links.map(([t, h]) => `<li><a href="${h}">${esc(t)}</a></li>`).join('')}</ul>` : ''}
      </div>`).join('')}
    </div>
    <aside class="mega__aside">
      <span class="eyebrow">Комплексно</span>
      <h3>Пакетні обстеження</h3>
      <p>Чекапи та комплексні програми: кілька досліджень за один візит і за вигіднішою ціною.</p>
      <a class="btn btn--sm" href="/paketni-propozytsii/">Обрати пакет ${icon('arrow-right', 'i--arrow')}</a>
      <a class="link-arrow" href="/poslugi/">Усі послуги ${icon('arrow-right')}</a>
    </aside>
  </div>
</div>`;

const megaDiagnostics = () => `
<div class="mega" id="mega-diag">
  <div class="container mega__inner">
    <div class="mega__cols">
      ${site.diagnostics.map((g) => `
      <div class="mega__group">
        <a class="mega__title" href="${g.href}">${icon(g.icon)}${esc(g.title)}</a>
        ${g.links.length ? `<ul class="mega__links">${g.links.map(([t, h]) => `<li><a href="${h}">${esc(t)}</a></li>`).join('')}</ul>` : '<ul class="mega__links"><li><a href="/poslugi/laboratorna-diahnostyka/">Аналізи та дослідження</a></li></ul>'}
      </div>`).join('')}
    </div>
    <aside class="mega__aside">
      <span class="eyebrow">Ціни</span>
      <h3>Вартість обстежень</h3>
      <p>Актуальні ціни на УЗД, ендоскопію, аналізи та консультації — в одному прайсі з пошуком.</p>
      <a class="btn btn--sm" href="/tsiny/">Відкрити прайс ${icon('arrow-right', 'i--arrow')}</a>
      <a class="link-arrow" href="/poslugi/diahnostyka/">Уся діагностика ${icon('arrow-right')}</a>
    </aside>
  </div>
</div>`;

const megaAbout = () => `
<div class="mega mega--simple" id="mega-about">
  <div class="container mega__inner">
    <a class="mega-card" href="/pro-nas/"><strong>${icon('hospital')}Про центр</strong><span>Місія, цінності та ${site.experienceYears} років досвіду на медичному ринку</span></a>
    <a class="mega-card" href="/vidhuky/"><strong>${icon('star')}Відгуки</strong><span>${D.reviews.rating} у Google на основі ${D.reviews.count} відгуків</span></a>
    <a class="mega-card" href="/novyny/"><strong>${icon('newspaper')}Блог</strong><span>Корисні статті наших лікарів про здоров’я</span></a>
    <a class="mega-card" href="/vakansii/"><strong>${icon('briefcase')}Вакансії</strong><span>Запрошуємо в команду лікарів</span></a>
    <a class="mega-card" href="/contacts/"><strong>${icon('map-pin')}Контакти</strong><span>${esc(site.addressShort)}</span></a>
    <a class="mega-card" href="/symptom-cheker/"><strong>${icon('clipboard-list')}Симптом-чекер</strong><span>Онлайн-оцінка симптомів і підбір спеціаліста</span></a>
    <aside class="mega__aside" style="grid-column: 4; grid-row: 1 / span 2;">
      <span class="open-badge" data-open-badge hidden></span>
      <h3>${esc(site.phone)}</h3>
      <p>${esc(site.phoneNote)}</p>
      <a class="btn btn--sm" href="${telHref}">${icon('phone')}Зателефонувати</a>
    </aside>
  </div>
</div>`;

const NAV = [
  { label: 'Послуги', href: '/poslugi/', mega: megaServices, key: 'services' },
  { label: 'Діагностика', href: '/poslugi/diahnostyka/', mega: megaDiagnostics, key: 'diag' },
  { label: 'Лікарі', href: '/fakhyvtsy/', key: 'doctors' },
  { label: 'Ціни', href: '/tsiny/', key: 'prices' },
  { label: 'Пакети', href: '/paketni-propozytsii/', key: 'packages' },
  { label: 'Акції', href: '/aktsii/', key: 'promos' },
  { label: 'Про нас', href: '/pro-nas/', mega: megaAbout, key: 'about' },
];

const header = (active) => `
${BUILD.preview ? '<div class="preview-bar" role="note">Попередній перегляд нового сайту «Біомед». Форми працюють у демо-режимі — заявки не надсилаються. Запис: <a href="' + telHref + '">' + esc(site.phone) + '</a></div>' : ''}
<aside class="topbar" aria-label="Контакти та графік">
  <div class="container topbar__inner">
    <ul class="topbar__list">
      <li>${icon('map-pin')}<a href="/contacts/">${esc(site.addressShort)}</a></li>
      <li class="topbar__hide-md">${icon('clock')}<span>${esc(site.hoursShort)}</span></li>
    </ul>
    <ul class="topbar__list">
      <li class="topbar__hide-md">${icon('clipboard-list')}<a href="/symptom-cheker/">Симптом-чекер</a></li>
      <li>${icon('mail')}<a href="mailto:${site.email}">${site.email}</a></li>
      <li class="topbar__social">
        <a href="${site.social.facebook}" target="_blank" rel="noopener" aria-label="Facebook «Біомед»">${icon('facebook')}</a>
        <a href="${site.social.instagram}" target="_blank" rel="noopener" aria-label="Instagram «Біомед»">${icon('instagram')}</a>
      </li>
    </ul>
  </div>
</aside>
<header class="header">
  <div class="container header__inner">
    <a class="logo" href="/" aria-label="«Біомед» — на головну"><img src="/assets/brand/logo.webp" alt="Біомед — медичний центр" width="586" height="138"></a>
    <nav class="nav" aria-label="Головне меню">
      <ul class="nav__list">
        ${NAV.map((n) => n.mega
          ? `<li class="nav__item" data-mega><a class="nav__link${active === n.key ? ' is-active' : ''}" href="${n.href}" aria-expanded="false" aria-haspopup="true">${n.label}${icon('chevron-down')}</a>${n.mega()}</li>`
          : `<li class="nav__item"><a class="nav__link${active === n.key ? ' is-active' : ''}" href="${n.href}"${active === n.key ? ' aria-current="page"' : ''}>${n.label}</a></li>`).join('')}
      </ul>
    </nav>
    <div class="header__actions">
      <button class="icon-btn" type="button" data-search-open aria-label="Пошук по сайту (Ctrl+K)">${icon('search')}</button>
      <div class="header__phone"><a href="${telHref}">${esc(site.phone)}</a><span>Безкоштовно по Україні</span></div>
      <button class="btn btn--sm header__cta" type="button" data-book="">Записатися</button>
      <button class="icon-btn burger" type="button" data-drawer-open aria-controls="drawer" aria-expanded="false" aria-label="Відкрити меню">${icon('menu')}</button>
    </div>
  </div>
</header>`;

const drawer = () => `
<div class="drawer" id="drawer" hidden>
  <div class="drawer__overlay" data-drawer-close></div>
  <div class="drawer__panel" role="dialog" aria-modal="true" aria-label="Меню">
    <div class="drawer__head">
      <a class="logo" href="/"><img src="/assets/brand/logo.webp" alt="Біомед" width="586" height="138" style="width:140px"></a>
      <button class="icon-btn drawer__close" type="button" data-drawer-close aria-label="Закрити меню">${icon('x')}</button>
    </div>
    <div class="drawer__body">
      <button class="search-input" type="button" data-search-open style="width:100%;margin:0.5rem 0 0.75rem">${icon('search')}<span style="display:flex;align-items:center;width:100%;height:52px;border-radius:12px;border:1.5px solid var(--line);background:var(--ice-2);padding-left:3.1rem;color:var(--subtle);font-size:0.98rem">Пошук лікаря, послуги, аналізу…</span></button>
      <ul class="m-nav">
        <li><details><summary>Послуги ${icon('chevron-down')}</summary>
          <ul class="m-nav__sub">
            <li><a href="/poslugi/"><strong>Усі послуги</strong></a></li>
            ${site.directions.map((d) => `<li><a href="${d.links[0][1]}">${esc(d.title)}</a></li>`).join('')}
          </ul></details></li>
        <li><details><summary>Діагностика ${icon('chevron-down')}</summary>
          <ul class="m-nav__sub">
            <li><a href="/poslugi/diahnostyka/"><strong>Уся діагностика</strong></a></li>
            ${site.diagnostics.map((g) => `<li class="m-nav__label">${esc(g.title)}</li>${(g.links.length ? g.links : [[g.title, g.href]]).map(([t, h]) => `<li><a href="${h}">${esc(t)}</a></li>`).join('')}`).join('')}
          </ul></details></li>
        <li><a href="/fakhyvtsy/">Лікарі ${icon('chevron-right')}</a></li>
        <li><a href="/tsiny/">Ціни ${icon('chevron-right')}</a></li>
        <li><a href="/paketni-propozytsii/">Пакети обстежень ${icon('chevron-right')}</a></li>
        <li><a href="/aktsii/">Акції ${icon('chevron-right')}</a></li>
        <li><details><summary>Про нас ${icon('chevron-down')}</summary>
          <ul class="m-nav__sub">
            <li><a href="/pro-nas/">Про центр</a></li>
            <li><a href="/vidhuky/">Відгуки</a></li>
            <li><a href="/novyny/">Блог</a></li>
            <li><a href="/vakansii/">Вакансії</a></li>
            <li><a href="/symptom-cheker/">Симптом-чекер</a></li>
          </ul></details></li>
        <li><a href="/contacts/">Контакти ${icon('chevron-right')}</a></li>
      </ul>
      <div class="drawer__contacts">
        <div>${icon('map-pin')}<span>${esc(site.addressShort)}</span></div>
        <div>${icon('clock')}<span>${esc(site.hoursShort)}</span></div>
        <div>${icon('mail')}<a href="mailto:${site.email}">${site.email}</a></div>
      </div>
    </div>
    <div class="drawer__foot">
      <a class="btn btn--outline" href="${telHref}">${icon('phone')}${esc(site.phone)}</a>
      <button class="btn" type="button" data-book="">Записатися на прийом</button>
    </div>
  </div>
</div>`;

export const leadForm = ({ id = 'lead', title = '', withComment = false, cta = 'Залишити заявку', dark = false } = {}) => `
<form class="form" data-lead-form novalidate>
  ${title ? `<h3>${title}</h3>` : ''}
  <input type="hidden" name="context" value="">
  <div class="form__row">
    <div class="field">
      <label for="${id}-name">Ваше ім’я <span class="req" aria-hidden="true">*</span></label>
      <input id="${id}-name" name="name" type="text" autocomplete="name" required data-validate="name" placeholder="Ім’я">
      <span class="field__error">Вкажіть, будь ласка, ім’я</span>
    </div>
    <div class="field">
      <label for="${id}-phone">Телефон <span class="req" aria-hidden="true">*</span></label>
      <input id="${id}-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" required data-validate="phone" placeholder="+380 __ ___ __ __">
      <span class="field__error">Вкажіть номер у форматі +380 XX XXX XX XX</span>
    </div>
  </div>
  ${withComment ? `<div class="field"><label for="${id}-comment">Коментар <span class="muted">(необов’язково)</span></label><textarea id="${id}-comment" name="comment" placeholder="Напишіть, до якого лікаря чи на яке обстеження бажаєте записатися"></textarea></div>` : ''}
  <div class="form__status" role="alert"></div>
  <button class="btn btn--block${dark ? '' : ' btn--primary'}" type="submit">${cta} ${icon('arrow-right', 'i--arrow')}</button>
  <p class="form__note">Натискаючи кнопку, ви погоджуєтесь з <a href="/polityka-konfidentsiynosti/">політикою конфіденційності</a>. Адміністратор зателефонує вам, щоб підібрати зручний час.</p>
  <div class="form-success" role="status">${icon('circle-check')}<h3>Дякуємо! Заявку отримано</h3><p>Адміністратор зв’яжеться з вами найближчим часом у робочий час центру.</p></div>
</form>`;

const dialogs = () => `
<dialog class="modal" id="booking" aria-labelledby="booking-title">
  <div class="modal__box">
    <button class="modal__close" type="button" data-modal-close aria-label="Закрити">${icon('x')}</button>
    <div class="modal__head">
      <h2 id="booking-title">Запис на прийом</h2>
      <p>Залиште контакти — адміністратор зателефонує та підбере зручний час. Або телефонуйте: <a href="${telHref}"><strong>${esc(site.phone)}</strong></a></p>
    </div>
    <div class="modal__context" data-book-context hidden>${icon('calendar-check')}<span data-book-context-text></span></div>
    ${leadForm({ id: 'bk', withComment: true, cta: 'Надіслати заявку' })}
  </div>
</dialog>
<dialog class="modal search-dialog" id="search" aria-label="Пошук по сайту">
  <div class="modal__box">
    <div class="search-dialog__field">
      ${icon('search')}
      <label class="sr-only" for="search-q">Пошук</label>
      <input id="search-q" type="search" placeholder="Лікар, послуга, аналіз або симптом…" autocomplete="off" spellcheck="false">
      <button class="modal__close" type="button" data-modal-close aria-label="Закрити пошук">${icon('x')}</button>
    </div>
    <ul class="search-results" role="listbox" aria-label="Результати пошуку"></ul>
    <div class="search-hints">
      <p>Популярне</p>
      ${['УЗД', 'Гінеколог', 'Кардіолог', 'Гастроскопія', 'Аналізи', 'Невролог', 'Ендокринолог', 'Чекап'].map((q) => `<button class="chip" type="button" data-hint="${q}">${q}</button>`).join('')}
    </div>
  </div>
</dialog>
<dialog class="modal modal--wide" id="pack-modal" aria-label="Деталі пакета">
  <div class="modal__box">
    <button class="modal__close" type="button" data-modal-close aria-label="Закрити">${icon('x')}</button>
    <div class="modal__content"></div>
  </div>
</dialog>
<div hidden>${['stethoscope', 'activity', 'user-round', 'package', 'receipt', 'newspaper', 'file-text', 'badge-percent'].map((n) => `<template id="icon-tpl-${n}">${icon(n)}</template>`).join('')}</div>`;

const footer = () => `
<footer class="footer">
  <div class="container">
    <div class="footer__grid">
      <div>
        <a class="footer__logo" href="/"><img src="/assets/brand/logo.webp" alt="Біомед — медичний центр" width="586" height="138" loading="lazy"></a>
        <p class="footer__about">Спеціалізований медичний центр експертного рівня у Львові: вузькопрофільна допомога, сучасна діагностика та сервіс без черг.</p>
        <div class="footer__social">
          <a href="${site.social.facebook}" target="_blank" rel="noopener" aria-label="Facebook">${icon('facebook')}</a>
          <a href="${site.social.instagram}" target="_blank" rel="noopener" aria-label="Instagram">${icon('instagram')}</a>
        </div>
      </div>
      <nav aria-label="Пацієнтам">
        <h2>Пацієнтам</h2>
        <ul class="footer__links">
          <li><a href="/poslugi/">Послуги</a></li>
          <li><a href="/poslugi/diahnostyka/">Діагностика</a></li>
          <li><a href="/poslugi/uzd/">УЗД-кабінет</a></li>
          <li><a href="/poslugi/laboratorna-diahnostyka/">Аналізи</a></li>
          <li><a href="/paketni-propozytsii/">Пакети послуг</a></li>
          <li><a href="/tsiny/">Ціни</a></li>
          <li><a href="/aktsii/">Акції</a></li>
        </ul>
      </nav>
      <nav aria-label="Про центр">
        <h2>Центр</h2>
        <ul class="footer__links">
          <li><a href="/pro-nas/">Про нас</a></li>
          <li><a href="/fakhyvtsy/">Лікарі</a></li>
          <li><a href="/vidhuky/">Відгуки</a></li>
          <li><a href="/novyny/">Блог</a></li>
          <li><a href="/vakansii/">Вакансії</a></li>
          <li><a href="/symptom-cheker/">Симптом-чекер</a></li>
          <li><a href="/polityka-konfidentsiynosti/">Політика конфіденційності</a></li>
        </ul>
      </nav>
      <div>
        <h2>Контакти</h2>
        <div class="footer__contact">
          <a class="footer__phone" href="${telHref}">${esc(site.phone)}</a>
          ${site.branches.map((b) => `<a href="${b.map}" target="_blank" rel="noopener">${icon('map-pin')}<span>${esc(b.address)}</span></a>`).join('')}
          <a href="mailto:${site.email}">${icon('mail')}<span>${site.email}</span></a>
          <div>${icon('clock')}<span>Пн–Пт 08:00–21:00<br>Сб 08:00–18:00, Нд — вихідний</span></div>
        </div>
      </div>
    </div>
  </div>
  <div class="footer__bottom container">
    <span>© ${new Date().getFullYear()} Biomed. Усі права захищені. ${esc(site.legal)}</span>
    <span>${esc(site.license)}</span>
  </div>
  <div class="footer__ribbon" aria-hidden="true"></div>
</footer>
<div class="action-bar" aria-label="Швидкі дії">
  <a class="btn btn--outline" href="${telHref}">${icon('phone')}Дзвінок</a>
  <button class="btn" type="button" data-book="">${icon('calendar-check')}Записатися</button>
</div>`;

/* ================= LAYOUT ================= */
export const layout = ({ title, desc, path, body, active = '', jsonld = [], ogImage, noindex = false, head = '' }) => {
  const canonical = site.url + path;
  const og = ogImage ? site.url + ogImage : site.url + '/assets/brand/og.jpg';
  const cfg = {
    formEndpoint: site.forms.endpoint, formId: site.forms.id, phone: site.phone, phoneHref: site.phoneHref,
    hours: site.hours.map(([, o, c]) => (o ? [o, c] : null)),
    base: BUILD.base, demo: BUILD.preview,
  };
  return `<!doctype html>
<html lang="uk">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${canonical}">
${noindex || BUILD.preview ? '<meta name="robots" content="noindex, follow">' : '<meta name="robots" content="index, follow, max-image-preview:large">'}
<meta name="theme-color" content="#0d80c2">
<meta property="og:locale" content="uk_UA">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(site.name)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${og}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" type="image/png" sizes="32x32" href="/assets/brand/icon-32.png">
<link rel="apple-touch-icon" href="/assets/brand/icon-180.png">
<link rel="manifest" href="/manifest.webmanifest">
<link rel="preload" href="/assets/fonts/manrope-cyrillic-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/onest-cyrillic-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${ASSET.css}">
<script>document.documentElement.classList.add('js');window.BIOMED=${JSON.stringify(cfg)};</script>
${site.gtm && !BUILD.preview ? `<script>window.dataLayer=window.dataLayer||[];window.addEventListener('load',function(){setTimeout(function(){window.dataLayer.push({'gtm.start':Date.now(),event:'gtm.js'});var s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtm.js?id=${site.gtm}';document.head.appendChild(s);},1500);});</script>` : ''}
${head}
${jsonld.map((j) => `<script type="application/ld+json">${JSON.stringify(j)}</script>`).join('\n')}
</head>
<body>
<a class="skip-link" href="#main">Перейти до змісту</a>
${header(active)}
<main id="main">
${body}
</main>
${footer()}
${drawer()}
${dialogs()}
<script src="${ASSET.js}" defer></script>
</body>
</html>`;
};

/* ================= COMPONENTS ================= */
export const breadcrumbs = (items) => `
<nav class="breadcrumbs" aria-label="Навігаційний ланцюжок"><ol>
  ${items.map((it, i) => (i === items.length - 1 ? `<li><span aria-current="page">${esc(it[0])}</span></li>` : `<li><a href="${it[1]}">${esc(it[0])}</a></li>`)).join('')}
</ol></nav>`;

export const breadcrumbLd = (items) => ({
  '@context': 'https://schema.org', '@type': 'BreadcrumbList',
  itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it[0], ...(it[1] ? { item: site.url + it[1] } : {}) })),
});

// Wide banner images keep (most of) their own proportions instead of being cropped to 16:11.
const heroRatio = (media) => { const m = media.match(/width="(\d+)" height="(\d+)"/); if (!m) return ''; const r = m[1] / m[2]; return r > 1.6 ? ` style="aspect-ratio:${Math.min(r, 2.4).toFixed(3)}"` : ''; };
export const pageHero = ({ crumbs, eyebrow, title, lead, actions = '', media = '', meta = '', narrow = false }) => `
<section class="page-hero${media ? ' page-hero--image' : ''}">
  <div class="container page-hero__inner">
    ${breadcrumbs(crumbs)}
    <div class="${media ? 'page-hero__grid' : ''}" style="${media ? '' : 'max-width:860px'}">
      <div class="reveal">
        ${eyebrow ? `<p class="eyebrow mt-3">${eyebrow}</p>` : ''}
        <h1>${title}</h1>
        ${lead ? `<p class="lead">${lead}</p>` : ''}
        ${meta}
        ${actions ? `<div class="btn-row">${actions}</div>` : ''}
      </div>
      ${media ? `<div class="page-hero__media reveal"${heroRatio(media)}>${media}</div>` : ''}
    </div>
  </div>
</section>`;

export const sectionHead = ({ eyebrow, title, lead, aside = '', center = false, id }) => `
<div class="section-head${center ? ' section-head--center' : ''} reveal">
  <div class="section-head__text">
    ${eyebrow ? `<p class="eyebrow">${eyebrow}</p>` : ''}
    <h2 class="h2"${id ? ` id="${id}"` : ''}>${title}</h2>
    ${lead ? `<p class="lead">${lead}</p>` : ''}
  </div>
  ${aside}
</div>`;

export const bookBtn = (ctx = '', label = 'Записатися на прийом', cls = 'btn btn--primary') => `<button class="${cls}" type="button" data-book="${esc(ctx)}">${label} ${icon('arrow-right', 'i--arrow')}</button>`;
export const callBtn = (cls = 'btn btn--outline') => `<a class="${cls}" href="${telHref}">${icon('phone')}${esc(site.phone)}</a>`;

export const dirCard = (d) => `
<a class="card dir" href="${d.links[0][1]}">
  <span class="dir__icon">${icon(d.icon)}</span>
  <span class="dir__name">${esc(d.title)}</span>
  <span class="dir__desc">${esc(d.desc)}</span>
  <span class="dir__foot"><span>${d.links.length > 1 ? `${d.links.length} ${plural(d.links.length, 'послуга', 'послуги', 'послуг')}` : 'Консультація'}</span>${icon('arrow-right')}</span>
</a>`;

export const doctorName = (d) => titleCaseName(d.name);
export const doctorCard = (d, { compact = false } = {}) => `
<article class="card doc" data-cats="${d.cats.join(' ')}" data-search="${esc(`${d.name} ${d.role} ${d.title}`)}">
  <div class="doc__photo">
    ${img(d.photo || d.photo_large, `${doctorName(d)} — ${d.role}`, { sizes: '(max-width: 760px) 50vw, 300px' })}
    ${d.badge ? `<span class="doc__badge">${icon('star')}${esc(capFirst(d.badge.toLowerCase()))}</span>` : ''}
  </div>
  <div class="doc__body">
    <p class="doc__role">${esc(d.role)}</p>
    <h3 class="doc__name"><a href="${doctorUrl(d.slug)}">${esc(doctorName(d))}</a></h3>
    ${d.title ? `<p class="doc__title">${esc(d.title)}</p>` : ''}
    ${compact ? '' : `<div class="doc__actions"><button class="btn btn--sm btn--outline" type="button" data-book="${esc(`Лікар: ${doctorName(d)} (${d.role})`)}">Записатися</button></div>`}
  </div>
</article>`;

const PACK_CAT = { 'paketni-propozytsii': 'Пакетна пропозиція', 'kompleksni-obstezhennia': 'Комплексне обстеження', 'povni-obstezhennia-sheck-up': 'Check-up' };
export const packCard = (p) => `
<article class="card pack" data-cats="${p.cat}" data-search="${esc(`${p.name} ${p.bullets.join(' ')}`)}">
  ${p.image ? `<div class="pack__media">${img(p.image, p.name, { sizes: '(max-width: 640px) 100vw, 400px' })}</div>` : ''}
  <div class="pack__body">
    <span class="pack__tag">${PACK_CAT[p.cat] || 'Пакет'}</span>
    <h3 class="pack__name">${esc(p.name)}</h3>
    ${p.bullets.length ? `<ul class="pack__list">${p.bullets.slice(0, 4).map((b) => `<li>${icon('check')}<span>${esc(b)}</span></li>`).join('')}</ul>${p.bullets.length > 4 ? `<span class="pack__more">+ ще ${p.bullets.length - 4} ${plural(p.bullets.length - 4, 'пункт', 'пункти', 'пунктів')}</span>` : ''}` : ''}
    <div class="pack__foot">
      <span class="price">${p.price_old ? `<span class="price-old">${esc(p.price_old)}</span>` : ''}${fmtPrice(p.price)}</span>
      <span class="pack__btns">
        ${p.bullets.length ? `<button class="btn btn--sm btn--outline" type="button" data-pack-open="${p.id}" aria-label="Детально: ${esc(p.name)}">Детально</button>` : ''}
        <button class="btn btn--sm" type="button" data-book="${esc(`Пакет: ${p.name}`)}">Замовити</button>
      </span>
    </div>
  </div>
  ${p.bullets.length ? `<template id="pack-${p.id}">
    ${p.image ? img(p.image, p.name, { cls: 'pack-modal__img', sizes: '720px' }) : ''}
    <span class="pack__tag">${PACK_CAT[p.cat] || 'Пакет'}</span>
    <h2 class="h3 mt-1">${esc(p.name)}</h2>
    ${p.desc ? `<p class="muted mt-2">${esc(p.desc)}</p>` : ''}
    <ul class="pack__list mt-2" style="font-size:1rem;gap:.6rem">${p.bullets.map((b) => `<li>${icon('check')}<span>${esc(b)}</span></li>`).join('')}</ul>
    <div class="pack__foot mt-3"><span class="price">${p.price_old ? `<span class="price-old">${esc(p.price_old)}</span>` : ''}${fmtPrice(p.price)}</span><button class="btn" type="button" data-book="${esc(`Пакет: ${p.name}`)}">Замовити пакет ${icon('arrow-right', 'i--arrow')}</button></div>
  </template>` : ''}
</article>`;

export const postCard = (p, { featured = false } = {}) => `
<article class="card post${featured ? ' post--featured' : ''}">
  <div class="post__media${p.image ? '' : ' post__media--empty'}">${p.image ? img(p.image, p.title, { sizes: featured ? '(max-width: 760px) 100vw, 700px' : '(max-width: 640px) 100vw, 400px' }) : '<img src="/assets/brand/mark.png" alt="" width="140" height="138" loading="lazy">'}</div>
  <div class="post__body">
    <time class="post__date" datetime="${p.date}">${fmtDate(p.date)}</time>
    <h3 class="post__title"><a href="${postUrl(p.slug)}">${esc(tidyTitle(p.title))}</a></h3>
    ${p.excerpt ? `<p class="post__excerpt">${esc(truncate(p.excerpt.replace(/…$/, ''), featured ? 260 : 160))}</p>` : ''}
  </div>
</article>`;

const AV_COLORS = ['#0a74b1', '#067a45', '#b3261e', '#9a6a00', '#0b3a59', '#5a3e9b'];
export const reviewCard = (r, i) => {
  const d = r.ts ? new Date(r.ts * 1000) : null;
  const date = d ? `${d.getDate()} ${['січня', 'лютого', 'березня', 'квітня', 'травня', 'червня', 'липня', 'серпня', 'вересня', 'жовтня', 'листопада', 'грудня'][d.getMonth()]} ${d.getFullYear()}` : '';
  return `
<article class="card review">
  <span class="stars" role="img" aria-label="Оцінка ${r.stars} з 5">${Array.from({ length: Math.round(r.stars) }, () => icon('star')).join('')}</span>
  <p class="review__text is-clamped">${esc(r.text)}</p>
  <div class="review__foot">
    <span class="avatar" style="background:${AV_COLORS[i % AV_COLORS.length]}" aria-hidden="true">${esc(r.name.trim()[0] || '•')}</span>
    <span><span class="review__name">${esc(r.name)}</span><br><span class="review__date">${date}</span></span>
    ${googleIcon}
  </div>
</article>`;
};

export const ratingBox = () => `
<div class="rating-box">
  <span class="rating-box__num">${D.reviews.rating.replace('.', ',')}</span>
  <span class="rating-box__meta">
    <span class="stars" aria-hidden="true">${Array.from({ length: 5 }, () => icon('star')).join('')}</span>
    <span>Рейтинг у Google на основі ${D.reviews.count} ${plural(D.reviews.count, 'відгуку', 'відгуків', 'відгуків')}</span>
  </span>
</div>`;

export const reviewsSection = ({ limit = 3, eyebrow = 'Відгуки', title = 'Що кажуть пацієнти', ice = false } = {}) => `
<section class="section${ice ? ' section--ice' : ''}" id="vidhuky">
  <div class="container">
    ${sectionHead({ eyebrow, title, aside: `<div class="reveal">${ratingBox()}</div>` })}
    <div class="reviews reveal-stagger">${D.reviews.reviews.slice(0, limit).map(reviewCard).join('')}</div>
    <div class="btn-row mt-4"><a class="btn btn--outline" href="/vidhuky/">Усі відгуки ${icon('arrow-right', 'i--arrow')}</a><a class="link-arrow" href="${D.reviews.maps_url}" target="_blank" rel="noopener">Читати в Google Maps ${icon('arrow-right')}</a></div>
  </div>
</section>`;

export const priceRows = (rows) => `<ul class="price-rows">${rows.map((r) => `<li class="price-row"><span class="price-row__name">${esc(r.name)}</span><span class="price-row__val">${fmtPrice(r.price)}</span></li>`).join('')}</ul>`;

export const faqList = (items, { name = 'faq' } = {}) => `
<div class="acc">
  ${items.map((it, i) => `<details class="acc__item"${i === 0 ? ' open' : ''}><summary>${esc(it.q)}<span class="acc__toggle" aria-hidden="true"></span></summary><div class="acc__body prose">${enhanceHtml(it.a)}</div></details>`).join('')}
</div>`;

export const hoursList = () => `
<ul class="hours" data-hours>
  ${site.hours.map(([d, o, c]) => `<li class="${o ? '' : 'is-off'}"><span>${{ пн: 'Понеділок', вт: 'Вівторок', ср: 'Середа', чт: 'Четвер', пт: 'Пʼятниця', сб: 'Субота', нд: 'Неділя' }[d]}</span><span>${o ? `${o} – ${c}` : 'вихідний'}</span></li>`).join('')}
</ul>`;

export const bookCard = (ctx = '', title = 'Запишіться на прийом', text = 'Залиште заявку онлайн або зателефонуйте — адміністратор підбере зручний час без черг.') => `
<div class="book-card">
  <span class="open-badge" data-open-badge hidden></span>
  <h2 class="mt-2">${title}</h2>
  <p>${text}</p>
  <button class="btn btn--white btn--block" type="button" data-book="${esc(ctx)}">Записатися онлайн ${icon('arrow-right', 'i--arrow')}</button>
  <div class="book-card__phone">${icon('phone')}<div><a href="${telHref}">${esc(site.phone)}</a><span>Безкоштовно з усіх операторів</span></div></div>
</div>`;

export const infoCard = () => `
<div class="info-card">
  <h2>Як нас знайти</h2>
  <div class="info-row">${icon('map-pin')}<div><strong>${esc(site.addressShort)}</strong>${esc(site.district)}</div></div>
  <div class="info-row">${icon('clock')}<div><strong>Пн–Пт 08:00–21:00</strong>Сб 08:00–18:00, Нд — вихідний</div></div>
  <a class="link-arrow" href="/contacts/">Контакти та схема проїзду ${icon('arrow-right')}</a>
</div>`;

export const ctaBand = ({ title = 'Запишіться на консультацію', text = 'Залиште номер телефону — адміністратор зателефонує, відповість на запитання та запише до потрібного спеціаліста.', id = 'cta' } = {}) => `
<section class="section section--tight">
  <div class="container">
    <div class="cta-band reveal">
      <div>
        <p class="eyebrow">Запис на прийом</p>
        <h2 class="mt-2">${title}</h2>
        <p>${text}</p>
        <div class="cta-band__contacts">
          <a href="${telHref}">${icon('phone', 'i--lg')}<span><strong>${esc(site.phone)}</strong><small>${esc(site.phoneNote)}</small></span></a>
          <div>${icon('map-pin', 'i--lg')}<span><strong style="font-size:1.05rem">${esc(site.addressShort)}</strong><small>${esc(site.hoursShort)}</small></span></div>
        </div>
      </div>
      <div class="form--card">${leadForm({ id, title: 'Отримайте консультацію фахівця', cta: 'Залишити заявку' })}</div>
    </div>
  </div>
</section>`;

export const locationsBlock = () => `
<div class="loc-grid">
  <div>
    ${site.branches.map((b) => `<div class="addr"><span class="addr__pin">${icon('map-pin')}</span><div><strong>${esc(b.title)}</strong><span>${esc(b.address)} · ${esc(site.district)}</span><br><a class="link-arrow" href="${b.map}" target="_blank" rel="noopener">Прокласти маршрут ${icon('arrow-right')}</a></div></div>`).join('')}
    <div class="addr"><span class="addr__pin">${icon('clock')}</span><div style="flex:1"><strong>Графік роботи</strong><span>${esc(site.hoursNote)}</span>${hoursList()}</div></div>
  </div>
  <div class="map" data-map="${site.mapEmbed}">
    <div class="map__placeholder">
      <div>
        ${icon('map-pin', 'i--lg')}
        <p class="mt-1"><strong style="color:var(--ink)">«Біомед» на карті</strong><br><span class="muted">${esc(site.addressShort)}</span></p>
        <button class="btn btn--outline btn--sm" type="button" data-map-load>Показати карту Google</button>
      </div>
    </div>
  </div>
</div>`;
