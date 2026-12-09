// Passe 7 — effets façon app : cœurs flottants, stickers qu'on fait glisser, mur de posts en 3D.
import gsap from 'gsap';
const HEART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.500c0 2.300 1.500 4.050 3 5.500l7 7Z"/></svg>';

export function initFx({ shop, IMG, reduce }) {
  // ---------- cœurs flottants (double-tap et bouton cœur) ----------
  const burst = (x, y) => { if (reduce) return; for (let i = 0; i < 7; i++) { const h = document.createElement('span'); h.className = 'fh'; h.innerHTML = HEART; document.body.append(h);
    const s = .6 + Math.random() * .8, drift = (Math.random() - .5) * 90, amp = 14 + Math.random() * 18, up = 150 + Math.random() * 130, o = { t: 0 };
    gsap.set(h, { left: x, top: y, scale: 0 }); gsap.to(h, { scale: s, duration: .25, ease: 'back.out(3)', delay: i * .05 });
    gsap.to(o, { t: 1, duration: 1.3 + Math.random() * .6, delay: i * .05, ease: 'power1.out', onUpdate: () => { h.style.transform = `translate(-50%,-50%) translate(${drift * o.t + Math.sin(o.t * 9 + i) * amp}px,${-up * o.t}px) scale(${s}) rotate(${Math.sin(o.t * 7 + i) * 16}deg)`; h.style.opacity = o.t < .6 ? 1 : 1 - (o.t - .6) / .4; }, onComplete: () => h.remove() }); } };
  document.addEventListener('dblclick', (e) => { if (e.target.closest('.post__media, .ang, .reel__box')) burst(e.clientX, e.clientY); }, true);
  document.addEventListener('click', (e) => { const b = e.target.closest('.like'); if (!b) return; const r = b.getBoundingClientRect(); requestAnimationFrame(() => { if (b.getAttribute('aria-pressed') === 'true') burst(r.left + r.width / 2, r.top); }); });

  // ---------- reels : ombre colorée tirée de l'image du reel (ambilight doux autour du cadre actif)
  document.querySelectorAll('.reel').forEach((r) => { const v = r.querySelector('.reel__v'), src = v && v.getAttribute('poster'); if (!src) return; const im = new Image();
    im.onload = () => { try { const c = document.createElement('canvas'); c.width = c.height = 8; const x = c.getContext('2d'); x.drawImage(im, 0, 0, 8, 8); const d = x.getImageData(0, 0, 8, 8).data; let R = 0, G = 0, B = 0; for (let k = 0; k < d.length; k += 4) { R += d[k]; G += d[k + 1]; B += d[k + 2]; } r.style.setProperty('--amb', `rgba(${Math.round(R / 64)},${Math.round(G / 64)},${Math.round(B / 64)},.55)`); r.dataset.amb = 1; } catch (e) { /* image non lisible : ombre par défaut */ } }; im.src = src; });
  // ---------- stickers façon story : rebond à l'apparition, glisser, retour au ressort ----------
  const spots = [['#feed', '@snstore.ch', 'at', 'right:7%;top:9vh', -6], ['#explore', '#zürich', 'hash', 'right:9%;top:1vh', 5], ['#feature', 'NEU', 'new', 'left:3%;top:7vh', -9], ['#reels', '', 'slide', 'right:8%;top:6vh', 4]];
  spots.forEach(([sel, txt, kind, pos, rot]) => { const host = document.querySelector(sel); if (!host) return; if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
    const s = document.createElement('div'); s.className = `stk stk--${kind}`; s.style.cssText = `${pos};--r:${rot}deg`; s.setAttribute('aria-hidden', 'true');
    s.innerHTML = kind === 'slide' ? '<span class="stk__q">Wie gefällt dir das?</span><span class="stk__track"><i>🔥</i></span>' : `<span>${txt}</span>`; host.append(s);
    if (reduce || !('IntersectionObserver' in window)) s.classList.add('in'); else new IntersectionObserver((es, o) => { if (!es[0].isIntersecting) return; o.disconnect(); s.classList.add('in'); gsap.fromTo(s, { scale: 0, rotation: rot - 30 }, { scale: 1, rotation: rot, duration: .9, ease: 'elastic.out(1,.45)' }); }, { threshold: .6 }).observe(s);
    let d = null; const thumb = s.querySelector('.stk__track i');
    s.addEventListener('pointerdown', (e) => { e.preventDefault(); s.setPointerCapture(e.pointerId); gsap.killTweensOf(s);
      if (thumb && e.target === thumb) { const tr = thumb.parentNode.getBoundingClientRect(); d = { thumb: true, l: tr.left, w: tr.width }; return; }
      d = { x: e.clientX, y: e.clientY }; s.classList.add('is-drag'); gsap.to(s, { scale: 1.08, duration: .2 }); });
    s.addEventListener('pointermove', (e) => { if (!d) return; if (d.thumb) { const p = Math.max(0, Math.min(1, (e.clientX - d.l) / d.w)); thumb.style.left = `${p * 100}%`; thumb.style.transform = `translate(-50%,-50%) scale(${1 + p * .7})`; return; }
      gsap.set(s, { x: e.clientX - d.x, y: e.clientY - d.y, rotation: rot + (e.clientX - d.x) / 30 }); });
    const up = () => { if (!d) return; const t = d.thumb; d = null; if (t) return; s.classList.remove('is-drag'); gsap.to(s, { x: 0, y: 0, rotation: rot, scale: 1, duration: reduce ? 0 : 1.1, ease: 'elastic.out(1,.4)' }); };
    s.addEventListener('pointerup', up); s.addEventListener('pointercancel', up); });

  // ---------- mur de posts en 3D derrière les stories ----------
  const sticky = document.querySelector('.fil__sticky'); if (!sticky) return;
  // version légère : 30 vignettes WebP de 240 px (scripts/derive-mur.sh), réutilisées en boucle
  const N = 30, COLS = 6, cell = (k) => `<span><img src="${IMG(`img/mur/${String((k % N) + 1).padStart(2, '0')}.webp`)}" alt="" decoding="async" /></span>`;
  const block = Array.from({ length: N }, (_, k) => cell(k)).join('');
  const wall = document.createElement('div'); wall.className = 'wall'; wall.setAttribute('aria-hidden', 'true');
  wall.innerHTML = `<div class="wall__cam"><div class="wall__plane"><div class="wall__roll"><div class="wall__grid">${block}</div><div class="wall__grid">${block}</div></div></div></div>`; sticky.prepend(wall);
  if (reduce) return; const cam = wall.querySelector('.wall__cam'); let mx = 0, my = 0, cx = 0, cy = 0, dive = 0, cd = 0;
  addEventListener('pointermove', (e) => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; }, { passive: true });
  gsap.ticker.add(() => { dive = Math.max(0, Math.min(1, scrollY / (innerHeight * .55))); if (dive >= 1 && cd >= .999) return; cx += (mx - cx) * .06; cy += (my - cy) * .06; cd += (dive - cd) * .14;
    // au premier scroll, la caméra plonge dans le mur
    cam.style.transform = `translate3d(${cx * -30}px,${cy * -16}px,${cd * 620}px) rotateX(${cy * -3 - cd * 30}deg) rotateY(${cx * 4}deg)`; wall.style.opacity = String(Math.max(0, 1 - Math.max(0, cd - .35) * 1.6)); });
}
