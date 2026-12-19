# Passe 19 : cheveux et ombres portées des deux hommes des Looks.
# Masque BiRefNet pour le corps ; tête refaite par matting « forme close » dans une bande tracée à la main
# (l'ombre du visage et des cheveux sur le mur était gardée, et les boucles lissées en bord dur).
# Usage : python scripts/derive-cheveux.py <dossier photos + masques -m.png> [sortie]
import sys,os
import numpy as np
from PIL import Image,ImageDraw
from scipy import ndimage as nd
from pymatting import estimate_alpha_cf, estimate_foreground_ml
SRC=sys.argv[1]; OUT=sys.argv[2] if len(sys.argv)>2 else 'public/img/tenues/'
sm=lambda g,a,b:(lambda t:t*t*(3-2*t))(np.clip((g-a)/(b-a),0,1))
def load(f):
    im=np.asarray(Image.open(f'{SRC}/{f}.jpg').convert('RGB')).astype(float)/255; m=np.asarray(Image.open(f'{SRC}/{f}-m.png').convert('L')).astype(float)/255
    lab,n=nd.label(m>.5); sz=nd.sum(m>.5,lab,range(1,n+1)); keep=nd.binary_dilation(lab==1+int(np.argmax(sz)),iterations=12); return im,np.where(keep,m,0)
def poly(shape,pts):
    i=Image.new('L',(shape[1],shape[0])); ImageDraw.Draw(i).polygon([tuple(p) for p in pts],fill=255); return np.asarray(i)>0
def fringe(al,hair,seed,amp,sc):
    """Bouclettes : le contour des cheveux ondule à l'échelle d'une boucle, comme sur la photo, au lieu d'un trait lisse."""
    rng=np.random.default_rng(seed); n=sum(w*(lambda g:g/g.std())(nd.gaussian_filter(rng.standard_normal(al.shape),s)) for s,w in ((sc,.6),(sc*.45,.5)))
    sd=nd.distance_transform_edt(al>.5)-nd.distance_transform_edt(al<=.5); a2=sm(sd+n*amp,-1.9,2.1); h=nd.gaussian_filter(hair.astype(float),4); return al*(1-h)+a2*h
def save(k,im,al):
    lab,n=nd.label(al>.25); sz=nd.sum(al>.25,lab,range(1,n+1)); al=np.where(nd.binary_dilation(lab==1+int(np.argmax(sz)),iterations=2),al,0)  # pas de miettes détachées
    ys,xs=np.where(al>.5); p=24; H,W=al.shape; x0,y0,x1,y1=max(0,xs.min()-p),max(0,ys.min()-p),min(W,xs.max()+p),min(H,ys.max()+p); im,al=im[y0:y1,x0:x1],al[y0:y1,x0:x1]
    fg=np.clip(estimate_foreground_ml(im,al),0,1); o=Image.fromarray((np.dstack([fg,al])*255).round().astype('uint8'),'RGBA'); o.thumbnail((1400,1800),Image.LANCZOS); o.save(f'{OUT}/{k}.webp','WEBP',quality=93,method=6); print(k,o.size)
def body(m,s): return sm(nd.gaussian_filter(m,s),.45,.78)

# ---------- 1. Thug Club (afro noir, ombre à droite). Contour des cheveux relevé sur la photo éclaircie ×2,78, origine (540,140)
im,m=load('Lookbook5-Look10-Desktop-Thugclub'); Z=1000/360
P=[(285,790),(262,772),(228,758),(196,735),(165,700),(140,655),(118,600),(100,545),(92,490),(88,440),(98,390),(108,345),(126,300),(150,255),(182,212),(222,172),(270,142),(325,120),(385,106),(450,100),(520,98),(590,101),(650,112),(705,134),(748,166),(780,208),(803,255),(818,305),(824,355),(822,410),(812,462),(794,512),(768,556),(738,592),(712,612),(700,640),(690,690),(676,735),(650,790),(628,840),(606,878),(640,905),(720,940),(800,960),(800,1100),(60,1100),(110,985),(175,880),(230,868),(283,862)]
P=[(540+x/Z,140+y/Z) for x,y in P]; pg=poly(m.shape,P)
y0,y1,x0,x1=150,470,550,880; hp=pg[y0:y1,x0:x1]; c=nd.gaussian_filter(im[y0:y1,x0:x1],(.8,.8,0))
tri=np.full(hp.shape,.5); tri[nd.binary_erosion(hp,iterations=8)]=1; tri[~nd.binary_dilation(hp,iterations=8)]=0
a=estimate_alpha_cf(c,tri); a=sm(a,.12,.88)
yy,xx=np.mgrid[y0:y1,x0:x1]; hair=((xx<540+300/Z)&(yy<140+780/Z))|(yy<140+340/Z)|((xx>540+716/Z)&(yy<140+600/Z))
sd=nd.distance_transform_edt(hp)-nd.distance_transform_edt(~hp); a=np.where((xx>540+690/Z)|((xx>540+560/Z)&(yy>140+540/Z))|(yy>140+765/Z),sm(nd.gaussian_filter(sd,1.2),-1.2,1.4),a)  # côté ombre : contour tracé, l'ombre n'a pas assez de contraste
a=fringe(a,hair,4,1.15,2.0); full=body(m,1.5)
ycut=140+880/Z; w=np.clip((ycut-yy)/10,0,1); full[y0:y1,x0:x1]=a*w+full[y0:y1,x0:x1]*(1-w); full[:y0]=0
save('thug-armor-tribal',im,full)

# ---------- 2. Black Week (afro châtain sur métal bleu) : la couleur sépare bien (cheveux et peau rouges > bleus, fond et ombre bleus)
im,m=load('Lookbook4-Look1-BlackWeek'); y0,y1,x0,x1=60,330,420,690; c=im[y0:y1,x0:x1]; mm=m[y0:y1,x0:x1]>.5; yy,xx=np.mgrid[y0:y1,x0:x1]
cs=nd.gaussian_filter(c,(1,1,0)); key=(cs[...,0]-cs[...,2])/(cs.sum(-1)/3+.04); lum=cs.mean(-1)
Z=1000/240; face=[(188,560),(186,620),(192,700),(200,760),(206,825),(218,875),(246,925),(284,968),(312,1002),(336,1075),(420,1140),(780,1140),(740,1012),(682,952),(660,870),(650,790),(640,700),(560,560),(400,380),(230,400)]
fp=poly(m.shape,[(430+x/Z,60+y/Z) for x,y in face])[y0:y1,x0:x1]
tri=np.full(mm.shape,.5); tri[nd.binary_erosion(mm,iterations=11)]=1; tri[~nd.binary_dilation(mm,iterations=9)]=0
band=tri==.5; tri[band&(key>.34)&mm]=1; tri[band&(key<-.30)]=0
tri[nd.binary_erosion(fp,iterations=3)]=1; left=(xx<430+330/Z)&(yy>60+560/Z); tri[left&~nd.binary_dilation(fp,iterations=3)]=0
a=sm(estimate_alpha_cf(c,tri),.06,.9); hair=(yy<60+720/Z)&~nd.binary_dilation(fp,iterations=2); sd=nd.distance_transform_edt(fp)-nd.distance_transform_edt(~fp); low=((xx<430+330/Z)&(yy>60+575/Z))|((yy>60+790/Z)&(yy<60+985/Z)); a=np.where(low,sm(nd.gaussian_filter(sd,1.1),-1.0,1.2),a)
g=nd.gaussian_filter(m,1.0); full=sm(g,.45,.78)
# bande d'ombre devant le t-shirt : sombre, alors que le tissu est clair
L=nd.gaussian_filter(im,(.7,.7,0)); lu=L.mean(-1); YY,XX=np.mgrid[:m.shape[0],:m.shape[1]]; near=nd.distance_transform_edt(m>.5)<30
z=near&(YY>300)&(YY<760)&(XX<430+260/Z+60); lit=sm(lu,.22,.42); run=np.zeros_like(full); 
for y in range(356,760):
    xs=np.where(lit[y]*(m[y]>.5)>.5)[0]
    if len(xs): run[y]=np.clip((np.arange(m.shape[1])-xs[0])/1.6+.5,0,1)
run[:356]=run[356]; run[760:]=run[759]; run=np.where((YY>=356)&(YY<760),nd.gaussian_filter1d(run,1.5,axis=0),1); full*=run
w=np.clip((300-yy)/6,0,1); full[y0:y1,x0:x1]=a*w+full[y0:y1,x0:x1]*(1-w); full[:y0]=0
sdl=sm(nd.gaussian_filter(nd.distance_transform_edt(fp)-nd.distance_transform_edt(~fp),1.1),-1.0,1.2); chin=(xx<430+345/Z)&(yy>60+600/Z)&(yy<60+1075/Z); full[y0:y1,x0:x1]=np.where(chin,np.minimum(full[y0:y1,x0:x1],sdl),full[y0:y1,x0:x1])  # ombre sous le menton
save('blackweek-1',im,full)
