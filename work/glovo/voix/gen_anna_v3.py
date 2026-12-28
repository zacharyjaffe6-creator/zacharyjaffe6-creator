# Voix « des dernières vidéos » (Dev-Cherche, Impact, Tech) : Anna P sur eleven_v3, stability 0.5, similarity 0.8,
# indications de jeu entre crochets, texte entier d'un seul souffle (2 prises). Clé injectée par le proxy.
import json, base64, hashlib, os, urllib.request
VOIX='cuo3D4C6LVenyV7b2Kpd'; REG={'stability':0.5,'similarity_boost':0.8}
TXT=("[excited] Voici Elzak. [curious] Un site, un CRM, un agent IA ? [confident] Choisis ton outil, on le construit. "
     "Un logiciel pensé pour toi. Conçu à Sion, pour les PME du Valais et de Suisse romande. [warm] Commente devis.")
J='journal.json'; jr=json.load(open(J))
for n in (1,2):
    nom=f'v3_prise_{n}'
    if os.path.exists(nom+'.pcm'): continue
    body=json.dumps({'text':TXT,'model_id':'eleven_v3','voice_settings':REG}).encode()
    rq=urllib.request.Request(f'https://api.elevenlabs.io/v1/text-to-speech/{VOIX}/with-timestamps?output_format=pcm_48000',data=body,
        headers={'xi-api-key':'proxy-injected','Content-Type':'application/json'})
    r=json.load(urllib.request.urlopen(rq,timeout=180))
    a=base64.b64decode(r['audio_base64']); open(nom+'.pcm','wb').write(a)
    json.dump(r.get('alignment'),open(nom+'_align.json','w'),ensure_ascii=False)
    jr[nom]={'voice_id':VOIX,'model':'eleven_v3','settings':REG,'texte':TXT,'sha256':hashlib.sha256(a).hexdigest(),'date':'2026-12-16'}
    json.dump(jr,open(J,'w'),ensure_ascii=False,indent=1)
    print(nom, round(len(a)/2/48000,2),'s', len(TXT),'caractères')
