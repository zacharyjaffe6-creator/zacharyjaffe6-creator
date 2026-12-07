#!/usr/bin/env python3
"""Génère src/shop.json (sections du site) depuis data/catalog.json et télécharge les photos utiles
depuis cdn.shopify.com dans public/img/p/. Noms, prix, tailles, couleurs : repris tels quels du catalogue SN Store.
Usage: python3 scripts/build-shop.py [--no-download]"""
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

def pick(pool, n, per_vendor=2):
    out, seen = [], collections.Counter()
    for p in pool:
        if seen[p['vendor']] < per_vendor: out.append(p); seen[p['vendor']] += 1
        if len(out) == n: break
    return out
sn, ve, ca, ac = by('sneakers'), by('vetements'), by('casquettes'), by('accessoires')
sel = {
 'hero': pick([p for p in ve if p['is_new']], 8, 2),
 'pin': pick([p for p in sn if p['is_new']], 5, 1),
 'arrivals': pick([p for p in av if p['is_new']], 8, 2),
 'tops': pick(ve, 8, 2),
 'caps': pick(ca, 8, 3),
 'accessories': pick(ac, 8, 3),
 'feature': [next((p for p in av if p['vendor'] == 'SN Zürich'), ac[0])],
 'look': pick([p for p in av if len(p['images']) > 2], 8, 1),
}
def item(p, section):
    imgs = p['images'][:3]
    return dict(handle=p['handle'], url=p['url'], title=p['title'], vendor=p['vendor'], type=p['type'], category=p['category'],
        price=p['price_chf'], price_max=p['price_max_chf'], compare_at=p['compare_at_chf'], options=p['options'], sizes_available=p['sizes_available'],
        variants=p['variants'], is_new=p['is_new'], on_sale=p['on_sale'], image=f"img/p/{p['handle']}-1.jpg", image2=f"img/p/{p['handle']}-2.jpg" if section == 'look' else None,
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
if '--no-download' not in sys.argv:
    for rel, src in need.items():
        dst = f'{ROOT}/public/{rel}'
        if os.path.exists(dst): continue
        os.makedirs(os.path.dirname(dst), exist_ok=True)
        req = urllib.request.Request(src.split('?')[0] + '?width=900', headers={'User-Agent': 'Mozilla/5.0'})
        open(dst, 'wb').write(urllib.request.urlopen(req, timeout=30).read())
    print('téléchargées dans public/img/p/')
