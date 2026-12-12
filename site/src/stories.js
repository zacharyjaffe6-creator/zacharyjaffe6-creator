// Lecteur de stories plein écran : barres de progression, avance auto 5 s, tap gauche/droite,
// appui long = pause, glisser vers le bas / Échap = fermer. Stickers : produit, compte à rebours, sondage.
import gsap from 'gsap';
import { createElement, X, ChevronLeft, ChevronRight } from 'lucide';
const ic = (I) => { const s = createElement(I); s.setAttribute('aria-hidden', 'true'); return s.outerHTML; };
const DUR = 5000;

export function initStories({ bar, groups, img, photo, money, esc, reduce, lenis, goTo }) {
  const root = document.createElement('div'); root.className = 'sv'; root.hidden = true;
  root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-label', 'Stories');
  document.body.appendChild(root);
  const drop = Date.now() + 3 * 864e5; // démonstration : « Drop in 3 Tagen »
  // stories « vues » mémorisées d'une visite à l'autre (ce navigateur uniquement)
  const KEY = 'sn-stories-vues'; let seen = new Set(); try { localStorage.removeItem(KEY); seen = new Set(JSON.parse(sessionStorage.getItem(KEY) || '[]')); } catch (e) {} // « vu » seulement pendant la visite
  groups.forEach((G, i) => seen.has(G.label) && bar.children[i]?.classList.add('seen'));
  let g = 0, s = 0, t = 0, last = 0, raf = 0, paused = false, opener = null, tick = 0;

  const extra = (sl) => {
    if (sl.kind === 'count') return `<div class="sv__count" aria-live="off"><b>Drop in 3 Tagen</b><span class="sv__cd"></span></div>`;
    if (sl.kind === 'poll') return `<div class="sv__poll"><b>Welche Farbe?</b><div class="sv__opts">${sl.opts.map((o, i) => `<button type="button" class="sv__opt" data-o="${i}"><i></i><span>${esc(o)}</span><em></em></button>`).join('')}</div></div>`;
    return '';
  };
  const slideHtml = (sl) => `<div class="sv__media">${sl.it ? `<img src="${photo(sl.it)}" alt="${esc(sl.it.title)}" draggable="false" crossorigin="anonymous" />` : `<p class="sv__big">${esc(sl.text || '')}</p>`}</div>${extra(sl)}
    ${sl.it ? `<a class="sv__sticker" href="${sl.it.url}"><b>${esc(sl.it.title)}</b><span>${money(sl.it.price)}</span></a>` : ''}`;

  // couleur dominante du produit (hors fond clair de la photo) pour un fond doux en dégradé
  const tone = (im) => { try { const c = document.createElement('canvas'); c.width = c.height = 24; const x = c.getContext('2d'); x.drawImage(im, 0, 0, 24, 24); const d = x.getImageData(0, 0, 24, 24).data; let r = 0, g2 = 0, b = 0, n = 0;
    for (let i = 0; i < d.length; i += 4) { const mx = Math.max(d[i], d[i + 1], d[i + 2]), mn = Math.min(d[i], d[i + 1], d[i + 2]); if (mx > 225 && mx - mn < 18) continue; r += d[i]; g2 += d[i + 1]; b += d[i + 2]; n++; }
    return n ? `rgb(${Math.round(r / n)} ${Math.round(g2 / n)} ${Math.round(b / n)})` : ''; } catch (e) { return ''; } };
  // couleur exacte du fond de la photo (moyenne des 4 coins, pleine résolution) : le cadre de la photo disparaît
  const paper = (im) => { try { const w = im.naturalWidth, h = im.naturalHeight, c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.drawImage(im, 0, 0); let r = 0, g2 = 0, b = 0;
    [[2, 2], [w - 8, 2], [2, h - 8], [w - 8, h - 8]].forEach(([px, py]) => { const d = x.getImageData(px, py, 6, 6).data; let a = 0, e = 0, f = 0; for (let i = 0; i < d.length; i += 4) { a += d[i]; e += d[i + 1]; f += d[i + 2]; } r += a / 36; g2 += e / 36; b += f / 36; });
    return `rgb(${Math.round(r / 4)} ${Math.round(g2 / 4)} ${Math.round(b / 4)})`; } catch (e) { return ''; } };
  function draw() {
    const G = groups[g], sl = G.slides[s];
    root.innerHTML = `<div class="sv__bg"></div>
      <button class="sv__nav sv__nav--p" type="button" aria-label="Vorherige Story">${ic(ChevronLeft)}</button>
      <div class="sv__col"><div class="sv__bars">${G.slides.map((_, i) => `<i><span style="transform:scaleX(${i < s ? 1 : 0})"></span></i>`).join('')}</div>
        <div class="sv__head"><span class="sv__ava">${G.thumb ? `<img src="${img(G.thumb)}" alt="" />` : '<b>SN</b>'}</span><b>${esc(G.label)}</b><small>${s + 1}/${G.slides.length}</small><button class="sv__x" type="button" aria-label="Schliessen">${ic(X)}</button></div>
        <div class="sv__slide">${slideHtml(sl)}</div>
        <button class="sv__more" type="button">Alle ansehen</button></div>
      <button class="sv__nav sv__nav--n" type="button" aria-label="Nächste Story">${ic(ChevronRight)}</button>`;
    t = 0; cd(); const im = root.querySelector('.sv__media img'), sl0 = root.querySelector('.sv__slide');
    if (im) { const go = () => { const c = tone(im), p = paper(im); if (!sl0.isConnected) return; c && sl0.style.setProperty('--c', c); p && sl0.style.setProperty('--paper', p); sl0.classList.add('is-ready'); }; im.complete && im.naturalWidth ? go() : im.addEventListener('load', go, { once: true }); } bar.children[g]?.classList.add('seen'); try { seen.add(G.label); sessionStorage.setItem(KEY, JSON.stringify([...seen])); } catch (e) {}
  }
  const cd = () => { const el = root.querySelector('.sv__cd'); if (!el) return; let r = Math.max(0, drop - Date.now()); const d = Math.floor(r / 864e5); r -= d * 864e5; const h = Math.floor(r / 36e5); r -= h * 36e5; const m = Math.floor(r / 6e4), sec = Math.floor((r - m * 6e4) / 1e3);
    el.innerHTML = [[d, 'Tage'], [h, 'Std'], [m, 'Min'], [sec, 'Sek']].map(([n, l]) => `<span><b>${String(n).padStart(2, '0')}</b>${l}</span>`).join(''); };
  const frame = (now) => { raf = requestAnimationFrame(frame); const dt = Math.min(100, now - last); last = now; if (paused || reduce) return;
    t += dt; const f = root.querySelector(`.sv__bars i:nth-child(${s + 1}) span`); if (f) f.style.transform = `scaleX(${Math.min(1, t / DUR)})`; if (t >= DUR) next(); };
  // transition « cube » entre catégories : l'ancienne face pivote sur son arête pendant que la nouvelle arrive
  function turn(dir) { const old = root.querySelector('.sv__col'); if (reduce || !old) return draw(); const r = old.getBoundingClientRect(), ghost = old.cloneNode(true);
    Object.assign(ghost.style, { position: 'absolute', left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px`, margin: 0, animation: 'none', zIndex: 3, pointerEvents: 'none' }); ghost.classList.add('sv__ghost');
    draw(); root.append(ghost); const col = root.querySelector('.sv__col:not(.sv__ghost)'); root.classList.add('is-cube'); const D = { duration: .62, ease: 'power2.inOut' };
    gsap.fromTo(ghost, { xPercent: 0, rotationY: 0, transformOrigin: dir > 0 ? '100% 50%' : '0% 50%' }, { ...D, xPercent: dir > 0 ? -100 : 100, rotationY: dir > 0 ? -90 : 90, onComplete: () => { ghost.remove(); root.classList.remove('is-cube'); } });
    gsap.fromTo(col, { xPercent: dir > 0 ? 100 : -100, rotationY: dir > 0 ? 90 : -90, transformOrigin: dir > 0 ? '0% 50%' : '100% 50%' }, { ...D, xPercent: 0, rotationY: 0, clearProps: 'transform' }); }
  const group = (dir) => { const k = g + dir; if (k < 0) return; if (k >= groups.length) return close(); g = k; s = 0; turn(dir); };
  function next() { if (s < groups[g].slides.length - 1) { s++; return draw(); } group(1); }
  function prev() { if (s > 0) { s--; return draw(); } group(-1); }
  function open(i, from) { g = i; s = 0; opener = from; paused = false; root.hidden = false; root.classList.add('is-opening'); setTimeout(() => root.classList.remove('is-opening'), 420); document.documentElement.classList.add('sv-on'); lenis && lenis.stop(); draw();
    root.querySelector('.sv__x').focus({ preventScroll: true }); last = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(frame); clearInterval(tick); tick = setInterval(cd, 1000); }
  function close() { if (root.hidden) return; cancelAnimationFrame(raf); clearInterval(tick); root.hidden = true; root.innerHTML = ''; document.documentElement.classList.remove('sv-on'); lenis && lenis.start(); opener && opener.focus({ preventScroll: true }); }

  // gestes : tap gauche/droite, appui long = pause, glisser vers le bas = fermer
  let down = null, hold = 0, held = false;
  root.addEventListener('pointerdown', (e) => { if (!e.target.closest('.sv__col') || e.target.closest('a,button')) return; down = { x: e.clientX, y: e.clientY }; held = false;
    hold = setTimeout(() => { held = true; paused = true; root.classList.add('is-paused'); }, 260); });
  root.addEventListener('pointermove', (e) => { if (!down) return; const dy = e.clientY - down.y, col = root.querySelector('.sv__col'); if (dy > 12 && col && !reduce) col.style.transform = `translateY(${dy * .6}px) scale(${1 - Math.min(.12, dy / 2400)})`; });
  const up = (e) => { if (!down) return; clearTimeout(hold); const dx = e.clientX - down.x, dy = e.clientY - down.y, col = root.querySelector('.sv__col'), r = col.getBoundingClientRect(); col.style.transform = ''; const d0 = down; down = null;
    if (held) { paused = false; root.classList.remove('is-paused'); return; }
    if (dy > 90 && Math.abs(dy) > Math.abs(dx)) return close(); if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy)) return group(dx < 0 ? 1 : -1); // glisser = catégorie suivante / précédente
    if (Math.abs(dx) > 12 || Math.abs(dy) > 12) return;
    (d0.x - r.left < r.width * .33) ? prev() : next(); };
  root.addEventListener('pointerup', up); root.addEventListener('pointercancel', () => { clearTimeout(hold); down = null; paused = false; root.classList.remove('is-paused'); });
  root.addEventListener('click', (e) => {
    if (e.target.closest('.sv__x') || e.target.classList.contains('sv__bg')) return close();
    if (e.target.closest('.sv__nav--p')) return prev(); if (e.target.closest('.sv__nav--n')) return next();
    if (e.target.closest('.sv__more')) { const h = groups[g].href; close(); return goTo(h); }
    if (e.target.closest('.sv__sticker')) return close(); // la fiche produit prend le relais
    const o = e.target.closest('.sv__opt'); if (o) { const p = o.closest('.sv__poll'); if (p.classList.contains('voted')) return; p.classList.add('voted'); paused = true;
      p.querySelectorAll('.sv__opt').forEach((b) => { const mine = b === o, em = b.querySelector('em'); b.classList.toggle('mine', mine); b.querySelector('i').style.transform = `scaleX(${mine ? 1 : 0})`;
        const t0 = performance.now(), to = mine ? 100 : 0; const run = (n) => { const k = Math.min(1, (n - t0) / (reduce ? 1 : 600)); em.textContent = `${Math.round(to * k)} %`; if (k < 1) requestAnimationFrame(run); }; requestAnimationFrame(run); });
      setTimeout(() => { paused = false; }, 1600); }
  });
  addEventListener('keydown', (e) => { if (root.hidden) return; if (e.key === 'Escape') { e.stopPropagation(); close(); } else if (e.key === 'ArrowRight') next(); else if (e.key === 'ArrowLeft') prev(); }, true);
  return { open, close };
}
