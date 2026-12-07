import '@fontsource-variable/inter-tight';
import './style.css';
import gsap from 'gsap';
import Lenis from 'lenis';
import { content } from './content.js';
import { garments, hero, pants, arrivals, tops, caps, looks } from './garments.js';

const $ = (s, r = document) => r.querySelector(s);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const chf = (v) => content.currency.prefix + (v >= 1000 ? Math.round(v / 1000) : v);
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
hero.forEach(([type, c, a, name], i) => {
  const li = document.createElement('li');
  li.tabIndex = 0;
  li.dataset.name = `${name} — ${content.currency.prefix}${content.heroPrice}`;
  li.setAttribute('aria-label', name);
  li.innerHTML = garments[type](c, a);
  railItems.append(li);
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
railItems.addEventListener('click', (e) => { const li = e.target.closest('li'); if (li && ptype === 'touch') hot(li); });
addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch' && !e.target.closest('#railItems')) hot(null); });

if (!reduce) {
  const lis = [...railItems.children];
  gsap.set(lis, { opacity: 0, y: -40, rotation: () => gsap.utils.random(-9, 9) });
  gsap.from('.rail__bar', { scaleX: 0, duration: 1.4, ease: 'expo.out' });
  gsap.from('.header > *', { opacity: 0, y: -10, duration: 1, stagger: 0.1, ease: 'expo.out', delay: 0.2 });
  gsap.to(lis, {
    opacity: 1, y: 0, rotation: 0, duration: 1.8, stagger: 0.09, delay: 0.45, ease: 'elastic.out(1,.45)',
    onComplete: () => lis.forEach((li, i) => gsap.to(li, { rotation: gsap.utils.random(0.6, 1.2) * (i % 2 ? 1 : -1), duration: gsap.utils.random(2.6, 3.8), repeat: -1, yoyo: true, ease: 'sine.inOut', delay: i * 0.2 })),
  });
}

/* ---------- 2. Collection épinglée ---------- */
const pin = $('#pin');
const slidesEl = $('#pinSlides');
pin.style.setProperty('--n', pants.length);
const slides = pants.map(([type, c, , ], i) => {
  const d = document.createElement('div');
  d.className = 'slide';
  d.innerHTML = garments[type](c);
  slidesEl.append(d);
  return d;
});
$('#pinTitle').textContent = `${pants.length} pairs`;
let pos = 0, target = 0, shown = -1;
const pad2 = (n) => String(n).padStart(2, '0');
function setProduct(i) {
  if (i === shown) return;
  shown = i;
  const [, , name, price] = pants[i];
  const box = $('#pinProduct');
  gsap.fromTo([$('#pinName'), $('#pinPrice')], { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.7, ease: 'expo.out', stagger: 0.05 });
  $('#pinName').textContent = name;
  $('#pinPrice').textContent = chf(price);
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
  const step = vw < 820 ? vw * 0.55 : vw * 0.33;
  slides.forEach((s, i) => {
    const d = i - pos, ad = Math.abs(d);
    let o;
    if (d >= 0) o = d < 1 ? 1 - 0.88 * d : Math.max(0, 0.12 - (d - 1) * 0.12);
    else o = Math.max(0, 1 + d * 1.6);
    const sc = 1 - 0.05 * Math.min(ad, 1);
    s.style.transform = `translate3d(${d * step}px,0,0) scale(${sc})`;
    s.style.opacity = o.toFixed(3);
    s.style.filter = ad > 0.02 ? `blur(${Math.min(ad, 1) * 5}px)` : 'none';
  });
  // légère sortie vers le haut en fin de section
  const out = clamp((scrollY - (top + range)) / vh);
  slidesEl.style.transform = `translateY(${-out * 8}vh)`;
}

/* ---------- 3. Carrousels ---------- */
const shelfData = {
  arrivals: { eye: 'Just in', title: 'New Arrivals', items: arrivals },
  tops: { eye: 'Category', title: 'Tops', items: tops },
  caps: { eye: 'Category', title: 'Caps', items: caps },
};
document.querySelectorAll('.shelf').forEach((sec) => {
  const { eye, title, items } = shelfData[sec.dataset.shelf];
  sec.setAttribute('aria-label', title);
  sec.innerHTML = `
    <header class="shelf__head rv"><div><p class="eyebrow">${eye}</p><h2 class="shelf__title">${title}</h2></div><a class="underlined" href="#">View all</a></header>
    <div class="shelf__track">${items.map(([t, c, n, p]) => `
      <a class="card rv" href="#" draggable="false"><div class="card__img">${garments[t](c)}</div><p class="card__name">${n}</p><p class="price">${chf(p)}</p></a>`).join('')}</div>
    <button class="shelf__next" type="button" aria-label="Suivant">›</button>`;
  const track = $('.shelf__track', sec);
  $('.shelf__next', sec).addEventListener('click', () => {
    const w = track.querySelector('.card').offsetWidth + 20;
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
$('#featureImg').innerHTML = garments.jacket('#1b1c20', '#2a6b3d');
const feat = $('#featureImg');

/* ---------- 5. Lookbook horizontal ---------- */
const look = $('#look'), lookTrack = $('#lookTrack');
looks.forEach(([bg, c, t]) => {
  const d = document.createElement('div');
  d.className = 'look__card';
  d.style.background = `linear-gradient(170deg, ${bg}, ${bg} 55%, #fff6)`;
  d.innerHTML = garments[t](c);
  lookTrack.append(d);
});
let lookMax = 0;
function measureLook() {
  lookMax = Math.max(0, lookTrack.scrollWidth - innerWidth);
  look.style.setProperty('--h', `${lookMax + innerHeight}px`);
}
const lookStep = () => (lookMax || 1) / (looks.length - 1);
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
    c.style.transform = `scale(${1.04 - d * 0.14})`;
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
$('.footer__lead').textContent = content.newsletter.lead;
$('.footer__copy').innerHTML = `© <span id="year"></span> ${content.brand.name}. ${content.copyright}`;

/* ---------- Footer ---------- */
$('#year').textContent = new Date().getFullYear();
$('#mailForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const v = $('#mail').value.trim(), msg = $('#mailMsg');
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(v)) { msg.textContent = 'Adresse e-mail invalide.'; return; }
  msg.textContent = 'Merci ! (démo : aucune donnée n’est envoyée — branchement newsletter à faire)';
  $('#mail').value = '';
});
$('#chat').addEventListener('click', (e) => e.preventDefault());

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
