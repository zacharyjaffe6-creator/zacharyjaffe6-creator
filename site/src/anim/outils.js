// Outils communs aux scènes reprises : une scène ne se monte qu'à l'approche, et sur téléphone elle rend sa mémoire une fois loin.
export const C = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), L = (a, b, t) => a + (b - a) * t, S = (a, b, x) => { const t = C((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const occupe = () => document.documentElement.matches('.bt-on,.pdp-on');
export function paresse(sec, monte, marge = 220) { let api = null, pris = false; const petit = innerWidth < 760;
  new IntersectionObserver(([e]) => { if (e.isIntersecting && !pris) { pris = true; Promise.resolve(monte()).then((a) => (api = a)).catch((x) => { console.warn(sec.id, x); sec.classList.add('sans-gl'); }); } else if (!e.isIntersecting && petit && api && api.fin) { api.fin(); api = null; pris = false; } }, { rootMargin: `${marge}% 0px` }).observe(sec);
  return { get api() { return api; }, update() { if (!api || occupe()) return; const r = sec.getBoundingClientRect(); if (r.bottom > 0 && r.top < innerHeight) api.update(C(-r.top / Math.max(1, sec.offsetHeight - innerHeight)), r); } }; }
export const souffle = () => new Promise((r) => (document.hidden ? setTimeout(r, 16) : requestAnimationFrame(r)));
// crée les textures une par image affichée, pour ne jamais bloquer le défilement pendant qu'une scène se prépare
export async function peu(R, n, f) { const o = []; for (let i = 0; i < n; i++) { const t = f(i); R.initTexture(t); o.push(t); await souffle(); } return o; }
export const police = (...f) => Promise.all(f.map((x) => document.fonts.load(x, 'Aé5'))).catch(() => {});
export const image = (src) => new Promise((ok, ko) => { const i = new Image(); i.onload = () => ok(i); i.onerror = ko; i.src = src; });
// fond de jus, en 2D, pour les cartes, les carrés de soie et les pages
export function jus2d(g, w, h, [a, b, c], x = .62, y = .5, r = .8) { g.fillStyle = a; g.fillRect(0, 0, w, h); const q = g.createRadialGradient(w * x, h * y, 0, w * x, h * y, Math.max(w, h) * r); q.addColorStop(0, c); q.addColorStop(.45, b); q.addColorStop(1, a); g.fillStyle = q; g.fillRect(0, 0, w, h); }
export function pose2d(g, im, cx, pied, haut) { const l = haut * im.naturalWidth / im.naturalHeight; g.save(); g.shadowColor = 'rgba(0,0,0,.34)'; g.shadowBlur = haut * .06; g.shadowOffsetY = haut * .03; g.drawImage(im, cx - l / 2, pied - haut, l, haut); g.restore(); }
export function lignes(g, t, l) { const o = []; let c = ''; for (const m of t.split(' ')) { const n = c ? `${c} ${m}` : m; if (g.measureText(n).width > l && c) { o.push(c); c = m; } else c = n; } o.push(c); return o; }
// une toile dont la mémoire a été rendue ne peut pas resservir : on en pose une neuve à chaque montage
export const neuve = (cv) => { const n = cv.cloneNode(false); cv.replaceWith(n); return n; };
