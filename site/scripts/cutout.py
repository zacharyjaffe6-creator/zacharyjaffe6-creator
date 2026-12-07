#!/usr/bin/env python3
"""Détourage BiRefNet par lots reprenables — UNIQUEMENT des images autorisées.

Une image n'est traitée que si, dans data/image-rights.json : confirmed_by_owner == true ET cutout_allowed == true.
Les originaux ne sont jamais modifiés : la source pleine résolution est téléchargée dans un cache hors projet,
le résultat (WebP avec canal alpha) est écrit dans public/img/cut/. Chaque image est traitée dans son propre
processus (BiRefNet ~25 s/image, mémoire limitée) et le JSON est sauvegardé après chaque image : on peut
interrompre et relancer, les images déjà faites sont sautées.

Usage : python3 scripts/cutout.py --python /chemin/venv/bin/python [--limit 12] [--dry-run]
(le venv doit contenir `rembg[cpu]`, licence MIT ; modèle birefnet-general)."""
import argparse, json, os, subprocess, sys, urllib.request
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RIGHTS = f'{ROOT}/data/image-rights.json'
CACHE = os.environ.get('CUTOUT_CACHE', '/tmp/sn-cutout-cache')
WORKER = r'''
import sys
from rembg import remove, new_session
from PIL import Image
src, dst = sys.argv[1], sys.argv[2]
out = remove(Image.open(src).convert("RGB"), session=new_session("birefnet-general"))
out.save(dst + ".tmp.webp", "WEBP", quality=88, method=6)
'''
ap = argparse.ArgumentParser(); ap.add_argument('--python', required=True); ap.add_argument('--limit', type=int, default=12); ap.add_argument('--dry-run', action='store_true')
a = ap.parse_args()
rows = json.load(open(RIGHTS))
todo = [r for r in rows if r['confirmed_by_owner'] and r['cutout_allowed'] and not (r['cutout_file'] and os.path.exists(f"{ROOT}/public/{r['cutout_file']}"))]
blocked = sum(1 for r in rows if not (r['confirmed_by_owner'] and r['cutout_allowed']))
print(f'{len(rows)} images · autorisées à traiter : {len(todo)} · bloquées (non autorisées) : {blocked} · lot : {min(len(todo), a.limit)}')
if a.dry_run or not todo: sys.exit(0)
os.makedirs(CACHE, exist_ok=True); os.makedirs(f'{ROOT}/public/img/cut', exist_ok=True)
for r in todo[:a.limit]:
    src = f"{CACHE}/{os.path.basename(r['source'])}"
    if not os.path.exists(src):
        req = urllib.request.Request(r['source'], headers={'User-Agent': 'Mozilla/5.0'})
        open(src, 'wb').write(urllib.request.urlopen(req, timeout=60).read())
    rel = 'img/cut/' + os.path.basename(r['file']).rsplit('.', 1)[0] + '.webp'; dst = f'{ROOT}/public/{rel}'
    subprocess.run([a.python, '-I', '-c', WORKER, src, dst], check=True)
    os.replace(dst + '.tmp.webp', dst)
    r['cutout_file'] = rel
    json.dump(rows, open(RIGHTS, 'w'), ensure_ascii=False, indent=1)  # sauvegarde après chaque image
    print('ok', rel, flush=True)
