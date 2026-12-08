#!/usr/bin/env python3
"""Génère src/shop.json (sections du site) depuis data/catalog.json et télécharge les photos utiles
depuis cdn.shopify.com dans public/img/p/. Noms, prix, tailles, couleurs : repris tels quels du catalogue SN Store.
Usage: python3 scripts/build-shop.py            (photos locales uniquement, aucun téléchargement)
       python3 scripts/build-shop.py --download (télécharge les photos manquantes — vérifier les droits d'abord)"""
import json, os, sys, urllib.request, collections
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
P = json.load(open(f'{ROOT}/data/catalog.json'))
CAT = {  # type de produit SN Store -> catégorie du site
 **{t: 'sneakers' for t in ['Sneakers', 'Boots', 'Loafers & Derbies', 'Sandals & Slides']},
 **{t: 'vetements' for t in ['Hoodies', 'Tees', 'Longsleeves', 'Sweatpants', 'Shorts', 'Sweatjackets', 'Jeans', 'Jackets', 'Sweaters', 'Puffers', 'Hosen']},
 'Caps & Beanies': 'casquettes', **{t: 'accessoires' for t in ['Handschuhe', 'Socken', 'Home']}}
for p in P: p['category'] = CAT[p['type']]
av = sorted([p for p in P if p['available'] and p['images']], key=lambda p: p['published_at'], reverse=True)
by = lambda c: [p for p in av if p['category'] == c]

# Sélection SANS DOUBLON entre sections : chaque produit n'apparaît qu'une fois sur le site.
# Par défaut, seuls les produits dont la photo est déjà présente dans public/img/p/ sont utilisés
# (aucun téléchargement : les droits des images sont suivis dans data/image-rights.json).
LOCAL = '--download' not in sys.argv
has = lambda h, n: os.path.exists(f'{ROOT}/public/img/p/{h}-{n}.jpg')
if LOCAL: av = [p for p in av if has(p['handle'], 1)]
used = set()
def take(cond, n, key=None):
    pool = [p for p in av if p['handle'] not in used and cond(p)]
    if key: pool.sort(key=key)
    out = pool[:n]; used.update(p['handle'] for p in out); return out
FOOT = lambda p: p['category'] == 'sneakers'
sel = {}
# 6.10 : pièce qui remplit l'image portrait (hoodie), en attendant une photo portée SN Store
sel['feature'] = take(lambda p: p['category'] == 'vetements' and 'hoodie' in p['title'].lower() and 'sp5der' in p['title'].lower(), 1)
sel['pin'] = take(FOOT, 5, key=lambda p: p['is_new'])                       # paires : d'abord les non-nouveautés
sel['arrivals'] = take(lambda p: p['is_new'], 4, key=lambda p: not FOOT(p))  # Neuheiten : uniquement des nouveautés
sel['hero'] = take(lambda p: p['category'] == 'vetements', 8, key=lambda p: not p['is_new'])
sel['caps'] = take(lambda p: p['category'] == 'casquettes', 8)
sel['accessories'] = take(lambda p: p['category'] == 'accessoires', 5)
sel['tops'] = take(lambda p: p['category'] == 'vetements', 4)
sel['look'] = take(lambda p: True, 8, key=lambda p: not has(p['handle'], 2))
def item(p, section):
    imgs = p['images'][:3]
    return dict(handle=p['handle'], url=p['url'], title=p['title'], vendor=p['vendor'], type=p['type'], category=p['category'],
        price=p['price_chf'], price_max=p['price_max_chf'], compare_at=p['compare_at_chf'], options=p['options'], sizes_available=p['sizes_available'],
        variants=p['variants'], is_new=p['is_new'], on_sale=p['on_sale'], image=f"img/p/{p['handle']}-1.jpg", image2=(f"img/p/{p['handle']}-2.jpg" if (not LOCAL or has(p['handle'], 2)) else None) if section == 'look' else None,
        _src=[i['src'] for i in imgs])
shop = {k: [item(p, k) for p in v] for k, v in sel.items()}
shop['stats'] = {c: len(by(c)) for c in ['sneakers', 'vetements', 'casquettes', 'accessoires']}
need = {}
for k, v in shop.items():
    if k == 'stats': continue
    for it in v:
        need[it['image']] = it['_src'][0]
        if it['image2']: need[it['image2']] = it['_src'][1] if len(it['_src']) > 1 else it['_src'][0]
        del it['_src']
json.dump(shop, open(f'{ROOT}/src/shop.json', 'w'), ensure_ascii=False, indent=1)
print('stats', shop['stats'], {k: len(v) for k, v in shop.items() if k != 'stats'}, 'images', len(need))
if not LOCAL:
    for rel, src in need.items():
        dst = f'{ROOT}/public/{rel}'
        if os.path.exists(dst): continue
        os.makedirs(os.path.dirname(dst), exist_ok=True)
        req = urllib.request.Request(src.split('?')[0] + '?width=900', headers={'User-Agent': 'Mozilla/5.0'})
        open(dst, 'wb').write(urllib.request.urlopen(req, timeout=30).read())
    print('téléchargées dans public/img/p/')
