import '@fontsource-variable/archivo/wdth.css'; // Archivo — SIL OFL 1.1 (axes wdth + wght)
import './style.css';
import gsap from 'gsap';
import Lenis from 'lenis';
import { content } from './content.js';
import shop from './shop.json';
import fit from './fit.json';
import { initFiche } from './fiche.js';
const IMG = (p) => import.meta.env.BASE_URL + p;
const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const money = (v) => content.currency.prefix + Number(v).toFixed(2);
const priceHtml = (it) => (it.compare_at && it.compare_at > it.price ? `<s>${money(it.compare_at)}</s> ` : '') + (it.price_max > it.price ? 'ab ' : '') + money(it.price);
const sizeLine = (it) => (it.sizes_available.length ? 'Verfügbar: ' + it.sizes_available.join(' · ') : (it.options.Farbe ? 'Farbe: ' + it.options.Farbe.join(' · ') : ''));

const $ = (s, r = document) => r.querySelector(s);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

/* ---------- Smooth scroll ---------- */
let lenis = null;
if (!reduce) {
  lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.95 });
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}
document.querySelectorAll('a[href^="#"]').forEach((a) =>
  a.addEventListener('click', (e) => {
    const id = a.getAttribute('href');
    if (id.length < 2) return e.preventDefault();
    const el = document.querySelector(id);
    if (!el) return;
    e.preventDefault();
    lenis ? lenis.scrollTo(el, { duration: 1.4 }) : el.scrollIntoView();
  })
);

/* ---------- 1. Hero : portant ---------- */
const railItems = $('#railItems');
const heroStage = $('.hero__stage');
const caption = $('#heroCaption');
shop.hero.forEach((it) => {
  const li = document.createElement('li');
  li.tabIndex = 0;
  li.dataset.name = `${it.title} — ${money(it.price)}`;
  li.setAttribute('aria-label', it.title);
  li.innerHTML = `<span class="s"><span class="w"><span class="g"><img src="${IMG(it.image)}" alt="${esc(it.title)}" width="450" height="450" decoding="async" draggable="false" /></span></span></span>`;
  if (/pant|short|jogger|hose/i.test(it.title)) li.classList.add('clip'); // bas : cintre à pinces
  li.dataset.url = it.url;
  railItems.append(li);
  // cadrage CSS : clip-path sur l'emprise réelle du produit (fichier non modifié) pour que le fond d'une photo ne masque pas sa voisine
  const im = li.querySelector('img');
  const frame = () => { try {
    const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d', { willReadFrequently: true });
    g.drawImage(im, 0, 0, 64, 64); const d = g.getImageData(0, 0, 64, 64).data; let x0 = 64, x1 = -1, y0 = 64, y1 = -1;
    for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) { const i = (y * 64 + x) * 4; if (Math.abs(d[i] - 239) + Math.abs(d[i + 1] - 239) + Math.abs(d[i + 2] - 239) > 30) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } }
    if (x1 > x0 && y1 > y0) { // emprise du vêtement, en fractions de la photo (recadrage serré, fichier inchangé)
      const f = (v) => (v / 64).toFixed(4); x0 = Math.max(0, x0 - 0.5); y0 = Math.max(0, y0 - 0.5); x1 = Math.min(64, x1 + 1.5); y1 = Math.min(64, y1 + 1.5);
      li.style.setProperty('--bl', f(x0)); li.style.setProperty('--bt', f(y0)); li.style.setProperty('--bw', f(x1 - x0)); li.style.setProperty('--bh', f(y1 - y0));
    }
  } catch (e) {} };
  im.complete ? frame() : im.addEventListener('load', frame, { once: true });
});
const hot = (li) => {
  railItems.querySelectorAll('.is-hot').forEach((x) => x !== li && x.classList.remove('is-hot'));
  if (li) { li.classList.add('is-hot'); caption.textContent = li.dataset.name; caption.classList.add('on'); }
  else caption.classList.remove('on');
};
let ptype = 'mouse';
railItems.addEventListener('pointerdown', (e) => { ptype = e.pointerType; });
railItems.addEventListener('pointerover', (e) => { if (e.pointerType === 'touch') return; const li = e.target.closest('li'); if (li) hot(li); });
railItems.addEventListener('pointerleave', (e) => { if (e.pointerType !== 'touch') hot(null); });
railItems.addEventListener('focusin', (e) => hot(e.target.closest('li')));
railItems.addEventListener('focusout', () => hot(null));
railItems.addEventListener('click', (e) => {
  const li = e.target.closest('li'); if (!li) return;
  if (ptype === 'touch' && !li.classList.contains('is-hot')) return hot(li);
  open(li.dataset.url, '_blank', 'noopener');
});
addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch' && !e.target.closest('#railItems')) hot(null); });
// Passe 11 : portant en WebGL (chargé à part) ; sans WebGL, les photos à plat restent affichées
import('./rail3d.js').then((m) => m.initRail3D({ stage: $('.hero__stage'), rail: $('#rail'), list: railItems, reduce, base: import.meta.env.BASE_URL,
  items: shop.hero.map((it, i) => ({ image: it.image, li: railItems.children[i], clip: railItems.children[i].classList.contains('clip') })) })).catch(() => $('#rail').classList.add('no-gl'));

if (!reduce) {
  const lis = [...railItems.children];
  gsap.set(lis, { opacity: 0, y: -40, rotation: () => gsap.utils.random(-9, 9) });
  gsap.from('.header > *', { opacity: 0, y: -10, duration: 1, stagger: 0.1, ease: 'expo.out', delay: 0.2 });
  gsap.to(lis, {
    opacity: 1, y: 0, rotation: 0, duration: 1.8, stagger: 0.09, delay: 0.45, ease: 'elastic.out(1,.45)',
    onComplete: () => lis.forEach((li, i) => gsap.to(li, { rotation: gsap.utils.random(0.6, 1.2) * (i % 2 ? 1 : -1), duration: gsap.utils.random(2.6, 3.8), repeat: -1, yoyo: true, ease: 'sine.inOut', delay: i * 0.2 })),
  });
}

/* ---------- 2. Collection épinglée ---------- */
const pin = $('#pin');
const slidesEl = $('#pinSlides');
const pants = shop.pin;
pin.style.setProperty('--n', pants.length);
// Passe 12 : une jambe (illustration) et chaque paire vient s'enfiler au pied. Calques : jambe → chaussure (la cheville entre dans le col) → ombre de la jambe sur le col.
slidesEl.classList.add('fit');
slidesEl.innerHTML = `<span class="fit__ground"></span><img class="fit__leg" src="${IMG(fit.leg.src)}" alt="" draggable="false" /><img class="fit__leg fit__leg--cut" src="${IMG(fit.leg.src)}" alt="" draggable="false" />`;
const [ground, legFull, legCut] = slidesEl.children;
const slides = pants.map((it) => {
  const d = document.createElement('div'); const name = it.image.split('/').pop().replace(/\.\w+$/, '');
  d.className = 'slide'; d.meta = fit.shoes[name];
  d.innerHTML = `<img src="${IMG(`img/fit/${name}.webp`)}" alt="${esc(it.title)}" decoding="async" draggable="false" />`;
  slidesEl.append(d); return d;
});
const collar = document.createElement('span'); collar.className = 'fit__collar'; slidesEl.append(collar);
legCut.style.setProperty('--ank', `${(fit.leg.ay * 100).toFixed(1)}%`);
let fitA = { x: 0, y: 0 };
function layoutFit(vw, vh) { // tout est calé sur la cheville (jambe) et le col (chaussure), à l'échelle du pied
  const mob = vw < 820, L = mob ? Math.min(vh * 0.46, vw * 1.1) : Math.min(vh * 1.02, vw * 0.8), s = L / fit.leg.h;
  fitA = { x: vw * (mob ? 0.56 : 0.64), y: vh * (mob ? 0.36 : 0.6) };
  for (const l of [legFull, legCut]) Object.assign(l.style, { width: `${fit.leg.w * s}px`, height: `${L}px`, left: `${fitA.x - fit.leg.ax * fit.leg.w * s}px`, top: `${fitA.y - fit.leg.ay * L}px` });
  const W = fit.leg.foot * fit.leg.w * s * 1.62; let maxB = 0;
  slides.forEach((d) => { const H = W * d.meta.h / d.meta.w, top = fitA.y - d.meta.cy * H - H * 0.03; maxB = Math.max(maxB, top + H);
    Object.assign(d.style, { width: `${W}px`, height: `${H}px`, left: `${fitA.x - d.meta.cx * W}px`, top: `${top}px` }); });
  Object.assign(ground.style, { width: `${W * 1.05}px`, left: `${fitA.x - 0.71 * W - W * 0.02}px`, top: `${maxB - W * 0.035}px`, height: `${W * 0.07}px` });
  Object.assign(collar.style, { width: `${W * 0.3}px`, height: `${W * 0.1}px`, left: `${fitA.x - W * 0.15}px`, top: `${fitA.y - W * 0.02}px` });
}
$('#pinTitle').textContent = `${pants.length} Paare`;
let pos = 0, target = 0, shown = -1;
const pad2 = (n) => String(n).padStart(2, '0');
function setProduct(i) {
  if (i === shown) return;
  shown = i;
  const it = pants[i];
  gsap.fromTo([$('#pinProduct .eyebrow'), $('#pinName'), $('#pinPrice'), $('#pinSizes')], { opacity: 0, y: reduce ? 0 : 30 }, { opacity: 1, y: 0, duration: 0.8, ease: 'expo.out', stagger: 0.06, overwrite: true });
  $('#pinProduct .eyebrow').textContent = it.vendor || 'Sneakers';
  $('#pinName').textContent = it.title;
  $('#pinPrice').innerHTML = priceHtml(it);
  // pastilles de tailles : toutes les tailles du produit, celles épuisées atténuées et barrées
  const all = it.options['Grösse'] || it.options['Größe'] || it.sizes_available;
  $('#pinSizes').innerHTML = all.length
    ? all.map((z) => `<span class="chip${it.sizes_available.includes(z) ? '' : ' is-out'}" title="${esc(z)}${it.sizes_available.includes(z) ? '' : ' – ausverkauft'}">${esc(z.replace(/^EU\s*/, ''))}</span>`).join('')
    : esc(sizeLine(it));
  $('#pinSizes').setAttribute('aria-label', sizeLine(it));
  $('#pinLink').href = it.url;
  $('#pinCount').textContent = `${pad2(i + 1)} / ${pad2(pants.length)}`;
}
setProduct(0);
function updatePin(vw, vh) {
  const top = pin.offsetTop, range = pin.offsetHeight - vh;
  const p = clamp((scrollY - top) / range);
  target = p * (pants.length - 1) * 1.0;
  pos += (target - pos) * (reduce ? 1 : 0.14);
  pin.classList.toggle('is-on', p > 0.012);
  setProduct(clamp(Math.round(pos), 0, pants.length - 1));
  if (layoutFit.k !== vw + 'x' + vh) { layoutFit.k = vw + 'x' + vh; layoutFit(vw, vh); }
  // la 1re paire arrive pendant que la section entre (jambe seule d'abord), les suivantes au fil de l'épinglage
  const pre = clamp((scrollY - (top - vh)) / vh), e0 = clamp((pre - 0.35) / 0.65), intro = 1 - e0 * e0 * (3 - 2 * e0);
  let on = 0, dip = 0;
  slides.forEach((s, i) => {
    const d = i === 0 && pos < 0.001 ? intro : i - pos;
    let x = 0, y = 0, rot = 0, sc = 1, o;
    if (d >= 0) { // arrivée : de haut et en avant, légère rotation, puis enfoncement et talon qui se cale
      const a = Math.min(d, 1), e = a * a * (3 - 2 * a); o = clamp((0.82 - a) * 4); // invisible tant qu'elle est loin : pas de voile de la paire suivante
      if (!reduce) { y = -e * vh * 0.85; x = -e * vw * 0.05; rot = -e * 17; sc = 1 + e * 0.24;
        if (a < 0.22) { const k = 1 - a / 0.22, b = Math.sin(k * Math.PI); y += b * 9; rot += b * 2.2; dip = Math.max(dip, b); } }
      on = Math.max(on, (1 - a) * (1 - a));
    } else { const a = Math.min(-d, 1); o = clamp((1 - a) * 4); on = Math.max(on, o); if (!reduce) { sc = 1 - a * 0.05; x = a * vw * 0.012; } } // la précédente recule et s'efface sous la nouvelle
    s.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) rotate(${rot.toFixed(2)}deg) scale(${sc.toFixed(3)})`;
    s.style.opacity = o.toFixed(3);
  });
  const cover = clamp((on - 0.55) / 0.3), ly = `translate3d(0,${(dip * 5 + cover * 3).toFixed(1)}px,0)`; // la jambe descend légèrement dans la chaussure
  legFull.style.opacity = (1 - cover).toFixed(3); legFull.style.transform = legCut.style.transform = ly;
  ground.style.opacity = (on * on).toFixed(3); collar.style.opacity = cover.toFixed(3);
  // légère sortie vers le haut en fin de section
  const out = clamp((scrollY - (top + range)) / vh);
  slidesEl.style.transform = `translateY(${-out * 8}vh)`;
}

/* ---------- 3. Carrousels ---------- */
const shelfData = {
  arrivals: { eye: 'Just in', title: 'Neuheiten', items: shop.arrivals, all: 'https://snstore.ch/collections/neu' },
  tops: { eye: 'Bekleidung', title: 'Kleidung', items: shop.tops, all: 'https://snstore.ch/collections/bekleidung' },
  caps: { eye: 'Kopfbedeckungen', title: 'Caps & Beanies', items: shop.caps, all: 'https://snstore.ch/collections/accessoires-caps-beanies' },
  accessories: { eye: 'Accessoires', title: 'Accessoires', items: shop.accessories, all: 'https://snstore.ch/collections/accessoires' },
};
document.querySelectorAll('.shelf').forEach((sec) => {
  const { eye, title, items, all } = shelfData[sec.dataset.shelf];
  sec.setAttribute('aria-label', title);
  sec.innerHTML = `
    <header class="shelf__head rv"><div><p class="eyebrow">${eye}</p><h2 class="shelf__title">${title}</h2></div><a class="underlined" href="${all}" target="_blank" rel="noopener">Alle ansehen</a></header>
    <div class="shelf__track">${items.map((it) => `
      <a class="card rv" href="${it.url}" target="_blank" rel="noopener" draggable="false"><div class="card__img"><img src="${IMG(it.image)}" alt="${esc(it.title)}" loading="lazy" decoding="async" draggable="false" /></div><p class="card__name">${esc(it.title)}</p><p class="price">${priceHtml(it)}</p></a>`).join('')}
      <a class="card card--all rv" href="${all}" target="_blank" rel="noopener" draggable="false"><div class="card__img"><span class="card__allin"><span class="card__allt">${title}</span><span class="underlined">Alle ansehen</span></span></div></a></div>
    <button class="shelf__next" type="button" aria-label="Suivant">›</button>`;
  const track = $('.shelf__track', sec);
  // 6.10 : flèche › masquée quand le carrousel est au bout
  const nextBtn = $('.shelf__next', sec);
  const edge = () => nextBtn.classList.toggle('is-end', track.scrollLeft >= track.scrollWidth - track.clientWidth - 4);
  track.addEventListener('scroll', edge, { passive: true }); addEventListener('resize', edge); requestAnimationFrame(edge);
  $('.shelf__next', sec).addEventListener('click', () => {
    const w = track.querySelector('.card').offsetWidth + 22;
    track.scrollBy({ left: w * 2, behavior: 'smooth' });
  });
  // glisser à la souris
  let down = false, sx = 0, sl = 0, moved = 0;
  track.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') return; down = true; moved = 0; sx = e.clientX; sl = track.scrollLeft; });
  addEventListener('pointermove', (e) => { if (!down) return; const dx = e.clientX - sx; moved = Math.max(moved, Math.abs(dx)); if (moved > 4) track.classList.add('drag'); track.scrollLeft = sl - dx; });
  addEventListener('pointerup', () => { down = false; track.classList.remove('drag'); });
  track.addEventListener('click', (e) => { if (moved > 4) e.preventDefault(); }, true);
  track.addEventListener('wheel', (e) => { if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) e.stopPropagation(); }, { passive: true });
  track.setAttribute('data-lenis-prevent-horizontal', '');
});

/* ---------- 4. Produit mis en avant ---------- */
const F = shop.feature[0];
$('#featureImg').innerHTML = `<img src="${IMG(F.image)}" alt="${esc(F.title)}" loading="lazy" decoding="async" draggable="false" />`;
$('#featureName').textContent = F.title;
$('#featureEye').textContent = [F.vendor, F.type].filter(Boolean).join(' · '); // référence : catégorie en sur-titre
$('#featurePrice').innerHTML = priceHtml(F);
$('#featureLink').href = F.url;
const feat = $('#featureImg');

/* ---------- 5. Lookbook horizontal ---------- */
const look = $('#look'), lookTrack = $('#lookTrack');
const looks = shop.look;
looks.forEach((it, i) => {
  const d = document.createElement('a');
  d.className = 'look__card';
  d.href = it.url; d.target = '_blank'; d.rel = 'noopener';
  // index éditorial : numéro, nom et prix sous chaque image (produit entier, sans recadrage)
  d.innerHTML = `<span class="look__img"><img src="${IMG(it.image2 || it.image)}" alt="${esc(it.title)}" decoding="async" draggable="false" /></span><span class="look__cap"><span class="look__no">${String(i + 1).padStart(2, '0')}</span><span class="look__nm">${esc(it.title)}</span><span class="look__pr">${priceHtml(it)}</span></span>`;
  lookTrack.append(d);
});
{ // carte de fin : lien vers le catalogue complet (aucun produit ajouté) ; allonge la course du lookbook
  const e = document.createElement('a');
  e.className = 'look__card look__card--all'; e.href = 'https://snstore.ch/collections/all'; e.target = '_blank'; e.rel = 'noopener';
  e.innerHTML = `<span class="look__img"><span class="look__allin"><span class="look__allt">Ganzer Store</span><span class="underlined">Alle ansehen</span></span></span>`;
  lookTrack.append(e);
}
let lookMax = 0;
function measureLook() {
  lookMax = Math.max(0, lookTrack.scrollWidth - innerWidth);
  look.style.setProperty('--h', `${lookMax + innerHeight}px`);
}
const lookStep = () => (lookMax || 1) / (lookTrack.children.length - 1);
const lookGo = (dir) => {
  const y = scrollY + dir * lookStep() * 1.5;
  lenis ? lenis.scrollTo(y, { duration: 1.2 }) : scrollTo({ top: y, behavior: 'smooth' });
};
$('#lookPrev').addEventListener('click', () => lookGo(-1));
$('#lookNext').addEventListener('click', () => lookGo(1));
let lx = 0;
function updateLook() {
  const p = clamp((scrollY - look.offsetTop) / (look.offsetHeight - innerHeight || 1));
  lx += (-p * lookMax - lx) * (reduce ? 1 : 0.16);
  lookTrack.style.transform = `translate3d(${lx}px,0,0)`;
  const mid = innerWidth / 2;
  for (const c of lookTrack.children) {
    const r = c.getBoundingClientRect();
    const d = Math.min(1, Math.abs(r.left + r.width / 2 - mid) / (innerWidth * 0.6));
    c.style.transform = `scale(${1 - d * 0.07})`; // référence : cartes presque à la même échelle, légère mise en avant au centre
  }
}

/* ---------- Contenu de marque (src/content.js) ---------- */
document.title = content.brand.name;
document.querySelectorAll('.wordmark,.footer__word').forEach((el) => (el.textContent = content.brand.wordmark));
$('.wordmark').setAttribute('aria-label', `${content.brand.name} — accueil`);
$('.cur').lastElementChild.previousSibling.textContent = ` ${content.currency.label} `;
$('.footer address').innerHTML = content.store.address.map((l) => l.replace(/[&<>]/g, '')).join('<br />');
$('.footer__hours').textContent = content.store.hours;
$('.footer__visit .underlined').href = content.store.directionsUrl;
$('.footer__lead').textContent = content.newsletter.lead; $('.footer__lead').classList.toggle('tbc', /confirmer/.test(content.newsletter.lead));
$('.footer__copy').innerHTML = `© <span id="year"></span> ${content.brand.name} · ${content.copyright}`;
$('#ftMail').href = `mailto:${content.store.email}`; $('#ftMail').textContent = content.store.email;
$('#ftPhone').textContent = `Telefon: ${content.store.phone}`; $('#ftPhone').classList.toggle('tbc', /confirmer/.test(content.store.phone));
$('#ftInsta').href = content.store.instagram.url; $('#ftInsta').textContent = `Instagram ${content.store.instagram.label}`;

/* ---------- Footer ---------- */
$('#year').textContent = new Date().getFullYear();
$('#mailForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const v = $('#mail').value.trim(), msg = $('#mailMsg');
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(v)) { msg.textContent = 'Ungültige E-Mail-Adresse.'; return; }
  msg.textContent = 'Danke! (Demo: es werden keine Daten gesendet – Newsletter-Anbindung folgt)';
  $('#mail').value = '';
});
// bulle de chat : renvoie vers la page Kontakt officielle en attendant un service de chat SN Store

/* ---------- Révélations ---------- */
if (!reduce) {
  const io = new IntersectionObserver((es) => es.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }), { rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('.rv').forEach((el, i) => { el.style.transitionDelay = `${(i % 5) * 70}ms`; io.observe(el); });
} else document.querySelectorAll('.rv').forEach((el) => el.classList.add('in'));

/* ---------- Boucle ---------- */
function frame() {
  const vw = innerWidth, vh = innerHeight;
  updatePin(vw, vh);
  if (!reduce && scrollY < vh * 1.2) heroStage.style.transform = `translate3d(0,${(scrollY * 0.42).toFixed(1)}px,0)`;
  updateLook();
  const r = feat.parentElement.getBoundingClientRect();
  if (!reduce) feat.style.transform = `translate3d(0,${((r.top + r.height / 2 - vh / 2) / vh) * -50}px,0)`;
}
gsap.ticker.add(frame);
addEventListener('resize', () => { measureLook(); });
addEventListener('load', measureLook);
measureLook();
document.fonts?.ready.then(measureLook);

/* ---------- Passe 12 : titres en masque + cartes en relief ---------- */
document.querySelectorAll('.shelf__title').forEach((h) => {
  h.innerHTML = `<span>${h.innerHTML}</span>`;
  new IntersectionObserver(([en], io) => { if (en.isIntersecting) { h.classList.add('in'); io.disconnect(); } }, { threshold: 0.6 }).observe(h);
});
if (!reduce) document.querySelectorAll('.shelf__track').forEach((tr) => {
  let cur = null; const clear = () => { if (cur) { cur.style.transform = ''; cur.style.setProperty('--gx', '-130%'); cur = null; } };
  tr.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return; const c = e.target.closest('.card'); const im = c && c.querySelector('.card__img');
    if (im !== cur) clear(); if (!im) return; cur = im;
    const r = im.getBoundingClientRect(), px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5;
    im.style.transform = `perspective(900px) rotateY(${(px * 9).toFixed(2)}deg) rotateX(${(-py * 7).toFixed(2)}deg) translateZ(8px)`; im.style.setProperty('--gx', `${(px * 160).toFixed(0)}%`);
  });
  tr.addEventListener('pointerleave', clear);
});

/* ---------- Passe 13 : fiches produit, panier, header réduit, footer révélé ---------- */
initFiche({ shop, IMG, money, esc, reduce, lenis });
const hdr = $('.header'); const onHdr = () => hdr.classList.toggle('is-small', scrollY > 80); addEventListener('scroll', onHdr, { passive: true }); onHdr();
new IntersectionObserver(([en], io) => { if (en.isIntersecting) { $('.footer').classList.add('in'); io.disconnect(); } }, { threshold: 0.25 }).observe($('.footer__bottom'));

/* Menu catégories plein écran : catégories en très grand, révélées ligne par ligne, image du produit qui suit la catégorie survolée */
{
  const cats = [['Neuheiten', '#arrivals', shop.arrivals[0]], ['Sneakers', '#pin', shop.pin[0]], ['Kleidung', '#tops', shop.tops[0]], ['Caps & Beanies', '#caps', shop.caps[0]], ['Accessoires', '#accessories', shop.accessories[0]], ['Über uns', '#about', shop.feature && shop.feature.image ? shop.feature : shop.arrivals[1]]];
  $('.header__l').insertAdjacentHTML('afterbegin', '<button class="tiny-link menu-btn" type="button" aria-expanded="false" aria-controls="menu">Menü</button>');
  document.body.insertAdjacentHTML('beforeend', `<div class="menu" id="menu" hidden><nav aria-label="Menü">${cats.map(([t, h, it], i) => `<a href="${h}" data-i="${i}"><span>${t}</span></a>`).join('')}</nav><div class="menu__img">${cats.map(([t, h, it]) => `<img src="${IMG(it.image)}" alt="" loading="lazy" />`).join('')}</div></div>`);
  const menu = $('#menu'), btn = $('.menu-btn'), imgs = [...menu.querySelectorAll('img')];
  const toggle = (on) => { btn.setAttribute('aria-expanded', on); btn.textContent = on ? 'Schliessen' : 'Menü'; document.documentElement.classList.toggle('menu-on', on);
    if (on) { menu.hidden = false; requestAnimationFrame(() => menu.classList.add('on')); } else { menu.classList.remove('on'); setTimeout(() => { if (!menu.classList.contains('on')) menu.hidden = true; }, 700); } };
  btn.addEventListener('click', () => toggle(!menu.classList.contains('on')));
  menu.addEventListener('pointerover', (e) => { const a = e.target.closest('a'); if (a) imgs.forEach((im, i) => im.classList.toggle('on', i === +a.dataset.i)); });
  menu.addEventListener('click', (e) => { const a = e.target.closest('a'); if (!a) return; e.preventDefault(); toggle(false); const el = document.querySelector(a.getAttribute('href')); if (el) lenis ? lenis.scrollTo(el, { duration: 1.4 }) : el.scrollIntoView(); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu.classList.contains('on')) toggle(false); });
}
