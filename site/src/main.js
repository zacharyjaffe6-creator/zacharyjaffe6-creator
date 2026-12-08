import '@fontsource-variable/archivo/wdth.css'; // Archivo — SIL OFL 1.1 (axes wdth + wght)
import './style.css';
import gsap from 'gsap';
import Lenis from 'lenis';
import { content } from './content.js';
import shop from './shop.json';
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
const slides = pants.map((it) => {
  const d = document.createElement('div');
  d.className = 'slide';
  d.innerHTML = `<img src="${IMG(it.image)}" alt="${esc(it.title)}" decoding="async" draggable="false" />`;
  slidesEl.append(d);
  // cadrage CSS sur l'emprise de la paire (fichier inchangé) : le fond d'une photo ne voile jamais la paire voisine
  const im = d.querySelector('img');
  const fit = () => { try {
    const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d', { willReadFrequently: true });
    g.drawImage(im, 0, 0, 64, 64); const px = g.getImageData(0, 0, 64, 64).data; let x0 = 64, x1 = -1, y0 = 64, y1 = -1;
    for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) { const k = (y * 64 + x) * 4; if (Math.abs(px[k] - 239) + Math.abs(px[k + 1] - 239) + Math.abs(px[k + 2] - 239) > 24) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } }
    if (x1 > x0) { const f = (v) => `${(Math.max(0, v) / 0.64).toFixed(2)}%`; d.style.setProperty('--cl', f(x0 - 1)); d.style.setProperty('--cr', f(62 - x1)); d.style.setProperty('--ct', f(y0 - 1)); d.style.setProperty('--cb', f(62 - y1)); }
  } catch (e) {} };
  im.complete ? fit() : im.addEventListener('load', fit, { once: true });
  return d;
});
$('#pinTitle').textContent = `${pants.length} Paare`;
let pos = 0, target = 0, shown = -1;
const pad2 = (n) => String(n).padStart(2, '0');
function setProduct(i) {
  if (i === shown) return;
  shown = i;
  const it = pants[i];
  gsap.fromTo([$('#pinName'), $('#pinPrice'), $('#pinSizes')], { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.7, ease: 'expo.out', stagger: 0.05 });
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
  // écart ≥ largeur d'une photo : les photos ne se chevauchent jamais (sinon le bord carré de la photo sortante, à demi transparente, apparaîtrait)
  const sw = slides[0].offsetWidth || 0;
  // référence : paire suivante en fantôme à ~82 % de la largeur ; fonds identiques (#efefef) → aucun bord visible au chevauchement
  const step = vw < 820 ? vw * 0.95 : vw * 0.32;
  slides.forEach((s, i) => {
    const d = i - pos, ad = Math.abs(d);
    let o;
    if (d >= 0) o = d < 1 ? 1 - 0.88 * d : Math.max(0, 0.12 - (d - 1) * 0.12);
    else o = Math.max(0, 1 + d * 2.4); // sortie fondue sur place : invisible avant d'atteindre le texte de gauche
    const sc = 1 - 0.05 * Math.min(ad, 1);
    const x = d >= 0 ? d * step : d * step * 0.18;
    s.style.transform = `translate3d(${x}px,0,0) scale(${sc})`;
    s.style.opacity = o.toFixed(3);
    s.style.zIndex = String(100 - Math.round(ad * 10)); // la paire la plus proche passe devant
  });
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
  updateLook();
  const r = feat.parentElement.getBoundingClientRect();
  if (!reduce) feat.style.transform = `translate3d(0,${((r.top + r.height / 2 - vh / 2) / vh) * -50}px,0)`;
}
gsap.ticker.add(frame);
addEventListener('resize', () => { measureLook(); });
addEventListener('load', measureLook);
measureLook();
document.fonts?.ready.then(measureLook);
