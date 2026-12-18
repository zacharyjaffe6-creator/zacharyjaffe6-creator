import { Flip as FlipF } from 'gsap/Flip';
import gsapF from 'gsap';
import '@fontsource-variable/instrument-sans'; // texte — SIL OFL 1.1
import './style.css';
import './nuit.css';
import './luxe.css';
import './boutons.css';
import './scene.css';
import '@fontsource-variable/imbue/standard.css'; // mots : SIL OFL 1.1
import './jus.css';
import './ciel.css';
import './nuee.css';
import '@fontsource-variable/caveat'; // écriture à la main de l'avion — SIL OFL 1.1
import './sn/alt.css';
import './sn/sn.css';
import { initInfo } from './sn/info.js';
import { JUS } from './lumiere.js';
import gsap from 'gsap';
import Lenis from 'lenis';
import { content } from './content.js';
import { openNow } from './sn/zeiten.js';
import { shop } from './shop.js';
import { initMaisons } from './maisons.js';
import { initFiche } from './fiche.js';
import { initBoutique } from './boutique.js';
import { initRuban } from './ruban.js';
import { initAccord } from './accord.js';
import { initCiel } from './ciel.js';
import { initDefile } from './defile.js';
import { initBoutons } from './boutons.js';
import { initRecht } from './sn/recht.js';
const IMG = (p) => import.meta.env.BASE_URL + p;
const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const money = (v) => content.currency.prefix + (Number.isInteger(+v) ? String(+v) : Number(v).toFixed(2));
const priceHtml = (it) => (it.compare_at && it.compare_at > it.price ? `<s>${money(it.compare_at)}</s> ` : '') + (it.price_max > it.price ? 'dès ' : '') + money(it.price);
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
// ancres de la page : valables partout (menu, pied de page, liens créés plus tard) ; une feuille ouverte se ferme d'abord
const fermeTout = () => { const o = document.documentElement.matches('.pdp-on,.bt-on,.inf-on'); ['ferme-fiche', 'ferme-bt', 'ferme-info'].forEach((n) => dispatchEvent(new Event(n))); if (o) { history.replaceState({}, '', location.pathname + location.search); lenis && lenis.start(); } return o; };
const versAncre = (id) => { fermeTout(); const mn = document.getElementById('menu'); if (mn && mn.classList.contains('on')) document.querySelector('.menu-btn').click(); if (id === '#defile-liste' && travApi) return travApi.versL(); const el = id === '#top' ? document.body : document.querySelector(id); if (!el) return; lenis ? lenis.scrollTo(id === '#top' ? 0 : el, { duration: 1.4, force: true }) : el.scrollIntoView(); };
document.addEventListener('click', (e) => { const a = e.target.closest('a[href^="#"]'); if (!a || e.defaultPrevented || a.closest('#menu,#info')) return; const id = a.getAttribute('href'); if (id.startsWith('#/')) { if (id === '#/boutique') { e.preventDefault(); dispatchEvent(new CustomEvent('boutique')); } return; } e.preventDefault(); if (id.length > 1) versAncre(id); });

if (!reduce) gsap.from('.header > *', { opacity: 0, y: -10, duration: 1, stagger: 0.1, ease: 'expo.out', delay: 0.2 });

let travApi = null, ciel = null, SC = [];

/* ---------- Contenu de marque (src/content.js) ---------- */
const TITRE = document.title; // titre de l'accueil, écrit pour la recherche (index.html)
$('.wordmark').textContent = content.brand.wordmark;
$('.wordmark').setAttribute('aria-label', `${content.brand.name} — accueil`);

$('.footer__hours').textContent = `${openNow().slice(0, 2).filter(Boolean).join(', ')}. ${content.store.hours}`;
$('#fiGo').href = content.store.directionsUrl;
$('.footer__lead').textContent = content.newsletter.lead; $('.footer__lead').classList.toggle('tbc', /confirmer/.test(content.newsletter.lead));
$('.footer__copy').innerHTML = `© <span id="year"></span> ${content.brand.name} · ${content.copyright} · Preise in CHF · Himmel: Poly Haven`;
$('#ftInsta').hidden = content.store.social.url.startsWith('#'); if (!$('#ftInsta').hidden) $('#ftInsta').href = content.store.social.url; $('#ftInsta').textContent = content.store.social.label;

/* ---------- Footer ---------- */
$('#year').textContent = new Date().getFullYear();
$('#mailForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const v = $('#mail').value.trim(), msg = $('#mailMsg');
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(v)) { msg.textContent = 'Prüf bitte deine E-Mail-Adresse.'; return; }
  msg.textContent = 'Danke. Das ist eine Demo: Es wird nichts gesendet.';
  $('#mail').value = '';
});
// bulle de chat : renvoie vers la page Kontakt officielle en attendant un service de chat SN Store

/* ---------- Révélations ---------- */
if (!reduce) {
  const io = new IntersectionObserver((es) => es.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }), { rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('.rv').forEach((el, i) => { el.style.transitionDelay = `${(i % 5) * 70}ms`; io.observe(el); });
} else document.querySelectorAll('.rv').forEach((el) => el.classList.add('in'));

/* ---------- Boucle ---------- */

// Le ciel suit la visite : chaque lieu du site regarde une autre partie de la même photo (yaw, pitch en degrés, v = champ vertical)
const VUES = [['defile', 130, 35, 40], ['ruban', 146, 38, 42], ['maisons', 158, 42, 40], ['accord', 140, 40, 42], ['arcade', 152, 41, 40], ['laden', 134, 37, 42], ['faq', 150, 40, 40], ['lieu', 146, 39, 40]], APART = { '.inf-on': [168, 44, 40, .26], '.pdp-on': [146, 36, 40, .06], '.bt-on': [160, 41, 40, .20], '.menu-on': [140, 42, 40, .3] };
function frame() {
  const H = document.documentElement; if (ciel) { const k = Object.keys(APART).find((c) => H.matches(c)), b = ciel.but; if (k) [b.yaw, b.pitch, b.v, b.om] = APART[k]; else { const m = innerHeight * .5; let v = VUES[0]; for (const x of VUES) { const r = document.getElementById(x[0]).getBoundingClientRect(); if (r.top <= m) v = x; } b.yaw = v[1]; b.pitch = v[2]; b.v = v[3]; b.om = v[0] === 'maisons' ? .22 : v[0] === 'accord' ? .12 : 0; if (v[0] === 'laden' && document.body.classList.contains('phd-in')) { b.yaw = 172; b.pitch = 45; } if (v[0] === 'defile' && travApi) { const e = travApi.etat(); b.yaw += e.p * 5 + Math.min(30, (e.x || 0) * 1.6); } } }
  { const y = scrollY, d = y - (frame.y ?? y), bas = document.getElementById('defile').offsetHeight; if (Math.abs(d) > 2) frame.c = d > 0 && y > bas; if (y < bas) frame.c = false; frame.y = y; $('.header').classList.toggle('is-fin', !!frame.c && !H.matches('.pdp-on,.bt-on,.menu-on,.inf-on')); } // l'en-tête s'efface en descendant, revient en remontant
  SC.forEach((x) => x.update()); ciel ? ciel.rend() : travApi && travApi.update();
}
gsap.ticker.add(frame);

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
const ctx = { shop, IMG, money, esc, reduce, lenis, cart: ficheApi };
ciel = ctx.ciel = initCiel({ IMG, reduce }); travApi = initDefile(ctx); initMaisons(ctx); if (ciel) { const n = (id, d, o) => { const e = document.getElementById(id), q = ciel.pose(o.n, { ...o, y: 0 }), m = () => { q.y = ((e.getBoundingClientRect().top + scrollY) * q.v) / innerHeight + d; }; m(); new ResizeObserver(m).observe(document.body); }; // nuages qui ferment chaque scène et ouvrent la suivante
  n('ruban', -.40, { n: 'n2', x: .24, l: .66, v: 1.85 }); n('ruban', -.38, { n: 'n1', x: .86, l: .62, v: 1.95 }); n('accord', -.32, { n: 'n5', x: .80, l: .60, v: 1.7 }); n('accord', -.34, { n: 'n2', x: .14, l: .55, v: 1.8, mir: 1 }); n('lieu', -.38, { n: 'n1', x: .30, l: .60, v: 1.85, mir: 1 }); n('lieu', 1.42, { n: 'n2', x: .84, l: .74, v: 1.12 }); n('lieu', 1.60, { n: 'n1', x: .46, l: .62, v: 1.16, mir: 1 }); }
initBoutique({ shop, IMG, money, esc, reduce, lenis, cart: ficheApi });
addEventListener('va', (e) => (lenis ? lenis.scrollTo(e.detail, { duration: 1.3 }) : scrollTo(0, e.detail)));
SC = [initRuban(ctx), initAccord(ctx)];
const info = initInfo({ IMG, esc, money, reduce, lenis, content }); document.querySelector('.header__r .icon[aria-label="Hilfe"]')?.addEventListener('click', () => info.zeig('faq', true)); // défile jusqu'aux questions de l'accueil
// l'automate et la caméra de l'ancien site : chargés seulement quand on s'en approche
{ const KM = (h) => IMG(`img/c/o/${h}.webp`), nah = (id, f) => { const el = document.getElementById(id); new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); f(el).catch((x) => console.warn(id, x)); } }, { rootMargin: '150% 0px' }).observe(el); };
  nah('arcade', async (el) => { const m = await import('./sn/arcade/arcade.js'); el.innerHTML = m.arcadeHtml(); m.mountArcade(el, { c: shop.all, KM, IMG, esc, money, HOME: '', reduce }); });
  nah('laden', async (el) => { const m = await import('./sn/laden/seite.js'); el.innerHTML = m.storeHtml({ IMG, KM, st: content.store }); m.mountStore(el, { IMG, reduce }); }); }
initRecht({ esc, reduce });
// données structurées : le magasin, avec ses vraies coordonnées et heures (content/config.js)
{ const s = content.store, j = document.createElement('script'); j.type = 'application/ld+json'; j.textContent = JSON.stringify({ '@context': 'https://schema.org', '@type': 'ShoeStore', name: content.brand.name, description: document.querySelector('meta[name=description]').content, email: s.email, address: { '@type': 'PostalAddress', streetAddress: s.address[0], postalCode: '8001', addressLocality: 'Zürich', addressCountry: 'CH' }, openingHoursSpecification: [{ '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], opens: '11:00', closes: '19:00' }, { '@type': 'OpeningHoursSpecification', dayOfWeek: 'Saturday', opens: '11:00', closes: '18:00' }], sameAs: [s.social.url], currenciesAccepted: 'CHF', hasMap: s.directionsUrl }); document.head.append(j); void TITRE; }
initBoutons({ reduce });
const hdr = $('.header'); const onHdr = () => hdr.classList.toggle('is-small', scrollY > 80); addEventListener('scroll', onHdr, { passive: true }); onHdr();


/* Menu catégories plein écran : catégories en très grand, révélées ligne par ligne, image du produit qui suit la catégorie survolée */
{
  const ph = (f) => shop.all.find((x) => x.famille === f && x.photo) || shop.all[0]; const cats = [['Die Pieces', '#defile-liste', ph('hoodies')], ['Alle Pieces', '#/boutique', ph('jacken')], ['Brands', '#ruban', ph('tees')], ['Finde dein Piece', '#accord', ph('hosen')], ['Arcade', '#arcade', ph('schuhe')], ['Store', '#/info/store', ph('extras')], ['Fragen', '#faq', shop.all.find((x) => x.id === 'sp5der-acai-hoodie') || ph('hoodies')]];
  $('.header__l').insertAdjacentHTML('afterbegin', '<button class="tiny-link menu-btn" type="button" aria-expanded="false" aria-controls="menu">Menü</button>');
  const DIT = ['Zum Durchziehen', `${shop.all.length} Pieces`, `${new Set(shop.all.map((x) => x.maison)).size} Namen`, 'Farbe und Regal mischen', 'Zieh am Hebel', 'Münstergasse 24, Zürich', 'Versand, Grössen, Kontakt'];
  document.body.insertAdjacentHTML('beforeend', `<div class="menu" id="menu" hidden><nav aria-label="Menu">${cats.map(([t, h, it], i) => `<a class="a" style="--i:${i}" href="${h}" data-i="${i}"><span><i>${t}</i></span><small>${DIT[i]}</small></a>`).join('')}</nav><div class="menu__n">${cats.map(([t, h, it], i) => `<img src="${IMG(it.image)}" alt="" loading="lazy"${i ? '' : ' class="on"'} />`).join('')}</div><p class="menu__p">SN Sneakers, Münstergasse 24, 8001 Zürich</p></div>`);
  const menu = $('#menu'), btn = $('.menu-btn'), imgs = [...menu.querySelectorAll('img')];
  const teint = (k) => { imgs.forEach((im, i) => im.classList.toggle('on', i === k)); const c = JUS[cats[k][2].famille]; ['--m0', '--m1', '--m2'].forEach((v, i) => menu.style.setProperty(v, c[i])); }; teint(0); menu.addEventListener('focusin', (e) => { const a = e.target.closest('a'); if (a) teint(+a.dataset.i); });
  const toggle = (on) => { btn.setAttribute('aria-expanded', on); btn.textContent = on ? 'Schliessen' : 'Menü'; document.documentElement.classList.toggle('menu-on', on);
    if (on) { menu.hidden = false; requestAnimationFrame(() => menu.classList.add('on')); } else { menu.classList.remove('on'); setTimeout(() => { if (!menu.classList.contains('on')) menu.hidden = true; }, 1150); } };
  btn.addEventListener('click', () => toggle(!menu.classList.contains('on')));
  menu.addEventListener('pointerover', (e) => { const a = e.target.closest('a'); if (a) teint(+a.dataset.i); });
  menu.addEventListener('click', (e) => { const a = e.target.closest('a'); if (!a) return; e.preventDefault(); toggle(false); const h = a.getAttribute('href'); if (h.startsWith('#/boutique')) { dispatchEvent(new Event('ferme-fiche')); return dispatchEvent(new CustomEvent('boutique')); } if (h.startsWith('#/info/')) return info.zeig(h.slice(7), true); versAncre(h); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu.classList.contains('on')) toggle(false); });
}


// ---- Passe F : boutique façon profil + Explorer (highlights, onglets, suggestions instantanées)
{
  const bq = document.getElementById('btQ');
  document.addEventListener('click', (e) => { const f = e.target.closest('[data-follow]'); if (f) { const on = f.getAttribute('aria-pressed') !== 'true'; f.setAttribute('aria-pressed', on); f.classList.toggle('on', on); f.textContent = on ? 'Suivi' : 'Suivre'; return; }
    const b = e.target.closest('[data-bt]'); if (!b) return; const k = b.dataset.bt, go = (d) => dispatchEvent(new CustomEvent('boutique', { detail: d }));
    if (k === 'niche') go({ niche: 1 }); else if (k === 'p50') go({ pmax: 50 }); else if (k === 'p100') go({ pmax: 100 }); else if (k === 'nouv') { const s = document.getElementById('btSort'); s.value = 'nouveautes'; s.dispatchEvent(new Event('change', { bubbles: true })); }
    else if (k === 'coff') { b.classList.add('soon'); b.lastChild.textContent = 'Coffrets · bientôt'; }
    else if (k === 'reels' || k === 'saved') { document.getElementById('btX').click(); setTimeout(() => document.getElementById(k === 'reels' ? 'reels' : 'profil')?.scrollIntoView(), 450); } });
  if (bq) { const box = document.createElement('div'); box.className = 'sugg'; box.hidden = true; box.setAttribute('role', 'listbox'); bq.closest('.bt__search').append(box);
    const nz = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(), A = shop.all, maisons = [...new Set(A.map((x) => x.maison))], notes = [...new Set(A.flatMap((x) => [...x.notes.tete, ...x.notes.coeur, ...x.notes.fond]))];
    const draw = () => { const v = nz(bq.value.trim()); if (v.length < 2) { box.hidden = true; return; }
      const r = [...maisons.filter((x) => nz(x).includes(v)).slice(0, 2).map((x) => ['Brand', x]), ...notes.filter((x) => nz(x).startsWith(v)).slice(0, 2).map((x) => ['Detail', x]), ...A.filter((x) => nz(x.nom).includes(v)).slice(0, 3).map((x) => ['Piece', x.nom])];
      box.innerHTML = r.map(([t, x]) => `<button type="button" role="option" data-v="${x.replace(/"/g, '&quot;')}"><small>${t}</small>${x}</button>`).join(''); box.hidden = !r.length; };
    bq.addEventListener('input', draw); bq.addEventListener('focus', draw); bq.addEventListener('keydown', (e) => { if (e.key === 'Escape') box.hidden = true; });
    box.addEventListener('mousedown', (e) => e.preventDefault()); box.addEventListener('click', (e) => { const b = e.target.closest('[data-v]'); if (!b) return; e.preventDefault(); bq.value = b.dataset.v; box.hidden = true; bq.dispatchEvent(new Event('input', { bubbles: true })); });
    bq.addEventListener('blur', () => setTimeout(() => { box.hidden = true; }, 120)); }
}

// ---- Passe F (fin) : chips défilantes réorganisées (Flip), squelettes de chargement
{
  gsapF.registerPlugin(FlipF); const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.addEventListener('click', (e) => { const c = e.target.closest('.bt__band .chip[data-k]'); if (!c) return; const band = c.parentNode;
    setTimeout(() => { const all = [...band.children]; all.forEach((x, i) => { if (!x.dataset.o) x.dataset.o = i; }); const st = calm ? null : FlipF.getState(all);
      all.sort((a, b) => (b.getAttribute('aria-pressed') === 'true') - (a.getAttribute('aria-pressed') === 'true') || a.dataset.o - b.dataset.o).forEach((x) => band.append(x)); band.scrollTo({ left: 0, behavior: calm ? 'auto' : 'smooth' });
      if (st) FlipF.from(st, { duration: 0.45, ease: 'power3.out', stagger: 0.012 }); }, 0); });
  const ld = (e) => { const t = e.target; if (t && t.tagName === 'IMG' && t.closest('.bcard__img, .pdp__cards .card__img, .dsg')) t.classList.add('ld'); };
  document.addEventListener('load', ld, true); document.addEventListener('error', ld, true);
}

