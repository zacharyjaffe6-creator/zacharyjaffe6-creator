// Passe 17 : deux rubans croisés qui défilent entre Looks et Reels. Leur vitesse et leur sens suivent le scroll
// (même geste que le reste du site) ; hors écran, rien ne tourne. Textes : faits SN seulement.
export function initTape({ reduce }) {
  const after = document.querySelector('#tenues'); if (!after) return;
  const words = ['SN Zürich', 'Münstergasse 24', 'Sneakers & Streetwear', 'Früher SneakerZH', 'Release Days', 'Niederdorf'];
  const row = (k) => `<div class="tape__b tape__b--${k}"><div class="tape__t">${Array.from({ length: 4 }, () => `<span>${words.map((w) => `<b>${w}</b><i aria-hidden="true">✦</i>`).join('')}</span>`).join('')}</div></div>`;
  const sec = document.createElement('div'); sec.className = 'tape'; sec.setAttribute('aria-hidden', 'true'); sec.innerHTML = row('a') + row('b'); after.after(sec);
  if (reduce) return;
  const tr = [...sec.querySelectorAll('.tape__t')]; let w = 0, pos = 0, on = false, raf = 0, ly = scrollY, dir = 1, vel = 0;
  const size = () => { w = tr[0].firstElementChild.offsetWidth; };
  const loop = () => { const y = scrollY, d = y - ly; ly = y; if (d) dir = d > 0 ? 1 : -1; vel += (Math.min(60, Math.abs(d)) - vel) * .15;
    pos = (pos + dir * (.7 + vel * .22)) % w; const x = ((pos % w) + w) % w;
    tr[0].style.transform = `translate3d(${-x}px,0,0)`; tr[1].style.transform = `translate3d(${x - w}px,0,0)`; if (on) raf = requestAnimationFrame(loop); };
  size(); addEventListener('resize', size); document.fonts && document.fonts.ready.then(size);
  new IntersectionObserver(([e]) => { on = e.isIntersecting; cancelAnimationFrame(raf); if (on) { ly = scrollY; raf = requestAnimationFrame(loop); } }, { rootMargin: '80px' }).observe(sec);
}
