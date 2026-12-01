/**
 * ELZAK — thème Motion Design (source unique de vérité).
 * Les valeurs marquées [site] sont lues dans le CSS de https://www.elzak.ch/ (audit du 2026-12-01).
 * Les valeurs marquées [motion] sont des choix propres à la vidéo, dérivés du site.
 * Aucune couleur, police ou courbe ne doit être écrite en dur ailleurs dans le projet.
 */

export const FPS = 30;
export const FORMAT = {
  vertical: {width: 1080, height: 1920},
  square: {width: 1080, height: 1080},
  wide: {width: 1920, height: 1080},
} as const;

export const color = {
  // Neutres [site]
  ink: '#06050B',
  ink2: '#0F0E17',
  paper: '#F5F5F8',
  page: '#E6E7EC',
  white: '#FFFFFF',
  text: '#0A0A10',
  text2: '#3A3A44',
  mute: '#8A8A96',
  mist: '#B6B5C2',
  // Accents [site]
  accent: '#5B4BF0', // violet-indigo
  signal: '#DE72E8', // magenta : le « point signal »
  lavender: '#ADA7F2', // 2e phrase des titres sur fond violet
  // Violets profonds [site]
  violet900: '#12044A',
  violet800: '#14054F',
  violet700: '#19065F',
  violet600: '#24097F',
  flare: '#6C2EEE',
  haloViolet: '#7868EC',
  glowLight: '#C6BEF2',
  // Mascotte / logo [site, favicon.svg + SVG 320x360]
  mascot: {
    navy: '#16279B',
    navyDeep: '#0E1A76',
    blue: '#3155CE',
    blueLight: '#4468DE',
    blueDark: '#2440B4',
    eye: '#1360EE',
    magenta: '#C93FD4',
    magentaMid: '#DE72E8',
    magentaLight: '#F0A6F7',
  },
  // Statut (états d'interface — usage parcimonieux) [motion]
  ok: '#2BB673',
  warn: '#F5B83D',
} as const;

/** Dégradés de fond [site] */
export const gradient = {
  violetBody: `linear-gradient(180deg, ${color.violet600} 0%, ${color.violet700} 34%, ${color.violet800} 68%, ${color.violet900} 100%)`,
  violetFlare: `radial-gradient(78% 72% at 4% 0%, #6C2EEEF2 0%, #5E22D8A3 24%, #4214B047 50%, #280A8C00 74%)`,
  violetGlow: `radial-gradient(50% 50% at 50% 100%, #C6BEF2CC 0%, #9688D499 18%, #6C5CB666 40%, #422E9233 64%, #1E0A6400 88%)`,
  inkHalo: `radial-gradient(circle at 50% 50%, #7868EC8C 0%, #4C3AB057 22%, #3B2C8F29 42%, #251C4A00 68%)`,
  paperBody: `radial-gradient(60% 40% at 50% 0%, #FDFDFF 0%, #FDFDFF00 100%), ${color.paper}`,
} as const;

/** Polices [site] — fichiers dans public/elzak/fonts */
export const font = {
  display: '"Hanken Grotesk", "Inter", system-ui, sans-serif',
  sans: '"Inter", system-ui, sans-serif',
  files: {
    display: 'elzak/fonts/hanken-grotesk-latin-wght-normal.woff2',
    sans: 'elzak/fonts/inter-latin-wght-normal.woff2',
  },
  weight: {display: 500, wordmark: 600, body: 500, label: 600},
  /** interlettrage en em [site] : titres −0.04, wordmark +0.08 */
  tracking: {display: -0.04, wordmark: 0.08, label: 0.14, body: 0},
  lineHeight: {display: 0.93, tight: 1.02, body: 1.35},
} as const;

/** Échelle typographique, exprimée pour un canevas 1080 px de large (vertical) [motion] */
export const type = {
  giant: 330, // mots géants en fond
  hero: 148, // titres principaux
  h2: 112,
  h3: 76,
  title: 52,
  body: 38,
  small: 30,
  micro: 26, // micro-labels MAJUSCULES
} as const;

/** Rayons [site, mis à l'échelle ×2.2 pour 1080 px] */
export const radius = {btn: 26, card: 44, panel: 64, pill: 999} as const;

/** Espacements [motion] — grille de 8 */
export const space = {u: 8, safeX: 72, safeTop: 168, safeBottom: 200} as const;

/** Courbes d'accélération — bezier [x1,y1,x2,y2] */
export const ease = {
  elzak: [0.16, 1, 0.3, 1], // --ease-elzak du site (expo-out) : entrées
  inOut: [0.76, 0, 0.24, 1], // mouvements de caméra, transitions
  out: [0.22, 1, 0.36, 1], // power3 out
  in: [0.55, 0, 1, 0.45], // sorties (power2.in) — toujours plus courtes que l'entrée
} as const;

/** Ressorts Remotion [motion] */
export const spring = {
  card: {damping: 22, stiffness: 120, mass: 1},
  pop: {damping: 14, stiffness: 180, mass: 0.8},
  soft: {damping: 30, stiffness: 90, mass: 1},
} as const;

/** Rythme [motion] (en images à 30 fps) */
export const timing = {
  stagger: 4, // décalage standard entre éléments
  staggerWord: 3,
  enter: 22, // entrée standard
  exit: 10, // sortie (≈ moitié de l'entrée)
  holdMin: 15, // temps de lecture minimum entre deux événements
  cam: 36, // mouvement de caméra de transition
} as const;

/** Profondeur et perspective [site: perspective 1600px] */
export const depth = {
  perspective: 1600,
  cardTilt: 18, // degrés de rotateY des cartes latérales
  parallax: {bg: 0.25, mid: 0.6, fg: 1},
  blur: {motion: 14, depthMax: 10},
} as const;

/** Ombres [site: drop-shadow bleu nuit doux] */
export const shadow = {
  card: '0 40px 80px -30px rgba(22,39,155,0.35), 0 8px 24px -8px rgba(10,10,16,0.18)',
  cardDark: '0 50px 90px -30px rgba(6,5,11,0.7)',
  pill: '0 10px 30px -12px rgba(8,4,32,0.5)',
} as const;

/** Grain [site: --grain] */
export const grain = {opacity: 0.07, baseFrequency: 0.9} as const;

/** Chemins des assets de marque (dans public/) */
export const asset = {
  mark: 'elzak/logo/elzak-mark.svg',
  mascot: 'elzak/logo/elzak-mascot.svg',
} as const;

/** Textes de marque — vérifiés sur le site, ne pas inventer de chiffres */
export const copy = {
  brand: 'ELZAK',
  place: 'Sion, Valais',
  disclaimer: 'Démonstration illustrative · données fictives',
  prototype: 'Prototype',
  validated: 'Validé par une personne',
  steps: ['Analyser', 'Organiser', 'Préparer', 'Vérifier', 'Votre accord'],
} as const;

export type ThemeMode = 'violet' | 'paper';
/** Palette contextuelle d'une scène */
export const mode = {
  violet: {bg: color.violet800, fg: color.white, fg2: color.lavender, line: 'rgba(255,255,255,0.14)', micro: color.glowLight},
  paper: {bg: color.paper, fg: color.text, fg2: color.accent, line: 'rgba(10,10,16,0.08)', micro: color.mute},
  ink: {bg: color.ink, fg: '#ECEBF2', fg2: color.mist, line: 'rgba(255,255,255,0.08)', micro: color.mute},
} as const;
