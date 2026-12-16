# Couverture du sol OpenStreetMap via Overture Maps (release 2026-11-18.0, miroir AWS officiel, lecture anonyme) :
# forêts, prairies, glaciers, roches (base/land), parcs et zones bâties (base/land_use), cours d'eau secondaires (base/water).
# Écrit des géométries WKB simplifiées (pickle) pour le rendu raster du fond de carte. © OpenStreetMap contributors, ODbL.
import pickle, sys, collections, pyarrow.dataset as ds, pyarrow.compute as pc
from pyarrow import fs
from shapely import wkb
from shapely.geometry import box
S3=fs.S3FileSystem(anonymous=True, region='us-west-2')
R='overturemaps-us-west-2/release/2026-11-18.0'
B=(5.85,45.85,7.75,47.10); BOX=box(*B)
def lire(t, colonnes, filtre=None, tol=0.00008):
    d=ds.dataset(f'{R}/theme=base/type={t}', filesystem=S3, format='parquet')
    flt=(pc.field(('bbox','xmin'))<B[2])&(pc.field(('bbox','xmax'))>B[0])&(pc.field(('bbox','ymin'))<B[3])&(pc.field(('bbox','ymax'))>B[1])
    if filtre is not None: flt=flt&filtre
    tb=d.to_table(columns=['geometry']+colonnes, filter=flt)
    out=[]; cnt=collections.Counter()
    for i in range(tb.num_rows):
        g=wkb.loads(tb.column('geometry')[i].as_py())
        if not g.intersects(BOX): continue
        g=g.intersection(BOX).simplify(tol)
        if g.is_empty: continue
        p={c:tb.column(c)[i].as_py() for c in colonnes}
        cnt[(p.get('subtype'),p.get('class'))]+=1
        out.append((p, g.wkb))
    print(t, len(out), cnt.most_common(40)); sys.stdout.flush()
    return out
res={}
res['land']=lire('land',['subtype','class'])
res['land_use']=lire('land_use',['subtype','class'], pc.field('subtype').isin(['park','recreation','residential','developed','agriculture','golf','cemetery','horticulture','protected','grass','managed','winter_sports']))
res['water']=lire('water',['subtype','class'], pc.field('subtype').isin(['stream','river','canal','lake','reservoir','pond','water']), 0.00005)
pickle.dump(res, open('sol.pkl','wb'))
