import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {CameraMotionBlur} from '@remotion/motion-blur';
import {Fonts} from '../elzak2/fx';
import {C, DISPLAY, SANS, Grain, RobotMono, Pointeur, Icone} from '../connect2/ui';
import MOTS from './mots.json';

// « Crayon » — ELZAK. Plan macro 3D (Blender, fait par nous) : la pointe d'un crayon descend vers une aiguille sans la toucher.
// Puis : le crayon n'existe pas (fil de fer) → ce qu'on crée pour une entreprise : site, logiciel, automatisations, assistant IA.
// Voix : Anna P (recette Dev-Cherche), d'un seul souffle, posée à V0. Aucune musique intégrée.

export const FPS = 60;
export const V0 = 6.6; // départ de la voix (s) — « secondes » se termine à ~8,7 s, après 8 s réelles de crayon
export const DUREE = 28.8;
export const TOTAL = Math.round(DUREE * FPS);

type Mot = [string, number, number];
const M = (MOTS as Mot[]).map(([w, a, b]) => ({w, a: a + V0, b: b + V0}));
/** instant (s) du n-ième mot qui commence par `deb` */
const T = (deb: string, n = 0) => M.filter((m) => m.w.toLowerCase().startsWith(deb.toLowerCase()))[n].a;

// repères (calés sur la voix)
const R = {
  huit: T('huit'),
  pour: T('pour'),
  existe: T("n'existe"),
  on: T('On'),
  zero: T('zéro'),
  imagine: T('Imagine'),
  entreprise: T('entreprise'),
  site: T('site'),
  action: T("l'action"),
  logiciel: T('logiciel'),
  metier: T('métier'),
  taches: T('tâches'),
  seules: T('seules'),
  assistant: T('assistant'),
  reponses: T('réponses'),
  elzak: T('Elzak'),
  sion: T('Sion'),
  commente: T('Commente'),
  devis: T('devis'),
};
const FREEZE = 8.0; // le crayon se fige
const FIL0 = R.existe + 0.55; // le fil de fer commence à reculer
const SC = {site: R.site - 0.45, logiciel: R.logiciel - 0.35, taches: R.taches - 0.3, ia: R.assistant - 0.3, fin: R.elzak - 0.35};

const bz = (a: number, b: number, c: number, d: number) => Easing.bezier(a, b, c, d);
const OUT = bz(0.16, 1, 0.3, 1);
const IN = bz(0.7, 0, 0.84, 0);
const INOUT = bz(0.76, 0, 0.24, 1);
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const L = (a: number, b: number, t: number) => a + (b - a) * t;
const pr = (s: number, a: number, d: number, e = OUT) =>
  interpolate(s, [a, a + d], [0, 1], {easing: e, extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

/* ─────────────────────────── typographie cinétique ─────────────────────────── */
/** Un mot qui monte d'un masque avec flou de mouvement, puis sort vers le haut. */
const MotMasque: React.FC<{s: number; t: number; out?: number; children: React.ReactNode; style?: React.CSSProperties; dur?: number}> = ({
  s, t, out, children, style, dur = 0.5,
}) => {
  const k = pr(s, t, dur);
  const v = Math.abs(pr(s, t, dur) - pr(s - 1 / FPS, t, dur));
  const ko = out === undefined ? 0 : pr(s, out, 0.32, IN);
  const flou = Math.min(18, v * 340) + ko * 16;
  return (
    <span style={{display: 'inline-block', overflow: 'hidden', verticalAlign: 'top', padding: '0.06em 0.04em 0.14em'}}>
      <span
        style={{
          display: 'inline-block',
          transform: `translateY(${L(105, 0, k) - ko * 70}%)`,
          opacity: clamp(k * 3) * (1 - ko),
          filter: flou > 0.4 ? `blur(${flou.toFixed(1)}px)` : undefined,
          whiteSpace: 'pre',
          ...style,
        }}
      >
        {children}
      </span>
    </span>
  );
};

type Ligne = {mots: {txt: string; t: number; violet?: boolean}[]; size: number; poids?: number};
/** Bloc de lignes centrées ; tout sort ensemble à `out`. */
const Bloc: React.FC<{s: number; lignes: Ligne[]; out: number; top: number; gris?: boolean}> = ({s, lignes, out, top}) => {
  if (s < lignes[0].mots[0].t - 0.1 || s > out + 0.5) return null;
  return (
    <div style={{position: 'absolute', left: 60, right: 60, top, textAlign: 'center'}}>
      {lignes.map((l, i) => (
        <div key={i} style={{fontFamily: DISPLAY, fontWeight: l.poids ?? 600, fontSize: l.size, lineHeight: 1.0, letterSpacing: -l.size * 0.035, color: C.blanc}}>
          {l.mots.map((m, j) => (
            <React.Fragment key={j}>
              <MotMasque s={s} t={m.t} out={out + j * 0.02} style={{color: m.violet ? C.violetClair : C.blanc}}>
                {m.txt}
              </MotMasque>
              {j < l.mots.length - 1 ? ' ' : ''}
            </React.Fragment>
          ))}
        </div>
      ))}
    </div>
  );
};

/* ─────────────────────────── 1. plan macro + chrono ─────────────────────────── */
const fmt = (x: number) => {
  const sec = Math.floor(x);
  const cs = Math.floor((x - sec) * 100);
  return `${String(sec).padStart(2, '0')},${String(cs).padStart(2, '0')}`;
};
const Chrono: React.FC<{s: number}> = ({s}) => {
  const t = Math.min(s, FREEZE);
  const apparait = pr(s, 0.5, 0.8);
  const fige = pr(s, FREEZE, 0.35);
  const sort = pr(s, R.huit + 0.2, 0.4, IN);
  if (sort >= 1) return null;
  return (
    <div
      style={{
        position: 'absolute', left: 540 - 230, width: 460, top: 1310, padding: '22px 0 26px', borderRadius: 36, textAlign: 'center', opacity: apparait * (1 - sort),
        background: 'rgba(10,10,13,0.55)', backdropFilter: 'blur(18px)', border: '1.5px solid rgba(255,255,255,0.07)',
        transform: `translateY(${-sort * 40}px) scale(${1 + fige * 0.12})`, filter: sort > 0 ? `blur(${sort * 10}px)` : undefined,
      }}
    >
      <div style={{fontFamily: SANS, fontWeight: 500, fontSize: 30, letterSpacing: 6, color: C.gris2, marginBottom: 12}}>TEMPS D'ATTENTE</div>
      <div
        style={{
          fontFamily: SANS, fontWeight: 400, fontSize: 92, fontVariantNumeric: 'tabular-nums', letterSpacing: 2,
          color: fige > 0 ? `rgba(${L(244, 140, fige)},${L(244, 128, fige)},${L(246, 255, fige)},1)` : C.blanc,
        }}
      >
        {fmt(t)}
        <span style={{fontSize: 46, color: C.gris, marginLeft: 10}}>s</span>
      </div>
    </div>
  );
};

/** Cote technique entre les deux pointes (apparaît quand la caméra s'est posée). */
const Cote: React.FC<{s: number}> = ({s}) => {
  const k = pr(s, 5.4, 0.9);
  const ko = pr(s, R.existe - 0.1, 0.25, IN);
  if (k <= 0 || ko >= 1) return null;
  const y1 = TIP.haut, y2 = TIP.bas, x = TIP.x + 90;
  const ecart = (0.12 + 15.5 * Math.exp(-Math.min(s, FREEZE) * 0.72)).toFixed(2).replace('.', ',');
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: (1 - ko) * 0.95}}>
      <g stroke="rgba(244,244,246,0.75)" strokeWidth={2} fill="none">
        <path d={`M${x - 70} ${y1} H${x + 14}`} strokeDasharray={90} strokeDashoffset={90 * (1 - k)} />
        <path d={`M${x - 52} ${y2} H${x + 14}`} strokeDasharray={90} strokeDashoffset={90 * (1 - k)} />
        <path d={`M${x} ${y1} V${y2}`} />
      </g>
      <text x={x + 34} y={(y1 + y2) / 2 + 12} fill={C.blanc} style={{fontFamily: SANS, fontSize: 34, fontWeight: 500, fontVariantNumeric: 'tabular-nums'}} opacity={k}>
        {ecart} mm
      </text>
    </svg>
  );
};
// position des pointes dans l'image finale du plan (mesurée sur le rendu)
const TIP = {x: 545, haut: 948, bas: 968};

/** Balayage violet : le crayon réel devient un modèle 3D. */
const Scan: React.FC<{s: number; t0: number}> = ({s, t0}) => {
  const k = pr(s, t0, 0.55, INOUT);
  if (s < t0 || k >= 1) return null;
  const y = L(-40, 1960, k);
  return (
    <>
      <div style={{position: 'absolute', left: 0, right: 0, top: y - 1, height: 3, background: '#B9B2FF', boxShadow: '0 0 24px 6px rgba(91,75,240,0.85), 0 0 90px 20px rgba(91,75,240,0.35)'}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: y - 180, height: 180, background: 'linear-gradient(180deg, rgba(91,75,240,0) 0%, rgba(91,75,240,0.18) 100%)'}} />
    </>
  );
};

/* ─────────────────────────── 2. l'écran (appareil qui change de forme) ─────────────────────────── */
type Forme = {w: number; h: number; y: number};
const FORMES: {t: number; f: Forme}[] = [
  {t: 0, f: {w: 940, h: 760, y: 1010}},
  {t: SC.site, f: {w: 960, h: 700, y: 1000}},
  {t: SC.logiciel, f: {w: 940, h: 900, y: 1030}},
  {t: SC.taches, f: {w: 940, h: 860, y: 1030}},
  {t: SC.ia, f: {w: 940, h: 940, y: 1040}},
];
const forme = (s: number): Forme => {
  let f = FORMES[0].f;
  for (let i = 1; i < FORMES.length; i++) {
    const k = pr(s, FORMES[i].t, 0.6, INOUT);
    f = {w: L(f.w, FORMES[i].f.w, k), h: L(f.h, FORMES[i].f.h, k), y: L(f.y, FORMES[i].f.y, k)};
  }
  return f;
};

/** Contenu qui entre par le bas et sort par le haut (flou de mouvement). */
const Pan: React.FC<{s: number; a: number; b: number; children: React.ReactNode}> = ({s, a, b, children}) => {
  if (s < a - 0.05 || s > b + 0.5) return null;
  const k = pr(s, a, 0.6, OUT);
  const ko = pr(s, b, 0.4, IN);
  const v = (1 - k) * 260 - ko * 260;
  const flou = Math.abs(pr(s, a, 0.6) - pr(s - 1 / FPS, a, 0.6)) * 900 + Math.abs(pr(s, b, 0.4, IN) - pr(s - 1 / FPS, b, 0.4, IN)) * 700;
  return (
    <AbsoluteFill style={{transform: `translateY(${v}px)`, opacity: clamp(k * 2) * (1 - ko), filter: flou > 0.5 ? `blur(${Math.min(24, flou).toFixed(1)}px)` : undefined}}>
      {children}
    </AbsoluteFill>
  );
};

const Tag: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => (
  <span style={{fontFamily: SANS, fontSize: 30, fontWeight: 500, color: C.gris, border: `1.5px solid ${C.ligne2}`, borderRadius: 999, padding: '6px 18px', ...style}}>{children}</span>
);

/* — site — */
const Site: React.FC<{s: number; w: number}> = ({s, w}) => {
  const iw = w - 24; // image
  const ih = iw * (1000 / 1600);
  // zoom sur le bouton « Demander un devis » (position dans la capture 1600×1000 : 199, 801)
  const bx = (199 / 1600) * iw, by = (801 / 1000) * ih;
  const z = pr(s, R.site + 0.15, 0.9, INOUT) * (1 - pr(s, R.action + 0.35, 0.6, INOUT));
  const sc = 1 + z * 0.75;
  const clic = R.action - 0.05;
  const press = 1 - 0.06 * (pr(s, clic, 0.08) - pr(s, clic + 0.1, 0.25));
  const cur = pr(s, R.site + 0.35, 0.95, OUT);
  const cx = L(iw * 0.72, bx + 30, cur), cy = L(ih * 1.05, by + 18, cur);
  const ond = pr(s, clic, 0.6);
  const toast = pr(s, clic + 0.18, 0.5) * (1 - pr(s, SC.logiciel - 0.1, 0.3, IN));
  return (
    <div style={{position: 'absolute', left: 12, top: 12, right: 12}}>
      {/* barre du navigateur */}
      <div style={{height: 64, display: 'flex', alignItems: 'center', gap: 12, padding: '0 22px'}}>
        {[0, 1, 2].map((i) => (
          <div key={i} style={{width: 16, height: 16, borderRadius: 8, background: C.ligne2}} />
        ))}
        <div style={{marginLeft: 26, flex: 1, height: 40, borderRadius: 12, background: C.surface2, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: SANS, fontSize: 26, color: C.gris}}>
          elzak.ch
        </div>
      </div>
      <div style={{position: 'relative', width: iw, height: ih, borderRadius: 22, overflow: 'hidden'}}>
        <div style={{position: 'absolute', inset: 0, transformOrigin: `${bx}px ${by}px`, transform: `scale(${sc})`}}>
          <Img src={staticFile('outil/captures/home.jpg')} style={{width: iw, height: ih, display: 'block'}} />
          {/* bouton pressé + onde */}
          <div
            style={{
              position: 'absolute', left: (102 / 1600) * iw, top: (776 / 1000) * ih, width: (194 / 1600) * iw, height: (51 / 1000) * ih,
              borderRadius: 10, transform: `scale(${press})`, boxShadow: `0 0 0 ${ond * 26}px rgba(140,128,255,${0.5 * (1 - ond)})`,
            }}
          />
          <div style={{position: 'absolute', left: cx, top: cy, transform: `scale(${1 / sc})`, transformOrigin: '0 0', opacity: cur > 0 ? 1 : 0}}>
            <Pointeur size={40} />
          </div>
        </div>
        {/* notification */}
        <div
          style={{
            position: 'absolute', left: '50%', top: 26, transform: `translate(-50%, ${L(-140, 0, toast)}px)`, opacity: clamp(toast * 2),
            background: 'rgba(17,17,22,0.92)', border: `1.5px solid ${C.ligne2}`, borderRadius: 22, padding: '18px 26px',
            display: 'flex', alignItems: 'center', gap: 18, boxShadow: '0 20px 50px rgba(0,0,0,0.5)', whiteSpace: 'nowrap',
          }}
        >
          <div style={{width: 46, height: 46, borderRadius: 23, background: C.violet, display: 'grid', placeItems: 'center'}}>
            <Icone nom="check" size={30} trait={2.6} />
          </div>
          <div style={{fontFamily: SANS, fontSize: 32, fontWeight: 600, color: C.blanc}}>Nouvelle demande de devis</div>
          <Tag style={{fontSize: 24, padding: '4px 12px'}}>exemple</Tag>
        </div>
      </div>
    </div>
  );
};

/* — logiciel : le même écran se réécrit pour chaque métier — */
const METIERS = [
  {nom: 'Garage', titre: 'Réparations du jour', ic: 'planning', lignes: ['Révision 30 000 km', 'Changement de pneus', 'Diagnostic moteur', 'Contrôle freins']},
  {nom: 'Fiduciaire', titre: 'Dossiers clients', ic: 'devis', lignes: ['Bouclement annuel', 'Décompte TVA', 'Salaires de décembre', 'Pièces manquantes']},
  {nom: 'Régie', titre: 'Immeubles', ic: 'clients', lignes: ['État des lieux', 'Bail à renouveler', 'Intervention chauffage', 'Rappel propriétaire']},
  {nom: 'Atelier', titre: 'Commandes', ic: 'facture', lignes: ['Découpe', 'Assemblage', 'Contrôle qualité', 'Livraison']},
];
const Logiciel: React.FC<{s: number; w: number}> = ({s, w}) => {
  const t0 = SC.logiciel + 0.35;
  const pas = (R.taches - 0.45 - t0) / METIERS.length;
  const idx = clamp(Math.floor((s - t0) / pas), 0, METIERS.length - 1);
  const loc = s - t0 - idx * pas;
  const statuts = ['En cours', 'Planifié', 'À faire', 'Terminé'];
  return (
    <div style={{position: 'absolute', inset: 0, display: 'flex'}}>
      {/* barre latérale */}
      <div style={{width: 120, borderRight: `1.5px solid ${C.ligne}`, display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: 40, gap: 46}}>
        <RobotMono size={56} />
        {['clients', 'planning', 'devis', 'facture'].map((n, i) => (
          <div key={n} style={{width: 72, height: 72, borderRadius: 20, display: 'grid', placeItems: 'center', background: METIERS[idx].ic === n ? 'rgba(91,75,240,0.22)' : 'transparent'}}>
            <Icone nom={n} size={40} color={METIERS[idx].ic === n ? C.violetClair : C.gris2} />
          </div>
        ))}
      </div>
      <div style={{flex: 1, padding: '44px 46px', position: 'relative'}}>
        <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
          <div style={{height: 52, overflow: 'hidden'}}>
            {METIERS.map((m, i) => {
              const k = i === 0 ? 1 : pr(s, t0 + i * pas - 0.05, 0.35, INOUT);
              const ko = i === METIERS.length - 1 ? 0 : pr(s, t0 + (i + 1) * pas - 0.05, 0.35, INOUT);
              if (k <= 0 || ko >= 1) return null;
              return (
                <div key={m.nom} style={{position: 'absolute', transform: `translateY(${(1 - k) * 60 - ko * 60}px)`, opacity: k * (1 - ko), fontFamily: SANS, fontSize: 34, fontWeight: 600, color: C.violetClair, letterSpacing: 1}}>
                  {m.nom.toUpperCase()}
                </div>
              );
            })}
          </div>
          <Tag>Données d'exemple</Tag>
        </div>
        <div style={{fontFamily: DISPLAY, fontSize: 64, fontWeight: 600, color: C.blanc, letterSpacing: -1.5, marginTop: 6, marginBottom: 34}}>{METIERS[idx].titre}</div>
        {METIERS[idx].lignes.map((l, i) => {
          const k = pr(loc, 0.04 + i * 0.06, 0.4);
          const sel = i === 0;
          return (
            <div
              key={METIERS[idx].nom + i}
              style={{
                height: 118, borderRadius: 26, marginBottom: 16, padding: '0 30px', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                background: sel ? 'rgba(91,75,240,0.16)' : C.surface2, border: `1.5px solid ${sel ? 'rgba(140,128,255,0.55)' : C.ligne}`,
                transform: `translateY(${(1 - k) * 46}px)`, opacity: k, filter: k < 1 ? `blur(${(1 - k) * 8}px)` : undefined,
              }}
            >
              <div style={{fontFamily: SANS, fontSize: 38, fontWeight: 500, color: C.blanc}}>{l}</div>
              <div style={{fontFamily: SANS, fontSize: 28, fontWeight: 600, color: sel ? C.violetClair : C.gris}}>{statuts[i]}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* — tâches automatiques — */
const TACHES = [
  {ic: 'mail', txt: 'Relance du devis envoyée'},
  {ic: 'facture', txt: 'Facture préparée'},
  {ic: 'check', txt: 'Paiement rapproché'},
  {ic: 'planning', txt: 'Planning mis à jour'},
  {ic: 'tableur', txt: 'Export pour la fiduciaire'},
];
export const T_TACHE = (i: number) => R.taches + 0.45 + i * 0.36;
const Taches: React.FC<{s: number}> = ({s}) => {
  const faites = TACHES.filter((_, i) => s >= T_TACHE(i)).length;
  return (
    <div style={{position: 'absolute', inset: 0, padding: '46px 48px'}}>
      <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 30}}>
        <div style={{fontFamily: DISPLAY, fontSize: 60, fontWeight: 600, color: C.blanc, letterSpacing: -1.5}}>Automatisations</div>
        <div style={{fontFamily: SANS, fontSize: 40, fontWeight: 600, color: C.violetClair, fontVariantNumeric: 'tabular-nums'}}>{faites}/5</div>
      </div>
      <div style={{height: 8, borderRadius: 4, background: C.ligne, marginBottom: 34, overflow: 'hidden'}}>
        <div style={{height: 8, width: `${(interpolate(s, [T_TACHE(0) - 0.2, T_TACHE(4)], [0, 100], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.quad)}))}%`, background: C.violet, borderRadius: 4}} />
      </div>
      {TACHES.map((t, i) => {
        const k = pr(s, T_TACHE(i), 0.35);
        const app = pr(s, SC.taches + 0.25 + i * 0.05, 0.45);
        return (
          <div
            key={i}
            style={{
              height: 112, borderRadius: 26, marginBottom: 14, padding: '0 28px', display: 'flex', alignItems: 'center', gap: 24,
              background: C.surface2, border: `1.5px solid ${k > 0.5 ? 'rgba(140,128,255,0.45)' : C.ligne}`,
              opacity: app, transform: `translateY(${(1 - app) * 40}px)`,
            }}
          >
            <Icone nom={t.ic} size={42} color={k > 0.5 ? C.blanc : C.gris2} />
            <div style={{flex: 1, fontFamily: SANS, fontSize: 38, fontWeight: 500, color: k > 0.5 ? C.blanc : C.gris}}>{t.txt}</div>
            <div style={{width: 60, height: 60, borderRadius: 30, border: `2.5px solid ${k > 0 ? C.violet : C.ligne2}`, background: `rgba(91,75,240,${k})`, display: 'grid', placeItems: 'center', transform: `scale(${1 + 0.18 * Math.sin(Math.PI * k)})`}}>
              <svg width={34} height={34} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
                <path d="m5 12.5 4.5 4.5L19 7.5" strokeDasharray={24} strokeDashoffset={24 * (1 - k)} />
              </svg>
            </div>
          </div>
        );
      })}
    </div>
  );
};

/* — assistant IA — */
const REPONSE = ['Bonjour, merci pour votre demande.', 'Voici les prochaines étapes et', 'un rendez-vous possible jeudi.'];
const Assistant: React.FC<{s: number}> = ({s}) => {
  const t0 = SC.ia + 0.3;
  const carte = pr(s, t0, 0.5);
  const pan = pr(s, t0 + 0.75, 0.5);
  return (
    <div style={{position: 'absolute', inset: 0, padding: '44px 46px'}}>
      <div style={{background: C.surface2, border: `1.5px solid ${C.ligne}`, borderRadius: 30, padding: '30px 32px', opacity: carte, transform: `translateY(${(1 - carte) * 40}px)`}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 18, marginBottom: 18}}>
          <Icone nom="mail" size={40} color={C.gris} />
          <div style={{fontFamily: SANS, fontSize: 32, fontWeight: 600, color: C.blanc, flex: 1}}>Nouveau message</div>
          <Tag style={{fontSize: 24, padding: '4px 12px'}}>exemple</Tag>
        </div>
        <div style={{fontFamily: SANS, fontSize: 36, fontWeight: 600, color: C.blanc, marginBottom: 8}}>Demande de devis</div>
        <div style={{fontFamily: SANS, fontSize: 32, color: C.gris, lineHeight: 1.35}}>Bonjour, pouvez-vous nous faire une offre pour un nouveau site ?</div>
      </div>
      <div style={{marginTop: 22, background: 'rgba(91,75,240,0.12)', border: '1.5px solid rgba(140,128,255,0.5)', borderRadius: 30, padding: '30px 32px', opacity: pan, transform: `translateY(${(1 - pan) * 50}px)`}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 16, marginBottom: 20}}>
          <svg width={40} height={40} viewBox="0 0 24 24" fill={C.violetClair}>
            <path d="M12 2l1.9 5.6L19.5 9.5l-5.6 1.9L12 17l-1.9-5.6L4.5 9.5l5.6-1.9z" />
          </svg>
          <div style={{fontFamily: SANS, fontSize: 32, fontWeight: 600, color: C.violetClair}}>Réponse préparée</div>
        </div>
        {REPONSE.map((l, i) => {
          const k = pr(s, t0 + 1.05 + i * 0.22, 0.5);
          return (
            <div key={i} style={{fontFamily: SANS, fontSize: 36, color: C.blanc, lineHeight: 1.4, opacity: k, filter: `blur(${(1 - k) * 10}px)`, transform: `translateX(${(1 - k) * -24}px)`}}>
              {l}
            </div>
          );
        })}
        <div style={{display: 'flex', gap: 16, marginTop: 26, opacity: pr(s, t0 + 1.8, 0.4)}}>
          <div style={{background: C.violet, color: '#fff', fontFamily: SANS, fontSize: 30, fontWeight: 600, borderRadius: 18, padding: '18px 28px'}}>Valider et envoyer</div>
          <div style={{border: `1.5px solid ${C.ligne2}`, color: C.blanc, fontFamily: SANS, fontSize: 30, fontWeight: 600, borderRadius: 18, padding: '18px 28px'}}>Modifier</div>
        </div>
      </div>
      <div style={{marginTop: 22, textAlign: 'center', fontFamily: SANS, fontSize: 30, color: C.gris, opacity: pr(s, t0 + 2.0, 0.4)}}>Rien ne part sans ton accord.</div>
    </div>
  );
};

/** Blocs gris qui s'assemblent (l'interface se construit) avant le premier contenu. */
const Squelette: React.FC<{s: number; t0: number; fin: number}> = ({s, t0, fin}) => {
  if (s < t0 || s > fin + 0.3) return null;
  const ko = pr(s, fin - 0.15, 0.3, IN);
  const blocs = [
    {x: 46, y: 50, w: 300, h: 40}, {x: 46, y: 120, w: 560, h: 70}, {x: 46, y: 210, w: 420, h: 70},
    {x: 46, y: 330, w: 400, h: 300}, {x: 476, y: 330, w: 418, h: 140}, {x: 476, y: 490, w: 418, h: 140}, {x: 46, y: 660, w: 848, h: 60},
  ];
  return (
    <AbsoluteFill style={{opacity: 1 - ko}}>
      {blocs.map((b, i) => {
        const k = pr(s, t0 + i * 0.07, 0.45);
        return (
          <div key={i} style={{position: 'absolute', left: b.x, top: b.y, width: b.w * L(0.3, 1, k), height: b.h, borderRadius: 18, opacity: k,
            background: i === 1 ? 'rgba(140,128,255,0.35)' : 'rgba(255,255,255,0.07)', border: '1.5px solid rgba(255,255,255,0.06)'}} />
        );
      })}
    </AbsoluteFill>
  );
};

/** L'écran : se dessine trait par trait (comme le fil de fer), puis change de forme à chaque idée. */
const Ecran: React.FC<{s: number}> = ({s}) => {
  const t0 = R.imagine + 0.1;
  if (s < t0 - 0.05 || s > SC.fin + 0.8) return null;
  const f = forme(s);
  const trace = pr(s, t0, 0.9, INOUT);
  const plein = pr(s, t0 + 0.6, 0.5);
  const sortie = pr(s, SC.fin, 0.55, IN);
  const per = 2 * (f.w + f.h);
  // dérive de caméra lente en 3D
  const ry = interpolate(s, [t0, SC.fin], [-9, 7]);
  const rx = interpolate(s, [t0, SC.fin], [7, 3]);
  return (
    <div
      style={{
        position: 'absolute', left: 540 - f.w / 2, top: f.y - f.h / 2, width: f.w, height: f.h,
        transform: `perspective(2200px) rotateX(${rx}deg) rotateY(${ry}deg) scale(${L(1, 0.2, sortie)})`, opacity: 1 - sortie,
        filter: sortie > 0 ? `blur(${sortie * 18}px)` : undefined,
      }}
    >
      <div
        style={{
          position: 'absolute', inset: 0, borderRadius: 48, background: `rgba(17,17,22,${0.96 * plein})`, overflow: 'hidden',
          boxShadow: plein > 0 ? `0 60px 140px rgba(0,0,0,${0.7 * plein}), 0 0 0 1.5px rgba(255,255,255,${0.08 * plein}) inset` : undefined,
        }}
      >
        <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(90% 50% at 50% 0%, rgba(140,128,255,0.10) 0%, rgba(0,0,0,0) 70%)', opacity: plein}} />
        <Squelette s={s} t0={t0 + 0.7} fin={SC.site + 0.1} />
        <Pan s={s} a={SC.site} b={SC.logiciel}>
          <Site s={s} w={f.w} />
        </Pan>
        <Pan s={s} a={SC.logiciel} b={SC.taches}>
          <Logiciel s={s} w={f.w} />
        </Pan>
        <Pan s={s} a={SC.taches} b={SC.ia}>
          <Taches s={s} />
        </Pan>
        <Pan s={s} a={SC.ia} b={SC.fin + 2}>
          <Assistant s={s} />
        </Pan>
      </div>
      {/* tracé du contour */}
      <svg width={f.w} height={f.h} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
        <rect
          x={1} y={1} width={f.w - 2} height={f.h - 2} rx={47} fill="none" stroke={trace < 1 ? '#C9C3FF' : 'rgba(255,255,255,0.10)'} strokeWidth={trace < 1 ? 3 : 1.5}
          strokeDasharray={per} strokeDashoffset={per * (1 - trace)} style={{filter: trace < 1 ? 'drop-shadow(0 0 10px rgba(91,75,240,0.9))' : undefined}}
        />
      </svg>
    </div>
  );
};

/* ─────────────────────────── 3. fin ─────────────────────────── */
const Fin: React.FC<{s: number}> = ({s}) => {
  if (s < R.elzak - 0.2) return null;
  const logo = pr(s, R.elzak, 0.7);
  const lieu = pr(s, R.sion, 0.6);
  const com = pr(s, R.commente, 0.5);
  const dev = pr(s, R.devis, 0.55);
  const site = pr(s, R.devis + 0.35, 0.6);
  const derive = 1 + (s - R.elzak) * 0.006;
  return (
    <AbsoluteFill style={{transform: `scale(${derive})`}}>
      <div style={{position: 'absolute', top: 400, left: 0, right: 0, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 34, opacity: logo, transform: `translateY(${(1 - logo) * 40}px)`, filter: `blur(${(1 - logo) * 14}px)`}}>
        <RobotMono size={128} />
        <span style={{fontFamily: DISPLAY, fontWeight: 600, fontSize: 132, color: C.blanc, letterSpacing: 6}}>ELZAK</span>
      </div>
      <div style={{position: 'absolute', top: 600, left: 0, right: 0, textAlign: 'center', fontFamily: SANS, fontSize: 44, fontWeight: 500, color: C.gris, letterSpacing: 4, opacity: lieu, transform: `translateY(${(1 - lieu) * 24}px)`}}>
        SION · VALAIS
      </div>
      <div style={{position: 'absolute', top: 860, left: 0, right: 0, textAlign: 'center'}}>
        <div style={{fontFamily: DISPLAY, fontWeight: 600, fontSize: 132, color: C.blanc, letterSpacing: -4, opacity: com, transform: `translateY(${(1 - com) * 50}px)`, filter: `blur(${(1 - com) * 12}px)`}}>Commente</div>
        <div style={{fontFamily: DISPLAY, fontWeight: 700, fontSize: 290, lineHeight: 1.0, color: C.violet, letterSpacing: -10, marginTop: 4, transform: `scale(${L(1.35, 1, dev)})`, opacity: clamp(dev * 2.5), filter: `blur(${(1 - dev) * 20}px)`}}>
          DEVIS
        </div>
      </div>
      <div style={{position: 'absolute', top: 1340, left: 0, right: 0, textAlign: 'center', fontFamily: SANS, fontSize: 46, fontWeight: 500, color: C.blanc, opacity: site, transform: `translateY(${(1 - site) * 20}px)`}}>
        elzak.ch <span style={{color: C.gris2}}>·</span> <span style={{color: C.gris}}>@zachary.cmj</span>
      </div>
    </AbsoluteFill>
  );
};

/* ─────────────────────────── film ─────────────────────────── */
const Scene: React.FC = () => {
  const f = useCurrentFrame();
  const s = f / FPS;
  const filVisible = s >= R.existe;
  const filSort = pr(s, R.imagine, 0.7, IN);
  return (
    <AbsoluteFill style={{background: C.fond}}>
      {/* plan macro réel (rendu 3D), figé à 8,00 s */}
      {s < R.existe + 0.6 && (
        <AbsoluteFill>
          <OffthreadVideo src={staticFile('crayon/beaute.mp4')} muted style={{width: 1080, height: 1920}} />
        </AbsoluteFill>
      )}
      {/* modèle 3D en fil de fer, révélé par le balayage puis la caméra recule */}
      {filVisible && filSort < 1 && (
        <AbsoluteFill
          style={{
            clipPath: s < R.existe + 0.55 ? `inset(0 0 ${100 - pr(s, R.existe, 0.55, INOUT) * 100}% 0)` : undefined,
            opacity: 1 - filSort, transform: `scale(${1 - filSort * 0.25})`, filter: filSort > 0 ? `blur(${filSort * 16}px)` : undefined,
          }}
        >
          <Sequence from={Math.round(FIL0 * FPS)} layout="none">
            <OffthreadVideo src={staticFile('crayon/fil.mp4')} muted style={{width: 1080, height: 1920}} />
          </Sequence>
          {s < FIL0 && <Img src={staticFile('crayon/fil_0001.png')} style={{position: 'absolute', inset: 0, width: 1080, height: 1920}} />}
        </AbsoluteFill>
      )}
      <Scan s={s} t0={R.existe} />
      <Cote s={s} />
      <Chrono s={s} />

      {/* paroles clés, en bas (zone sombre sous les pointes) */}
      <Bloc s={s} top={1240} out={R.pour - 0.15} lignes={[{size: 150, mots: [{txt: '8 secondes.', t: R.huit + 0.25}]}]} />
      <Bloc s={s} top={1200} out={R.on - 0.25} lignes={[
        {size: 96, poids: 500, mots: [{txt: 'pour un crayon', t: R.pour}]},
        {size: 132, mots: [{txt: 'qui', t: R.existe - 0.12}, {txt: "n'existe pas.", t: R.existe, violet: true}]},
      ]} />
      <Bloc s={s} top={1250} out={R.imagine - 0.2} lignes={[{size: 132, mots: [{txt: "On l'a créé", t: R.on}, {txt: 'de zéro.', t: R.zero - 0.08, violet: true}]}]} />

      {/* l'écran et ses titres (en haut) */}
      <Ecran s={s} />
      <Bloc s={s} top={300} out={R.site - 0.5} lignes={[
        {size: 84, poids: 500, mots: [{txt: 'Imagine', t: R.imagine}, {txt: 'ce qu’on', t: R.imagine + 0.7}, {txt: 'peut créer', t: R.imagine + 0.85}]},
        {size: 112, mots: [{txt: 'pour ton entreprise.', t: R.entreprise - 0.35, violet: true}]},
      ]} />
      <Bloc s={s} top={300} out={SC.logiciel - 0.15} lignes={[
        {size: 120, mots: [{txt: 'Un site', t: R.site - 0.25}]},
        {size: 70, poids: 500, mots: [{txt: 'qui fait passer à l’action.', t: R.action - 0.6}]},
      ]} />
      <Bloc s={s} top={260} out={SC.taches - 0.15} lignes={[
        {size: 120, mots: [{txt: 'Un logiciel', t: R.logiciel - 0.2}]},
        {size: 70, poids: 500, mots: [{txt: 'taillé pour ton métier.', t: R.metier - 0.45}]},
      ]} />
      <Bloc s={s} top={280} out={SC.ia - 0.15} lignes={[
        {size: 104, mots: [{txt: 'Des tâches', t: R.taches - 0.2}]},
        {size: 70, poids: 500, mots: [{txt: 'qui se font toutes seules.', t: R.seules - 0.55}]},
      ]} />
      <Bloc s={s} top={250} out={SC.fin - 0.1} lignes={[
        {size: 104, mots: [{txt: 'Un assistant IA', t: R.assistant - 0.2}]},
        {size: 70, poids: 500, mots: [{txt: 'qui prépare tes réponses.', t: R.reponses - 0.5}]},
      ]} />
      <Fin s={s} />
      <Grain opacity={0.06} />
      {/* vignettage léger */}
      <AbsoluteFill style={{background: 'radial-gradient(120% 80% at 50% 50%, rgba(0,0,0,0) 60%, rgba(0,0,0,0.35) 100%)', pointerEvents: 'none'}} />
    </AbsoluteFill>
  );
};

export const CrayonFilm: React.FC<{son: boolean; flou: boolean}> = ({son, flou}) => (
  <Fonts>
    {flou ? (
      <CameraMotionBlur samples={6} shutterAngle={180}>
        <Scene />
      </CameraMotionBlur>
    ) : (
      <Scene />
    )}
    {son && <Audio src={staticFile('crayon/mix.wav')} />}
  </Fonts>
);
