import cv2,numpy as np,json,sys
def L(i): return cv2.imread('img/f_%03d.jpg'%(i+1)).astype(int)
def M(im,t):
  b,g,r=im[...,0],im[...,1],im[...,2]
  if t=='bleu': m=((b-r)>70)&((b-g)>40)
  if t=='blanc': m=(r>215)&(g>215)&(b>215)
  if t=='sombre': m=(r+g+b)<200
  if t=='rouge': m=(r-b>60)&(r>180)
  if t=='vert': m=(g-r>40)&(g-b>10)
  m[150:290,560:]=False  # filigrane
  return m
a,b,t=int(sys.argv[1]),int(sys.argv[2]),sys.argv[3]
y0,y1=(int(sys.argv[4]),int(sys.argv[5])) if len(sys.argv)>5 else (0,1280)
R=[]
for i in range(a,b+1):
  m=M(L(i),t); m[:y0]=False; m[y1:]=False
  ys,xs=np.nonzero(m)
  if len(xs)<20: R.append([i,None]); continue
  R.append([i,int(np.percentile(xs,.5)),int(np.percentile(ys,.5)),int(np.percentile(xs,99.5)),int(np.percentile(ys,99.5)),int(len(xs))])
print(' '.join(str(r) for r in R))
json.dump(R,open('bb_%s_%d_%d.json'%(t,a,b),'w'))
