// Adapte le catalogue SN (content/catalogue.json, 362 pièces réelles) au format d'article du site : chaque pièce a sa « famille » (rayon), sa marque, ses tailles, ses faits.
import katalog from '../content/catalogue.json';
import details from '../content/details.json';
import mul from './sn/multiply.json';
export { details };
// rayons : [clé, nom, types Shopify]
const RAYON = [['sneakers', 'Sneakers', ['Sneakers']], ['schuhe', 'Boots & Loafers', ['Loafers & Derbies', 'Boots', 'Sandals & Slides']], ['hoodies', 'Hoodies', ['Hoodies', 'Sweaters', 'Sweatjackets']], ['tees', 'Tees', ['Tees', 'Longsleeves']], ['hosen', 'Hosen', ['Sweatpants', 'Jeans', 'Hosen', 'Shorts']], ['jacken', 'Jacken', ['Jackets', 'Puffers']], ['extras', 'Caps & Extras', ['Caps & Beanies', 'Socken', 'Handschuhe']], ['home', 'Home', ['Home']]];
export const FAMILLES = RAYON.map(([k, l]) => [k, l]);
const rayon = (t) => RAYON.find((r) => r[2].includes(t)) || RAYON[6];
export const CONC = {}; // (parfums) gardé vide : le type de pièce tient ce rôle
const FARBE = { schwarz: 'hsl(30 6% 14%)', grau: 'hsl(215 8% 60%)', weiss: 'hsl(40 30% 92%)', beige: 'hsl(36 38% 74%)', braun: 'hsl(26 46% 40%)', gruen: 'hsl(120 30% 42%)', blau: 'hsl(214 62% 50%)', rot: 'hsl(4 66% 46%)', pink: 'hsl(336 70% 68%)', orange: 'hsl(24 86% 56%)', gelb: 'hsl(48 90% 60%)', lila: 'hsl(268 46% 60%)' };
export const FARBEN = { schwarz: 'Schwarz', grau: 'Grau', weiss: 'Weiss', beige: 'Beige', braun: 'Braun', gruen: 'Grün', blau: 'Blau', rot: 'Rot', pink: 'Pink', orange: 'Orange', gelb: 'Gelb', lila: 'Lila' };
const gr = (s) => String(s).replace(/^EU\s*/, '');
export const items = katalog.map((p) => { const d = details[p.handle] || {}, [k, l] = rayon(p.type), nom = (d.mo || p.title.split(' – ')[0]).replace(new RegExp('^' + p.vendor.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s+', 'i'), '') || p.title, farbe = Object.keys(d.k || {})[0] || 'grau', tailles = p.sizes_available.length ? p.sizes_available : ['One Size'], img = `img/c/${mul.includes(p.handle) ? 'm' : 'k'}/${p.handle}.webp`;
  return { ...p, id: p.handle, lien: p.url, url: `#/p/${p.handle}`, nom, maison: p.vendor, niche: false, famille: k, familleLabel: l, concentration: p.type, typ: p.type, genre: (d.x || []).length === 1 ? (d.x[0] === 'Damen' ? 'femme' : 'homme') : 'mixte', farbe, farben: Object.keys(d.k || {}),
    notes: { tete: [d.m].filter(Boolean), coeur: d.f || [], fond: [...(d.b || []), ...(d.s || [])] }, accroche: d.c || p.title.split(' – ')[1] || p.type, contenances: tailles.map((t) => ({ ml: gr(t), prix: p.price })), alle: (p.options['Grösse'] || []).map(gr), prixDes: p.price, stock: p.sizes_available.length || !p.options['Grösse'] ? 'en stock' : 'sur commande', nouveaute: !!p.is_new, flacon: 'carre', jus: FARBE[farbe], image: img, hd: img, quer: k === 'sneakers' || k === 'schuhe', photo: true, haut: 0, title: p.title, type: p.type, category: k, price_max: p.price_max, options: { Grösse: tailles.map(gr) }, sizes_available: tailles.map(gr), is_new: !!p.is_new }; });
export const prixDe = (it) => it.prixDes;
export const parFamille = (f) => items.filter((x) => x.famille === f);
const nouveautes = items.filter((x) => x.nouveaute);
export const ARC_N = 8;
export const arcGroups = FAMILLES.map(([k, l]) => [k, l, parFamille(k).slice(0, ARC_N), parFamille(k)]);
export const shop = { all: items, nouveautes, feature: [items[0]], look: FAMILLES.slice(0, 5).map(([k]) => parFamille(k)[1] || items[0]) };
