#!/usr/bin/env python3
"""Download images listed in content/_images.json and write optimized WebP files.
Usage: python3 -I tools/extract/images.py <content_dir> <cache_dir> <public_dir>
Writes <public_dir>/assets/img/*.webp (+ -480 variant) and content/_imgmeta.json (width/height)."""
import sys, os, json, subprocess, hashlib
from PIL import Image, ImageOps
CONTENT, CACHE, PUBLIC = sys.argv[1:4]
os.makedirs(CACHE, exist_ok=True)
MAXW = {'hero': 1600, 'card': 1000, 'doctor': 720, 'post': 1400, 'package': 900, 'promo': 1400,
        'gallery': 1600, 'logo': 400, 'content': 1200}
imgs = json.load(open(os.path.join(CONTENT, '_images.json'), encoding='utf8'))
meta = {}
for src, info in imgs.items():
    url = src
    fn = os.path.join(CACHE, hashlib.md5(url.encode()).hexdigest())
    if not os.path.exists(fn) or os.path.getsize(fn) == 0:
        for u in (url, info.get('fallback')):
            r = subprocess.run(['curl', '-sSL', '-m', '60', '-f', '-o', fn, u])
            if r.returncode == 0:
                break
    out = PUBLIC + info['path']
    os.makedirs(os.path.dirname(out), exist_ok=True)
    try:
        im = Image.open(fn)
        im = ImageOps.exif_transpose(im)
    except Exception as e:
        print('FAIL', url, e)
        continue
    has_alpha = im.mode in ('RGBA', 'LA', 'P')
    im = im.convert('RGBA' if has_alpha else 'RGB')
    if has_alpha:
        # drop alpha if fully opaque
        if im.getchannel('A').getextrema()[0] == 255:
            im = im.convert('RGB'); has_alpha = False
    mw = MAXW.get(info['kind'], 1200)
    if im.width > mw:
        im = im.resize((mw, round(im.height * mw / im.width)), Image.LANCZOS)
    im.save(out, 'WEBP', quality=80, method=6)
    w, h = im.size
    small = None
    if w > 640:
        sm = im.resize((480, round(h * 480 / w)), Image.LANCZOS)
        small = out[:-5] + '-480.webp'
        sm.save(small, 'WEBP', quality=78, method=6)
    meta[info['path']] = {'w': w, 'h': h, 'sm': info['path'][:-5] + '-480.webp' if small else None, 'alpha': has_alpha}
json.dump(meta, open(os.path.join(CONTENT, '_imgmeta.json'), 'w'), indent=0)
print('done', len(meta))
