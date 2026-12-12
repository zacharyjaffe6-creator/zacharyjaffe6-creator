// Silhouettes SVG de substitution (placeholders). À remplacer par les vraies photos produit de SN Zurich.
// Chaque fonction renvoie un <svg> inline ; viewBox 0 0 100 150.
const shade = (id) => `<defs><linearGradient id="${id}" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".16"/><stop offset=".45" stop-color="#fff" stop-opacity=".10"/><stop offset="1" stop-color="#000" stop-opacity=".22"/></linearGradient></defs>`;
let uid = 0;
const wrap = (body, vb = '0 0 100 150', sy = 1) => {
  const id = 'g' + uid++;
  const [x, y, w, h] = vb.split(' ').map(Number);
  const inner = sy === 1 ? body(id) : `<g transform="scale(1 ${sy})">${body(id)}</g>`;
  return `<svg viewBox="${x} ${y} ${w} ${h * sy}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">${shade(id)}${inner}</svg>`;
};

export const garments = {
  hoodie: (c = '#c9c58a', a = c) => wrap((g) => `
    <path d="M38 6c4-3 20-3 24 0l4 8c18 6 22 14 24 36l2 52h-14l-2-34v76H24V68l-2 34H8l2-52c2-22 6-30 24-36z" fill="${c}"/>
    <path d="M38 6c3 12 21 12 24 0l-3 22c-4 4-14 4-18 0z" fill="${a}" opacity=".55"/>
    <path d="M38 6c4-3 20-3 24 0l4 8c18 6 22 14 24 36l2 52h-14l-2-34v76H24V68l-2 34H8l2-52c2-22 6-30 24-36z" fill="url(#${g})"/>
    <rect x="30" y="112" width="40" height="6" rx="3" fill="#000" opacity=".12"/>`, '0 0 100 150', .78),
  jacket: (c = '#1c1c1e', a = '#2a6b3d') => wrap((g) => `
    <path d="M34 8l16 6 16-6 20 12 8 70-12 4-2-30v78H26V58l-2 30-12-4 8-70z" fill="${c}"/>
    <path d="M50 14v128" stroke="${a}" stroke-width="2" opacity=".9"/>
    <path d="M26 58l-2 30-12-4 4-30z M74 58l2 30 12-4-4-30z" fill="${a}"/>
    <path d="M34 8l16 6 16-6 20 12 8 70-12 4-2-30v78H26V58l-2 30-12-4 8-70z" fill="url(#${g})"/>`, '0 0 100 150', .8),
  tee: (c = '#f4f4f2', a = '#222') => wrap((g) => `
    <path d="M36 8c6 8 22 8 28 0l26 12 8 30-16 8-6-10v82H24V48l-6 10-16-8 8-30z" fill="${c}"/>
    <circle cx="50" cy="66" r="11" fill="${a}" opacity=".85"/>
    <rect x="34" y="84" width="32" height="3" fill="${a}" opacity=".6"/>
    <path d="M36 8c6 8 22 8 28 0l26 12 8 30-16 8-6-10v82H24V48l-6 10-16-8 8-30z" fill="url(#${g})"/>`, '0 0 100 150', .76),
  jersey: (c = '#fff', a = '#5fb7e8') => wrap((g) => `
    <path d="M36 8c6 8 22 8 28 0l26 12 8 30-16 8-6-10v82H24V48l-6 10-16-8 8-30z" fill="${c}"/>
    ${[26, 36, 46, 56, 66, 76].map((x) => `<rect x="${x}" y="10" width="5" height="130" fill="${a}"/>`).join('')}
    <path d="M36 8c6 8 22 8 28 0l26 12 8 30-16 8-6-10v82H24V48l-6 10-16-8 8-30z" fill="url(#${g})" />`, '0 0 100 150', .76),
  pants: (c = '#9a9a9d', a = c) => wrap((g) => `
    <path d="M10 4h40l3 60 5 100H35l-5-86-5 86H2l5-100z" fill="${c}"/>
    <rect x="10" y="4" width="40" height="7" fill="#000" opacity=".12"/>
    <path d="M10 4h40l3 60 5 100H35l-5-86-5 86H2l5-100z" fill="url(#${g})"/>`, '0 0 60 168'),
  baggy: (c = '#a39d3e', a = c) => wrap((g) => `
    <path d="M7 4h46l5 60 3 100H37l-7-84-7 84H-1l3-100z" fill="${c}"/>
    <rect x="7" y="4" width="46" height="7" fill="#000" opacity=".16"/>
    <path d="M7 4h46l5 60 3 100H37l-7-84-7 84H-1l3-100z" fill="url(#${g})"/>`, '-2 0 64 168'),
  shorts: (c = '#151515', a = '#e0b83a') => wrap((g) => `
    <path d="M22 28h56l8 70H54l-4-34-4 34H14z" fill="${c}"/>
    <circle cx="36" cy="80" r="5" fill="${a}"/>
    <path d="M22 28h56l8 70H54l-4-34-4 34H14z" fill="url(#${g})"/>`, '0 0 100 130'),
  cap: (c = '#1a1a1a', a = '#e9a13a') => wrap((g) => `
    <path d="M18 78c0-30 18-44 32-44s32 14 32 44z" fill="${c}"/>
    <path d="M14 78h72c6 0 12 2 14 6-12 4-30 4-86 4z" fill="${c}"/>
    <rect x="36" y="58" width="28" height="9" rx="2" fill="${a}"/>
    <path d="M18 78c0-30 18-44 32-44s32 14 32 44z" fill="url(#${g})"/>`, '0 0 110 110'),
  slides: (c = '#25282e') => wrap(() => `
    <path d="M22 20c14-4 22 4 20 30L38 118c-2 8-14 10-18 2L14 62c-2-24 0-38 8-42z" fill="${c}"/>
    <path d="M64 20c14-4 22 4 20 30l-4 68c-2 8-14 10-18 2L60 62c-2-24 0-38 4-42z" fill="${c}"/>`, '0 0 100 140'),
};

export const hero = [
  ['jacket', '#a9a96a', '#7c7c45', 'Article 01'],
  ['hoodie', '#d2461f', '#7a1d0a', 'Article 02'],
  ['jacket', '#17171a', '#2a2a30', 'Article 03'],
  ['jacket', '#15171a', '#1f8a43', 'Article 04'],
  ['hoodie', '#ece8df', '#d8d3c6', 'Article 05'],
  ['hoodie', '#a9abb0', '#8b8d92', 'Article 06'],
  ['jersey', '#f6f6f6', '#6fb5de', 'Article 07'],
  ['tee', '#f7f7f5', '#2b2b2b', 'Article 08'],
];

export const pants = [
  ['pants', '#9b9b9f', 'Placeholder Pant 01', 145000],
  ['baggy', '#a8a23f', 'Placeholder Pant 02', 145000],
  ['baggy', '#8f9094', 'Placeholder Pant 03', 135000],
  ['baggy', '#5a3a2a', 'Placeholder Pant 04', 120000],
  ['pants', '#e7e0d0', 'Placeholder Pant 05', 120000],
];

export const arrivals = [
  ['slides', '#2b2e35', 'Placeholder Slide', 100],
  ['hoodie', '#1b1c20', 'Placeholder Hoodie', 150],
  ['shorts', '#17171a', 'Placeholder Short', 100],
  ['jacket', '#111215', 'Placeholder Zip Hoodie', 150],
  ['jacket', '#27854a', 'Placeholder Track Top', 130],
  ['baggy', '#8f9094', 'Placeholder Baggy Pant', 130],
  ['baggy', '#a8a23f', 'Placeholder Denim', 145],
];

export const tops = [
  ['tee', '#f4f1ea', 'Placeholder Tee', 85],
  ['jersey', '#fff', 'Placeholder Jersey', 95],
  ['hoodie', '#ece7dc', 'Placeholder Hoodie', 140],
  ['jacket', '#d96a25', 'Placeholder Vest', 125],
  ['tee', '#1b1b1d', 'Placeholder Tee Black', 85],
  ['hoodie', '#8f929a', 'Placeholder Crew', 130],
];

export const caps = [
  ['cap', '#c8402a', 'Placeholder Cap 01', 60],
  ['cap', '#ece6d6', 'Placeholder Cap 02', 60],
  ['cap', '#1a1a1a', 'Placeholder Cap 03', 65],
  ['cap', '#d9d2b8', 'Placeholder Beanie', 55],
  ['cap', '#355c7d', 'Placeholder Cap 04', 60],
];

export const looks = [
  ['#d8c7b8', '#6b7f95', 'tee'], ['#c9d6e3', '#2d4c6b', 'jersey'], ['#e8cfa8', '#3f7d6a', 'hoodie'],
  ['#d4d9cf', '#8a5a44', 'tee'], ['#ead7d0', '#1f1f23', 'jacket'], ['#cfe0ea', '#d96a25', 'jersey'],
  ['#e2e0d6', '#4a4f5c', 'hoodie'], ['#dcc8d6', '#2a6b3d', 'tee'],
];
