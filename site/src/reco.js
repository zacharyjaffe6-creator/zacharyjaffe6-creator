// Pièces proches : même rayon d'abord, puis même marque, même couleur, prix voisin. Renvoie aussi la raison, en clair.
import { items, FARBEN } from './shop.js';
export function voisins(it, n = 4, sauf = []) {
  return items.filter((x) => x.id !== it.id && !sauf.includes(x.id)).map((x) => { const r = x.famille === it.famille, m = x.maison === it.maison, f = x.farbe === it.farbe, t = x.typ === it.typ;
    return { it: x, s: (r ? 3 : 0) + (t ? 1.4 : 0) + (m ? 1.6 : 0) + (f ? 1.1 : 0) - Math.abs(x.price - it.price) / 140 + (x.stock === 'en stock' ? .4 : 0), raison: m && r ? `Auch von ${x.maison}` : f && r ? `Auch in ${FARBEN[x.farbe] || 'dieser Farbe'}` : r ? x.typ : m ? `Auch von ${x.maison}` : x.familleLabel }; })
    .sort((a, b) => b.s - a.s).slice(0, n);
}
