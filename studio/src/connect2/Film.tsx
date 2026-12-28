import React from 'react';
import {AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {Fonts} from '../elzak2/fx';
import {C, DISPLAY, SANS, Fond, Grain, Signature, RobotMono, Icone, Pointeur, FenetreOutil} from './ui';
import {Compteur, Notif, phrase} from './Styleframes';

// Connect V2 — « Tu jongles entre 6 applications. » — 13,5 s à 60 i/s, 1080x1920.
// Toutes les dates sont en secondes (T) ; le son (public/connect2/mix.wav) est construit sur les mêmes dates.
export const FPS = 60;
export const DUREE = 13.5;
export const TOTAL = Math.round(DUREE * FPS);

export const T = {
  impactHook: 0.9,
  explose: 2.0,
  impactChaos: 3.45,
  morph: 4.4,
  impactSeul: 5.25,
  versTitre: 5.6,
  clic: 7.0,
  compte: 7.42,
  notifs: [8.4, 8.62, 8.84, 9.06],
  recul: 9.3,
  impactTourne: 9.55,
  retrait: 10.0,
  hit: 11.2,
};

type Bz = [number, number, number, number];
const OUT: Bz = [0.16, 1, 0.3, 1];
const IN: Bz = [0.7, 0, 0.84, 0];
const IO: Bz = [0.76, 0, 0.24, 1];
const p = (t: number, s: number, d: number, e: Bz = OUT) =>
  interpolate(t, [s, s + d], [0, 1], {easing: Easing.bezier(...e), extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
const L = (a: number, b: number, k: number) => a + (b - a) * k;
/** clés [t, v] avec interpolation INOUT entre chaque clé */
const keys = (t: number, k: [number, number][], e: Bz = IO) => {
  if (t <= k[0][0]) return k[0][1];
  for (let i = 0; i < k.length - 1; i++) {
    const [t0, v0] = k[i];
    const [t1, v1] = k[i + 1];
    if (t <= t1) return L(v0, v1, p(t, t0, t1 - t0, e));
  }
  return k[k.length - 1][1];
};

/** Ligne qui monte d'un masque (entrée) et y redescend vers le haut (sortie). */
const Masque: React.FC<{t: number; debut: number; sortie?: number; style: React.CSSProperties; children: React.ReactNode; dur?: number}> = ({
  t,
  debut,
  sortie,
  style,
  children,
  dur = 0.42,
}) => {
  const e = p(t, debut, dur);
  const s = sortie === undefined ? 0 : p(t, sortie, 0.3, IN);
  const y = (1 - e) * 105 - s * 110;
  return (
    <div style={{overflow: 'hidden', paddingBottom: '0.12em', marginBottom: '-0.12em'}}>
      <div style={{...style, transform: `translateY(${y}%)`}}>{children}</div>
    </div>
  );
};

/* ================================================================== 1. HOOK (0 → 2,35) */
const Hook: React.FC<{t: number}> = ({t}) => {
  if (t > 2.45) return null;
  const cam = Math.exp(L(Math.log(1), Math.log(1.06), p(t, 0, 2.0, IO)));
  const e6 = p(t, 0.55, 0.38);
  const x6 = p(t, T.explose, 0.35, IN);
  return (
    <AbsoluteFill style={{transform: `scale(${cam})`, transformOrigin: '50% 45%'}}>
      <div
        style={{
          position: 'absolute',
          left: 420,
          top: 300,
          fontFamily: DISPLAY,
          fontWeight: 650,
          fontSize: 1180,
          lineHeight: 1,
          letterSpacing: -40,
          background: `linear-gradient(180deg, ${C.violetClair} 0%, ${C.violet} 45%, #3A2DB8 100%)`,
          WebkitBackgroundClip: 'text',
          color: 'transparent',
          opacity: e6 * (1 - x6),
          transform: `scale(${L(1.22, 1, e6) * L(1, 2.4, x6)})`,
          transformOrigin: '62% 60%',
          filter: `blur(${(1 - e6) * 18 + x6 * 10}px) drop-shadow(0 50px 80px rgba(91,75,240,0.28))`,
        }}
      >
        6
      </div>
      <div style={{position: 'absolute', left: 76, top: 330}}>
        <Masque t={t} debut={-0.18} sortie={T.explose - 0.04} style={phrase(176)}>
          Tu jongles
        </Masque>
        <div style={{height: 6}} />
        <Masque t={t} debut={0.28} sortie={T.explose} style={phrase(176)}>
          entre
        </Masque>
      </div>
      <div style={{position: 'absolute', left: 76, top: 1330}}>
        <Masque t={t} debut={0.72} sortie={T.explose + 0.04} style={phrase(150)}>
          applications.
        </Masque>
      </div>
    </AbsoluteFill>
  );
};

/* ================================================================== 2–3. CHAOS → MORPHING */
type Win = {icone: string; titre: string; badge: number; x: number; y: number; w: number; r: number; flou?: boolean; lignes: [string, string?, boolean?][]};
const WINS: Win[] = [
  {icone: 'tableur', titre: 'Tableur clients', badge: 27, x: -130, y: 650, w: 640, r: -7, lignes: [['M. Keller', '079 ··· ·· 12', true], ['Garage Favre', '027 ··· ·· 40'], ['Mme Rey', '078 ··· ·· 03'], ['Fiduciaire Roh', '027 ··· ·· 88']]},
  {icone: 'mail', titre: 'E-mails', badge: 48, x: 420, y: 930, w: 680, r: 5, lignes: [['Re : devis 0412 · M. Keller', undefined, true], ['Relance facture F-0398'], ['Planning semaine 51']]},
  {icone: 'agenda', titre: 'Agenda', badge: 4, x: 600, y: 600, w: 640, r: 10, flou: true, lignes: [['Mar. 14h · M. Keller', 'RDV', true], ['Mer. 9h · Garage Favre', 'RDV'], ['Jeu. 16h · Mme Rey', 'RDV']]},
  {icone: 'devis', titre: 'Devis', badge: 6, x: -60, y: 1160, w: 600, r: -3, lignes: [['N° 0412 · M. Keller', 'À recopier', true], ['N° 0413 · Garage Favre', 'Brouillon']]},
  {icone: 'facture', titre: 'Factures', badge: 12, x: 500, y: 1400, w: 640, r: -6, lignes: [['F-0412 · M. Keller', 'Impayée', true], ['F-0411 · Mme Rey', 'Payée'], ['F-0410 · Garage Favre', 'Payée']]},
  {icone: 'notes', titre: 'Notes', badge: 9, x: -200, y: 1520, w: 640, r: 9, flou: true, lignes: [['Rappeler M. Keller', undefined, true], ['Devis 0412 à relancer'], ['Facture à vérifier']]},
];
// ordre d'empilement (arrière → avant)
const ORDRE = [2, 5, 0, 4, 1, 3];
const ECRAN = {x: 48, y: 262, w: 984, h: 1250};
const H_WIN = 440;

const LigneK: React.FC<{g: string; d?: string; k?: boolean; trait: number}> = ({g, d, k, trait}) => (
  <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 66, borderBottom: `1px solid ${C.ligne}`}}>
    <span style={{position: 'relative', fontFamily: SANS, fontSize: 31, fontWeight: 500, color: k ? C.blanc : C.gris, padding: '0 4px'}}>
      {g}
      {k && (
        <span
          style={{position: 'absolute', left: 0, right: 0, bottom: -2, height: 6, background: C.violet, transform: `scaleX(${trait})`, transformOrigin: '0 50%'}}
        />
      )}
    </span>
    {d && <span style={{fontFamily: SANS, fontSize: 28, color: C.gris2}}>{d}</span>}
  </div>
);

const Chaos: React.FC<{t: number}> = ({t}) => {
  if (t < T.explose - 0.02 || t > 5.1) return null;
  const m = p(t, T.morph, 0.58, IO); // morphing vers l'écran unique
  const groupeY = keys(t, [[2.0, -380], [3.15, -380], [3.7, 0]]) * (1 - m);
  const camS = keys(t, [[2.0, 0.94], [3.3, 1.0], [4.4, 1.2]], [0.45, 0, 0.55, 1]);
  const camRX = keys(t, [[2.0, 4], [4.4, 11]]);
  const cam = {s: L(camS, 1, m), rx: L(camRX, 0, m)};
  const contenu = 1 - p(t, T.morph, 0.16, IN);
  return (
    <AbsoluteFill
      style={{transform: `perspective(1800px) rotateX(${cam.rx}deg) scale(${cam.s}) translateY(${groupeY}px)`, transformOrigin: '50% 62%'}}
    >
      {ORDRE.map((i) => {
        const w = WINS[i];
        const s0 = T.explose + 0.1 + i * 0.1;
        const a = p(t, s0, 0.5);
        const wob = (1 - m) * Math.sin(t * 1.4 + i * 1.7);
        const fx = L(760 - w.w / 2, w.x + wob * 8, a);
        const fy = L(900 - H_WIN / 2 + 380, w.y + wob * 6, a);
        const x = L(fx, ECRAN.x, m);
        const y = L(fy, ECRAN.y, m);
        const ww = L(w.w, ECRAN.w, m);
        const hh = L(H_WIN, ECRAN.h, m);
        const r = L(L(0, w.r, a) + wob * 1.2, 0, m);
        const sc = L(0.3, 1, a);
        const flou = w.flou ? 7 * (1 - m) : 0;
        const badge = Math.round(w.badge * p(t, s0 + 0.2, 1.8, [0.3, 0, 0.4, 1]));
        const trait = p(t, 2.85 + i * 0.07, 0.35);
        return (
          <FenetreOutil
            key={i}
            icone={w.icone}
            titre={w.titre}
            badge={badge > 0 ? String(badge) : undefined}
            w={ww}
            h={hh}
            style={{
              left: x,
              top: y,
              transform: `rotate(${r}deg) scale(${sc})`,
              opacity: Math.min(1, a * 3) * (w.flou ? L(0.55, 1, m) : 1),
              filter: flou ? `blur(${flou}px)` : undefined,
            }}
          >
            <div style={{opacity: contenu}}>
              {w.lignes.map(([g, d, k], j) => (
                <LigneK key={j} g={g} d={d} k={k} trait={trait} />
              ))}
            </div>
          </FenetreOutil>
        );
      })}
    </AbsoluteFill>
  );
};

const PhraseChaos: React.FC<{t: number}> = ({t}) => {
  if (t < 3.1 || t > 4.8) return null;
  const voile = p(t, 3.1, 0.4) * (1 - p(t, T.morph, 0.3, IN));
  return (
    <>
      <AbsoluteFill style={{opacity: voile, background: 'linear-gradient(180deg, rgba(7,7,10,1) 0%, rgba(7,7,10,0.96) 26%, rgba(7,7,10,0) 36%)'}} />
      <div style={{position: 'absolute', left: 76, top: 270}}>
        <Masque t={t} debut={3.2} sortie={T.morph - 0.12} style={phrase(150)}>
          Et tu recopies
        </Masque>
        <div style={{height: 8}} />
        <Masque t={t} debut={3.3} sortie={T.morph - 0.08} style={phrase(150)}>
          tout<span style={{color: C.violet}}>.</span>
        </Masque>
      </div>
    </>
  );
};

/* ================================================================== 4. ÉCRAN PRODUIT */
const PILULE_ATTENTE = {w: 188, label: 'En attente'};

const LigneDevis: React.FC<{num: string; client: string; etat: string; accepte?: number}> = ({num, client, etat, accepte = 0}) => (
  <div style={{display: 'flex', alignItems: 'center', height: 104, borderBottom: `1.5px solid ${C.ligne}`, gap: 22}}>
    <Icone nom="devis" size={42} color={C.gris} />
    <div style={{flex: 1}}>
      <div style={{fontFamily: SANS, fontWeight: 600, fontSize: 36, color: C.blanc}}>Devis n° {num}</div>
      <div style={{fontFamily: SANS, fontWeight: 400, fontSize: 30, color: C.gris, marginTop: 2}}>{client}</div>
    </div>
    <div style={{position: 'relative', height: 64, width: L(PILULE_ATTENTE.w, 212, accepte)}}>
      <span
        style={{
          position: 'absolute',
          inset: 0,
          display: 'grid',
          placeItems: 'center',
          fontFamily: SANS,
          fontWeight: 500,
          fontSize: 30,
          color: C.gris,
          border: `1.5px solid ${C.ligne2}`,
          borderRadius: 999,
          opacity: 1 - accepte,
        }}
      >
        {etat}
      </span>
      {accepte > 0 && (
        <span
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 10,
            fontFamily: SANS,
            fontWeight: 600,
            fontSize: 32,
            color: C.blanc,
            background: C.violet,
            borderRadius: 999,
            opacity: accepte,
            transform: `scale(${L(0.9, 1, accepte)})`,
            boxShadow: `0 10px 30px rgba(91,75,240,${0.45 * accepte})`,
          }}
        >
          <Icone nom="check" size={32} trait={2.6} /> Accepté
        </span>
      )}
    </div>
  </div>
);

const NOTIFS = [
  {icone: 'facture', texte: 'Facture n° 0412 envoyée', detail: 'M. Keller · exemple'},
  {icone: 'planning', texte: 'Planning mis à jour', detail: 'Mardi 14h · exemple'},
  {icone: 'mail', texte: 'Relance envoyée', detail: 'Mme Rey · exemple'},
  {icone: 'clients', texte: 'Client ajouté', detail: 'Garage Favre · exemple'},
];
const PAS_NOTIF = 128;

const Produit: React.FC<{t: number}> = ({t}) => {
  if (t < 4.9 || t > 11.0) return null;
  const v = (s: number, d = 0.45) => p(t, s, d);
  const montee = (k: number, dy = 36): React.CSSProperties => ({opacity: k, transform: `translateY(${(1 - k) * dy}px)`});

  // caméra du produit : poussée vers le devis cliqué, relâche, puis recul / retrait
  const camS = keys(t, [[6.35, 1], [7.0, 1.1], [7.35, 1.1], [7.95, 1]]);
  const oy = keys(t, [[6.35, 820], [7.0, 830], [7.95, 900]]);
  const recul = p(t, T.recul, 0.45, IO);
  const retrait = p(t, T.retrait, 0.9, IN);
  const creep = 1 + 0.06 * p(t, 4.95, 4.6, [0.3, 0.15, 0.7, 0.85]);
  const sc = camS * creep * L(1, 0.86, recul) * L(1, 0.42, retrait);
  const rx = L(0, 10, recul) + retrait * 8;
  const ty = -retrait * 180;
  const lumiere = L(1, 0.38, recul);
  const flou = recul * 4 + retrait * 6;

  // phrase « Un seul logiciel. » : géante dans l'écran vide, puis réduite en titre
  const vt = p(t, T.versTitre, 0.42, IO);
  const titreFixe = p(t, T.versTitre + 0.32, 0.12, [0.4, 0, 0.6, 1]);

  // curseur
  const ca = p(t, 6.3, 0.62, [0.45, 0, 0.2, 1]);
  const cx = L(1040, 880, ca) + Math.sin(ca * Math.PI) * -40;
  const cy = L(1180, 552, ca);
  const clicK = p(t, T.clic - 0.04, 0.06, [0.4, 0, 0.6, 1]) * (1 - p(t, T.clic + 0.04, 0.14));
  const accepte = p(t, T.clic, 0.28);
  const curseurSort = p(t, 7.7, 0.4, IN);

  const valeur = (n: number) => Math.round(n * p(t, T.compte, 0.72, [0.25, 0.1, 0.25, 1]));

  return (
    <AbsoluteFill
      style={{
        transform: `perspective(2400px) translateY(${ty}px) rotateX(${rx}deg) scale(${sc})`,
        transformOrigin: `540px ${oy}px`,
        opacity: 1 - p(t, 10.55, 0.4, IN),
        filter: flou > 0.05 ? `brightness(${lumiere}) blur(${flou}px)` : undefined,
      }}
    >
      <div
        style={{
          position: 'absolute',
          left: ECRAN.x,
          top: ECRAN.y,
          width: ECRAN.w,
          height: ECRAN.h,
          borderRadius: 40,
          background: `linear-gradient(180deg, #131319 0%, ${C.surface} 100%)`,
          border: `1.5px solid ${C.ligne2}`,
          boxShadow: '0 60px 140px rgba(0,0,0,0.75), inset 0 1px 0 rgba(255,255,255,0.07)',
          overflow: 'hidden',
        }}
      >
        {/* barre de titre */}
        <div
          style={{
            height: 108,
            display: 'flex',
            alignItems: 'center',
            padding: '0 36px',
            borderBottom: `1.5px solid rgba(38,38,46,${v(5.62)})`,
            gap: 18,
            ...montee(v(5.62), -16),
          }}
        >
          <RobotMono size={50} />
          <span style={{fontFamily: DISPLAY, fontWeight: 600, fontSize: 36, color: C.blanc, letterSpacing: 1.5}}>ELZAK</span>
          <span style={{fontFamily: SANS, fontSize: 32, color: C.gris2, marginLeft: 8, opacity: titreFixe}}>Un seul logiciel</span>
          <div style={{flex: 1}} />
          <Icone nom="cloche" size={40} color={C.gris} />
        </div>

        <div style={{padding: '30px 36px 0'}}>
          <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24, ...montee(v(5.88))}}>
            <span style={{fontFamily: DISPLAY, fontWeight: 600, fontSize: 52, color: C.blanc, letterSpacing: -1}}>Cette semaine</span>
            <span style={{fontFamily: SANS, fontWeight: 600, fontSize: 32, color: C.blanc, border: `2px dashed ${C.gris2}`, borderRadius: 999, padding: '10px 24px'}}>
              Données d'exemple
            </span>
          </div>
          <div style={{display: 'flex', gap: 20}}>
            {(
              [
                [8, 'Devis acceptés'],
                [14, 'Factures envoyées'],
                [23, 'Relances automatiques'],
              ] as [number, string][]
            ).map(([n, l], i) => (
              <div key={i} style={{flex: 1, display: 'flex', ...montee(v(5.98 + i * 0.06))}}>
                <Compteur n={String(valeur(n))} label={l} />
              </div>
            ))}
          </div>
          <div style={{marginTop: 26}}>
            <div style={montee(v(6.12))}>
              <LigneDevis num="0412" client="M. Keller" etat="En attente" accepte={accepte} />
            </div>
            <div style={montee(v(6.19))}>
              <LigneDevis num="0413" client="Garage Favre" etat="En attente" />
            </div>
            <div style={montee(v(6.26))}>
              <LigneDevis num="0414" client="Mme Rey" etat="Envoyé" />
            </div>
          </div>
        </div>

        {/* notifications en cascade : la plus récente arrive en haut */}
        <div style={{position: 'absolute', left: 36, right: 36, top: 838, height: 400, overflow: 'hidden'}}>
          {NOTIFS.map((n, i) => {
            const k = p(t, T.notifs[i], 0.34);
            if (k <= 0) return null;
            const plusTard = T.notifs.filter((s, j) => j > i).reduce((acc, s) => acc + p(t, s, 0.34), 0);
            const y = (1 - k) * -40 + plusTard * PAS_NOTIF;
            return (
              <div key={i} style={{position: 'absolute', left: 0, right: 0, top: 0, transform: `translateY(${y}px) scale(${L(0.96, 1, k)})`, opacity: k}}>
                <Notif icone={n.icone} texte={n.texte} detail={n.detail} />
              </div>
            );
          })}
        </div>

        {/* « Un seul logiciel. » */}
        {t < T.versTitre + 0.46 && (
          <div
            style={{
              position: 'absolute',
              left: L(0, 214, vt),
              top: L(360, 30, vt),
              width: ECRAN.w,
              transform: `scale(${L(1, 0.2, vt)})`,
              transformOrigin: '0 0',
              opacity: 1 - titreFixe,
              textAlign: L(0, 1, vt) < 0.5 ? 'center' : 'left',
            }}
          >
            <Masque t={t} debut={4.9} style={{...phrase(150), textAlign: 'center'}}>
              Un seul
            </Masque>
            <div style={{height: 8}} />
            <Masque t={t} debut={4.98} style={{...phrase(150), textAlign: 'center'}}>
              logiciel<span style={{color: C.violet}}>.</span>
            </Masque>
          </div>
        )}

        {/* pointeur */}
        {ca > 0 && (
          <div style={{position: 'absolute', left: cx, top: cy + curseurSort * 500, opacity: 1 - curseurSort, transform: `scale(${1 - clicK * 0.16})`, transformOrigin: '0 0'}}>
            <Pointeur size={58} />
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};

const PhraseTourne: React.FC<{t: number}> = ({t}) => {
  if (t < 9.25 || t > 10.5) return null;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 760, textAlign: 'center', transform: `scale(${1 + 0.06 * p(t, 9.36, 0.9, [0.3, 0.2, 0.6, 1])})`}}>
      <Masque t={t} debut={9.36} sortie={T.retrait} style={{...phrase(150), textAlign: 'center'}}>
        Ça tourne
      </Masque>
      <div style={{height: 8}} />
      <Masque t={t} debut={9.42} sortie={T.retrait + 0.04} style={{...phrase(150), textAlign: 'center'}}>
        tout seul<span style={{color: C.violet}}>.</span>
      </Masque>
    </div>
  );
};

/* ================================================================== 5–6. MONTÉE → FIN */
const Fin: React.FC<{t: number}> = ({t}) => {
  if (t < 10.1) return null;
  const ligne = p(t, 10.15, 0.8, [0.5, 0, 0.3, 1]);
  const gris = p(t, T.hit, 0.5);
  const respire = Math.sin(Math.max(0, t - 10.9) * 9) * 0.004 * (1 - gris);
  const derive = 1 + p(t, T.hit, DUREE - T.hit, [0.3, 0, 0.6, 1]) * 0.025;
  const devis = p(t, T.hit - 0.1, 0.1, [0.2, 0, 0.4, 1]);
  const sig = p(t, 11.45, 0.6);
  return (
    <AbsoluteFill style={{transform: `scale(${derive})`, transformOrigin: '40% 50%'}}>
      <div style={{position: 'absolute', left: 76, top: 258, opacity: sig, transform: `translateX(${(1 - sig) * -24}px)`}}>
        <Signature taille={64} />
      </div>
      {t >= T.hit - 0.14 && (
        <div style={{position: 'absolute', left: 76, right: 60, top: 620}}>
          <Masque t={t} debut={T.hit - 0.13} dur={0.3} style={phrase(150)}>
            Commente
          </Masque>
          <p
            style={{
              ...phrase(330),
              marginTop: 10,
              fontWeight: 650,
              letterSpacing: -12,
              background: `linear-gradient(180deg, ${C.violetClair} 0%, ${C.violet} 55%, #4334D0 100%)`,
              WebkitBackgroundClip: 'text',
              color: 'transparent',
              opacity: devis,
              transform: `scale(${L(1.12, 1, devis)})`,
              transformOrigin: '30% 60%',
              filter: `blur(${(1 - devis) * 14}px) drop-shadow(0 30px 60px rgba(91,75,240,${0.3 * devis}))`,
            }}
          >
            DEVIS
          </p>
        </div>
      )}
      <div
        style={{
          position: 'absolute',
          left: 80,
          top: 1130,
          width: 920,
          height: L(3, 1.5, gris),
          background: gris < 1 ? `rgba(91,75,240,${1 - gris})` : C.ligne2,
          boxShadow: `0 0 ${L(24, 0, gris)}px rgba(91,75,240,${0.8 * (1 - gris)})`,
          transform: `scaleX(${ligne * (1 + respire)})`,
        }}
      />
      {t >= T.hit && (
        <div style={{position: 'absolute', left: 80, top: 1172}}>
          <Masque t={t} debut={11.5} style={{fontFamily: DISPLAY, fontWeight: 600, fontSize: 72, color: C.blanc, letterSpacing: -1.5}}>
            elzak.ch
          </Masque>
          <div style={{height: 18}} />
          <Masque t={t} debut={11.62} style={{fontFamily: SANS, fontWeight: 500, fontSize: 40, color: C.blanc, opacity: 0.88}}>
            PME du Valais et de Suisse romande
          </Masque>
          <div style={{height: 18}} />
          <Masque t={t} debut={11.74} style={{fontFamily: SANS, fontWeight: 400, fontSize: 36, color: C.gris}}>
            @zachary.cmj · Sion, Valais
          </Masque>
        </div>
      )}
    </AbsoluteFill>
  );
};

export const ConnectV2Film: React.FC<{son: boolean}> = ({son}) => {
  const f = useCurrentFrame();
  const t = f / FPS;
  return (
    <Fonts>
      <AbsoluteFill style={{overflow: 'hidden', background: C.fond}}>
        <Fond />
        <Chaos t={t} />
        <PhraseChaos t={t} />
        <Hook t={t} />
        <Produit t={t} />
        <PhraseTourne t={t} />
        <Fin t={t} />
        <Grain />
        {son && <Audio src={staticFile('connect2/mix.wav')} />}
      </AbsoluteFill>
    </Fonts>
  );
};
