import cv2,numpy as np,json
def L(i): return cv2.imread('img/f_%03d.jpg'%(i+1)).astype(int)
def bleu(im): b,g,r=im[...,0],im[...,1],im[...,2]; return ((b-r)>60)&((b-g)>30)
def bb(m):
  ys,xs=np.nonzero(m)
  if len(xs)<30: return None
  return [int(np.percentile(xs,1)),int(np.percentile(ys,1)),int(np.percentile(xs,99)),int(np.percentile(ys,99)),int(len(xs))]
out={}
# S1 : titre + fleche + ligne
t=[]
for i in range(0,70):
  m=bleu(L(i)); 
  # ligne : colonnes 320-420 ou il y a beaucoup de bleu verticalement
  col=m[:, :].sum(0)
  lig=None
  cols=np.nonzero(col>150)[0]
  if len(cols):
    x0,x1=cols.min(),cols.max(); sub=m[:,x0:x1+1]; rows=np.nonzero(sub.sum(1)>0)[0]
    lig=[int(x0),int(x1),int(rows.min()),int(rows.max())]
  mm=m.copy()
  if lig: mm[:,max(0,lig[0]-6):lig[1]+7]=False
  # fleche : petite tache en haut à droite x>380 ou
  n,lab,st,ce=cv2.connectedComponentsWithStats(mm.astype(np.uint8),8)
  titre=np.zeros_like(mm); fl=None
  for k in range(1,n):
    x,y,w,h,a=st[k]
    if a<20: continue
    if a<900 and w<45 and h<45: fl=[round(float(ce[k][0]),1),round(float(ce[k][1]),1),int(a)]
    else: titre|=(lab==k)
  t.append({'i':i,'titre':bb(titre),'ligne':lig,'fleche':fl})
out['s1']=t
json.dump(out,open('m1.json','w'))
for r in t: print(r)
