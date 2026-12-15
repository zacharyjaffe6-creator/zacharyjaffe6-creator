import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Fonts} from '../elzak2/fx';
import {C, DISPLAY, SANS, Fond, Grain, Signature, RobotMono, Icone, Pointeur, FenetreOutil, LigneOutil} from './ui';

// Styleframes Connect V2 : 4 images fixes 1080x1920 (hook, chaos, écran produit, fin).
// Zone utile Instagram : y 230 → 1536.

const Cadre: React.FC<{children: React.ReactNode; lumiere?: number}> = ({children, lumiere}) => (
  <Fonts>
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <Fond lumiere={lumiere} />
      {children}
      <Grain />
    </AbsoluteFill>
  </Fonts>
);

export const phrase = (size: number): React.CSSProperties => ({
  fontFamily: DISPLAY,
  fontWeight: 600,
  fontSize: size,
  lineHeight: 0.92,
  letterSpacing: -size * 0.035,
  color: C.blanc,
  margin: 0,
  whiteSpace: 'nowrap',
});

/* ------------------------------------------------------------------ 1. HOOK */
export const SFHook: React.FC = () => (
  <Cadre>
    {/* le 6 géant : violet, éclairé par le haut */}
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
        filter: 'drop-shadow(0 50px 80px rgba(91,75,240,0.28))',
      }}
    >
      6
    </div>
    <div style={{position: 'absolute', left: 76, top: 330}}>
      <p style={phrase(176)}>Tu jongles</p>
      <p style={{...phrase(176), marginTop: 6}}>entre</p>
    </div>
    <p style={{...phrase(150), position: 'absolute', left: 76, top: 1330}}>applications.</p>
  </Cadre>
);

/* ------------------------------------------------------------------ 2. CHAOS */
const Fenetres: React.FC = () => (
  <>
    {/* arrière-plan : flou de profondeur */}
    <div style={{position: 'absolute', inset: 0, filter: 'blur(7px)', opacity: 0.55}}>
      <FenetreOutil icone="notes" titre="Notes" badge="9" style={{left: -200, top: 1520, transform: 'rotate(9deg) scale(1.05)'}}>
        <LigneOutil gauche="Rappeler M. Keller" keller />
        <LigneOutil gauche="Devis 0412 à relancer" />
        <LigneOutil gauche="Facture à vérifier" />
      </FenetreOutil>
      <FenetreOutil icone="agenda" titre="Agenda" badge="4" style={{left: 600, top: 600, transform: 'rotate(10deg)'}}>
        <LigneOutil gauche="Mar. 14h · M. Keller" keller droite="RDV" />
        <LigneOutil gauche="Mer. 9h · Garage Favre" droite="RDV" />
        <LigneOutil gauche="Jeu. 16h · Mme Rey" droite="RDV" />
      </FenetreOutil>
    </div>
    {/* plan moyen */}
    <FenetreOutil icone="tableur" titre="Tableur clients" badge="27" style={{left: -130, top: 650, transform: 'rotate(-7deg)'}}>
      <LigneOutil gauche="M. Keller" keller droite="079 ··· ·· 12" />
      <LigneOutil gauche="Garage Favre" droite="027 ··· ·· 40" />
      <LigneOutil gauche="Mme Rey" droite="078 ··· ·· 03" />
      <LigneOutil gauche="Fiduciaire Roh" droite="027 ··· ·· 88" />
    </FenetreOutil>
    <FenetreOutil icone="facture" titre="Factures" badge="12" style={{left: 500, top: 1400, transform: 'rotate(-6deg)'}}>
      <LigneOutil gauche="F-0412 · M. Keller" keller droite="Impayée" />
      <LigneOutil gauche="F-0411 · Mme Rey" droite="Payée" />
      <LigneOutil gauche="F-0410 · Garage Favre" droite="Payée" />
    </FenetreOutil>
    {/* premier plan */}
    <FenetreOutil icone="mail" titre="E-mails" badge="48" w={680} style={{left: 420, top: 930, transform: 'rotate(5deg)'}}>
      <LigneOutil gauche="Re : devis 0412 · M. Keller" keller />
      <LigneOutil gauche="Relance facture F-0398" />
      <LigneOutil gauche="Planning semaine 51" />
    </FenetreOutil>
    <FenetreOutil icone="devis" titre="Devis" badge="6" w={600} style={{left: -60, top: 1160, transform: 'rotate(-3deg)'}}>
      <LigneOutil gauche="N° 0412 · M. Keller" keller droite="À recopier" />
      <LigneOutil gauche="N° 0413 · Garage Favre" droite="Brouillon" />
    </FenetreOutil>
  </>
);

export const SFChaos: React.FC = () => (
  <Cadre lumiere={0.6}>
    <AbsoluteFill style={{transform: 'perspective(1800px) rotateX(8deg) scale(1.06)', transformOrigin: '50% 70%'}}>
      <Fenetres />
    </AbsoluteFill>
    {/* la phrase en haut, sur le noir ; le chaos déborde en dessous */}
    <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(7,7,10,1) 0%, rgba(7,7,10,0.96) 26%, rgba(7,7,10,0) 36%)'}} />
    <div style={{position: 'absolute', left: 76, top: 270}}>
      <p style={{...phrase(150)}}>Et tu recopies</p>
      <p style={{...phrase(150), marginTop: 8}}>
        tout<span style={{color: C.violet}}>.</span>
      </p>
    </div>
  </Cadre>
);

/* ------------------------------------------------------------------ 3. PRODUIT */
export const Compteur: React.FC<{n: string; label: string}> = ({n, label}) => (
  <div style={{flex: 1, background: C.surface2, border: `1.5px solid ${C.ligne}`, borderRadius: 24, padding: '22px 24px'}}>
    <div style={{fontFamily: DISPLAY, fontWeight: 600, fontSize: 96, lineHeight: 1, color: C.blanc, fontVariantNumeric: 'tabular-nums', letterSpacing: -3}}>{n}</div>
    <div style={{fontFamily: SANS, fontWeight: 500, fontSize: 30, color: C.gris, marginTop: 10, lineHeight: 1.15}}>{label}</div>
  </div>
);

const LigneDevis: React.FC<{num: string; client: string; etat: 'ok' | 'attente' | 'envoye'}> = ({num, client, etat}) => (
  <div style={{display: 'flex', alignItems: 'center', height: 104, borderBottom: `1.5px solid ${C.ligne}`, gap: 22, position: 'relative'}}>
    <Icone nom="devis" size={42} color={C.gris} />
    <div style={{flex: 1}}>
      <div style={{fontFamily: SANS, fontWeight: 600, fontSize: 36, color: C.blanc}}>Devis n° {num}</div>
      <div style={{fontFamily: SANS, fontWeight: 400, fontSize: 30, color: C.gris, marginTop: 2}}>{client}</div>
    </div>
    {etat === 'ok' ? (
      <span
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          fontFamily: SANS,
          fontWeight: 600,
          fontSize: 32,
          color: C.blanc,
          background: C.violet,
          borderRadius: 999,
          padding: '12px 24px 12px 18px',
          boxShadow: '0 10px 30px rgba(91,75,240,0.45)',
        }}
      >
        <Icone nom="check" size={32} trait={2.6} /> Accepté
      </span>
    ) : (
      <span style={{fontFamily: SANS, fontWeight: 500, fontSize: 30, color: C.gris, border: `1.5px solid ${C.ligne2}`, borderRadius: 999, padding: '10px 22px'}}>
        {etat === 'attente' ? 'En attente' : 'Envoyé'}
      </span>
    )}
  </div>
);

export const Notif: React.FC<{texte: string; detail: string; icone: string; style?: React.CSSProperties}> = ({texte, detail, icone, style}) => (
  <div
    style={{
      display: 'flex',
      alignItems: 'center',
      gap: 20,
      background: '#1C1C23',
      border: `1.5px solid ${C.ligne2}`,
      borderRadius: 24,
      padding: '18px 24px',
      boxShadow: '0 24px 50px rgba(0,0,0,0.55)',
      ...style,
    }}
  >
    <div style={{width: 58, height: 58, borderRadius: 16, background: 'rgba(91,75,240,0.18)', display: 'grid', placeItems: 'center', flexShrink: 0}}>
      <Icone nom={icone} size={32} color={C.violetClair} trait={2} />
    </div>
    <div style={{flex: 1}}>
      <div style={{fontFamily: SANS, fontWeight: 600, fontSize: 32, color: C.blanc}}>{texte}</div>
      <div style={{fontFamily: SANS, fontWeight: 400, fontSize: 28, color: C.gris, marginTop: 2}}>{detail}</div>
    </div>
    <span style={{fontFamily: SANS, fontSize: 26, color: C.gris2}}>à l'instant</span>
  </div>
);

export const SFProduit: React.FC = () => (
  <Cadre>
    <AbsoluteFill style={{transform: 'perspective(2400px) rotateX(5deg) rotateY(-4deg)', transformOrigin: '50% 50%'}}>
    <div
      style={{
        position: 'absolute',
        left: 48,
        top: 262,
        width: 984,
        height: 1250,
        borderRadius: 40,
        background: `linear-gradient(180deg, #131319 0%, ${C.surface} 100%)`,
        border: `1.5px solid ${C.ligne2}`,
        boxShadow: '0 60px 140px rgba(0,0,0,0.75), inset 0 1px 0 rgba(255,255,255,0.07)',
        overflow: 'hidden',
      }}
    >
      {/* barre de titre */}
      <div style={{height: 108, display: 'flex', alignItems: 'center', padding: '0 36px', borderBottom: `1.5px solid ${C.ligne}`, gap: 18}}>
        <RobotMono size={50} />
        <span style={{fontFamily: DISPLAY, fontWeight: 600, fontSize: 36, color: C.blanc, letterSpacing: 1.5}}>ELZAK</span>
        <span style={{fontFamily: SANS, fontSize: 32, color: C.gris2, marginLeft: 8}}>Tableau de bord</span>
        <div style={{flex: 1}} />
        <Icone nom="cloche" size={40} color={C.gris} />
      </div>
      <div style={{padding: '30px 36px 0'}}>
        {/* mention d'exemple : lisible, assumée */}
        <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24}}>
          <span style={{fontFamily: DISPLAY, fontWeight: 600, fontSize: 52, color: C.blanc, letterSpacing: -1}}>Cette semaine</span>
          <span
            style={{
              fontFamily: SANS,
              fontWeight: 600,
              fontSize: 32,
              color: C.blanc,
              border: `2px dashed ${C.gris2}`,
              borderRadius: 999,
              padding: '10px 24px',
            }}
          >
            Données d'exemple
          </span>
        </div>
        <div style={{display: 'flex', gap: 20}}>
          <Compteur n="8" label="Devis acceptés" />
          <Compteur n="14" label="Factures envoyées" />
          <Compteur n="23" label="Relances automatiques" />
        </div>
        <div style={{marginTop: 26}}>
          <LigneDevis num="0412" client="M. Keller" etat="ok" />
          <LigneDevis num="0413" client="Garage Favre" etat="attente" />
          <LigneDevis num="0414" client="Mme Rey" etat="envoye" />
        </div>
      </div>
      {/* pointeur qui vient de cliquer */}
      <div style={{position: 'absolute', left: 880, top: 552}}>
        <Pointeur size={58} />
      </div>
    </div>
    {/* notifications en cascade, au premier plan */}
    <div style={{position: 'absolute', left: 90, top: 1100, width: 900, display: 'flex', flexDirection: 'column', gap: 14}}>
      <Notif icone="facture" texte="Facture n° 0412 envoyée" detail="M. Keller · exemple" style={{transform: 'translateX(-14px)'}} />
      <Notif icone="planning" texte="Planning mis à jour" detail="Mardi 14h · exemple" style={{transform: 'translateX(10px)', opacity: 0.92}} />
      <Notif icone="mail" texte="Relance envoyée" detail="Mme Rey · exemple" style={{transform: 'translateX(32px) scale(0.97)', opacity: 0.7, filter: 'blur(1.2px)'}} />
    </div>
    </AbsoluteFill>
  </Cadre>
);

/* ------------------------------------------------------------------ 4. FIN */
export const SFFin: React.FC = () => (
  <Cadre>
    <div style={{position: 'absolute', left: 76, top: 258}}>
      <Signature taille={64} />
    </div>
    <div style={{position: 'absolute', left: 76, right: 60, top: 620}}>
      <p style={{...phrase(150)}}>Commente</p>
      <p
        style={{
          ...phrase(330),
          marginTop: 10,
          fontWeight: 650,
          letterSpacing: -12,
          background: `linear-gradient(180deg, ${C.violetClair} 0%, ${C.violet} 55%, #4334D0 100%)`,
          WebkitBackgroundClip: 'text',
          color: 'transparent',
          filter: 'drop-shadow(0 30px 60px rgba(91,75,240,0.3))',
        }}
      >
        DEVIS
      </p>
    </div>
    <div style={{position: 'absolute', left: 80, top: 1130, width: 920, height: 1.5, background: C.ligne2}} />
    <div style={{position: 'absolute', left: 80, top: 1172}}>
      <div style={{fontFamily: DISPLAY, fontWeight: 600, fontSize: 72, color: C.blanc, letterSpacing: -1.5}}>elzak.ch</div>
      <div style={{fontFamily: SANS, fontWeight: 500, fontSize: 40, color: C.blanc, marginTop: 18, opacity: 0.88}}>PME du Valais et de Suisse romande</div>
      <div style={{fontFamily: SANS, fontWeight: 400, fontSize: 36, color: C.gris, marginTop: 18}}>@zachary.cmj · Sion, Valais</div>
    </div>
  </Cadre>
);
