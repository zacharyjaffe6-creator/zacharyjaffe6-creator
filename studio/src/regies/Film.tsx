import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {P, L, OUT, INOUT, IN} from '../elzak2/fx';
import {C, D, S, Grain, Orb, glass, Glass, Grad, MailRow, Cursor} from './Premium';

// Film « Régies » ~16,5 s, calé sur la voix Founder M1 (brute, décalée de VO s).
export const FPS = 30;
export const VO = 0.3; // la voix démarre à 0,3 s
export const DUREE = 20.0; // voix Manon (ElevenLabs) : parole jusqu'à 18,34 s + tenue de la fin de marque
export const TOTAL = Math.round(DUREE * FPS);

const useT = () => useCurrentFrame() / FPS;
/** progression 0→1 entre t0 et t0+d secondes (temps du film) */
const p = (t: number, t0: number, d: number, e = OUT) => P(t * FPS, t0 * FPS, d * FPS, e);
/** temps de la voix → temps du film */
// Les repères de l'animation ont été écrits sur la première voix (Founder M1). La voix retenue (Manon, ElevenLabs,
// « logiciel client ») a un autre rythme : on convertit chaque repère par interpolation entre les mêmes mots des deux prises.
const ANCRES: [number, number][] = [
  [0, 0], [1.12, 1.06], [1.9, 2.02], [3.34, 3.5], [3.36, 3.56], [3.9, 4.64], [4.44, 5.3], [5.08, 5.84], [5.68, 6.52],
  [6.34, 7.24], [6.88, 8.54], [7.24, 8.64], [8.14, 9.56], [8.72, 10.2], [8.9, 10.36], [9.5, 11.06], [9.82, 11.36],
  [10.32, 11.68], [12.12, 13.8], [12.6, 14.6], [13.56, 16.02], [14.44, 17.58], [15.08, 18.34],
];
const warp = (s: number) => {
  if (s <= ANCRES[0][0]) return s;
  for (let i = 1; i < ANCRES.length; i++) {
    const [a0, b0] = ANCRES[i - 1], [a1, b1] = ANCRES[i];
    if (s <= a1) return b0 + ((s - a0) * (b1 - b0)) / (a1 - a0);
  }
  const [a, b] = ANCRES[ANCRES.length - 1];
  return b + (s - a);
};
const v = (s: number) => warp(s) + VO;

// ---------- texte animé : chaque mot monte, se défloute et apparaît ----------
const Words: React.FC<{text: React.ReactNode[]; t: number; t0: number; step?: number; size: number; y: number; weight?: number; out?: number; color?: string; track?: string; lh?: number}> = ({text, t, t0, step = 0.08, size, y, weight = 800, out, color = C.ink, track = '-0.045em', lh = 0.95}) => {
  const o = out !== undefined ? 1 - p(t, out, 0.35, IN) : 1;
  return (
    <div style={{position: 'absolute', left: 50, right: 50, top: y, textAlign: 'center', fontFamily: D, fontWeight: weight, fontSize: size, letterSpacing: track, lineHeight: lh, color, opacity: o,
      transform: `translateY(${-(1 - o) * 60}px)`}}>
      {text.map((w, i) => {
        if (w === '\n') return <br key={i} />;
        const k = p(t, t0 + i * step, 0.55);
        return (
          <span key={i} style={{display: 'inline-block', opacity: k, transform: `translateY(${(1 - k) * 0.45 * size}px) scale(${0.96 + 0.04 * k})`,
            filter: k < 1 && typeof w === 'string' ? `blur(${(1 - k) * 16}px)` : undefined, marginRight: '0.22em'}}>{w}</span>
        );
      })}
    </div>
  );
};

const Eyebrow: React.FC<{children: string; t: number; t0: number; y: number; c?: string; out?: number}> = ({children, t, t0, y, c = C.text2, out}) => {
  const k = p(t, t0, 0.7);
  const o = out !== undefined ? 1 - p(t, out, 0.3, IN) : 1;
  const n = Math.round(children.length * p(t, t0, 0.6, INOUT));
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: y, textAlign: 'center', fontFamily: S, fontWeight: 600, fontSize: 30, letterSpacing: `${0.6 - 0.28 * k}em`,
      textTransform: 'uppercase', color: c, opacity: k * o}}>{children.slice(0, n)}</div>
  );
};

// ---------- fond : lumière qui raconte (rouge = problème, violet/magenta = solution) ----------
const Fond: React.FC<{t: number}> = ({t}) => {
  const rouge = p(t, 0.8, 1.8) * (1 - p(t, 3.5, 1.2, INOUT));
  const fin = p(t, v(12.3), 1.2, INOUT);
  const dx = Math.sin(t * 0.35) * 60, dy = Math.cos(t * 0.27) * 40;
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg,#F7F5FC 0%,#EEEAF8 55%,#E6E1F4 100%)', overflow: 'hidden'}}>
      <Orb x={880 + dx} y={260 + dy} r={420} c="#B9B0FF" o={0.55} />
      <Orb x={120 - dx} y={1650} r={520} c="#F2A9F8" o={0.45 * (1 - rouge)} />
      <Orb x={160 - dx} y={1700 - 80 * rouge} r={560} c="#FF7F8C" o={0.62 * rouge} />
      <Orb x={980 + dy} y={1500} r={300} c="#8E7CFF" o={0.25} />
      <Orb x={540} y={800} r={340} c="#A99BFF" o={0.55 * fin} />
    </AbsoluteFill>
  );
};

// ---------- caméra : léger travelling permanent + secousse douce aux temps forts ----------
const Camera: React.FC<{t: number; children: React.ReactNode}> = ({t, children}) => {
  const z = 1 + 0.035 * Math.sin(t * 0.4) + 0.03 * p(t, v(12.4), 3, INOUT);
  const rx = 2.2 * Math.sin(t * 0.31), ry = 2.6 * Math.cos(t * 0.23);
  return (
    <AbsoluteFill style={{perspective: 2200}}>
      <AbsoluteFill style={{transform: `scale(${z}) rotateX(${rx}deg) rotateY(${ry}deg)`, transformStyle: 'preserve-3d'}}>{children}</AbsoluteFill>
    </AbsoluteFill>
  );
};

// ================= PLAN 1 · 0 → 4 s : « Lundi matin. Quarante e-mails… » =================
const MAILS = [['Rue du Rhône 12', 'Fuite d’eau, urgent'], ['Av. de la Gare 8', 'Résiliation au 31 mars'], ['Candidat · 3,5 p.', 'Visite possible samedi ?'],
  ['Ch. des Vignes 4', 'Relance, toujours rien…'], ['Rue de Lausanne 3', 'Clés perdues'], ['Place du Midi 9', 'Chauffage en panne']];
const Plan1: React.FC<{t: number}> = ({t}) => {
  const aspi = p(t, v(3.25), 0.75, IN); // les e-mails sont aspirés par le signal
  const compteur = Math.round(40 * p(t, v(1.1), 1.4, INOUT));
  const badge = p(t, v(1.05), 0.6);
  return (
    <AbsoluteFill>
      {MAILS.map(([w, s], i) => {
        const k = i - 2;
        const e = p(t, v(0.5) + i * 0.16, 0.9);
        const blur = Math.abs(k) > 1 ? 6 + Math.abs(k) * 3 : 0;
        const x = L(540 + k * 18, 540, aspi), y = L(960 + k * 150 + (1 - e) * 900, 640, aspi);
        const sc = 1 - 0.85 * aspi;
        return (
          <Glass key={i} x={x} y={y} w={820} h={128} r={36} blur={blur + aspi * 10} o={(1 - Math.abs(k) * 0.12) * e * (1 - aspi)}
            t={`perspective(1800px) rotateX(${38 + (1 - e) * 30}deg) rotateZ(${-8 + (1 - e) * 10}deg) translateZ(${-Math.abs(k) * 60}px) scale(${sc})`}>
            <MailRow who={w} sub={s} w={820} />
          </Glass>
        );
      })}
      <div style={{position: 'absolute', left: 885, top: 775, width: 150, height: 150, marginLeft: -75, marginTop: -75, borderRadius: '50%', display: 'grid', placeItems: 'center',
        transform: `scale(${badge * (1 - aspi) * (1 + 0.08 * Math.sin(t * 9) * (1 - p(t, v(2.6), 0.5)))})`,
        background: 'radial-gradient(circle at 35% 30%, #FF8A90, #F0444C 60%, #C8222B)', boxShadow: '0 0 60px rgba(240,68,76,.55), inset 0 2px 0 rgba(255,255,255,.6)',
        fontFamily: D, fontWeight: 800, fontSize: 70, color: '#fff', letterSpacing: '-0.04em'}}>{compteur}</div>
      <Eyebrow t={t} t0={v(0)} y={250} out={v(3.2)}>Lundi · 08 h 00</Eyebrow>
      <Words t={t} t0={v(0.0)} y={320} size={150} out={v(0.95)} text={['Lundi', '\n', <Grad key="m">matin.</Grad>]} step={0.2} />
      <Words t={t} t0={v(1.05)} y={320} size={150} out={v(3.15)} text={['Quarante', '\n', <Grad key="g" a="#F0444C" b="#C93FD4">e-mails.</Grad>]} step={0.32} />
      <Eyebrow t={t} t0={v(1.9)} y={1690} c={C.mute} out={v(3.2)}>De locataires</Eyebrow>
    </AbsoluteFill>
  );
};

// ================= PLAN 2 · 3,6 → 8,4 s : « Votre assistant Elzak les lit, les trie, les classe dans votre CRM… » =================
const Signal: React.FC<{x: number; y: number; r: number; o?: number}> = ({x, y, r, o = 1}) => (
  <div style={{opacity: o}}>
    <Orb x={x} y={y} r={r * 5} c={C.magenta} o={0.35} />
    <div style={{position: 'absolute', left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: '50%',
      background: 'radial-gradient(circle at 35% 30%, #FFE6FF, #F08CF8 40%, #C93FD4 100%)',
      boxShadow: `0 0 ${r}px ${r / 3}px rgba(240,140,248,.85), 0 0 ${r * 4}px ${r}px rgba(222,114,232,.45)`}} />
  </div>
);
const COLS = [
  {x: 210, rot: 22, title: 'Urgent', n: 3, c: C.red, items: ['Fuite d’eau', 'Chauffage']},
  {x: 540, rot: 0, title: 'Visites', n: 12, c: C.violet, items: ['3,5 p. · Sion', '4,5 p. · Sierre', 'Studio · Martigny']},
  {x: 870, rot: -22, title: 'Baux', n: 5, c: C.mag2, items: ['Résiliation', 'Avenant']},
];
const Plan2: React.FC<{t: number}> = ({t}) => {
  const sortie = p(t, v(7.0), 0.45, IN);
  return (
    <AbsoluteFill style={{opacity: 1 - sortie, filter: sortie > 0 ? `blur(${sortie * 18}px)` : undefined, transform: `scale(${1 + sortie * 0.12})`}}>
      <Words t={t} t0={v(3.45)} y={250} size={128} step={0.3} out={v(4.3)} text={['Votre', 'assistant', '\n', <Grad key="a">ELZAK.</Grad>]} />
      <Words t={t} t0={v(4.5)} y={250} size={128} step={0.55} text={['Lu.', 'Trié.', '\n', <Grad key="c">Classé.</Grad>]} />
      <Eyebrow t={t} t0={v(3.55)} y={560} c={C.violet}>Assistant ELZAK · Logiciel client</Eyebrow>
      {COLS.map((c, i) => {
        const e = p(t, v(5.95) + i * 0.12, 0.9);
        return (
          <Glass key={c.title} x={c.x} y={1080 + (1 - e) * 500} w={300} h={560} r={40} blur={i === 1 ? 0 : 1.5} o={e}
            t={`perspective(1600px) rotateY(${c.rot + (1 - e) * (i - 1) * 30}deg) rotateX(${(1 - e) * 40}deg)`}>
            <div style={{padding: 30, fontFamily: S}}>
              <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                <div style={{fontSize: 22, fontWeight: 700, letterSpacing: '0.2em', textTransform: 'uppercase', color: c.c}}>{c.title}</div>
                <div style={{fontFamily: D, fontWeight: 800, fontSize: 34, color: C.ink}}>{Math.round(c.n * p(t, v(6.2), 1.2, INOUT))}</div>
              </div>
              {c.items.map((it, j) => {
                const k = p(t, v(6.35) + i * 0.15 + j * 0.22, 0.5);
                const ok = p(t, v(6.7) + i * 0.15 + j * 0.22, 0.35);
                return (
                  <div key={it} style={{marginTop: 22, padding: '22px 20px', borderRadius: 22, background: 'rgba(255,255,255,.72)', boxShadow: '0 10px 20px -12px rgba(45,25,110,.3)',
                    display: 'flex', alignItems: 'center', gap: 14, opacity: k, transform: `translateY(${(1 - k) * -40}px)`}}>
                    <div style={{width: 30, height: 30, borderRadius: '50%', background: ok > 0.5 ? C.green : 'rgba(11,10,18,.12)', display: 'grid', placeItems: 'center', flex: 'none', transform: `scale(${0.7 + 0.3 * ok + 0.25 * Math.sin(ok * Math.PI)})`}}>
                      <svg width="17" height="17" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" stroke="#fff" strokeWidth="3.6" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="22" strokeDashoffset={22 * (1 - ok)} /></svg>
                    </div>
                    <div style={{fontSize: 24, fontWeight: 600, color: C.ink, lineHeight: 1.2}}>{it}</div>
                  </div>
                );
              })}
            </div>
          </Glass>
        );
      })}
    </AbsoluteFill>
  );
};

// Le signal magenta : arrive au début, aspire les e-mails, pulse pendant le tri, puis devient le point de la réponse
const SignalVivant: React.FC<{t: number}> = ({t}) => {
  const entre = p(t, 0.2, 1.0);
  const versCentre = p(t, v(3.0), 0.7, INOUT);
  const versCols = p(t, v(5.6), 0.6, INOUT);
  const fin = p(t, v(7.5), 0.5, IN);
  const x = L(L(980, 540, versCentre), 540, versCols);
  const y = L(L(1450, 640, versCentre), 680, versCols);
  const pulse = 1 + 0.12 * Math.sin(t * 7) * p(t, v(3.6), 0.4) * (1 - fin);
  const absorbe = 1 + 0.6 * Math.sin(Math.PI * p(t, v(3.25), 0.75));
  return <Signal x={x} y={y} r={22 * entre * pulse * absorbe} o={entre * (1 - fin)} />;
};

// ================= PLAN 3 · 7,8 → 10,6 s : « …et prépare chaque réponse. Vous validez, c'est tout. » =================
const REPONSE = 'Bonjour Madame Rey, un sanitaire passera demain entre 8 h et 10 h. Nous vous confirmons le rendez-vous par SMS.';
const Plan3: React.FC<{t: number}> = ({t}) => {
  const e = p(t, v(7.25), 0.8);
  const sortie = p(t, v(9.95), 0.4, IN);
  const tape = Math.round(REPONSE.length * p(t, v(7.75), 0.9, INOUT));
  const clic = v(9.15);
  const cx = L(L(900, 760, p(t, v(8.5), 0.6, INOUT)), 745, p(t, clic - 0.15, 0.15)), cy = L(L(1500, 1075, p(t, v(8.5), 0.6, INOUT)), 1080, p(t, clic - 0.15, 0.15));
  const press = Math.sin(Math.PI * p(t, clic - 0.08, 0.22, INOUT));
  const onde = p(t, clic, 0.7);
  const ok = p(t, clic + 0.12, 0.3);
  return (
    <AbsoluteFill style={{opacity: e * (1 - sortie), filter: sortie > 0 ? `blur(${sortie * 16}px)` : undefined}}>
      <Glass x={170} y={560 - (1 - e) * 200} w={420} h={260} r={40} blur={16} o={0.6} t="rotate(-10deg)" />
      <Glass x={540} y={900 + (1 - e) * 260} w={860} r={52} t={`perspective(1800px) rotateX(${10 + (1 - e) * 35}deg) rotateY(${-8 + (1 - e) * 10}deg) scale(${0.9 + 0.1 * e})`}>
        <div style={{padding: 50, fontFamily: S}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 16}}>
            <div style={{width: 16, height: 16, borderRadius: '50%', background: C.magenta, boxShadow: `0 0 18px ${C.magenta}`}} />
            <div style={{fontSize: 24, fontWeight: 700, letterSpacing: '0.24em', textTransform: 'uppercase', color: ok > 0.5 ? C.green : C.mag2}}>{ok > 0.5 ? 'Validée par vous · envoyée' : 'Réponse préparée'}</div>
          </div>
          <div style={{fontFamily: D, fontWeight: 800, fontSize: 46, letterSpacing: '-0.02em', margin: '18px 0 20px', color: C.ink}}>Fuite d’eau · Rue du Rhône 12</div>
          <div style={{fontSize: 31, lineHeight: 1.5, color: C.text2, minHeight: 186}}>{REPONSE.slice(0, tape)}<span style={{opacity: tape < REPONSE.length ? 1 : 0, color: C.mag2}}>▍</span></div>
          <div style={{display: 'flex', gap: 20, marginTop: 40}}>
            <div style={{flex: 1, textAlign: 'center', padding: '26px 0', borderRadius: 999, background: 'rgba(255,255,255,.6)', border: '1.5px solid rgba(255,255,255,.9)', fontWeight: 600, fontSize: 32, color: C.text2}}>Modifier</div>
            <div style={{flex: 1.5, position: 'relative', textAlign: 'center', padding: '26px 0', borderRadius: 999, background: ok > 0.5 ? `linear-gradient(100deg, ${C.green}, #3FD08C)` : `linear-gradient(100deg, ${C.violet}, ${C.mag2})`, color: '#fff',
              fontWeight: 700, fontSize: 34, transform: `scale(${1 - 0.05 * press})`, boxShadow: `0 ${24 - 12 * press}px 40px -14px rgba(201,63,212,.7), inset 0 1.5px 0 rgba(255,255,255,.5)`}}>
              {ok > 0.5 ? 'Envoyé ✓' : 'Approuver'}
              {onde > 0 && onde < 1 && <div style={{position: 'absolute', left: '62%', top: '55%', width: 260 * onde, height: 260 * onde, marginLeft: -130 * onde, marginTop: -130 * onde, borderRadius: '50%', border: '3px solid rgba(255,255,255,.85)', opacity: 1 - onde}} />}
            </div>
          </div>
        </div>
      </Glass>
      <div style={{opacity: p(t, v(8.4), 0.4), transform: `scale(${1 - 0.12 * press})`, transformOrigin: `${cx}px ${cy}px`}}><Cursor x={cx} y={cy} /></div>
      <Words t={t} t0={v(8.65)} y={1350} size={140} step={0.25} text={['Vous', '\n', <Grad key="v">validez.</Grad>]} />
      <Eyebrow t={t} t0={v(9.45)} y={1660} c={C.mute}>Rien ne part sans vous</Eyebrow>
    </AbsoluteFill>
  );
};

// ================= PLAN 4 · 10,3 → 12,8 s : « Vos gérants retrouvent du temps pour l'essentiel. » =================
const Plan4: React.FC<{t: number}> = ({t}) => {
  const e = p(t, v(10.3), 0.6);
  const sortie = p(t, v(12.2), 0.5, IN);
  const n = Math.round(40 * (1 - p(t, v(10.2), 1.3, INOUT)));
  return (
    <AbsoluteFill style={{opacity: e * (1 - sortie), filter: sortie > 0 ? `blur(${sortie * 16}px)` : undefined}}>
      <Glass x={540} y={760} w={420} h={420} r={110} t={`perspective(1600px) rotateX(${(1 - e) * 40 + 8}deg) rotateY(${-10 + 6 * Math.sin(t)}deg) scale(${0.85 + 0.15 * e})`}>
        <div style={{display: 'grid', placeItems: 'center', height: '100%', fontFamily: D}}>
          <div style={{textAlign: 'center'}}>
            <div style={{fontSize: 210, fontWeight: 800, letterSpacing: '-0.06em', lineHeight: 1, color: n === 0 ? C.green : C.ink}}>{n}</div>
            <div style={{fontFamily: S, fontSize: 26, fontWeight: 600, letterSpacing: '0.24em', textTransform: 'uppercase', color: C.mute, marginTop: 8}}>à traiter</div>
          </div>
        </div>
      </Glass>
      <Words t={t} t0={v(10.3)} y={1150} size={124} step={0.22} text={['Du', 'temps', '\n', 'pour', <Grad key="e">l’essentiel.</Grad>]} />
    </AbsoluteFill>
  );
};

// ================= PLAN 5 · 12,6 → 16,5 s : « Elzak. L'IA au service des régies romandes. » =================
const Plan5: React.FC<{t: number}> = ({t}) => {
  const e = p(t, v(12.45), 1.0);
  const marque = p(t, v(12.6), 0.8);
  const cta = p(t, v(14.6), 0.7);
  const flotte = Math.sin(t * 2.2) * 10;
  return (
    <AbsoluteFill style={{opacity: p(t, v(12.35), 0.4)}}>
      <div style={{position: 'absolute', left: 540, top: 1040, width: 620 * e, height: 120 * e, transform: 'translate(-50%,-50%) perspective(900px) rotateX(70deg)', borderRadius: '50%', ...glass(0.45)}} />
      <div style={{position: 'absolute', left: 540, top: 800 + (1 - e) * 220 + flotte, transform: `translate(-50%,-50%) scale(${0.7 + 0.3 * e})`, opacity: e, filter: `drop-shadow(0 40px 40px rgba(30,20,90,.35)) blur(${(1 - e) * 10}px)`}}>
        <Img src={staticFile('elzak/logo/elzak-mascot.svg')} style={{width: 380, height: 428}} />
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1210, textAlign: 'center', fontFamily: D, fontWeight: 800, fontSize: 190, letterSpacing: `${-0.045 + 0.08 * (1 - marque)}em`, lineHeight: 0.95,
        opacity: marque, filter: `blur(${(1 - marque) * 18}px)`}}><Grad a={C.ink} b="#3B2E9E">ELZAK</Grad></div>
      <Eyebrow t={t} t0={v(13.5)} y={1420}>L’IA au service des régies romandes</Eyebrow>
      <Glass x={540} y={1600 + (1 - cta) * 80} w={560} h={130} r={999} o={cta}>
        <div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', gap: 26, fontFamily: D}}>
          <span style={{fontWeight: 800, fontSize: 44, color: C.violet}}>elzak.ch</span>
          <span style={{width: 2, height: 46, background: 'rgba(11,10,18,.15)'}} />
          <span style={{fontWeight: 700, fontSize: 38, color: C.ink}}>Devis gratuit</span>
        </div>
      </Glass>
    </AbsoluteFill>
  );
};

export const RegiesFilm: React.FC<{audio?: boolean}> = ({audio = true}) => {
  const t = useT();
  return (
    <AbsoluteFill style={{background: '#EEEAF8'}}>
      <Fond t={t} />
      <Camera t={t}>
        {t < v(4.1) && <Plan1 t={t} />}
        {t > v(3.4) && t < v(8.3) && <Plan2 t={t} />}
        {t > v(7.4) && t < v(10.7) && <Plan3 t={t} />}
        {t > v(9.9) && t < v(12.8) && <Plan4 t={t} />}
        {t > v(12.3) && <Plan5 t={t} />}
        {t < v(8.2) && <SignalVivant t={t} />}
      </Camera>
      <AbsoluteFill style={{background: 'radial-gradient(120% 80% at 50% 45%, transparent 55%, rgba(40,25,90,.16) 100%)'}} />
      <Grain />
      {audio && <Sequence from={Math.round(VO * FPS)}><Audio src={staticFile('regies/voix_manon.wav')} /></Sequence>}
    </AbsoluteFill>
  );
};
