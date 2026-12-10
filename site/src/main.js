import { initChrome } from './chrome.js';
import { loadCatalogue } from './catalogue.js';
import '@fontsource-variable/archivo/wdth.css'; // Archivo — SIL OFL 1.1 (axes wdth + wght)
import './style.css';
import gsap from 'gsap';
import Lenis from 'lenis';
import { content } from './content.js';
import shop from './shop.json';
import { initFil } from './fil.js';
import { initArcs } from './arc.js';
import { initSocial } from './social.js';
import { initFiche } from './fiche.js';
import { initRich } from './rich.js';
import { initFx } from './fx.js';
import { initFin } from './fin.js';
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

/* ---------- 1. Fil des vêtements (src/fil.js) ---------- */
let filApi = null;
if (!reduce) gsap.from('.header > *', { opacity: 0, y: -10, duration: 1, stagger: 0.1, ease: 'expo.out', delay: 0.2 });

/* ---------- 2. Arcs : chaussures et accessoires (src/arc.js) ---------- */
let arcApi = null;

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
$('#mailForm').addEventListener('submit', (e) => { // démo : rien n'est envoyé
  e.preventDefault(); const f = e.currentTarget, v = $('#mail').value.trim(), msg = $('#mailMsg'); if (f.classList.contains('is-in')) return;
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(v)) { f.classList.add('is-err'); msg.textContent = v ? 'Fast! Prüf bitte noch einmal deine E-Mail-Adresse.' : 'Trag deine E-Mail-Adresse ein, dann bist du dabei.'; return; }
  f.classList.remove('is-err'); f.classList.add('is-in'); msg.textContent = 'Du bist dabei ✓'; $('#mail').value = ''; $('#mail').disabled = true; f.dispatchEvent(new CustomEvent('sn:joined'));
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
  arcApi && arcApi.update();
  filApi && filApi.update();
  updateLook();
  if (!feat.parentElement) return; // section remplacée par « Look der Woche »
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
const ficheApi = initFiche({ shop, IMG, money, esc, reduce, lenis });
filApi = initFil({ shop, IMG, money, esc, reduce, lenis, cart: ficheApi });
arcApi = initArcs({ shop, IMG, money, esc, reduce, lenis, cart: ficheApi });
initSocial({ shop, IMG, money, esc, reduce, lenis, fil: filApi, content });
loadCatalogue(IMG).then((cat) => initRich({ shop, IMG, money, esc, reduce, cart: ficheApi, cat }));
initFx({ shop, IMG, reduce });
initFin({ content, reduce, shop, IMG });
const hdr = $('.header'); const onHdr = () => hdr.classList.toggle('is-small', scrollY > 80); addEventListener('scroll', onHdr, { passive: true }); onHdr();
new IntersectionObserver(([en], io) => { if (en.isIntersecting) { $('.footer').classList.add('in'); io.disconnect(); } }, { threshold: 0.25 }).observe($('.footer__bottom'));

/* Menu catégories plein écran : catégories en très grand, révélées ligne par ligne, image du produit qui suit la catégorie survolée */
{
  const cats = [['Neuheiten', '#feature', shop.arrivals[0]], ['Sneakers', '#arc-sneakers', shop.pin[0]], ['Kleidung', '#fil', shop.tops[0]], ['Caps & Beanies', '#arc-caps', shop.caps[0]], ['Accessoires', '#arc-acc', shop.accessories[0]], ['Über uns', '#about', shop.feature && shop.feature.image ? shop.feature : shop.arrivals[1]]];
  $('.header__l').insertAdjacentHTML('afterbegin', '<button class="tiny-link menu-btn" type="button" aria-expanded="false" aria-controls="menu">Menü</button>');
  document.body.insertAdjacentHTML('beforeend', `<div class="menu" id="menu" hidden><nav aria-label="Menü">${cats.map(([t, h, it], i) => `<a href="${h}" data-i="${i}"><span>${t}</span></a>`).join('')}</nav><div class="menu__img">${cats.map(([t, h, it]) => `<img src="${IMG(it.image)}" alt="" loading="lazy" />`).join('')}</div></div>`);
  const menu = $('#menu'), btn = $('.menu-btn'), imgs = [...menu.querySelectorAll('img')];
  const toggle = (on) => { btn.setAttribute('aria-expanded', on); btn.textContent = on ? 'Schliessen' : 'Menü'; document.documentElement.classList.toggle('menu-on', on);
    if (on) { menu.hidden = false; requestAnimationFrame(() => menu.classList.add('on')); } else { menu.classList.remove('on'); setTimeout(() => { if (!menu.classList.contains('on')) menu.hidden = true; }, 700); } };
  btn.addEventListener('click', () => toggle(!menu.classList.contains('on')));
  menu.addEventListener('pointerover', (e) => { const a = e.target.closest('a'); if (a) imgs.forEach((im, i) => im.classList.toggle('on', i === +a.dataset.i)); });
  menu.addEventListener('click', (e) => { const a = e.target.closest('a'); if (!a) return; e.preventDefault(); toggle(false); const el = document.querySelector(a.getAttribute('href')); if (el) lenis ? lenis.scrollTo(el, { duration: 1.4, force: true }) : el.scrollIntoView(); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu.classList.contains('on')) toggle(false); });
}
initChrome({ lenis }); // après la création du menu
