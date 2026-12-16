# Passe 20 : visite du vrai magasin. Les quatre photos 360° publiques de snstore.ch (page Store) reçoivent une carte de relief :
# Depth Anything V2 (local, libre) sur 18 vues par photo, recollées entre elles et calées sur le sol (hauteur d'appareil 1,55 m).
# Positions et orientations des quatre appareils : résolues à partir des repères communs (colonne, astronaute, murs, écran).
# Usage : python scripts/derive-rundgang.py <dossier des photos Store-Rundgang-*.jpg> → public/rundgang/
import sys,os,json
import numpy as np, torch
from PIL import Image
from scipy.optimize import least_squares
from scipy.sparse import coo_matrix
from scipy.sparse.linalg import lsqr
from scipy import ndimage as nd
from transformers import AutoImageProcessor, AutoModelForDepthEstimation
SRC=sys.argv[1]; OUT='public/rundgang'; os.makedirs(OUT,exist_ok=True); H0=1.55
F=['1-Eingang','2-Kasse','3-Streetwear-Ecke','4-Sneaker-Wand']; D=np.pi/180
# ---------- 1. poses
B={'astro':[147.5,-26,71.5,8],'saeule':[38,-43,42,87],'wandL':[1,-153,-15,128],'wandR':[32,-96,13,143],'regalL':[-48,73,-152,76],'regalR':[-19,120,-37,97],'tv':[63,-77,28,177]}
K=list(B); O=np.array([B[k] for k in K],float)
def unpack(v):
    p=np.zeros((4,3)); p[0]=0,0,0; p[1]=[np.sin(v[0])*5,np.cos(v[0])*5,v[1]]; p[2:]=v[2:8].reshape(2,3); return p,v[8:].reshape(-1,2)
def res(v):
    p,L=unpack(v); r=[]
    for i in range(len(K)):
        for c in range(4):
            dx,dy=L[i]-p[c,:2]; b=np.arctan2(dx,dy)-p[c,2]; e=b-O[i,c]*D; r.append(np.arctan2(np.sin(e),np.cos(e)))
    return np.array(r)
rng=np.random.default_rng(1); best=None
for t in range(400):
    v=np.r_[rng.uniform(-3.1,3.1,2),np.c_[rng.uniform(-8,8,(2,2)),rng.uniform(-3.1,3.1,2)].ravel(),rng.uniform(-9,9,14)]
    s=least_squares(res,v,loss='soft_l1',f_scale=.05,max_nfev=300)
    if best is None or s.cost<best.cost: best=s
P,L=unpack(best.x); print('erreur angulaire (°)',np.round(np.abs(res(best.x)/D).reshape(-1,4),1).tolist())
# ---------- 2. relief
dev='mps' if torch.backends.mps.is_available() else 'cpu'; N='depth-anything/Depth-Anything-V2-Small-hf'
pr=AutoImageProcessor.from_pretrained(N,local_files_only=True); md=AutoModelForDepthEstimation.from_pretrained(N,local_files_only=True).to(dev).eval()
W,H=1024,512; lon=((np.arange(W)+.5)/W*2-1)*np.pi; lat=(.5-(np.arange(H)+.5)/H)*np.pi; LO,LA=np.meshgrid(lon,lat)
V=np.stack([np.cos(LA)*np.sin(LO),np.sin(LA),np.cos(LA)*np.cos(LO)],-1); FOV=95; n=518; f=n/2/np.tan(FOV*D/2)
views=[(y,p) for p in (-25,18) for y in range(0,360,40)]
def rot(y,p):
    y,p=y*D,p*D; z=np.array([np.cos(p)*np.sin(y),np.sin(p),np.cos(p)*np.cos(y)]); x=np.array([np.cos(y),0,-np.sin(y)]); return np.stack([x,np.cross(z,x),z])
meta=[]
for k,name in enumerate(F):
    im=np.asarray(Image.open(f'{SRC}/Store-Rundgang-{name}.jpg').convert('RGB')); h,w=im.shape[:2]; maps=[]
    for y,p in views:
        R=rot(y,p); gx,gy=np.meshgrid(np.arange(n)+.5-n/2,n/2-np.arange(n)-.5); d=np.stack([gx,gy,np.full_like(gx,f)],-1); d/=np.linalg.norm(d,axis=-1,keepdims=True); d=d@R
        px=((np.arctan2(d[...,0],d[...,2])/np.pi+1)/2*w).astype(int)%w; py=np.clip((.5-np.arcsin(d[...,1])/np.pi)*h,0,h-1).astype(int)
        with torch.no_grad(): q=md(**pr(images=Image.fromarray(im[py,px]),return_tensors='pt').to(dev)).predicted_depth[0].float().cpu().numpy()
        q=nd.zoom(q,n/q.shape[0],order=1)[:n,:n]; c=V@R.T; z=c[...,2]; ok=z>.35; u=np.where(ok,c[...,0]/np.where(ok,z,1)*f+n/2,-9); v=np.where(ok,n/2-c[...,1]/np.where(ok,z,1)*f,-9)
        ok&=(u>6)&(u<n-7)&(v>6)&(v<n-7); s=nd.map_coordinates(q,[np.where(ok,v,0),np.where(ok,u,0)],order=1)/10; maps.append((s,ok,z))
    ys,xs=np.mgrid[4:H:9,0:W:9]; ys,xs=ys.ravel(),xs.ravel(); M=len(maps); wts=None; floor=np.where(LA<0,np.sin(-LA)/H0,0)
    for it in range(12):
        I,J,X,Y=[],[],[],[]; e=0
        def row(cols,b,wt):
            global e
            for j,a in cols: I.append(e); J.append(j); X.append(a*wt)
            Y.append(b*wt); e+=1
        for yy,xx in zip(ys,xs):
            S=[i for i in range(M) if maps[i][1][yy,xx]]
            if len(S)<1: continue
            if it==0: cur=None
            for a,b in zip(S,S[1:]):
                ca,cb=maps[a][2][yy,xx],maps[b][2][yy,xx]; row([(2*a,maps[a][0][yy,xx]*ca),(2*a+1,ca),(2*b,-maps[b][0][yy,xx]*cb),(2*b+1,-cb)],0,.8)
            la=LA[yy,xx]/D
            if -58<la<-22:
                for i in S[:3]:
                    c=maps[i][2][yy,xx]; wt=1.
                    if it: r=(sol[2*i]*maps[i][0][yy,xx]+sol[2*i+1])*c-floor[yy,xx]; wt=1/(1+(r/.035)**2) if r>0 else 1/(1+(r/.08)**2)
                    row([(2*i,maps[i][0][yy,xx]*c),(2*i+1,c)],floor[yy,xx],2*wt)
        sol=lsqr(coo_matrix((X,(I,J)),shape=(e,2*M)),np.array(Y))[0]
    A=np.zeros((H,W)); Z=np.zeros((H,W))
    for i,(s,ok,z) in enumerate(maps):
        ww=np.where(ok,np.clip((z-.35)/.65,0.001,1)**3,0); A+=(sol[2*i]*s+sol[2*i+1])*z*ww; Z+=ww
    inv=np.where(Z>0,A/np.maximum(Z,1e-9),0); low=LA<-60*D; inv=np.where(low|(Z<=0),np.where(LA<0,floor,.45*np.sin(np.abs(LA))+.12),inv); inv=np.maximum(inv,floor*.96); inv=np.clip(inv,.07,1.4); inv=nd.median_filter(inv,3,mode='wrap')
    sn=[float(1/np.median(inv[(np.abs(LA)<.06)&(np.abs(((LO/D-a+180)%360)-180)<3)])) for a in O[:,k]]; meta.append(sn); print(name,'distance des repères (m)',np.round(sn,1).tolist())
    g=nd.zoom(nd.gaussian_filter(inv,.6,mode='wrap'),.5,order=1); g16=(np.sqrt(np.clip(g/1.4,0,1))*65535).round().astype(np.uint16); Image.fromarray(np.dstack([g16>>8,g16&255,np.zeros_like(g16)]).astype('uint8')).save(f'{OUT}/t{k+1}.png',optimize=True)  # 16 bits sur deux canaux
    # blancs neutres : l'éclairage du magasin tire sur l'orange, on corrige aux trois quarts
    a=im.astype(float); l=a.mean(-1); band=a[int(h*.2):int(h*.6)]; lb=l[int(h*.2):int(h*.6)]; sel=(lb>np.percentile(lb,62))&(lb<246)&(np.ptp(band,axis=-1)<90); wh=np.median(band[sel],0); gain=(wh.mean()/wh)**.75; a=np.clip(a*gain,0,255)/255; a=np.clip(a*1.06,0,1); im=(255*np.clip(a+.10*(a-.5)*(1-np.abs(2*a-1)),0,1)).astype('uint8')
    # deux tailles : ordinateur (pleine définition) et mobile ; la bande noire du bas est évitée par les coordonnées de texture
    Image.fromarray(im).resize((6080,3040)).save(f'{OUT}/p{k+1}.webp','WEBP',quality=82,method=6); Image.fromarray(im).resize((2048,1024),Image.LANCZOS).save(f'{OUT}/p{k+1}-s.webp','WEBP',quality=78,method=6)
# échelle : distances mesurées par le relief / distances du plan
rat=[meta[c][i]/np.hypot(*(L[i]-P[c,:2])) for i in range(len(K)) for c in range(4) if O[i,c] is not None]; sc=float(np.median(rat)); print('échelle',sc,np.round(np.percentile(rat,[10,50,90]),2).tolist())
json.dump({'h':H0,'panos':[{'x':round(float(p[0]*sc),3),'z':round(float(p[1]*sc),3),'yaw':round(float((p[2]/D+180)%360-180),2)} for p in P],'reper':{k:[round(float(a*sc),2) for a in l] for k,l in zip(K,L)}},open('src/rundgang.json','w'))
print(open('src/rundgang.json').read())
