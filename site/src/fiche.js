// Passe 13 — fiche produit immersive (vitrine en relief), transition d'élément partagé, panier animé.
import gsap from 'gsap';
import vues from './vues.json';
export function initFiche({ shop, IMG, money, esc, reduce, lenis }) {
  const all = new Map(); const add = (it) => { if (it && it.handle && it.image && !all.has(it.handle)) all.set(it.handle, it); };
  Object.values(shop).forEach((v) => (Array.isArray(v) ? v.forEach(add) : add(v)));
  const byUrl = new Map([...all.values()].map((it) => [it.url, it]));
  const base = (it) => it.image.split('/').pop().replace(/\.\w+$/, ''), cutSrc = (it) => IMG(`img/derive/${base(it)}.webp`);
  const EASE = 'expo.out', cartBtn = document.querySelector('.header__r .icon[aria-label="Panier"]');
  cartBtn.insertAdjacentHTML('beforeend', '<span class="cart__n" id="cartN" hidden>0</span>');
  document.body.insertAdjacentHTML('beforeend', `<section class="pdp" id="pdp" hidden aria-label="Produkt" data-lenis-prevent></section>
    <aside class="drawer" id="drawer" aria-label="Warenkorb" hidden><div class="drawer__panel"><header><p class="eyebrow">Warenkorb</p><button type="button" class="drawer__x" aria-label="Schliessen">×</button></header><ul class="drawer__list"></ul><p class="drawer__total"><span>Total</span><b id="drawerTotal">${money(0)}</b></p></div></aside>`);
  const pdp = document.getElementById('pdp'), drawer = document.getElementById('drawer'); let cur = null, dispose = null; const cart = [];
  const count = (el, to, fmt) => { const o = { v: 0 }; reduce ? (el.textContent = fmt(to)) : gsap.to(o, { v: to, duration: 1.1, ease: EASE, onUpdate: () => { el.textContent = fmt(o.v); } }); };
  const tint = (img) => { try { const c = document.createElement('canvas'); c.width = c.height = 24; const g = c.getContext('2d'); g.drawImage(img, 0, 0, 24, 24); const d = g.getImageData(0, 0, 24, 24).data; let r = 0, gg = 0, b = 0, n = 0;
    for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 200) { r += d[i]; gg += d[i + 1]; b += d[i + 2]; n++; } if (!n) return; r /= n; gg /= n; b /= n;
    const mx = Math.max(r, gg, b), mn = Math.min(r, gg, b), dl = mx - mn; let h = 0; if (dl > 1) h = mx === r ? ((gg - b) / dl) % 6 : mx === gg ? (b - r) / dl + 2 : (r - gg) / dl + 4; h = Math.round(h * 60 + 360) % 360;
    const s = Math.min(46, Math.round((dl / 255) * 120)); pdp.style.setProperty('--c1', `hsl(${h} ${s}% 91%)`); pdp.style.setProperty('--c2', `hsl(${h} ${Math.round(s * .9)}% 76%)`); pdp.style.setProperty('--c3', `hsl(${h} ${Math.round(s * .7)}% 62%)`); } catch (e) {} };
  function render(it) {
    const [l1, l2] = it.title.split(' – '), sizes = it.options['Grösse'] || it.options['Größe'] || it.sizes_available || [];
    const sim = [...all.values()].filter((x) => x.handle !== it.handle && x.category === it.category).slice(0, 4);
    pdp.innerHTML = `<div class="pdp__bg"></div><button class="pdp__back underlined" type="button">← Zurück</button>
      <div class="pdp__top"><div class="pdp__stage" id="pdpStage"><span class="pdp__halo"></span><img class="pdp__img" src="${cutSrc(it)}" alt="${esc(it.title)}" draggable="false" /><img class="pdp__refl" src="${cutSrc(it)}" alt="" aria-hidden="true" /><span class="pdp__floor"></span><p class="pdp__hint">Ziehen zum Drehen</p></div>
      <div class="pdp__info"><p class="eyebrow">${esc(it.vendor || '')}</p><h1 class="pdp__name"><span class="ln"><span>${esc(l1)}</span></span>${l2 ? `<span class="ln"><span>${esc(l2)}</span></span>` : ''}</h1>
        <p class="pdp__price" id="pdpPrice">${money(0)}</p>
        <div class="pdp__sizes" role="radiogroup" aria-label="Grösse">${sizes.map((z) => `<button type="button" role="radio" aria-checked="false" class="sz${it.sizes_available.includes(z) ? '' : ' is-out'}" ${it.sizes_available.includes(z) ? '' : 'disabled'}><span>${esc(String(z).replace(/^EU\s*/, ''))}</span></button>`).join('')}</div>
        <button class="pdp__add" id="pdpAdd" type="button"><span>In den Warenkorb</span></button>
        <a class="underlined pdp__ext" href="${it.url}" target="_blank" rel="noopener" data-ext>Im Shop ansehen</a></div></div>
      ${it.image2 ? `<div class="pdp__gal"><div class="pdp__view rvm"><img src="${IMG(it.image2)}" alt="${esc(it.title)} – zweite Ansicht" loading="lazy" /></div><div class="pdp__view rvm"><img src="${IMG(it.image)}" alt="${esc(it.title)}" loading="lazy" /></div></div>` : ''}
      ${sim.length ? `<div class="pdp__sim"><p class="eyebrow">Ähnliche Produkte</p><div class="pdp__cards">${sim.map((x) => `<a class="card pcard" href="${x.url}"><div class="card__img"><img src="${IMG(x.image)}" alt="${esc(x.title)}" loading="lazy" draggable="false" /></div><p class="card__name">${esc(x.title)}</p><p class="price">${money(x.price)}</p></a>`).join('')}</div></div>` : ''}`;
    const img = pdp.querySelector('.pdp__img'); img.addEventListener('error', () => { img.src = IMG(it.image); pdp.querySelector('.pdp__refl').remove(); }, { once: true });
    img.complete && img.naturalWidth ? tint(img) : img.addEventListener('load', () => tint(img), { once: true });
  }
  function enter(it) { // même langue de mouvement partout : expo.out, vagues de 60 ms
    count(pdp.querySelector('#pdpPrice'), it.price, money);
    if (!reduce) { gsap.fromTo(pdp.querySelectorAll('.pdp__name .ln>span'), { yPercent: 110 }, { yPercent: 0, duration: 1.1, ease: EASE, stagger: .09, delay: .15 });
      gsap.fromTo(pdp.querySelectorAll('.sz'), { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: .7, ease: EASE, stagger: .04, delay: .35, clearProps: 'transform' });
      gsap.fromTo(pdp.querySelectorAll('.pdp__info .eyebrow,.pdp__price,.pdp__add,.pdp__ext'), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: .8, ease: EASE, stagger: .06, delay: .25 }); }
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && e.target.classList.add('in')), { root: pdp, threshold: .2 }); pdp.querySelectorAll('.rvm,.pcard').forEach((e) => io.observe(e));
    const stage = pdp.querySelector('#pdpStage'), img = pdp.querySelector('.pdp__img');
    const vs = vues[it.handle];
    if (vs && vs.length > 1) return angles(stage, vs, it); // plusieurs vues : viewer multi-angles ; sinon relief
    import('./fiche3d.js').then((m) => m.mountRelief(stage, { map: cutSrc(it), depth: IMG(`img/derive/${base(it)}-d.jpg`), reduce })).then((d) => { if (cur !== it) return d(); dispose = d; img.classList.add('is-3d'); }).catch(() => {});
  }
  // Viewer multi-angles : glisser = changer d'angle (fondu, inertie), vignettes, loupe au survol.
  function angles(stage, vs, it) {
    stage.classList.add('has-angles');
    stage.insertAdjacentHTML('beforeend', `<div class="ang" aria-roledescription="Ansichten">${vs.map((v, i) => `<img src="${IMG(v)}" alt="${esc(it.title)} – Ansicht ${i + 1}" draggable="false" class="${i ? '' : 'on'}" ${i ? 'loading="lazy"' : ''} />`).join('')}<span class="ang__loupe"></span><span class="ang__n">1 / ${vs.length}</span></div>
      <div class="ang__thumbs">${vs.map((v, i) => `<button type="button" class="${i ? '' : 'on'}" data-a="${i}" aria-label="Ansicht ${i + 1}"><img src="${IMG(v)}" alt="" loading="lazy" /></button>`).join('')}</div>`);
    const box = stage.querySelector('.ang'), imgs = [...box.querySelectorAll('img')], th = [...stage.querySelectorAll('.ang__thumbs button')], lp = box.querySelector('.ang__loupe'), n = vs.length;
    let i = 0, acc = 0, sx = 0, lx = 0, lt = 0, v = 0, drag = false, raf = 0;
    const set = (k) => { i = ((k % n) + n) % n; imgs.forEach((im, j) => im.classList.toggle('on', j === i)); th.forEach((b, j) => b.classList.toggle('on', j === i)); box.querySelector('.ang__n').textContent = `${i + 1} / ${n}`; lp.style.backgroundImage = `url("${IMG(vs[i])}")`; };
    const STEP = 70, feed = (dx) => { acc += dx; while (acc <= -STEP) { acc += STEP; set(i + 1); } while (acc >= STEP) { acc -= STEP; set(i - 1); } };
    box.addEventListener('pointerdown', (e) => { drag = true; cancelAnimationFrame(raf); sx = lx = e.clientX; lt = performance.now(); v = 0; acc = 0; stage.classList.add('is-drag'); box.setPointerCapture(e.pointerId); });
    box.addEventListener('pointermove', (e) => { const r = box.getBoundingClientRect();
      lp.style.left = `${e.clientX - r.left}px`; lp.style.top = `${e.clientY - r.top}px`; lp.style.backgroundPosition = `${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`;
      if (!drag) return; const now = performance.now(), dx = e.clientX - lx; v = dx / Math.max(1, now - lt); lx = e.clientX; lt = now; feed(dx); });
    const end = () => { if (!drag) return; drag = false; stage.classList.remove('is-drag'); if (reduce) return;
      let last = performance.now(); const glide = (now) => { const dt = now - last; last = now; v *= Math.pow(.92, dt / 16); feed(v * dt); if (Math.abs(v) > .05 && cur === it) raf = requestAnimationFrame(glide); }; raf = requestAnimationFrame(glide); };
    box.addEventListener('pointerup', end); box.addEventListener('pointercancel', end);
    stage.querySelector('.ang__thumbs').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { cancelAnimationFrame(raf); set(+b.dataset.a); } });
    set(0);
  }
  const swap = (fn, el) => { if (!document.startViewTransition || reduce) return fn(); if (el) el.style.viewTransitionName = 'product'; const t = document.startViewTransition(() => { if (el) el.style.viewTransitionName = ''; fn(); }); return t; };
  function open(it, from, push = true) { cur = it; lenis && lenis.stop();
    swap(() => { render(it); pdp.hidden = false; pdp.scrollTop = 0; document.documentElement.classList.add('pdp-on'); enter(it); }, from);
    if (push) history.pushState({ pdp: it.handle }, '', `#/p/${it.handle}`); }
  function close(pop = false) { if (!cur) return; const it = cur; cur = null; dispose && dispose(); dispose = null; pdp.querySelector('.pdp__img')?.classList.remove('is-3d');
    const back = [...document.querySelectorAll(`a.card[href="${it.url}"] img`)].find((i) => { const r = i.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth; });
    if (document.startViewTransition && !reduce) { document.startViewTransition(() => { pdp.hidden = true; pdp.innerHTML = ''; document.documentElement.classList.remove('pdp-on'); if (back) back.style.viewTransitionName = 'product'; }).finished.finally(() => { if (back) back.style.viewTransitionName = ''; }); }
    else { pdp.hidden = true; pdp.innerHTML = ''; document.documentElement.classList.remove('pdp-on'); }
    lenis && lenis.start(); if (!pop) history.pushState({}, '', location.pathname + location.search); }
  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey) return; const a = e.target.closest('a[href]'); if (!a || a.dataset.ext !== undefined) return;
    const it = byUrl.get(a.getAttribute('href')); if (!it) return; e.preventDefault();
    if (cur) { close(true); } open(it, a.querySelector('img'));
  });
  addEventListener('popstate', () => { const m = location.hash.match(/^#\/p\/(.+)$/), it = m && all.get(m[1]); if (it) { if (cur !== it) open(it, null, false); } else close(true); });
  pdp.addEventListener('click', (e) => {
    if (e.target.closest('.pdp__back')) return history.state && history.state.pdp ? history.back() : close();
    const sz = e.target.closest('.sz'); if (sz && !sz.disabled) { pdp.querySelectorAll('.sz').forEach((b) => { b.classList.toggle('is-on', b === sz); b.setAttribute('aria-checked', b === sz); }); return; }
    if (e.target.closest('#pdpAdd') && cur) addToCart(cur);
  });
  if (!reduce) pdp.addEventListener('pointermove', (e) => { const c = e.target.closest('.pcard'); pdp.querySelectorAll('.pcard .card__img').forEach((im) => { if (!c || im.parentNode !== c) { im.style.transform = ''; im.style.setProperty('--gx', '-130%'); } }); if (!c || e.pointerType === 'touch') return;
    const im = c.querySelector('.card__img'), r = im.getBoundingClientRect(), px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5;
    im.style.transform = `perspective(900px) rotateY(${(px * 10).toFixed(2)}deg) rotateX(${(-py * 8).toFixed(2)}deg) translateZ(10px)`; im.style.setProperty('--gx', `${(px * 160).toFixed(0)}%`); im.style.setProperty('--sx', `${(-px * 22).toFixed(1)}px`); im.style.setProperty('--sy', `${(18 - py * 16).toFixed(1)}px`); });
  function addToCart(it, szArg, srcEl) { // le produit se détache et vole en arc vers le panier, qui rebondit
    const sz = szArg ?? (pdp.querySelector('.sz.is-on span')?.textContent || ''), src = (srcEl || pdp.querySelector('#pdpStage')).getBoundingClientRect(), dst = cartBtn.getBoundingClientRect();
    const done = () => { cart.push({ it, sz }); const n = document.getElementById('cartN'); n.hidden = false; n.textContent = cart.length; reduce || gsap.fromTo(cartBtn, { scale: 1 }, { keyframes: [{ scale: 1.35, duration: .16 }, { scale: .9, duration: .14 }, { scale: 1, duration: .5, ease: 'elastic.out(1,.4)' }] }); drawCart(); };
    if (reduce) return done();
    const f = document.createElement('img'); f.src = cutSrc(it); f.className = 'fly'; const s = Math.min(src.width, src.height) * .5; Object.assign(f.style, { width: `${s}px`, left: `${src.left + src.width / 2 - s / 2}px`, top: `${src.top + src.height / 2 - s / 2}px` }); document.body.append(f);
    const dx = dst.left + dst.width / 2 - (src.left + src.width / 2), dy = dst.top + dst.height / 2 - (src.top + src.height / 2);
    gsap.timeline({ onComplete: () => { f.remove(); done(); } }).to(f, { x: dx, duration: .85, ease: 'power1.in' }, 0).to(f, { y: dy, duration: .85, ease: 'back.in(1.6)' }, 0).to(f, { scale: .08, rotation: 18, duration: .85, ease: 'power2.in' }, 0).to(f, { opacity: 0, duration: .15 }, .7);
  }
  function drawCart() { drawer.querySelector('.drawer__list').innerHTML = cart.length ? cart.map((c) => `<li><span class="drawer__th"><img src="${cutSrc(c.it)}" alt="" /></span><span><b>${esc(c.it.title)}</b><small>${c.sz ? 'Grösse ' + esc(c.sz) + ' · ' : ''}${money(c.it.price)}</small></span></li>`).join('') : '<li class="drawer__empty">Dein Warenkorb ist leer.</li>';
    count(document.getElementById('drawerTotal'), cart.reduce((s, c) => s + c.it.price, 0), money); }
  cartBtn.addEventListener('click', () => { drawCart(); drawer.hidden = false; requestAnimationFrame(() => drawer.classList.add('on')); reduce || gsap.fromTo(drawer.querySelectorAll('.drawer__list li'), { opacity: 0, x: 30 }, { opacity: 1, x: 0, duration: .7, ease: EASE, stagger: .06, delay: .15 }); });
  drawer.addEventListener('click', (e) => { if (e.target === drawer || e.target.closest('.drawer__x')) { drawer.classList.remove('on'); setTimeout(() => { drawer.hidden = true; }, 600); } });
  const m0 = location.hash.match(/^#\/p\/(.+)$/); if (m0 && all.get(m0[1])) open(all.get(m0[1]), null, false);
  return { addToCart };
}
