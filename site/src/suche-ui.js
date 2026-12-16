// Passe 19 — recherche plein écran : on écrit comme on parle (« black shoes », « rosa und schwarz », « vintage hoodie »),
// le moteur (suche.js) montre ce qu'il a compris en étiquettes, avec la pastille de couleur.
import { makeSearch, IDEEN } from './suche.js';
import { createElement, Search, X } from 'lucide';
const ic = (I) => { const s = createElement(I); s.setAttribute('aria-hidden', 'true'); return s.outerHTML; };
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

export const chipHtml = (r, esc) => r.chips.map((c) => `<span class="qchip">${c.hex ? `<i style="background:${c.hex}"></i>` : ''}${esc(c.label)}</span>`).join('')
  + r.unknown.map((w) => `<span class="qchip qchip--no">${esc(w)}</span>`).join('');
// une phrase claire : combien, ce qui manque, ce qu'on montre à la place
export const satz = (r, q, esc) => { const n = r.list.length, t = `${n} Treffer`, f = (r.fremd || []).map(cap).map(esc).join(', '), no = f ? `${f} führt SN nicht. ` : '';
  if (!n) return no ? `${no}Schau dir die Marken an, die wir haben.` : `Nichts gefunden für „${esc(q)}“. Versuch es mit Farbe, Teil oder Marke.`;
  return no + (r.exact ? t : `Genau das gibt es gerade nicht. Am nächsten dran: ${t}`); };

export function initSearch({ items, details, IMG, money, esc, href, onOpen, onClose }) {
  const engine = makeSearch(items, details), neu = items.filter((x) => x.is_new);
  const sr = document.createElement('div'); sr.className = 'srch'; sr.hidden = true; sr.setAttribute('role', 'dialog'); sr.setAttribute('aria-modal', 'true'); sr.setAttribute('aria-label', 'Suche');
  sr.innerHTML = `<div class="srch__bar"><label class="srch__f">${ic(Search)}<input id="srchIn" type="search" placeholder="Was suchst du?" aria-label="Im Katalog suchen" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search" /></label><button type="button" class="srch__x" aria-label="Schliessen">${ic(X)}</button></div>
    <div class="srch__ideen" aria-label="Ideen">${IDEEN.map((q) => `<button type="button" data-q="${esc(q)}">${esc(q)}</button>`).join('')}</div>
    <p class="srch__say"><span class="srch__n" aria-live="polite"></span><span class="srch__chips"></span></p><div class="srch__grid" data-lenis-prevent></div>`;
  document.body.append(sr);
  const inp = sr.querySelector('input'), grid = sr.querySelector('.srch__grid'), cnt = sr.querySelector('.srch__n'), chips = sr.querySelector('.srch__chips'); let res = [], shown = 0, opener = null;
  const more = () => { const part = res.slice(shown, shown + 60); if (!part.length) return; shown += part.length;
    grid.insertAdjacentHTML('beforeend', part.map((it) => `<a class="srch__c" href="${href(it)}"><span><img src="${IMG(it.thumb || it.image)}" alt="" loading="lazy" decoding="async" /></span><b>${esc(it.title)}</b><small>${it.on_sale && it.compare_at ? `<s>${money(it.compare_at)}</s> ` : ''}${money(it.price)}</small></a>`).join('')); };
  const draw = () => { const q = inp.value.trim(), r = q ? engine.search(q) : null; res = r ? r.list : neu; shown = 0; grid.innerHTML = ''; grid.scrollTop = 0;
    cnt.textContent = ''; cnt.insertAdjacentHTML('beforeend', r ? satz(r, q, esc) : 'Neu im Store'); chips.innerHTML = r ? chipHtml(r, esc) : '';
    sr.classList.toggle('has-q', !!q); more(); };
  const close = () => { if (sr.hidden) return; sr.hidden = true; onClose && onClose(); opener && opener.isConnected && opener.focus({ preventScroll: true }); };
  const open = (q) => { opener = document.activeElement; sr.hidden = false; onOpen && onOpen(); if (typeof q === 'string') inp.value = q; draw(); inp.focus(); inp.select(); };
  inp.addEventListener('input', draw); grid.addEventListener('scroll', () => { if (grid.scrollTop + grid.clientHeight > grid.scrollHeight - 600) more(); }, { passive: true });
  sr.addEventListener('click', (e) => { const i = e.target.closest('[data-q]'); if (i) { inp.value = i.dataset.q; draw(); inp.focus(); return; } if (e.target.closest('.srch__x') || e.target === sr || e.target.closest('.srch__c')) close(); }, true);
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !sr.hidden) { e.stopPropagation(); close(); } });
  return { open, close, engine };
}
