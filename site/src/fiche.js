// Fiche produit façon « post ouvert » (média à gauche, colonne à droite) et panier façon messagerie.
import { loadCatalogue } from './catalogue.js';
import gsap from 'gsap';
import { createElement, Heart, MessageCircle, Send, Bookmark, X, Minus, Plus, ShoppingBag, ChevronDown, ChevronLeft, ChevronRight, Truck, Store, Undo2, ZoomIn } from 'lucide';
import vues from './vues.json';
import { loadDetails } from './suche.js';
import { logo } from './logos.js';
import mul from './multiply.json';
const ic = (I) => { const s = createElement(I); s.setAttribute('aria-hidden', 'true'); return s.outerHTML; };
// même famille de produit : bonnet → bonnets, casquette → casquettes, tapis → tapis…
export const kind = (it) => { const t = it.title || ''; if (/rug|teppich/i.test(t)) return 'rug'; if (/beanie|mütze/i.test(t)) return 'beanie'; if (/\bcap\b|hat\b|trucker|snapback/i.test(t)) return 'cap'; if (/sock/i.test(t)) return 'socks'; if (/glove|handschuh/i.test(t)) return 'glove'; return it.category; };

export function initFiche({ shop, IMG, money, esc, reduce, lenis }) {
  const all = new Map(); const add = (it) => { if (it && it.handle && it.image && !all.has(it.handle)) all.set(it.handle, it); };
  Object.values(shop).forEach((v) => (Array.isArray(v) ? v.forEach(add) : add(v)));
  const list = [...all.values()], byUrl = new Map(list.map((it) => [it.url, it]));
  loadCatalogue(IMG).then((cat) => { cat.forEach((it) => { if (all.has(it.handle)) return; all.set(it.handle, it); list.push(it); byUrl.set(it.url, it); }); const m = location.hash.match(/^#\/p\/(.+)$/); if (m && !cur && all.get(m[1])) open(all.get(m[1]), null, false); }); // tout le catalogue s'ouvre en fiche, aussi par lien direct (pages Shop)
  const similar = (it, n = 6, skip = []) => { const ok = (x) => x.handle !== it.handle && !skip.includes(x.handle); const a = list.filter((x) => ok(x) && kind(x) === kind(it)); if (a.length >= 3) return a.slice(0, Math.min(n, a.length - (a.length % 3))); // assez de la même famille : rien d'autre (bonnet → bonnets), toujours un multiple de 3
    return a.concat(list.filter((x) => ok(x) && x.category === it.category && !a.includes(x))).slice(0, n).slice(0, Math.max(3, n - (n % 3))); };
  const EASE = 'expo.out', cartBtn = document.querySelector('.header__r .icon[aria-label="Panier"]');
  cartBtn.insertAdjacentHTML('beforeend', '<span class="cart__n" id="cartN" hidden>0</span>');
  document.body.insertAdjacentHTML('beforeend', `<section class="fp" id="pdp" hidden role="dialog" aria-modal="true" aria-label="Produkt" data-lenis-prevent></section>
    <aside class="drawer" id="drawer" aria-label="Warenkorb" hidden><div class="drawer__panel" data-lenis-prevent><header><h2 class="drawer__h">Warenkorb (<span id="drawerN">0</span>)</h2><button type="button" class="drawer__x" aria-label="Schliessen">${ic(X)}</button></header>
      <ul class="drawer__list"></ul><div class="drawer__more"></div><div class="drawer__foot"><p class="drawer__total"><span>Total</span><b id="drawerTotal">${money(0)}</b></p><a class="drawer__pay" href="https://snstore.ch" target="_blank" rel="noopener" data-ext>Zur Kasse</a><small>Bezahlt wird sicher im Shop von SN: TWINT oder Kreditkarte, gratis Versand ab CHF 100.</small></div></div></aside>`);
  const pdp = document.getElementById('pdp'), drawer = document.getElementById('drawer'); let cur = null, opener = null; const cart = [];
  const count = (el, to, fmt, from = 0) => { const o = { v: from }; reduce ? (el.textContent = fmt(to)) : gsap.to(o, { v: to, duration: .9, ease: EASE, onUpdate: () => { el.textContent = fmt(o.v); } }); };
  const ask = (it, query) => { const d = { it, query, on: false }; dispatchEvent(new CustomEvent('sn:save', { detail: d })); return d.on; }; // liste « Gespeichert » du header

  // ---------- Passe 25 : la fiche. À gauche la pièce, qu'on fait tourner (toutes ses vraies photos) ; à droite l'essentiel ; dessous les détails en grand.
  function render(it) {
    const [l1, l2] = it.title.split(' – '), sizes = it.options['Grösse'] || it.options['Größe'] || it.sizes_available || [], one = sizes.length < 2, sim0 = similar(it, 8), sim = sim0.slice(0, 4), vs = (vues[it.handle] && vues[it.handle].length) ? vues[it.handle] : [it.image], saved = ask(it, true), name = l1.startsWith(it.vendor + ' ') ? l1.slice(it.vendor.length + 1) : l1, free = it.price >= 100, sale = it.compare_at && it.compare_at > it.price;
    pdp.innerHTML = `<div class="fp__bar"><button class="fp__x" type="button" aria-label="Zurück">${ic(ChevronLeft)}<span>Zurück</span></button><span class="fp__bn">${esc(name)}</span><span class="fp__bk"><button class="fp__ic pp__share" type="button" aria-label="Teilen">${ic(Send)}</button><button class="fp__ic" id="pdpSave" type="button" aria-pressed="${saved}" aria-label="Speichern">${ic(Bookmark)}</button><button class="fp__ic fp__korb" type="button" aria-label="Warenkorb öffnen">${ic(ShoppingBag)}<i ${cart.length ? '' : 'hidden'}>${cart.reduce((a, c) => a + c.q, 0)}</i></button></span></div>
      <div class="fp__top"><div class="fp__st" id="pdpStage"><div class="fp__dreh" tabindex="0" role="group" aria-label="Ansichten, mit den Pfeiltasten drehen">${vs.map((v, i) => `<figure class="fp__v"><img src="${IMG(v)}" alt="${esc(it.title)}, Ansicht ${i + 1}" draggable="false"${i > 1 ? ' loading="lazy"' : ''} decoding="async"></figure>`).join('')}</div><i class="fp__sh" aria-hidden="true"></i>
          ${vs.length > 1 ? `<div class="fp__th" role="group" aria-label="Ansichten">${vs.map((v, i) => `<button type="button" data-a="${i}" aria-label="Ansicht ${i + 1}"><img src="${IMG(v)}" alt="" decoding="async"></button>`).join('')}</div><span class="fp__n"><b>1</b> / ${vs.length}</span>` : ''}<button class="fp__zo" type="button" aria-label="Vergrössern" aria-pressed="false">${ic(ZoomIn)}</button></div>
        <div class="fp__in"><span class="fp__ma">${logo(it.vendor, IMG, esc)}</span><h1 class="pdp__name">${esc(name)}</h1>${l2 ? `<p class="fp__fa">${esc(l2)}</p>` : ''}<p class="fp__pr"><span id="pdpPrice">${money(it.price)}</span>${sale ? `<s>${money(it.compare_at)}</s>` : ''}</p>
          <div class="fp__gk"><span>${one ? 'Grösse' : 'Grösse wählen'}</span>${it.category === 'sneakers' ? '<a href="seite.html#/groessen">Grössentabelle</a>' : ''}</div><div class="fp__gr" role="radiogroup" aria-label="Grösse">${(sizes.length ? sizes : ['One Size']).map((z) => { const da = !sizes.length || it.sizes_available.includes(z); return `<button type="button" role="radio" aria-checked="${one && da}" class="sz${one && da ? ' is-on' : ''}"${da ? '' : ' disabled'}><span>${esc(String(z).replace(/^EU\s*/, ''))}</span></button>`; }).join('')}</div>
          <button class="fp__add" id="pdpAdd" type="button"><span>In den Warenkorb</span><b>${money(it.price)}</b></button><p class="fp__hin" role="status"></p>
          <ul class="fp__fk"><li>${ic(Truck)}<span><b>${free ? 'Gratis geliefert' : 'Versand CHF 8.90'}</b>Bis 14 Uhr bestellt, am selben Werktag raus</span></li><li>${ic(Store)}<span><b>Gratis abholen</b>Münstergasse 24, innert 1 Stunde bereit</span></li><li>${ic(Undo2)}<span><b>15 Tage Rückgabe</b>Ungetragen, mit Etiketten</span></li></ul>
          <div class="pp__rows fp__ro" id="ppRows"></div></div></div>
      ${vs.length > 2 ? `<div class="fp__ga" aria-label="Details">${vs.slice(1).map((v, i) => `<button type="button" data-a="${i + 1}" aria-label="Ansicht ${i + 2} oben zeigen"><img src="${IMG(v)}" alt="" loading="lazy" decoding="async"></button>`).join('')}</div>` : ''}
      ${sim.length ? `<div class="fp__si"><h2>Ähnliche Pieces</h2><div>${sim.map((x) => `<a class="pcard" href="${x.url}" data-kind="${kind(x)}"><span><img src="${IMG(`img/c/${mul.includes(x.handle) ? 'm' : 'k'}/${x.handle}.webp`)}" alt="" loading="lazy" draggable="false"></span><small>${esc(x.vendor)}</small><b>${esc(x.title.split(' – ')[0].replace(x.vendor + ' ', ''))}</b><em>${money(x.price)}</em></a>`).join('')}</div></div>` : ''}`;
    drehen(pdp.querySelector('#pdpStage'), vs.length, it); rows(it, details[it.handle] || {});
    if (!ready) loadDetails(IMG).then((d) => { details = d; ready = true; if (cur === it) rows(it, d[it.handle] || {}); });
  }
  // Passe 19 : les vraies informations du produit (details.json, tiré des fiches publiques de SN), jamais un renvoi vers un autre site
  let details = {}, ready = false;
  function rows(it, d) { const box = pdp.querySelector('#ppRows'); if (!box) return; const was = [...box.querySelectorAll('.pc')].map((x) => x.open);
    const av = it.sizes_available.map((z) => String(z).replace(/^EU\s*/, '')), all = it.options['Grösse'] || it.options['Größe'] || it.sizes_available, out = all.filter((z) => !it.sizes_available.includes(z)).map((z) => String(z).replace(/^EU\s*/, ''));
    const dl = (a) => `<dl class="pc__dl">${a.filter(([, v]) => v).map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>`, ul = (a) => (a && a.length ? `<ul class="pc__ul">${a.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : '');
    const shoe = it.category === 'sneakers', one = all.length < 2, free = it.price >= 100;
    const row = (k, sum, html) => `<details class="pc"><summary><b>${k}</b><span>${sum}</span>${ic(ChevronDown)}</summary><div class="pc__in">${html}</div></details>`;
    box.innerHTML = [
      row('Material', d.m ? esc(d.m) : 'keine Angabe', d.m ? `<p>${esc(d.m)}</p>${shoe ? ul(d.s) : ''}` : `<p>${ready ? 'Für dieses Modell gibt der Hersteller kein Material an.' : 'Wird geladen …'}</p>${shoe ? ul(d.s) : ''}`),
      row('Passform', esc((d.f && d.f[0]) || (one ? 'One Size' : `${av.length} Grössen da`)), `${ul(d.f)}${dl([['Für', (d.x || []).join(', ')], ['Jetzt da', av.join(', ') || 'ausverkauft'], ['Ausverkauft', out.join(', ')], ['Grössentipp', d.g], ['Masse', d.h]])}<p>Im Store an der Münstergasse 24 kannst du anprobieren und Grössen vergleichen.</p>`),
      row('Details', esc(d.c || it.vendor || ''), `${ul(d.b)}${dl([['Marke', it.vendor], ['Modell', d.mo], ['Farbe', d.c], ['Artikelnummer', d.a]])}`),
      row('Versand', free ? 'gratis, 2–3 Werktage' : 'CHF 8.90, 2–3 Werktage', dl([['Schweiz und Liechtenstein', free ? 'gratis (ab CHF 100)' : 'CHF 8.90, gratis ab CHF 100'], ['Lieferzeit', '2 bis 3 Werktage. Bis 14 Uhr bestellt, geht es am selben Werktag raus.'], ['Abholen', 'gratis an der Münstergasse 24, innert 1 Stunde bereit'], ['Europa', 'CHF 19.50, gratis ab CHF 300, 4 bis 8 Werktage']])),
      row('Rückgabe', '15 Tage', `<p>Online bestellt und in die Schweiz geliefert: 15 Tage ab Erhalt, ungetragen, mit Etiketten und im Originalkarton. Vorher kurz per E-Mail mit Bestellnummer melden.</p>${dl([['Rücksendung', 'zahlst du, keine Rücknahmegebühr'], ['Geld zurück', 'innert 14 Tagen nach Prüfung'], ['Umtausch', 'nein: zurückschicken und neue Grösse bestellen']])}`),
    ].join(''); box.querySelectorAll('.pc').forEach((x, i) => { x.open = !!was[i]; }); }
  // la pièce tourne : chaque photo est une face ; on la tire, on la lâche, elle continue et se pose sur la vue la plus proche
  let dreh = null;
  function drehen(st, n, it) { const D = st.querySelector('.fp__dreh'), V = [...D.children], TH = [...st.querySelectorAll('.fp__th button')], N = st.querySelector('.fp__n b'), SH = st.querySelector('.fp__sh'), ZO = st.querySelector('.fp__zo'); let f = 0, v = 0, ziel = 0, zug = null, mx = 0, my = 0, tx = 0, ty = 0, akt = -1, zoom = 0, zz = 0, zx = 50, zy = 50, last = 0, t = 0;
    const mod = (a) => ((a % n) + n) % n, hin = (k) => { let d = mod(k - ziel); if (d > n / 2) d -= n; ziel += d; }, setZ = (on) => { zoom = on ? 1 : 0; ZO.setAttribute('aria-pressed', on); st.classList.toggle('is-zoom', !!on); };
    D.addEventListener('pointerdown', (e) => { if (e.button) return; zug = { x: e.clientX, f, w: 0, t: performance.now(), lx: e.clientX }; v = 0; D.setPointerCapture(e.pointerId); st.classList.add('is-zug'); });
    D.addEventListener('pointermove', (e) => { const r = D.getBoundingClientRect(); mx = (e.clientX - r.left) / r.width - .5; my = (e.clientY - r.top) / r.height - .5; zx = (mx + .5) * 100; zy = (my + .5) * 100; if (!zug) return; const now = performance.now(); zug.w = Math.max(zug.w, Math.abs(e.clientX - zug.x)); v = -(e.clientX - zug.lx) / r.width * 1.5 / Math.max(.004, (now - zug.t) / 1000); zug.t = now; zug.lx = e.clientX; if (n > 1 && !zoom) f = ziel = zug.f - (e.clientX - zug.x) / r.width * 1.5; });
    const los = (e) => { if (!zug) return; const w = zug.w; zug = null; st.classList.remove('is-zug'); if (w < 6 && e.type === 'pointerup') return setZ(!zoom); if (n > 1 && !zoom) ziel = Math.round(f + Math.max(-1.4, Math.min(1.4, v * .16))); }; D.addEventListener('pointerup', los); D.addEventListener('pointercancel', los); D.addEventListener('pointerleave', () => { if (!zug) { mx = my = 0; } });
    D.addEventListener('keydown', (e) => { const k = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (k) { e.preventDefault(); ziel = Math.round(ziel) + k; } if (e.key === 'Enter') setZ(!zoom); }); ZO.addEventListener('click', () => { zx = zy = 50; setZ(!zoom); });
    st.addEventListener('click', (e) => { const b = e.target.closest('[data-a]'); if (b) { setZ(false); hin(+b.dataset.a); } });
    const male = () => { const m = mod(Math.round(f)); V.forEach((e, i) => { let d = i - mod(f); if (d > n / 2) d -= n; if (d < -n / 2) d += n; const a = Math.abs(d), on = a < .62 || n === 1; e.style.visibility = on ? 'visible' : 'hidden'; if (!on) return; const o = n === 1 ? 1 : 1 - Math.min(1, Math.max(0, (a - .42) / .16)); e.style.opacity = o.toFixed(3); e.style.zIndex = a < .5 ? 2 : 1; e.style.transform = `rotateY(${(d * 92 + (reduce ? 0 : tx * 13)).toFixed(2)}deg) rotateX(${(reduce ? 0 : -ty * 8).toFixed(2)}deg) scale(${(1 - Math.min(.5, a) * .1).toFixed(3)})`; e.firstChild.style.filter = a > .01 ? `brightness(${(1 - Math.min(.5, a) * .34 * Math.sign(d || 1) * -1 - Math.min(.5, a) * .2).toFixed(3)})` : ''; e.firstChild.style.transform = zz > .002 ? `scale(${(1 + zz * 1.5).toFixed(3)})` : ''; e.firstChild.style.transformOrigin = `${zx}% ${zy}%`; }); const fr = Math.abs(f - Math.round(f)); SH.style.transform = `translateX(-50%) scaleX(${(1 - fr * .7).toFixed(3)})`; if (m !== akt) { akt = m; TH.forEach((b, i) => b.setAttribute('aria-current', i === m)); if (N) N.textContent = m + 1; const b = TH[m]; b && b.parentNode.scrollTo({ left: b.offsetLeft - b.parentNode.clientWidth / 2 + 30, behavior: 'smooth' }); } };
    const tick = (now) => { if (cur !== it || !st.isConnected) return; requestAnimationFrame(tick); const dt = Math.min(.033, (now - (last || now)) / 1000); last = now; t += dt; if (reduce) { f = ziel; } else if (!zug) { v += ((ziel - f) * 60 - v * 13) * dt; f += v * dt; } const k = 1 - Math.exp(-dt * 7); tx += ((zoom ? 0 : mx) + Math.sin(t * .8) * .06 - tx) * k; ty += ((zoom ? 0 : my) - ty) * k; zz += (zoom - zz) * k; male(); };
    dreh = { hin(k) { setZ(false); hin(k); }, zoomAus() { if (!zoom) return false; setZ(false); return true; }, get akt() { return akt; } }; if (n > 1 && !reduce) { f = -.95; } requestAnimationFrame(tick); }
  const setSaved = (on) => { pdp.querySelector('#pdpSave').setAttribute('aria-pressed', on); };

  let nachZu = null;
  function open(it, from, push = true, o = {}) { const vorher = cur; cur = it; nachZu = o.zu || (vorher ? nachZu : null); opener = from && from.closest ? (from.closest('a,button') || null) : null; lenis && lenis.stop(); const r = from && from.getBoundingClientRect ? from.getBoundingClientRect() : null, q = from && (from.currentSrc || from.src);
    render(it); pdp.hidden = false; pdp.scrollTop = 0; document.documentElement.classList.add('pdp-on');
    if (!reduce) { const D = pdp.querySelector('.fp__dreh'), c = D.getBoundingClientRect(); gsap.fromTo(pdp, { backgroundColor: 'rgba(239,239,239,0)' }, { backgroundColor: 'rgba(239,239,239,1)', duration: .45, clearProps: 'backgroundColor' });
      if (r && q && r.width > 8 && r.bottom > 0 && r.top < innerHeight) { const im = new Image(); im.src = q; im.className = 'fp__flug'; pdp.append(im); const s = Math.min(c.width * .74 / r.width, c.height * .78 / r.height); gsap.set(im, { left: r.left, top: r.top, width: r.width, height: r.height }); gsap.fromTo(D, { opacity: 0 }, { opacity: 1, duration: .25, delay: .55 }); gsap.to(im, { x: c.left + c.width / 2 - (r.left + r.width / 2), y: c.top + c.height / 2 - (r.top + r.height / 2), scale: s, rotation: 0, duration: .72, ease: 'power3.inOut' }); gsap.to(im, { opacity: 0, duration: .22, delay: .62, onComplete: () => im.remove() }); }
      else gsap.fromTo(D, { opacity: 0, scale: .92 }, { opacity: 1, scale: 1, duration: .6, ease: EASE });
      gsap.fromTo(pdp.querySelectorAll('.fp__in>*'), { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: .7, ease: EASE, stagger: .045, delay: .22, clearProps: 'transform,opacity' }); gsap.fromTo(pdp.querySelectorAll('.fp__bar,.fp__th,.fp__zo,.fp__n'), { opacity: 0 }, { opacity: 1, duration: .5, delay: .5, clearProps: 'opacity' });
      if ('IntersectionObserver' in window) { const io = new IntersectionObserver((E) => E.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('da'); io.unobserve(e.target); } }), { root: pdp, threshold: .15 }); pdp.querySelectorAll('.fp__ga button,.fp__si a').forEach((e) => io.observe(e)); } } else pdp.querySelectorAll('.fp__ga button,.fp__si a').forEach((e) => e.classList.add('da'));
    pdp.querySelector('.fp__x').focus({ preventScroll: true });
    if (push) history[vorher ? 'replaceState' : 'pushState']({ pdp: it.handle }, '', `#/p/${it.handle}`); }
  function close(pop = false) { if (!cur) return; cur = null; pdp.hidden = true; pdp.innerHTML = ''; document.documentElement.classList.remove('pdp-on');
    lenis && lenis.start(); if (!pop) history.pushState({}, '', location.pathname + location.search); if (nachZu) { const z = nachZu; nachZu = null; z(); } else opener && opener.isConnected && opener.focus({ preventScroll: true }); }
  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey) return; const a = e.target.closest('a[href]'); if (!a || a.dataset.ext !== undefined) return;
    const it = byUrl.get(a.getAttribute('href')); if (!it) return; e.preventDefault();
    if (a.closest('#drawer')) closeDrawer();
    open(it, a.querySelector('img') || a);
  });
  addEventListener('popstate', () => { const m = location.hash.match(/^#\/p\/(.+)$/), it = m && all.get(m[1]); if (it) { if (cur !== it) open(it, null, false); } else close(true); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && cur && drawer.hidden && !document.querySelector('.sv:not([hidden])') && !(dreh && dreh.zoomAus())) (history.state && history.state.pdp ? history.back() : close()); });
  pdp.addEventListener('click', (e) => {
    if (e.target.closest('.fp__x')) return history.state && history.state.pdp ? history.back() : close();
    const sz = e.target.closest('.sz'); if (sz && !sz.disabled) { pdp.querySelectorAll('.sz').forEach((b) => { b.classList.toggle('is-on', b === sz); b.setAttribute('aria-checked', b === sz); }); pdp.querySelector('.fp__hin').textContent = ''; pdp.querySelector('.fp__gr').classList.remove('fehlt'); return; }
    if (e.target.closest('#pdpAdd') && cur) { if (!pdp.querySelector('.sz.is-on')) { const g = pdp.querySelector('.fp__gr'); g.classList.remove('fehlt'); void g.offsetWidth; g.classList.add('fehlt'); pdp.querySelector('.fp__hin').textContent = 'Wähl zuerst deine Grösse.'; return; } return addToCart(cur, pdp.querySelector('.sz.is-on span').textContent.replace('One Size', '')); }
    if (e.target.closest('.fp__korb')) return openDrawer();
    if (e.target.closest('#pdpSave') && cur) return setSaved(ask(cur, false));
    const g = e.target.closest('.fp__ga [data-a]'); if (g) { pdp.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); return dreh.hin(+g.dataset.a); }
    if (e.target.closest('.pp__share') && cur) { const url = location.href, note = pdp.querySelector('.fp__hin'); (navigator.share ? navigator.share({ title: cur.title, url }) : navigator.clipboard.writeText(url)).then(() => { note.textContent = navigator.share ? '' : 'Link kopiert'; setTimeout(() => { note.textContent = ''; }, 1800); }).catch(() => {}); }
  });

  // ---------- Panier façon messagerie ----------
  const total = () => cart.reduce((s, c) => s + c.it.price * c.q, 0), qty = () => cart.reduce((s, c) => s + c.q, 0); let shown = 0;
  function addToCart(it, szArg, srcEl) { // le produit se détache et vole en arc vers le panier, qui rebondit
    const sz = szArg ?? (pdp.querySelector('.sz.is-on span')?.textContent || ''), src = (srcEl || pdp.querySelector('#pdpStage') || cartBtn).getBoundingClientRect(), dst = (cur ? pdp.querySelector('.fp__korb') : cartBtn).getBoundingClientRect();
    const done = () => { const ex = cart.find((c) => c.it === it && c.sz === sz); ex ? ex.q++ : cart.unshift({ it, sz, q: 1, fresh: true }); badge(); reduce || gsap.fromTo(cartBtn, { scale: 1 }, { keyframes: [{ scale: 1.35, duration: .16 }, { scale: .9, duration: .14 }, { scale: 1, duration: .5, ease: 'elastic.out(1,.4)' }] }); cur ? openDrawer() : drawCart(); }; // depuis la fiche, le panier s'ouvre sur l'article qui arrive
    if (reduce) return done();
    const f = document.createElement('img'); f.src = IMG(it.image); f.className = 'fly'; const s = Math.min(src.width, src.height, 260) * .5; Object.assign(f.style, { width: `${s}px`, height: `${s}px`, left: `${src.left + src.width / 2 - s / 2}px`, top: `${src.top + src.height / 2 - s / 2}px` }); document.body.append(f);
    const dx = dst.left + dst.width / 2 - (src.left + src.width / 2), dy = dst.top + dst.height / 2 - (src.top + src.height / 2);
    gsap.timeline({ onComplete: () => { f.remove(); done(); } }).to(f, { x: dx, duration: .8, ease: 'power1.in' }, 0).to(f, { y: dy, duration: .8, ease: 'back.in(1.6)' }, 0).to(f, { scale: .1, rotation: 14, duration: .8, ease: 'power2.in' }, 0).to(f, { opacity: 0, duration: .15 }, .66);
  }
  const badge = () => { const n = document.getElementById('cartN'); n.hidden = !cart.length; n.textContent = qty(); const k = pdp.querySelector('.fp__korb i'); if (k) { k.hidden = !cart.length; k.textContent = qty(); } };
  function drawCart() {
    const ul = drawer.querySelector('.drawer__list'); document.getElementById('drawerN').textContent = qty(); drawer.classList.toggle('is-empty', !cart.length);
    ul.innerHTML = cart.length ? cart.map((c, i) => `<li class="ci${c.fresh ? ' is-new' : ''}" data-i="${i}"><button class="ci__del" type="button" aria-label="${esc(c.it.title)} entfernen">Entfernen</button>
      <div class="ci__row"><a class="ci__th" href="${c.it.url}" aria-label="${esc(c.it.title)}"><img src="${IMG(c.it.image)}" alt="" /></a><span class="ci__txt"><b>${esc(c.it.title.split(' – ')[0])}</b><small>${c.sz ? 'Grösse ' + esc(c.sz) + ' · ' : ''}${money(c.it.price)}</small></span>
      <span class="ci__q"><button type="button" class="ci__m" aria-label="Weniger">${ic(Minus)}</button><b aria-live="polite">${c.q}</b><button type="button" class="ci__p" aria-label="Mehr">${ic(Plus)}</button></span></div></li>`).join('')
      : `<li class="drawer__empty"><span class="drawer__ill">${ic(ShoppingBag)}</span><b>Dein Warenkorb ist leer</b><a class="drawer__go" href="#feed">Entdecke Neuheiten</a></li>`;
    cart.forEach((c) => { c.fresh = false; });
    const base = cart[0] && cart[0].it, more = base ? similar(base, 6, cart.map((c) => c.it.handle)) : [];
    drawer.querySelector('.drawer__more').innerHTML = more.length ? `<p class="drawer__mh">Das könnte dir gefallen</p><div class="drawer__rounds">${more.map((x) => `<a class="story" href="${x.url}" data-kind="${kind(x)}"><span class="story__ring"><span class="story__th"><img src="${IMG(x.image)}" alt="" loading="lazy" /></span></span><span class="story__l">${esc(x.title.split(' – ')[0])}</span></a>`).join('')}</div>` : '';
    const t = total(); count(document.getElementById('drawerTotal'), t, money, shown); shown = t;
  }
  const openDrawer = () => { drawCart(); drawer.hidden = false; lenis && lenis.stop(); requestAnimationFrame(() => drawer.classList.add('on')); drawer.querySelector('.drawer__x').focus({ preventScroll: true }); };
  function closeDrawer() { if (drawer.hidden) return; drawer.classList.remove('on'); if (!cur) lenis && lenis.start(); setTimeout(() => { drawer.hidden = true; }, reduce ? 0 : 450); cartBtn.focus({ preventScroll: true }); }
  cartBtn.addEventListener('click', openDrawer);
  const remove = (i) => { const li = drawer.querySelector(`.ci[data-i="${i}"]`), go = () => { cart.splice(i, 1); badge(); drawCart(); }; if (!li || reduce) return go(); gsap.to(li, { height: 0, opacity: 0, duration: .3, ease: 'power2.out', onComplete: go }); };
  drawer.addEventListener('click', (e) => {
    if (e.target === drawer || e.target.closest('.drawer__x')) return closeDrawer();
    if (e.target.closest('.drawer__go')) { e.preventDefault(); closeDrawer(); if (cur) close(); const el = document.querySelector('#feed'); return el && (lenis ? (lenis.start(), lenis.scrollTo(el, { duration: reduce ? 0 : 1.2 })) : el.scrollIntoView()); }
    const li = e.target.closest('.ci'); if (!li) return; const i = +li.dataset.i, c = cart[i];
    if (e.target.closest('.ci__del')) return remove(i);
    if (e.target.closest('.ci__p')) { c.q++; badge(); return drawCart(); }
    if (e.target.closest('.ci__m')) { if (c.q > 1) { c.q--; badge(); return drawCart(); } return remove(i); }
  });
  // glisser un article vers la gauche pour le supprimer
  let sw = null;
  drawer.addEventListener('pointerdown', (e) => { const row = e.target.closest('.ci__row'); if (!row || e.target.closest('button')) return; sw = { row, x: e.clientX, y: e.clientY, dx: 0, lock: false }; });
  drawer.addEventListener('pointermove', (e) => { if (!sw) return; const dx = e.clientX - sw.x, dy = e.clientY - sw.y; if (!sw.lock) { if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) { sw = null; return; } if (Math.abs(dx) < 8) return; sw.lock = true; }
    sw.dx = Math.min(0, dx); sw.row.style.transition = 'none'; sw.row.style.transform = `translateX(${sw.dx}px)`; });
  const swEnd = () => { if (!sw) return; const { row, dx, lock } = sw; sw = null; row.style.transition = ''; if (!lock) return; if (dx < -120) return remove(+row.parentNode.dataset.i); row.style.transform = dx < -44 ? 'translateX(-96px)' : ''; row.addEventListener('click', (ev) => ev.preventDefault(), { once: true, capture: true }); };
  drawer.addEventListener('pointerup', swEnd); drawer.addEventListener('pointercancel', swEnd);
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !drawer.hidden) closeDrawer(); });
  const m0 = location.hash.match(/^#\/p\/(.+)$/); if (m0 && all.get(m0[1])) open(all.get(m0[1]), null, false);
  // passe 22 : pièce choisie dans le Shop (seite.html), avec sa taille : elle entre dans le panier à l'arrivée
  try { const r = JSON.parse(sessionStorage.getItem('sn-rein') || 'null'); if (r) { sessionStorage.removeItem('sn-rein'); const t0 = Date.now(), w = () => { const it = all.get(r.h); if (it && cur === it) setTimeout(() => addToCart(it, r.s === 'One Size' ? '' : r.s), 700); else if (Date.now() - t0 < 8000) setTimeout(w, 150); }; w(); } } catch { /* rien à ajouter */ }
  return { addToCart, kind, open: (it, el, o) => open(it, el, true, o), byHandle: (h) => all.get(h) };
}
