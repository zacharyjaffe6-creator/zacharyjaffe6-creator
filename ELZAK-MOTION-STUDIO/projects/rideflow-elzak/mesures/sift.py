import cv2,numpy as np,json,sys
a,b,r=int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3]); mode=sys.argv[4] if len(sys.argv)>4 else 'sim'
S=cv2.SIFT_create(4000)
def G(i):
  im=cv2.imread('img/f_%03d.jpg'%(i+1)); g=cv2.cvtColor(im,cv2.COLOR_BGR2GRAY)
  g=cv2.createCLAHE(3,(8,8)).apply(g); return g
def MK(i):
  im=cv2.imread('img/f_%03d.jpg'%(i+1)).astype(int); m=np.full(im.shape[:2],255,np.uint8)
  m[((im[...,0]-im[...,2])>40)]=0; m[150:290,540:]=0; return m
kr,dr=S.detectAndCompute(G(r),MK(r))
bf=cv2.BFMatcher()
out=[]
for i in range(a,b+1):
  k,d=S.detectAndCompute(G(i),MK(i))
  if d is None or len(k)<8: out.append([i,None]); continue
  mm=bf.knnMatch(dr,d,k=2); good=[m for m,n in mm if m.distance<0.75*n.distance]
  if len(good)<8: out.append([i,None,len(good)]); continue
  p=np.float32([kr[m.queryIdx].pt for m in good]); q=np.float32([k[m.trainIdx].pt for m in good])
  if mode=='h':
    H,inl=cv2.findHomography(p,q,cv2.RANSAC,3); out.append([i,H.tolist(),int(inl.sum())])
  else:
    M,inl=cv2.estimateAffinePartial2D(p,q,method=cv2.RANSAC,ransacReprojThreshold=3)
    s=float(np.hypot(M[0,0],M[1,0])); th=float(np.degrees(np.arctan2(M[1,0],M[0,0])))
    out.append([i,round(s,4),round(th,2),round(float(M[0,2]),1),round(float(M[1,2]),1),int(inl.sum())])
json.dump(out,open(sys.argv[5] if len(sys.argv)>5 else 'sift_%d_%d.json'%(a,b),'w'))
for o in out: print(o)
