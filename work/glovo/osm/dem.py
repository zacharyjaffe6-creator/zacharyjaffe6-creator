# Élévation libre : AWS Terrain Tiles (Mapzen « terrarium », registre Open Data AWS, s3 elevation-tiles-prod), zoom 11.
# Sources des tuiles (attribution) : SRTM, ETOPO1, EU-DEM (Copernicus) etc. — voir la doc officielle du jeu de données.
import math, os, urllib.request, numpy as np
from PIL import Image
Z=11; n=2**Z
def tx(lon): return (lon+180)/360*n
def ty(lat): r=math.radians(lat); return (1-math.log(math.tan(r)+1/math.cos(r))/math.pi)/2*n
B=(5.85,45.85,7.75,47.10)
X0,X1=int(tx(B[0])),int(tx(B[2])); Y0,Y1=int(ty(B[3])),int(ty(B[1]))
D='/home/user/zacharyjaffe6-creator/work/glovo/dem'
H=np.zeros(((Y1-Y0+1)*256,(X1-X0+1)*256),np.float32)
for x in range(X0,X1+1):
    for y in range(Y0,Y1+1):
        f=f'{D}/{Z}_{x}_{y}.png'
        if not os.path.exists(f): urllib.request.urlretrieve(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{Z}/{x}/{y}.png', f)
        a=np.asarray(Image.open(f).convert('RGB')).astype(np.float32)
        H[(y-Y0)*256:(y-Y0+1)*256,(x-X0)*256:(x-X0+1)*256]=a[...,0]*256+a[...,1]+a[...,2]/256-32768
np.save(f'{D}/mosaique.npy',H); open(f'{D}/meta.txt','w').write(f'{Z} {X0} {Y0}')
print(H.shape, H.min(), H.max())
