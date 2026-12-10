// Passe 9 — header façon app (recherche en pilule, icônes), menu en barre latérale, aperçu par appui long dans Entdecken.
import { createElement, House, Search, Compass, Clapperboard, Sparkles, Footprints, Shirt, Gem, ShoppingBag, User } from 'lucide';
const ic = (I) => { const s = createElement(I); s.setAttribute('aria-hidden', 'true'); return s.outerHTML; };

export function initChrome({ lenis }) {
  const $ = (s) => document.querySelector(s), go = (sel) => { const el = $(sel); if (el) lenis ? lenis.scrollTo(el, { duration: 1.2 }) : el.scrollIntoView(); };
  const header = $('.header'), left = $('.header__l'), right = $('.header__r'), word = header.querySelector('.wordmark');
  const searchBtn = right.querySelector('.icon[aria-label="Rechercher"]'), cartBtn = right.querySelector('.icon[aria-label="Panier"]'), acc = right.querySelector('.icon[aria-label="Compte"]');
  // ---------- header : logo à gauche, recherche en pilule au centre, icônes à droite
  left.append(word); header.classList.add('header--app');
  left.insertAdjacentHTML('afterend', `<button class="hsearch" type="button" aria-label="Suchen">${ic(Search)}<span>Suchen</span></button>`);
  header.querySelector('.hsearch').addEventListener('click', () => searchBtn && searchBtn.click());
  right.insertAdjacentHTML('afterbegin', `<button class="icon hx" type="button" data-go="#explore" aria-label="Entdecken">${ic(Compass)}</button>${$('#reels') ? `<button class="icon hx" type="button" data-go="#reels" aria-label="Reels">${ic(Clapperboard)}</button>` : ''}`);
  right.addEventListener('click', (e) => { const b = e.target.closest('.hx'); if (b) go(b.dataset.go); });
  if (acc) { acc.classList.add('hava'); acc.innerHTML = '<b>SN</b>'; acc.setAttribute('aria-label', 'Profil'); acc.addEventListener('click', () => go('#profil')); right.append(acc); }
  // ---------- menu : barre latérale gauche, icônes + libellés
  const menu = $('#menu'), btn = $('.menu-btn');
  if (menu && btn) { menu.classList.add('side');
    const items = [['Start', House, '#fil'], ['Suchen', Search, '@search'], ['Entdecken', Compass, '#explore'], ['Reels', Clapperboard, '#reels'], ['Neuheiten', Sparkles, '#feature'], ['Sneakers', Footprints, '#arc-sneakers'], ['Kleidung', Shirt, '#fil'], ['Accessoires', Gem, '#arc-acc'], ['Warenkorb', ShoppingBag, '@cart'], ['Profil', User, '#profil']].filter(([, , h]) => h[0] === '@' || $(h));
    menu.querySelector('nav').innerHTML = `<p class="side__logo">${word.textContent}</p>` + items.map(([l, I, h]) => (h[0] === '@' ? `<button type="button" class="side__i" data-act="${h}">${ic(I)}<span>${l}</span></button>` : `<a class="side__i" href="${h}">${ic(I)}<span>${l}</span></a>`)).join('');
    const mark = () => { let best = null, d = 1e9; menu.querySelectorAll('a.side__i').forEach((a) => { const el = $(a.getAttribute('href')), t = el ? Math.abs(el.getBoundingClientRect().top) : 1e9; if (t < d) { d = t; best = a; } }); menu.querySelectorAll('.side__i').forEach((a) => { a.classList.toggle('on', a === best); a === best ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); }); };
    btn.addEventListener('click', mark);
    menu.addEventListener('click', (e) => { const b = e.target.closest('button.side__i'); if (!b) return; btn.click(); (b.dataset.act === '@cart' ? cartBtn : searchBtn)?.click(); });
    document.addEventListener('pointerdown', (e) => { if (menu.classList.contains('on') && !e.target.closest('#menu, .menu-btn')) btn.click(); }); }
  // ---------- Entdecken sur mobile : appui long = aperçu, tap = post ouvert
  const grid = $('.explore__grid');
  if (grid) { let t = 0, peek = null, block = false; const end = () => { clearTimeout(t); if (peek) { const p = peek; peek = null; setTimeout(() => p.classList.remove('is-peek'), 250); } };
    grid.addEventListener('touchstart', (e) => { const c = e.target.closest('.flip'); if (!c) return; block = false; t = setTimeout(() => { peek = c; block = true; c.classList.add('is-peek'); }, 380); }, { passive: true });
    grid.addEventListener('touchmove', () => { if (!peek) clearTimeout(t); }, { passive: true }); grid.addEventListener('touchend', end); grid.addEventListener('touchcancel', end);
    grid.addEventListener('click', (e) => { if (block) { block = false; e.preventDefault(); e.stopPropagation(); } }, true); grid.addEventListener('contextmenu', (e) => e.preventDefault()); }
}
