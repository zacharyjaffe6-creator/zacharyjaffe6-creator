// Passe 20 — logos des marques (Wikipedia / Wikimedia, voir docs/IMAGE-RIGHTS.md). Sans logo libre d'accès : le nom, composé.
const L = { adidas: 'svg', asics: 'svg', bape: 'webp', 'billionaire-boys-club': 'webp', clarks: 'svg', 'fox-racing': 'svg', havaianas: 'svg', mizuno: 'svg', 'new-balance': 'svg', saucony: 'svg', supreme: 'svg', timberland: 'webp' };
export const slugM = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export const logo = (v, IMG, esc) => { const s = slugM(v); return L[s] ? `<img class="lg lg--${s}" src="${IMG(`img/logo/${s}.${L[s]}`)}" alt="${esc(v)}" loading="lazy">` : `<b class="lg lg--t">${esc(v)}</b>`; };
