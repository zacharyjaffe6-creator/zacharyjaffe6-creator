import cv2,numpy as np,json
def L(i): return cv2.imread('img/f_%03d.jpg'%(i+1)).astype(int)
def bleu(im,s=40): b,g,r=im[...,0],im[...,1],im[...,2]; return ((b-r)>s)&((b-g)>s*0.5)
B=json.load(open('blobs.json'))
top={24:1109,25:1072,26:992,27:900,28:850,29:742,30:623,31:563,32:440,33:326,34:276,35:197,36:155}
R=[]
for i in range(9,37):
  m=bleu(L(i))
  if i in top: m[top[i]-4:,:]=False
  n,lab,st,ce=cv2.connectedComponentsWithStats(m.astype(np.uint8),8)
  keep=np.zeros_like(m); ar=None
  comps=[(st[k],ce[k]) for k in range(1,n) if st[k][4]>=15]
  # fleche = composante isolee la plus a droite/haut, aire<700, loin du centre du titre
  big=[c for c in comps if c[0][4]>=150]
  if big:
    ys=np.concatenate([np.nonzero(lab==k)[0] for k in range(1,n) if st[k][4]>=150])
  for k in range(1,n):
    x,y,w,h,a=st[k]
    if a<15: continue
    if a<700 and (x>480 or y<520) and i>=19: ar=[round(float(ce[k][0]),1),round(float(ce[k][1]),1)]; continue
    keep|=(lab==k)
  ys,xs=np.nonzero(keep)
  R.append([i,int(np.percentile(xs,0.5)),int(np.percentile(ys,0.5)),int(np.percentile(xs,99.5)),int(np.percentile(ys,99.5)),ar])
for r in R: print(r)
json.dump(R,open('titre.json','w'))
