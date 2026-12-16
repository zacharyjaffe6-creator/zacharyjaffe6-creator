# Génération voix Anna P (ElevenLabs, voix cuo3D4C6LVenyV7b2Kpd, réglages de la prise « vivante ») pour « Choisis ton outil ».
# Clé injectée par le proxy (jamais dans le code). Endpoint with-timestamps : alignement caractère par caractère
# (sert aux sous-titres mot par mot). 2 prises par phrase.
import json, base64, hashlib, os, sys, urllib.request
VOIX='cuo3D4C6LVenyV7b2Kpd'
REG={'stability':0.35,'similarity_boost':0.8,'style':0.4,'use_speaker_boost':True}
PHRASES={
 'p1':'Voici Elzak.',
 'p2':'Un site, un CRM, un agent IA ?',
 'p3':'Choisis ton outil, on le construit sur mesure.',
 'p4':'Un logiciel pensé pour toi.',
 'p4long':'Un seul logiciel, pensé pour ton entreprise.',
 'p5':'Conçu à Sion, pour les PME du Valais et de Suisse romande.',
 'p6':'Commente devis.',
 'p3c':'Choisis ton outil, on le construit.',
}
PRISES={k:(1 if k=='p4long' else 2) for k in PHRASES}
J='journal.json'; jr=json.load(open(J)) if os.path.exists(J) else {}
for k,txt in PHRASES.items():
    for n in range(1,PRISES[k]+1):
        nom=f'{k}_{n}'
        if os.path.exists(nom+'.pcm'): continue
        body=json.dumps({'text':txt,'model_id':'eleven_multilingual_v2','voice_settings':REG}).encode()
        rq=urllib.request.Request(f'https://api.elevenlabs.io/v1/text-to-speech/{VOIX}/with-timestamps?output_format=pcm_48000',data=body,
            headers={'xi-api-key':'proxy-injected','Content-Type':'application/json'})
        r=json.load(urllib.request.urlopen(rq,timeout=120))
        a=base64.b64decode(r['audio_base64']); open(nom+'.pcm','wb').write(a)
        json.dump(r.get('alignment'),open(nom+'_align.json','w'),ensure_ascii=False)
        jr[nom]={'voice_id':VOIX,'model':'eleven_multilingual_v2','settings':REG,'texte':txt,'sha256':hashlib.sha256(a).hexdigest(),'date':'2026-12-16'}
        json.dump(jr,open(J,'w'),ensure_ascii=False,indent=1)
        print(nom, len(a)/2/48000,'s'); sys.stdout.flush()
