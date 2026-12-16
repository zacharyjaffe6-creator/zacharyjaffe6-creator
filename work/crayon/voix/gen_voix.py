# « Crayon » — voix Dev-Cherche : Anna P, eleven_v3, stability 0.5, similarity 0.8, indications de jeu, texte d'un seul souffle.
# Clé injectée par le proxy (jamais dans le code). 2 prises.
import json, base64, hashlib, os, urllib.request
VOIX='cuo3D4C6LVenyV7b2Kpd'; REG={'stability':0.5,'similarity_boost':0.8}
TXT=("[curious] T'as attendu huit secondes... pour un crayon qui n'existe pas. [confident] On l'a créé de zéro. "
     "Imagine ce qu'on peut créer pour ton entreprise. Un site qui fait passer tes visiteurs à l'action. "
     "Un logiciel taillé pour ton métier. Des tâches répétitives qui se font toutes seules. "
     "Un assistant IA qui prépare tes réponses. [warm] Elzak. Sion. Commente devis.")
J='journal.json'; jr=json.load(open(J)) if os.path.exists(J) else {}
for n in (1,2):
    nom=f'prise_{n}'
    if os.path.exists(nom+'.pcm'): continue
    body=json.dumps({'text':TXT,'model_id':'eleven_v3','voice_settings':REG}).encode()
    rq=urllib.request.Request(f'https://api.elevenlabs.io/v1/text-to-speech/{VOIX}/with-timestamps?output_format=pcm_48000',data=body,
        headers={'xi-api-key':'proxy-injected','Content-Type':'application/json'})
    r=json.load(urllib.request.urlopen(rq,timeout=240))
    a=base64.b64decode(r['audio_base64']); open(nom+'.pcm','wb').write(a)
    json.dump(r.get('alignment'),open(nom+'_align.json','w'),ensure_ascii=False)
    jr[nom]={'voice_id':VOIX,'model':'eleven_v3','settings':REG,'texte':TXT,'sha256':hashlib.sha256(a).hexdigest(),'date':'2026-12-16'}
    json.dump(jr,open(J,'w'),ensure_ascii=False,indent=1)
    print(nom, round(len(a)/2/48000,2),'s', len(TXT),'caractères')
