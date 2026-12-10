// Passe 6B — « Look der Woche » (look à plat avec étiquettes produit) et lookbook en post carrousel empilé.
import noRelief from './norelief.json'; // produits dont le détourage déforme l'image : photo d'origine
import gsap from 'gsap';
import { createElement, ChevronLeft, ChevronRight, ShoppingBag } from 'lucide';
const ic = (I) => { const s = createElement(I); s.setAttribute('aria-hidden', 'true'); return s.outerHTML; };

export function initRich({ shop, IMG, money, esc, reduce, cart, cat }) {
  const uniq = new Map(); Object.values(shop).forEach((v) => (Array.isArray(v) ? v : [v]).forEach((it) => it && it.handle && it.image && !uniq.has(it.handle) && uniq.set(it.handle, it)));
  const all = [...uniq.values()], cut = (it) => (noRelief.includes(it.handle) ? IMG(`img/sticker/${it.handle}-1.webp`) : IMG(it.image.replace('img/p/', 'img/derive/').replace(/\.jpg$/, '.webp')));
  const pick = (re, cat) => all.find((x) => re.test(x.handle)) || all.find((x) => x.category === cat);

  // ---------- Look der Woche ----------
  const sec = document.querySelector('#feature'), hoodie = shop.feature[0];
  const look = [[hoodie, 'top', 'Hoodie'], [pick(/heavy-jogger-pants-black/, 'vetements'), 'pants', 'Hose'], [pick(/gel-nyc/, 'sneakers'), 'shoes', 'Sneakers'], [pick(/basic-beanie-black/, 'casquettes'), 'hat', 'Beanie']].filter((l) => l[0]);
  const sum = look.reduce((s, [it]) => s + it.price, 0);
  const keep = [...sec.querySelectorAll(':scope > .stk')]; sec.className = 'lw'; sec.setAttribute('aria-label', 'Look der Woche');
  sec.innerHTML = `<div class="lw__post"><header class="lw__head"><span class="ava ava--ring"><b>SN</b></span><span class="lw__who"><b>snstore.ch</b><small>Look der Woche</small></span></header>
      <div class="lw__board" id="featureImg">${look.map(([it, slot], i) => `<div class="lw__p lw__p--${slot}" style="--i:${i}"><img src="${cut(it)}" alt="${esc(it.title)}" loading="lazy" draggable="false" data-fb="${IMG(it.image)}" />
        <a class="lw__tag" href="${it.url}" style="--i:${i}"><i></i><span><b>${esc(it.title.split(' – ')[0])}</b><small>${money(it.price)}</small></span></a></div>`).join('')}</div></div>
    <div class="lw__side"><h2 class="lw__h">Look der Woche</h2><p class="lw__lead">${esc(hoodie.title.split(' – ')[0])}, kombiniert mit ${look.length - 1} Teilen aus dem Laden.</p>
      <ul class="lw__list">${look.map(([it, , lab]) => `<li><a href="${it.url}"><span class="lw__th"><img src="${IMG(it.image)}" alt="" loading="lazy" /></span><span><small>${lab}</small><b>${esc(it.title.split(' – ')[0])}</b></span><em>${money(it.price)}</em></a></li>`).join('')}</ul>
      <button class="lw__add" type="button">${ic(ShoppingBag)}<span>Ganzen Look in den Warenkorb</span><em>${money(sum)}</em></button><p class="lw__note" role="status"></p></div>`;
  sec.append(...keep); // stickers posés avant le chargement du catalogue
  sec.querySelectorAll('.lw__p img').forEach((im) => im.addEventListener('error', () => { im.src = im.dataset.fb; im.classList.add('is-photo'); }, { once: true }));
  if (reduce || !('IntersectionObserver' in window)) sec.classList.add('in'); else new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { sec.classList.add('in'); o.disconnect(); } }, { threshold: .35 }).observe(sec.querySelector('.lw__board'));
  sec.querySelector('.lw__add').addEventListener('click', (e) => { const b = e.currentTarget; if (b.disabled) return; b.disabled = true;
    look.forEach(([it], i) => setTimeout(() => cart.addToCart(it, String(it.sizes_available[0] || '').replace(/^EU\s*/, ''), sec.querySelectorAll('.lw__p img')[i]), reduce ? 0 : i * 160)); // les pièces volent une à une vers le panier
    sec.querySelector('.lw__note').textContent = `${look.length} Teile im Warenkorb. Grössen kannst du im Warenkorb prüfen.`; setTimeout(() => { b.disabled = false; }, 2200); });

  // ---------- Looks : chaque carte = une tenue composée de vraies pièces du catalogue ----------
  const pool = (cat && cat.length ? cat : all).filter((x) => x.image && x.price), used = new Set();
  const take = (re, c, vendor, skip = 0) => { const ok = pool.filter((x) => !used.has(x.handle) && x.category === c && (!re || re.test(x.title))); const it = (vendor && ok.find((x) => x.vendor === vendor)) || ok[skip % (ok.length || 1)]; if (it) used.add(it.handle); return it; };
  const TOP = /hoodie|jacket|sweater|crew|zip|tee|shirt|puffer|vest|jersey/i, BOT = /pants|jogger|denim|jeans|short|cargo/i;
  const looks = Array.from({ length: 5 }, (_, k) => { const top = take(TOP, 'vetements', null, k * 7), bot = take(BOT, 'vetements', top && top.vendor, k * 3), shoe = take(null, 'sneakers', null, k * 11), ex = take(null, k % 2 ? 'accessoires' : 'casquettes', null, k);
    return [[top, 'top'], [bot, 'bot'], [shoe, 'shoe'], [ex, 'ex']].filter((l) => l[0]); }).filter((l) => l.length >= 3);
  const lk = document.querySelector('#look'), n = looks.length; let i = 0; if (!n) return;
  const th = (it) => IMG(it.thumb || it.image), short = (it) => esc(it.title.split(' – ')[0]);
  lk.className = 'lk'; lk.style.removeProperty('--h');
  lk.innerHTML = `<header class="lk__head"><div><h2 class="soc__h">Looks</h2><p class="lk__sub">Komplette Outfits aus dem Store. Look antippen, Teile shoppen.</p></div><div class="lk__arrows"><button type="button" id="lookPrev" aria-label="Zurück">${ic(ChevronLeft)}</button><button type="button" id="lookNext" aria-label="Weiter">${ic(ChevronRight)}</button></div></header>
    <div class="lk__stage" tabindex="0" role="group" aria-roledescription="Karussell" aria-label="Looks"><span class="lk__n" aria-live="polite">1/${n}</span>
      ${looks.map((lo, k) => `<article class="lk__card lo" data-k="${k}" aria-label="Look ${k + 1}"><div class="lo__board">${lo.map(([it, slot], j) => `<div class="lo__p lo__p--${slot}" style="--i:${j}"><img src="${th(it)}" alt="${esc(it.title)}" draggable="false" ${k > 1 ? 'loading="lazy"' : ''} /><a class="lk__tag" href="${it.url}" style="--i:${j}"><i></i><span><b>${short(it)}</b><small>${money(it.price)}</small></span></a></div>`).join('')}</div>
        <footer class="lo__foot"><span><b>Look ${k + 1}</b><small>${lo.length} Teile · ${money(lo.reduce((s, [it]) => s + it.price, 0))}</small></span><button class="lo__shop" type="button">${ic(ShoppingBag)}<span>Look shoppen</span></button></footer></article>`).join('')}</div>
    <div class="lk__dots" aria-hidden="true">${looks.map((_, k) => `<i class="${k ? '' : 'on'}"></i>`).join('')}</div><p class="lk__note" role="status"></p>`;
  // les pièces arrivent une par une et s'assemblent ; les étiquettes suivent (délais CSS)
  const build = (c) => { if (reduce || !c) return; gsap.fromTo(c.querySelectorAll('.lo__p img'), { y: (j) => (j % 2 ? 70 : -70), x: (j) => (j % 2 ? 50 : -50), rotation: (j) => (j % 2 ? 16 : -16), scale: .6, opacity: 0 }, { y: 0, x: 0, rotation: 0, scale: 1, opacity: 1, duration: .75, ease: 'back.out(1.5)', stagger: .13, overwrite: true }); };
  lk.addEventListener('click', (e) => { const b = e.target.closest('.lo__shop'); if (!b || b.disabled) return; const c = b.closest('.lo'), lo = looks[+c.dataset.k], ims = c.querySelectorAll('.lo__p img'); b.disabled = true;
    lo.forEach(([it], j) => setTimeout(() => cart.addToCart(it, String((it.sizes_available || [])[0] || '').replace(/^EU\s*/, ''), ims[j]), reduce ? 0 : j * 170)); // tout le look vole vers le panier
    lk.querySelector('.lk__note').textContent = `${lo.length} Teile im Warenkorb. Grössen kannst du im Warenkorb prüfen.`; setTimeout(() => { b.disabled = false; }, 2400); });
  const stage = lk.querySelector('.lk__stage'), cards = [...lk.querySelectorAll('.lk__card')], dots = [...lk.querySelectorAll('.lk__dots i')];
  const place = (anim = true) => { cards.forEach((c, k) => { const d = k - i, behind = Math.min(d, 3), gone = d < 0;
      const to = gone ? { x: '-118%', y: 0, rotation: -9, scale: 1, opacity: 0 } : { x: behind * 26, y: behind * -10, rotation: behind * 2.4, scale: 1 - behind * .045, opacity: d > 3 ? 0 : 1 };
      c.style.zIndex = gone ? n + 1 : n - d; c.classList.toggle('is-top', d === 0); c.inert = d !== 0;
      reduce || !anim ? gsap.set(c, to) : gsap.to(c, { ...to, duration: .7, ease: 'expo.out', overwrite: true }); });
    dots.forEach((b, k) => b.classList.toggle('on', k === i)); lk.querySelector('.lk__n').textContent = `${i + 1}/${n}`;
    lk.querySelector('#lookPrev').disabled = i === 0; lk.querySelector('#lookNext').disabled = i === n - 1; };
  const go = (k) => { const v = Math.max(0, Math.min(n - 1, k)); if (v === i) return place(); i = v; place(); build(cards[i]); };
  lk.querySelector('#lookPrev').addEventListener('click', () => go(i - 1)); lk.querySelector('#lookNext').addEventListener('click', () => go(i + 1));
  stage.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') go(i + 1); else if (e.key === 'ArrowLeft') go(i - 1); });
  let dr = null; // on tire la carte du dessus ; légère parallaxe de la photo
  stage.addEventListener('pointerdown', (e) => { if (e.target.closest('a,button')) return; dr = { x: e.clientX, y: e.clientY, dx: 0, lock: false }; });
  stage.addEventListener('pointermove', (e) => { if (!dr) return; const dx = e.clientX - dr.x, dy = e.clientY - dr.y; if (!dr.lock) { if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) { dr = null; return; } if (Math.abs(dx) < 6) return; dr.lock = true; stage.setPointerCapture(e.pointerId); stage.classList.add('is-drag'); }
    dr.dx = dx; const top = cards[i]; gsap.set(top, { x: dx, rotation: dx / 40 }); gsap.set(top.querySelector('img'), { x: -dx * .06 }); });
  const end = () => { if (!dr) return; const { dx, lock } = dr; dr = null; stage.classList.remove('is-drag'); if (!lock) return; gsap.to(cards[i].querySelector('img'), { x: 0, duration: .5 });
    if (dx < -70 && i < n - 1) go(i + 1); else if (dx > 70 && i > 0) go(i - 1); else place(); };
  stage.addEventListener('pointerup', end); stage.addEventListener('pointercancel', end);
  place(false);
  if (!reduce && 'IntersectionObserver' in window) new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { o.disconnect(); build(cards[i]); } }, { threshold: .3 }).observe(stage);
}
