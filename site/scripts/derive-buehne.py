# Passe 19 : fond d'accueil calculé (aucune image tierce) : mur enduit + lumière de fenêtre.
# Usage : python scripts/derive-buehne.py public/img/derive
import sys,numpy as np
from PIL import Image,ImageDraw,ImageFilter
from scipy import ndimage as nd
out=sys.argv[1]; rng=np.random.default_rng(24); W,H=2000,1250
n=lambda sx,sy:(lambda g:(g-g.mean())/g.std())(nd.gaussian_filter(rng.standard_normal((H,W)),(sy,sx),mode='wrap'))
# enduit taloché : grandes nuances, passes de taloche, grain
t=n(220,160)*1.5+n(60,18)*.9+n(14,5)*.55+n(1.1,1.1)*.8
y=np.linspace(0,1,H)[:,None]; x=np.linspace(0,1,W)[None,:]
v=-((x-.42)**2*9+(y-.35)**2*10)
base=np.array([233,224,209])[None,None]+ (t+v)[...,None]*np.array([1.0,1.04,1.16])
Image.fromarray(np.clip(base,0,255).astype('uint8')).save(f'{out}/wand.webp','WEBP',quality=82,method=6)
# lumière : fenêtre à petits carreaux projetée en biais
S=2; L=Image.new('L',(W//S*2,H//S*2),0); d=ImageDraw.Draw(L); w,h=L.size
def q(u,v): # plan de la fenêtre → mur
    return (w*(.30+.62*u+.20*v), h*(-.10+.10*u+.98*v))
for i in range(3):
    for j in range(3):
        a,b,c,e=i/3+.018,(i+1)/3-.018,j/3+.016,(j+1)/3-.016; d.polygon([q(a,c),q(b,c),q(b,e),q(a,e)],fill=255)
l=np.asarray(L).astype(float)/255
g=np.linspace(0,1,h)[:,None]; sharp,soft=nd.gaussian_filter(l,5),nd.gaussian_filter(l,24); l=sharp*(1-g)+soft*g
a=np.clip(l,0,1)*(1-.35*g)
o=np.dstack([np.full_like(a,255),np.full_like(a,247),np.full_like(a,228),a*235]).astype('uint8'); Image.fromarray(o,'RGBA').resize((1600,1000),Image.LANCZOS).save(f'{out}/licht.webp','WEBP',quality=70,alpha_quality=80,method=6)
