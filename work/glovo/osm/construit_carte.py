# Construit studio/public/outil/carte.json : chemins SVG par classe (données OSM réelles), vrai trajet autoroutier
# Genève → Sion calculé sur le graphe des routes (networkx), positions réelles des villes.
import json, math, networkx as nx
K=780; LON0=6.08; LAT0=46.62
P=lambda lon,lat:(round((lon-LON0)*K,1), round((LAT0-lat)*K*1.44,1))
def lignes(g):
    t=g['type']; c=g['coordinates']
    if t=='LineString': return [c]
    if t=='MultiLineString': return c
    if t=='Polygon': return c
    if t=='MultiPolygon': return [r for poly in c for r in poly]
    if t=='GeometryCollection': return [l for gg in g['geometries'] for l in lignes(gg)]
    return []
def d_of(ls, ferme=False):
    out=[]
    for l in ls:
        if len(l)<2: continue
        pts=[P(*q[:2]) for q in l]
        out.append('M'+' L'.join(f'{x},{y}' for x,y in pts)+(' Z' if ferme else ''))
    return ' '.join(out)
R=json.load(open('routes2.geojson'))['features']
cls={'motorway':[], 'trunk':[], 'primary':[], 'secondary':[]}
G=nx.Graph()
for f in R:
    c=f['properties']['class']; ls=lignes(f['geometry']); cls[c]+=ls
    if c in ('motorway','trunk'):
        for l in ls:
            for a,b in zip(l,l[1:]):
                ka=(round(a[0],4),round(a[1],4)); kb=(round(b[0],4),round(b[1],4))
                G.add_edge(ka,kb,weight=math.dist(a,b))
E=json.load(open('eau2.geojson'))['features']
lacs=[]; rivieres=[]
for f in E:
    g=f['geometry']
    if g['type'] in ('Polygon','MultiPolygon'): lacs+=lignes(g)
    else: rivieres+=lignes(g)
def proche(lon,lat):
    return min(G.nodes, key=lambda n:(n[0]-lon)**2+(n[1]-lat)**2)
etapes=[(6.12,46.21),(6.633,46.545),(6.91,46.45),(7.07,46.105),(7.36,46.225)]  # Genève, Lausanne, Montreux, Martigny, Sion
chemin=[]
cc=max(nx.connected_components(G), key=len); H=G.subgraph(cc)
def proche2(lon,lat): return min(H.nodes, key=lambda n:(n[0]-lon)**2+(n[1]-lat)**2)
for a,b in zip(etapes,etapes[1:]):
    seg=nx.shortest_path(H,proche2(*a),proche2(*b),weight='weight'); chemin+=seg if not chemin else seg[1:]
route=[P(*q) for q in chemin]
L=sum(math.dist(p,q) for p,q in zip(route,route[1:]))
V=[]
for f in json.load(open('villes2.geojson'))['features']:
    g=f['geometry']; lon,lat=g['coordinates'][:2] if g['type']=='Point' else (None,None)
    if lon is None: continue
    x,y=P(lon,lat); V.append({'n':f['properties']['nom'],'x':x,'y':y,'pop':f['properties'].get('population')})
out={'K':K,'lon0':LON0,'lat0':LAT0,'motorway':d_of(cls['motorway']),'trunk':d_of(cls['trunk']),'primary':d_of(cls['primary']),'secondary':d_of(cls['secondary']),
     'lacs':d_of(lacs,True),'rivieres':d_of(rivieres),'route':'M'+' L'.join(f'{x},{y}' for x,y in route),'longueur':round(L,1),'villes':V,
     'source':'© OpenStreetMap contributors (ODbL) via Overture Maps 2026-11-18.0'}
json.dump(out,open('/home/user/zacharyjaffe6-creator/studio/public/outil/carte.json','w'))
print('route pts',len(route),'longueur px',round(L),'villes',[v['n'] for v in V])
import os; print('taille Mo',round(os.path.getsize('/home/user/zacharyjaffe6-creator/studio/public/outil/carte.json')/1e6,2))
