// Passe 20 — page Store : un seul plan-séquence au scroll. La vraie vitrine, la porte, puis les quatre photos 360° du magasin.
// Les informations utiles (horaires, retrait, adresse) sont posées là où elles se passent.
import { HOURS, openNow } from './zeiten.js';
import { rundgang, sicht, misch } from './rundgang.js';
const K = [[.13, { p: 0, yaw: 8, f: -.35, pitch: -2, fov: 104 }], [.29, { p: 0, yaw: 22, f: 1.1, pitch: -3, fov: 78 }], [.40, { p: 2, yaw: -62, pitch: -4, fov: 84 }], [.52, { p: 2, yaw: -112, f: .3, pitch: -3, fov: 74 }], [.63, { p: 1, yaw: 152, f: -.2, pitch: -10, fov: 84 }], [.76, { p: 1, yaw: 234, f: .9, pitch: 1, fov: 64 }], [.86, { p: 3, yaw: -62, f: -.2, pitch: 2, fov: 80 }], [1, { p: 3, yaw: 66, f: .5, pitch: -3, fov: 88 }]].map(([s, v]) => [s, sicht(v)]);
const T0 = [[-1, .085], [.16, .31], [.38, .54], [.585, .68], [.72, .83], [.91, 2]];
export const storeHtml = ({ IMG, st, FEST, etk, mapHtml }) => { const [a, b, on] = openNow(), td = (new Date().getDay() + 6) % 7;
  return `<section class="rg" aria-label="Rundgang durch den Store"><div class="rg__s"><canvas class="rg__cv" aria-hidden="true"></canvas><img class="rg__f" src="${IMG('img/store/fassade.webp')}" alt="Schaufenster von SN an der Münstergasse 24">
    <div class="rg__t" data-k="0"><h1>Münstergasse 24</h1><p>8001 Zürich, mitten in der Altstadt. ${a}${b ? ', ' + b : ''}.</p></div>
    <div class="rg__t" data-k="1"><h2>Komm rein.</h2><dl class="rg__h">${HOURS.map(([n, x, y], i) => `<div${i === td ? ' class="on"' : ''}><dt>${n}</dt><dd>${y ? `${x} bis ${y} Uhr` : 'geschlossen'}</dd></div>`).join('')}</dl></div>
    <div class="rg__t" data-k="2"><h2>Kleidung zum Anfassen</h2><p>Hoodies, Tees und Jacken hängen gleich links. Anprobieren, vergleichen, fragen.</p>${etk('Ans Regal', '#/shop/k/vetements')}</div>
    <div class="rg__t" data-k="3"><h2>Online bestellt?</h2><p>An der Kasse liegt es innert 1 Stunde bereit, während der Öffnungszeiten. Abholen ist gratis.</p>${etk('So geht Abholen', '#/versand')}</div>
    <div class="rg__t" data-k="4"><h2>Die Wand</h2><p>New Balance, BAPE, Clarks, Asics, Mizuno. Unsicher bei der Grösse? Das Team hilft.</p>${etk('Sneakers ansehen', '#/shop/k/sneakers')}</div>
    <div class="rg__t" data-k="5"><h2>Bis gleich.</h2><p>${st.address.join(', ')}<br>5 Minuten zu Fuss ab Bellevue oder Central.<br><a href="mailto:${st.email}">${st.email}</a></p>${etk('Route planen', st.directionsUrl)}</div></div></section>
    <section class="rg__x"><div><h2>Festtage</h2><dl class="rg__h">${FEST.map(([d, h]) => `<div><dt>${d}</dt><dd>${h}</dd></div>`).join('')}</dl></div><div class="mp mp--s">${mapHtml(st)}</div></section>`; };
export function mountStore(root, { IMG, reduce }) { const sec = root.querySelector('.rg'), cv = sec.querySelector('canvas'), f = sec.querySelector('.rg__f'), tx = [...sec.querySelectorAll('.rg__t')]; let T = null, dead = false, vis = true, s = 0, last = -1;
  const at = (p) => { if (p <= K[0][0]) return { ...K[0][1] }; for (let i = 1; i < K.length; i++) if (p <= K[i][0]) { const t = (p - K[i - 1][0]) / (K[i][0] - K[i - 1][0]), e = .35 * t + .65 * t * t * (3 - 2 * t); return misch(K[i - 1][1], K[i][1], e); } return { ...K.at(-1)[1] }; };
  if (reduce) sec.classList.add('still');
  const loop = () => { if (dead) return; requestAnimationFrame(loop); if (!vis) return; const r = sec.getBoundingClientRect(), g = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - innerHeight))); s += (g - s) * (reduce ? 1 : .11); if (Math.abs(s - last) < .00004 && !(T && T.dirty)) return; last = s;
    const z = Math.min(1, s / .13), o = s < .085 ? 1 : Math.max(0, 1 - (s - .085) / .045); f.style.transform = `scale(${(1 + z * z * 5.2).toFixed(4)})`; f.style.opacity = o; f.style.visibility = o ? '' : 'hidden';
    tx.forEach((t, i) => { const on = s >= T0[i][0] && s <= T0[i][1]; if (t._on !== on) { t._on = on; t.classList.toggle('on', on); t.inert = !on && !reduce; } }); if (T && s > .07) { T.set(at(s)); T.draw(); } };
  const io = new IntersectionObserver(([e]) => { vis = e.isIntersecting; }); io.observe(sec); loop(); rundgang(cv, { IMG }).then((t) => { if (dead) return t.dispose(); T = t; T.set(at(s)); last = -1; sec.dataset.live = 1; }).catch((e) => console.warn('rundgang', e));
  return { kill() { dead = true; io.disconnect(); T && T.dispose(); }, get tour() { return T; }, get s() { return s; } }; }
