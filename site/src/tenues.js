// Passe 15B — section « Looks » (à la place d'Entdecken), reprise de references/ref-tenues.mp4 :
// grand titre sur 2 lignes avec « & », deux personnes en pied qui le traversent, flèches + swipe,
// clic sur une tenue = vue produit (photo en grand, miniatures, taille, couleur, « In den Warenkorb »).
// Personnes : vraies photos des Lookbooks publics de snstore.ch, détourées (scripts/derive-tenues.py).
import gsap from 'gsap';
import { createElement, ChevronLeft, ChevronRight, X, ShoppingBag } from 'lucide';
import looks from './tenues.json';
import mul from './multiply.json';
import { loadCatalogue } from './catalogue.js';

const ic = (I) => createElement(I).outerHTML;

export function initTenues({ IMG, money, esc, reduce, lenis, cart }) {
  const sec = document.querySelector('#tenues'); if (!sec) return;
  const slides = []; for (let i = 0; i < looks.length; i += 2) slides.push(looks.slice(i, i + 2));
  const pimg = (h) => IMG(`img/c/${mul.includes(h) ? 'm' : 'k'}/${h}.webp`);
  sec.innerHTML = `<div class="tn__in">
    <header class="tn__top"><span class="tn__ring"><span class="tn__av">SN</span></span><span class="tn__who"><b>@snstore.ch</b><small>Looks aus dem Lookbook</small></span></header>
    <div class="tn__stage" tabindex="0" aria-roledescription="Karussell" aria-label="Looks">
      <svg class="tn__doodle" viewBox="0 0 100 100" aria-hidden="true"><path d="M50 4 56 40 92 30 62 52 88 84 54 62 44 96 42 60 8 70 36 48 12 18 44 38Z" fill="none" stroke="currentColor" stroke-width=".7" stroke-linejoin="round"/></svg>
      <h2 class="tn__title"><span>Zürich</span><i>&amp;</i><span>Streetwear</span></h2>
      <p class="tn__txt" aria-live="polite"></p>
      <div class="tn__slides">${slides.map((s, i) => `<div class="tn__slide" data-s="${i}"${i ? ' hidden' : ''}>${s.map((l, k) => `<button type="button" class="tn__fig tn__fig--${k ? 'r' : 'l'}" data-look="${esc(l.id)}" aria-label="${esc(`${l.lookbook}, ${l.name}: Look ansehen`)}"><img src="${IMG(l.img)}" alt="${esc(`${l.lookbook}, ${l.name}`)}" draggable="false" ${i ? 'loading="lazy"' : ''}/></button>`).join('')}</div>`).join('')}</div>
      <button type="button" class="tn__nav tn__nav--p" aria-label="Vorheriger Look">${ic(ChevronLeft)}</button>
      <button type="button" class="tn__nav tn__nav--n" aria-label="Nächster Look">${ic(ChevronRight)}</button>
      <div class="tn__dots" role="tablist" aria-label="Looks">${slides.map((_, i) => `<button type="button" role="tab" class="tn__dot${i ? '' : ' on'}" aria-selected="${!i}" aria-label="Look ${i + 1} von ${slides.length}" data-d="${i}"></button>`).join('')}</div>
      <div class="tn__thumbs" aria-label="Teile des Looks"></div>
      <aside class="tn__panel" aria-label="Look kaufen" aria-hidden="true"></aside>
    </div></div>`;
  const stage = sec.querySelector('.tn__stage'), txt = sec.querySelector('.tn__txt'), panel = sec.querySelector('.tn__panel'), thumbs = sec.querySelector('.tn__thumbs');
  const els = [...sec.querySelectorAll('.tn__slide')], dots = [...sec.querySelectorAll('.tn__dot')];
  let cur = 0, busy = false, open = null, sel = 0, cat = new Map();
  loadCatalogue(IMG).then((c) => { cat = new Map(c.map((x) => [x.handle, x])); });
  const label = () => { txt.textContent = slides[cur].map((l) => `${l.lookbook} · ${l.name}`).join('  /  '); };
  label();

  // tenue suivante : l'ancienne glisse dehors, la nouvelle entre du même côté (≈ 0,5 s, comme la référence)
  const go = (n, dir) => { n = (n + slides.length) % slides.length; if (busy || open || n === cur) return; const a = els[cur], b = els[n], d = dir || (n > cur ? 1 : -1);
    dots.forEach((x, i) => { x.classList.toggle('on', i === n); x.setAttribute('aria-selected', i === n); }); cur = n; label(); b.hidden = false;
    if (reduce) { a.hidden = true; return; }
    busy = true; gsap.fromTo(b, { xPercent: 60 * d, opacity: 0 }, { xPercent: 0, opacity: 1, duration: .55, ease: 'power3.out' });
    gsap.to(a, { xPercent: -60 * d, opacity: 0, duration: .45, ease: 'power3.in', onComplete: () => { a.hidden = true; gsap.set(a, { clearProps: 'all' }); busy = false; } }); };
  sec.querySelector('.tn__nav--p').addEventListener('click', () => go(cur - 1, -1));
  sec.querySelector('.tn__nav--n').addEventListener('click', () => go(cur + 1, 1));
  dots.forEach((d) => d.addEventListener('click', () => go(+d.dataset.d)));
  stage.addEventListener('keydown', (e) => { if (open) return; if (e.key === 'ArrowLeft') go(cur - 1, -1); if (e.key === 'ArrowRight') go(cur + 1, 1); });
  { let x0 = null, y0 = 0, moved = false; // swipe horizontal (le scroll vertical reste libre)
    stage.addEventListener('pointerdown', (e) => { x0 = e.clientX; y0 = e.clientY; moved = false; });
    stage.addEventListener('pointerup', (e) => { if (x0 == null || open) { x0 = null; return; } const dx = e.clientX - x0, dy = e.clientY - y0; x0 = null; if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy) * 1.4) { moved = true; go(cur + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1); } });
    stage.addEventListener('click', (e) => { if (moved) { moved = false; e.preventDefault(); e.stopPropagation(); } }, true); }

  // vue produit : la tenue choisie passe à gauche en grand, le panneau blanc entre par la droite, les miniatures tombent
  const draw = () => { const l = open, items = l.products.map((h) => cat.get(h)).filter(Boolean), it = items[sel] || items[0]; if (!it) return;
    const sizes = (it.options && Object.values(it.options)[0]) || [], av = new Set(it.sizes_available || []), first = sizes.find((s) => av.has(s)), col = (it.title.split(' – ')[1] || '').trim();
    thumbs.innerHTML = items.map((p, i) => `<button type="button" class="tn__th${i === sel ? ' on' : ''}" data-i="${i}" aria-label="${esc(p.title)}" aria-pressed="${i === sel}"><img src="${pimg(p.handle)}" alt="" /></button>`).join('');
    panel.innerHTML = `<button type="button" class="tn__x" aria-label="Zurück zu den Looks">${ic(X)}</button>
      <p class="tn__lb">${esc(l.lookbook)} · ${esc(l.name)}</p>
      <h3 class="tn__name">${esc(it.title.split(' – ')[0])}</h3><p class="tn__price">${money(it.price)}</p>
      ${sizes.length ? `<p class="tn__k">Grösse</p><div class="tn__sizes" role="radiogroup" aria-label="Grösse">${sizes.map((s) => `<button type="button" class="tn__sz${s === first ? ' on' : ''}" role="radio" aria-checked="${s === first}"${av.has(s) ? '' : ' disabled'}>${esc(s)}</button>`).join('')}</div>` : ''}
      ${col ? `<p class="tn__k">Farbe</p><p class="tn__col">${esc(col)}</p>` : ''}
      <p class="tn__desc">${esc(l.desc || '')}</p>
      <button type="button" class="tn__add"${first || !sizes.length ? '' : ' disabled'}>${ic(ShoppingBag)}<span>${first || !sizes.length ? 'In den Warenkorb' : 'Ausverkauft'}</span></button>
      <p class="tn__k">Alle Teile im Look</p>
      <ul class="tn__list">${items.map((p, i) => `<li><button type="button" class="tn__li${i === sel ? ' on' : ''}" data-i="${i}"><img src="${pimg(p.handle)}" alt="" /><span>${esc(p.title)}</span><b>${money(p.price)}</b></button></li>`).join('')}</ul>`;
    panel._it = it; };
  const show = (fig) => { const l = looks.find((x) => x.id === fig.dataset.look); if (!l || busy || open) return; open = l; sel = 0; draw();
    stage.classList.add('is-open'); fig.classList.add('is-sel'); panel.setAttribute('aria-hidden', 'false');
    if (!reduce) gsap.fromTo(thumbs.children, { yPercent: -160, opacity: 0 }, { yPercent: 0, opacity: 1, duration: .6, ease: 'power3.out', stagger: .08, delay: .25 });
    setTimeout(() => panel.querySelector('.tn__x')?.focus({ preventScroll: true }), 500); };
  const hide = () => { if (!open) return; const f = stage.querySelector('.tn__fig.is-sel'); stage.classList.remove('is-open'); f && f.classList.remove('is-sel'); panel.setAttribute('aria-hidden', 'true'); open = null; f && f.focus({ preventScroll: true }); };
  stage.addEventListener('click', (e) => { const f = e.target.closest('.tn__fig'); if (f && !open) return show(f);
    if (e.target.closest('.tn__x')) return hide();
    const pick = e.target.closest('.tn__th, .tn__li'); if (pick) { sel = +pick.dataset.i; return draw(); }
    const sz = e.target.closest('.tn__sz'); if (sz && !sz.disabled) { panel.querySelectorAll('.tn__sz').forEach((b) => { b.classList.toggle('on', b === sz); b.setAttribute('aria-checked', b === sz); }); return; }
    if (e.target.closest('.tn__add') && panel._it && cart) { const s = panel.querySelector('.tn__sz.on')?.textContent || ''; cart.addToCart(panel._it, s === 'One Size' ? '' : s, thumbs.children[sel] || null); } });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && open) hide(); });
  lenis && lenis.resize && lenis.resize();
  // Passe 17 : entrée du titre (les deux mots sortent de leur masque, le « & » tourne) à la première arrivée dans l'écran
  { const sec = document.querySelector('#tenues'); if (reduce) sec.classList.add('is-in'); else new IntersectionObserver(([e], o) => { if (e.isIntersecting) { sec.classList.add('is-in'); o.disconnect(); } }, { threshold: .3 }).observe(sec); }
  return { go, hide };
}
