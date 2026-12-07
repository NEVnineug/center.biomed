#!/usr/bin/env python3
"""
Extracts structured content from a local mirror of center.biomed.lviv.ua
(HTML pages + WP REST/AJAX JSON) into content/*.json used by the site generator.

Usage: python3 -I tools/extract/extract.py <mirror_dir> <out_content_dir>
  <mirror_dir> must contain: html/*.html, api/*.json, packets/*.json
"""
import sys, os, re, json, hashlib, copy, html as htmlmod
from bs4 import BeautifulSoup, NavigableString, Comment, Tag

MIRROR, OUT = sys.argv[1], sys.argv[2]
os.makedirs(OUT, exist_ok=True)
HOST = 'center.biomed.lviv.ua'
IMAGES = {}  # url -> local name


def load(name):
    return BeautifulSoup(open(os.path.join(MIRROR, 'html', name + '.html'), encoding='utf8'), 'html.parser')


def clean(t):
    return re.sub(r'\s+', ' ', htmlmod.unescape(t or '')).strip()


def img_local(url, kind='content'):
    """Register an image URL and return its local public path."""
    if not url or url.startswith('data:'):
        return None
    url = url.strip()
    if url.startswith('//'):
        url = 'https:' + url
    url = url.replace('www.center.uzdbiomed.com.ua', HOST)
    if HOST not in url and 'googleusercontent' not in url:
        return None
    # prefer the original over WP size variants (e.g. -768x432)
    base = url.split('?')[0]
    m = re.match(r'(.*)-\d{2,4}x\d{2,4}(\.\w+)$', base)
    if m and 'uploads' in base:
        base_full = m.group(1) + m.group(2)
    else:
        base_full = base
    if base_full in IMAGES:
        return IMAGES[base_full]['path']
    stem = os.path.splitext(os.path.basename(base_full))[0]
    stem = re.sub(r'[^a-zA-Z0-9]+', '-', stem).strip('-').lower()[:40] or 'img'
    h = hashlib.md5(base_full.encode()).hexdigest()[:6]
    path = f'/assets/img/{stem}-{h}.webp'
    IMAGES[base_full] = {'path': path, 'fallback': base, 'kind': kind}
    return path


def local_href(href):
    if not href:
        return None
    href = href.strip()
    if href.startswith('javascript') or href in ('#', ''):
        return None
    m = re.match(r'https?://(www\.)?center\.biomed\.lviv\.ua(/.*)?$', href)
    if m:
        p = m.group(2) or '/'
        p = p.split('#')[0]
        if not p.endswith('/') and '.' not in p.split('/')[-1]:
            p += '/'
        return p
    return href


BLOCK = {'h2', 'h3', 'h4', 'p', 'ul', 'ol', 'table', 'blockquote', 'figure', 'div', 'section'}
KEEP = {'h2', 'h3', 'h4', 'p', 'ul', 'ol', 'li', 'strong', 'em', 'a', 'br', 'table', 'thead', 'tbody',
        'tr', 'th', 'td', 'img', 'blockquote'}


def sanitize(node):
    """Return clean semantic HTML for a node (copy)."""
    if isinstance(node, NavigableString):
        t = clean(str(node))
        return f'<p>{htmlmod.escape(t)}</p>' if t else ''
    if node.name == 'img':
        w = BeautifulSoup('<div></div>', 'html.parser').div
        w.append(copy.copy(node))
        return sanitize(w)
    n = copy.copy(node)
    for c in n.find_all(string=lambda s: isinstance(s, Comment)):
        c.extract()
    for t in n.find_all(['script', 'style', 'svg', 'button', 'form', 'input', 'iframe', 'noscript', 'select', 'textarea']):
        t.decompose()
    # tag renames
    for t in n.find_all(['h1']):
        t.name = 'h2'
    for t in n.find_all(['h5', 'h6']):
        t.name = 'h4'
    for t in n.find_all('b'):
        t.name = 'strong'
    for t in n.find_all('i'):
        t.name = 'em'
    # p containing blocks -> unwrap
    for p in n.find_all('p'):
        if p.find(['div', 'h2', 'h3', 'h4', 'ul', 'ol', 'table', 'p']):
            p.unwrap()
    # images
    for im in n.find_all('img'):
        src = im.get('data-src') or im.get('src')
        lp = img_local(src)
        alt = clean(im.get('alt', ''))
        if re.search(r'№\s*\d+$', alt):
            alt = ''
        if not lp or re.search(r'/themes/biomed/img/(arr|icon|mob|butplus|iconbtn)', src or ''):
            im.decompose()
            continue
        im.attrs = {'src': lp, 'alt': alt}
    # links
    for a in n.find_all('a'):
        h = local_href(a.get('href'))
        if not h:
            a.unwrap()
            continue
        a.attrs = {'href': h}
    # unwrap unknown
    changed = True
    while changed:
        changed = False
        for t in n.find_all(True):
            if t.name not in KEEP:
                t.unwrap()
                changed = True
                break
    # strip attributes
    for t in n.find_all(True):
        if t.name == 'a':
            continue
        if t.name == 'img':
            continue
        if t.name in ('td', 'th'):
            t.attrs = {k: v for k, v in t.attrs.items() if k in ('colspan', 'rowspan')}
        else:
            t.attrs = {}
    if n.name not in KEEP:
        inner = ''.join(str(c) for c in n.contents)
    else:
        if n.name == 'img':
            return str(n)
        n.attrs = {k: v for k, v in n.attrs.items() if n.name == 'a' and k == 'href'}
        inner = str(n)
    return tidy(inner)


def tidy(h):
    s = BeautifulSoup(h, 'html.parser')
    # wrap loose top-level text
    out = []
    buf = []

    def flush():
        if buf:
            t = ''.join(buf).strip()
            if clean(BeautifulSoup(t, 'html.parser').get_text()):
                out.append(f'<p>{t}</p>')
            buf.clear()
    for c in list(s.contents):
        if isinstance(c, NavigableString) or (isinstance(c, Tag) and c.name in ('strong', 'em', 'a', 'br')):
            buf.append(str(c))
        else:
            flush()
            out.append(str(c))
    flush()
    s = BeautifulSoup(''.join(out), 'html.parser')
    for t in s.find_all(['p', 'li', 'h2', 'h3', 'h4', 'strong', 'em']):
        if not clean(t.get_text()) and not t.find('img'):
            t.decompose()
    for li in s.find_all('li'):
        for p in li.find_all('p'):
            p.unwrap()
    for br in s.find_all('br'):
        # trailing br in headings / paragraphs
        if br.parent and br.parent.name in ('h2', 'h3', 'h4') or not br.next_sibling:
            br.decompose()
    # strip strong wrapping full headings
    for hd in s.find_all(['h2', 'h3', 'h4']):
        for st in hd.find_all('strong'):
            st.unwrap()
    res = str(s)
    res = re.sub(r'\s+', ' ', res)
    res = re.sub(r'>\s+<', '><', res)
    res = res.replace('<p> ', '<p>').replace(' </p>', '</p>')
    return res.strip()


def meta(s):
    title = clean(s.title.get_text()) if s.title else ''
    md = s.find('meta', attrs={'name': 'description'})
    return title, clean(md['content']) if md and md.has_attr('content') else ''


def hero(s):
    h1 = s.find('h1')
    h = {'h1': clean(h1.get_text()) if h1 else ''}
    c = h1.find_parent(class_='consult') if h1 else None
    if c:
        im = c.select_one('.consult__right img')
        if im and 'themes/biomed/img/poslugy1' not in im.get('src', ''):
            h['image'] = img_local(im.get('src'), 'hero')
    return h


# -------------------------------------------------- DOCTORS
def parse_doctors():
    s = load('fakhyvtsy')
    filters = []
    for b in s.select('.filter-button'):
        f = b.get('data-filter')
        if f and f != 'all':
            filters.append({'id': f, 'label': clean(b.get_text())})
    docs = []
    for i, box in enumerate(s.select('.spec_box')):
        a = box.select_one('a.spec_button_details')
        slug = a['href'].rstrip('/').split('/')[-1]
        cats = [c for c in box.get('class', []) if c != 'spec_box']
        im = box.select_one('img.spec_image')
        d = {
            'slug': slug,
            'order': i,
            'name': clean(box.select_one('.spec_fio').get_text()),
            'title': clean(box.select_one('.spec_jtitle').get_text()) if box.select_one('.spec_jtitle') else '',
            'role': clean(box.select_one('.spec_jdesc').get_text()) if box.select_one('.spec_jdesc') else '',
            'badge': clean(box.select_one('.mark_text').get_text()) if box.select_one('.mark_text') else '',
            'cats': cats,
            'photo': img_local(im.get('src'), 'doctor') if im else None,
        }
        # detail page
        try:
            p = load('specialists__' + slug)
        except FileNotFoundError:
            p = None
        if p:
            d['meta_title'], d['meta_desc'] = meta(p)
            pg = p.select_one('.single-specialist-page')
            if pg:
                im2 = pg.select_one('img.single-spec__image')
                if im2:
                    d['photo_large'] = img_local(im2.get('src'), 'doctor')
                op = pg.select_one('.single-spec__pop-opis')
                d['summary'] = sanitize(op) if op else ''
                bl = pg.select_one('.single-spec__bullets')
                d['bullets'] = [clean(li.get_text(' ')) for li in bl.find_all('li')] if bl else []
                jt = pg.select_one('.single-spec__jtitle')
                if jt and clean(jt.get_text()):
                    d['title'] = clean(jt.get_text())
                jd = pg.select_one('.single-spec__jdesc')
                if jd and clean(jd.get_text()):
                    d['role'] = clean(jd.get_text())
                d['sections'] = []
                for acc in pg.select('.fah-accordion'):
                    hd = acc.select_one('.accordion-header')
                    ct = acc.select_one('.fah-accordion-content')
                    if not hd or not ct:
                        continue
                    html = sanitize(ct)
                    if clean(BeautifulSoup(html, 'html.parser').get_text()):
                        d['sections'].append({'title': clean(hd.get_text()).rstrip(':'), 'html': html})
        docs.append(d)
    return {'filters': filters, 'doctors': docs}


# -------------------------------------------------- PRICES
def parse_price_rows(container):
    rows = []
    for r in container.select('.cin-accordion-row, .solo-accordion-row-cin'):
        name = r.select_one('.procedure-name')
        price = r.select_one('.procedure-price')
        if name is None:
            spans = [x for x in r.find_all(['span', 'div'], recursive=False)]
            txt = [clean(x.get_text()) for x in spans]
            if len(txt) >= 2 and txt[0] != 'Назва послуги':
                rows.append({'name': txt[0], 'price': txt[-1]})
            continue
        rows.append({'name': clean(name.get_text()), 'price': clean(price.get_text()) if price else ''})
    return rows


def parse_prices():
    s = load('tsiny')
    cats = []
    for acc in s.select('.ciny_container > .cin-accordion'):
        cid = [c for c in acc.get('class', []) if c != 'cin-accordion']
        title = clean(acc.select_one('.cin-accordion-header h2').get_text())
        groups = []
        for sg in acc.select('.price-subgroup'):
            h3 = sg.select_one('h3')
            groups.append({'title': clean(h3.get_text()) if h3 else title, 'rows': parse_price_rows(sg)})
        cats.append({'id': re.sub(r'^\d+-', '', cid[0]) if cid else title, 'title': title, 'groups': groups})
    t, d = meta(s)
    return {'meta_title': t, 'meta_desc': d, 'categories': cats}


def parse_lab():
    s = load('poslugi__laboratorna-diahnostyka')
    groups = []
    for acc in s.select('.ciny_container > .cin-accordion'):
        hd = acc.find(['h2', 'h3'])
        title = clean(hd.get_text()) if hd else ''
        note = ''
        m = re.match(r'(.*?)\s*\((.*)\)\s*$', title)
        if m:
            title, note = m.group(1), m.group(2)
        groups.append({'title': title, 'note': note, 'rows': parse_price_rows(acc)})
    t, d = meta(s)
    return {'meta_title': t, 'meta_desc': d, 'hero': hero(s), 'groups': groups}


# -------------------------------------------------- PACKAGES
def parse_packages():
    s = load('paketni-propozytsii')
    filters = [{'id': b.get('data-filter'), 'label': clean(b.get_text())} for b in s.select('.filter-button') if b.get('data-filter')]
    items = []
    for box in s.select('.pack_box'):
        pid = box.get('data-packet-id')
        cat = [c for c in box.get('class', []) if c != 'pack_box']
        det = {}
        fp = os.path.join(MIRROR, 'packets', f'{pid}.json')
        if os.path.exists(fp):
            try:
                det = json.load(open(fp, encoding='utf8'))
            except Exception:
                det = {}
        im = (det.get('image') or {}).get('url') if isinstance(det.get('image'), dict) else None
        if not im:
            im0 = box.select_one('img.pack_image')
            im = im0.get('src') if im0 else None
        items.append({
            'id': pid,
            'name': clean(det.get('nazva') or box.select_one('.pack_nazva').get_text()),
            'cat': cat[0] if cat else '',
            'price': clean(det.get('pack_cina_akc') or box.select_one('.pack_cina_akc').get_text()),
            'price_old': clean(det.get('pack_cina_povn') or ''),
            'desc': clean(det.get('description') or ''),
            'bullets': [clean(b) for b in (det.get('bullets') or []) if clean(b)],
            'image': img_local(im, 'package'),
        })
    t, d = meta(s)
    h2 = s.select_one('.pack_title')
    return {'meta_title': t, 'meta_desc': d, 'title': clean(h2.get_text()) if h2 else '', 'filters': filters, 'items': items}


# -------------------------------------------------- SERVICE PAGES
STRUCT = [
    ('prices', '.prices-from-cpt'),
    ('doctors', '.fah-page:not(.pack_page) .spec_box, .spec_container.fah-page'),
    ('faq', '.faq__block'),
    ('packages', '.pakety_na_poslugah'),
]


def service_page(name):
    s = load(name)
    title, desc = meta(s)
    hr = hero(s)
    w = s.select_one('.wrapper')
    for t in w.select('header, footer, .compact-header, script, style, noscript, .modal-prop, [id^=appointmentModal], .modal-fah-p'):
        t.decompose()
    page = {'slug': name, 'meta_title': title, 'meta_desc': desc, 'hero': hr, 'blocks': []}
    blocks = page['blocks']
    buf = []

    def flush():
        if buf:
            h = tidy(''.join(buf))
            if clean(BeautifulSoup(h, 'html.parser').get_text()) or '<img' in h:
                blocks.append({'type': 'html', 'html': h})
            buf.clear()

    def is_cta_only(el):
        return clean(el.get_text()) in ('Записатись на прийом', 'Записатися на прийом', 'Записатись', 'Записатися', 'Детальніше')

    def walk(el):
        for c in list(el.children):
            if isinstance(c, Comment):
                continue
            if isinstance(c, NavigableString):
                if clean(str(c)) and el.name not in ('div', 'section', 'main'):
                    buf.append(htmlmod.escape(clean(str(c))))
                continue
            cls = ' '.join(c.get('class', []))
            if 'consult' in cls.split() or c.get('id') == 'breadcrumbs':
                continue
            if c.name == 'h2' and 'spec_title' in cls and clean(c.get_text()) in ('Лікарі напрямку', 'Відгуки'):
                continue  # rendered by structured blocks
            if 'ask' in cls.split() or 'inshi-poslugy' in cls or 'modal' in cls:
                continue
            if 'prices-from-cpt' in cls or 'solo-accordion' in cls.split() or 'cin-accordion' in cls.split():
                flush()
                hd = c.select_one('.solo-accordion-header h2')
                blocks.append({'type': 'prices', 'title': clean(hd.get_text()) if hd else 'Ціни', 'rows': parse_price_rows(c)})
                continue
            if 'spec_container' in cls and c.select('.spec_box'):
                flush()
                slugs = [a['href'].rstrip('/').split('/')[-1] for a in c.select('a.spec_button_details')]
                blocks.append({'type': 'doctors', 'slugs': slugs})
                continue
            if 'faq__block' in cls:
                flush()
                hd = c.select_one('.spec_title')
                items = []
                for it in c.select('.faq-item'):
                    q = it.find('span')
                    a = it.select_one('.faq-answer')
                    items.append({'q': clean(q.get_text()) if q else '', 'a': sanitize(a) if a else ''})
                blocks.append({'type': 'faq', 'title': clean(hd.get_text()) if hd else 'Питання та відповіді', 'items': items})
                continue
            if 'pakety_na_poslugah' in cls:
                flush()
                blocks.append({'type': 'packages', 'ids': [b.get('data-packet-id') for b in c.select('.pack_box')]})
                continue
            if c.select_one('.ti-widget') or 'ti-widget' in cls or (c.name == 'p' and 'На основі' in c.get_text() and 'відгук' in c.get_text()):
                continue
            if c.name in ('h2',) and 'Корисна інформація' in c.get_text():
                flush()
                continue
            if 'news' in cls.split() or 'stat_container' in cls or c.select_one('.news-item, .stat_box'):
                slugs = []
                for a in c.select('a'):
                    h = local_href(a.get('href'))
                    if h and h.count('/') == 2 and h not in slugs:
                        slugs.append(h.strip('/'))
                if slugs:
                    flush()
                    blocks.append({'type': 'articles', 'slugs': slugs})
                    continue
            if c.name in ('h2', 'h3', 'h4', 'p', 'ul', 'ol', 'table', 'blockquote', 'img'):
                if c.name == 'p' and is_cta_only(c):
                    continue
                if c.name == 'h2' and clean(c.get_text()).startswith('Локації'):
                    flush()
                    blocks.append({'type': 'locations', 'title': clean(c.get_text())})
                    # skip following siblings handled as global
                    continue
                if c.name == 'p' and re.search(r'Драгана, 4Б та 9\s+0 800', clean(c.get_text())):
                    continue
                if c.name == 'p' and c.find(['div', 'h2', 'h3', 'ul', 'ol', 'p']):
                    walk(c)
                    continue
                if c.name == 'a':
                    continue
                buf.append(sanitize(c))
                continue
            if c.name in ('a', 'button'):
                continue
            walk(c)

    walk(w)
    flush()
    # merge adjacent html blocks
    merged = []
    for b in blocks:
        if merged and b['type'] == 'html' and merged[-1]['type'] == 'html':
            merged[-1]['html'] += b['html']
        else:
            merged.append(b)
    if hr.get('image'):
        for b in merged:
            if b['type'] == 'html':
                b['html'] = re.sub(r'<img [^>]*src="%s"[^>]*/?>' % re.escape(hr['image']), '', b['html'])
    page['blocks'] = [b for b in merged if b['type'] != 'html' or clean(BeautifulSoup(b['html'], 'html.parser').get_text()) or '<img' in b['html']]
    # links to external forms (e.g. declaration)
    ext = []
    for a in s.select('.wrapper a[href^="https://docs.google.com"]'):
        ext.append({'label': clean(a.get_text()), 'href': a['href']})
    if ext:
        page['external_ctas'] = ext
    return page


SERVICE_PAGES = [
    'hinekolohiya', 'dytyachyy-nevroloh', 'informatsiyna-medytsyna', 'simeyna-medytsyna-u-biomed', 'terapiya',
    'vaktsynatsiia-u-biomed', 'khirurhiia', 'ortopediia-ta-travmatolohiia', 'konsultatsiia-psykholoha',
]


def all_service_pages():
    names = [f[:-5] for f in os.listdir(os.path.join(MIRROR, 'html')) if f.startswith('poslugi__') and f.endswith('.html')]
    names = [n for n in names if n not in ('poslugi__diahnostyka', 'poslugi__laboratorna-diahnostyka')]
    return sorted(names) + SERVICE_PAGES


# -------------------------------------------------- POSTS
def parse_posts():
    d = json.load(open(os.path.join(MIRROR, 'api', 'posts.json'), encoding='utf8'))
    posts = []
    for x in d:
        slug = x['slug']
        fm = None
        try:
            fm = x['_embedded']['wp:featuredmedia'][0]['source_url']
        except Exception:
            pass
        page = None
        try:
            page = load(slug)
        except FileNotFoundError:
            pass
        mt, md = meta(page) if page else (clean(x['title']['rendered']), '')
        body = BeautifulSoup(x['content']['rendered'], 'html.parser')
        html = sanitize(body.div if False else body)
        excerpt = clean(BeautifulSoup(x.get('excerpt', {}).get('rendered', ''), 'html.parser').get_text())
        excerpt = re.sub(r'\s*\[…\]|\s*\[&hellip;\]', '…', excerpt)
        title = clean(x['title']['rendered'])
        if title.isupper():
            title = title.capitalize()
        posts.append({
            'slug': slug, 'title': title, 'date': x['date'][:10], 'modified': x['modified'][:10],
            'meta_title': mt, 'meta_desc': md, 'image': img_local(fm, 'post') if fm else None,
            'excerpt': excerpt, 'html': html, 'is_policy': slug == 'polityka-konfidentsiynosti',
        })
    return posts


# -------------------------------------------------- REVIEWS
def parse_reviews():
    s = load('vidhuky')
    w = s.select_one('.wrapper')
    rating, count = None, None
    txt = clean(w.get_text(' '))
    m = re.search(r'(\d[.,]\d)\s+На основі\s+(\d+)\s+відгук', txt)
    if m:
        rating, count = m.group(1).replace(',', '.'), int(m.group(2))
    reviews = []
    for box in w.select('.grw-review'):
        a = box.select_one('.wp-google-name')
        tm = box.select_one('.wp-google-time')
        fb = box.select_one('.wp-google-feedback')
        st = box.select_one('.rpi-stars')
        rating_m = re.search(r'--rating:\s*([\d.]+)', st.get('style', '')) if st else None
        text = clean(fb.get_text(' ')) if fb else ''
        text = re.sub(r'\s*(Читати далі|Read more|Згорнути|Hide|ще|більше)\s*$', '', text)
        name = clean(a.get_text()) if a else ''
        ts = int(tm.get('data-time')) if tm and tm.get('data-time', '').isdigit() else None
        if name and text and all(r['name'] != name for r in reviews):
            reviews.append({'name': name, 'ts': ts, 'stars': float(rating_m.group(1)) if rating_m else 5, 'text': text})
    h2 = w.find('h2')
    intro = w.find('h2').find_next('p') if h2 else None
    t, d = meta(s)
    return {'meta_title': t, 'meta_desc': d, 'rating': rating, 'count': count,
            'title': clean(h2.get_text()) if h2 else '', 'intro': clean(intro.get_text()) if intro else '',
            'maps_url': 'https://maps.google.com/?cid=3113840442838255890', 'reviews': reviews}


# -------------------------------------------------- PROMOS
def parse_promos():
    s = load('aktsii')
    t, d = meta(s)
    promos = []
    seen = set()
    for box in s.select('.akc-box'):
        h2 = box.find('h2')
        a = box.select_one('.akc-cina a, a[href*="/akcii/"]')
        if not h2 or not a:
            continue
        slug = a['href'].rstrip('/').split('/')[-1]
        if slug in seen:
            continue
        seen.add(slug)
        im = box.select_one('img.akc-image')
        utp = box.select_one('.akc-utp')
        cina = box.select_one('.akc-cina span')
        desc = box.select_one('.akc-desc-small') or box.select_one('.akc-text')
        p = load('akcii__' + slug)
        pt, pd = meta(p)
        pw = p.select_one('.wrapper')
        for x in pw.select('header, footer, .compact-header, script, style, .modal-prop, [id^=appointmentModal]'):
            x.decompose()
        body = None
        for cand in pw.select('.akc-single-content, .single-akc, .akc-content, .all_page'):
            body = cand
            break
        promos.append({
            'slug': slug, 'title': clean(h2.get_text()), 'image': img_local(im.get('src'), 'promo') if im else None,
            'utp': clean(utp.get_text()) if utp else '', 'badge': clean(cina.get_text()) if cina else '',
            'desc_html': sanitize(desc) if desc else '', 'meta_title': pt, 'meta_desc': pd,
            'page_html': sanitize(body) if body else '', 'h1': clean(p.find('h1').get_text()) if p.find('h1') else clean(h2.get_text()),
        })
    return {'meta_title': t, 'meta_desc': d, 'items': promos}


# -------------------------------------------------- SIMPLE PAGES
def generic_page(name):
    s = load(name)
    t, d = meta(s)
    hr = hero(s)
    w = s.select_one('.wrapper')
    for x in w.select('header, footer, .compact-header, script, style, .modal-prop, [id^=appointmentModal], .ask, form'):
        x.decompose()
    return {'slug': name, 'meta_title': t, 'meta_desc': d, 'hero': hr, 'html': sanitize(w)}


def parse_services_hub():
    s = load('poslugi')
    t, d = meta(s)
    items = []
    for a in s.select('.posl_container a.posl_link'):
        nm = a.select_one('.posl_name')
        ds = a.select_one('.posl_desc, p')
        im = a.find('img')
        items.append({'href': local_href(a.get('href')), 'name': clean(nm.get_text()) if nm else clean(a.get_text()),
                      'desc': clean(ds.get_text()) if ds else '', 'image': img_local(im.get('src'), 'card') if im else None})
    # other services list from a service page (full list of 15)
    s2 = load('poslugi__kardiolohiia')
    others = []
    for a in s2.select('.inshi-poslugy a.posl_link'):
        im = a.find('img')
        others.append({'href': local_href(a.get('href')), 'name': clean(a.get_text()),
                       'image': img_local(im.get('src'), 'card') if im else None})
    return {'meta_title': t, 'meta_desc': d, 'items': items, 'others': others}


def parse_diagnostics():
    s = load('poslugi__diahnostyka')
    t, d = meta(s)
    hr = hero(s)
    w = s.select_one('.wrapper')
    for x in w.select('header, footer, .compact-header, script, style'):
        x.decompose()
    items = []
    for acc in w.select('.solo-accordion'):
        hd = acc.select_one('.solo-accordion-header')
        name = clean(hd.get_text()) if hd else ''
        name = re.sub(r'\s*Записатись\s*$', '', name)
        ct = acc.select_one('.solo-accordion-content') or acc
        im = None
        for i in ct.find_all('img'):
            if 'uploads' in i.get('src', ''):
                im = i
                break
        icon = hd.find('img') if hd else None
        price = ''
        for p in ct.find_all(['p', 'span', 'div']):
            tx = clean(p.get_text())
            if tx.startswith('Вартість') and len(tx) < 120:
                price = tx.split(':', 1)[-1].strip()
                p.decompose()
                break
        for b in ct.find_all(['button', 'a'], string=re.compile('Записатись')):
            b.decompose()
        html = sanitize(ct)
        if im:
            html = re.sub(r'<img [^>]*>', '', html, count=1) if False else html
        h3 = ct.find('h3')
        if not price and not im:
            continue
        if name.isupper():
            name = re.sub(r'\(([^)]+)\)', lambda m: '(' + m.group(1).upper() + ')', name.capitalize())
        html = re.sub(r'^<img [^>]*/?>', '', html)
        items.append({'name': name, 'headline': clean(h3.get_text()) if h3 else '',
                      'price': price, 'html': html, 'image': img_local(im.get('src'), 'card') if im else None})
    links = []
    for a in w.select('a'):
        h = local_href(a.get('href'))
        hd = a.find_previous('h2')
        if h and h.startswith('/') and clean(a.get_text()) == 'Детальніше' and hd:
            links.append({'href': h, 'name': clean(hd.get_text())})
    return {'meta_title': t, 'meta_desc': d, 'hero': hr, 'links': links, 'items': items}


def parse_home():
    s = load('home')
    t, d = meta(s)
    slides = []
    for sl in s.select('.consult .consult-wrapper, .consult > div'):
        h2 = sl.find('h2')
        if not h2:
            continue
        p = h2.find_next('p')
        im = None
        for i in sl.find_all('img'):
            src = i.get('src', '')
            if 'uploads' in src:
                im = src
        more = None
        for a in sl.select('a.shad__btn'):
            if local_href(a.get('href')):
                more = local_href(a.get('href'))
        if any(x['title'] == clean(h2.get_text()) for x in slides):
            continue
        slides.append({'title': clean(h2.get_text()), 'text': clean(p.get_text()) if p else '',
                       'image': img_local(im, 'hero') if im else None, 'href': more})
    deps = []
    for li in s.select('.dep li, .dep .dpbl'):
        pass
    for h3 in s.select('.dep h3'):
        box = h3.parent
        p = h3.find_next('p')
        im = box.find('img') or h3.find_previous('img')
        deps.append({'title': clean(h3.get_text()), 'text': clean(p.get_text()) if p else '',
                     'image': img_local(im.get('src'), 'card') if im else None})
    diag = [clean(li.get_text()) for li in s.select('.diagn ul li')]
    spec = []
    for it in s.select('.spec__block .spec-item'):
        q = it.find('span')
        a = it.select_one('.spec-item-txt')
        spec.append({'q': clean(q.get_text()) if q else '', 'a': sanitize(a) if a else ''})
    conditions = []
    for x in json.load(open(os.path.join(MIRROR, 'api', 'acc_main.json'), encoding='utf8')):
        conditions.append({'title': clean(x['title']['rendered']).rstrip(':'), 'html': sanitize(BeautifulSoup(x['content']['rendered'], 'html.parser'))})
    medc = s.select_one('.medcentr')
    medtext = ''
    if medc:
        h2 = medc.find('h2')
        p = h2.find_next('p') if h2 else None
        medtext = clean(p.get_text()) if p else ''
    info = []
    for cls in ('.info_bl1', '.info_bl2'):
        b = s.select_one(cls)
        if b:
            h2 = b.find(['h2', 'h3'])
            p = b.find('p')
            a = b.find('a')
            im = b.find('img', src=re.compile('inf'))
            info.append({'title': clean(h2.get_text()) if h2 else '', 'text': clean(p.get_text()) if p else '',
                         'href': local_href(a.get('href')) if a else None, 'image': img_local(im.get('src'), 'card') if im else None})
    partners = [img_local(i.get('src'), 'logo') for i in s.select('.partners-logo img')]
    partners = list(dict.fromkeys([p for p in partners if p]))
    return {'meta_title': t, 'meta_desc': d, 'slides': slides, 'departments': deps, 'diagnostics': diag,
            'directions': spec, 'conditions': conditions, 'about_text': medtext, 'info': info,
            'video': 'B9oGkLfS2Uw', 'video_poster': img_local('https://center.biomed.lviv.ua/wp-content/themes/biomed/img/medvid.png', 'hero'),
            'partners': partners}


def parse_about():
    s = load('pro-nas')
    t, d = meta(s)
    hr = hero(s)
    w = s.select_one('.wrapper')
    gallery = []
    for im in w.select('img'):
        src = im.get('src', '')
        if 'uploads/2023/06/6' in src or 'uploads/2023/06/7' in src or 'image-117' in src:
            lp = img_local(src, 'gallery')
            if lp and lp not in gallery:
                gallery.append(lp)
    for x in w.select('header, footer, .compact-header, script, style'):
        x.decompose()
    return {'meta_title': t, 'meta_desc': d, 'hero': hr, 'html': sanitize(w), 'gallery': gallery}


def parse_vacancies():
    s = load('vakansii')
    t, d = meta(s)
    w = s.select_one('.wrapper')
    for x in w.select('header, footer, .compact-header, script, style, form, .modal, [class*=popup]'):
        x.decompose()
    im = w.find('img')
    return {'meta_title': t, 'meta_desc': d, 'image': img_local(im.get('src'), 'hero') if im else None, 'html': sanitize(w)}


def parse_simple_meta(name):
    s = load(name)
    t, d = meta(s)
    return {'meta_title': t, 'meta_desc': d, 'hero': hero(s)}


def parse_nav():
    s = load('home')
    groups = []
    for g in s.select('#mob-drawer .submenu_pk__group, #mob-drawer [class*=submenu_pk__group]:not([class*=title])'):
        pass
    # Use drawer structure: group title + links
    drawer = s.select_one('#mob-drawer')
    for t in drawer.select('.submenu_pk__group-title'):
        title = clean(t.get_text()).rstrip('›').strip()
        links = []
        if t.name == 'a' or t.find('a') or 'submenu_pk__group-title--link' in t.get('class', []):
            a = t if t.name == 'a' else (t.find('a') or t.find_parent('a'))
            if a is not None and a.get('href'):
                groups.append({'title': title, 'href': local_href(a['href']), 'links': []})
                continue
        cont = t.find_next_sibling()
        if cont:
            for a in cont.find_all('a'):
                h = local_href(a.get('href'))
                if h:
                    links.append({'title': clean(a.get_text()), 'href': h})
        groups.append({'title': title, 'href': None, 'links': links})
    return groups


def main():
    data = {}
    data['doctors'] = parse_doctors()
    data['prices'] = parse_prices()
    data['lab'] = parse_lab()
    data['packages'] = parse_packages()
    data['services'] = [service_page(n) for n in all_service_pages()]
    data['posts'] = parse_posts()
    data['reviews'] = parse_reviews()
    data['promos'] = parse_promos()
    data['services_hub'] = parse_services_hub()
    data['diagnostics'] = parse_diagnostics()
    data['home'] = parse_home()
    data['about'] = parse_about()
    data['vacancies'] = parse_vacancies()
    data['contacts'] = parse_simple_meta('contacts')
    data['symptom'] = parse_simple_meta('symptom-cheker')
    data['blog'] = parse_simple_meta('novyny')
    data['menu_groups'] = parse_nav()
    for k, v in data.items():
        json.dump(v, open(os.path.join(OUT, f'{k}.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=1)
    json.dump(IMAGES, open(os.path.join(OUT, '_images.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=1)
    print('images:', len(IMAGES))
    for k, v in data.items():
        print(k, len(v) if isinstance(v, list) else list(v.keys())[:8])


if __name__ == '__main__':
    main()
