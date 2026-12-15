# Données OpenStreetMap via Overture Maps (release 2026-11-18.0, miroir AWS officiel, lecture anonyme).
# Zone Genève → Sion. Écrit des GeoJSON simplifiés pour le rendu de la carte (© OpenStreetMap contributors, ODbL).
import json, sys, pyarrow.dataset as ds, pyarrow.compute as pc
from pyarrow import fs
from shapely import wkb
from shapely.geometry import mapping, box
S3=fs.S3FileSystem(anonymous=True, region='us-west-2')
R='overturemaps-us-west-2/release/2026-11-18.0'
B=(5.85,45.85,7.75,47.10); BOX=box(*B)
def lire(chemin, filtre, colonnes, f, tol):
    d=ds.dataset(f'{R}/{chemin}', filesystem=S3, format='parquet')
    bb=pc.field('bbox')
    flt=(pc.field(('bbox','xmin'))<B[2])&(pc.field(('bbox','xmax'))>B[0])&(pc.field(('bbox','ymin'))<B[3])&(pc.field(('bbox','ymax'))>B[1])
    if filtre is not None: flt=flt&filtre
    t=d.to_table(columns=['geometry']+colonnes, filter=flt)
    feats=[]
    for i in range(t.num_rows):
        g=wkb.loads(t.column('geometry')[i].as_py()).intersection(BOX).simplify(tol)
        if g.is_empty: continue
        props={c:(t.column(c)[i].as_py()) for c in colonnes}
        if 'names' in props: props['nom']=(props.pop('names') or {}).get('primary')
        feats.append({'type':'Feature','properties':props,'geometry':mapping(g)})
    json.dump({'type':'FeatureCollection','features':feats},open(f,'w')); print(f,len(feats)); sys.stdout.flush()
lire('theme=transportation/type=segment', (pc.field('subtype')=='road')&pc.field('class').isin(['motorway','trunk','primary','secondary']), ['class','names'], 'routes2.geojson', 0.0003)
lire('theme=base/type=water', pc.field('subtype').isin(['lake','river','reservoir']), ['subtype','class','names'], 'eau2.geojson', 0.0002)
lire('theme=divisions/type=division', (pc.field('subtype')=='locality')&pc.field(('names','primary')).isin(['Genève','Lausanne','Montreux','Martigny','Sion','Vevey','Nyon','Morges','Sierre','Monthey','Aigle','Saint-Maurice','Villeneuve','Fribourg','Bulle','Yverdon-les-Bains','Neuchâtel','Évian-les-Bains','Thonon-les-Bains']), ['names','population'], 'villes2.geojson', 0)
