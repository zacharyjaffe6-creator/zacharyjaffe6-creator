// ELZAK — préréglages de marque (repris des projets existants : studio/src/connect2, outil, connais ; site elzak.ch).
export const COULEURS = {
  violet: '#5B4BF0',      // accent unique ELZAK (≤ 10 % de l'image)
  lavande: '#8C80FF',     // violet clair
  violetProfond: '#2A1F8F',
  encre: '#111114',       // texte / tuiles sombres
  gris: '#6B6A73',
  fondClair: '#E7E6EB',   // monde clair (pubs « référence » claires)
  fondNuit: '#07070A',    // monde sombre (Connect V2)
  blanc: '#F4F4F6',
} as const;
export const TYPO = {
  titre: "'Hanken Grotesk', 'Inter', sans-serif", // 600–800
  ui: "'Inter', sans-serif",                       // 500
} as const;
// Courbes « Premium » : entrée rapide qui se pose, sortie qui accélère, jamais de rebond (sauf demande de la réf.)
export const COURBES = {
  sortie: [0.16, 1, 0.3, 1],        // ease-out expo-like
  entree: [0.7, 0, 0.84, 0],        // ease-in (sortie de scène)
  inout: [0.76, 0, 0.24, 1],        // mouvement caméra
  depassement: [0.34, 1.45, 0.64, 1], // petit dépassement (bulles iOS)
} as const;
export const GSAP_EASES = {sortie: 'expo.out', entree: 'power3.in', inout: 'power4.inOut', depassement: 'back.out(1.4)'} as const;
export const FORMAT = {w: 1080, h: 1920, fps: 60, securiteHaut: 230, securiteBas: 384} as const;
export const SIGNATURE = {instagram: '@zachary.cmj', site: 'elzak.ch', lieu: 'Sion, Valais', cta: 'Commente DEVIS'} as const;
