// Passe « réseau social » : feed de posts, reels, profil, barre d'onglets mobile. Codes d'usage d'une app sociale, icônes Lucide, aucun élément de marque tiers.
import gsap from 'gsap';
import { Flip } from 'gsap/Flip';
gsap.registerPlugin(Flip);
import { createElement, MapPin, Mail, Heart, MessageCircle, Send, Bookmark, Ellipsis, House, Search, Clapperboard, ShoppingBag, User, ChevronLeft, ChevronRight, X } from 'lucide';
import reels from './reels.json';
import lookbook from './lookbook.json';
import { loadCatalogue } from './catalogue.js';
import vues from './vues.json';
import { loadDetails } from './suche.js';
import { initSearch } from './suche-ui.js';
import { videosHtml, mountVideos } from './videos.js';

const ic = (I) => { const el = createElement(I); el.setAttribute('aria-hidden', 'true'); return el.outerHTML; };

export function initSocial({ shop, IMG, money, esc, reduce, lenis, fil, content }) {
  const host = document.getElementById('social');
  if (!host) return;
  const uniq = new Map();
  Object.values(shop).flatMap((v) => (Array.isArray(v) ? v : [v])).filter(Boolean).forEach((it) => uniq.has(it.handle) || uniq.set(it.handle, it));
  const all = [...uniq.values()], by = (c) => all.filter((x) => x.category === c), byH = (h) => uniq.get(h);
  const deep = (o, k) => { if (!o || typeof o !== 'object') return null; if (o[k]) return o[k]; for (const v of Object.values(o)) { const r = deep(v, k); if (r) return r; } return null; };
  const insta = deep(content, 'instagram') || {}, address = deep(content, 'address') || [], hours = deep(content, 'hours') || '';
  const who = (insta.label || 'snstore.ch').replace(/^@/, ''), follow = insta.url || 'https://snstore.ch';
  // va à une section ; si le trajet a été coupé (long défilement, machine lente) sans geste de la personne, on termine à l'arrivée
  let gT = 0; const goTo = (sel) => { const el = document.querySelector(sel); if (!el) return; clearTimeout(gT); let user = false; const stop = () => { user = true; }; ['touchstart', 'wheel', 'keydown'].forEach((t) => addEventListener(t, stop, { once: true, passive: true }));
    lenis ? lenis.scrollTo(el, { duration: reduce ? 0 : 1.2, force: true }) : el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
    gT = setTimeout(() => { ['touchstart', 'wheel', 'keydown'].forEach((t) => removeEventListener(t, stop)); if (user || Math.abs(el.getBoundingClientRect().top) < 60) return; lenis ? lenis.scrollTo(el, { immediate: true, force: true }) : el.scrollIntoView(); }, 1500); };
  const openFiche = (it) => { const a = document.createElement('a'); a.href = it.url; a.hidden = true; document.body.append(a); a.click(); a.remove(); };
  const highlight = (it) => { if (!(fil && fil.showByHandle && fil.showByHandle(it.handle))) openFiche(it); };

  const toastEl = document.createElement('div'); toastEl.className = 'stoast'; toastEl.setAttribute('role', 'status'); toastEl.hidden = true; document.body.append(toastEl);
  let toastT = 0; const toast = (t) => { toastEl.textContent = t; toastEl.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { toastEl.hidden = true; }, 2200); };

  // ---------- Posts (passe 15C) : 5 Lookbooks réels de SN, photos des shootings, produits étiquetés = ceux que SN associe au look
  const posts = lookbook.posts.map((p, i) => ({ i, items: p.items, cap: p.cap, title: p.title, source: p.source, liked: false }));
  // carte produit qui se retourne en 3D : vue de dos si elle existe, sinon prix et tailles
  const shopItems = all.filter((x) => x.title && x.image && x.url), isRug = (x) => /rug|teppich/i.test(x.title);
  const flipCard = (it, k, _a, extra = '') => { const vs = vues[it.handle], back = vs && vs.length > 1 ? vs[1] : null, sz = (it.sizes_available || []).slice(0, 6).map((z) => String(z).replace(/^EU\s*/, '')).join(' · ');
    return `<a class="cell flip${extra}" href="${it.url}" data-cat="${isRug(it) ? 'rug' : it.category}" data-h="${it.handle}"><span class="flip__in"><span class="flip__f"><img src="${IMG(it.thumb || it.image)}" decoding="async" alt="${esc(it.title)}" loading="lazy" />${it.is_new ? '<em class="neu">NEU</em>' : ''}<span class="xi" aria-hidden="true"><i>${ic(Heart)}</i><i>${ic(Bookmark)}</i></span><span class="xg"><b>${esc(it.title.split(' – ')[0])}</b><span class="xg__r"><em>${money(it.price)}</em>${(it.sizes_available || []).slice(0, 4).map((z) => `<i>${esc(String(z).replace(/^EU\s*/, ''))}</i>`).join('')}${(it.sizes_available || []).length > 4 ? `<i>+${it.sizes_available.length - 4}</i>` : ''}</span></span></span>
      <span class="flip__b${back ? ' has-back' : ''}">${back ? `<img src="${IMG(back)}" alt="" loading="lazy" />` : ''}<span class="xc__o"><b>${esc(it.title.split(' – ')[0])}</b><span>${money(it.price)}</span>${back || !sz ? '' : `<small>${esc(sz)}</small>`}</span></span></span></a>`; };
  const feedPosts = posts.slice();
  const caption = (t) => esc(t).replace(/#[\p{L}\d]+/gu, (h) => `<span class="tagh">${h}</span>`);
  const postHtml = (p) => `<article class="post" data-p="${p.i}">
    <header class="post__head"><span class="ava ava--ring"><b>SN</b></span><span class="post__who"><b>${esc(who)}</b><small>Zürich</small></span><button class="pb post__more" type="button" aria-label="Im Shop ansehen">${ic(Ellipsis)}</button></header>
    <div class="post__media" tabindex="0" aria-label="Doppelklick: gefällt mir. Klick: Produkte zeigen">
      <div class="post__track">${p.items.map((it) => `<div class="post__slide sk"><img src="${IMG(it.image)}" alt="${esc(it.title)}" loading="lazy" decoding="async" draggable="false" /><button class="ptag" type="button" data-h="${it.handle}"><b>${esc(it.title)}</b><span>${money(it.price)}</span></button></div>`).join('')}</div>
      ${p.items.length > 1 ? `<button class="post__nav post__nav--p" type="button" aria-label="Zurück">${ic(ChevronLeft)}</button><button class="post__nav post__nav--n" type="button" aria-label="Weiter">${ic(ChevronRight)}</button>` : ''}
      <span class="post__heart">${ic(Heart)}</span>
      <span class="post__peek" aria-hidden="true"><span>${ic(Heart)}<b class="peek-n">0</b></span><span>${ic(MessageCircle)}<b>${p.items.length}</b></span></span>
    </div>
    ${p.items.length > 1 ? `<div class="post__dots" aria-hidden="true">${p.items.map((_, k) => `<i${k ? '' : ' class="on"'}></i>`).join('')}</div>` : ''}
    <div class="post__bar"><button class="pb like" type="button" aria-label="Gefällt mir" aria-pressed="false">${ic(Heart)}</button><button class="pb cmt" type="button" aria-label="Produkt ansehen">${ic(MessageCircle)}</button><button class="pb share" type="button" aria-label="Teilen">${ic(Send)}</button><button class="pb save" type="button" aria-label="Speichern" aria-pressed="false">${ic(Bookmark)}</button></div>
    <p class="post__likes">Gefällt dir das? Doppelklick aufs Bild.</p>
    <p class="post__cap"><b>${esc(who)}</b> ${caption(p.cap)}</p><button class="post__mehr" type="button">… mehr</button>
    <p class="post__date"><a href="seite.html#/lookbook">Ganzes Lookbook ansehen</a></p>
  </article>`;

  host.innerHTML = `<section class="feed" id="feed" aria-label="Beiträge"><h2 class="soc__h">Beiträge</h2><div class="feed__grid">${feedPosts.map(postHtml).join('')}</div></section>
    <section class="tenues" id="tenues" aria-label="Looks"></section>
    ${reels.length ? videosHtml(reels, IMG, esc) : ''}
    <section class="prof" id="profil" aria-label="Profil">
      <header class="prof__head"><span class="ava ava--xl ava--spin"><b>SN</b></span><div class="prof__id"><h2 class="prof__name">${esc(who)}</h2>
        <p class="prof__open" id="profOpen" role="status"><i></i><span></span></p>
        <p class="prof__bio"><b>SN Zürich</b> · Sneakers, Kleidung und Caps<br />${content.store.address.map(esc).join(', ')}<br />${esc(content.store.hours)}</p>
        <p class="prof__nums"><span><b>${shopItems.length}</b> Produkte</span><span><b>${reels.length}</b> Videos</span></p></div></header>
      <div class="prof__acts"><a class="pa pa--main" href="${content.store.instagram.url}" target="_blank" rel="noopener" data-ext>Folgen</a><a class="pa" href="${content.store.directionsUrl}" target="_blank" rel="noopener" data-ext>${ic(MapPin)}Route</a><a class="pa" href="mailto:${content.store.email}" data-ext>${ic(Mail)}E-Mail</a><button class="pa pa--share" type="button">${ic(Send)}Teilen</button></div>
      <div class="prof__hl">${[['Store', 'Über uns', by('accessoires')[0]], ['Releases', 'Neuheiten', by('sneakers')[1]], ['Sneakers', 'Sneakers', by('sneakers')[0]], ['Caps', 'Caps & Beanies', by('casquettes')[0]]].map(([l, st, it]) => `<button class="hl" type="button" data-s="${st}"><span class="hl__ring"><img src="${IMG(it.image)}" alt="" loading="lazy" /></span>${l}</button>`).join('')}</div>
      <div class="prof__grid prof__six" aria-label="Aus den Lookbooks">${lookbook.profil.map((x) => `<a class="cell pg sk" href="seite.html#/lookbook" aria-label="${esc(x.title)} ansehen"><img src="${IMG(x.image)}" alt="${esc(x.title)}" loading="lazy" decoding="async" /></a>`).join('')}</div>
    </section>`;
  const modal = document.createElement('div'); modal.className = 'pmodal'; modal.hidden = true; modal.innerHTML = `<button class="pmodal__x" type="button" aria-label="Schliessen">${ic(X)}</button><div class="pmodal__in"></div>`; document.body.append(modal);
  const skWatch = (root) => root.querySelectorAll('.sk').forEach((cell) => { const im = cell.querySelector('img'); if (!im || cell.dataset.w) return; cell.dataset.w = 1; const ok = () => cell.classList.remove('sk'); if (im.complete && im.naturalWidth) return ok(); im.addEventListener('load', ok, { once: true }); im.addEventListener('error', ok, { once: true }); });
  skWatch(host);
  // catalogue complet : Explorer et profil se remplissent par paquets à l'approche du bas de la grille
  loadCatalogue(IMG).then((cat) => { const extra = cat.filter((x) => !uniq.has(x.handle)); if (!extra.length) return; extra.forEach((x) => uniq.set(x.handle, x));
    // recherche sur tout le catalogue (nom, marque, type)
    loadDetails(IMG).then((details) => { const list = [...uniq.values()].filter((x) => x.title && x.image && x.url);
      const api = initSearch({ items: list, details, IMG, money, esc, href: (it) => it.url, onOpen: () => lenis && lenis.stop(), onClose: () => lenis && lenis.start() });
      document.querySelector('.header__r .icon[aria-label="Rechercher"]')?.addEventListener('click', () => api.open()); });
    const nb = host.querySelector('.prof__nums b'); if (nb) nb.textContent = shopItems.length + extra.length;
  });

  const cards = [...host.querySelectorAll('.feed__grid .post')];
  if (reduce || !('IntersectionObserver' in window)) cards.forEach((c) => c.classList.add('in'));
  else { const wave = new IntersectionObserver((es) => { let k = 0; es.forEach((en) => { if (!en.isIntersecting) return; en.target.style.transitionDelay = `${(k++ * 0.05).toFixed(2)}s`; en.target.classList.add('in'); wave.unobserve(en.target); setTimeout(() => { en.target.style.transitionDelay = ''; }, 900); }); }, { rootMargin: '0px 0px -8% 0px' }); cards.forEach((c) => wave.observe(c)); }

  // ---------- Gespeichert (dans le header)
  const saved = new Map(), cartBtn = document.querySelector('.header__r .icon[aria-label="Panier"]');
  const sb = document.createElement('button'); sb.className = 'icon saved-btn'; sb.type = 'button'; sb.id = 'savedBtn'; sb.setAttribute('aria-label', 'Gespeichert'); sb.setAttribute('aria-expanded', 'false');
  sb.innerHTML = `${ic(Bookmark)}<span class="saved-n" id="savedN" hidden>0</span>`; cartBtn && cartBtn.before(sb);
  const sl = document.createElement('div'); sl.className = 'saved'; sl.id = 'savedList'; sl.hidden = true; document.body.append(sl);
  addEventListener('sn:save', (e) => { const d = e.detail, it = d.it; if (d.query) { d.on = saved.has(it.handle); return; } d.on = !saved.has(it.handle); d.on ? saved.set(it.handle, it) : saved.delete(it.handle); drawSaved(); }); // la fiche produit partage la même liste
  const drawSaved = () => { const n = document.getElementById('savedN'); n.hidden = !saved.size; n.textContent = saved.size;
    sl.innerHTML = `<p class="saved__h">Gespeichert</p>${saved.size ? [...saved.values()].map((it) => `<a href="${it.url}"><img src="${IMG(it.image)}" alt="" /><span><b>${esc(it.title)}</b><small>${money(it.price)}</small></span></a>`).join('') : '<p class="saved__e">Noch nichts gespeichert. Tippe bei einem Beitrag auf das Lesezeichen.</p>'}`; };
  drawSaved();
  sb.addEventListener('click', () => { sl.hidden = !sl.hidden; sb.setAttribute('aria-expanded', !sl.hidden); });

  // produits proposés avec chaque reel (choisis à l'œil : marque ou type de pièce visible)
  const reelItems = (r) => { const th = all.filter((x) => x.title && /thug club/i.test(`${x.vendor} ${x.title}`)); return (['03', '04', '05'].includes(String(r.n).padStart(2, '0')) && th.length ? th : by('sneakers')).slice(0, 4); };
  const sheet = document.createElement('div'); sheet.className = 'rsheet'; sheet.hidden = true; sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-label', 'Passende Teile'); document.body.append(sheet);
  const closeSheet = () => { if (sheet.hidden) return; sheet.classList.remove('on'); setTimeout(() => { sheet.hidden = true; }, reduce ? 0 : 320); };
  const openSheet = (r) => { sheet.innerHTML = `<div class="rsheet__in"><header><b>Passende Teile</b><button type="button" class="rsheet__x" aria-label="Schliessen">${ic(X)}</button></header><ul>${reelItems(r).map((it) => `<li><a href="${it.url}"><span class="rsheet__th"><img src="${IMG(it.image)}" alt="" /></span><span><b>${esc(it.title.split(' – ')[0])}</b><small>${money(it.price)}</small></span></a></li>`).join('')}</ul></div>`;
    sheet.hidden = false; requestAnimationFrame(() => sheet.classList.add('on')); sheet.querySelector('.rsheet__x').focus({ preventScroll: true }); };
  sheet.addEventListener('click', (e) => { if (e.target === sheet || e.target.closest('.rsheet__x') || e.target.closest('a')) closeSheet(); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape') closeSheet(); });
  // profil : onglets avec soulignement animé, badge « ouvert / fermé » calculé sur les horaires officiels (heure de Zurich)
  const line = host.querySelector('.ptabs__line'), moveLine = () => { const on = line && host.querySelector('.ptab.on'); if (on) { line.style.width = `${on.offsetWidth}px`; line.style.transform = `translateX(${on.offsetLeft}px)`; } };
  const setTab = (pt) => { host.querySelectorAll('.ptab').forEach((b) => { b.classList.toggle('on', b === pt); b.setAttribute('aria-selected', b === pt); }); host.querySelectorAll('[data-pane]').forEach((p) => { p.hidden = p.dataset.pane !== pt.dataset.t; }); moveLine(); host.querySelectorAll('[data-pane]:not([hidden]) .sk').forEach((x) => x.classList.remove('sk')); };
  requestAnimationFrame(moveLine); addEventListener('resize', moveLine); document.fonts && document.fonts.ready.then(moveLine);
  { const DAYS = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'], sched = {}; // « Mo–Fr 11–19 · Sa 10–18 »
    content.store.hours.split('·').forEach((part) => { const m = part.trim().match(/^([A-Za-z]{2})(?:\s*[–-]\s*([A-Za-z]{2}))?\s+(\d{1,2})(?::(\d{2}))?\s*[–-]\s*(\d{1,2})(?::(\d{2}))?/); if (!m) return; const a = DAYS.indexOf(m[1]), b = m[2] ? DAYS.indexOf(m[2]) : a; for (let d = a; d <= b; d++) sched[d] = [+m[3] * 60 + +(m[4] || 0), +m[5] * 60 + +(m[6] || 0)]; });
    const hm = (t) => `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`;
    const tick = () => { const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Zurich', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date()).map((x) => [x.type, x.value]));
      const d = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].indexOf(p.weekday), now = (+p.hour % 24) * 60 + +p.minute, el = host.querySelector('#profOpen'), today = sched[d], open = !!today && now >= today[0] && now < today[1]; let txt = `Jetzt geöffnet · bis ${today ? hm(today[1]) : ''}`;
      if (!open) { txt = 'Geschlossen'; for (let k = 0; k < 8; k++) { const dd = (d + k) % 7, s2 = sched[dd]; if (s2 && (k > 0 || now < s2[0])) { txt = `Geschlossen · öffnet ${k === 0 ? '' : k === 1 ? 'morgen ' : DAYS[dd] + ' '}um ${hm(s2[0])}`; break; } } }
      el.classList.toggle('is-open', open); el.dataset.open = open; el.querySelector('span').textContent = txt; };
    tick(); setInterval(tick, 60000); }
  // ---------- Interactions
  const pulse = (root) => { const h = root.querySelector('.post__heart'); if (reduce) { h.style.opacity = 1; setTimeout(() => { h.style.opacity = 0; }, 500); return; }
    gsap.timeline().fromTo(h, { opacity: 0, scale: 0.2 }, { opacity: 1, scale: 1.15, duration: 0.22, ease: 'back.out(3)' }).to(h, { scale: 1, duration: 0.14 }).to(h, { opacity: 0, scale: 1.3, duration: 0.35, delay: 0.3, ease: 'power2.in' }); };
  const like = (root, on) => { const b = root.querySelector('.like'), was = b.getAttribute('aria-pressed') === 'true', now = on === undefined ? !was : on;
    root.classList.toggle('is-liked', now); b.setAttribute('aria-pressed', now);
    if (now && !was && !reduce) gsap.fromTo(b, { scale: 0.6 }, { scale: 1, duration: 0.5, ease: 'elastic.out(1.2,.4)' });
    const pk = root.querySelector('.peek-n'); if (pk) pk.textContent = now ? 1 : 0;
    const l = root.querySelector('.post__likes'); if (l) l.textContent = now ? 'Gefällt 1 Mal' : 'Gefällt dir das? Doppelklick aufs Bild.'; };
  const slideIdx = (post) => { const t = post.querySelector('.post__track'); return Math.round(t.scrollLeft / t.clientWidth); };
  let clickT = 0;
  document.addEventListener('dblclick', (e) => { const m = e.target.closest('.post__media'); if (!m || e.target.closest('.pb, .ptag, .post__nav')) return; clearTimeout(clickT); const root = m.closest('.post') || m; like(root, true); pulse(root); });
  document.addEventListener('click', (e) => {
    if (!e.target.closest('#savedList, #savedBtn')) { sl.hidden = true; sb.setAttribute('aria-expanded', 'false'); }
    if (e.target.closest('.pmodal__x') || e.target === modal) { modal.hidden = true; lenis && lenis.start(); return; }
    const hs = e.target.closest('.hl[data-s]'); if (hs) return fil.openStory(hs.dataset.s, hs);
    const pt = e.target.closest('.ptab'); if (pt) return setTab(pt);
    if (e.target.closest('.pa--share')) { const u = location.origin + location.pathname + '#profil'; return (navigator.share ? navigator.share({ title: 'SN Zürich', url: u }) : navigator.clipboard.writeText(u)).then(() => navigator.share || toast('Link kopiert')).catch(() => {}); }
    const hl = e.target.closest('.hl'); if (hl) { e.preventDefault(); return goTo(hl.getAttribute('href')); }
    const cell = e.target.closest('button.cell'); // les tuiles produit sont des liens : la fiche s'en charge
    if (cell) { modal.querySelector('.pmodal__in').innerHTML = postHtml(posts[+cell.dataset.p]); modal.querySelectorAll('.sk').forEach((s) => s.classList.remove('sk')); modal.hidden = false; lenis && lenis.stop(); return modal.querySelector('.pmodal__x').focus(); }
    const root = e.target.closest('.post'); if (!root) return;
    const tag = e.target.closest('.ptag'); if (tag) { modal.hidden = true; lenis && lenis.start(); return highlight(byH(tag.dataset.h) || posts.flatMap((x) => x.items).find((x) => x.handle === tag.dataset.h)); }
    if (e.target.closest('.like')) return like(root);
    const sh = e.target.closest('.share'); if (sh) { const url = sh.dataset.url || posts[+root.dataset.p].items[slideIdx(root)].url; return (navigator.clipboard ? navigator.clipboard.writeText(url) : Promise.reject()).then(() => toast('Link kopiert'), () => toast(url)); }
    if (!root.classList.contains('post')) return;
    const p = posts[+root.dataset.p], it = p.items[Math.min(p.items.length - 1, slideIdx(root))];
    if (e.target.closest('.post__mehr')) { root.classList.add('is-full'); return; }
    if (e.target.closest('.cmt, .post__more')) { modal.hidden = true; lenis && lenis.start(); return openFiche(it); }
    const sv = e.target.closest('.save'); if (sv) { const on = !saved.has(it.handle); on ? saved.set(it.handle, it) : saved.delete(it.handle); sv.setAttribute('aria-pressed', on); drawSaved(); toast(on ? 'Gespeichert' : 'Entfernt'); if (on && !reduce) gsap.fromTo(sv, { y: -6 }, { y: 0, duration: 0.5, ease: 'bounce.out' }); return; }
    const nav = e.target.closest('.post__nav'); if (nav) { const t = root.querySelector('.post__track'); return t.scrollBy({ left: (nav.classList.contains('post__nav--n') ? 1 : -1) * t.clientWidth, behavior: reduce ? 'auto' : 'smooth' }); }
    if (e.target.closest('.post__media')) { clearTimeout(clickT); clickT = setTimeout(() => root.classList.toggle('show-tags'), 240); } // un clic simple pose les étiquettes produit
  });
  document.addEventListener('scroll', (e) => { const t = e.target; if (!t.classList || !t.classList.contains('post__track')) return; const k = Math.round(t.scrollLeft / t.clientWidth); t.closest('.post').querySelectorAll('.post__dots i').forEach((d, j) => d.classList.toggle('on', j === k)); }, true);
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !modal.hidden) { modal.hidden = true; lenis && lenis.start(); } });

  mountVideos({ reduce, onShop: (i) => openSheet(reels[i]) });

  // ---------- Barre d'onglets mobile
  const tabs = document.createElement('nav'); tabs.className = 'tabs'; tabs.setAttribute('aria-label', 'Schnellzugriff');
  tabs.innerHTML = [['Start', House, '#fil'], ['Suche', Search, '@search'], ...(reels.length ? [['Videos', Clapperboard, '#reels']] : [['Feed', Clapperboard, '#feed']]), ['Warenkorb', ShoppingBag, '@cart'], ['Profil', User, '#profil']].map(([l, I, h]) => `<button type="button" data-h="${h}" aria-label="${l}">${ic(I)}<span>${l}</span></button>`).join('');
  document.body.append(tabs);
  tabs.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; const h = b.dataset.h;
    if (h === '@cart') return cartBtn && cartBtn.click(); if (h === '@search') return document.querySelector('.header__r .icon[aria-label="Rechercher"]')?.click();
    tabs.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b)); goTo(h); });
}
