#!/usr/bin/env python3
"""Catalogue complet du site : public/catalogue.json + images optimisées (WebP 1200 px et vignettes 400 px) dans public/img/c/.
Source : JSON public de la boutique (https://snstore.ch/products.json, lu comme un visiteur) enregistré dans data/catalog.json.
Reprenable : les images déjà présentes sont sautées. Les originaux ne sont pas modifiés (dérivés dans img/c/).
Usage : python3 scripts/build-catalogue.py [--no-download]"""
import ast, json, os, subprocess, sys, tempfile, urllib.request
from concurrent.futures import ThreadPoolExecutor
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
P = json.load(open(f'{ROOT}/data/catalog.json'))
CAT = {**{t: 'sneakers' for t in ['Sneakers', 'Boots', 'Loafers & Derbies', 'Sandals & Slides']},
       **{t: 'vetements' for t in ['Hoodies', 'Tees', 'Longsleeves', 'Sweatpants', 'Shorts', 'Sweatjackets', 'Jeans', 'Jackets', 'Sweaters', 'Puffers', 'Hosen']},
       'Caps & Beanies': 'casquettes', **{t: 'accessoires' for t in ['Handschuhe', 'Socken', 'Home']}}
lit = lambda v: ast.literal_eval(v) if isinstance(v, str) and v[:1] in '[{' else v
yes = lambda v: v is True or v == 'True'
num = lambda v: None if v in (None, '', 'None') else float(v)
os.makedirs(f'{ROOT}/public/img/c/t', exist_ok=True)
def fetch(p):
    h = p['handle']; big, th = f'{ROOT}/public/img/c/{h}.webp', f'{ROOT}/public/img/c/t/{h}.webp'
    if os.path.exists(big) and os.path.exists(th): return True
    imgs = lit(p['images']);
    if not imgs or '--no-download' in sys.argv: return False
    try:
        req = urllib.request.Request(imgs[0]['src'].split('?')[0] + '?width=1200', headers={'User-Agent': 'Mozilla/5.0'})
        with tempfile.NamedTemporaryFile(suffix='.img', delete=False) as f: f.write(urllib.request.urlopen(req, timeout=30).read()); tmp = f.name
        subprocess.run(['cwebp', '-quiet', '-q', '78', tmp, '-o', big], check=True)
        subprocess.run(['cwebp', '-quiet', '-q', '72', '-resize', '400', '0', tmp, '-o', th], check=True); os.unlink(tmp); return True
    except Exception as e:
        print('KO', h, str(e)[:80], flush=True); return False
with ThreadPoolExecutor(5) as ex: got = list(ex.map(fetch, P))
out = []
for p, ok in zip(P, got):
    if not ok or not yes(p['available']): continue
    out.append({'handle': p['handle'], 'url': p['url'], 'title': p['title'], 'vendor': p['vendor'], 'type': p['type'], 'category': CAT.get(p['type'], 'accessoires'),
                'price': num(p['price_chf']), 'price_max': num(p['price_max_chf']), 'compare_at': num(p['compare_at_chf']) if p['compare_at_chf'] and float(p['compare_at_chf']) > float(p['price_chf']) else None, 'options': lit(p['options']), 'sizes_available': lit(p['sizes_available']),
                'is_new': yes(p['is_new']), 'on_sale': yes(p['on_sale']) and float(p['compare_at_chf'] or 0) > float(p['price_chf']), 'published_at': p['published_at'], 'image': f"img/c/{p['handle']}.webp", 'thumb': f"img/c/t/{p['handle']}.webp", 'n_images': len(lit(p['images']))})
out.sort(key=lambda x: (not x['is_new'], x['published_at']), reverse=False); out.sort(key=lambda x: x['published_at'], reverse=True); out.sort(key=lambda x: not x['is_new'])
json.dump(out, open(f'{ROOT}/public/catalogue.json', 'w'), ensure_ascii=False, separators=(',', ':'))
import collections; print(len(out), 'produits', dict(collections.Counter(x['category'] for x in out)), flush=True)
