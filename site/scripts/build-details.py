"""Faits produit pour la fiche et la recherche -> public/details.json
Entrée : pages JSON publiques de snstore.ch (/collections/all/products.json, autorisé par robots.txt), public/catalogue.json, détourages.
usage: build-details.py p1.json p2.json   (lancer depuis site/)"""
import json,sys,re,html,collections
from pathlib import Path
import numpy as np
from PIL import Image
P={}
for f in sys.argv[1:]:
    for x in json.load(open(f))['products']: P[x['handle']]=x
cat=json.load(open('public/catalogue.json')); mul=set(json.load(open('src/multiply.json')))
def lines(b):
    b=re.sub(r'<a\b.*?</a>','',b or '',flags=re.S); b=re.sub(r'<br[^>]*>|</p>|</li>|</h\d>|</div>','\n',b); b=re.sub(r'<li[^>]*>','\n• ',b); b=html.unescape(re.sub(r'<[^>]+>','',b))
    return [re.sub(r'\s+',' ',l).strip() for l in b.split('\n') if l.strip()]
KEY={'material':'m','obermaterial':'o','farbe':'c','colorway':'c','modell':'mo','artikelnummer':'a','style code':'a','sku':'a','passform':'f','fit':'f','schnitt':'f','laufsohle':'s','sohle':'s','zwischensohle':'z','mittelsohle':'z','dämpfung':'z','futter':'i','innenfutter':'i','höhe':'h','grösse':'g','masse':'g'}
MAT=re.compile(r'leder|suede|nubuk|mesh|textil|baumwoll|polyester|nylon|fleece|wolle|acryl|synthetik|synthetisch|canvas|denim|gewebe|frottee|elasthan|viskose|jersey|strick|eva|gummi|gore-tex|\d ?%',re.I)
UP=re.compile(r'obermaterial|upper|baumwollstoff|-?fleece\b|stoff\b|wildleder|veloursleder|lackleder|mesh|denim|100 % |aus .*(leder|suede|mesh|baumwoll|nylon|fleece|polyester|denim|wolle|textil|canvas)|\d ?%',re.I)
FIT=re.compile(r'\bfit\b|schnitt|passform|oversize|boxy|relaxed|baggy|weite[sr]? |gerade[sr]? |low-?profile|regular|slim|locker|bund|verstellbar|elastisch|schnürung|snapback|einheitsgr',re.I)
def colours(h):
    k='m' if h in mul else 'k'; p=Path(f'public/img/c/{k}/{h}.webp')
    if not p.exists(): return {}
    im=Image.open(p).convert('RGBA'); im.thumbnail((160,160)); a=np.asarray(im).astype(float)/255; rgb=a[...,:3]; al=a[...,3]>.9
    if k=='m': al&=~((rgb.min(-1)>.88)&(np.ptp(rgb,axis=-1)<.03))
    x=rgb[al]
    if len(x)<50: return {}
    mx=x.max(1); mn=x.min(1); d=mx-mn; s=np.where(mx>0,d/np.maximum(mx,1e-6),0); r,g,b=x.T
    hue=np.where(d<1e-6,0,np.where(mx==r,((g-b)/np.maximum(d,1e-6))%6,np.where(mx==g,(b-r)/np.maximum(d,1e-6)+2,(r-g)/np.maximum(d,1e-6)+4)))*60
    out=np.full(len(x),'grau',dtype=object); neutral=(s<.14)|(d<.05)
    chrom=~neutral&(mx>=.2)
    for n,lo,hi in (('rot',0,16),('orange',16,42),('gelb',42,68),('gruen',68,165),('blau',165,250),('lila',250,292),('pink',292,345),('rot',345,361)): out[chrom&(hue>=lo)&(hue<hi)]=n
    out[chrom&((hue<16)|(hue>=330))&(s<.55)&(mx>.7)]='pink'
    warm=chrom&(hue>=12)&(hue<62); out[warm&(s<.42)&(mx>.62)]='beige'; out[warm&(mx<=.62)]='braun'; out[warm&(hue>=45)&(mx<=.62)]='gruen'
    out[neutral&(mx>.86)]='weiss'; out[(mx<.2)|(neutral&(mx<.3))]='schwarz'
    c=collections.Counter(out); n=len(x); return {k:round(v/n,2) for k,v in c.most_common() if v/n>=.08}
STOP=set('der die das und mit aus ein eine einen einem einer für von im in am an auf zu den dem des ist sind wird sich nicht auch oder als wie bei passt dazu hier sie er es den vom zum zur über unter nach dein deine artikelnummer modell farbe material'.split())
out={}; miss=collections.Counter()
for it in cat:
    x=P.get(it['handle']); e={}
    if not x: miss['absent']+=1; continue
    bul=[]; prose=[]
    for l in lines(x['body_html']):
        isb=l[:1] in '•-–*'; l=l.lstrip('•-–* ').strip()
        m=re.match(r'^([A-Za-zÄÖÜäöü \-]{3,22}):\s*(.+)$',l); k=m and KEY.get(m[1].strip().lower())
        if k: e.setdefault(k,m[2].strip().rstrip('.')); continue
        if m and m[1].strip().lower()=='artikelnummer': continue
        if isb and 4<len(l)<130: bul.append(l.rstrip('.'))
        elif len(l)>12: prose.append(l)
    if 'a' not in e:
        for l in prose+bul:
            m=re.search(r'Artikelnummer:?\s*([A-Z0-9][A-Z0-9\-/ ]{3,24})',l)
            if m: e['a']=m[1].strip(); break
    txt=' '.join(prose)
    mats=[b for b in bul if UP.search(b) and MAT.search(b)]
    if 'o' in e: e['m']=(e['m']+'; ' if 'm' in e else '')+'Obermaterial: '+e.pop('o')
    if 'm' not in e and mats: e['m']='; '.join(mats[:2]); bul=[b for b in bul if b not in mats[:2]]
    if 'm' not in e:  # dans le texte : fragment qui nomme la matière, jamais une phrase entière
        m=re.search(r'(\d{1,3} ?% ?[A-ZÄÖÜ][\wäöüß\-]+(?:,? (?:und )?\d{1,3} ?% ?[A-ZÄÖÜ][\wäöüß\-]+)*)',txt)
        if m: e['m']=m[1]
        else:
            w=[]; 
            for q in re.findall(r'\b(Premium-Leder|Glattleder|Veloursleder|Wildleder|Nubukleder|Nubuk|Suede|Leder|Mesh|Lackleder|Canvas|Fleece|Baumwolle|Nylon|Wolle|Gore-Tex|GORE-TEX|Textil|Synthetik|Polyester|Acryl|Strick|EVA|Gummi)\b',re.sub(r'[-/]',' ',' '.join(q for q in re.split(r'(?<=[.!?]) ',txt) if not re.search(r'passt|kombinier|dazu |zu (Denim|Jeans)|trag(e|bar)',q,re.I)))): 
                if q not in w: w.append(q)
            if w: e['m']=', '.join(w[:4])
    if 'm' not in e:  # dernier recours : mot composé qui nomme la matière (Lederobermaterial, Baumwollstoff, Rippstrick…)
        w=[]
        for q in re.split(r'(?<=[.!?]) ',' '.join(prose+[b+'.' for b in bul])):
            if re.search(r'passt|kombinierbar|dazu |zu (Denim|Jeans)',q,re.I): continue
            for z in re.findall(r'\b[A-ZÄÖÜ][\wäöüß\-‑]*(?:leder|[Mm]esh|fleece|baumwoll\w*|strick|[Cc]anvas[\w\-‑]*)\b|\b(?:Baumwoll|Leder|Mesh|Canvas|Wolle|Fleece)[\w\-‑]*|\bRippstrick\b',q):
                if z not in w and not re.search(r'kragen|futter|label|patch',z): w.append(z)
        if w: e['m']=', '.join(w[:3])
    sole=[b for b in bul if re.search(r'sohle|dämpfung|abzorb|fuelcell|fresh foam|gel\b',b,re.I)]; bul=[b for b in bul if b not in sole]
    for k,l in (('s','Laufsohle: '),('z','Dämpfung: ')):
        if k in e: sole.append(l+e.pop(k))
    if 'i' in e: bul.append('Futter: '+e.pop('i'))
    fit=[b for b in bul if FIT.search(b)]; bul=[b for b in bul if b not in fit]
    if 'f' in e: fit.insert(0,e['f'])
    T={t.lower() for t in x['tags']}; gen=[g for g,ks in (('Damen',('damen','women','womens')),('Herren',('herren','men','mens')),('Kids',('kids','kinder'))) if T&set(ks)]
    if 'Kids' in gen: gen=['Kids']
    e.pop('f',None); r={k:v for k,v in e.items() if k in('m','c','mo','a','g','h')}
    if fit: r['f']=fit[:3]
    if sole: r['s']=sole[:3]
    if bul: r['b']=bul[:6]
    if gen: r['x']=gen
    r['k']=colours(it['handle'])
    # mots de recherche : sans les phrases d'association (« passt zu Camo ») ni les présentations de marque (« Shark und Ape Head sind… »)
    sent=[q for l in lines(x['body_html']) for q in re.split(r'(?<=[.!?:]) ',l) if not re.search(r'passt|passen|dazu |kombinier|begleiter|erkennungszeichen|verbindet (amerikanische|military)|das koreanische label|verträgt|perfekt für',q,re.I)]
    words=re.findall(r"[a-zäöüß0-9][a-zäöüß0-9\-]{2,}",(' '.join(sent)+' '+' '.join(t for t in x['tags'] if not re.match(r'(?i)(stx|sneakerzh|chriss|source|s\d|out of|nicht neu|group|price)',t))).lower())
    r['w']=' '.join(sorted(set(words)-STOP))
    for k in 'mcafs': miss['sans '+k]+=k not in r
    out[it['handle']]=r
json.dump(out,open('public/details.json','w'),ensure_ascii=False,separators=(',',':'))
print(len(out),dict(miss),Path('public/details.json').stat().st_size)
