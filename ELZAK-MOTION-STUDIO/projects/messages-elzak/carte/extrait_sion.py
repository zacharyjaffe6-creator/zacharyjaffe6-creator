# Rues, bâtiments, parcs du centre de Sion — OpenStreetMap via Overture Maps (release 2026-11-18.0,
# miroir AWS officiel, lecture anonyme). © OpenStreetMap contributors, ODbL.
import json, sys, pyarrow.dataset as ds, pyarrow.compute as pc
from pyarrow import fs
from shapely import wkb
from shapely.geometry import mapping, box
S3 = fs.S3FileSystem(anonymous=True, region='us-west-2')
R = 'overturemaps-us-west-2/release/2026-11-18.0'
B = (7.348, 46.226, 7.372, 46.240); BOX = box(*B)
def lire(chemin, filtre, colonnes, f):
    d = ds.dataset(f'{R}/{chemin}', filesystem=S3, format='parquet')
    flt = (pc.field(('bbox', 'xmin')) < B[2]) & (pc.field(('bbox', 'xmax')) > B[0]) & (pc.field(('bbox', 'ymin')) < B[3]) & (pc.field(('bbox', 'ymax')) > B[1])
    if filtre is not None: flt = flt & filtre
    t = d.to_table(columns=['geometry'] + colonnes, filter=flt)
    feats = []
    for i in range(t.num_rows):
        g = wkb.loads(t.column('geometry')[i].as_py()).intersection(BOX)
        if g.is_empty: continue
        props = {c: t.column(c)[i].as_py() for c in colonnes}
        if 'names' in props: props['nom'] = (props.pop('names') or {}).get('primary')
        feats.append({'type': 'Feature', 'properties': props, 'geometry': mapping(g)})
    json.dump({'type': 'FeatureCollection', 'features': feats}, open(f, 'w')); print(f, len(feats)); sys.stdout.flush()
lire('theme=transportation/type=segment', pc.field('subtype') == 'road', ['class', 'names'], 'rues.geojson')
lire('theme=buildings/type=building', None, [], 'batiments.geojson')
lire('theme=base/type=land_use', None, ['subtype', 'class'], 'usage.geojson')
lire('theme=base/type=land', None, ['subtype', 'class'], 'sol.geojson')
lire('theme=base/type=water', None, ['subtype', 'class'], 'eau.geojson')
