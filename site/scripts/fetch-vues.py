# Passe 25 — toutes les vues publiques de chaque produit (cdn.shopify.com, images des fiches snstore.ch), en webp 1200 px.
# Sortie : public/img/vues/<handle>/<n>.webp et src/vues.json (complété, jamais écrasé).
import json, os, urllib.request, concurrent.futures as F
c = json.load(open('data/catalog.json')); k = {p['handle'] for p in json.load(open('public/catalogue.json'))}; v = json.load(open('src/vues.json')); jobs = []; neu = {}
for p in c:
    h = p['handle']
    if h not in k or h in v or not p['images']: continue
    neu[h] = []
    for i, im in enumerate(p['images'], 1):
        f = f'img/vues/{h}/{i}.webp'; neu[h].append(f); jobs.append((im['src'] + '&width=1200&format=webp', 'public/' + f))
def hol(j):
    u, f = j
    if os.path.exists(f): return None
    os.makedirs(os.path.dirname(f), exist_ok=True)
    for _ in range(3):
        try:
            b = urllib.request.urlopen(urllib.request.Request(u, headers={'Accept': 'image/webp'}), timeout=40).read(); open(f, 'wb').write(b); return None
        except Exception as e: err = str(e)
    return f + ' ' + err
with F.ThreadPoolExecutor(6) as ex: bad = [x for x in ex.map(hol, jobs) if x]
print(len(jobs), 'photos,', len(bad), 'erreurs', bad[:5])
v.update(neu); json.dump(v, open('src/vues.json', 'w'), separators=(',', ':'))
