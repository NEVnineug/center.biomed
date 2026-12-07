/* Біомед — клієнтські взаємодії. Без залежностей. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const CFG = window.BIOMED || {};
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Header: scrolled state + mobile action bar ---------- */
  const header = $('.header');
  const actionBar = $('.action-bar');
  let ticking = false;
  const onScroll = () => {
    const y = window.scrollY;
    header && header.classList.toggle('is-scrolled', y > 8);
    actionBar && actionBar.classList.toggle('is-visible', y > 480);
    ticking = false;
  };
  window.addEventListener('scroll', () => { if (!ticking) { requestAnimationFrame(onScroll); ticking = true; } }, { passive: true });
  onScroll();

  /* ---------- Mega menu ---------- */
  const navItems = $$('.nav__item[data-mega]');
  let closeTimer;
  const closeAll = (except) => navItems.forEach((it) => {
    if (it !== except) { it.classList.remove('is-open'); const b = $('.nav__link', it); b && b.setAttribute('aria-expanded', 'false'); }
  });
  navItems.forEach((item) => {
    const btn = $('.nav__link', item);
    const open = () => { clearTimeout(closeTimer); closeAll(item); item.classList.add('is-open'); btn.setAttribute('aria-expanded', 'true'); };
    const close = () => { item.classList.remove('is-open'); btn.setAttribute('aria-expanded', 'false'); };
    item.addEventListener('mouseenter', () => { if (window.matchMedia('(hover: hover)').matches) open(); });
    item.addEventListener('mouseleave', () => { closeTimer = setTimeout(close, 160); });
    btn.addEventListener('click', (e) => { e.preventDefault(); item.classList.contains('is-open') ? close() : open(); });
    item.addEventListener('focusout', (e) => { if (!item.contains(e.relatedTarget)) close(); });
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeAll(); });
  document.addEventListener('click', (e) => { if (!e.target.closest('.nav__item')) closeAll(); });

  /* ---------- Drawer ---------- */
  const drawer = $('#drawer');
  let lastFocus;
  const openDrawer = () => {
    if (!drawer) return;
    lastFocus = document.activeElement;
    drawer.hidden = false;
    requestAnimationFrame(() => drawer.classList.add('is-open'));
    document.documentElement.style.overflow = 'hidden';
    $$('[data-drawer-open]').forEach((b) => b.setAttribute('aria-expanded', 'true'));
    setTimeout(() => { const f = $('.drawer__close', drawer); f && f.focus(); }, 50);
  };
  const closeDrawer = () => {
    if (!drawer || !drawer.classList.contains('is-open')) return;
    drawer.classList.remove('is-open');
    document.documentElement.style.overflow = '';
    $$('[data-drawer-open]').forEach((b) => b.setAttribute('aria-expanded', 'false'));
    setTimeout(() => { drawer.hidden = true; }, 350);
    lastFocus && lastFocus.focus();
  };
  $$('[data-drawer-open]').forEach((b) => b.addEventListener('click', openDrawer));
  $$('[data-drawer-close]').forEach((b) => b.addEventListener('click', closeDrawer));
  drawer && drawer.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeDrawer();
    if (e.key === 'Tab') {
      const f = $$('a[href], button:not([disabled]), summary', drawer).filter((el) => el.offsetParent !== null);
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });
  drawer && $$('a', drawer).forEach((a) => a.addEventListener('click', () => setTimeout(closeDrawer, 50)));

  /* ---------- Modals (native <dialog>) ---------- */
  const openModal = (dlg) => {
    if (!dlg) return;
    if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
    document.documentElement.style.overflow = 'hidden';
  };
  const closeModal = (dlg) => { if (dlg && dlg.open) dlg.close(); };
  $$('dialog.modal').forEach((dlg) => {
    dlg.addEventListener('close', () => { document.documentElement.style.overflow = ''; });
    dlg.addEventListener('click', (e) => { if (e.target === dlg) closeModal(dlg); });
    $$('[data-modal-close]', dlg).forEach((b) => b.addEventListener('click', () => closeModal(dlg)));
  });

  /* ---------- Booking ---------- */
  const booking = $('#booking');
  const bookCtx = booking && $('[data-book-context]', booking);
  const bookCtxText = booking && $('[data-book-context-text]', booking);
  const bookCtxInput = booking && $('input[name="context"]', booking);
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-book]');
    if (!t || !booking) return;
    e.preventDefault();
    const ctx = t.getAttribute('data-book') || '';
    const form = $('form', booking);
    form.classList.remove('is-sent');
    $('.form__status', form).className = 'form__status';
    if (ctx) { bookCtx.hidden = false; bookCtxText.textContent = ctx; bookCtxInput.value = ctx; }
    else { bookCtx.hidden = true; bookCtxInput.value = ''; }
    $$('dialog[open]').forEach((d) => d !== booking && d.close());
    openModal(booking);
    setTimeout(() => { const i = $('input[name="name"]', booking); i && i.focus(); }, 60);
  });

  /* Phone mask (+380 XX XXX XX XX) */
  const fmtPhone = (v) => {
    let d = v.replace(/\D/g, '');
    if (d.startsWith('380')) d = d.slice(3); else if (d.startsWith('80')) d = d.slice(2); else if (d.startsWith('0')) d = d.slice(1);
    d = d.slice(0, 9);
    const p = [d.slice(0, 2), d.slice(2, 5), d.slice(5, 7), d.slice(7, 9)].filter(Boolean);
    return '+380' + (p.length ? ' ' + p.join(' ') : ' ');
  };
  $$('input[type="tel"]').forEach((inp) => {
    inp.addEventListener('focus', () => { if (!inp.value) inp.value = '+380 '; });
    inp.addEventListener('blur', () => { if (inp.value.replace(/\D/g, '') === '380') inp.value = ''; });
    inp.addEventListener('input', () => { inp.value = fmtPhone(inp.value); });
  });

  const validate = (form) => {
    let ok = true;
    $$('[data-validate]', form).forEach((inp) => {
      const field = inp.closest('.field');
      let valid = true;
      if (inp.dataset.validate === 'name') valid = inp.value.trim().length >= 2;
      if (inp.dataset.validate === 'phone') valid = inp.value.replace(/\D/g, '').length === 12;
      field.classList.toggle('has-error', !valid);
      inp.setAttribute('aria-invalid', String(!valid));
      if (!valid && ok) { inp.focus(); ok = false; }
    });
    return ok;
  };
  $$('form[data-lead-form]').forEach((form) => {
    $$('[data-validate]', form).forEach((inp) => inp.addEventListener('input', () => {
      const f = inp.closest('.field'); if (f.classList.contains('has-error')) validate(form);
    }));
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const status = $('.form__status', form);
      status.className = 'form__status';
      if (!validate(form)) return;
      const btn = $('button[type="submit"]', form);
      btn.classList.add('is-loading'); btn.disabled = true;
      const fd = new FormData(form);
      const ctx = (fd.get('context') || '').toString();
      const msg = [ctx && `Запит: ${ctx}`, (fd.get('comment') || '').toString().trim(), `Сторінка: ${location.pathname}`].filter(Boolean).join('\n');
      const body = new FormData();
      body.append('your-name', (fd.get('name') || '').toString().trim());
      body.append('your-phone', (fd.get('phone') || '').toString());
      body.append('your-message', msg);
      body.append('_wpcf7', String(CFG.formId || ''));
      body.append('_wpcf7_unit_tag', `wpcf7-f${CFG.formId || ''}-o1`);
      body.append('_wpcf7_locale', 'uk');
      if (CFG.demo) {
        // Preview build: never send real leads; show the success state with a demo note.
        await new Promise((r) => setTimeout(r, 600));
        const ok = $('.form-success p', form);
        if (ok) ok.textContent = 'Це демо-версія сайту: заявку не надіслано. Для запису телефонуйте ' + (CFG.phone || '') + '.';
        form.classList.add('is-sent'); form.reset();
        btn.classList.remove('is-loading'); btn.disabled = false;
        return;
      }
      try {
        if (!CFG.formEndpoint) throw new Error('no-endpoint');
        const res = await fetch(CFG.formEndpoint, { method: 'POST', body, headers: { Accept: 'application/json' } });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || (data.status && data.status !== 'mail_sent')) throw new Error(data.message || 'send-failed');
        form.classList.add('is-sent');
        form.reset();
        window.dataLayer && window.dataLayer.push({ event: 'lead', lead_context: ctx || 'general' });
      } catch (err) {
        status.className = 'form__status is-error';
        status.innerHTML = `Не вдалося надіслати заявку. Будь ласка, зателефонуйте нам: <a href="tel:${CFG.phoneHref || ''}"><strong>${CFG.phone || ''}</strong></a> — дзвінок безкоштовний.`;
      } finally {
        btn.classList.remove('is-loading'); btn.disabled = false;
      }
    });
  });

  /* ---------- Package details ---------- */
  const packModal = $('#pack-modal');
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-pack-open]');
    if (!t || !packModal) return;
    e.preventDefault();
    const tpl = document.getElementById('pack-' + t.getAttribute('data-pack-open'));
    if (!tpl) return;
    $('.modal__content', packModal).innerHTML = tpl.innerHTML;
    openModal(packModal);
  });

  /* ---------- Filters (doctors, packages) ---------- */
  $$('[data-filter-scope]').forEach((scope) => {
    const items = $$('[data-cats]', scope);
    const buttons = $$('[data-filter]', scope);
    const search = $('[data-filter-search]', scope);
    const countEl = $('[data-filter-count]', scope);
    const empty = $('[data-filter-empty]', scope);
    let active = 'all';
    const norm = (s) => s.toLowerCase().replace(/[ʼ'’`]/g, '').replace(/ё/g, 'е');
    const apply = () => {
      const q = search ? norm(search.value.trim()) : '';
      let n = 0;
      items.forEach((it) => {
        const cats = it.dataset.cats.split(' ');
        const hit = (active === 'all' || cats.includes(active)) && (!q || norm(it.dataset.search || it.textContent).includes(q));
        it.hidden = !hit;
        if (hit) n++;
      });
      if (countEl) countEl.textContent = n;
      if (empty) empty.hidden = n > 0;
    };
    buttons.forEach((b) => b.addEventListener('click', () => {
      active = b.dataset.filter;
      buttons.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      apply();
      if (history.replaceState) {
        const u = new URL(location.href);
        if (active === 'all') u.searchParams.delete('f'); else u.searchParams.set('f', active);
        history.replaceState(null, '', u);
      }
    }));
    search && search.addEventListener('input', apply);
    const f = new URL(location.href).searchParams.get('f');
    const pre = f && buttons.find((b) => b.dataset.filter === f);
    if (pre) pre.click(); else apply();
  });

  /* ---------- Price search ---------- */
  const priceSearch = $('[data-price-search]');
  if (priceSearch) {
    const groups = $$('.price-group');
    const cats = $$('.price-cat');
    const empty = $('[data-price-empty]');
    const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    $$('.price-row__name').forEach((n) => { n.dataset.orig = n.textContent; });
    priceSearch.addEventListener('input', () => {
      const q = priceSearch.value.trim().toLowerCase();
      let total = 0;
      groups.forEach((g) => {
        let hits = 0;
        $$('.price-row', g).forEach((r) => {
          const n = $('.price-row__name', r);
          const t = n.dataset.orig;
          const hit = !q || t.toLowerCase().includes(q) || g.dataset.title.toLowerCase().includes(q);
          r.hidden = !hit;
          n.innerHTML = q && t.toLowerCase().includes(q) ? t.replace(new RegExp(esc(q), 'gi'), (m) => `<mark>${m}</mark>`) : t;
          if (hit) hits++;
        });
        g.hidden = hits === 0;
        if (q) g.open = hits > 0 && hits < 40; else g.open = g.hasAttribute('data-default-open');
        total += hits;
      });
      cats.forEach((c) => { c.hidden = !$$('.price-group', c).some((g) => !g.hidden); });
      if (empty) empty.hidden = total > 0;
    });
  }

  /* ---------- Scrollspy for price nav & subnav ---------- */
  const spyLinks = $$('[data-spy] a[href^="#"]');
  if (spyLinks.length) {
    const pairs = spyLinks.map((a) => [document.getElementById(decodeURIComponent(a.hash.slice(1))), a]).filter(([t]) => t);
    let current = null; let ticking = false;
    const update = () => {
      ticking = false;
      const line = window.innerHeight * 0.38;
      let active = null;
      for (const [t, a] of pairs) if (t.getBoundingClientRect().top <= line) active = a;
      if (active === current) return;
      spyLinks.forEach((a) => a.classList.remove('is-active'));
      current = active;
      if (!active) return;
      active.classList.add('is-active');
      const bar = active.closest('.subnav__links, .price-nav');
      if (bar && bar.scrollWidth > bar.clientWidth) bar.scrollTo({ left: active.offsetLeft - 24, behavior: reduceMotion ? 'auto' : 'smooth' });
    };
    window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    update();
  }

  /* ---------- Sliders ---------- */
  $$('[data-slider]').forEach((sl) => {
    const track = $('.slider__track', sl);
    const prev = $('[data-prev]', sl);
    const next = $('[data-next]', sl);
    if (!track) return;
    const step = () => { const c = track.firstElementChild; return c ? c.getBoundingClientRect().width + 20 : 300; };
    const upd = () => {
      if (prev) prev.disabled = track.scrollLeft < 4;
      if (next) next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4;
    };
    prev && prev.addEventListener('click', () => track.scrollBy({ left: -step(), behavior: reduceMotion ? 'auto' : 'smooth' }));
    next && next.addEventListener('click', () => track.scrollBy({ left: step(), behavior: reduceMotion ? 'auto' : 'smooth' }));
    track.addEventListener('scroll', upd, { passive: true });
    window.addEventListener('resize', upd);
    upd();
  });

  /* ---------- Reveal on scroll ---------- */
  if ('IntersectionObserver' in window && !reduceMotion) {
    const io = new IntersectionObserver((entries) => entries.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
    }), { rootMargin: '0px 0px -6% 0px', threshold: 0 });
    $$('.reveal, .reveal-stagger').forEach((el) => io.observe(el));
  } else {
    $$('.reveal, .reveal-stagger').forEach((el) => el.classList.add('is-in'));
  }

  /* ---------- Open now badge + today's hours ---------- */
  const hoursData = CFG.hours; // [[open, close] | null] Mon..Sun
  if (hoursData) {
    const now = new Date(new Date().toLocaleString('en-US', { timeZone: 'Europe/Kyiv' }));
    const dow = (now.getDay() + 6) % 7;
    const mins = now.getHours() * 60 + now.getMinutes();
    const toM = (s) => { const [h, m] = s.split(':').map(Number); return h * 60 + m; };
    const today = hoursData[dow];
    const isOpen = today && mins >= toM(today[0]) && mins < toM(today[1]);
    const days = ['понеділка', 'вівторка', 'середи', 'четверга', 'пʼятниці', 'суботи', 'неділі'];
    let label;
    if (isOpen) label = `Відчинено до ${today[1]}`;
    else {
      let i = 0; let d = dow; let found = null;
      if (today && mins < toM(today[0])) found = [dow, today[0]];
      while (!found && i < 7) { d = (d + 1) % 7; i++; if (hoursData[d]) found = [d, hoursData[d][0]]; }
      label = found ? (found[0] === dow ? `Зачинено · відкриємось о ${found[1]}` : (found[0] === (dow + 1) % 7 ? `Зачинено · завтра з ${found[1]}` : `Зачинено · з ${found[1]} ${days[found[0]]}`)) : 'Зачинено';
    }
    $$('[data-open-badge]').forEach((b) => { b.textContent = label; b.classList.toggle('is-closed', !isOpen); b.hidden = false; });
    $$('[data-hours] li').forEach((li, i) => li.classList.toggle('is-today', i === dow));
  }

  /* ---------- Video & map facades ---------- */
  document.addEventListener('click', (e) => {
    const v = e.target.closest('[data-video]');
    if (v) {
      e.preventDefault();
      const id = v.getAttribute('data-video');
      v.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0" title="Відео про медичний центр «Біомед»" allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`;
      return;
    }
    const m = e.target.closest('[data-map-load]');
    if (m) {
      const box = m.closest('.map');
      box.innerHTML = `<iframe src="${box.getAttribute('data-map')}" title="Карта: медичний центр «Біомед», вул. Драгана, Львів" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe>`;
    }
  });

  /* ---------- Review clamp ---------- */
  $$('.review__text').forEach((t) => {
    if (t.scrollHeight > t.clientHeight + 4) {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'review__more'; b.textContent = 'Читати повністю';
      b.addEventListener('click', () => { const c = t.classList.toggle('is-clamped'); b.textContent = c ? 'Читати повністю' : 'Згорнути'; });
      t.after(b);
    } else t.classList.remove('is-clamped');
  });

  /* ---------- Site search ---------- */
  const sDlg = $('#search');
  const sInput = sDlg && $('input', sDlg);
  const sList = sDlg && $('.search-results', sDlg);
  const sHints = sDlg && $('.search-hints', sDlg);
  let index = null; let activeIdx = -1;
  const KIND = { service: 'Послуга', diag: 'Діагностика', doctor: 'Лікар', package: 'Пакет', price: 'Ціна', post: 'Стаття', page: 'Сторінка', promo: 'Акція' };
  const ICON = { service: 'stethoscope', diag: 'activity', doctor: 'user-round', package: 'package', price: 'receipt', post: 'newspaper', page: 'file-text', promo: 'badge-percent' };
  const normQ = (s) => s.toLowerCase().replace(/[ʼ'’`«»"]/g, '').replace(/\s+/g, ' ').trim();
  const loadIndex = async () => {
    if (index) return index;
    const res = await fetch((CFG.base || '') + '/assets/search-index.json');
    index = (await res.json()).map((x) => ({ ...x, n: normQ(`${x.t} ${x.s || ''} ${x.k2 || ''}`) }));
    return index;
  };
  const iconSvg = (name) => { const s = document.getElementById('icon-tpl-' + name); return s ? s.innerHTML : ''; };
  const escHtml = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const hl = (s, words) => { let r = escHtml(s); words.forEach((w) => { if (w.length > 1) r = r.replace(new RegExp(`(${w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi'), '<mark>$1</mark>'); }); return r; };
  const render = async () => {
    const q = normQ(sInput.value);
    if (!q) { sList.innerHTML = ''; sHints.hidden = false; return; }
    sHints.hidden = true;
    const idx = await loadIndex();
    const words = q.split(' ').filter(Boolean);
    const scored = [];
    for (const x of idx) {
      if (!words.every((w) => x.n.includes(w))) continue;
      let sc = 0;
      const t = normQ(x.t);
      if (t.startsWith(q)) sc += 50; else if (t.includes(q)) sc += 25;
      sc += { service: 14, diag: 13, doctor: 12, package: 8, promo: 8, page: 7, price: 4, post: 3 }[x.k] || 0;
      scored.push([sc, x]);
    }
    scored.sort((a, b) => b[0] - a[0]);
    const top = scored.slice(0, 30).map((s) => s[1]);
    activeIdx = top.length ? 0 : -1;
    sList.innerHTML = top.length ? top.map((x, i) => `<li><a href="${(CFG.base || '') + x.u}" class="${i === 0 ? 'is-active' : ''}"><span class="sr-icon">${iconSvg(ICON[x.k] || 'file-text')}</span><span><span class="sr-title">${hl(x.t, words)}</span>${x.s ? `<br><span class="sr-sub">${hl(x.s, words)}</span>` : ''}</span><span class="sr-kind">${KIND[x.k] || ''}</span></a></li>`).join('')
      : `<li class="search-empty">Нічого не знайдено за запитом «${escHtml(sInput.value)}». Спробуйте інше формулювання або зателефонуйте: <a href="tel:${CFG.phoneHref}"><strong>${CFG.phone}</strong></a></li>`;
  };
  const openSearch = (q = '') => {
    if (!sDlg) return;
    openModal(sDlg);
    sInput.value = q;
    render();
    setTimeout(() => sInput.focus(), 30);
    loadIndex();
  };
  $$('[data-search-open]').forEach((b) => b.addEventListener('click', (e) => { e.preventDefault(); openSearch(b.dataset.searchOpen || ''); }));
  $$('[data-search-inline]').forEach((inp) => {
    inp.addEventListener('focus', () => loadIndex());
    const go = () => { openSearch(inp.value); inp.value = ''; };
    inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); go(); } });
    inp.addEventListener('input', () => { if (inp.value.length >= 2) go(); });
    const f = inp.closest('form'); f && f.addEventListener('submit', (e) => { e.preventDefault(); go(); });
  });
  sInput && sInput.addEventListener('input', render);
  sHints && sHints.addEventListener('click', (e) => {
    const b = e.target.closest('[data-hint]');
    if (!b) return;
    sInput.value = b.dataset.hint;
    render();
    sInput.focus();
  });
  sInput && sInput.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { e.preventDefault(); closeModal(sDlg); return; }
    const links = $$('a', sList);
    if (!links.length) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      activeIdx = (activeIdx + (e.key === 'ArrowDown' ? 1 : -1) + links.length) % links.length;
      links.forEach((l, i) => l.classList.toggle('is-active', i === activeIdx));
      links[activeIdx].scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'Enter' && activeIdx >= 0) { e.preventDefault(); location.href = links[activeIdx].href; }
  });
  document.addEventListener('keydown', (e) => {
    const tag = (e.target.tagName || '').toLowerCase();
    if (((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') || (e.key === '/' && !['input', 'textarea', 'select'].includes(tag))) {
      e.preventDefault(); openSearch();
    }
  });

  /* ---------- Copy-to-clipboard for phone (desktop nicety) ---------- */
  $$('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });
})();
