# Bâtiments du centre de Sion AVEC hauteur / étages quand OSM les donne — OpenStreetMap via Overture Maps (release 2026-11-18.0,
# miroir AWS officiel, lecture anonyme). © OpenStreetMap contributors, ODbL.
import json, sys, pyarrow.dataset as ds, pyarrow.compute as pc
from pyarrow import fs
from shapely import wkb
from shapely.geometry import mapping, box
S3 = fs.S3FileSystem(anonymous=True, region='us-west-2')
R = 'overturemaps-us-west-2/release/2026-11-18.0'
B = (7.348, 46.226, 7.372, 46.240); BOX = box(*B)
d = ds.dataset(f'{R}/theme=buildings/type=building', filesystem=S3, format='parquet')
flt = (pc.field(('bbox', 'xmin')) < B[2]) & (pc.field(('bbox', 'xmax')) > B[0]) & (pc.field(('bbox', 'ymin')) < B[3]) & (pc.field(('bbox', 'ymax')) > B[1])
t = d.to_table(columns=['geometry', 'height', 'num_floors', 'subtype'], filter=flt)
feats = []
for i in range(t.num_rows):
    g = wkb.loads(t.column('geometry')[i].as_py()).intersection(BOX)
    if g.is_empty: continue
    feats.append({'type': 'Feature', 'properties': {c: t.column(c)[i].as_py() for c in ['height', 'num_floors', 'subtype']}, 'geometry': mapping(g)})
json.dump({'type': 'FeatureCollection', 'features': feats}, open('batiments_h.geojson', 'w'))
print(len(feats), sum(1 for f in feats if f['properties']['height']), sum(1 for f in feats if f['properties']['num_floors']))
