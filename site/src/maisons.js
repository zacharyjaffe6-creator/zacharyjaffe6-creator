// Toutes les maisons. À gauche les noms, à droite une scène : on survole un nom, ses flacons montent du banc de nuages, entiers, tous, et se rangent en famille.
// Rien ne passe jamais sur le texte. Un clic sur le nom ouvre le catalogue de la maison, un clic sur un flacon ouvre sa fiche.
export function initMaisons({ shop, IMG, esc, reduce }) {
  const sec = document.getElementById('maisons'); if (!sec) return; const M = new Map(); shop.all.forEach((x) => M.set(x.maison, [...(M.get(x.maison) || []), x]));
  const L = [...M].sort((a, b) => a[0].localeCompare(b[0], 'de', { numeric: true }));
  sec.innerHTML = `<div class="ms__g"><div class="ms__h"><h2 id="planM">${L.length} Brands</h2></div><ul class="ms__l">${L.map(([m, l], i) => `<li><button type="button" data-i="${i}">${esc(m)}<sup>${l.length}</sup></button></li>`).join('')}</ul></div>
    <div class="ms__s"><p class="ms__n" aria-live="polite"></p><div class="ms__f"></div><i class="ms__c" aria-hidden="true"></i><i class="ms__b ms__b--a" aria-hidden="true"></i><i class="ms__b ms__b--b" aria-hidden="true"></i></div>`;
  const ul = sec.querySelector('.ms__l'), F = sec.querySelector('.ms__f'), N = sec.querySelector('.ms__n'); let cur = -1, att = 0;
  // toutes les pièces à la même taille, rangées en grille : rien ne se chevauche, rien ne sort du cadre
  const montre = (i) => { if (i === cur) return; cur = i; ul.querySelector('.on')?.classList.remove('on'); ul.children[i].classList.add('on'); sec.classList.add('actif'); clearTimeout(att); F.replaceChildren();
    const [m, l0] = L[i], l = l0.slice(0, 6), n = l.length; F.style.setProperty('--c', n === 1 ? 1 : n <= 4 ? 2 : 3); F.dataset.n = n; N.innerHTML = `<b>${esc(m)}</b><span>${l0.length} ${l0.length === 1 ? 'Piece' : 'Pieces'}</span>`; if (!reduce) N.animate([{ opacity: 0, transform: 'translateY(18px)' }, { opacity: 1, transform: 'none' }], { duration: 620, easing: 'cubic-bezier(.16,1,.3,1)' });
    att = setTimeout(() => { const els = l.map((x, k) => { const a = document.createElement('a'); a.href = x.url; a.style.setProperty('--k', k); a.innerHTML = `<img src="${IMG(x.image)}" alt="" /><span>${esc(x.nom)}</span>`; F.append(a); return a; });
      Promise.all(els.map((a) => a.firstChild.decode().catch(() => {}))).then(() => { if (cur === i) requestAnimationFrame(() => requestAnimationFrame(() => els.forEach((a) => a.classList.add('on')))); }); }, reduce ? 0 : 120); };
  let d = 0; ul.addEventListener('pointerover', (e) => { const b = e.target.closest('button'); if (!b || e.pointerType === 'touch') return; clearTimeout(d); d = setTimeout(() => montre(+b.dataset.i), 70); }); ul.addEventListener('focusin', (e) => e.target.matches('button:focus-visible') && montre(+e.target.dataset.i));
  let doigt = false; ul.addEventListener('pointerdown', (e) => { doigt = e.pointerType === 'touch'; });
  ul.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; const i = +b.dataset.i; if (doigt && cur !== i) { montre(i); scrollTo({ top: sec.getBoundingClientRect().top + scrollY, behavior: reduce ? "auto" : "smooth" }); return; } dispatchEvent(new CustomEvent('boutique', { detail: { maison: L[i][0] } })); });
  new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { o.disconnect(); if (cur < 0) montre(Math.max(0, L.findIndex(([m]) => m === 'New Balance'))); } }, { threshold: .25 }).observe(sec);
}
