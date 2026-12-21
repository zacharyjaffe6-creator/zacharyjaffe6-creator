// Le catalogue (route #/boutique) : un mur de niches éclairées (src/vitrines.js), une par parfum. Recherche, filtres, tri et questionnaire agissent sur le mur.
// Une vue en liste reste disponible (clavier, comparaison, appareils sans 3D) : seules les cartes visibles y sont créées (lots de 24).
import gsap from 'gsap';
import { FAMILLES, CONC } from './shop.js';
import { JUS } from './lumiere.js';
const LOT = 24, PMIN = 5, PMAX = 900;
const FARB = [['schwarz', 'Schwarz'], ['weiss', 'Weiss'], ['grau', 'Grau'], ['beige', 'Beige'], ['braun', 'Braun'], ['blau', 'Blau'], ['gruen', 'Grün'], ['pink', 'Pink'], ['rot', 'Rot']], QUI = { femme: 'Damen', homme: 'Herren', mixte: 'Unisex' };
const norm = (s) => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

export function initBoutique({ shop, IMG, money, esc, reduce, lenis, cart }) {
  const all = shop.all.map((it) => ({ it, hay: norm([it.title, it.maison, it.familleLabel, it.typ, it.accroche, ...it.farben.map((f) => (FARB.find((x) => x[0] === f) || [])[1] || ''), ...it.notes.tete, ...it.notes.coeur, ...it.notes.fond].join(' ')) }));
  const maisons = [...new Set(shop.all.map((x) => x.maison))].sort((a, b) => a.localeCompare(b, 'de'));
  const S = { q: '', famille: new Set(), genre: new Set(), conc: new Set(), maison: '', pmin: PMIN, pmax: PMAX, stock: false, niche: false, tri: 'nouveautes' };
  let res = [], shown = 0; const cmp = [];
  const chips = (k, list) => list.map(([v, l]) => `<button type="button" class="chip" data-k="${k}" data-v="${v}" aria-pressed="false">${l}</button>`).join('');
  const root = document.createElement('section'); root.className = 'bt'; root.id = 'boutique'; root.hidden = true; root.setAttribute('aria-label', 'Alle Pieces'); root.setAttribute('data-lenis-prevent', '');
  root.innerHTML = `<div class="mu" id="mur"><div class="mu__z" id="muZ"></div>
      <header class="mu__t"><p class="bt__k">${shop.all.length} Pieces, ${maisons.length} Brands</p><h1 class="bt__title">Alle Pieces</h1><p class="mu__s"></p></header>
      <p class="mu__h" id="muH" aria-live="polite"></p><label class="mu__p"><span class="sr">Weiter</span><input type="range" id="muPos" min="0" max="1000" value="0" /></label></div>
    <div class="bt__acts"><button type="button" class="bt__quizbtn" id="btQuizBtn">Finde dein Piece</button><button type="button" class="mu__o" id="muFil" aria-expanded="false" aria-controls="btPan">Filter<span id="btNf"></span></button><button type="button" class="mu__o" id="muVue" aria-pressed="false">Liste</button><button type="button" class="bt__x" id="btX">Schliessen</button></div>
    <div class="pan" id="btPan"><div class="pan__in"><div class="pan__h"><p id="btCount" aria-live="polite"></p><button type="button" class="bt__reset" id="btReset">Alles zurücksetzen</button><button type="button" class="pan__x" id="panX">Pieces ansehen</button></div>
      <label class="bt__search"><span class="sr">Suchen</span><input type="search" id="btQ" placeholder="Name, Brand, Farbe" autocomplete="off" /></label>
      <div class="bt__filters" id="btFilters">
        <div class="bt__f"><p class="eyebrow">Rayon</p><div class="chips">${chips('famille', FAMILLES)}</div></div>
        <div class="bt__f"><p class="eyebrow">Farbe</p><div class="chips">${chips('genre', FARB)}</div></div>
        <div class="bt__f"><p class="eyebrow">Für</p><div class="chips">${chips('conc', Object.entries(QUI))}</div></div>
        <div class="bt__f"><p class="eyebrow">Preis</p><div class="dual" id="btDual"><input type="range" id="btMin" min="${PMIN}" max="${PMAX}" step="5" value="${PMIN}" aria-label="Mindestpreis" /><input type="range" id="btMax" min="${PMIN}" max="${PMAX}" step="5" value="${PMAX}" aria-label="Höchstpreis" /></div><output id="btPrix"></output></div>
        <div class="bt__f"><label class="eyebrow" for="btMaison">Brand</label><select id="btMaison"><option value="">Alle Brands (${maisons.length})</option>${maisons.map((m) => `<option>${esc(m)}</option>`).join('')}</select></div>
        <div class="bt__f"><label class="eyebrow" for="btSort">Sortieren</label><select id="btSort"><option value="nouveautes">Neuheiten zuerst</option><option value="prix-asc">Preis aufsteigend</option><option value="prix-desc">Preis absteigend</option><option value="az">A – Z</option></select></div>
        <div class="bt__f bt__checks"><label><input type="checkbox" id="btStock" /> Grösse an Lager</label><label><input type="checkbox" id="btNiche" /> Nur Neuheiten</label></div>
      </div><div class="ran" aria-hidden="true"><div class="ran__f" id="btRan"></div></div></div></div>
    <div class="bt__main"><ul class="bt__grid" id="btGrid"></ul><div id="btMore" aria-hidden="true"></div></div><p class="bt__empty" id="btEmpty" hidden>Kein Piece passt. Probier eine andere Farbe oder einen höheren Preis.</p>
    <div class="bt__tray" id="btTray" hidden></div>
    <div class="bt__modal" id="btModal" hidden role="dialog" aria-modal="true"></div>`;
  document.body.append(root);
  const q = (s) => root.querySelector(s), grid = q('#btGrid'), muZ = q('#muZ'), pan = q('#btPan'), modal = q('#btModal'), tray = q('#btTray');
  const toast = (t) => { let el = document.querySelector('.stoast'); if (!el) { el = document.createElement('div'); el.className = 'stoast'; document.body.append(el); } el.textContent = t; el.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => { el.hidden = true; }, 2200); };

  const card = (it) => `<li class="bcard avant" style="--c1:${JUS[it.famille][1]};--c2:${JUS[it.famille][2]}" data-id="${it.id}"><a class="bcard__a" href="${it.url}"><span class="bcard__img"><img src="${IMG(it.image)}" alt="${esc(it.nom)} von ${esc(it.maison)}" loading="lazy" decoding="async" width="480" height="640" /></span><i class="nu" aria-hidden="true"></i><span class="tx"><small>${esc(it.maison)}</small><b class="tx__n">${esc(it.nom)}</b><span class="bcard__t">${esc(it.typ)}, ${esc(it.accroche)}</span><span class="bcard__p">${money(it.prixDes)}${it.stock === 'en stock' ? '' : ', ausverkauft'}</span></span></a>
    <button type="button" class="bcard__cmp" aria-pressed="${cmp.includes(it)}">Vergleichen</button></li>`;
  const match = ({ it, hay }) => (!S.q || norm(S.q).split(/\s+/).every((w) => hay.includes(w))) && (!S.famille.size || S.famille.has(it.famille)) && (!S.genre.size || it.farben.some((f) => S.genre.has(f))) && (!S.conc.size || S.conc.has(it.genre))
    && (!S.maison || it.maison === S.maison) && (!S.stock || it.stock === 'en stock') && (!S.niche || it.nouveaute) && it.contenances.some((c) => c.prix >= S.pmin && c.prix <= S.pmax);
  const TRI = { nouveautes: (a, b) => b.photo - a.photo || b.nouveaute - a.nouveaute || a.nom.localeCompare(b.nom, 'de'), 'prix-asc': (a, b) => a.prixDes - b.prixDes, 'prix-desc': (a, b) => b.prixDes - a.prixDes, az: (a, b) => a.nom.localeCompare(b.nom, 'de') };
  function more() { if (shown >= res.length) return; const next = res.slice(shown, shown + LOT); grid.insertAdjacentHTML('beforeend', next.map(card).join('')); shown += next.length; }
  // ---------- le mur
  let trois = null, pres = null, occupe = false; const M = null, liste = () => trois || res;
  const montre = () => { if (pres) quitte(); M && M.liste(liste()); }; const num = (n) => String(n + 1).padStart(2, '0');
  const zones = new Map(); if (M) M.image = () => { // une vraie ancre par niche visible, posée sur la 3D : survol, clavier et lecteur d'écran passent par elle
    const vus = new Set(); if (!pres && !qz.actif) for (const v of M.visibles) { let a = zones.get(v.n); if (!a || a._it !== v.it) { a && a.remove(); a = document.createElement('a'); a.className = 'mu__a'; a.href = v.it.url; a._it = v.it; a.dataset.n = v.n; a.innerHTML = `<span><b>${esc(v.it.nom)}</b><small>${esc(v.it.maison)} · dès ${money(v.it.prixDes)}</small></span>`; a.setAttribute('aria-label', `${v.it.nom}, ${v.it.maison}, dès ${money(v.it.prixDes)}`); zones.set(v.n, a); const av = [...muZ.children].find((x) => +x.dataset.n > v.n); av ? av.before(a) : muZ.append(a); } vus.add(v.n); a.style.cssText = `transform:translate(${v.x.toFixed(1)}px,${v.y.toFixed(1)}px);width:${v.w.toFixed(1)}px;height:${v.h.toFixed(1)}px`; a.classList.toggle('on', v.k > .8); }
    for (const [n, a] of zones) if (!vus.has(n)) { a.remove(); zones.delete(n); } const p = q('#muPos'); if (document.activeElement !== p) p.value = Math.round(M.pos() * 1000); p.style.setProperty('--p', `${(M.pos() * 100).toFixed(2)}%`); };
  // choisir une niche : la caméra y entre, puis la fiche (src/fiche.js) prend la suite dans la même image
  function approche(n) { const it = liste()[n]; if (!it || occupe || !M) return; occupe = true; pres = { it, n }; root.classList.add('is-pres'); q('#muH').textContent = ''; M.entre(n, 1.25).then(() => { occupe = false; if (pres && isOpen) dispatchEvent(new CustomEvent('fiche', { detail: it })); }); }
  function quitte() { pres = null; occupe = false; root.classList.remove('is-pres'); }
  addEventListener('fiche-fermee', () => { if (!isOpen || !M) return quitte(); if (M.ordre() !== liste()) { quitte(); return M.liste(liste()); } if (!root.classList.contains('is-liste')) { occupe = true; root.classList.add('is-pres'); M.sort().then(quitte); } else quitte(); });
  const enListe = (v) => { root.classList.toggle('is-liste', v); q('#muVue').setAttribute('aria-pressed', v); q('#muVue').textContent = v ? 'Mur' : 'Liste'; if (v) { quitte(); if (trois) { grid.innerHTML = trois.map(card).join(''); shown = res.length; } } M && M.actif(isOpen && !v); }, panneau = (v) => { pan.classList.toggle('on', v); pan.inert = !v; if (v) rang(); q('#muFil').setAttribute('aria-expanded', v); };
  if (M) { const mu = q('#mur'); root.addEventListener('wheel', (e) => { if (root.classList.contains('is-liste') || e.target.closest('.pan,.bt__modal,.qz') || pres) return; e.preventDefault(); M.tourne((Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) / M.unite() * (e.deltaMode ? 30 : 1) * .9); }, { passive: false });
    let g = null, bouge = 0; mu.addEventListener('pointerdown', (e) => { if (pres || e.button || e.target.closest('button,input')) return; g = { x: e.clientX, y: e.clientY, t: 0, v: 0 }; bouge = 0; }); addEventListener('pointermove', (e) => { if (!g) return; const d = M.mob() ? g.y - e.clientY : g.x - e.clientX; bouge += Math.abs(d); g.v = d; g.x = e.clientX; g.y = e.clientY; M.tourne((d / M.unite()) * 1.25); }, { passive: true }); const la = () => { if (g && bouge > 8) M.tourne((g.v / M.unite()) * 9); g = null; }; addEventListener('pointerup', la); addEventListener('pointercancel', la);
    mu.addEventListener('dragstart', (e) => e.preventDefault()); muZ.addEventListener('pointerover', (e) => { const a = e.target.closest('.mu__a'); if (a && e.pointerType !== 'touch') M.survol(+a.dataset.n); }); muZ.addEventListener('pointerleave', () => M.survol(-1)); muZ.addEventListener('focusin', (e) => { const a = e.target.closest('.mu__a'); if (a && a.matches(':focus-visible')) { M.survol(+a.dataset.n); M.va(+a.dataset.n); } });
    muZ.addEventListener('click', (e) => { const a = e.target.closest('.mu__a'); if (!a || e.metaKey || e.ctrlKey) return; e.preventDefault(); if (bouge > 8) return; approche(+a.dataset.n); }); q('#muPos').addEventListener('input', (e) => M.pos(e.target.value / 1000));
  } else root.classList.add('is-liste', 'sans-mur');
  // le rang de flacons du panneau : ceux que les filtres écartent s'enfoncent dans les nuages, les autres se resserrent ou s'étalent
  const ran = q('#btRan'); const rang = () => { if (!pan.classList.contains('on')) return; if (!ran.firstChild) ran.innerHTML = [...shop.all].sort((a, b) => FAMILLES.findIndex(([k]) => k === a.famille) - FAMILLES.findIndex(([k]) => k === b.famille)).map((it) => `<img src="${IMG(it.image)}" alt="" data-r="${it.id}" decoding="async" />`).join(''); const oui = new Set(res.map((x) => x.id)), w = innerHeight * (innerWidth < 901 ? .12 : .19) * .75, m = Math.min(6, ((innerWidth * .9 - w) / Math.max(1, oui.size - 1) - w) / 2); ran.style.setProperty('--m', m.toFixed(1)); for (const e of ran.children) e.classList.toggle('non', !oui.has(e.dataset.r)); };
  const monte = new IntersectionObserver((es) => { let k = 0; es.forEach((e) => { if (!e.isIntersecting) return; monte.unobserve(e.target); setTimeout(() => e.target.classList.remove('avant'), reduce ? 0 : 90 * k++); }); }, { root, rootMargin: '0px 0px -8% 0px' }); new MutationObserver((ms) => ms.forEach((m) => m.addedNodes.forEach((n) => n.nodeType === 1 && monte.observe(n)))).observe(grid, { childList: true });
  function draw() {
    res = all.filter(match).map((x) => x.it).sort(TRI[S.tri]); shown = 0; grid.innerHTML = ''; more(); if (trois) trois = null; montre();
    q('#btCount').textContent = `${res.length} ${res.length === 1 ? 'Piece' : 'Pieces'}`; if (!trois) q('.bt__k').textContent = res.length === shop.all.length ? `${shop.all.length} Pieces, ${maisons.length} Brands` : `${res.length} von ${shop.all.length} Pieces`; q('#btEmpty').hidden = res.length > 0;
    const nf = S.famille.size + S.genre.size + S.conc.size + (S.maison ? 1 : 0) + (S.stock ? 1 : 0) + (S.niche ? 1 : 0) + (S.pmin > PMIN || S.pmax < PMAX ? 1 : 0); q('#btNf').textContent = nf ? ` · ${nf}` : '';
    q('#btPrix').textContent = `${money(S.pmin)} – ${money(S.pmax)}`; const d = q('#btDual'); d.style.setProperty('--a', `${((S.pmin - PMIN) / (PMAX - PMIN)) * 100}%`); d.style.setProperty('--b', `${((S.pmax - PMIN) / (PMAX - PMIN)) * 100}%`);
    root.querySelectorAll('.chip').forEach((c) => c.setAttribute('aria-pressed', S[c.dataset.k].has(c.dataset.v))); rang();
  }
  new IntersectionObserver((es) => { if (es[0].isIntersecting) more(); }, { root, rootMargin: '600px' }).observe(q('#btMore')); // pagination infinie
  const sync = () => { q('#btQ').value = S.q; q('#btMaison').value = S.maison; q('#btMin').value = S.pmin; q('#btMax').value = S.pmax; q('#btStock').checked = S.stock; q('#btNiche').checked = S.niche; q('#btSort').value = S.tri; draw(); };
  const reset = () => { Object.assign(S, { q: '', maison: '', pmin: PMIN, pmax: PMAX, stock: false, niche: false }); S.famille.clear(); S.genre.clear(); S.conc.clear(); };

  // ---------- comparateur
  function drawTray() { tray.hidden = !cmp.length; tray.innerHTML = cmp.length ? `<div class="bt__trayth">${cmp.map((it) => `<img src="${IMG(it.image)}" alt="${esc(it.nom)}" />`).join('')}</div><span>${cmp.length} / 3 à comparer</span><button type="button" id="btCmpGo"${cmp.length < 2 ? ' disabled' : ''}>Vergleichen</button><button type="button" id="btCmpClr" class="lnk">Leeren</button>` : '';
    grid.querySelectorAll('.bcard').forEach((c) => c.querySelector('.bcard__cmp').setAttribute('aria-pressed', cmp.some((x) => x.id === c.dataset.id))); }
  const byId = (id) => shop.all.find((x) => x.id === id);
  function toggleCmp(it) { const i = cmp.indexOf(it); if (i >= 0) cmp.splice(i, 1); else if (cmp.length >= 3) return toast('Höchstens 3 Pieces im Vergleich'); else cmp.push(it); drawTray(); }
  const showModal = (html, label) => { modal.innerHTML = `<div class="bt__sheet"><button type="button" class="bt__mx" aria-label="Schliessen"><svg viewBox="0 0 14 14" width="14" height="14" aria-hidden="true"><path d="M1 1l12 12M13 1L1 13" fill="none" stroke="currentColor" stroke-width="1.5"/></svg></button>${html}</div>`; modal.setAttribute('aria-label', label); modal.hidden = false; modal.querySelector('.bt__mx').focus({ preventScroll: true }); };
  const hideModal = () => { modal.hidden = true; modal.innerHTML = ''; };
  function showCmp() { const row = (l, f) => `<tr><th scope="row">${l}</th>${cmp.map((it) => `<td>${f(it)}</td>`).join('')}</tr>`;
    showModal(`<h2 class="bt__h2">Vergleich</h2><div class="cmp__wrap"><table class="cmp"><thead><tr><td></td>${cmp.map((it) => `<th scope="col"><img src="${IMG(it.image)}" alt="" /><small>${esc(it.maison)}</small><b>${esc(it.nom)}</b></th>`).join('')}</tr></thead><tbody>
      ${row('Rayon', (it) => esc(it.typ))}${row('Farbe', (it) => esc(it.accroche))}${row('Für', (it) => QUI[it.genre])}${row('Material', (it) => esc(it.notes.tete.join(', ')))}${row('Passform', (it) => esc(it.notes.coeur.join(', ')))}${row('Details', (it) => esc(it.notes.fond.join(', ')))}
      ${row('Preis', (it) => money(it.prixDes))}${row('Grössen', (it) => (it.stock === 'en stock' ? esc(it.sizes_available.join(', ')) : 'Ausverkauft'))}${row('', (it) => `<a class="cmp__go" href="${it.url}">Piece ansehen</a>`)}</tbody></table></div>`, 'Vergleich'); }

  // ---------- « Trouver mon parfum » : 4 questions, 6 propositions
  const QUIZ = [
    ['Für wen?', [['Damen', { genre: 'femme' }], ['Herren', { genre: 'homme' }], ['Egal', {}]]],
    ['Was suchst du?', [['Sneakers und Schuhe', { fam: ['sneakers', 'schuhe'] }], ['Hoodies, Tees, Jacken', { fam: ['hoodies', 'tees', 'jacken'] }], ['Hosen und Shorts', { fam: ['hosen'] }], ['Caps und Extras', { fam: ['extras', 'home'] }]]],
    ['Welche Farbe?', [['Schwarz oder Grau', { conc: ['schwarz', 'grau'] }], ['Hell: Weiss, Beige', { conc: ['weiss', 'beige'] }], ['Bunt', { conc: ['pink', 'blau', 'gruen', 'rot', 'orange', 'gelb', 'lila'] }], ['Egal', {}]]],
    ['Welches Budget?', [['Unter CHF 100', { max: 100 }], ['CHF 100 bis 200', { min: 100, max: 200 }], ['CHF 200 bis 350', { min: 200, max: 350 }], ['Egal', {}]]],
  ];
  // Il se joue devant le mur : la caméra glisse vers la pierre nue, une question à la fois ; à la fin elle recule et six niches s'allument.
  let ans = []; const qz = { actif: false, el: null };
  const TEINTES = ['#f3d9d6', '#d5e0e6', '#eee0c4', '#e2e5d6'];
  function quizFin(res6) { qz.actif = false; root.classList.remove('is-qz'); const el = qz.el; qz.el = null; if (el) reduce ? el.remove() : gsap.to(el, { opacity: 0, duration: .5, onComplete: () => el.remove() }); M && M.vide(0); if (res6) { trois = res6; titre('Deine sechs Pieces', 'Ausgesucht mit deinen vier Antworten'); if (M && !root.classList.contains('is-liste')) montre(); else { grid.innerHTML = res6.map(card).join(''); shown = res.length; } } }
  function titre(t, k) { q('.bt__title').textContent = t; q('.bt__k').textContent = k; q('.mu__t').classList.toggle('is-trois', !!trois); q('.mu__s').innerHTML = trois ? '<button type="button" class="lnk" id="muTout">Alle Pieces zeigen</button>' : ''; }
  function quiz() { const k = ans.length; if (!qz.actif) { quitte(); panneau(false); qz.actif = true; root.classList.add('is-qz'); M && M.vide(1); qz.el = document.createElement('section'); qz.el.className = 'qz'; qz.el.setAttribute('role', 'dialog'); qz.el.setAttribute('aria-label', 'Finde dein Piece'); qz.el.innerHTML = '<i class="qz__j" aria-hidden="true"></i><div class="qz__c"></div><footer class="qz__b"><button type="button" class="mu__r" id="qzR">Zurück</button><span class="qz__l"><i></i></span><button type="button" class="mu__r" id="qzX">Beenden</button></footer>'; root.append(qz.el); reduce || gsap.fromTo(qz.el, { opacity: 0 }, { opacity: 1, duration: .6, delay: .35 }); }
    const c = qz.el.querySelector('.qz__c'), suite = () => { if (k === QUIZ.length) { const a = Object.assign({}, ...ans), score = (it) => (a.fam ? (a.fam[0] === it.famille ? 3.2 : a.fam.includes(it.famille) ? 3 : 0) : 0) + (a.genre ? (it.genre === a.genre ? 2 : it.genre === 'mixte' ? 1 : 0) : 0) + (a.conc && it.farben.some((f) => a.conc.includes(f)) ? 2 : 0) + (it.contenances.some((x) => x.prix >= (a.min || 0) && x.prix <= (a.max || 1e9)) ? 2.5 : 0) + (it.stock === 'en stock' ? .4 : 0) + (it.photo ? .6 : 0); return quizFin([...shop.all].sort((x, y) => score(y) - score(x) || x.prixDes - y.prixDes).slice(0, 6)); }
      qz.el.querySelector('.qz__l i').style.transform = `scaleX(${(k + 1) / QUIZ.length})`; qz.el.querySelector('#qzR').style.visibility = k ? 'visible' : 'hidden'; c.innerHTML = `<h2><span>${QUIZ[k][0]}</span></h2><ul>${QUIZ[k][1].map(([l], i) => `<li><button type="button" class="quiz__opt" data-a="${i}" style="--t:${TEINTES[i]}"><span>${l}</span></button></li>`).join('')}</ul>`;
      if (!reduce) { gsap.fromTo(c.querySelector('h2 span'), { yPercent: 105 }, { yPercent: 0, duration: 1.1, ease: 'expo.out' }); gsap.fromTo(c.querySelectorAll('li button>span'), { yPercent: 110 }, { yPercent: 0, duration: 1, ease: 'expo.out', stagger: .07, delay: .12 }); } c.querySelector('button').focus({ preventScroll: true }); };
    if (reduce || !c.firstChild) return suite(); qz.off = true; gsap.to([c.querySelector('h2 span'), ...c.querySelectorAll('li button>span')], { yPercent: -110, duration: .55, ease: 'power3.in', stagger: .03, onComplete: () => { qz.off = false; if (qz.el) suite(); } }); }

  // ---------- ouverture / fermeture (route #/boutique)
  let isOpen = false;
  function open(preset, push = true) {
    if (preset) { reset(); if (preset.genre) S.genre.add(preset.genre); if (preset.famille) S.famille.add(preset.famille); if (preset.conc) S.conc.add(preset.conc); if (preset.niche) S.niche = true; if (preset.pmax) S.pmax = +preset.pmax; if (preset.q) S.q = preset.q; if (preset.maison) S.maison = preset.maison; }
    trois = null; titre('Alle Pieces', `${shop.all.length} Pieces, ${maisons.length} Brands`); if (preset) panneau(false); sync(); drawTray();
    if (isOpen) return; isOpen = true; root.hidden = false; root.scrollTop = 0; M && M.actif(!root.classList.contains('is-liste')); document.documentElement.classList.add('bt-on'); lenis && lenis.stop();
    if (!reduce) root.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.16,1,.3,1)' });
    if (push && location.hash !== '#/boutique') history.pushState({ bt: 1 }, '', '#/boutique');
  }
  function close(pop = false) { if (!isOpen) return; isOpen = false; hideModal(); quitte(); if (qz.actif) quizFin(); panneau(false); M && M.actif(false); root.hidden = true; document.documentElement.classList.remove('bt-on'); if (!document.documentElement.classList.contains('pdp-on')) lenis && lenis.start(); if (!pop && location.hash === '#/boutique') history.pushState({}, '', location.pathname + location.search); }
  new MutationObserver(() => { if (isOpen && !document.documentElement.classList.contains('pdp-on')) lenis && lenis.stop(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] }); // la fiche se referme : la boutique reste la page active
  addEventListener('popstate', () => { if (location.hash === '#/boutique') open(null, false); else if (!/^#\/p\//.test(location.hash)) close(true); });
  addEventListener('boutique', (e) => { dispatchEvent(new Event('ferme-info')); open(e.detail || null); }); addEventListener('ferme-bt', () => close(true));
  document.addEventListener('click', (e) => { if (e.defaultPrevented) return; const a = e.target.closest('a[href^="#/boutique"]'); if (!a) return; e.preventDefault(); open(Object.fromEntries(new URLSearchParams(a.getAttribute('href').split('?')[1] || ''))); });
  document.querySelector('.header__r .icon[aria-label="Suchen"]')?.addEventListener('click', () => { open(); panneau(true); setTimeout(() => q('#btQ').focus({ preventScroll: true }), 60); });
  addEventListener('keydown', (e) => { if (e.key !== 'Escape' || !isOpen || document.documentElement.classList.contains('pdp-on')) return; if (!modal.hidden) hideModal(); else if (qz.actif) quizFin(); else if (pan.classList.contains('on')) panneau(false); else if (pres) quitte(); else close(); });

  let deb = 0; q('#btQ').addEventListener('input', (e) => { S.q = e.target.value.trim(); clearTimeout(deb); deb = setTimeout(draw, 60); });
  root.addEventListener('input', (e) => { const t = e.target;
    if (t.id === 'btMin') { S.pmin = Math.min(+t.value, S.pmax - 5); t.value = S.pmin; draw(); } else if (t.id === 'btMax') { S.pmax = Math.max(+t.value, S.pmin + 5); t.value = S.pmax; draw(); } });
  root.addEventListener('change', (e) => { const t = e.target; if (t.id === 'btMaison') S.maison = t.value; else if (t.id === 'btStock') S.stock = t.checked; else if (t.id === 'btNiche') S.niche = t.checked; else if (t.id === 'btSort') S.tri = t.value; else return; draw(); });
  root.addEventListener('click', (e) => { const t = e.target;
    const chip = t.closest('.chip'); if (chip) { const set = S[chip.dataset.k]; set.has(chip.dataset.v) ? set.delete(chip.dataset.v) : set.add(chip.dataset.v); return draw(); }
    const c = t.closest('.bcard__cmp'); if (c) return toggleCmp(byId(c.closest('.bcard').dataset.id));
    if (t.closest('#btReset')) { reset(); return sync(); } if (t.closest('#btX')) return close();
    if (t.closest('#btCmpGo')) return showCmp(); if (t.closest('#btCmpClr')) { cmp.length = 0; return drawTray(); }
    if (t.closest('#btQuizBtn')) { if (qz.actif) return; ans = []; return quiz(); } if (t.closest('#qzX')) return quizFin(); if (t.closest('#qzR')) { if (!qz.off && ans.pop()) quiz(); return; }
    if (t.closest('#muTout')) { trois = null; titre('Alle Pieces', `${shop.all.length} Pieces, ${maisons.length} Brands`); return draw(); }
    if (t.closest('#muFil')) return panneau(!pan.classList.contains('on')); if (t.closest('#panX')) return panneau(false); if (t.closest('#muVue')) return enListe(!root.classList.contains('is-liste'));
    const o = t.closest('.quiz__opt'); if (o) { if (qz.off) return; ans.push(QUIZ[ans.length][1][+o.dataset.a][1]); return quiz(); }
    if (t.closest('.bt__mx') || t === modal) return hideModal();
  });
  root.addEventListener('pointerover', (e) => { const o = e.target.closest('.quiz__opt'); if (o && qz.el) qz.el.style.setProperty('--t', o.style.getPropertyValue('--t')); });
  root.classList.add('is-liste'); q('#muVue').hidden = true; panneau(false); if (location.hash === '#/boutique') open(null, false);
  return { open, close };
}
