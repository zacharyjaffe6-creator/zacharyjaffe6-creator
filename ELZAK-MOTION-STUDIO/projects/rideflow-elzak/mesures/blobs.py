import cv2,numpy as np,json,glob,sys
R=[]
for i,f in enumerate(sorted(glob.glob(sys.argv[1]+'/f_*.jpg'))):
  im=cv2.imread(f).astype(int); b,g,r=im[...,0],im[...,1],im[...,2]
  bleu=((b-r)>60)&((b-g)>30)
  mean=im.reshape(-1,3).mean(0).round().tolist()
  n,lab,st,ce=cv2.connectedComponentsWithStats(bleu.astype(np.uint8),8)
  bl=[[int(x) for x in st[k]] for k in range(1,n) if st[k][4]>=40]
  bl.sort(key=lambda s:-s[4])
  R.append({'i':i,'fond':mean,'nbleu':int(bleu.sum()),'blobs':bl[:12]})
json.dump(R,open('blobs.json','w'))
