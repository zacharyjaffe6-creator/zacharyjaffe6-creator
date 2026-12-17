// Refonte A, passe 22 : les vêtements sont sur de vrais cintres, à une tringle chromée, défilement horizontal épinglé, mise en avant sur place (Flip)
import mul from './multiply.json'; // passe 16A : photo d'origine en multiply quand le détourage échoue au contrôle
import gsap from 'gsap';
import { arcGeom, ARC } from './arc.js';
import { initStories } from './stories.js';
import { haengen } from './buegel.js';
import { loadCatalogue } from './catalogue.js';
import { initWind } from './wind.js';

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
  const list = q('#filItems'), stage = q('#filStage'), cap = q('#filCaption'), bar = q('#filBar'), wire = q('#filWire');

  const kcut = (it) => (IMG(`img/c/${mul.includes(it.handle) ? 'm' : 'k'}/${it.handle}.webp`)); // mêmes détourages et même taille que le reste de la corde
  list.innerHTML = items.map((it, i) => `<li class="cat" tabindex="0" role="button" data-i="${i}" aria-label="${esc(it.title)}, ${money(it.price)}"><div class="h">${haengen(it.handle, `<img class="kl" src="${kcut(it)}" alt="${esc(it.title)}" loading="eager" decoding="sync" fetchpriority="${i < 8 ? 'high' : 'auto'}" draggable="false" />`, IMG)}<span class="tag">${money(it.price)}</span></div></li>`).join('');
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
    geo = { w, h, y0: stage.offsetTop + 12, ...arcGeom(w, h) }; morphEl.setAttribute('viewBox', `0 0 ${w} ${h}`); lastT = -1;
    off = lis.map((li) => li.offsetLeft + li.offsetWidth / 2);
    wire.setAttribute('viewBox', `0 0 ${vw} 60`);
    wire.querySelector('path').setAttribute('d', `M${m} 10 Q${vw / 2} ${10 + SAG * 2} ${vw - m} 10`);
  }
  lis.forEach((li) => {
    const im = li.querySelector('.kl');
    const fit = () => { li.classList.toggle('tall', im.naturalHeight / im.naturalWidth > 1.25); measure(); };
    im.complete && im.naturalWidth ? fit() : im.addEventListener('load', fit, { once: true });
  });
  addEventListener('resize', () => { lis.forEach((l) => { l._m = null; }); measure(); }); measure();

  // ---------- l'entrée : la tringle file de gauche à droite, chargée ; les vêtements traînent derrière, puis le vent retombe
  const EIN = 2900; let t0 = 0, ein = reduce ? 1 : 0, einX = 0, zeit = 0, tl = 0, boe = 2.4, boeX = -400, staerke = 1, hov = -1; const wire0 = wire; const wind = reduce ? null : initWind({ stage, IMG });
  list.addEventListener('pointerover', (e) => { const l = e.target.closest('li'); hov = l && e.pointerType === 'mouse' ? +l.dataset.i : -1; }); list.addEventListener('pointerleave', () => { hov = -1; });
  function update() {
    if (!vw) return;
    const now = performance.now(), dt = Math.min(.04, (now - (tl || now)) / 1000); tl = now; zeit += dt;
    if (ein < 1) { const bereit = lis.slice(0, 7).every((l) => { const k = l.querySelector('.kl'); return k.complete && k.naturalWidth; }); if (!t0 && (bereit || zeit > 2.5)) { t0 = now; sec.classList.add('is-ein'); dispatchEvent(new CustomEvent('sn:stange', { detail: { el: stage, x: () => vw + einX, y: () => stage.getBoundingClientRect().top + 12, fertig: () => ein >= 1 } })); } ein = t0 ? Math.min(1, (now - t0) / EIN) : 0; const e = 1 - (1 - ein) ** 3.4; einX = -(1 - e) * (vw * 1.18); wire0.style.transform = `translate3d(${einX.toFixed(1)}px,0,0)`; }
    let x, sx;
    if (mobile) { x = -stage.scrollLeft; sx = einX; list.style.transform = einX ? `translate3d(${einX.toFixed(1)}px,0,0)` : ''; }
    else {
      const p = travel ? Math.min(1, Math.max(0, -sec.getBoundingClientRect().top / (travel / K))) : 0;
      x = -p * travel; sx = einX; list.style.transform = `translate3d(${(x + einX).toFixed(1)}px,0,0)`;
    }
    const t = T ? Math.min(1, Math.max(0, (-sec.getBoundingClientRect().top - (mobile ? 0 : travel / K)) / T)) : 0;
    if (t !== lastT) { lastT = t; morph(t); }
    bar.style.transform = `scaleX(${(0.12 + 0.88 * (travel ? -x / travel : 0)).toFixed(3)})`;
    sec.classList.toggle('is-far', -x > 60);
    const X = x + sx, vel = X - lastX; lastX = X; if (sec.getBoundingClientRect().bottom < -50) return;
    const target = reduce || open ? 0 : Math.max(-20, Math.min(20, vel * (ein < 1 ? .62 : .45)));
    // rafales : une vague de vent traverse la tringle de gauche à droite, une pièce après l'autre
    if (ein >= 1 || ein > .75) { boeX += dt * vw * .95; if (boeX > vw * 2.2) { boeX = -vw * .35; staerke = .55 + Math.random() * .75; } } void boe;
    const L = [];
    for (let i = 0; i < lis.length; i++) {
      const li = lis[i], px = off[i] + X; if (li.hidden) continue;
      if (li._lazy) { const im = li._im;
        if (px > -vw * 1.2 && px < vw * 2.4) { if (!im.src) { im.src = im.dataset.src; im.decode && im.decode().catch(() => {}); } } else if (im.src && (px < -vw * 4 || px > vw * 5) && !(open && open.li === li)) { im.removeAttribute('src'); wind && wind.los(li, items[i].handle); } }
      if (px < -500 || px > vw + 500) continue;
      const s = sw[i], d = (px - boeX) / (vw * .3), bo = staerke * Math.exp(-d * d), ph = i * 2.399;
      s.v += (target + bo * 5.5 * Math.sin(zeit * 2.2 + ph) + bo * 3 - s.a) * (0.05 + (i % 3) * 0.008) - s.v * 0.105; s.a += s.v;
      s.l = (s.l || 0) + (s.a - (s.l || 0)) * .09; s.h = (s.h || 0) + ((hov === i ? 1 : 0) - (s.h || 0)) * .14; s.w = (s.w || 0) + (Math.min(1.5, .16 + bo * .95 + Math.abs(vel) * .035 + (hov === i ? .28 : 0)) - (s.w || 0)) * .08;
      li.firstChild.style.transform = `rotate(${reduce ? 0 : (s.a * .42).toFixed(2)}deg)`;
      if (wind) L.push({ li, h: items[i].handle, x: px - li.offsetWidth / 2, a: s.a * .42 * Math.PI / 180, lag: -(s.a * .62 + (s.l - s.a) * .9) * Math.PI / 180, w: s.w, ph, hov: s.h });
    }
    wind && wind.male(L, zeit, open && open.li);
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
    list.insertAdjacentHTML('beforeend', more.map((it, k) => `<li class="cat" tabindex="0" role="button" data-i="${n0 + k}" aria-label="${esc(it.title)}, ${money(it.price)}"><div class="h">${haengen(it.handle, `<img class="kl" data-src="${IMG(`img/c/${mul.includes(it.handle) ? 'm' : 'k'}/${it.handle}.webp`)}" alt="${esc(it.title)}" decoding="async" draggable="false" />`, IMG)}<span class="tag">${money(it.price)}</span></div></li>`).join(''));
    items.push(...more); [...list.children].slice(n0).forEach((li) => { li._lazy = true; li._im = li.querySelector('.kl'); lis.push(li); sw.push({ a: 0, v: 0 }); });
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

  // clic : la pièce quitte la tringle et devient la fiche produit
  function show(li) { if (!li) return; const it = items[+li.dataset.i]; cap.classList.remove('on'); open = { li }; li.classList.add('is-sel'); cart.open(it, li.querySelector('.kl'), { zu: () => { open = null; li.classList.remove('is-sel'); sw[+li.dataset.i].v += 2.4; li.focus({ preventScroll: true }); } }); }
  list.addEventListener('click', (e) => show(e.target.closest('li')));
  list.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); show(e.target.closest('li')); } });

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
