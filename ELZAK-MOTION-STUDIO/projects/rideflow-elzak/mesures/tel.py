import cv2,numpy as np,json
R=[]
for i in range(206,290):
  im=cv2.imread('img/f_%03d.jpg'%(i+1)).astype(int); s=im.sum(2)<230
  s[150:290,560:]=False
  ys,xs=np.nonzero(s)
  if len(xs)<200: R.append([i,None]); continue
  y0,y1=int(np.percentile(ys,.2)),int(np.percentile(ys,99.8))
  # largeur du contour a 60 px sous le haut et 60 px au-dessus du bas (ou bas d'image)
  def w(y):
    y=min(max(y,0),1279); r=np.nonzero(s[y])[0]
    return [int(r.min()),int(r.max())] if len(r)>1 else None
  R.append([i,y0,y1,w(y0+60),w(min(y1-60,1270)),int(len(xs))])
for r in R: print(r)
json.dump(R,open('tel.json','w'))
