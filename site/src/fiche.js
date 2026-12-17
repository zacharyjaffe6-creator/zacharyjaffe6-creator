// Fiche produit façon « post ouvert » (média à gauche, colonne à droite) et panier façon messagerie.
import { loadCatalogue } from './catalogue.js';
import gsap from 'gsap';
import { createElement, Heart, MessageCircle, Send, Bookmark, X, Minus, Plus, ShoppingBag, ChevronDown } from 'lucide';
import vues from './vues.json';
import { loadDetails } from './suche.js';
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
  document.body.insertAdjacentHTML('beforeend', `<section class="pdp" id="pdp" hidden role="dialog" aria-modal="true" aria-label="Produkt" data-lenis-prevent></section>
    <aside class="drawer" id="drawer" aria-label="Warenkorb" hidden><div class="drawer__panel" data-lenis-prevent><header><h2 class="drawer__h">Warenkorb (<span id="drawerN">0</span>)</h2><button type="button" class="drawer__x" aria-label="Schliessen">${ic(X)}</button></header>
      <ul class="drawer__list"></ul><div class="drawer__more"></div><div class="drawer__foot"><p class="drawer__total"><span>Total</span><b id="drawerTotal">${money(0)}</b></p><a class="drawer__pay" href="https://snstore.ch" target="_blank" rel="noopener" data-ext>Zur Kasse</a><small>Bezahlt wird sicher im Shop von SN: TWINT oder Kreditkarte, gratis Versand ab CHF 100.</small></div></div></aside>`);
  const pdp = document.getElementById('pdp'), drawer = document.getElementById('drawer'); let cur = null, opener = null; const cart = [];
  const count = (el, to, fmt, from = 0) => { const o = { v: from }; reduce ? (el.textContent = fmt(to)) : gsap.to(o, { v: to, duration: .9, ease: EASE, onUpdate: () => { el.textContent = fmt(o.v); } }); };
  const ask = (it, query) => { const d = { it, query, on: false }; dispatchEvent(new CustomEvent('sn:save', { detail: d })); return d.on; }; // liste « Gespeichert » du header

  function render(it) {
    const [l1, l2] = it.title.split(' – '), sizes = it.options['Grösse'] || it.options['Größe'] || it.sizes_available || [], sim0 = similar(it), sim = sim0.slice(0, sim0.length - (sim0.length % 3)), vs = (vues[it.handle] && vues[it.handle].length > 1) ? vues[it.handle] : [it.image];
    const saved = ask(it, true);
    pdp.innerHTML = `<div class="pdp__bg" style="background-image:url('${IMG(it.image)}')"></div><button class="pdp__back" type="button" aria-label="Schliessen">${ic(X)}</button>
      <div class="pp"><div class="pp__media pdp__stage" id="pdpStage">
          <div class="ang" aria-roledescription="Ansichten">${vs.map((v, i) => `<img src="${IMG(v)}" alt="${esc(it.title)} – Ansicht ${i + 1}" draggable="false" class="${i ? '' : 'on'}" ${i ? 'loading="lazy"' : ''} />`).join('')}<span class="ang__loupe"></span><span class="ang__n"${vs.length > 1 ? '' : ' hidden'}>1 / ${vs.length}</span>
            ${vs.length > 1 ? `<span class="ang__dots" aria-hidden="true">${vs.map((_, i) => `<i class="${i ? '' : 'on'}"></i>`).join('')}</span>` : ''}<span class="post__heart">${ic(Heart)}</span></div>
          ${vs.length > 1 ? `<div class="ang__thumbs">${vs.map((v, i) => `<button type="button" class="${i ? '' : 'on'}" data-a="${i}" aria-label="Ansicht ${i + 1}"><img src="${IMG(v)}" alt="" loading="lazy" /></button>`).join('')}</div>` : ''}</div>
        <div class="pp__side"><header class="pp__head"><span class="ava ava--ring"><b>SN</b></span><span class="pp__who"><b>snstore.ch</b><small>Zürich</small></span><button class="pp__follow" type="button" aria-pressed="false">Folgen</button></header>
          <div class="pp__body"><p class="pp__vendor">${esc(it.vendor || '')}</p><h1 class="pdp__name">${esc(l1)}${l2 ? `<small>${esc(l2)}</small>` : ''}</h1>
            <p class="pdp__price" id="pdpPrice">${money(0)}</p>
            <div class="pdp__sizes" role="radiogroup" aria-label="Grösse">${sizes.map((z) => `<button type="button" role="radio" aria-checked="false" class="sz${it.sizes_available.includes(z) ? '' : ' is-out'}" ${it.sizes_available.includes(z) ? '' : 'disabled'}><span>${esc(String(z).replace(/^EU\s*/, ''))}</span></button>`).join('')}</div>
            <div class="pp__cta"><button class="pdp__add" id="pdpAdd" type="button"><span>In den Warenkorb</span></button><button class="pp__save" id="pdpSave" type="button" aria-pressed="${saved}">${ic(Bookmark)}<span>${saved ? 'Gespeichert' : 'Speichern'}</span></button></div>
            <div class="pp__rows" id="ppRows"></div></div>
          <footer class="pp__bar"><button class="pb like" type="button" aria-label="Gefällt mir" aria-pressed="false">${ic(Heart)}</button><button class="pb pp__cmt" type="button" aria-label="Details anzeigen">${ic(MessageCircle)}</button><button class="pb pp__share" type="button" aria-label="Teilen">${ic(Send)}</button><button class="pb pp__bm" type="button" aria-label="Speichern" aria-pressed="${saved}">${ic(Bookmark)}</button><span class="pp__note" role="status"></span></footer></div></div>
      ${sim.length ? `<div class="pdp__sim"><h2 class="pp__h">Ähnliche Produkte</h2><div class="pdp__cards">${sim.map((x) => `<a class="pcard" href="${x.url}" data-kind="${kind(x)}"><img src="${IMG(x.image)}" alt="${esc(x.title)}" loading="lazy" draggable="false" /><span class="pcard__o"><b>${esc(x.title.split(' – ')[0])}</b><span>${money(x.price)}</span></span></a>`).join('')}</div></div>` : ''}`;
    angles(pdp.querySelector('#pdpStage'), vs, it); rows(it, details[it.handle] || {});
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
  // Viewer multi-angles : glisser = changer d'angle (fondu, inertie), points, vignettes, loupe au survol.
  function angles(stage, vs, it) {
    const box = stage.querySelector('.ang'), imgs = [...box.querySelectorAll('img')], th = [...stage.querySelectorAll('.ang__thumbs button')], dots = [...box.querySelectorAll('.ang__dots i')], lp = box.querySelector('.ang__loupe'), n = vs.length;
    let i = 0, acc = 0, lx = 0, lt = 0, v = 0, drag = false, raf = 0;
    const set = (k) => { i = ((k % n) + n) % n; imgs.forEach((im, j) => im.classList.toggle('on', j === i)); th.forEach((b, j) => b.classList.toggle('on', j === i)); dots.forEach((b, j) => b.classList.toggle('on', j === i)); box.querySelector('.ang__n').textContent = `${i + 1} / ${n}`; lp.style.backgroundImage = `url("${IMG(vs[i])}")`; };
    const STEP = 70, feed = (dx) => { if (n < 2) return; acc += dx; while (acc <= -STEP) { acc += STEP; set(i + 1); } while (acc >= STEP) { acc -= STEP; set(i - 1); } };
    box.addEventListener('pointerdown', (e) => { drag = true; cancelAnimationFrame(raf); lx = e.clientX; lt = performance.now(); v = 0; acc = 0; stage.classList.add('is-drag'); box.setPointerCapture(e.pointerId); });
    box.addEventListener('pointermove', (e) => { const r = box.getBoundingClientRect();
      lp.style.left = `${e.clientX - r.left}px`; lp.style.top = `${e.clientY - r.top}px`; lp.style.backgroundPosition = `${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`;
      if (!drag) return; const now = performance.now(), dx = e.clientX - lx; v = dx / Math.max(1, now - lt); lx = e.clientX; lt = now; feed(dx); });
    const end = () => { if (!drag) return; drag = false; stage.classList.remove('is-drag'); if (reduce) return;
      let last = performance.now(); const glide = (now) => { const dt = now - last; last = now; v *= Math.pow(.92, dt / 16); feed(v * dt); if (Math.abs(v) > .05 && cur === it) raf = requestAnimationFrame(glide); }; raf = requestAnimationFrame(glide); };
    box.addEventListener('pointerup', end); box.addEventListener('pointercancel', end);
    box.addEventListener('dblclick', () => like(true));
    stage.querySelector('.ang__thumbs')?.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { cancelAnimationFrame(raf); set(+b.dataset.a); } });
    set(0);
  }
  const like = (force) => { const b = pdp.querySelector('.pp__bar .like'); if (!b) return; const on = force || b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on);
    if (force) { const h = pdp.querySelector('.ang .post__heart'); h.classList.remove('go'); void h.offsetWidth; h.classList.add('go'); } };
  const setSaved = (on) => { pdp.querySelector('#pdpSave').setAttribute('aria-pressed', on); pdp.querySelector('#pdpSave span').textContent = on ? 'Gespeichert' : 'Speichern'; pdp.querySelector('.pp__bm').setAttribute('aria-pressed', on); };

  function open(it, from, push = true) { cur = it; opener = from && from.closest ? (from.closest('a,button') || null) : null; lenis && lenis.stop();
    render(it); pdp.hidden = false; pdp.scrollTop = 0; document.documentElement.classList.add('pdp-on'); count(pdp.querySelector('#pdpPrice'), it.price, money);
    const card = pdp.querySelector('.pp');
    if (!reduce) { const r = from && from.getBoundingClientRect ? from.getBoundingClientRect() : null, c = card.getBoundingClientRect();
      // la modale s'agrandit depuis l'élément cliqué
      if (r && r.width > 8 && r.bottom > 0 && r.top < innerHeight) gsap.fromTo(card, { x: r.left + r.width / 2 - (c.left + c.width / 2), y: r.top + r.height / 2 - (c.top + c.height / 2), scale: Math.max(.08, r.width / c.width), opacity: .4 }, { x: 0, y: 0, scale: 1, opacity: 1, duration: .6, ease: EASE, clearProps: 'transform,opacity' });
      else gsap.fromTo(card, { scale: .94, opacity: 0 }, { scale: 1, opacity: 1, duration: .45, ease: EASE, clearProps: 'transform,opacity' });
      gsap.fromTo(pdp.querySelector('.pdp__bg'), { opacity: 0 }, { opacity: 1, duration: .5 });
      gsap.fromTo(pdp.querySelectorAll('.pp__body>*,.pp__bar'), { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: .6, ease: EASE, stagger: .04, delay: .18, clearProps: 'transform,opacity' }); }
    pdp.querySelector('.pdp__back').focus({ preventScroll: true });
    if (push) history.pushState({ pdp: it.handle }, '', `#/p/${it.handle}`); }
  function close(pop = false) { if (!cur) return; cur = null; pdp.hidden = true; pdp.innerHTML = ''; document.documentElement.classList.remove('pdp-on');
    lenis && lenis.start(); if (!pop) history.pushState({}, '', location.pathname + location.search); opener && opener.isConnected && opener.focus({ preventScroll: true }); }
  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey) return; const a = e.target.closest('a[href]'); if (!a || a.dataset.ext !== undefined) return;
    const it = byUrl.get(a.getAttribute('href')); if (!it) return; e.preventDefault();
    if (a.closest('#drawer')) closeDrawer();
    if (cur) { close(true); } open(it, a.querySelector('img') || a);
  });
  addEventListener('popstate', () => { const m = location.hash.match(/^#\/p\/(.+)$/), it = m && all.get(m[1]); if (it) { if (cur !== it) open(it, null, false); } else close(true); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && cur && drawer.hidden && !document.querySelector('.sv:not([hidden])')) (history.state && history.state.pdp ? history.back() : close()); });
  pdp.addEventListener('click', (e) => {
    if (e.target.closest('.pdp__back') || e.target === pdp || e.target.classList.contains('pdp__bg')) return history.state && history.state.pdp ? history.back() : close();
    const sz = e.target.closest('.sz'); if (sz && !sz.disabled) { pdp.querySelectorAll('.sz').forEach((b) => { b.classList.toggle('is-on', b === sz); b.setAttribute('aria-checked', b === sz); }); return; }
    if (e.target.closest('#pdpAdd') && cur) return addToCart(cur);
    if (e.target.closest('#pdpSave, .pp__bm') && cur) return setSaved(ask(cur, false));
    if (e.target.closest('.pp__bar .like')) return like(false);
    const fo = e.target.closest('.pp__follow'); if (fo) { const on = fo.getAttribute('aria-pressed') !== 'true'; fo.setAttribute('aria-pressed', on); fo.textContent = on ? 'Gefolgt' : 'Folgen'; return; }
    if (e.target.closest('.pp__cmt')) { const d = pdp.querySelector('.pc'); d.open = true; d.querySelector('summary').focus(); return; }
    if (e.target.closest('.pp__share') && cur) { const url = location.href, note = pdp.querySelector('.pp__note'); (navigator.share ? navigator.share({ title: cur.title, url }) : navigator.clipboard.writeText(url)).then(() => { note.textContent = navigator.share ? '' : 'Link kopiert'; setTimeout(() => { note.textContent = ''; }, 1800); }).catch(() => {}); }
  });

  // ---------- Panier façon messagerie ----------
  const total = () => cart.reduce((s, c) => s + c.it.price * c.q, 0), qty = () => cart.reduce((s, c) => s + c.q, 0); let shown = 0;
  function addToCart(it, szArg, srcEl) { // le produit se détache et vole en arc vers le panier, qui rebondit
    const sz = szArg ?? (pdp.querySelector('.sz.is-on span')?.textContent || ''), src = (srcEl || pdp.querySelector('#pdpStage') || cartBtn).getBoundingClientRect(), dst = cartBtn.getBoundingClientRect();
    const done = () => { const ex = cart.find((c) => c.it === it && c.sz === sz); ex ? ex.q++ : cart.unshift({ it, sz, q: 1, fresh: true }); badge(); reduce || gsap.fromTo(cartBtn, { scale: 1 }, { keyframes: [{ scale: 1.35, duration: .16 }, { scale: .9, duration: .14 }, { scale: 1, duration: .5, ease: 'elastic.out(1,.4)' }] }); cur ? openDrawer() : drawCart(); }; // depuis la fiche, le panier s'ouvre sur l'article qui arrive
    if (reduce) return done();
    const f = document.createElement('img'); f.src = IMG(it.image); f.className = 'fly'; const s = Math.min(src.width, src.height, 260) * .5; Object.assign(f.style, { width: `${s}px`, height: `${s}px`, left: `${src.left + src.width / 2 - s / 2}px`, top: `${src.top + src.height / 2 - s / 2}px` }); document.body.append(f);
    const dx = dst.left + dst.width / 2 - (src.left + src.width / 2), dy = dst.top + dst.height / 2 - (src.top + src.height / 2);
    gsap.timeline({ onComplete: () => { f.remove(); done(); } }).to(f, { x: dx, duration: .8, ease: 'power1.in' }, 0).to(f, { y: dy, duration: .8, ease: 'back.in(1.6)' }, 0).to(f, { scale: .1, rotation: 14, duration: .8, ease: 'power2.in' }, 0).to(f, { opacity: 0, duration: .15 }, .66);
  }
  const badge = () => { const n = document.getElementById('cartN'); n.hidden = !cart.length; n.textContent = qty(); };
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
  return { addToCart, kind };
}
