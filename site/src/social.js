// Passe « réseau social » : feed de posts, reels, profil, barre d'onglets mobile. Codes d'usage d'une app sociale, icônes Lucide, aucun élément de marque tiers.
import gsap from 'gsap';
import { Flip } from 'gsap/Flip';
gsap.registerPlugin(Flip);
import { createElement, Disc3, MapPin, Mail, LayoutGrid, Tag, Heart, MessageCircle, Send, Bookmark, Ellipsis, Volume2, VolumeX, House, Search, Clapperboard, ShoppingBag, User, ChevronLeft, ChevronRight, X } from 'lucide';
import reels from './reels.json';
import { loadCatalogue } from './catalogue.js';
import vues from './vues.json';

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
  const goTo = (sel) => { const el = document.querySelector(sel); if (el) lenis ? lenis.scrollTo(el, { duration: reduce ? 0 : 1.2 }) : el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); };
  const openFiche = (it) => { const a = document.createElement('a'); a.href = it.url; a.hidden = true; document.body.append(a); a.click(); a.remove(); };
  const highlight = (it) => { if (!(fil && fil.showByHandle && fil.showByHandle(it.handle))) openFiche(it); };

  const toastEl = document.createElement('div'); toastEl.className = 'stoast'; toastEl.setAttribute('role', 'status'); toastEl.hidden = true; document.body.append(toastEl);
  let toastT = 0; const toast = (t) => { toastEl.textContent = t; toastEl.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { toastEl.hidden = true; }, 2200); };

  // ---------- Posts (photos produits de la boutique, en attendant ses vraies publications)
  const posts = [
    [by('sneakers').slice(0, 3), 'Neue Paare im Regal. Komm vorbei und probier sie an der Münstergasse an. #sneakers #zürich #snstore'],
    [by('vetements').slice(0, 2), 'Hoodie-Wetter in Zürich: weich, schwer, gemacht für die kalten Tage. #streetwear #hoodie #zürich'],
    [by('casquettes').slice(0, 3), 'Kopfsache: Beanies und Caps, die den Winter mitmachen. #beanie #caps #snstore'],
    [by('sneakers').slice(3, 5), 'Zwei Paare, zwei Farben. Welches nimmst du mit? #wallabee #sneakers #zürich'],
    [by('accessoires').slice(0, 3), 'Kleine Dinge, grosse Wirkung: von Socken bis Teppich. #accessoires #snstore'],
    [by('vetements').slice(5, 8), 'Von Kopf bis Fuss, direkt vom Draht. #outfit #streetwear #zürich'],
    [by('sneakers').slice(5, 8), 'Drei Silhouetten für jeden Tag. Welche trägst du zuerst? #sneakers #newbalance #zürich'],
    [by('casquettes').slice(3, 6), 'Caps mit Charakter, frisch eingetroffen. #caps #streetwear #snstore'],
  ].filter((p) => p[0].length).map(([items, cap], i) => ({ i, items, cap, liked: false }));
  // carte produit qui se retourne en 3D : vue de dos si elle existe, sinon prix et tailles
  const shopItems = all.filter((x) => x.title && x.image && x.url), isRug = (x) => /rug|teppich/i.test(x.title);
  const flipCard = (it, k, _a, extra = '') => { const vs = vues[it.handle], back = vs && vs.length > 1 ? vs[1] : null, sz = (it.sizes_available || []).slice(0, 6).map((z) => String(z).replace(/^EU\s*/, '')).join(' · ');
    return `<a class="cell flip${extra}" href="${it.url}" data-cat="${isRug(it) ? 'rug' : it.category}" data-h="${it.handle}"><span class="flip__in"><span class="flip__f"><img src="${IMG(it.thumb || it.image)}" decoding="async" alt="${esc(it.title)}" loading="lazy" />${it.is_new ? '<em class="neu">NEU</em>' : ''}<span class="xi" aria-hidden="true"><i>${ic(Heart)}</i><i>${ic(Bookmark)}</i></span><span class="xg"><b>${esc(it.title.split(' – ')[0])}</b><span class="xg__r"><em>${money(it.price)}</em>${(it.sizes_available || []).slice(0, 4).map((z) => `<i>${esc(String(z).replace(/^EU\s*/, ''))}</i>`).join('')}${(it.sizes_available || []).length > 4 ? `<i>+${it.sizes_available.length - 4}</i>` : ''}</span></span></span>
      <span class="flip__b${back ? ' has-back' : ''}">${back ? `<img src="${IMG(back)}" alt="" loading="lazy" />` : ''}<span class="xc__o"><b>${esc(it.title.split(' – ')[0])}</b><span>${money(it.price)}</span>${back || !sz ? '' : `<small>${esc(sz)}</small>`}</span></span></span></a>`; };
  // Explorer : mosaïque de produits (un post par produit, ouvert en modale) et de reels
  { const seenP = new Set(); posts.forEach((p) => { p.items = p.items.filter((it) => !seenP.has(it.handle) && seenP.add(it.handle)); }); for (let k = posts.length - 1; k >= 0; k--) if (!posts[k].items.length) posts.splice(k, 1); posts.forEach((p, k) => { p.i = k; }); }
  const feedPosts = posts.slice(), inFeed = new Set(feedPosts.map((p) => p.items[0].handle));
  const xp = all.filter((x) => !inFeed.has(x.handle)).slice(0, 14).map((it, k) => ({ i: feedPosts.length + k, items: [it], cap: it.title, liked: false })); posts.push(...xp);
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
    <p class="post__date">${p.items.some((it) => it.is_new) ? 'Neu im Shop' : 'Im Shop erhältlich'}</p>
  </article>`;

  // ---------- Reels (vidéos publiques de la boutique, si récupérées)
  const nf = (n) => (n >= 1e6 ? `${(n / 1e6).toFixed(1)} Mio.` : n >= 1e3 ? `${(n / 1e3).toFixed(1)} Tsd.` : String(n));
  const ago = (ts) => { const d = Math.max(1, Math.round((Date.now() / 1000 - ts) / 86400)); return d < 7 ? `vor ${d} ${d === 1 ? 'Tag' : 'Tagen'}` : d < 60 ? `vor ${Math.round(d / 7)} Wochen` : `vor ${Math.round(d / 30)} Monaten`; };
  const reelHtml = (r, i) => `<div class="reel${r.land ? ' reel--land' : ''}" data-r="${i}"><div class="reel__box">${r.land ? `<video class="reel__bg" muted loop playsinline preload="none" poster="${IMG(r.poster)}" data-src="${IMG(r.video)}" aria-hidden="true" tabindex="-1"></video>` : ''}<video class="reel__v" muted loop playsinline preload="none" poster="${IMG(r.poster)}" data-src="${IMG(r.video)}"></video>
    <span class="post__heart">${ic(Heart)}</span>
      <div class="reel__ov"><p class="reel__id"><span class="ava ava--sm"><b>${esc((r.account || who).slice(0, 2).toUpperCase())}</b></span><b>${esc(r.account || who)}</b><button class="reel__follow" type="button" aria-pressed="false">Folgen</button></p>${r.caption ? `<p class="reel__cap">${caption(r.caption)}</p>` : ''}
        <p class="reel__audio"><span class="reel__disc">${ic(Disc3)}</span><span>Originalton · ${esc(r.account || who)}</span><span class="reel__wave" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span></p>
        <button class="reel__shop" type="button" data-r="${i}">${ic(ShoppingBag)}<span>Produkte ansehen</span></button></div>
      <div class="reel__prog"><i></i></div><div class="reel__segs" aria-hidden="true">${reels.map((_, k) => `<i class="${k < i ? 'done' : k === i ? 'cur' : ''}"><b></b></i>`).join('')}</div></div>
    <div class="reel__side"><button class="pb like" type="button" aria-label="Gefällt mir" aria-pressed="false">${ic(Heart)}</button><a class="pb" href="${r.url}" target="_blank" rel="noopener" data-ext aria-label="Original ansehen">${ic(MessageCircle)}</a><button class="pb share" type="button" aria-label="Teilen" data-url="${r.url}">${ic(Send)}</button><button class="pb snd" type="button" aria-label="Ton einschalten" aria-pressed="false">${ic(VolumeX)}</button></div>
    <div class="reel__txt"><b class="reel__who">@${esc(r.account || who)}</b>${r.caption ? `<p>${caption(r.caption)}</p>` : ''}<small>${[r.views != null ? `${nf(r.views)} Aufrufe` : '', r.ts ? ago(r.ts) : ''].filter(Boolean).join(' · ')}</small></div></div>`;

  host.innerHTML = `<section class="feed" id="feed" aria-label="Beiträge"><h2 class="soc__h">Beiträge</h2><div class="feed__grid">${feedPosts.map(postHtml).join('')}</div></section>
    <section class="explore" id="explore" aria-label="Entdecken"><h2 class="soc__h">Entdecken</h2>
      <div class="chips" role="toolbar" aria-label="Kategorien">${[['all', 'Alle'], ['sneakers', 'Sneakers'], ['vetements', 'Kleidung'], ['casquettes', 'Caps'], ['rug', 'Rugs']].map(([k, l], i) => `<button type="button" class="chip${i ? '' : ' on'}" data-f="${k}" aria-pressed="${!i}">${l}</button>`).join('')}</div>
      <div class="explore__grid">${(() => { const t = shopItems.map((it, k) => flipCard(it, k, null, ` xc${k % 10 === 2 ? ' cell--big' : ''} sk`));
        reels.forEach((r, i) => t.splice(Math.min(t.length, 4 + i * 6), 0, `<button class="cell xc cell--reel sk" type="button" data-r="${i}" data-cat="reel" data-v="${IMG(r.video)}" aria-label="Reel öffnen"><img src="${IMG(r.poster)}" alt="" loading="lazy" />${ic(Clapperboard)}</button>`)); return t.join(''); })()}</div></section>
    ${reels.length ? `<section class="reels" id="reels" aria-label="Reels"><h2 class="soc__h">Reels</h2><div class="reels__wrap"><button class="reels__nav reels__nav--p" type="button" aria-label="Voriges Reel">${ic(ChevronLeft)}</button><div class="reels__scroll" data-lenis-prevent-horizontal tabindex="0">${reels.map(reelHtml).join('')}</div><button class="reels__nav reels__nav--n" type="button" aria-label="Nächstes Reel">${ic(ChevronRight)}</button></div></section>` : ''}
    <section class="prof" id="profil" aria-label="Profil">
      <header class="prof__head"><span class="ava ava--xl ava--spin"><b>SN</b></span><div class="prof__id"><h2 class="prof__name">${esc(who)}</h2>
        <p class="prof__open" id="profOpen" role="status"><i></i><span></span></p>
        <p class="prof__bio"><b>SN Zürich</b> · Sneakers, Kleidung und Caps<br />${content.store.address.map(esc).join(', ')}<br />${esc(content.store.hours)}</p>
        <p class="prof__nums"><span><b>${shopItems.length}</b> Produkte</span><span><b>${reels.length}</b> Reels</span></p></div></header>
      <div class="prof__acts"><a class="pa pa--main" href="${content.store.instagram.url}" target="_blank" rel="noopener" data-ext>Folgen</a><a class="pa" href="${content.store.directionsUrl}" target="_blank" rel="noopener" data-ext>${ic(MapPin)}Route</a><a class="pa" href="mailto:${content.store.email}" data-ext>${ic(Mail)}E-Mail</a><button class="pa pa--share" type="button">${ic(Send)}Teilen</button></div>
      <div class="prof__hl">${[['Store', 'Über uns', by('accessoires')[0]], ['Releases', 'Neuheiten', by('sneakers')[1]], ['Sneakers', 'Sneakers', by('sneakers')[0]], ['Caps', 'Caps & Beanies', by('casquettes')[0]]].map(([l, st, it]) => `<button class="hl" type="button" data-s="${st}"><span class="hl__ring"><img src="${IMG(it.image)}" alt="" loading="lazy" /></span>${l}</button>`).join('')}</div>
      <div class="ptabs" role="tablist" aria-label="Profil">${[['posts', 'Beiträge', LayoutGrid], ['reels', 'Reels', Clapperboard], ['tagged', 'Markiert', Tag]].map(([k, l, I], i) => `<button type="button" role="tab" class="ptab${i ? '' : ' on'}" aria-selected="${!i}" data-t="${k}">${ic(I)}<span>${l}</span></button>`).join('')}<i class="ptabs__line"></i></div>
      <div class="prof__grid" data-pane="posts">${shopItems.map(flipCard).join('')}</div>
      <div class="prof__grid prof__grid--reels" data-pane="reels" hidden>${reels.map((r, i) => `<button class="cell cell--reel sk" type="button" data-r="${i}" aria-label="Reel öffnen"><img src="${IMG(r.poster)}" alt="" loading="lazy" />${ic(Clapperboard)}</button>`).join('')}</div>
      <div class="prof__grid" data-pane="tagged" hidden>${shop.look.map((it) => `<a class="cell tg" href="${it.url}"><img src="${IMG(it.image2 || it.image)}" alt="${esc(it.title)}" loading="lazy" /><span class="tg__l">${ic(Tag)}${esc(it.title.split(' – ')[0])}</span></a>`).join('')}</div>
    </section>`;
  const modal = document.createElement('div'); modal.className = 'pmodal'; modal.hidden = true; modal.innerHTML = `<button class="pmodal__x" type="button" aria-label="Schliessen">${ic(X)}</button><div class="pmodal__in"></div>`; document.body.append(modal);
  const skWatch = (root) => root.querySelectorAll('.sk').forEach((cell) => { const im = cell.querySelector('img'); if (!im || cell.dataset.w) return; cell.dataset.w = 1; const ok = () => cell.classList.remove('sk'); if (im.complete && im.naturalWidth) return ok(); im.addEventListener('load', ok, { once: true }); im.addEventListener('error', ok, { once: true }); });
  skWatch(host);
  // catalogue complet : Explorer et profil se remplissent par paquets à l'approche du bas de la grille
  let loadAllExplore = null;
  loadCatalogue(IMG).then((cat) => { const extra = cat.filter((x) => !uniq.has(x.handle)); if (!extra.length) return; extra.forEach((x) => uniq.set(x.handle, x));
    // posts tirés de tout le catalogue : nouveautés d'abord, catégories alternées, jamais un produit déjà posté
    { const usedP = new Set(posts.flatMap((p) => p.items.map((x) => x.handle))), pick = [], cats = ['sneakers', 'vetements', 'casquettes', 'accessoires'], pool = Object.fromEntries(cats.map((c) => [c, extra.filter((x) => x.category === c && !usedP.has(x.handle))]));
      for (let k = 0; pick.length < 6 && k < 24; k++) { const it = pool[cats[k % 4]].shift(); if (it) pick.push(it); }
      const grid = host.querySelector('.feed__grid'); pick.forEach((it) => { const p = { i: posts.length, items: [it], cap: `${it.is_new ? 'Neu im Store: ' : ''}${it.title}. Jetzt an der Münstergasse und online. #${it.vendor.toLowerCase().replace(/[^a-z0-9]/g, '')} #snstore #zürich`, liked: false }; posts.push(p); grid.insertAdjacentHTML('beforeend', postHtml(p)); grid.lastElementChild.classList.add('in'); }); skWatch(grid); }
    // recherche sur tout le catalogue (nom, marque, type)
    { const sr = document.createElement('div'); sr.className = 'srch'; sr.hidden = true; sr.setAttribute('role', 'dialog'); sr.setAttribute('aria-modal', 'true'); sr.setAttribute('aria-label', 'Suche');
      sr.innerHTML = `<div class="srch__bar"><input id="srchIn" type="search" placeholder="Sneakers, Marken, Hoodies …" aria-label="Im Katalog suchen" autocomplete="off" /><button type="button" class="srch__x" aria-label="Schliessen">${ic(X)}</button></div><p class="srch__n" aria-live="polite"></p><div class="srch__grid" data-lenis-prevent></div>`; document.body.append(sr);
      const inp = sr.querySelector('input'), grid = sr.querySelector('.srch__grid'), cnt = sr.querySelector('.srch__n'), list = [...uniq.values()].filter((x) => x.title && x.image && x.url), norm = (t) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      const hay = list.map((x) => norm(`${x.title} ${x.vendor} ${x.type}`));
      const draw = () => { const q = norm(inp.value.trim()).split(/\s+/).filter(Boolean), res = q.length ? list.filter((_, k) => q.every((w) => hay[k].includes(w))) : list.filter((x) => x.is_new);
        cnt.textContent = q.length ? (res.length ? `${res.length} Treffer` : `Nichts gefunden für „${inp.value.trim()}". Versuch es mit einer Marke oder „Hoodie".`) : 'Neu im Store';
        grid.innerHTML = res.slice(0, 60).map((it) => `<a class="srch__c" href="${it.url}"><span><img src="${IMG(it.thumb || it.image)}" alt="" loading="lazy" decoding="async" /></span><b>${esc(it.title)}</b><small>${money(it.price)}</small></a>`).join(''); };
      const close = () => { if (sr.hidden) return; sr.hidden = true; lenis && lenis.start(); }, open = () => { sr.hidden = false; lenis && lenis.stop(); draw(); inp.focus(); };
      document.querySelector('.header__r .icon[aria-label="Rechercher"]')?.addEventListener('click', open); inp.addEventListener('input', draw);
      sr.addEventListener('click', (e) => { if (e.target.closest('.srch__x') || e.target === sr) return close(); if (e.target.closest('.srch__c')) close(); }, true); addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); }); }
    const nb = host.querySelector('.prof__nums b'); if (nb) nb.textContent = shopItems.length + extra.length;
    // bouton « Mehr anzeigen » (24 par clic) : la page ne s'allonge que si le visiteur le demande ; un filtre charge tout le reste d'un coup
    const fill = (grid, cls) => { let i = 0; const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'more'; grid.after(btn);
      const label = () => { btn.textContent = `Mehr anzeigen (${extra.length - i})`; };
      const add = (n) => { const f = host.querySelector('.chip.on')?.dataset.f || 'all', base = grid.children.length; if (i >= extra.length) return;
        grid.insertAdjacentHTML('beforeend', extra.slice(i, i + n).map((it, k) => flipCard(it, base + k, null, cls(base + k))).join('')); i += n;
        if (grid.classList.contains('explore__grid')) [...grid.children].slice(base).forEach((el) => { el.hidden = !(f === 'all' || el.dataset.cat === f); });
        skWatch(grid); lenis && lenis.resize && lenis.resize(); if (i >= extra.length) btn.remove(); else label(); };
      label(); btn.addEventListener('click', () => add(24)); return add; };
    loadAllExplore =     fill(host.querySelector('.explore__grid'), (k) => ` xc${k % 10 === 2 ? ' cell--big' : ''} sk`); fill(host.querySelector('[data-pane="posts"]'), () => ' sk'); });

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

  const reelTo = (i) => { const sc = document.querySelector('.reels__scroll'), r = sc && sc.children[Math.max(0, Math.min(sc.children.length - 1, i))]; if (!r) return; const left = Math.max(0, Math.min(sc.scrollWidth - sc.clientWidth, r.offsetLeft - (sc.clientWidth - r.offsetWidth) / 2)); gsap.killTweensOf(sc);
    if (reduce) { sc.scrollLeft = left; return; } sc.style.scrollSnapType = 'none';
    // passe 15A : trajet piloté image par image, toujours dans le même sens et borné à la cible (plus de dépassement quand la page est chargée)
    const s0 = sc.scrollLeft, dir = Math.sign(left - s0) || 1, t0 = performance.now(), id = (sc._mv = (sc._mv || 0) + 1); let last = s0;
    const stepFn = (t) => { if (sc._mv !== id) return; const k = Math.min(1, Math.max(0, (t - t0) / 550)), e = 1 - Math.pow(1 - k, 3); let x = s0 + (left - s0) * e; x = dir > 0 ? Math.min(left, Math.max(last, x)) : Math.max(left, Math.min(last, x)); last = x; sc.scrollLeft = x; if (k < 1) requestAnimationFrame(stepFn); else { sc.scrollLeft = left; requestAnimationFrame(() => { if (sc._mv === id) { sc.scrollLeft = left; sc.style.scrollSnapType = ''; } }); } };
    requestAnimationFrame(stepFn); };
  // produits proposés avec chaque reel (choisis à l'œil : marque ou type de pièce visible)
  const reelItems = (r) => { const th = all.filter((x) => x.title && /thug club/i.test(`${x.vendor} ${x.title}`)); return (['03', '04', '05'].includes(String(r.n).padStart(2, '0')) && th.length ? th : by('sneakers')).slice(0, 4); };
  const sheet = document.createElement('div'); sheet.className = 'rsheet'; sheet.hidden = true; sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-label', 'Produkte zum Reel'); document.body.append(sheet);
  const closeSheet = () => { if (sheet.hidden) return; sheet.classList.remove('on'); setTimeout(() => { sheet.hidden = true; }, reduce ? 0 : 320); };
  const openSheet = (r) => { sheet.innerHTML = `<div class="rsheet__in"><header><b>Passend zu diesem Reel</b><button type="button" class="rsheet__x" aria-label="Schliessen">${ic(X)}</button></header><ul>${reelItems(r).map((it) => `<li><a href="${it.url}"><span class="rsheet__th"><img src="${IMG(it.image)}" alt="" /></span><span><b>${esc(it.title.split(' – ')[0])}</b><small>${money(it.price)}</small></span></a></li>`).join('')}</ul></div>`;
    sheet.hidden = false; requestAnimationFrame(() => sheet.classList.add('on')); sheet.querySelector('.rsheet__x').focus({ preventScroll: true }); };
  sheet.addEventListener('click', (e) => { if (e.target === sheet || e.target.closest('.rsheet__x') || e.target.closest('a')) closeSheet(); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape') closeSheet(); });
  // Entdecken : chips qui filtrent la mosaïque avec réorganisation animée (Flip) ; aperçu muet des vidéos au survol
  { const grid = host.querySelector('.explore__grid');
    host.querySelector('.chips').addEventListener('click', (e) => { const c = e.target.closest('.chip'); if (!c || c.classList.contains('on')) return; const f = c.dataset.f;
      host.querySelectorAll('.chip').forEach((b) => { b.classList.toggle('on', b === c); b.setAttribute('aria-pressed', b === c); });
      if (f !== 'all' && loadAllExplore) loadAllExplore(1e4); const cells = [...grid.children], st = reduce || cells.length > 90 ? null : Flip.getState(cells); cells.forEach((el) => { el.hidden = !(f === 'all' || el.dataset.cat === f); });
      st && Flip.from(st, { duration: .55, ease: 'power3.inOut', absolute: true, stagger: .008, onEnter: (els) => gsap.fromTo(els, { opacity: 0, scale: .8 }, { opacity: 1, scale: 1, duration: .4 }), onLeave: (els) => gsap.to(els, { opacity: 0, scale: .8, duration: .25 }) }); });
    grid.addEventListener('pointerover', (e) => { const c = e.target.closest('.cell--reel'); if (!c || c.querySelector('video') || e.pointerType === 'touch' || reduce) return; const v = document.createElement('video'); v.muted = true; v.loop = true; v.playsInline = true; v.src = c.dataset.v; c.append(v); v.play().catch(() => {}); });
    grid.addEventListener('pointerout', (e) => { const c = e.target.closest('.cell--reel'); if (c && !c.contains(e.relatedTarget)) c.querySelector('video')?.remove(); }); }
  // profil : onglets avec soulignement animé, badge « ouvert / fermé » calculé sur les horaires officiels (heure de Zurich)
  const line = host.querySelector('.ptabs__line'), moveLine = () => { const on = host.querySelector('.ptab.on'); if (on) { line.style.width = `${on.offsetWidth}px`; line.style.transform = `translateX(${on.offsetLeft}px)`; } };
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
  document.addEventListener('dblclick', (e) => { const m = e.target.closest('.post__media, .reel'); if (!m || e.target.closest('.pb, .ptag, .post__nav')) return; clearTimeout(clickT); const root = m.closest('.post') || m; like(root, true); pulse(root); });
  document.addEventListener('click', (e) => {
    if (!e.target.closest('#savedList, #savedBtn')) { sl.hidden = true; sb.setAttribute('aria-expanded', 'false'); }
    if (e.target.closest('.pmodal__x') || e.target === modal) { modal.hidden = true; lenis && lenis.start(); return; }
    const rn = e.target.closest('.reels__nav'); if (rn) { const c = document.querySelector('.reel.is-cur'); return reelTo((c ? +c.dataset.r : 0) + (rn.classList.contains('reels__nav--n') ? 1 : -1)); }
    const side = e.target.closest('.reel:not(.is-cur)'); if (side && !e.target.closest('.pb')) return reelTo(+side.dataset.r);
    const rs = e.target.closest('.reel__shop'); if (rs) return openSheet(reels[+rs.dataset.r]);
    const rf = e.target.closest('.reel__follow'); if (rf) { const on = rf.getAttribute('aria-pressed') !== 'true'; rf.setAttribute('aria-pressed', on); rf.textContent = on ? 'Gefolgt' : 'Folgen'; return; }
    const hs = e.target.closest('.hl[data-s]'); if (hs) return fil.openStory(hs.dataset.s, hs);
    const pt = e.target.closest('.ptab'); if (pt) return setTab(pt);
    if (e.target.closest('.pa--share')) { const u = location.origin + location.pathname + '#profil'; return (navigator.share ? navigator.share({ title: 'SN Zürich', url: u }) : navigator.clipboard.writeText(u)).then(() => navigator.share || toast('Link kopiert')).catch(() => {}); }
    const hl = e.target.closest('.hl'); if (hl) { e.preventDefault(); return goTo(hl.getAttribute('href')); }
    const cell = e.target.closest('button.cell'); // les tuiles produit sont des liens : la fiche s'en charge
    if (cell) { if (cell.dataset.r !== undefined) { goTo('#reels'); const sc = document.querySelector('.reels__scroll'); return sc && reelTo(+cell.dataset.r); }
      modal.querySelector('.pmodal__in').innerHTML = postHtml(posts[+cell.dataset.p]); modal.querySelectorAll('.sk').forEach((s) => s.classList.remove('sk')); modal.hidden = false; lenis && lenis.stop(); return modal.querySelector('.pmodal__x').focus(); }
    const root = e.target.closest('.post, .reel'); if (!root) return;
    const tag = e.target.closest('.ptag'); if (tag) { modal.hidden = true; lenis && lenis.start(); return highlight(byH(tag.dataset.h)); }
    if (e.target.closest('.like')) return like(root);
    const snd = e.target.closest('.snd'); if (snd) { const v = root.querySelector('.reel__v'); v.muted = !v.muted; snd.setAttribute('aria-pressed', !v.muted); snd.innerHTML = ic(v.muted ? VolumeX : Volume2); snd.setAttribute('aria-label', v.muted ? 'Ton einschalten' : 'Ton ausschalten'); root.classList.toggle('is-snd', !v.muted); return; }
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

  // ---------- Lecture des reels : seule la vidéo visible joue
  const sc = document.querySelector('.reels__scroll');
  if (sc) {
    let secOn = false, cur = null;
    const sync = () => sc.querySelectorAll('video').forEach((v) => { if (v.closest('.reel') === cur && secOn) { if (!v.src) v.src = v.dataset.src; v.play().catch(() => {}); } else v.pause(); });
    const pick = () => { const c = sc.scrollLeft + sc.clientWidth / 2; let best = null, d = 1e9; for (const r of sc.children) { const k = Math.abs(r.offsetLeft + r.offsetWidth / 2 - c); if (k < d) { d = k; best = r; } }
      if (best !== cur) { cur = best; for (const r of sc.children) r.classList.toggle('is-cur', r === cur); sync(); } }; // le reel actif est celui du centre
    let tick = 0; sc.addEventListener('scroll', () => { cancelAnimationFrame(tick); tick = requestAnimationFrame(pick); }, { passive: true }); addEventListener('resize', pick); pick();
    new IntersectionObserver((es) => { secOn = es[0].isIntersecting; sync(); }, { threshold: 0.5 }).observe(sc);
    sc.addEventListener('timeupdate', (e) => { const v = e.target; if (v.duration && v.classList.contains('reel__v')) { const p = `scaleX(${(v.currentTime / v.duration).toFixed(3)})`, r = v.closest('.reel'); r.querySelector('.reel__prog i').style.transform = p; r.querySelector('.reel__segs .cur b').style.transform = p; } }, true);
  }

  // ---------- Barre d'onglets mobile
  const tabs = document.createElement('nav'); tabs.className = 'tabs'; tabs.setAttribute('aria-label', 'Schnellzugriff');
  tabs.innerHTML = [['Start', House, '#fil'], ['Suche', Search, '@search'], ...(reels.length ? [['Reels', Clapperboard, '#reels']] : [['Feed', Clapperboard, '#feed']]), ['Warenkorb', ShoppingBag, '@cart'], ['Profil', User, '#profil']].map(([l, I, h]) => `<button type="button" data-h="${h}" aria-label="${l}">${ic(I)}<span>${l}</span></button>`).join('');
  document.body.append(tabs);
  tabs.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; const h = b.dataset.h;
    if (h === '@cart') return cartBtn && cartBtn.click(); if (h === '@search') return document.querySelector('.header__r .icon[aria-label="Rechercher"]')?.click();
    tabs.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b)); goTo(h); });
}
