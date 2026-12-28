import React from 'react';
import {Img, staticFile} from 'remotion';
import {SANS, Ic} from './ui';
import {L} from './Styleframes2';

// Vignettes V2 de la liste « Choisis ton outil » (16.12.2026) : chaque outil a sa vraie capture, recadrée sur sa partie
// la plus reconnaissable (zoom différent par outil), le vrai titre de sa page elzak.ch en gros, et une couleur propre
// tirée du dégradé du logo ELZAK (#3155CE bleu, #C93FD4 magenta, violet #5B4BF0) + orange et vert sobres.
// Captures réelles (Playwright 15.12.2026 / elzak.ch/captures) ; démos et réalisations marquées « exemple ».

export type Outil = {
  f: string; // capture
  l: string; // libellé
  u: string; // page elzak.ch
  titre: string; // titre H1 réel de la page
  c: string; // couleur propre
  ic: string; // icône au trait
  r: {x: number; y: number; w: number}; // recadrage normalisé (x, y, largeur) dans la capture 16:10
  ex: boolean; // capture de démo / réalisation → « exemple »
};

export const OUTILS2: Outil[] = [
  {f: 'agrumi', l: 'Site web', u: 'creation-site-internet', titre: 'Créateur de site web à Sion', c: '#E9852B', ic: 'site', r: {x: 0.02, y: 0.04, w: 0.62}, ex: true},
  {f: 'o_client', l: 'Logiciel sur mesure', u: 'outils-sur-mesure-entreprise', titre: 'Outils sur mesure pour votre entreprise', c: '#3155CE', ic: 'logiciel', r: {x: 0.17, y: 0.08, w: 0.54}, ex: true},
  {f: 'crm', l: 'CRM', u: 'crm-sur-mesure', titre: 'CRM sur mesure', c: '#17936A', ic: 'crm', r: {x: 0.47, y: 0.21, w: 0.5}, ex: true},
  {f: 'o_sa-taches', l: 'Automatisation', u: 'automatisation-entreprise', titre: 'Automatisation pour votre entreprise', c: '#C93FD4', ic: 'auto', r: {x: 0.5, y: 0.17, w: 0.48}, ex: true},
  {f: 'agent', l: 'Agent IA', u: 'assistant-ia-entreprise', titre: 'Un assistant IA pour votre entreprise', c: L.violet, ic: 'ia', r: {x: 0.645, y: 0.16, w: 0.28}, ex: false},
];

export const VW = 280;
export const VH = 150;

export const Vignette: React.FC<{o: Outil; zoom?: number}> = ({o, zoom = 1}) => {
  const iw = VW / o.r.w; // largeur de la capture affichée
  const ih = iw * 0.625;
  return (
    <div style={{position: 'relative', width: VW, height: VH, flexShrink: 0}}>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: 22,
          overflow: 'hidden',
          background: '#111',
          boxShadow: `0 0 0 3px ${o.c}, 0 2px 4px rgba(20,18,30,0.14), 0 10px 22px rgba(20,18,30,0.14)`,
        }}
      >
        <Img
          src={staticFile(`outil/captures/${o.f}.jpg`)}
          style={{position: 'absolute', left: -o.r.x * iw, top: -o.r.y * ih, width: iw, height: ih, maxWidth: 'none', transform: `scale(${zoom})`, transformOrigin: `${(o.r.x + o.r.w / 2) * iw}px ${(o.r.y + 0.3) * ih}px`}}
        />
        {/* voile bas + vrai titre de la page */}
        <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(10,10,14,0) 42%, rgba(10,10,14,0.6) 70%, rgba(10,10,14,0.88) 100%)'}} />
        <div
          style={{
            position: 'absolute',
            left: 16,
            right: 14,
            bottom: 12,
            fontFamily: SANS,
            fontWeight: 700,
            fontSize: 23,
            lineHeight: 1.08,
            letterSpacing: -0.4,
            color: '#FFFFFF',
            textShadow: '0 1px 3px rgba(0,0,0,0.45)',
          }}
        >
          {o.titre}
        </div>
        {o.ex && (
          <div style={{position: 'absolute', left: 12, top: 11, padding: '3px 9px', borderRadius: 8, background: 'rgba(255,255,255,0.92)', fontFamily: SANS, fontWeight: 650, fontSize: 16, color: '#3A3842', letterSpacing: 0.2}}>exemple</div>
        )}
      </div>
      {/* pastille de l'outil, couleur propre */}
      <div
        style={{
          position: 'absolute',
          right: -12,
          top: -12,
          width: 54,
          height: 54,
          borderRadius: 17,
          background: o.c,
          display: 'grid',
          placeItems: 'center',
          boxShadow: `0 0 0 4px #FFFFFF, 0 6px 14px ${o.c}55`,
        }}
      >
        <Ic n={o.ic} s={30} c="#FFFFFF" w={2.2} />
      </div>
    </div>
  );
};
