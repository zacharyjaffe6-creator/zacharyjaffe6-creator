# Planche de contrôle : verre + texte superposés, numéro d'image. python planche.py <dossier> <sortie.jpg> <colonnes>
import sys,glob,os,re
from PIL import Image,ImageDraw
d,o,n=sys.argv[1],sys.argv[2],int(sys.argv[3]); L=[]
for p in sorted(glob.glob(d+'/f_*.png')):
    a=Image.open(p).convert('RGBA'); t=p.replace('/f_','/t_')
    if os.path.exists(t): a.alpha_composite(Image.open(t).convert('RGBA'))
    a=a.convert('RGB'); ImageDraw.Draw(a).text((6,4),re.findall(r'(\d+)\.png',p)[0],fill='yellow'); L.append(a)
w,h=L[0].size; P=Image.new('RGB',(w*n,h*-(-len(L)//n)))
for i,a in enumerate(L): P.paste(a,(i%n*w,i//n*h))
P.save(o,quality=88)
