import React from 'react';
import {color, font} from '../fx';

/** Interfaces ELZAK dessinées avec un vrai contenu (fictif, signalé comme tel dans le film). */
export const Pill: React.FC<{children: React.ReactNode; bg: string; fg: string; size?: number; style?: React.CSSProperties}> = ({children, bg, fg, size = 30, style}) => (
  <div style={{display: 'inline-flex', alignItems: 'center', padding: `${size * 0.42}px ${size * 0.95}px`, borderRadius: 999, background: bg, color: fg, fontFamily: font.sans, fontWeight: 600, fontSize: size, letterSpacing: '-0.005em', whiteSpace: 'nowrap', ...style}}>{children}</div>
);
const H: React.CSSProperties = {fontFamily: font.display, fontWeight: 600, letterSpacing: '-0.03em', color: color.ink};
const I: React.CSSProperties = {fontFamily: font.sans, color: color.ink};

export const SiteUI: React.FC = () => (
  <div style={I}>
    <div style={{display: 'flex', alignItems: 'center', gap: 14, marginBottom: 26}}>
      {[0, 1, 2].map((i) => <div key={i} style={{width: 16, height: 16, borderRadius: 8, background: '#D6D4E4'}} />)}
      <div style={{marginLeft: 12, flex: 1, height: 56, borderRadius: 28, background: color.paper, display: 'flex', alignItems: 'center', padding: '0 26px', fontSize: 30, fontWeight: 500, color: color.text2}}>atelier-rochat.ch</div>
    </div>
    <div style={{borderRadius: 40, padding: '48px 44px', height: 360, background: `linear-gradient(135deg, ${color.violet600}, ${color.accent})`, color: '#fff'}}>
      <div style={{...H, color: '#fff', fontSize: 78, lineHeight: 0.96}}>Menuiserie<br />sur mesure</div>
      <div style={{fontSize: 32, fontWeight: 500, marginTop: 22, color: color.lavender}}>Cuisines, escaliers, agencements — à Sion</div>
      <Pill bg="#fff" fg={color.ink} size={30} style={{marginTop: 26}}>Demander un devis</Pill>
    </div>
    <div style={{display: 'flex', gap: 20, marginTop: 26}}>
      {[['Cuisines', 'Sur plan'], ['Escaliers', 'Bois et métal'], ['Agencements', 'Magasins, bureaux']].map(([a, b]) => (
        <div key={a} style={{flex: 1, borderRadius: 32, background: color.paper, padding: '26px 24px', height: 190}}>
          <div style={{fontSize: 36, fontWeight: 600, letterSpacing: '-0.015em'}}>{a}</div>
          <div style={{fontSize: 30, fontWeight: 500, color: color.mute, marginTop: 8}}>{b}</div>
        </div>
      ))}
    </div>
  </div>
);

export const CrmUI: React.FC = () => {
  const rows: [string, string, string, string, string, string][] = [
    ['MB', 'Maison Bonvin', 'Boutique en ligne', 'À relancer', '#EEEDFE', color.accent],
    ['GR', 'Garage du Rhône', 'Suivi des réparations', 'Signé', '#E4F6EC', '#1E8A55'],
    ['CV', 'Cabinet Vuignier', 'Dossiers clients', 'En cours', '#F1F1F5', color.text2],
    ['BF', 'Boulangerie Favre', 'Commandes en ligne', 'Devis envoyé', '#F1F1F5', color.text2],
    ['HA', 'Hôtel des Alpes', 'Réservations', 'À relancer', '#EEEDFE', color.accent],
  ];
  return (
    <div style={I}>
      <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14}}>
        <div style={{...H, fontSize: 60}}>Clients · Relances</div>
        <Pill bg="#EEEDFE" fg={color.accent} size={30}>Sur mesure</Pill>
      </div>
      {rows.map(([a, b, c, d, e, f]) => (
        <div key={b} style={{display: 'flex', alignItems: 'center', gap: 26, padding: '28px 0', borderTop: '3px solid #EEEDF3'}}>
          <div style={{width: 90, height: 90, borderRadius: 45, background: '#E7E5FB', color: color.accent, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 32}}>{a}</div>
          <div style={{flex: 1}}>
            <div style={{fontSize: 42, fontWeight: 600, letterSpacing: '-0.015em'}}>{b}</div>
            <div style={{fontSize: 32, fontWeight: 500, color: color.mute, marginTop: 4}}>{c}</div>
          </div>
          <Pill bg={e} fg={f} size={30}>{d}</Pill>
        </div>
      ))}
    </div>
  );
};

export const AutoUI: React.FC<{lines?: number}> = ({lines = 1}) => {
  const steps: [string, string, boolean][] = [
    ['Demande reçue', 'Formulaire du site · 08:42', true],
    ['Classée dans le CRM', 'Client : Maison Bonvin', true],
    ['Réponse préparée', 'En attente de votre accord', false],
  ];
  return (
    <div style={I}>
      <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 30}}>
        <div style={{...H, fontSize: 60}}>Automatisation</div>
        <Pill bg="#E4F6EC" fg="#1E8A55" size={30}>Active</Pill>
      </div>
      <div style={{position: 'relative'}}>
        <div style={{position: 'absolute', left: 43, top: 80, bottom: 80, width: 5, background: `linear-gradient(180deg, ${color.accent} ${lines * 100}%, #E3E2EC ${lines * 100}%)`, borderRadius: 3}} />
        {steps.map(([a, b, ok], i) => (
          <div key={a} style={{display: 'flex', alignItems: 'center', gap: 34, padding: '26px 0', position: 'relative'}}>
            <div style={{width: 92, height: 92, borderRadius: 46, background: ok ? color.accent : '#fff', border: ok ? 'none' : `5px solid ${color.accent}`, display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1}}>
              {ok ? <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5 L10 17.5 L19 7" /></svg> : <div style={{width: 20, height: 20, borderRadius: 10, background: color.signal}} />}
            </div>
            <div style={{flex: 1, borderRadius: 34, background: color.paper, padding: '24px 30px'}}>
              <div style={{fontSize: 40, fontWeight: 600, letterSpacing: '-0.015em'}}>{a}</div>
              <div style={{fontSize: 32, fontWeight: 500, color: color.mute, marginTop: 4}}>{b}</div>
              {i === 2 && <Pill bg={color.ink} fg="#fff" size={30} style={{marginTop: 16}}>Validation requise</Pill>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const AssistantUI: React.FC = () => (
  <div style={{...I, height: '100%', display: 'flex', flexDirection: 'column'}}>
    <div style={{display: 'flex', alignItems: 'center', gap: 16, marginBottom: 30}}>
      <div style={{width: 18, height: 18, borderRadius: 9, background: color.accent}} />
      <div style={{...H, fontSize: 60}}>Assistant</div>
    </div>
    <div style={{alignSelf: 'flex-end', maxWidth: 600, background: color.ink, color: '#fff', borderRadius: '40px 40px 12px 40px', padding: '28px 34px', fontSize: 38, fontWeight: 500, lineHeight: 1.25}}>Où en est le devis de Maison Bonvin ?</div>
    <div style={{alignSelf: 'flex-start', maxWidth: 680, background: color.paper, borderRadius: '40px 40px 40px 12px', padding: '28px 34px', fontSize: 38, fontWeight: 500, lineHeight: 1.25, marginTop: 26}}>Devis envoyé hier. Relance prévue jeudi. Je prépare le message, vous validez ?</div>
    <div style={{marginTop: 'auto', display: 'flex', alignItems: 'center', gap: 18, background: color.paper, borderRadius: 999, padding: '10px 10px 10px 36px'}}>
      <div style={{flex: 1, fontSize: 32, fontWeight: 500, color: color.mute}}>Écrire un message…</div>
      <div style={{width: 76, height: 76, borderRadius: 38, background: color.accent, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
      </div>
    </div>
  </div>
);

export const MailPanel: React.FC = () => (
  <div style={I}>
    <div style={{fontSize: 32, fontWeight: 600, color: color.accent, marginBottom: 20}}>Messagerie</div>
    {[['Maison Bonvin', 'Demande de devis — boutique en ligne', '08:42'], ['Garage du Rhône', 'Suivi du véhicule', '08:10']].map(([a, b, c], i) => (
      <div key={a} style={{padding: '20px 0', borderTop: i ? '3px solid #EEEDF3' : 'none'}}>
        <div style={{display: 'flex', justifyContent: 'space-between', fontSize: 32, fontWeight: 600}}><span>{a}</span><span style={{color: color.mute, fontWeight: 500, fontSize: 30}}>{c}</span></div>
        <div style={{fontSize: 32, fontWeight: 500, color: color.text2, marginTop: 6, lineHeight: 1.2}}>{b}</div>
      </div>
    ))}
  </div>
);
export const FichePanel: React.FC = () => (
  <div style={I}>
    <div style={{fontSize: 32, fontWeight: 600, color: color.accent, marginBottom: 14}}>CRM</div>
    <div style={{...H, fontSize: 62}}>Maison Bonvin</div>
    <div style={{fontSize: 32, fontWeight: 500, color: color.mute, margin: '8px 0 22px'}}>Boutique en ligne · devis</div>
    <Pill bg="#EEEDFE" fg={color.accent} size={30}>À relancer</Pill>
    {[['Dernier contact', 'Hier'], ['Prochaine étape', 'Relance jeudi']].map(([a, b]) => (
      <div key={a} style={{display: 'flex', justifyContent: 'space-between', padding: '18px 0', borderTop: '3px solid #EEEDF3', marginTop: 18, fontSize: 30, fontWeight: 500}}><span style={{color: color.mute}}>{a}</span><span style={{fontWeight: 600}}>{b}</span></div>
    ))}
  </div>
);
export const AgendaPanel: React.FC = () => (
  <div style={I}>
    <div style={{fontSize: 32, fontWeight: 600, color: color.accent, marginBottom: 20}}>Agenda · Jeudi</div>
    <div style={{borderRadius: 28, background: color.accent, color: '#fff', padding: '22px 24px'}}>
      <div style={{fontSize: 30, fontWeight: 600, color: color.lavender}}>10:00</div>
      <div style={{fontSize: 34, fontWeight: 600, lineHeight: 1.15, marginTop: 4}}>Relance — Maison Bonvin</div>
    </div>
    <div style={{borderRadius: 28, background: color.paper, padding: '22px 24px', marginTop: 16}}>
      <div style={{fontSize: 30, fontWeight: 600, color: color.mute}}>14:00</div>
      <div style={{fontSize: 34, fontWeight: 600, lineHeight: 1.15, marginTop: 4}}>Visite — Atelier Rochat</div>
    </div>
  </div>
);
