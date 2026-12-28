import React from 'react';
import {Easing, interpolate} from 'remotion';
import {RobotMono, Icone, Pointeur} from '../connect2/ui';

// Cartes animées du carrousel (V2) : chaque service est EXPLIQUÉ par une petite animation, sans capture du site.
// Phrases reprises d'elzak.ch. Toute donnée affichée = exemple.

export const V = '#5B4BF0';
export const VC = '#8C80FF';
export const ENCRE = '#111114';
export const GRIS = '#6B6A73';
const SANS = "'Inter', sans-serif";
const DISPLAY = "'Hanken Grotesk', 'Inter', sans-serif";
const OUT = Easing.bezier(0.16, 1, 0.3, 1);
const INOUT = Easing.bezier(0.76, 0, 0.24, 1);
const BACK = Easing.bezier(0.34, 1.45, 0.64, 1);
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const L = (a: number, b: number, t: number) => a + (b - a) * t;
const k = (t: number, a: number, d: number, e = OUT) => interpolate(t, [a, a + d], [0, 1], {easing: e, extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

export const SW = 588, SH = 470; // zone animée

const Ombre = '0 1px 2px rgba(20,20,40,0.06), 0 8px 24px rgba(20,20,40,0.08)';
const Pastille: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => (
  <span style={{fontFamily: SANS, fontSize: 22, fontWeight: 600, color: GRIS, background: '#fff', border: '1px solid #E6E5EB', borderRadius: 999, padding: '5px 12px', ...style}}>{children}</span>
);

/* 1. Site : la page se construit, le bouton reçoit un clic, une demande arrive */
const SceneSite: React.FC<{t: number}> = ({t}) => {
  const clic = 0.62;
  const press = k(t, clic - 0.05, 0.06) - k(t, clic + 0.04, 0.15);
  const toast = k(t, clic + 0.08, 0.4, BACK);
  const cur = k(t, 0.25, 0.4, INOUT);
  return (
    <div style={{position: 'absolute', inset: 0, padding: 28}}>
      <div style={{position: 'absolute', left: 28, right: 28, top: 28, bottom: 28, borderRadius: 26, background: '#fff', boxShadow: Ombre, overflow: 'hidden'}}>
        <div style={{height: 46, display: 'flex', alignItems: 'center', gap: 8, padding: '0 18px', borderBottom: '1px solid #EEEDF2'}}>
          {[0, 1, 2].map((i) => <div key={i} style={{width: 11, height: 11, borderRadius: 6, background: '#DAD9E0'}} />)}
          <div style={{marginLeft: 14, flex: 1, height: 24, borderRadius: 8, background: '#F3F2F6', opacity: k(t, 0, 0.3)}} />
        </div>
        <div style={{padding: '26px 30px'}}>
          <div style={{display: 'flex', gap: 10, marginBottom: 22, opacity: k(t, 0.05, 0.3)}}>
            <div style={{width: 70, height: 14, borderRadius: 7, background: ENCRE}} />
            {[0, 1, 2].map((i) => <div key={i} style={{width: 44, height: 14, borderRadius: 7, background: '#E4E3E9', marginLeft: i === 0 ? 'auto' : 0}} />)}
          </div>
          {['Un site qui', 'travaille pour toi.'].map((l, i) => {
            const p = k(t, 0.1 + i * 0.08, 0.45);
            return (
              <div key={l} style={{overflow: 'hidden'}}>
                <div style={{fontFamily: DISPLAY, fontWeight: 700, fontSize: 46, lineHeight: 1.08, letterSpacing: -1.5, color: i ? V : ENCRE, transform: `translateY(${(1 - p) * 100}%)`}}>{l}</div>
              </div>
            );
          })}
          <div style={{marginTop: 16, display: 'flex', flexDirection: 'column', gap: 8, opacity: k(t, 0.25, 0.3)}}>
            <div style={{width: '86%', height: 10, borderRadius: 5, background: '#ECEBF0'}} />
            <div style={{width: '64%', height: 10, borderRadius: 5, background: '#ECEBF0'}} />
          </div>
          <div style={{marginTop: 24, display: 'inline-block', background: V, color: '#fff', fontFamily: SANS, fontWeight: 600, fontSize: 24, borderRadius: 14, padding: '14px 22px', transform: `scale(${k(t, 0.3, 0.35, BACK) * (1 - press * 0.08)})`, transformOrigin: '0 50%', boxShadow: `0 0 0 ${k(t, clic, 0.5) * 22}px rgba(91,75,240,${0.35 * (1 - k(t, clic, 0.5))})`}}>
            Demander un devis →
          </div>
        </div>
        <div style={{position: 'absolute', left: L(420, 150, cur), top: L(380, 318, cur), transform: `scale(${1 - press * 0.15})`, opacity: k(t, 0.15, 0.2)}}>
          <Pointeur size={34} />
        </div>
        <div style={{position: 'absolute', right: 18, top: 60, opacity: clamp(toast * 2), transform: `translateY(${(1 - toast) * -30}px) scale(${L(0.8, 1, toast)})`, background: ENCRE, color: '#fff', borderRadius: 16, padding: '12px 16px', display: 'flex', alignItems: 'center', gap: 10, fontFamily: SANS, fontSize: 20, fontWeight: 600}}>
          <div style={{width: 26, height: 26, borderRadius: 13, background: V, display: 'grid', placeItems: 'center'}}><Icone nom="check" size={16} trait={3} /></div>
          Nouvelle demande <span style={{color: '#9C9BA6', fontWeight: 500}}>· exemple</span>
        </div>
      </div>
    </div>
  );
};

/* 2. CRM : la fiche client se remplit, l'historique se dessine, la relance est programmée */
const SceneCRM: React.FC<{t: number}> = ({t}) => {
  const champs = [['Entreprise', 'Atelier exemple'], ['Dernier échange', 'Offre envoyée'], ['Prochaine étape', 'Relance jeudi']];
  return (
    <div style={{position: 'absolute', inset: 28}}>
      <div style={{position: 'absolute', inset: 0, borderRadius: 26, background: '#fff', boxShadow: Ombre, padding: 28}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 16, opacity: k(t, 0, 0.3), transform: `translateY(${(1 - k(t, 0, 0.4)) * 16}px)`}}>
          <div style={{width: 66, height: 66, borderRadius: 33, background: `conic-gradient(${V} ${k(t, 0.05, 0.6) * 360}deg, #ECEBF0 0)`, display: 'grid', placeItems: 'center'}}>
            <div style={{width: 56, height: 56, borderRadius: 28, background: '#fff', display: 'grid', placeItems: 'center', fontFamily: SANS, fontWeight: 700, fontSize: 22, color: ENCRE}}>CE</div>
          </div>
          <div>
            <div style={{fontFamily: SANS, fontWeight: 700, fontSize: 28, color: ENCRE}}>Client exemple</div>
            <div style={{fontFamily: SANS, fontSize: 20, color: GRIS}}>Fiche client</div>
          </div>
          <Pastille style={{marginLeft: 'auto'}}>exemple</Pastille>
        </div>
        <div style={{marginTop: 22}}>
          {champs.map(([a, b], i) => {
            const p = k(t, 0.18 + i * 0.1, 0.4);
            return (
              <div key={a} style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 0', borderTop: '1px solid #F0EFF3'}}>
                <div style={{fontFamily: SANS, fontSize: 22, color: GRIS}}>{a}</div>
                <div style={{fontFamily: SANS, fontSize: 24, fontWeight: 600, color: i === 2 ? V : ENCRE, opacity: p, transform: `translateX(${(1 - p) * 20}px)`, filter: `blur(${(1 - p) * 5}px)`}}>{b}</div>
              </div>
            );
          })}
        </div>
        <div style={{position: 'relative', marginTop: 16, height: 40}}>
          <div style={{position: 'absolute', left: 8, right: 8, top: 18, height: 3, background: '#ECEBF0', borderRadius: 2}} />
          <div style={{position: 'absolute', left: 8, top: 18, height: 3, width: `${k(t, 0.45, 0.5, INOUT) * 92}%`, background: V, borderRadius: 2}} />
          {[0, 1, 2, 3].map((i) => (
            <div key={i} style={{position: 'absolute', left: `${4 + i * 30}%`, top: 10, width: 19, height: 19, borderRadius: 10, background: k(t, 0.45 + i * 0.12, 0.1) > 0.5 ? V : '#fff', border: `3px solid ${k(t, 0.45 + i * 0.12, 0.1) > 0.5 ? V : '#DAD9E0'}`, transform: `scale(${1 + 0.3 * Math.sin(Math.PI * k(t, 0.45 + i * 0.12, 0.25))})`}} />
          ))}
        </div>
      </div>
    </div>
  );
};

/* 3. Automatisations : un enchaînement de 3 étapes, un point lumineux parcourt le fil */
const SceneAuto: React.FC<{t: number}> = ({t}) => {
  const etapes = [{ic: 'mail', txt: 'Demande reçue'}, {ic: 'clients', txt: 'Fiche client créée'}, {ic: 'cloche', txt: 'Relance programmée'}];
  const y = (i: number) => 40 + i * 140;
  const fil = k(t, 0.15, 0.75, INOUT);
  return (
    <div style={{position: 'absolute', inset: 28}}>
      <svg width={SW - 56} height={SH - 56} style={{position: 'absolute', inset: 0}}>
        <path d={`M 64 ${y(0) + 44} V ${y(2) + 44}`} stroke="#DAD9E0" strokeWidth={3} strokeDasharray="6 8" />
        <path d={`M 64 ${y(0) + 44} V ${y(2) + 44}`} stroke={V} strokeWidth={4} strokeDasharray={280} strokeDashoffset={280 * (1 - fil)} strokeLinecap="round" />
        <circle cx={64} cy={L(y(0) + 44, y(2) + 44, fil)} r={9} fill={V} opacity={fil > 0 && fil < 1 ? 1 : 0} style={{filter: 'drop-shadow(0 0 8px rgba(91,75,240,0.9))'}} />
      </svg>
      {etapes.map((e, i) => {
        const p = k(t, 0.02 + i * 0.06, 0.4, BACK);
        const fait = k(t, 0.15 + i * 0.37, 0.2);
        return (
          <div key={e.txt} style={{position: 'absolute', left: 0, right: 0, top: y(i), height: 88, borderRadius: 22, background: '#fff', boxShadow: Ombre, display: 'flex', alignItems: 'center', gap: 18, padding: '0 22px', opacity: clamp(p * 2), transform: `scale(${L(0.85, 1, p)})`, border: `2px solid ${fait > 0.5 ? 'rgba(91,75,240,0.5)' : 'transparent'}`}}>
            <div style={{width: 48, height: 48, borderRadius: 14, background: fait > 0.5 ? V : ENCRE, display: 'grid', placeItems: 'center'}}><Icone nom={e.ic} size={28} color="#fff" trait={2} /></div>
            <div style={{flex: 1, fontFamily: SANS, fontWeight: 600, fontSize: 26, color: ENCRE}}>{e.txt}</div>
            <div style={{fontFamily: SANS, fontSize: 20, fontWeight: 600, color: fait > 0.5 ? V : '#A9A8B0'}}>{fait > 0.5 ? 'Fait' : 'En attente'}</div>
          </div>
        );
      })}
    </div>
  );
};

/* 4. Assistant IA : un message arrive, la réponse se rédige, elle attend ta validation */
const SceneIA: React.FC<{t: number}> = ({t}) => {
  const lignes = [0.92, 0.78, 0.55];
  return (
    <div style={{position: 'absolute', inset: 28}}>
      <div style={{background: '#fff', borderRadius: 24, boxShadow: Ombre, padding: '20px 22px', opacity: k(t, 0, 0.3), transform: `translateY(${(1 - k(t, 0, 0.4)) * 20}px)`}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 10}}>
          <Icone nom="mail" size={26} color={GRIS} />
          <div style={{fontFamily: SANS, fontWeight: 600, fontSize: 22, color: ENCRE, flex: 1}}>Demande de devis</div>
          <Pastille>exemple</Pastille>
        </div>
        <div style={{fontFamily: SANS, fontSize: 21, color: GRIS, marginTop: 8}}>Bonjour, pouvez-vous nous faire une offre ?</div>
      </div>
      <div style={{marginTop: 16, borderRadius: 24, padding: '20px 22px', background: 'linear-gradient(180deg, #F3F1FF 0%, #FFFFFF 100%)', border: '1.5px solid rgba(140,128,255,0.45)', opacity: k(t, 0.15, 0.3), transform: `translateY(${(1 - k(t, 0.15, 0.4)) * 24}px)`}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14}}>
          <svg width={26} height={26} viewBox="0 0 24 24" fill={V} style={{transform: `rotate(${t * 120}deg) scale(${1 + 0.15 * Math.sin(t * 12)})`}}><path d="M12 2l1.9 5.6L19.5 9.5l-5.6 1.9L12 17l-1.9-5.6L4.5 9.5l5.6-1.9z" /></svg>
          <div style={{fontFamily: SANS, fontWeight: 600, fontSize: 22, color: V}}>Réponse préparée</div>
        </div>
        {lignes.map((w, i) => {
          const p = k(t, 0.3 + i * 0.12, 0.35);
          return <div key={i} style={{height: 13, borderRadius: 7, marginBottom: 10, width: `${w * p * 100}%`, background: `linear-gradient(90deg, ${V} 0%, ${VC} 100%)`, opacity: 0.35 + 0.4 * p}} />;
        })}
        <div style={{display: 'flex', alignItems: 'center', gap: 10, marginTop: 14, opacity: k(t, 0.7, 0.3)}}>
          <div style={{background: V, color: '#fff', fontFamily: SANS, fontWeight: 600, fontSize: 20, borderRadius: 12, padding: '10px 16px'}}>Valider</div>
          <div style={{fontFamily: SANS, fontSize: 20, color: GRIS}}>En attente de ton accord</div>
        </div>
      </div>
    </div>
  );
};

/* 5. Logiciel sur mesure : un tableau de bord qui se construit (chiffres d'exemple) */
const SceneLogiciel: React.FC<{t: number}> = ({t}) => {
  const kpi = [['Demandes', 18], ['Devis en attente', 6], ['Facturé', 12]] as const;
  const barres = [0.45, 0.7, 0.55, 0.9, 0.65, 0.8];
  return (
    <div style={{position: 'absolute', inset: 28, display: 'flex', gap: 14}}>
      <div style={{width: 70, borderRadius: 22, background: ENCRE, display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: 18, gap: 22, opacity: k(t, 0, 0.3)}}>
        <RobotMono size={36} />
        {['clients', 'planning', 'devis', 'facture'].map((n, i) => <div key={n} style={{opacity: k(t, 0.05 + i * 0.05, 0.3)}}><Icone nom={n} size={26} color={i === 1 ? VC : '#8B8A95'} /></div>)}
      </div>
      <div style={{flex: 1, display: 'flex', flexDirection: 'column', gap: 14}}>
        <div style={{display: 'flex', gap: 12}}>
          {kpi.map(([nom, n], i) => {
            const p = k(t, 0.08 + i * 0.08, 0.6);
            return (
              <div key={nom} style={{flex: 1, background: '#fff', borderRadius: 20, boxShadow: Ombre, padding: '14px 14px', opacity: clamp(p * 2), transform: `translateY(${(1 - p) * 20}px)`}}>
                <div style={{fontFamily: SANS, fontSize: 17, color: GRIS, whiteSpace: 'nowrap'}}>{nom}</div>
                <div style={{fontFamily: SANS, fontWeight: 700, fontSize: 40, color: i === 0 ? V : ENCRE, fontVariantNumeric: 'tabular-nums'}}>{Math.round(n * p)}</div>
              </div>
            );
          })}
        </div>
        <div style={{flex: 1, background: '#fff', borderRadius: 22, boxShadow: Ombre, padding: '18px 20px', display: 'flex', flexDirection: 'column'}}>
          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
            <div style={{fontFamily: SANS, fontWeight: 600, fontSize: 22, color: ENCRE}}>Cette semaine</div>
            <Pastille>Données d'exemple</Pastille>
          </div>
          <div style={{flex: 1, display: 'flex', alignItems: 'flex-end', gap: 14, marginTop: 14}}>
            {barres.map((h, i) => (
              <div key={i} style={{flex: 1, height: `${h * k(t, 0.2 + i * 0.05, 0.5) * 100}%`, borderRadius: 10, background: i === 3 ? V : '#E4E2F2'}} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export const CARTES2 = [
  {titre: 'Site web', phrase: 'Pensé pour que tes visiteurs passent à l’action.', Scene: SceneSite},
  {titre: 'CRM sur mesure', phrase: 'Tes clients, leur historique et tes relances au même endroit.', Scene: SceneCRM},
  {titre: 'Automatisations', phrase: 'Ce qui se répète s’enchaîne seul.', Scene: SceneAuto},
  {titre: 'Assistant IA', phrase: 'Il prépare, tu gardes la décision.', Scene: SceneIA},
  {titre: 'Logiciel sur mesure', phrase: 'L’outil exact de ton métier.', Scene: SceneLogiciel},
];
export const CW2 = 640, CH2 = 760;

export const Carte2: React.FC<{i: number; t: number; focus: number; press?: number}> = ({i, t, focus, press = 0}) => {
  const c = CARTES2[i];
  return (
    <div
      style={{
        width: CW2, height: CH2, background: '#fff', borderRadius: 60, padding: 26, boxSizing: 'border-box', position: 'relative',
        boxShadow: `0 2px 4px rgba(20,20,40,0.04), 0 ${24 + focus * 26}px ${60 + focus * 40}px rgba(20,20,40,${0.08 + focus * 0.07})`,
        transform: `scale(${L(0.88, 1, focus) * (1 - press * 0.04)})`,
      }}
    >
      <div style={{position: 'relative', width: SW, height: SH, borderRadius: 40, overflow: 'hidden', background: 'radial-gradient(120% 90% at 50% 0%, #F4F2FF 0%, #ECEBF1 60%, #E6E5EC 100%)'}}>
        <c.Scene t={t} />
      </div>
      <div style={{display: 'flex', alignItems: 'center', gap: 14, marginTop: 28}}>
        <div style={{width: 44, height: 44, borderRadius: 13, background: ENCRE, display: 'grid', placeItems: 'center'}}><RobotMono size={32} /></div>
        <div style={{fontFamily: SANS, fontWeight: 700, fontSize: 46, color: ENCRE, letterSpacing: -1}}>{c.titre}</div>
      </div>
      <div style={{fontFamily: SANS, fontWeight: 500, fontSize: 30, lineHeight: 1.3, color: GRIS, marginTop: 12}}>{c.phrase}</div>
    </div>
  );
};
