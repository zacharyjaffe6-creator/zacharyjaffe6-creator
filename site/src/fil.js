// Refonte A, passe 22 : les vêtements sont sur de vrais cintres, à une tringle chromée, défilement horizontal épinglé, mise en avant sur place (Flip)
import mul from './multiply.json'; // passe 16A : photo d'origine en multiply quand le détourage échoue au contrôle
import gsap from 'gsap';
import { Flip } from 'gsap/Flip';
import { arcGeom, ARC } from './arc.js';
import { initStories } from './stories.js';
import { loadCatalogue } from './catalogue.js';
gsap.registerPlugin(Flip);

const SAG = 0; // passe 22 : une tringle chromée, bien droite

export function initFil({ shop, IMG, money, esc, reduce, lenis, cart }) {
  const sec = document.getElementById('fil');
  if (!sec) return { update() {} };
  const all = Object.values(shop).flatMap((v) => (Array.isArray(v) ? v : [v])).filter(Boolean);
  const seen = new Map();
  all.forEach((it) => { if (it.category === 'vetements' && !seen.has(it.handle)) seen.set(it.handle, it); });
  const items = [...seen.values()];
  const cut = (it) => IMG(`img/c/${mul.includes(it.handle) ? 'm' : 'k'}/${it.handle}.webp`); // passe 16B : toutes les pièces, premières comprises, viennent du lot BiRefNet contrôlé (scripts/integre-birefnet.py)
  const q = (s) => sec.querySelector(s);
  const list = q('#filItems'), stage = q('#filStage'), cap = q('#filCaption'), bar = q('#filBar'), wire = q('#filWire'), focus = q('#filFocus'), spot = q('#filSpot'), info = q('#filInfo');

  const kcut = (it) => (IMG(`img/c/${mul.includes(it.handle) ? 'm' : 'k'}/${it.handle}.webp`)); // mêmes détourages et même taille que le reste de la corde
  list.innerHTML = items.map((it, i) => `<li class="cat" tabindex="0" role="button" data-i="${i}" aria-label="${esc(it.title)}, ${money(it.price)}"><div class="h"><img class="hng" src="${IMG('img/chrom/buegel.webp')}" alt="" draggable="false"><span class="tag">${money(it.price)}</span><span class="g"><img src="${kcut(it)}" alt="${esc(it.title)}" loading="eager" decoding="sync" fetchpriority="${i < 8 ? 'high' : 'auto'}" draggable="false" /></span></div></li>`).join('');
  list.querySelectorAll('img').forEach((im) => { im.decode && im.decode().catch(() => {}); }); // toutes les images de la corde sont décodées avant d'entrer dans l'écran
  const lis = [...list.children], sw = lis.map(() => ({ a: 0, v: 0 }));
  let K = 1, vw = 0, m = 0, travel = 0, mobile = false, lastX = 0, open = null, off = [], T = 0, lastT = -1, geo = null;
  const sticky = q('.fil__sticky'), morphEl = q('#filMorph'), morphPath = morphEl.querySelector('path'), first = q('#filFirst'), firstStr = first.querySelector('i'), firstIt = all.find((it) => it.category === 'sneakers');
  first.querySelector('img').src = cut(firstIt);

  function measure() {
    vw = innerWidth; mobile = vw < 760; m = Math.max(vw * 0.04, 20);
    sec.classList.toggle('is-mobile', mobile);
    travel = Math.max(0, list.offsetWidth - vw); K = lis.length > 20 ? Math.max(1, travel / lis.length / 120) : 1; // passe 15A : environ 120 px de scroll par pièce
    T = reduce ? 0 : innerHeight * 0.9; // course du fil qui se détend puis dessine l'arc
    sec.style.height = `${innerHeight + (mobile ? 0 : travel / K) + T}px`;
    const w = sticky.clientWidth, h = sticky.clientHeight;
    geo = { w, h, y0: stage.offsetTop + 10, ...arcGeom(w, h) }; morphEl.setAttribute('viewBox', `0 0 ${w} ${h}`); lastT = -1;
    off = lis.map((li) => li.offsetLeft + li.offsetWidth / 2);
    wire.setAttribute('viewBox', `0 0 ${vw} 60`);
    wire.querySelector('path').setAttribute('d', `M${m} 10 Q${vw / 2} ${10 + SAG * 2} ${vw - m} 10`);
  }
  lis.forEach((li) => {
    const im = li.querySelector('.g img');
    const fit = () => { li.classList.toggle('tall', im.naturalHeight / im.naturalWidth > 1.25); measure(); };
    im.complete && im.naturalWidth ? fit() : im.addEventListener('load', fit, { once: true });
  });
  addEventListener('resize', measure); measure();

  function update() {
    if (!vw) return;
    let x;
    if (mobile) x = -stage.scrollLeft;
    else {
      const p = travel ? Math.min(1, Math.max(0, -sec.getBoundingClientRect().top / (travel / K))) : 0;
      x = -p * travel; list.style.transform = `translate3d(${x.toFixed(1)}px,0,0)`;
    }
    const t = T ? Math.min(1, Math.max(0, (-sec.getBoundingClientRect().top - (mobile ? 0 : travel / K)) / T)) : 0;
    if (t !== lastT) { lastT = t; morph(t); }
    bar.style.transform = `scaleX(${(0.12 + 0.88 * (travel ? -x / travel : 0)).toFixed(3)})`;
    sec.classList.toggle('is-far', -x > 60); // le mur d'images s'efface dès que la corde avance
    const vel = x - lastX; lastX = x;
    const target = reduce || open ? 0 : Math.max(-13, Math.min(13, vel * 0.45)); // le fil entraîne les pièces, elles retombent en oscillant
    const span = vw - 2 * m;
    for (let i = 0; i < lis.length; i++) {
      const px = off[i] + x, li = lis[i];
      if (li._lazy) { const im = li._im; // corde virtualisée : seules les pièces proches de l'écran ont leur image (chargée et décodée une largeur d'écran à l'avance)
        if (px > -vw * 1.2 && px < vw * 2.4) { if (!im.src) { im.src = im.dataset.src; im.decode && im.decode().catch(() => {}); } } else if (im.src && (px < -vw * 4 || px > vw * 5) && !(open && open.li === li)) im.removeAttribute('src'); }
      if (px < -500 || px > vw + 500) continue;
      const s = sw[i];
      s.v += (target - s.a) * (0.05 + (i % 3) * 0.008) - s.v * 0.11; s.a += s.v;
      const t = Math.min(1, Math.max(0, (off[i] + x - m) / span));
      lis[i].firstChild.style.transform = `translateY(${(SAG * 4 * t * (1 - t)).toFixed(1)}px) rotate(${reduce ? 0 : s.a.toFixed(2)}deg)`;
    }
  }

  function morph(t) { // le fil se détend, plonge, puis remonte en dessinant l'arc des sneakers ; la première paire s'y décroche
    sec.classList.toggle('is-morph', t > 0); sec.style.setProperty('--t', t.toFixed(3));
    if (!t || !geo) { first.style.opacity = 0; return; }
    const e = t * t * (3 - 2 * t), R = Math.PI / 180, N = 48, sA = (ARC.ACT - ARC.A0) / (ARC.A1 - ARC.A0); let d = '', px = 0, py = 0;
    for (let i = 0; i <= N; i++) {
      const s = i / N, lx = m + s * (geo.w - 2 * m), ly = geo.y0 + 4 * SAG * s * (1 - s), a = (ARC.A0 + s * (ARC.A1 - ARC.A0)) * R;
      const x = lx + (geo.cx + geo.R * Math.cos(a) - lx) * e, y = ly + (geo.cy + geo.R * Math.sin(a) - ly) * e + Math.sin(Math.PI * s) * geo.h * 0.2 * Math.sin(Math.PI * t);
      d += `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`;
      if (Math.abs(s - sA) <= 0.5 / N) { px = x; py = y; }
    }
    morphPath.setAttribute('d', d); morphPath.style.strokeOpacity = (0.55 - 0.46 * e).toFixed(3);
    const e2 = Math.min(1, Math.max(0, (t - 0.55) / 0.45)), drop = e2 * e2 * (3 - 2 * e2), sc = 0.45 + 0.55 * drop, hang = (1 - drop) * 54, ih = first.offsetHeight;
    first.style.opacity = Math.min(1, Math.max(0, (t - 0.3) * 4)).toFixed(3);
    first.style.transform = `translate(${px.toFixed(1)}px,${(py + (1 - drop) * (54 + ih * sc / 2)).toFixed(1)}px) translate(-50%,-50%) scale(${sc.toFixed(3)})`;
    firstStr.style.height = `${(hang / sc).toFixed(1)}px`; firstStr.style.opacity = 1 - drop;
  }

  // arrêt doux : quand le scroll s'arrête, la pièce la plus proche du centre s'y pose
  if (lenis && !reduce) { let tS = 0; const idle = () => { clearTimeout(tS); tS = setTimeout(() => { if (mobile || open || lis.length < 20 || lenis.isStopped) return; const top = -sec.getBoundingClientRect().top; if (top < 40 || top > travel / K - 40) return; const c = top * K + vw / 2; let b = 0, bd = 1e9; for (let i = 0; i < off.length; i++) { const d = Math.abs(off[i] - c); if (d < bd) { bd = d; b = i; } } const y = sec.offsetTop + (off[b] - vw / 2) / K, d = Math.abs(y - scrollY); if (d > 1.5 && d < 200) lenis.scrollTo(y, { duration: 0.45, easing: (t) => 1 - Math.pow(1 - t, 3) }); }, 220); }; lenis.on('scroll', idle); addEventListener('scroll', idle, { passive: true }); }
  // tous les vêtements du catalogue rejoignent la corde (sans doublon)
  loadCatalogue(IMG).then((cat) => { const have = new Set(items.map((x) => x.handle)), more = cat.filter((x) => x.category === 'vetements' && !have.has(x.handle)); if (!more.length) return; const n0 = items.length;
    list.insertAdjacentHTML('beforeend', more.map((it, k) => `<li class="cat" tabindex="0" role="button" data-i="${n0 + k}" aria-label="${esc(it.title)}, ${money(it.price)}"><div class="h"><img class="hng" src="${IMG('img/chrom/buegel.webp')}" alt="" draggable="false"><span class="tag">${money(it.price)}</span><span class="g"><img data-src="${IMG(`img/c/${mul.includes(it.handle) ? 'm' : 'k'}/${it.handle}.webp`)}" alt="${esc(it.title)}" decoding="async" draggable="false" /></span></div></li>`).join(''));
    items.push(...more); [...list.children].slice(n0).forEach((li) => { li._lazy = true; li._im = li.querySelector('.g img'); lis.push(li); sw.push({ a: 0, v: 0 }); });
    measure(); lenis && lenis.resize && lenis.resize(); dispatchEvent(new Event('resize')); });

  const hot = (li) => {
    if (!li || open) return cap.classList.remove('on');
    const it = items[+li.dataset.i];
    cap.innerHTML = `<b>${esc(it.title)}</b><span>${money(it.price)}</span>`; cap.classList.add('on');
  };
  list.addEventListener('pointerover', (e) => { if (e.pointerType !== 'touch') hot(e.target.closest('li')); });
  list.addEventListener('pointerleave', () => hot(null));
  list.addEventListener('focusin', (e) => hot(e.target.closest('li')));
  list.addEventListener('focusout', () => hot(null));

  function show(li) {
    if (open || !li) return;
    const i = +li.dataset.i, it = items[i], im = li.querySelector('.g img');
    const sizes = (it.options && Object.values(it.options)[0]) || [], av = new Set(it.sizes_available || []), first = sizes.find((s) => av.has(s));
    info.innerHTML = `<p class="fil__n">${String(i + 1).padStart(2, '0')} / ${items.length}</p><p class="fil__cat">${esc(it.type)}</p><h2 class="fil__name">${esc(it.title)}</h2><p class="fil__price">${money(it.price)}</p>`
      + `<p class="fil__desc">Von ${esc(it.vendor)}. Verfügbare Grössen sind unten wählbar.</p>`
      + (it.image2 ? `<div class="fil__views" role="tablist"><button class="is-on" data-v="0">Front</button><button data-v="1">Back</button></div>` : '')
      + (sizes.length ? `<div class="fil__sizes" role="radiogroup" aria-label="Grösse">${sizes.map((s) => `<button class="fsz${s === first ? ' is-on' : ''}" role="radio" aria-checked="${s === first}"${av.has(s) ? '' : ' disabled'}>${esc(s)}</button>`).join('')}</div>` : '')
      + `<button class="fil__add" id="filAdd">In den Warenkorb</button><a class="fil__link" href="${it.url}">Produktseite ansehen</a>`;
    open = { li, im, it };
    const st = reduce || mobile ? null : Flip.getState(im);
    cap.classList.remove('on'); sec.classList.add('is-open'); li.classList.add('is-sel'); focus.hidden = false; spot.append(im);
    if (st) Flip.from(st, { duration: 0.9, ease: 'power3.inOut', absolute: true });
    if (!reduce) gsap.fromTo([...info.children, q('#filX')], { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.6, stagger: 0.05, delay: 0.3, ease: 'power3.out' });
    lenis && lenis.stop();
    q('#filX').focus({ preventScroll: true });
  }
  function hide(instant) {
    if (!open) return;
    const { li, im } = open, st = reduce || mobile || instant ? null : Flip.getState(im);
    li.querySelector('.g').append(im); sec.classList.remove('is-open'); focus.hidden = true; open = null;
    lenis && lenis.start();
    const end = () => li.classList.remove('is-sel');
    if (st) Flip.from(st, { duration: 0.8, ease: 'power3.inOut', absolute: true, onComplete: () => { end(); sw[+li.dataset.i].v += 1.1; } }); else end();
    li.focus({ preventScroll: true });
  }
  list.addEventListener('click', (e) => show(e.target.closest('li')));
  list.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); show(e.target.closest('li')); } });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && open) hide(); });
  focus.addEventListener('click', (e) => {
    if (e.target.closest('#filX')) return hide();
    const sz = e.target.closest('.fsz');
    if (sz) return info.querySelectorAll('.fsz').forEach((b) => { b.classList.toggle('is-on', b === sz); b.setAttribute('aria-checked', b === sz); });
    if (e.target.closest('#filAdd') && open && cart) return cart.addToCart(open.it, info.querySelector('.fsz.is-on')?.textContent || '', spot);
    if (e.target.closest('.fil__link')) hide(true); // la fiche existante prend le relais
  });

  // Barre de stories : une pastille par rayon
  const bar2 = q('#stories');
  const find = (re) => all.find((x) => re.test(x.title)) || shop.accessories[0];
  const st = [['Neuheiten', '#feed', shop.arrivals[0]], ['Kleidung', '#fil', items[0]], ['Sneakers', '#arc-sneakers', shop.pin[0]], ['Caps & Beanies', '#arc-caps', shop.caps[0]],
    ['Rugs', '#arc-rugs', find(/rug|teppich/i)], ['Accessoires', '#arc-acc', shop.accessories[0]], ['Über uns', 'seite.html#/uber-uns', null]];
  const notes = { 0: 'Neue Drops', 2: 'Restock!' }; // petites notes au-dessus de certains ronds (démonstration)
  bar2.innerHTML = st.map(([l, h, it], i) => `<a class="story${i === 0 ? ' story--new' : ''}" href="${h}" role="button" aria-label="Story ${l} öffnen">${notes[i] ? `<span class="story__note">${notes[i]}</span>` : ''}<span class="story__ring"><span class="story__th">${it ? `<img src="${cut(it)}" alt="" loading="lazy" />` : '<b>SN</b>'}</span></span><span class="story__l">${l}</span></a>`).join('');
  const uniq = (l) => [...new Map(l.filter(Boolean).map((x) => [x.handle, x])).values()];
  const pool = [shop.arrivals, items, shop.pin, shop.caps, all.filter((x) => /rug|teppich/i.test(x.title)), shop.accessories.filter((x) => !/rug|teppich/i.test(x.title))];
  const pink = all.find((x) => /supraw-pink/.test(x.handle)), maple = all.find((x) => /supraw-maple/.test(x.handle));
  const groups = st.map(([label, href, it], i) => {
    const slides = pool[i] ? uniq(pool[i]).slice(0, 3).map((x) => ({ it: x })) : [{ text: 'SN Zürich. Sneakers, Kleidung und Caps an der Münstergasse.' }];
    if (i === 0 && slides[1]) slides[1].kind = 'count';
    if (i === 2 && pink && maple) slides.push({ it: pink, kind: 'poll', opts: ['Pink', 'Maple'] });
    return { label, href, thumb: it, slides };
  });
  const goTo = (h) => { const el = document.querySelector(h); if (!el || el === sec) return; lenis ? lenis.scrollTo(el, { duration: reduce ? 0 : 1.4 }) : el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); };
  const sv = initStories({ bar: bar2, groups, img: cut, photo: (it) => IMG(it.image), money, esc, reduce, lenis, goTo });
  bar2.addEventListener('click', (e) => { const a = e.target.closest('.story'); if (!a || a.classList.contains('is-loading') || a.getAttribute('href')[0] !== '#') return; e.preventDefault();
    if (reduce) return sv.open([...bar2.children].indexOf(a), a); a.classList.add('is-loading'); setTimeout(() => { a.classList.remove('is-loading'); sv.open([...bar2.children].indexOf(a), a); }, 260); }); // anneau de chargement qui tourne
  const showByHandle = (h) => { // appelé par les étiquettes produit du feed
    const i = items.findIndex((x) => x.handle === h); if (i < 0) return false;
    if (mobile) stage.scrollLeft = off[i] - vw / 2;
    const y = sec.offsetTop + (mobile ? 0 : Math.min(travel, Math.max(0, off[i] - vw / 2)));
    lenis ? lenis.scrollTo(y, { immediate: true, force: true }) : scrollTo(0, y);
    setTimeout(() => show(lis[i]), 120); return true;
  };
  return { update, measure, showByHandle, openStory: (label, from) => { const i = st.findIndex((x) => x[0] === label); if (i >= 0) sv.open(i, from); } };
}
