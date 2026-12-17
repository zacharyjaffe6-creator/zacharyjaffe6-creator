// Passe 23 — un vrai cintre par vêtement. Crochet sur la tringle (devant, par-dessus, derrière), cou qui descend dans l'encolure, pinces à la taille pour les pantalons.
// Les repères viennent de scripts/derive-buegel.py. --b = diamètre de la tringle ; l'origine du bloc est le centre de la tringle.
import M from './buegel.json';
/** HTML d'un vêtement pendu. bild : la balise <img> du vêtement */
export const haengen = (h, bild, IMG) => { const m = M[h] || ['k', .5, 0, .9], ar = m[m.length - 1], I = (n, c, s = '') => `<img class="${c}" src="${IMG(`img/chrom/${n}.webp`)}" alt="" draggable="false"${s ? ` style="${s}"` : ''}>`, pz = (v) => `${(v * 100).toFixed(1)}%`;
  if (m[0] === 'h') { const b = m[2] - m[1], l = m[1] + b * .13, r = m[2] - b * .13; return `<span class="bg bg--h" style="--y0:${m[3]};--ar:${ar};--mx:${pz((l + r) / 2)}"><span class="g">${I('haken', 'bg__h')}<i class="bg__s" style="left:${pz(l - .05)};right:${pz(1 - r - .05)}"></i>${bild}${I('klammer', 'bg__k', `left:${pz(l)}`)}${I('klammer', 'bg__k', `left:${pz(r)}`)}</span></span>`; }
  return `<span class="bg bg--${m[0]}" style="--mx:${pz(m[1])};--y0:${m[0] === 'k' ? m[2] : m[4]};--ar:${ar}"><span class="g">${I('haken', 'bg__h')}${bild}${m[0] === 'o' ? `<i class="bg__n" style="--d:${m[3]}"></i>` : ''}</span></span>`; };
