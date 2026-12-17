// 04 · Anatomie : Shalimar au centre, ses vraies notes sortent du flacon au rythme du défilement (moteur : src/notes.js).
import { notes } from './notes.js';
import { shop } from './shop.js';
const C = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), S = (v) => v * v * (3 - 2 * v);
export const etages = (it) => [['Material', it.typ, it.notes.tete.length ? it.notes.tete : [it.typ]], ['Passform', it.sizes_available[0] === 'One Size' ? 'Eine Grösse für alle.' : `Da in ${it.sizes_available.join(', ')}.`, it.notes.coeur.length ? it.notes.coeur : ['Fällt normal aus']], ['Details', it.accroche, it.notes.fond.length ? it.notes.fond.slice(0, 4) : [it.maison]]];
export const etagesHtml = (it, esc) => etages(it).map(([t, p, n], i) => `<div class="ana__k" data-i="${i}"><p class="ana__w" aria-hidden="true">${[...t].map((c) => `<span>${c}</span>`).join('')}</p><div class="ana__n"><h3>${t}</h3><ul>${n.map((x) => `<li><span>${esc(x)}</span></li>`).join('')}</ul><p>${p}</p></div></div>`).join('');
export const lisEtages = (r) => [...r.querySelectorAll('.ana__k')].map((el) => ({ el, ls: [...el.querySelectorAll('.ana__w span')], ns: [...el.querySelectorAll('li span')], n: el.querySelector('.ana__n') }));
export const joueEtages = (ks, phase) => ks.forEach((k, i) => { const [a, b] = phase(i), n = k.ls.length; k.el.style.visibility = a > 0 && b < 1 ? 'visible' : 'hidden'; k.ls.forEach((l, j) => { const q = S(C(a * 1.8 - (j / n) * .8)), o = S(C(b * 1.8 - (j / n) * .8)); l.style.transform = `translate3d(0,${((1 - q) * 105 - o * 105).toFixed(1)}%,0)`; }); k.ns.forEach((l, j) => { const q = S(C(a * 2 - .5 - j * .22)), o = S(C(b * 1.6 - j * .2)); l.style.transform = `translate3d(0,${((1 - q) * 110 - o * 110).toFixed(1)}%,0)`; }); k.n.style.opacity = C(a * 3 - .6) * (1 - b); });
export function initAnatomie({ IMG, money, esc, reduce }) {
  const sec = document.getElementById('anatomie'), it = shop.all.find((x) => x.id === 'guerlain-shalimar') || shop.all.find((x) => x.photo); if (!sec || !it) return { update() {} };
  sec.innerHTML = `<div class="ana__s"><p class="ana__nom"><b>${esc(it.title)}</b> ${esc(it.vendor)}</p><h2 class="sr" id="planA">Anatomie d’un parfum : ${esc(it.title)}</h2>
    ${etagesHtml(it, esc)}
    <img class="ana__img" src="${IMG(it.image)}" alt="${esc(it.vendor)} ${esc(it.title)}" /><div class="ana__fin"><a class="btn" href="${it.url}">${esc(it.title)}, dès ${money(it.price)}</a></div></div>`;
  const st = sec.querySelector('.ana__s'), ks = lisEtages(sec), fin = sec.querySelector('.ana__fin'), nom = sec.querySelector('.ana__nom');
  if (reduce) { sec.classList.add('is-calme'); return { update() {} }; }
  let N = null, p = 0, vu = false, init = false;
  new IntersectionObserver(([e]) => { vu = e.isIntersecting; if (vu && !init) { init = true; N = notes(st, { it, IMG, avant: () => sec.classList.add('is-3d') }); } }, { rootMargin: '60% 0px' }).observe(sec);
  const phase = (i) => { const a = .1 + i * .27; return [C((p - a) / .13), i < 2 ? C((p - a - .24) / .1) : 0]; };
  return { update() { if (!vu) return; const W = st.clientWidth, H = st.clientHeight, top = sec.getBoundingClientRect().top, cible = C(-top / (sec.offsetHeight - H)), arr = C(1 - top / H); p += (cible - p) * .085; joueEtages(ks, phase);
    const f = S(C((p - .93) / .06)); fin.style.opacity = f; fin.style.pointerEvents = f > .5 ? 'auto' : 'none'; fin.style.transform = `translate3d(0,${((1 - f) * 24).toFixed(1)}px,0)`; nom.style.opacity = C(p * 14);
    const px = Math.min(H * .58, W * .95); N && N.rend({ W, H, p, phase, pose: { x: W / 2, y: H * (W < 760 ? .46 : .5) - (1 - S(arr)) * H * .5, px } }); } };
}
