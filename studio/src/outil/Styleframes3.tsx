import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {DISPLAY, SANS, Ic} from './ui';
import {L, Robot, ombre, Clair, LogoClair, PointeurClair, EclatClair, O2Fin} from './Styleframes2';

// « Choisis ton outil » — styleframes V3 : VRAIS assets (captures réelles d'elzak.ch et des outils ELZAK,
// vraie carte OpenStreetMap, vrai document de devis). Sources notées dans CLAUDE.md.

const cap = (f: string) => staticFile(`outil/captures/${f}.jpg`);

/** Fenêtre de navigateur sobre contenant une vraie capture. */
export const Fenetre3: React.FC<{f: string; url: string; w: number; ratio?: number; pos?: string}> = ({f, url, w, ratio = 0.625, pos = 'top'}) => (
  <div style={{width: w, borderRadius: w * 0.04, overflow: 'hidden', background: '#FFFFFF', boxShadow: ombre(w / 700)}}>
    <div style={{height: w * 0.07, background: '#F2F1F4', display: 'flex', alignItems: 'center', gap: w * 0.015, padding: `0 ${w * 0.03}px`, borderBottom: '1px solid #E6E4E9'}}>
      {[0, 1, 2].map((i) => (
        <div key={i} style={{width: w * 0.02, height: w * 0.02, borderRadius: '50%', background: '#D5D3D9'}} />
      ))}
      <div
        style={{
          flex: 1,
          height: w * 0.04,
          margin: `0 ${w * 0.06}px`,
          borderRadius: w * 0.02,
          background: '#FFFFFF',
          fontFamily: SANS,
          fontSize: w * 0.025,
          color: '#8A8892',
          display: 'grid',
          placeItems: 'center',
          whiteSpace: 'nowrap',
        }}
      >
        {url}
      </div>
    </div>
    <Img src={cap(f)} style={{display: 'block', width: w, height: w * ratio, objectFit: 'cover', objectPosition: pos}} />
  </div>
);

/* =========================================================== 1. LOGO (réf. 2,25 s) — logo réel d'elzak.ch, version monochrome */
export const O3Logo: React.FC = () => (
  <Clair>
    <AbsoluteFill style={{display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
      <LogoClair tuile={220} nom={190} />
    </AbsoluteFill>
  </Clair>
);

/* =========================================================== 2. BARRE (réf. 4,30 s) */
const CAP_BARRE = [
  {f: 'o_sa-supervision', url: 'Super Agent · supervision (démo)', x: -70, y: 250, w: 540, flou: 3, r: -3},
  {f: 'agent', url: 'elzak.ch/super-agent', x: 600, y: 300, w: 500, flou: 1.5, r: 3},
  {f: 'devis', url: 'elzak.ch/devis', x: 330, y: 140, w: 400, flou: 5, r: 3},
  {f: 'home', url: 'elzak.ch', x: 560, y: 1395, w: 560, flou: 1.5, r: 3},
  {f: 'crm', url: 'CRM garage (démo)', x: -150, y: 1350, w: 560, flou: 9, r: -3},
  {f: 'o_sa-taches', url: 'Super Agent · tâches (démo)', x: 820, y: 1050, w: 420, flou: 5, r: 3},
];
const SUGG3 = [
  {n: 'site', l: 'Site web'},
  {n: 'logiciel', l: 'Logiciel sur mesure'},
  {n: 'crm', l: 'CRM sur mesure'},
  {n: 'auto', l: 'Automatisation'},
  {n: 'ia', l: 'Agent IA'},
];
export const O3Barre: React.FC<{phrase?: string}> = ({phrase = 'Un site ? Un CRM ? Un agent IA ?'}) => {
  const BX = 40;
  const BY = 665;
  const BW = 1000;
  const BH = 150;
  return (
    <Clair>
      {CAP_BARRE.map((c) => (
        <div key={c.f} style={{position: 'absolute', left: c.x, top: c.y, transform: `rotate(${c.r}deg)`, filter: `blur(${c.flou}px)`}}>
          <Fenetre3 f={c.f} url={c.url} w={c.w} />
        </div>
      ))}
      <div
        style={{
          position: 'absolute',
          left: BX,
          top: BY,
          width: BW,
          borderRadius: '75px 75px 40px 40px',
          background: '#FFFFFF',
          boxShadow: `0 1px 6px rgba(32,33,36,0.16), ${ombre(0.9)}, inset 0 1px 0 #FFFFFF`,
          overflow: 'hidden',
        }}
      >
        <div style={{height: BH, display: 'flex', alignItems: 'center', padding: '0 22px 0 44px', gap: 24}}>
          <Ic n="loupe" s={46} c="#70757A" w={2.1} />
          <div style={{flex: 1, fontFamily: SANS, fontWeight: 500, fontSize: 44, color: '#202124', letterSpacing: -0.3, whiteSpace: 'nowrap'}}>
            {phrase}
            <span style={{display: 'inline-block', width: 3.5, height: 54, background: L.violet, marginLeft: 4, verticalAlign: -10}} />
          </div>
          <div
            style={{
              width: 106,
              height: 106,
              borderRadius: '50%',
              background: 'linear-gradient(150deg, #7466FF 0%, #5B4BF0 60%, #4A3BD8 100%)',
              boxShadow: 'inset 0 2px 0 rgba(255,255,255,0.3), 0 6px 14px rgba(91,75,240,0.35)',
              display: 'grid',
              placeItems: 'center',
            }}
          >
            <svg width={50} height={50} viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </div>
        </div>
        <div style={{height: 1.5, margin: '0 44px', background: '#E8E7EB'}} />
        {SUGG3.map((s) => (
          <div key={s.n} style={{height: 100, display: 'flex', alignItems: 'center', gap: 30, padding: '0 44px'}}>
            <Ic n={s.n} s={44} c="#70757A" w={1.9} />
            <span style={{fontFamily: SANS, fontWeight: 500, fontSize: 42, color: '#202124', letterSpacing: -0.3}}>{s.l}</span>
          </div>
        ))}
        <div style={{height: 28}} />
      </div>
      <PointeurClair x={BX + BW - 22 - 106 + 50} y={BY + 72} size={70} />
    </Clair>
  );
};

/* =========================================================== 3. LISTE (réf. 5,95 s) — chaque ligne = vraie page elzak.ch */
const OUTILS3 = [
  {f: 's_site', l: 'Site web', u: 'creation-site-internet'},
  {f: 's_logiciel', l: 'Logiciel sur mesure', u: 'outils-sur-mesure-entreprise'},
  {f: 's_crm', l: 'CRM', u: 'crm-sur-mesure'},
  {f: 's_auto', l: 'Automatisation', u: 'automatisation-entreprise'},
  {f: 's_ia', l: 'Agent IA', u: 'assistant-ia-entreprise'},
];
export const ListeReelle: React.FC<{sel: number; style?: React.CSSProperties}> = ({sel, style}) => (
  <div
    style={{
      position: 'absolute',
      width: 980,
      borderRadius: 64,
      background: '#FFFFFF',
      boxShadow: `0 1px 6px rgba(32,33,36,0.12), ${ombre(1.1)}`,
      padding: '56px 36px 36px',
      ...style,
    }}
  >
    <div style={{fontFamily: DISPLAY, fontWeight: 650, fontSize: 88, color: L.encre, letterSpacing: -2.5, margin: '0 0 30px 18px', lineHeight: 1}}>Choisis ton outil</div>
    {OUTILS3.map((o, i) => {
      const s = i === sel;
      return (
        <div
          key={o.f}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 30,
            height: 156,
            padding: '0 18px',
            borderRadius: 36,
            marginBottom: 6,
            background: s ? '#F1EFFE' : 'transparent',
            boxShadow: s ? `inset 0 0 0 4px ${L.violet}` : undefined,
          }}
        >
          <div style={{width: 196, height: 122, borderRadius: 18, overflow: 'hidden', boxShadow: '0 2px 4px rgba(20,18,30,0.12), 0 8px 18px rgba(20,18,30,0.10)', flexShrink: 0}}>
            <Img src={cap(o.f)} style={{width: 196, height: 122, objectFit: 'cover', objectPosition: 'left top'}} />
          </div>
          <div style={{flex: 1}}>
            <div style={{fontFamily: SANS, fontWeight: s ? 650 : 550, fontSize: 54, color: L.encre, letterSpacing: -1, lineHeight: 1.1}}>{o.l}</div>
            <div style={{fontFamily: SANS, fontWeight: 500, fontSize: 28, color: L.gris2, marginTop: 6}}>elzak.ch/{o.u}</div>
          </div>
          <div style={{width: 58, height: 58, borderRadius: '50%', border: `3px solid ${s ? L.violet : '#D8D6DC'}`, background: s ? L.violet : 'transparent', display: 'grid', placeItems: 'center', flexShrink: 0}}>
            {s && <Ic n="check" s={34} c="#FFFFFF" w={3} />}
          </div>
        </div>
      );
    })}
    <div
      style={{
        marginTop: 24,
        height: 136,
        borderRadius: 40,
        background: 'linear-gradient(180deg, #6A5BFF 0%, #5B4BF0 100%)',
        boxShadow: 'inset 0 2px 0 rgba(255,255,255,0.28), 0 12px 26px rgba(91,75,240,0.3)',
        display: 'grid',
        placeItems: 'center',
        fontFamily: SANS,
        fontWeight: 650,
        fontSize: 52,
        color: '#FFFFFF',
      }}
    >
      Continuer
    </div>
  </div>
);
export const O3Liste: React.FC = () => (
  <Clair>
    <div style={{position: 'absolute', left: 540 - 640, top: 950 - 640, width: 1280, height: 1280, borderRadius: '50%', background: L.violetPale, filter: 'blur(6px)'}} />
    <div style={{position: 'absolute', inset: 0, perspective: 2400}}>
      <div style={{position: 'absolute', inset: 0, transform: 'rotateY(-4deg) rotateX(3deg)'}}>
        <ListeReelle sel={3} style={{left: 50, top: 330}} />
      </div>
    </div>
  </Clair>
);

/* =========================================================== 4. DEVIS (réf. 8,55 s) — vrai document, sans prix */
const LIGNES_DEVIS = [
  {t: 'Logiciel sur mesure', d: 'Outil interne pour la gestion des clients et des devis'},
  {t: 'Automatisation', d: 'Relances de devis et de factures enchaînées automatiquement'},
  {t: 'Assistant IA', d: 'Prépare les réponses aux demandes, vous gardez la décision'},
];
export const DocumentDevis: React.FC<{w?: number}> = ({w = 900}) => {
  const k = w / 900;
  const px = (n: number) => n * k;
  return (
    <div
      style={{
        position: 'relative',
        width: w,
        height: w * 1.414,
        background: 'linear-gradient(180deg, #FFFFFF 0%, #FCFCFB 100%)',
        borderRadius: px(6),
        boxShadow: `0 1px 2px rgba(20,18,30,0.10), ${ombre(1.1 * k)}`,
        padding: `${px(70)}px ${px(70)}px`,
        fontFamily: SANS,
        color: L.encre,
        overflow: 'hidden',
      }}
    >
      {/* en-tête */}
      <div style={{display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between'}}>
        <div style={{display: 'flex', alignItems: 'center', gap: px(16)}}>
          <Robot size={px(70)} trait={L.encre} visage="#FFFFFF" />
          <div>
            <div style={{fontFamily: DISPLAY, fontWeight: 700, fontSize: px(44), letterSpacing: px(1.5), lineHeight: 1}}>ELZAK</div>
            <div style={{fontSize: px(20), color: L.gris, marginTop: px(6)}}>Studio numérique · Sion, Valais</div>
          </div>
        </div>
        <div style={{textAlign: 'right', fontSize: px(20), color: L.gris, lineHeight: 1.5}}>
          elzak.ch
          <br />
          support@elzak.ch
        </div>
      </div>
      <div style={{height: px(2), background: L.encre, margin: `${px(40)}px 0 ${px(36)}px`}} />
      <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end'}}>
        <div>
          <div style={{fontSize: px(22), letterSpacing: px(3), color: L.gris, fontWeight: 600}}>DEVIS</div>
          <div style={{fontFamily: DISPLAY, fontWeight: 700, fontSize: px(64), letterSpacing: px(-1.5), marginTop: px(4)}}>Ta demande</div>
        </div>
      </div>
      <div style={{fontSize: px(24), color: L.gris, marginTop: px(12)}}>N° exemple · Client : ton entreprise</div>
      {/* tampon « Données d'exemple » */}
      <div
        style={{
          position: 'absolute',
          right: px(34),
          top: px(196),
          transform: 'rotate(-8deg)',
          border: `${px(4)}px solid ${L.violet}`,
          color: L.violet,
          borderRadius: px(14),
          padding: `${px(10)}px ${px(22)}px`,
          fontFamily: SANS,
          fontWeight: 700,
          fontSize: px(30),
          letterSpacing: px(1),
          opacity: 0.92,
        }}
      >
        DONNÉES D'EXEMPLE
      </div>
      {/* tableau des prestations, sans prix */}
      <div style={{marginTop: px(80), display: 'flex', fontSize: px(20), letterSpacing: px(2), color: L.gris, fontWeight: 600, paddingBottom: px(14), borderBottom: `${px(1.5)}px solid #DCDAE0`}}>
        <div style={{width: px(60)}}>N°</div>
        <div style={{flex: 1}}>PRESTATION</div>
      </div>
      {LIGNES_DEVIS.map((l, i) => (
        <div key={l.t} style={{display: 'flex', padding: `${px(30)}px 0`, borderBottom: `${px(1.5)}px solid #ECEAEF`}}>
          <div style={{width: px(60), fontSize: px(34), fontWeight: 600, color: L.gris2}}>{i + 1}</div>
          <div style={{flex: 1}}>
            <div style={{fontSize: px(44), fontWeight: 650, letterSpacing: px(-0.6)}}>{l.t}</div>
            <div style={{fontSize: px(30), color: L.gris, marginTop: px(8), lineHeight: 1.35}}>{l.d}</div>
          </div>
        </div>
      ))}
      <div style={{marginTop: px(46), fontSize: px(28), color: L.gris, lineHeight: 1.5}}>
        Réponse sous 24 heures en semaine.
      </div>
    </div>
  );
};
export const O3Devis: React.FC = () => (
  <Clair>
    {/* seconde page derrière : épaisseur d'un vrai document */}
    <div style={{position: 'absolute', inset: 0, perspective: 2600}}>
      <div style={{position: 'absolute', left: 120, top: 250, transform: 'rotateX(10deg) rotateZ(-2deg)', transformOrigin: '50% 100%'}}>
        <div style={{position: 'absolute', left: 18, top: 16, width: 840, height: 840 * 1.414, background: '#F4F3F2', borderRadius: 6, boxShadow: ombre(0.8)}} />
        <DocumentDevis w={840} />
      </div>
    </div>
    {/* action : bouton flottant comme dans une vraie visionneuse */}
    <div
      style={{
        position: 'absolute',
        left: 120,
        right: 120,
        top: 1392,
        height: 124,
        borderRadius: 62,
        background: 'linear-gradient(180deg, #6A5BFF 0%, #5B4BF0 100%)',
        boxShadow: `inset 0 2px 0 rgba(255,255,255,0.28), ${ombre(0.8)}`,
        display: 'grid',
        placeItems: 'center',
        fontFamily: SANS,
        fontWeight: 650,
        fontSize: 52,
        color: '#FFFFFF',
      }}
    >
      Demander mon devis
    </div>
    <PointeurClair x={610} y={1440} size={70} />
    <EclatClair x={-200} y={120} w={560} h={320} r={-32} flou={18} o={0.75} />
    <EclatClair x={800} y={1560} w={480} h={300} r={-20} flou={20} o={0.75} />
  </Clair>
);

/* =========================================================== 6. FIN — inchangée (validée en direction) */
export const O3Fin = O2Fin;
