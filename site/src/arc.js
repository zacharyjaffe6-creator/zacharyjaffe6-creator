// Refonte B : chaussures et accessoires avancent le long d'un grand arc (MotionPath), le produit actif pousse le précédent
import { loadCatalogue } from './catalogue.js';
import mul from './multiply.json'; // passe 16A : pièces dont le détourage a échoué au contrôle, photo d'origine en multiply
import noRelief from './norelief.json'; // produits dont le détourage déforme l'image : photo d'origine
import gsap from 'gsap';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';
gsap.registerPlugin(MotionPathPlugin);

const A0 = -200, A1 = -50, ACT = -142, STEP = 27, POOL = 15; // 15 cartes recyclées pendant le défilement (arc virtualisé) // degrés, mesurés sur la référence (centre .78 vw / .9 vh)
const rad = (d) => (d * Math.PI) / 180;
export const ARC = { A0, A1, ACT };
export const arcGeom = (w, h) => { const mob = w < 760; return { cx: w * (mob ? 0.95 : 0.78), cy: h * (mob ? 0.78 : 0.9), R: mob ? w * 0.72 : Math.min(w * 0.45, h * 0.74) }; };

export function initArcs({ shop, IMG, money, esc, reduce, lenis, cart }) {
  const host = document.getElementById('arcs');
  if (!host) return { update() {} };
  const all = Object.values(shop).flatMap((v) => (Array.isArray(v) ? v : [v])).filter(Boolean);
  const uniq = new Map(); all.forEach((it) => { if (it.category !== 'vetements' && !uniq.has(it.handle)) uniq.set(it.handle, it); });
  const rest = [...uniq.values()], isRug = (it) => /rug/i.test(it.title);
  const groups = [
    ['sneakers', 'Sneakers', rest.filter((it) => it.category === 'sneakers')],
    ['caps', 'Caps & Beanies', rest.filter((it) => it.category === 'casquettes')],
    ['rugs', 'Rugs', rest.filter((it) => it.category === 'accessoires' && isRug(it))],
    ['acc', 'Accessoires', rest.filter((it) => it.category === 'accessoires' && !isRug(it))],
  ].filter((g) => g[2].length);
  const cut = (it) => (noRelief.includes(it.handle) ? IMG(`img/sticker/${it.handle}-1.webp`) : IMG(it.image.replace('img/p/', 'img/derive/').replace(/\.jpg$/, '.webp')));
  const pad = (n) => String(n).padStart(2, '0');
  let kset = null; // passe 15A : toutes les images sont de vrais détourages (scripts/derive-catalogue.py)
  const src = (it) => (noRelief.includes(it.handle) ? cut(it) : it.thumb || (kset && kset.has(it.handle)) ? IMG(`img/c/${mul.includes(it.handle) ? 'm' : 'k'}/${it.handle}.webp`) : cut(it)), want = { sneakers: (x) => x.category === 'sneakers', caps: (x) => x.category === 'casquettes', rugs: (x) => x.category === 'accessoires' && isRug(x), acc: (x) => x.category === 'accessoires' && !isRug(x) };

  const toast = document.createElement('div'); toast.className = 'atoast'; toast.setAttribute('role', 'status'); toast.hidden = true; document.body.append(toast);
  let toastT = 0;
  toast.addEventListener('click', (e) => { if (e.target.closest('button')) { toast.hidden = true; document.querySelector('.header__r .icon[aria-label="Panier"]')?.click(); } });
  const notify = (it, sz) => { toast.innerHTML = `<span><b>${esc(it.title)}</b>${sz ? ` · ${esc(sz)}` : ''} liegt im Warenkorb</span><button type="button">Warenkorb ansehen</button>`; toast.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { toast.hidden = true; }, 4200); };

  const arcs = groups.map(([key, label, items], gi) => {
    const head = gi ? 1 : 0, tail = gi < groups.length - 1 ? 1 : 0; // entrée et sortie en continu entre deux catégories
    const sec = document.createElement('section'); sec.className = 'arc'; sec.id = `arc-${key}`; sec.setAttribute('aria-label', label);
    sec.innerHTML = `<div class="arc__sticky">
      <p class="arc__big" aria-hidden="true">${label}</p>
      <svg class="arc__guide" aria-hidden="true"><circle /><circle /><path /></svg>
      <ul class="arc__items">${Array.from({ length: POOL }, () => '<li><img alt="" decoding="async" draggable="false" /></li>').join('')}</ul>
      <div class="arc__info"><p class="arc__count"></p><p class="arc__cat">${label}</p><h2 class="arc__name"></h2><p class="arc__price"></p><a class="arc__link" href="#">Details ansehen →</a></div>
      <button class="arc__all" type="button" aria-expanded="false">Alle anzeigen</button>
      <label class="arc__wheel"><span>${pad(1)}</span><input type="range" min="0" max="${items.length - 1}" step="0.01" value="0" aria-label="${label} durchblättern" /><span>${pad(items.length)}</span></label>
      <div class="arc__sizes" role="group" aria-label="Grösse wählen und in den Warenkorb legen"></div>
    </div>
    <div class="arc__grid" hidden></div>`;
    host.append(sec);
    const q = (s) => sec.querySelector(s), lis = [...sec.querySelectorAll('.arc__items li')], path = q('.arc__guide path'), range = q('input');
    const st = { sec, items, lis, f: 0, v: 0, cur: -1, tw: [], grid: false, drag: false };

    st.measure = () => {
      if (st.grid) { sec.style.height = ''; return; }
      const sticky = q('.arc__sticky'), w = sticky.clientWidth, h = sticky.clientHeight, mob = w < 760;
      const { cx, cy, R } = arcGeom(w, h);
      const P = (a, r = R) => `${(cx + r * Math.cos(rad(a))).toFixed(1)} ${(cy + r * Math.sin(rad(a))).toFixed(1)}`;
      path.setAttribute('d', `M${P(A0)} A${R} ${R} 0 0 1 ${P(A1)}`);
      q('.arc__guide').setAttribute('viewBox', `0 0 ${w} ${h}`);
      const cs = sec.querySelectorAll('circle'); [R, R * 0.62].forEach((r, i) => { cs[i].setAttribute('cx', cx); cs[i].setAttribute('cy', cy); cs[i].setAttribute('r', r); });
      st.step = 200; /* environ 200 px de scroll par produit (120 px était trop sensible) */ sec.dataset.step = st.step; sec.style.height = `${innerHeight + (items.length - 1 + head + tail) * st.step}px`;
      st.tw.forEach((t) => t.kill());
      st.tw = lis.map((li) => gsap.to(li, { motionPath: { path, align: path, alignOrigin: [0.5, 0.5] }, ease: 'none', duration: 1, paused: true }));
      st.cur = -1; st.k = -1;
    };

    st.info = (i) => {
      const it = items[i]; st.cur = i;
      q('.arc__count').textContent = `${pad(i + 1)} / ${pad(items.length)}`; q('.arc__name').textContent = it.title; q('.arc__price').textContent = money(it.price); q('.arc__link').href = it.url;
      const sizes = (it.options && it.options['Grösse']) || [], av = new Set(it.sizes_available || sizes);
      q('.arc__sizes').innerHTML = (sizes.length ? sizes : ['One Size']).map((s) => `<button type="button" class="asz"${!sizes.length || av.has(s) ? '' : ' disabled'}>${esc(s.replace(/^EU /, ''))}</button>`).join('');
      if (!reduce) gsap.fromTo([q('.arc__name'), q('.arc__price')], { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.45, stagger: 0.05, ease: 'power3.out', overwrite: true });
    };

    st.update = () => {
      if (st.grid || !st.tw.length) return;
      const top = sec.getBoundingClientRect().top;
      sec.classList.toggle('is-pinned', top <= 1);
      if (top > innerHeight * 1.2 || top < -sec.offsetHeight) return;
      const raw = Math.min(items.length - 1 + tail, Math.max(-head, -top / st.step - head)); st.raw = raw;
      sec.classList.toggle('is-live', top <= 1 && raw > -0.4 && raw < items.length - 0.6);
      const fade = Math.min(1, Math.max(0, head ? 1 + raw / head : 1), Math.max(0, tail ? 1 - (raw - (items.length - 1)) / tail : 1));
      st.f = reduce ? Math.min(items.length - 1, Math.max(0, Math.round(raw))) : raw; // une seule source de position : le scroll, sans ressort ni lissage
      const k = Math.round(st.f * 500) + Math.round(fade * 100) * 1e5; if (k === st.k) return; st.k = k;
      const lo = Math.max(0, Math.round(st.f) - 7), hi = Math.min(items.length - 1, lo + POOL - 1), used = new Set();
      for (let i = lo; i <= hi; i++) { // seules les cartes autour du produit actif existent ; chacune est recyclée pour le produit suivant
        const p = i % POOL, li = lis[p], d = i - st.f, ad = Math.abs(d), a = ACT - d * STEP; used.add(p);
        if (li._i !== i || li._h !== items[i].handle) { const it = items[i], im = li.firstChild; li._i = i; li._h = it.handle; li.dataset.i = i; im.src = src(it); im.alt = it.title; }
        st.tw[p].progress(Math.min(1, Math.max(0, (a - A0) / (A1 - A0))));
        const s = ad < 1 ? 1 - ad * 0.5 : Math.max(0.16, 0.5 - (ad - 1) * 0.14);
        li.style.setProperty('--s', s.toFixed(3)); li.style.setProperty('--r', `${(d < 0 ? d * -9 : d * 5).toFixed(2)}deg`);
        li.style.opacity = a < A0 + 6 || a > A1 - 6 ? 0 : fade; li.style.zIndex = 20 - Math.round(ad * 2);
        li.classList.toggle('is-cur', ad < 0.5);
      }
      lis.forEach((li, p) => { if (!used.has(p)) li.style.opacity = 0; });
      const i = Math.min(items.length - 1, Math.max(0, Math.round(st.f)));
      if (i !== st.cur) st.info(i);
      if (!st.drag) range.value = Math.max(0, raw);
    };

    // arrivée directe (menu, footer, liens) : sur le premier produit déjà affiché, pas au début du pin où tout est encore invisible
    st.jump = (i = 0) => { if (st.grid) { const y0 = sec.offsetTop; return lenis ? lenis.scrollTo(y0, { immediate: true, force: true }) : scrollTo(0, y0); } st.measure(); const y = sec.offsetTop + (i + head) * st.step; st.f = i; st.v = 0; st.k = -1; lenis ? lenis.scrollTo(y, { immediate: true, force: true }) : scrollTo(0, y); st.update(); };
    const go = (v) => { const y = sec.offsetTop + (v + head) * st.step; lenis ? lenis.scrollTo(y, { immediate: true }) : scrollTo(0, y); };
    range.addEventListener('pointerdown', () => { st.drag = true; });
    addEventListener('pointerup', () => { st.drag = false; });
    range.addEventListener('input', () => go(+range.value));
    sec.addEventListener('click', (e) => {
      const li = e.target.closest('.arc__items li'); if (li && !li.classList.contains('is-cur')) return go(+li.dataset.i);
      const b = e.target.closest('.asz');
      if (b && !b.disabled) { const it = items[st.cur], sz = b.textContent; b.classList.add('is-on'); cart && cart.addToCart(it, sz === 'One Size' ? '' : sz, lis[st.cur % POOL]); notify(it, sz); return; }
      if (e.target.closest('.arc__all')) {
        st.grid = !st.grid; sec.classList.toggle('is-grid', st.grid); q('.arc__grid').hidden = !st.grid;
        if (st.grid && st.full !== items.length) { st.full = items.length; q('.arc__grid').innerHTML = items.map((it) => `<a class="acard" href="${it.url}"><span class="acard__img"><img src="${src(it)}" alt="" loading="lazy" decoding="async" /></span><b>${esc(it.title)}</b><span>${money(it.price)}</span></a>`).join(''); }
        const btn = q('.arc__all'); btn.textContent = st.grid ? 'Zurück zum Bogen' : 'Alle anzeigen'; btn.setAttribute('aria-expanded', st.grid);
        st.measure(); dispatchEvent(new Event('resize')); lenis && lenis.resize && lenis.resize();
        const y = sec.offsetTop; lenis ? lenis.scrollTo(y, { immediate: true }) : scrollTo(0, y);
        if (st.grid && !reduce) gsap.fromTo(sec.querySelectorAll('.acard'), { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.5, stagger: 0.03, ease: 'power3.out' });
      }
    });
    // tout le catalogue de la catégorie rejoint l'arc (sans doublon)
    st.extend = (cat) => { lis.forEach((li) => { li._h = ''; }); st.k = -1; const have = new Set(items.map((x) => x.handle)), more = cat.filter((x) => want[key](x) && !have.has(x.handle)); if (!more.length) return; items.push(...more); range.max = items.length - 1; sec.querySelector('.arc__wheel span:last-child').textContent = pad(items.length); st.cur = -1; st.measure(); };
    return st;
  });

  const measure = () => arcs.forEach((a) => a.measure());
  document.addEventListener('click', (e) => { const a = e.target.closest && e.target.closest('a[href^="#arc-"]'); if (!a) return; const st = arcs.find((x) => `#${x.sec.id}` === a.getAttribute('href')); if (!st) return; e.preventDefault(); setTimeout(() => st.jump(0), 0); }, true);
  // les images de chaque arc sont décodées dès que la section précédente approche
  if ('IntersectionObserver' in window) { const io = new IntersectionObserver((es) => es.forEach((e) => { if (!e.isIntersecting) return; io.unobserve(e.target); e.target.querySelectorAll('.arc__items img').forEach((im) => { im.decode && im.decode().catch(() => {}); }); }), { rootMargin: '250% 0px' }); arcs.forEach((a) => io.observe(a.sec)); }
  // arrêt doux : quand le scroll s'arrête dans un arc, il se pose sur le produit le plus proche
  if (lenis && !reduce) { let tS = 0; const idle = () => { clearTimeout(tS); tS = setTimeout(() => { if (lenis.isStopped) return; const a = arcs.find((x) => !x.grid && x.sec.classList.contains('is-pinned') && x.raw > -0.5 && x.raw < x.items.length - 0.5 && x.sec.getBoundingClientRect().bottom > innerHeight); if (!a) return; const hd = a === arcs[0] ? 0 : 1, y = a.sec.offsetTop + (Math.round(a.raw) + hd) * a.step, d = Math.abs(y - scrollY); if (d > 1.5 && d < a.step) lenis.scrollTo(y, { duration: 0.45, easing: (t) => 1 - Math.pow(1 - t, 3) }); }, 220); }; lenis.on('scroll', idle); addEventListener('scroll', idle, { passive: true }); }
  addEventListener('resize', measure); addEventListener('load', measure); measure();
  loadCatalogue(IMG).then((cat) => { if (!cat.length) return; kset = new Set(cat.map((x) => x.handle)); arcs.forEach((a) => a.extend(cat)); lenis && lenis.resize && lenis.resize(); dispatchEvent(new Event('resize')); });
  return { update: () => arcs.forEach((a) => a.update()), measure };
}
