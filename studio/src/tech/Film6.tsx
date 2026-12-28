// ELZAK · « Encore ce tableur » — V6 : un seul décor, la caméra voyage d'une zone à l'autre. Base : V4 (images de la V3, rejouées sur la voix fluide par Film4Final ; transitions sans trou). Base V3 : rythme plus serré (voix copie +10 % calée sur la musique),
// images nettes (pas de flou décoratif), et des animations qui MONTRENT ce que dit la voix,
// dans le langage de la référence (téléphone qui se redresse, notifications, fond clair à cercles,
// fond violet + orbe, pastille, carte de verre, grand texte, fin).
// Temps des mots : work/tech/voix/v3/plan.json appliqué à la transcription de la prise B.
import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, random, staticFile, useCurrentFrame} from 'remotion';
import {Fonts, L, clamp, OUT, INOUT} from '../elzak2/fx';
import {T, p, entre, VIOLET, BLEU, SANS, PW, PH, MAILS, Notif, FondClair, FondViolet, Orbe, Onde, Mot, Lettres, Icone, ICONES, FPS} from './Film';

const MONO = '"DejaVu Sans Mono", ui-monospace, monospace';
const ENCRE = '#0A0A10';
const VERT = '#1F7A46';
const COUPS = [2.5, 9.95, 16.5, 25.05];
const coup = (sec: number) => COUPS.reduce((m, c) => (sec >= c && sec < c + 0.5 ? Math.max(m, Math.exp(-(sec - c) * 8)) : m), 0);

/** légère poussée de caméra sur les coups forts uniquement (pas de tremblement flou) */
const Cam: React.FC<{children: React.ReactNode}> = ({children}) => {
  const f = useCurrentFrame();
  const c = coup(f / FPS);
  return <AbsoluteFill style={{transform: `scale(${1 + c * 0.035})`}}>{children}</AbsoluteFill>;
};

const Curseur: React.FC<{x: number; y: number; clic?: number; o?: number}> = ({x, y, clic = 0, o = 1}) => (
  <div style={{position: 'absolute', left: x, top: y, opacity: o, zIndex: 50, pointerEvents: 'none'}}>
    {clic > 0 && <div style={{position: 'absolute', left: -26, top: -26, width: 52, height: 52, borderRadius: 26, border: `3px solid ${VIOLET}`, opacity: 1 - clic, transform: `scale(${L(0.4, 1.6, clic)})`}} />}
    <svg width={44} height={54} viewBox="0 0 22 27" style={{filter: 'drop-shadow(0 3px 6px rgba(0,0,0,.35))'}}>
      <path d="M1 1 L1 21 L6.5 16 L10 25 L13.5 23.5 L10 15 L17.5 15 Z" fill="#111" stroke="#fff" strokeWidth={1.6} strokeLinejoin="round" />
    </svg>
  </div>
);

/** texte tapé lettre par lettre avec un curseur clignotant */
const Tape: React.FC<{t: number; d: number; txt: string; caret?: boolean}> = ({t, d, txt, caret = true}) => {
  const f = useCurrentFrame();
  const n = Math.round(clamp((f / FPS - t) / d) * txt.length);
  const fini = n >= txt.length;
  const vis = caret && f / FPS >= t - 0.2 && (!fini || Math.floor(f / 8) % 2 === 0);
  return (
    <span>
      {txt.slice(0, n)}
      {vis && <span style={{display: 'inline-block', width: 3, height: '1.05em', background: VIOLET, verticalAlign: 'text-bottom', marginLeft: 2}} />}
    </span>
  );
};

// ---------------------------------------------------------------- téléphone (onglets qui défilent)
const ONGLETS = [
  {nom: 'Locataires', cols: ['Locataire', 'Appt', 'Loyer', 'Statut']},
  {nom: 'Factures', cols: ['N°', 'Client', 'Montant', 'Payé']},
  {nom: 'Planning', cols: ['Date', 'Intervention', 'Appt', 'Qui']},
  {nom: 'Stock', cols: ['Article', 'Qté', 'Lieu', 'Commande']},
  {nom: 'Baux', cols: ['Bail', 'Début', 'Fin', 'Préavis']},
];
const VAL = [
  [['M. Keller', '4.1', "1'850", 'Payé'], ['Mme Girard', '2.3', "1'420", 'À relancer'], ['M. Roux', '5.2', "2'100", 'Payé'], ['M. Keller', '4.1', "1'850", 'Payé'], ['Mme Blanc', '1.4', "1'290", 'En attente'], ['M. Weber', '3.2', "1'980", 'À relancer'], ['Mme Morel', '6.1', "2'350", 'Payé'], ['M. Huber', '2.1', "1'380", 'Payé'], ['Mme Girard', '2.3', "1'420", 'À relancer'], ['M. Graf', '5.4', "2'050", 'En attente'], ['Mme Perrin', '1.2', "1'190", 'Payé'], ['M. Schmid', '3.3', "1'760", 'À relancer'], ['M. Keller', '4.1', "1'850", 'Payé']],
  [['F-0412', 'Keller', "1'850", 'oui'], ['F-0413', 'Girard', "1'420", 'non'], ['F-0414', 'Roux', "2'100", 'oui'], ['F-0415', 'Blanc', "1'290", '?'], ['F-0416', 'Weber', "1'980", 'non'], ['F-0417', 'Morel', "2'350", 'oui'], ['F-0418', 'Huber', "1'380", 'oui'], ['F-0419', 'Graf', "2'050", '?'], ['F-0420', 'Perrin', "1'190", 'oui'], ['F-0421', 'Schmid', "1'760", 'non'], ['F-0422', 'Keller', "1'850", 'oui'], ['F-0423', 'Fontaine', "2'420", 'oui'], ['F-0424', 'Lambert', "1'510", '?']],
  [['02.03', 'Fuite', '3.2', 'Marc'], ['02.03', 'Clés', '5.1', '?'], ['03.03', 'Peinture', '1.4', 'Léa'], ['04.03', 'Chauffage', '6.1', 'Marc'], ['04.03', 'État des lieux', '2.3', 'Léa'], ['05.03', 'Serrure', '4.1', '?'], ['06.03', 'Fuite', '3.2', 'Marc'], ['07.03', 'Visite', '5.4', 'Léa'], ['08.03', 'Store', '1.2', '?'], ['09.03', 'Ascenseur', '—', 'Marc'], ['10.03', 'Clés', '6.3', 'Léa'], ['11.03', 'Peinture', '2.4', '?'], ['12.03', 'Visite', '3.3', 'Marc']],
  [['Ampoules', '40', 'Cave', 'non'], ['Joints', '12', 'Bureau', 'oui'], ['Cylindres', '3', 'Cave', '?'], ['Filtres', '25', 'Local', 'non'], ['Peinture', '8', 'Cave', 'oui'], ['Silicone', '6', 'Bureau', 'non'], ['Badges', '50', 'Bureau', 'oui'], ['Vis', '300', 'Local', 'non'], ['Robinets', '2', 'Cave', '?'], ['Tuyaux', '9', 'Local', 'oui'], ['Gants', '30', 'Bureau', 'non'], ['Câbles', '15', 'Cave', 'oui'], ['Néons', '7', 'Local', '?']],
  [['B-201', '01.04', '31.03', '3 mois'], ['B-202', '01.10', '30.09', '3 mois'], ['B-203', '01.04', '31.03', '?'], ['B-204', '01.07', '30.06', '3 mois'], ['B-205', '01.01', '31.12', '6 mois'], ['B-206', '01.04', '31.03', '3 mois'], ['B-207', '01.10', '30.09', '?'], ['B-208', '01.04', '31.03', '3 mois'], ['B-209', '01.07', '30.06', '3 mois'], ['B-210', '01.01', '31.12', '?'], ['B-211', '01.04', '31.03', '3 mois'], ['B-212', '01.10', '30.09', '6 mois'], ['B-213', '01.04', '31.03', '3 mois']],
];

const Feuille: React.FC<{o: number}> = ({o}) => {
  const og = ONGLETS[o];
  return (
    <div style={{position: 'absolute', inset: 0, background: '#fff', fontFamily: SANS, color: '#222'}}>
      <div style={{height: 64, display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', padding: '0 34px 8px', fontWeight: 600, fontSize: 19}}>
        <span>9:41</span><span style={{display: 'flex', gap: 6, alignItems: 'center'}}><span style={{width: 26, height: 12, border: '2px solid #222', borderRadius: 3}} /></span>
      </div>
      <div style={{background: VERT, color: '#fff', padding: '16px 22px 14px', fontWeight: 600, fontSize: 18}}>
        Gestion_2026_FINAL_v3.xlsx
        <div style={{fontWeight: 400, opacity: 0.8, fontSize: 14, marginTop: 4}}>Feuille : {og.nom}</div>
      </div>
      <div style={{display: 'grid', gridTemplateColumns: '30px 1.4fr .9fr .9fr 1fr', fontSize: 14}}>
        {['', ...og.cols].map((h, i) => <div key={i} style={{background: '#F2F2F2', borderBottom: '1px solid #ddd', borderRight: '1px solid #e4e4e4', padding: '9px 7px', color: '#555', fontWeight: 600}}>{h}</div>)}
        {VAL[o].map((l, r) => (
          <React.Fragment key={r}>
            <div style={{background: '#F2F2F2', borderBottom: '1px solid #e4e4e4', padding: '12px 4px', color: '#999', textAlign: 'center'}}>{r + 2}</div>
            {l.map((c, i) => <div key={i} style={{borderBottom: '1px solid #e8e8e8', borderRight: '1px solid #eee', padding: '12px 7px', whiteSpace: 'nowrap', overflow: 'hidden', background: o === 0 && l[0] === 'M. Keller' ? '#FFF4C2' : '#fff'}}>{c}</div>)}
          </React.Fragment>
        ))}
      </div>
      {/* barre d'onglets du classeur */}
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 64, background: '#F4F4F4', borderTop: '1px solid #ddd', display: 'flex', alignItems: 'center', gap: 6, padding: '0 10px', fontSize: 14}}>
        {ONGLETS.map((g, i) => (
          <div key={g.nom} style={{padding: '8px 12px', borderRadius: 8, background: i === o ? '#fff' : 'transparent', color: i === o ? VERT : '#777', fontWeight: i === o ? 700 : 500, boxShadow: i === o ? '0 1px 4px rgba(0,0,0,.15)' : 'none', borderBottom: i === o ? `3px solid ${VERT}` : '3px solid transparent'}}>{g.nom}</div>
        ))}
      </div>
    </div>
  );
};

const Telephone3: React.FC<{rx: number; ry?: number; s?: number; x?: number; y?: number; onglet: number; reflet?: number}> = ({rx, ry = 0, s = 1, x = 0, y = 0, onglet, reflet = 0}) => {
  const couches = 18;
  return (
    <>
      <div style={{position: 'absolute', left: '50%', top: '50%', width: PW * 1.05 * s, height: PH * 0.5 * s, marginLeft: (-PW * 1.05 * s) / 2,
        transform: `translate(${x + 30 * s}px, ${y + PH * 0.36 * s}px)`, borderRadius: '50%', background: 'rgba(20,20,35,0.5)', filter: `blur(${50 * s}px)`, opacity: clamp(rx / 40, 0.35, 1)}} />
      <div style={{position: 'absolute', left: '50%', top: '50%', width: PW * s, height: PH * s, marginLeft: (-PW * s) / 2, marginTop: (-PH * s) / 2,
        transform: `translate(${x}px, ${y}px) perspective(${1300 * s}px) rotateX(${rx}deg) rotateY(${ry}deg)`, transformStyle: 'preserve-3d'}}>
        {/* dimensions natives multipliées par s : le texte reste net (pas d'agrandissement d'image) */}
        <div style={{position: 'absolute', left: 0, top: 0, width: PW, height: PH, transform: `scale(${s})`, transformOrigin: '0 0', transformStyle: 'preserve-3d'}}>
          {Array.from({length: couches}).map((_, i) => (
            <div key={i} style={{position: 'absolute', inset: 0, borderRadius: 86, transform: `translateZ(${-(i + 1) * 2.2}px)`,
              background: i < 2 ? '#C9CAD0' : i < couches - 2 ? `linear-gradient(${90 + ry}deg, #3A3B40, #A9AAB0 ${35 + ry * 0.5}%, #2B2C30)` : '#1C1C20'}} />
          ))}
          <div style={{position: 'absolute', inset: 0, borderRadius: 86, padding: 7, background: `linear-gradient(${145 + ry * 2}deg, #E9EAEF 0%, #6E6F75 18%, #2E2F33 50%, #85868C 82%, #D8D9DE 100%)`, boxShadow: 'inset 0 0 0 1.5px rgba(255,255,255,.6)'}}>
            <div style={{position: 'absolute', inset: 7, borderRadius: 80, background: '#050506', padding: 13}}>
              <div style={{position: 'relative', width: '100%', height: '100%', borderRadius: 68, overflow: 'hidden'}}>
                <Feuille o={onglet} />
                <div style={{position: 'absolute', inset: -200, background: `linear-gradient(115deg, transparent ${L(-20, 90, reflet)}%, rgba(255,255,255,.45) ${L(-12, 98, reflet)}%, transparent ${L(-4, 106, reflet)}%)`}} />
                <div style={{position: 'absolute', left: '50%', top: 16, width: 130, height: 36, marginLeft: -65, borderRadius: 20, background: '#000'}} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

// ---------------------------------------------------------------- fenêtre « fiche » qu'on remplit
const Fenetre: React.FC<{outil: string; c: string; t: number; badge: string}> = ({outil, c, t, badge}) => (
  <div style={{width: 640, borderRadius: 30, overflow: 'hidden', background: '#fff', boxShadow: '0 30px 70px rgba(20,20,40,.18), 0 0 0 1.5px rgba(0,0,0,.06)', fontFamily: SANS, position: 'relative'}}>
    <div style={{background: c, color: '#fff', padding: '16px 26px', fontWeight: 700, fontSize: 26, display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
      <span>{outil}</span>
      <span style={{fontFamily: MONO, fontSize: 20, background: 'rgba(255,255,255,.22)', padding: '4px 12px', borderRadius: 10}}>{badge}</span>
    </div>
    <div style={{padding: '24px 28px', display: 'grid', gridTemplateColumns: '170px 1fr', rowGap: 16, fontSize: 28, alignItems: 'center'}}>
      <span style={{color: '#999'}}>Locataire</span>
      <span style={{fontWeight: 700, color: ENCRE, border: '2px solid #E2E2EA', borderRadius: 12, padding: '8px 14px', minHeight: 50}}><Tape t={t} d={0.32} txt="M. Keller" /></span>
      <span style={{color: '#999'}}>Appt</span>
      <span style={{fontWeight: 700, color: ENCRE, border: '2px solid #E2E2EA', borderRadius: 12, padding: '8px 14px', minHeight: 50}}><Tape t={t + 0.3} d={0.12} txt="4.1" caret={false} /></span>
      <span style={{color: '#999'}}>Loyer</span>
      <span style={{fontWeight: 700, color: ENCRE, border: '2px solid #E2E2EA', borderRadius: 12, padding: '8px 14px', minHeight: 50}}><Tape t={t + 0.42} d={0.2} txt="CHF 1'850" caret={false} /></span>
    </div>
  </div>
);

// ---------------------------------------------------------------- film
export const Images6: React.FC = () => {
  const f = useCurrentFrame();
  const sec = f / FPS;

  // ===== A · 0 – 5.85 s : téléphone, un seul mouvement continu =====
  const sceneA = () => {
    const recul = p(f, 0, 2.4, INOUT); // gros plan → plan large, sans coupe
    const face = p(f, 2.45, 0.5, OUT);
    const rx = L(60, 20, recul) * (1 - face);
    const ry = L(-24, -8, recul) * (1 - face) + Math.sin(Math.max(0, sec - 2.45) * 1.3) * 7 * face;
    const s = L(1.9, 1.08, recul) + 0.14 * face + 0.06 * p(f, 2.6, 3.0, INOUT);
    const y = L(620, 260, recul) + L(0, 40, face);
    // « il sert encore de logiciel de gestion » : les feuilles du classeur défilent
    const onglet = sec < 3.8 ? 0 : Math.min(4, Math.floor((sec - 3.8) / 0.3) + 1);
    const ongletFinal = sec >= 5.2 ? 0 : onglet;
    const sortie = p(f, 5.6, 0.3, INOUT);
    const t1 = p(f, 0.85, 0.12) * (1 - p(f, 2.4, 0.15));
    const t2 = p(f, 4.5, 0.15) * (1 - sortie);
    return (
      <AbsoluteFill>
        <Cam>
          <Telephone3 rx={rx} ry={ry} s={s} y={y} onglet={ongletFinal} reflet={p(f, 0.3, 1.6)} />
          {t1 > 0 && (
            <div style={{position: 'absolute', left: 0, right: 0, top: L(560, 330, recul), textAlign: 'center', fontFamily: SANS, fontWeight: 800, fontSize: 108, letterSpacing: -4.5, color: ENCRE, opacity: t1,
              transform: `perspective(1200px) rotateX(${L(26, 4, recul)}deg)`}}>
              <Mot t={0.98}>Encore</Mot> <Mot t={1.24}>ce</Mot> <Mot t={1.45} col={VIOLET}>tableur.</Mot>
            </div>
          )}
          {sec > 2.45 && sec < 4.7 && (
            <div style={{position: 'absolute', left: 0, right: 0, top: 230, textAlign: 'center', fontFamily: SANS, fontWeight: 800, fontSize: 84, letterSpacing: -3, color: ENCRE, opacity: 1 - p(f, 4.4, 0.2), lineHeight: 1.05}}>
              <Mot t={2.5}>Dans</Mot> <Mot t={2.63}>beaucoup</Mot><br /><Mot t={3.1} col={VIOLET}>d'entreprises,</Mot>
            </div>
          )}
          {t2 > 0 && (
            <div style={{position: 'absolute', left: 0, right: 0, top: 220, textAlign: 'center', fontFamily: SANS, fontWeight: 800, fontSize: 92, letterSpacing: -3.5, color: ENCRE, opacity: t2}}>
              <Mot t={4.6}>Logiciel</Mot> <Mot t={5.01}>de</Mot> <Mot t={5.2} col={VIOLET}>gestion ?</Mot>
            </div>
          )}
          {/* étiquette qui suit l'onglet affiché */}
          {sec > 3.8 && sec < 5.3 && (
            <div style={{position: 'absolute', left: 0, right: 0, top: 1650, display: 'flex', justifyContent: 'center'}}>
              <div style={{padding: '12px 28px', borderRadius: 40, background: ENCRE, color: '#fff', fontFamily: SANS, fontWeight: 700, fontSize: 40}}>
                = {ONGLETS[onglet].nom}
              </div>
            </div>
          )}
        </Cam>
      </AbsoluteFill>
    );
  };

  // ===== B · 5.75 – 8.8 s : on tape la même fiche trois fois =====
  const sceneB = () => {
    const entree = p(f, 5.6, 0.3, INOUT);
    const sortie = p(f, 8.62, 0.25, INOUT);
    const W = [
      {outil: 'Tableur', c: VERT, t: 6.11, badge: '1/3', x: 220, y: 470},
      {outil: 'Messagerie', c: '#2F6BE0', t: 6.84, badge: '2/3', x: 220, y: 860},
      {outil: 'Dossier client', c: '#4A4F5B', t: 7.71, badge: '3/3', x: 220, y: 1250},
    ];
    // le curseur passe d'un champ à l'autre
    const cible = sec < 6.84 ? 0 : sec < 7.71 ? 1 : 2;
    const prev = Math.max(0, cible - 1);
    const tr = p(f, [6.0, 6.7, 7.57][cible], 0.18, INOUT);
    const cx = L(W[prev].x + 420, W[cible].x + 420, cible === 0 ? 1 : tr);
    const cy = L(W[prev].y + 150, W[cible].y + 150, cible === 0 ? 1 : tr);
    const clic = clamp((sec - W[cible].t + 0.08) / 0.3);
    return (
      <AbsoluteFill>
        <Cam>
          <div style={{position: 'absolute', left: 0, right: 0, top: 250, textAlign: 'center', fontFamily: SANS, fontWeight: 800, fontSize: 92, letterSpacing: -3.5, color: ENCRE}}>
            <div style={{position: 'absolute', left: 0, right: 0, opacity: 1 - p(f, 7.3, 0.15)}}><Mot t={5.89}>La</Mot> <Mot t={6.68}>même</Mot> <Mot t={6.84}>info.</Mot></div>
            {sec >= 7.3 && <div style={{position: 'absolute', left: 0, right: 0}}><Mot t={7.42}>À</Mot> <Mot t={7.71} col={VIOLET}>trois</Mot> <Mot t={8.0}>endroits.</Mot></div>}
          </div>
          {W.map((w, i) => {
            const k = p(f, 5.45 + i * 0.12, 0.35, OUT);
            return (
              <div key={i} style={{position: 'absolute', left: w.x - 220 + 220, top: w.y, transform: `translateY(${(1 - k) * 60}px)`, opacity: k}}>
                <Fenetre outil={w.outil} c={w.c} t={w.t} badge={w.badge} />
              </div>
            );
          })}
          {/* « copier-coller » qui part de la fiche précédente */}
          {[1, 2].map((i) => {
            const k = p(f, W[i].t - 0.3, 0.3, INOUT);
            if (k <= 0 || sec > W[i].t + 0.5) return null;
            return (
              <div key={i} style={{position: 'absolute', left: 820, top: L(W[i - 1].y + 120, W[i].y + 120, k), padding: '10px 18px', borderRadius: 14, background: VIOLET, color: '#fff', fontFamily: MONO, fontSize: 24, fontWeight: 700}}>
                Ctrl+V
              </div>
            );
          })}
          <Curseur x={cx} y={cy} clic={clic < 1 ? clic : 0} />
        </Cam>
      </AbsoluteFill>
    );
  };

  // ===== C · 8.8 – 10.35 s : tri des e-mails à la main, puis ça déborde =====
  const sceneC = () => {
    const entree = p(f, 8.62, 0.25, INOUT);
    const deborde = p(f, 9.6, 0.4, OUT);
    const fin = p(f, 10.2, 0.2, INOUT);
    const dossiers = ['Loyers', 'Travaux', 'Baux'];
    const glisse = p(f, 8.95, 0.5, INOUT); // un e-mail glissé à la main dans « Travaux »
    const nonLus = Math.round(L(12, 47, p(f, 9.2, 0.8)));
    return (
      <AbsoluteFill>
        <Cam>
          <div style={{position: 'absolute', left: 90, top: 300, width: 900, borderRadius: 34, background: '#fff', boxShadow: '0 30px 70px rgba(20,20,40,.16)', overflow: 'hidden', fontFamily: SANS,
            transform: `scale(${L(1, 0.92, deborde)})`, opacity: L(1, 0.5, deborde)}}>
            <div style={{padding: '22px 30px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #eee'}}>
              <span style={{fontWeight: 800, fontSize: 40, color: ENCRE}}>Boîte de réception</span>
              <span style={{fontWeight: 700, fontSize: 28, color: '#fff', background: '#E0383E', borderRadius: 20, padding: '4px 16px', fontFamily: MONO}}>{nonLus} non lus</span>
            </div>
            <div style={{display: 'flex', gap: 14, padding: '18px 30px'}}>
              {dossiers.map((d) => (
                <div key={d} style={{padding: '10px 22px', borderRadius: 14, border: `2px solid ${d === 'Travaux' && glisse > 0.85 ? VIOLET : '#E2E2EA'}`, fontWeight: 600, fontSize: 26, color: '#555', background: d === 'Travaux' && glisse > 0.85 ? '#EEEBFF' : '#fff'}}>📁 {d}</div>
              ))}
            </div>
            {MAILS.slice(0, 6).map((m, i) => {
              const premier = i === 0;
              const dx = premier ? L(0, 250, glisse) : 0;
              const dy = premier ? L(0, -128, glisse) : 0;
              const sc = premier ? L(1, 0.4, clamp((glisse - 0.6) / 0.4)) : 1;
              return (
                <div key={i} style={{display: 'flex', gap: 18, alignItems: 'center', padding: '18px 30px', borderTop: '1px solid #f0f0f0', background: premier && glisse > 0 ? '#F6F4FF' : '#fff',
                  transform: `translate(${dx}px, ${dy}px) scale(${sc})`, opacity: premier ? 1 - clamp((glisse - 0.85) / 0.15) : 1, boxShadow: premier && glisse > 0 && glisse < 1 ? '0 14px 30px rgba(0,0,0,.15)' : 'none', position: 'relative', zIndex: premier ? 5 : 1}}>
                  <div style={{width: 14, height: 14, borderRadius: 7, background: VIOLET, flex: 'none'}} />
                  <div style={{flex: 1, minWidth: 0}}>
                    <div style={{fontWeight: 700, fontSize: 28, color: ENCRE}}>{m.nom}</div>
                    <div style={{fontSize: 24, color: '#777', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>{m.msg}</div>
                  </div>
                  <span style={{fontSize: 22, color: '#999'}}>{m.h}</span>
                </div>
              );
            })}
          </div>
          <Curseur x={L(640, 880, glisse)} y={L(720, 590, glisse)} o={1 - deborde} />
          {/* ça déborde : les notifications arrivent de partout (comme la référence) */}
          {Array.from({length: 18}).map((_, i) => {
            const k = p(f, 9.55 + i * 0.028, 0.3, OUT);
            if (k <= 0) return null;
            const x = random(`nx${i}`) * 700 - 80;
            const y = 120 + random(`ny${i}`) * 1650;
            const z = 0.55 + random(`nz${i}`) * 0.4;
            return (
              <div key={i} style={{position: 'absolute', left: x, top: y, transform: `translateX(${(1 - k) * (x > 300 ? 400 : -400)}px) scale(${z})`, transformOrigin: 'left top', opacity: k}}>
                <Notif n={MAILS[i % MAILS.length]} />
              </div>
            );
          })}
          {sec > 9.6 && (
            <div style={{position: 'absolute', left: 0, right: 0, top: 880, display: 'flex', justifyContent: 'center', zIndex: 60}}>
              <div style={{padding: '18px 44px', borderRadius: 28, background: '#fff', boxShadow: '0 30px 80px rgba(0,0,0,.22)', fontFamily: SANS, fontWeight: 800, fontSize: 88, letterSpacing: -3.5, color: ENCRE}}>
                <Mot t={9.62}>À</Mot> <Mot t={9.78} col={VIOLET}>la main ?</Mot>
              </div>
            </div>
          )}
        </Cam>
      </AbsoluteFill>
    );
  };

  // ===== D · 10.3 – 13.6 s : fond clair, « ça ralentit » montré par un chargement qui cale =====
  const sceneD = () => {
    const a = p(f, 10.15, 0.35, INOUT);
    const sortie = p(f, 13.35, 0.3, INOUT);
    const ok = p(f, 10.52, 0.3, OUT);
    // barre de progression : rapide, puis ralentit et cale
    const prog = sec < 12.13 ? 0 : sec < 12.5 ? L(0, 0.62, (sec - 12.13) / 0.37) : 0.62 + 0.08 * (1 - Math.exp(-(sec - 12.5) * 1.2));
    const equipe = ['LM', 'SB', 'JR', 'AK', 'CP'];
    return (
      <AbsoluteFill>
        <Cam>
          {sec < 11.6 && (
            <div style={{position: 'absolute', left: 0, right: 0, top: L(860, 760, p(f, 11.4, 0.2)), opacity: 1 - p(f, 11.4, 0.2), textAlign: 'center', fontFamily: SANS, fontWeight: 800, fontSize: 104, letterSpacing: -4, color: ENCRE}}>
              <Lettres t={10.32} txt="Ça fonctionne" pas={0.03} />
              <span style={{display: 'inline-block', marginLeft: 22, width: 84, height: 84, borderRadius: 42, background: '#2BB673', color: '#fff', fontSize: 56, lineHeight: '84px', verticalAlign: 'middle',
                transform: `scale(${ok})`, opacity: ok}}>✓</span>
            </div>
          )}
          {sec >= 11.4 && (
            <div style={{position: 'absolute', left: 0, right: 0, top: 620, textAlign: 'center', fontFamily: SANS, color: ENCRE}}>
              <div style={{fontWeight: 500, fontSize: 62, color: '#4A4A58', letterSpacing: -2}}><Lettres t={11.52} txt="jusqu'au jour où" pas={0.022} /></div>
              <div style={{fontWeight: 800, fontSize: 122, lineHeight: 1.08, marginTop: 14, letterSpacing: -5}}>
                <Lettres t={12.13} txt="ça ralentit" pas={0.03} />
              </div>
              {/* chargement qui cale */}
              <div style={{width: 760, margin: '34px auto 0', opacity: p(f, 12.1, 0.15)}}>
                <div style={{height: 22, borderRadius: 11, background: 'rgba(10,10,16,.08)', overflow: 'hidden'}}>
                  <div style={{height: '100%', width: `${prog * 100}%`, borderRadius: 11, background: `linear-gradient(90deg, ${VIOLET}, ${BLEU})`}} />
                </div>
                <div style={{display: 'flex', justifyContent: 'space-between', marginTop: 12, fontFamily: MONO, fontSize: 26, color: '#6A6A78'}}>
                  <span>Chargement…</span><span>{Math.round(prog * 100)} %</span>
                </div>
              </div>
              <div style={{fontWeight: 800, fontSize: 122, lineHeight: 1.08, letterSpacing: -5, marginTop: 30}}>
                <Lettres t={12.75} txt="tout le monde." pas={0.025} col={(i) => (sec > 12.75 + i * 0.025 + 0.15 ? VIOLET : ENCRE)} />
              </div>
              {/* l'équipe qui attend */}
              <div style={{display: 'flex', justifyContent: 'center', gap: 22, marginTop: 34}}>
                {equipe.map((e, i) => {
                  const k = p(f, 12.8 + i * 0.07, 0.25, OUT);
                  const attend = p(f, 13.0 + i * 0.05, 0.2);
                  return (
                    <div key={e} style={{position: 'relative', width: 96, height: 96, borderRadius: 48, background: `linear-gradient(150deg, ${['#7C8CFF', '#F59E6B', '#5CC8A8', '#C38BFF', '#FF8FA3'][i]}, #2A2F45)`, color: '#fff',
                      display: 'grid', placeItems: 'center', fontFamily: SANS, fontWeight: 700, fontSize: 34, transform: `scale(${k})`, filter: `grayscale(${attend})`}}>
                      {e}
                      <div style={{position: 'absolute', right: -6, bottom: -6, width: 40, height: 40, borderRadius: 20, background: '#fff', display: 'grid', placeItems: 'center', fontSize: 24, opacity: attend, boxShadow: '0 4px 10px rgba(0,0,0,.15)'}}>⏳</div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </Cam>
      </AbsoluteFill>
    );
  };

  // ===== E · 13.6 – 18.55 s : violet, l'orbe, « sur mesure » : les trois fiches deviennent une seule =====
  const sceneE = () => {
    const nait = p(f, 13.6, 0.9, OUT);
    const choc = sec >= 16.5 ? p(f, 16.5, 0.7, OUT) : 0;
    const titre = p(f, 14.6, 0.15) * (1 - p(f, 17.0, 0.2));
    const souligne = p(f, 16.5, 0.45, INOUT);
    const fusion = p(f, 16.55, 0.55, INOUT);
    const ficheOut = p(f, 17.0, 0.25);
    const pill = p(f, 17.1, 0.25) * (1 - p(f, 18.5, 0.1));
    const r = L(4, 90, nait) * (1 + (sec >= 16.5 ? 0.25 * (1 - choc) : 0)) * L(1, 0.65, p(f, 17.0, 0.4));
    const oy = L(1050, 1200, p(f, 17.0, 0.4, INOUT));
    const couleurs = [VERT, '#2F6BE0', '#4A4F5B'];
    return (
      <AbsoluteFill>

        <Cam>
          {sec < 17.0 && <Onde t0={13.7} y={300} />}
          <Orbe x={540} y={oy} r={r} pulse={sec >= 16.5 ? 1 - choc : 0} anneau={nait} />
          {choc > 0 && choc < 1 && <div style={{position: 'absolute', left: 540 - L(60, 700, choc), top: oy - L(60, 700, choc), width: L(120, 1400, choc), height: L(120, 1400, choc), borderRadius: '50%', border: `3px solid rgba(170,180,255,${1 - choc})`}} />}
          {titre > 0 && (
            <div style={{position: 'absolute', left: 0, right: 0, top: 470, textAlign: 'center', fontFamily: SANS, color: '#fff', opacity: titre}}>
              <div style={{fontWeight: 400, fontSize: 60, letterSpacing: -1.5, color: '#D8D4FF'}}>
                <Mot t={14.68}>À Sion,</Mot> <Mot t={15.28} style={{fontWeight: 800, color: '#fff'}}>Elzak</Mot> <Mot t={15.59}>développe</Mot>
              </div>
              <div style={{fontSize: 100, letterSpacing: -4, marginTop: 10, display: 'inline-block', position: 'relative'}}>
                <Mot t={15.98} style={{fontWeight: 300}}>des outils</Mot>{' '}
                <Mot t={16.45} style={{fontWeight: 800, color: '#B9B2FF'}}>sur mesure</Mot>
                <div style={{position: 'absolute', left: 0, bottom: -16, height: 3, width: `${souligne * 100}%`, backgroundImage: 'linear-gradient(90deg, rgba(185,178,255,.9) 50%, transparent 50%)', backgroundSize: '12px 3px'}} />
              </div>
            </div>
          )}
          {/* les trois fiches recopiées convergent vers l'orbe et n'en font plus qu'une */}
          {sec >= 16.4 && ficheOut < 1 && (
            <>
              {couleurs.map((c, i) => {
                const k = p(f, 16.4, 0.3, OUT);
                const x0 = [-330, 0, 330][i];
                return (
                  <div key={i} style={{position: 'absolute', left: 540 - 130 + L(x0, 0, fusion), top: 1500 + L(0, -60, fusion), width: 260, height: 120, borderRadius: 20, background: '#fff', overflow: 'hidden',
                    opacity: k * (i === 1 ? 1 : 1 - fusion) * (1 - ficheOut), boxShadow: '0 20px 50px rgba(0,0,0,.4)', fontFamily: SANS}}>
                    <div style={{height: 30, background: fusion > 0.95 ? VIOLET : c}} />
                    <div style={{padding: '12px 18px', fontWeight: 700, fontSize: 26, color: ENCRE}}>M. Keller · 4.1</div>
                  </div>
                );
              })}
              <div style={{position: 'absolute', left: 0, right: 0, top: 1660, textAlign: 'center', fontFamily: MONO, fontSize: 28, color: '#C9C2FF', opacity: clamp((fusion - 0.8) * 5) * (1 - ficheOut)}}>3 saisies → 1 fiche</div>
            </>
          )}
          {pill > 0 && (
            <div style={{position: 'absolute', left: 0, right: 0, top: 820, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: pill}}>
              <div style={{fontFamily: SANS, fontSize: 32, color: '#9A96B8', marginBottom: 14}}><Mot t={17.03}>pour les</Mot></div>
              <div style={{padding: '18px 56px', borderRadius: 30, background: 'rgba(255,255,255,.12)', border: '1.5px solid rgba(255,255,255,.22)', boxShadow: '0 20px 60px rgba(0,0,0,.4)',
                fontFamily: SANS, fontWeight: 400, fontSize: 104, letterSpacing: -3, color: '#fff'}}>
                <Lettres t={17.5} txt="Fiduciaires" pas={0.025} />
              </div>
            </div>
          )}
        </Cam>
      </AbsoluteFill>
    );
  };

  // ===== F · 18.5 – 21.9 s : « Régies immobilières » puis la carte des métiers =====
  const sceneF = () => {
    const glow = p(f, 18.5, 0.3);
    const glowOut = p(f, 19.75, 0.2);
    const carte = p(f, 19.8, 0.45, INOUT);
    const sortie = p(f, 21.7, 0.25, INOUT);
    const items: [string, string, number][] = [['Fiduciaires', ICONES.fidu, 19.95], ['Régies immobilières', ICONES.regie, 20.02], ['Garages', ICONES.garage, 20.06], ['Artisans', ICONES.artisan, 21.0]];
    return (
      <AbsoluteFill>
        <Cam>
          {carte < 1 && <Orbe x={540} y={L(1200, 1500, carte)} r={58 * (1 - carte)} anneau={1 - carte} />}
          {glowOut < 1 && (
            <div style={{position: 'absolute', left: 0, right: 0, top: 760, textAlign: 'center', fontFamily: SANS, fontWeight: 800, fontSize: 112, letterSpacing: -4.5, lineHeight: 1.02, opacity: (1 - glowOut) * glow,
              color: '#fff', textShadow: `0 0 ${L(50, 16, glow)}px rgba(120,150,255,.9), 0 0 ${L(100, 36, glow)}px rgba(91,75,240,.7)`}}>
              <Lettres t={18.5} txt="Régies" pas={0.02} /><br />
              <Lettres t={18.98} txt="immobilières" pas={0.022} />
            </div>
          )}
          {carte > 0 && (
            <div style={{position: 'absolute', left: 540 - L(40, 340, carte), top: 640, width: L(80, 680, carte), height: 640, borderRadius: 56, border: '2px solid rgba(255,255,255,.6)',
              background: `rgba(160,150,230,${0.16 * carte})`, boxShadow: '0 50px 120px rgba(0,0,0,.5), inset 0 0 40px rgba(255,255,255,.08)', overflow: 'hidden'}}>
              <div style={{margin: 18, height: 116, borderRadius: 42, background: 'linear-gradient(180deg, #8C95E8, #5361C4)', opacity: p(f, 20.0, 0.25), display: 'flex', alignItems: 'center', padding: '0 36px',
                fontFamily: SANS, fontWeight: 700, fontSize: 50, color: '#fff', letterSpacing: -1, whiteSpace: 'nowrap'}}>Outils sur mesure</div>
              <div style={{padding: '22px 44px', display: 'flex', flexDirection: 'column', gap: 34}}>
                {items.map(([t, d, ti]) => {
                  const k = p(f, ti, 0.25);
                  const actif = t === 'Régies immobilières';
                  return (
                    <div key={t} style={{display: 'flex', alignItems: 'center', gap: 24, opacity: k, transform: `translateX(${(1 - k) * 50}px)`, fontFamily: SANS, fontSize: 44, fontWeight: actif ? 800 : 500, color: actif ? '#fff' : '#E4E2F5', whiteSpace: 'nowrap'}}>
                      <Icone d={d} />{t}
                      <span style={{marginLeft: 'auto', width: 40, height: 40, borderRadius: 20, background: '#2BB673', color: '#fff', fontSize: 24, display: 'grid', placeItems: 'center', transform: `scale(${p(f, ti + 0.15, 0.2, OUT)})`}}>✓</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </Cam>
      </AbsoluteFill>
    );
  };

  // ===== G · 21.85 – 25.9 s : « un logiciel qui suit » montré par une carte qui suit le curseur =====
  const sceneG = () => {
    const a = p(f, 21.6, 0.35, INOUT);
    const l1 = 1 - p(f, 24.85, 0.1);
    const pas = p(f, 25.05, 0.2, OUT);
    const inv = p(f, 25.21, 0.3, OUT);
    const flip = p(f, 25.3, 0.45, INOUT);
    const zoom = p(f, 25.6, 0.3, [0.7, 0, 0.84, 0]);
    // trajet du curseur ; la carte « logiciel » le suit avec un léger retard
    const chemin = (t: number) => ({x: 300 + Math.sin(t * 2.1) * 280, y: 1350 + Math.sin(t * 3.3) * 110});
    const c = chemin(sec);
    const s2 = chemin(sec - 0.18);
    const suit = p(f, 22.74, 0.3);
    return (
      <AbsoluteFill>
        <Cam>
          {l1 > 0 && (
            <>
              <div style={{position: 'absolute', left: 70, right: 70, top: 560, fontFamily: SANS, color: ENCRE, opacity: l1}}>
                <div style={{fontWeight: 500, fontSize: 64, color: '#4A4A58', letterSpacing: -2}}>
                  <Mot t={21.92}>Un</Mot> <Mot t={22.06}>logiciel</Mot> <Mot t={22.48}>qui</Mot> <Mot t={22.74} col={VIOLET}>suit</Mot>
                </div>
                <div style={{fontWeight: 800, fontSize: 134, lineHeight: 1.0, marginTop: 14, letterSpacing: -6}}>
                  <Mot t={22.94}>votre</Mot> <Mot t={23.32}>façon</Mot><br /><Mot t={23.63}>de</Mot> <Mot t={23.92} col={VIOLET}>travailler.</Mot>
                </div>
              </div>
              <div style={{position: 'absolute', left: s2.x + 40, top: s2.y + 40, width: 300, padding: '18px 22px', borderRadius: 24, background: '#fff', boxShadow: '0 24px 60px rgba(20,20,40,.18), 0 0 0 1.5px rgba(91,75,240,.25)',
                fontFamily: SANS, opacity: suit * l1}}>
                <div style={{display: 'flex', alignItems: 'center', gap: 12}}>
                  <div style={{width: 40, height: 40, borderRadius: 12, background: VIOLET}} />
                  <div style={{fontWeight: 700, fontSize: 26, color: ENCRE}}>Votre outil</div>
                </div>
                <div style={{height: 10, borderRadius: 5, background: '#ECEAF8', marginTop: 14}} />
                <div style={{height: 10, width: '70%', borderRadius: 5, background: '#ECEAF8', marginTop: 10}} />
              </div>
              <Curseur x={c.x} y={c.y} o={suit * l1} />
            </>
          )}
          {sec >= 25.0 && (
            <div style={{position: 'absolute', left: 0, right: 0, top: 860, textAlign: 'center', fontFamily: SANS, fontWeight: 800, fontSize: 156, letterSpacing: -7, color: ENCRE,
              transform: `scale(${L(1, 12, zoom)})`, transformOrigin: '50% 50%'}}>
              <span style={{display: 'inline-block', opacity: pas, transform: `scale(${L(1.3, 1, pas)})`}}>Pas</span>{' '}
              <span style={{display: 'inline-block', color: VIOLET, opacity: inv, transform: `perspective(800px) rotateX(${Math.sin(flip * Math.PI) * 180}deg)`}}>l'inverse.</span>
            </div>
          )}
        </Cam>
        <AbsoluteFill style={{background: '#000', opacity: p(f, 25.75, 0.15)}} />
      </AbsoluteFill>
    );
  };

  // ===== H · 25.85 – 28.6 s : fin (comme l'outro de la référence : logo + adresse) =====
  const sceneH = () => {
    const k = p(f, 25.9, 0.45, OUT);
    const pulse = sec >= 28.5 ? 0 : 0;
    return (
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
        <div style={{position: 'absolute', width: 560, height: 560, borderRadius: '50%', background: 'radial-gradient(circle, rgba(91,75,240,.45), transparent 65%)', opacity: k}} />
        <div style={{opacity: k, transform: `translateY(${(1 - k) * 40}px) scale(${1 + pulse + 0.05 * p(f, 26.2, 2.4, INOUT)})`, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
          <div style={{width: 200, height: 200, borderRadius: 52, background: '#fff', display: 'grid', placeItems: 'center', boxShadow: '0 0 70px rgba(91,75,240,.7)'}}>
            <Img src={staticFile('elzak/logo/elzak-mark.svg')} style={{width: 148, height: 148}} />
          </div>
          <div style={{marginTop: 46, fontFamily: SANS, fontWeight: 800, fontSize: 104, letterSpacing: -2, color: '#fff'}}>ELZAK</div>
          <div style={{marginTop: 6, fontFamily: SANS, fontWeight: 500, fontSize: 44, color: '#B9B2FF', opacity: p(f, 26.3, 0.35)}}>elzak.ch</div>
          <div style={{marginTop: 20, fontFamily: SANS, fontWeight: 500, fontSize: 30, letterSpacing: 6, textTransform: 'uppercase', color: '#8A86A8', opacity: p(f, 26.6, 0.35)}}>Studio numérique · Sion</div>
        </div>
      </AbsoluteFill>
    );
  };

  const scenes: [string, () => React.ReactNode, number, number][] = [
    ['A', sceneA, 0, 6.4], ['B', sceneB, 5.1, 9.25], ['C', sceneC, 8.25, 10.85], ['D', sceneD, 9.9, 14.2],
    ['E', sceneE, 13.0, 18.75], ['F', sceneF, 18.45, 22.2], ['G', sceneG, 21.1, 26.0], ['H', sceneH, 25.7, 40],
  ];
  const cam = camera(sec);
  return (
    <Fonts>
      <AbsoluteFill style={{background: fond(sec), overflow: 'hidden'}}>
        <div style={{position: 'absolute', left: 0, top: 0, width: 0, height: 0,
          transform: `translate(540px, 960px) scale(${cam.z}) rotate(${cam.r}deg) translate(${-cam.x}px, ${-cam.y}px)`}}>
          <Decor sec={sec} />
          {scenes.map(([id, rendu, a, b]) => {
            if (sec < a || sec >= b) return null;
            const pn = PANNEAUX[id];
            return (
              <div key={id} style={{position: 'absolute', left: pn.x - 540, top: pn.y - 960, width: 1080, height: 1920, transform: `rotate(${pn.r}deg)`}}>
                {rendu()}
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
    </Fonts>
  );
};

// ---------------------------------------------------------------- le décor unique et la caméra
type Pn = {x: number; y: number; r: number};
const PANNEAUX: Record<string, Pn> = {
  A: {x: 0, y: 0, r: 0},
  B: {x: 1700, y: -420, r: 7},
  C: {x: 3350, y: 260, r: -5},
  D: {x: 4100, y: 2350, r: 4},
  E: {x: 3000, y: 4500, r: -6},
  F: {x: 3000, y: 4500, r: -6},
  G: {x: 900, y: 5200, r: 5},
  H: {x: 900, y: 5200, r: 5},
};
// trajets (temps de départ, durée, de, vers) : la caméra recule pendant le virage puis se repose
const TRAJETS: [number, number, string, string][] = [
  [5.15, 1.05, 'A', 'B'], [8.3, 0.85, 'B', 'C'], [9.95, 0.8, 'C', 'D'], [13.05, 1.0, 'D', 'E'], [21.15, 0.95, 'F', 'G'],
];
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const camera = (sec: number) => {
  let de = PANNEAUX.A;
  let vers = PANNEAUX.A;
  let k = 1;
  let ici = 'A';
  for (const [t, d, a, b] of TRAJETS) {
    if (sec >= t) {
      de = PANNEAUX[a]; vers = PANNEAUX[b]; k = clamp((sec - t) / d); ici = b;
    }
  }
  const e = ease(k);
  // courbe : point de contrôle décalé sur le côté pour faire un virage
  const mx = (de.x + vers.x) / 2 + (vers.y - de.y) * 0.35;
  const my = (de.y + vers.y) / 2 - (vers.x - de.x) * 0.35;
  const bx = (1 - e) * (1 - e) * de.x + 2 * (1 - e) * e * mx + e * e * vers.x;
  const by = (1 - e) * (1 - e) * de.y + 2 * (1 - e) * e * my + e * e * vers.y;
  const recul = Math.sin(Math.PI * e) * 0.42;
  // petite dérive permanente : la caméra ne s'arrête jamais complètement
  const dx = Math.sin(sec * 0.7) * 18;
  const dy = Math.cos(sec * 0.55) * 22;
  const z = (1 - recul) * (1 + 0.025 * Math.sin(sec * 0.4));
  return {x: bx + dx, y: by + dy, z, r: -L(de.r, vers.r, e), ici};
};

// couleur de fond qui glisse d'une zone à l'autre
const ZONES: [number, number, number, number][] = [
  // temps, r, g, b
  [0, 243, 243, 247], [9.95, 243, 243, 247], [10.75, 226, 237, 249], [13.05, 226, 237, 249], [13.5, 150, 140, 235], [14.05, 7, 3, 26],
  [21.15, 7, 3, 26], [21.6, 150, 140, 235], [22.1, 255, 255, 255], [25.7, 255, 255, 255], [25.9, 0, 0, 0],
];
const fond = (sec: number) => {
  let c = ZONES[0];
  for (let i = 1; i < ZONES.length; i++) {
    const [a, b] = [ZONES[i - 1], ZONES[i]];
    if (sec <= b[0]) {
      const t = clamp((sec - a[0]) / Math.max(0.001, b[0] - a[0]));
      return `rgb(${Math.round(L(a[1], b[1], t))}, ${Math.round(L(a[2], b[2], t))}, ${Math.round(L(a[3], b[3], t))})`;
    }
    c = b;
  }
  return `rgb(${c[1]}, ${c[2]}, ${c[3]})`;
};

/** décor posé dans le monde : il défile avec la caméra (sensation de déplacement) */
const Decor: React.FC<{sec: number}> = ({sec}) => {
  const sombre = clamp((sec - 13.3) / 0.75) * (1 - clamp((sec - 21.2) / 0.8));
  const point = sombre > 0.5 ? `rgba(200,195,255,${0.12 + 0.1 * sombre})` : 'rgba(20,20,40,0.10)';
  return (
    <>
      <div style={{position: 'absolute', left: -3000, top: -3000, width: 11000, height: 12000,
        backgroundImage: `radial-gradient(circle, ${point} 2.6px, transparent 3.2px)`, backgroundSize: '90px 90px'}} />
      {/* anneaux autour de la zone claire (comme la référence) */}
      <svg style={{position: 'absolute', left: PANNEAUX.D.x - 1600, top: PANNEAUX.D.y - 1600, overflow: 'visible'}} width={3200} height={3200}>
        <g transform={`rotate(${sec * 4} 1600 1600)`}>
          {[300, 480, 680, 900, 1150, 1420].map((R, i) => (
            <circle key={i} cx={1600} cy={1600} r={R} fill="none" stroke="#FFFFFF" strokeWidth={i % 2 ? 2.5 : 4} strokeDasharray={i === 2 ? '900 300' : undefined} opacity={0.9 - i * 0.1} />
          ))}
        </g>
      </svg>
      {/* halos violets de la zone sombre */}
      <div style={{position: 'absolute', left: PANNEAUX.E.x - 1500, top: PANNEAUX.E.y - 1700, width: 3000, height: 3400, opacity: sombre,
        background: `radial-gradient(40% 30% at ${50 + Math.sin(sec * 0.4) * 12}% 30%, #2A0F6EAA 0%, transparent 70%), radial-gradient(45% 35% at 30% 72%, #1B0A5ABB 0%, transparent 70%), radial-gradient(35% 25% at 78% 55%, #3A147077 0%, transparent 70%)`}} />
      {/* traînée lumineuse qui relie les zones : le chemin de la caméra */}
      <svg style={{position: 'absolute', left: -1000, top: -1500, overflow: 'visible'}} width={10} height={10}>
        <path d={`M ${0 + 1000} ${0 + 1500} Q ${1000 + 850 - 147} ${1500 - 210 - 595} ${1000 + 1700} ${1500 - 420} T ${1000 + 3350} ${1500 + 260} T ${1000 + 4100} ${1500 + 2350} T ${1000 + 3000} ${1500 + 4500} T ${1000 + 900} ${1500 + 5200}`}
          fill="none" stroke={sombre > 0.5 ? 'rgba(160,150,255,.35)' : 'rgba(91,75,240,.18)'} strokeWidth={6} strokeDasharray="2 26" strokeLinecap="round" />
      </svg>
    </>
  );
};
