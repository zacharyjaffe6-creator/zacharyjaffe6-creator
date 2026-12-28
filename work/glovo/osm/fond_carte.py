# Fond raster de la carte « Choisis ton outil » : couverture du sol OSM réelle (forêts, prairies, vignes, zones bâties,
# glaciers, roches, lacs, cours d'eau) + ombrage du relief calculé sur l'élévation libre (AWS Terrain Tiles).
# Même projection que carte.json : X=(lon-6.08)*780, Y=(46.62-lat)*780*1.44. Sortie : studio/public/outil/fond-carte.jpg
import pickle, math, json, numpy as np
from PIL import Image, ImageDraw, ImageFilter
from shapely import wkb
K=780; LON0=6.08; LAT0=46.62; S=3
B=(5.85,45.85,7.75,47.10)
OX=(B[0]-LON0)*K; OY=(LAT0-B[3])*K*1.44
W=int(round((B[2]-B[0])*K*S)); H=int(round((B[3]-B[1])*K*1.44*S))
def px(lon,lat): return (((lon-LON0)*K-OX)*S, ((LAT0-lat)*K*1.44-OY)*S)
sol=pickle.load(open('/home/user/zacharyjaffe6-creator/work/glovo/osm/sol.pkl','rb'))
C={'terre':(243,242,239),'foret':(205,226,196),'arbuste':(220,233,210),'prairie':(228,238,220),'agri':(238,240,228),
   'vigne':(232,236,214),'bati':(234,232,229),'indus':(231,229,232),'roche':(232,229,224),'glacier':(250,252,253),
   'eau':(191,217,232),'riviere':(174,208,228),'parc':(214,232,204)}
def classe(src,p):
    s,c=p.get('subtype'),p.get('class')
    if src=='land':
        if s=='forest': return 'foret'
        if s=='tree' and c!='tree_row': return 'foret'
        if s=='shrub': return 'arbuste'
        if s=='grass' or s=='wetland': return 'prairie'
        if s in ('rock','sand'): return 'roche'
        if s=='glacier': return 'glacier'
    if src=='land_use':
        if s=='agriculture': return 'agri' if c!='meadow' else 'prairie'
        if c in ('vineyard','orchard'): return 'vigne'
        if s=='residential': return 'bati'
        if s=='developed': return 'indus'
        if s in ('park','golf','recreation') or c in ('grass','village_green'): return 'parc'
        if s=='managed' and c=='grass': return 'prairie'
    return None
ORDRE=['agri','prairie','vigne','bati','indus','parc','arbuste','foret','roche','glacier']
couches={k:[] for k in ORDRE}
for src in ('land_use','land'):
    for p,g in sol[src]:
        k=classe(src,p)
        if k: couches[k].append(wkb.loads(g))
img=Image.new('RGB',(W,H),C['terre']); dr=ImageDraw.Draw(img)
def poly(g, col):
    t=g.geom_type
    if t=='Polygon':
        dr.polygon([px(*q[:2]) for q in g.exterior.coords], fill=col)
        for r in g.interiors: dr.polygon([px(*q[:2]) for q in r.coords], fill=C['terre'] if col!=C['eau'] else C['terre'])
    elif t in ('MultiPolygon','GeometryCollection'):
        for gg in g.geoms: poly(gg,col)
for k in ORDRE:
    for g in couches[k]: poly(g, C[k])
    print(k, len(couches[k]))
# eau : surfaces puis lignes (cours d'eau renforcés selon la classe)
larg={'river':5,'canal':3,'stream':1.6}
def ligne(g,w):
    if g.geom_type=='LineString': dr.line([px(*q[:2]) for q in g.coords], fill=C['riviere'], width=max(1,int(round(w))), joint='curve')
    elif hasattr(g,'geoms'):
        for gg in g.geoms: ligne(gg,w)
for s in ('stream','canal','river'):
    for p,g in sol['water']:
        if p['subtype']==s:
            g=wkb.loads(g)
            if 'Line' in g.geom_type: ligne(g, larg[s]*(1.3 if p['class']=='river' else 1))
# surfaces d'eau par-dessus les lignes (pas de cours d'eau dessiné à travers le Léman)
for p,g in sol['water']:
    g=wkb.loads(g)
    if g.geom_type in ('Polygon','MultiPolygon'): poly(g, C['eau'])
img=img.filter(ImageFilter.GaussianBlur(0.6))
# relief : ombrage multidirectionnel doux (lumière du nord-ouest), sur l'élévation rééchantillonnée
D='/home/user/zacharyjaffe6-creator/work/glovo/dem'
M=np.load(f'{D}/mosaique.npy'); Z,X0,Y0=map(int,open(f'{D}/meta.txt').read().split()); n=2**Z
ys,xs=np.mgrid[0:H,0:W].astype(np.float32)
lon=B[0]+xs/(W)*(B[2]-B[0]); lat=B[3]-ys/(H)*(B[3]-B[1])
tx=((lon+180)/360*n-X0)*256
r=np.radians(lat); ty=((1-np.log(np.tan(r)+1/np.cos(r))/math.pi)/2*n-Y0)*256
x0=np.clip(np.floor(tx).astype(int),0,M.shape[1]-2); y0=np.clip(np.floor(ty).astype(int),0,M.shape[0]-2)
fx=tx-x0; fy=ty-y0
E=(M[y0,x0]*(1-fx)*(1-fy)+M[y0,x0+1]*fx*(1-fy)+M[y0+1,x0]*(1-fx)*fy+M[y0+1,x0+1]*fx*fy)
E=E.astype(np.float32)
for _ in range(2):  # lissage léger (3x3) pour adoucir les marches du DEM
    E=(E+np.roll(E,1,0)+np.roll(E,-1,0)+np.roll(E,1,1)+np.roll(E,-1,1))/5
mpx=(B[2]-B[0])/W*111320*math.cos(math.radians(46.4))  # mètres par pixel (x)
mpy=(B[3]-B[1])/H*111320
gy,gx=np.gradient(E, mpy, mpx)
def ombre(az,alt):
    az=math.radians(az); alt=math.radians(alt)
    sl=np.arctan(np.hypot(gx,gy)*1.6); asp=np.arctan2(-gy,gx)  # y image vers le bas
    return np.sin(alt)*np.cos(sl)+np.cos(alt)*np.sin(sl)*np.cos(az-asp)
hs=0.6*ombre(315,45)+0.25*ombre(270,50)+0.15*ombre(0,60)
hs=np.clip(hs,0,1); hs=hs/np.sin(math.radians(45))
f=np.clip(1-0.28*(1-np.clip(hs,0,1.15)),0.5,1.12)  # multiplicateur (léger éclaircissement côté lumière)
a=np.asarray(img).astype(np.float32)
# altitude : léger refroidissement au-dessus de 1800 m (pâturages → roche), lisibilité du Léman et de la vallée du Rhône intacte
haut=np.clip((E-1800)/1600,0,1)[...,None]
a=a*(1-0.18*haut)+np.array([236,236,236])*0.18*haut
a=np.clip(a*f[...,None],0,255).astype(np.uint8)
Image.fromarray(a).save('/home/user/zacharyjaffe6-creator/studio/public/outil/fond-carte.jpg', quality=86, optimize=True, progressive=True)
json.dump({'ox':OX,'oy':OY,'w':W/S,'h':H/S,'s':S,'source':'© OpenStreetMap contributors (ODbL) via Overture Maps 2026-11-18.0 · relief : AWS Terrain Tiles (Mapzen)'},
          open('/home/user/zacharyjaffe6-creator/studio/public/outil/fond-carte.json','w'))
print(W,H)
