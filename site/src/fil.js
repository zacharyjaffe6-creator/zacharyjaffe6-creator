// Refonte A : les vêtements pendent à un fil tendu, défilement horizontal épinglé, mise en avant sur place (Flip)
import gsap from 'gsap';
import { Flip } from 'gsap/Flip';
gsap.registerPlugin(Flip);

const SAG = 14; // flèche du fil, en px

export function initFil({ shop, IMG, money, esc, reduce, lenis, cart }) {
  const sec = document.getElementById('fil');
  if (!sec) return { update() {} };
  const all = Object.values(shop).flatMap((v) => (Array.isArray(v) ? v : [v])).filter(Boolean);
  const seen = new Map();
  all.forEach((it) => { if (it.category === 'vetements' && !seen.has(it.handle)) seen.set(it.handle, it); });
  const items = [...seen.values()];
  const cut = (it) => IMG(it.image.replace('img/p/', 'img/derive/').replace(/\.jpg$/, '.webp'));
  const q = (s) => sec.querySelector(s);
  const list = q('#filItems'), stage = q('#filStage'), cap = q('#filCaption'), bar = q('#filBar'), wire = q('#filWire'), focus = q('#filFocus'), spot = q('#filSpot'), info = q('#filInfo');

  list.innerHTML = items.map((it, i) => `<li tabindex="0" role="button" data-i="${i}" aria-label="${esc(it.title)}, ${money(it.price)}"><div class="h"><i class="str"></i><span class="tag">${money(it.price)}</span><span class="g"><img src="${cut(it)}" alt="${esc(it.title)}" decoding="async" draggable="false" /></span></div></li>`).join('');
  const lis = [...list.children], sw = lis.map(() => ({ a: 0, v: 0 }));
  let vw = 0, m = 0, travel = 0, mobile = false, lastX = 0, open = null, off = [];

  function measure() {
    vw = innerWidth; mobile = vw < 760; m = Math.max(vw * 0.04, 20);
    sec.classList.toggle('is-mobile', mobile);
    travel = Math.max(0, list.offsetWidth - vw);
    sec.style.height = mobile ? '' : `${innerHeight + travel}px`;
    off = lis.map((li) => li.offsetLeft + li.offsetWidth / 2);
    wire.setAttribute('viewBox', `0 0 ${vw} 60`);
    wire.querySelector('path').setAttribute('d', `M${m} 10 Q${vw / 2} ${10 + SAG * 2} ${vw - m} 10`);
  }
  lis.forEach((li) => {
    const im = li.querySelector('img');
    const fit = () => { li.classList.toggle('tall', im.naturalHeight / im.naturalWidth > 1.25); measure(); };
    im.complete && im.naturalWidth ? fit() : im.addEventListener('load', fit, { once: true });
  });
  addEventListener('resize', measure); measure();

  function update() {
    if (!vw) return;
    let x;
    if (mobile) x = -stage.scrollLeft;
    else {
      const p = travel ? Math.min(1, Math.max(0, -sec.getBoundingClientRect().top / travel)) : 0;
      x = -p * travel; list.style.transform = `translate3d(${x.toFixed(1)}px,0,0)`;
    }
    bar.style.transform = `scaleX(${(0.12 + 0.88 * (travel ? -x / travel : 0)).toFixed(3)})`;
    const vel = x - lastX; lastX = x;
    const target = reduce || open ? 0 : Math.max(-13, Math.min(13, vel * 0.45)); // le fil entraîne les pièces, elles retombent en oscillant
    const span = vw - 2 * m;
    for (let i = 0; i < lis.length; i++) {
      const s = sw[i];
      s.v += (target - s.a) * (0.05 + (i % 3) * 0.008) - s.v * 0.11; s.a += s.v;
      const t = Math.min(1, Math.max(0, (off[i] + x - m) / span));
      lis[i].firstChild.style.transform = `translateY(${(SAG * 4 * t * (1 - t)).toFixed(1)}px) rotate(${reduce ? 0 : s.a.toFixed(2)}deg)`;
    }
  }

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
    const i = +li.dataset.i, it = items[i], im = li.querySelector('img');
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
  const st = [['Neuheiten', '#arrivals', shop.arrivals[0]], ['Kleidung', '#fil', items[0]], ['Sneakers', '#arc-sneakers', shop.pin[0]], ['Caps & Beanies', '#arc-caps', shop.caps[0]],
    ['Rugs', '#arc-rugs', find(/rug|teppich/i)], ['Accessoires', '#arc-acc', shop.accessories[0]], ['Über uns', '#about', null]];
  bar2.innerHTML = st.map(([l, h, it]) => `<a class="story" href="${h}"><span class="story__ring"><span class="story__th">${it ? `<img src="${cut(it)}" alt="" loading="lazy" />` : '<b>SN</b>'}</span></span><span class="story__l">${l}</span></a>`).join('');
  bar2.addEventListener('click', (e) => {
    const a = e.target.closest('.story'); if (!a) return; e.preventDefault();
    const h = a.getAttribute('href'), el = document.querySelector(h) || document.querySelector(`[data-shelf="${h.slice(1)}"]`) || document.querySelector('#arrivals');
    a.classList.add('seen');
    if (el === sec) return; // déjà sur le fil
    lenis ? lenis.scrollTo(el, { duration: reduce ? 0 : 1.4 }) : el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
  });

  return { update, measure };
}
