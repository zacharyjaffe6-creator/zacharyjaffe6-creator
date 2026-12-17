// Bas de page : Release Pass (newsletter), carte, footer (src/marke.js), et l'histoire SN en éventail de cartes.
import gsap from 'gsap';
import { wegHtml, mountWeg } from './weg.js';
import { etk, mountPass, mapHtml, mountMap, footHtml, mountFoot } from './marke.js';

import { gaesteHtml, mountGaeste } from './gaeste.js';

export function initFin({ content, reduce, shop, IMG }) {
  const visit = document.querySelector('.footer__visit'), form = document.querySelector('#mailForm'); if (!visit || !form) return;
  const st = content.store, top = visit.parentNode;
  mountPass(form, { IMG, reduce }); top.prepend(form);
  // passe 20 : la carte est un trajet à pied ; sans animation demandée, la carte simple
  if (reduce) { visit.className = 'footer__visit mp'; visit.innerHTML = mapHtml(st, etk('Store ansehen', 'seite.html#/store')); mountMap(visit, { IMG, reduce }); } else { visit.className = 'footer__visit wg'; visit.innerHTML = wegHtml(st); mountWeg(visit, { IMG }); }
  const bottom = document.querySelector('.footer__bottom'), cur = document.querySelector('.header .cur'), P = (a) => a.map(([l, h]) => [l, h[0] === '#' ? h : `seite.html#/${h}`]);
  bottom.className = 'footer__bottom'; bottom.innerHTML = footHtml({ st, IMG, cols: [['Shop', P([['Kleidung', '#fil'], ['Sneakers', '#arc-sneakers'], ['Caps & Beanies', '#arc-caps'], ['Rugs', '#arc-rugs'], ['Accessoires', '#arc-acc'], ['Alle Brands', 'brands']])],
    ['Entdecken', P([['Looks', '#tenues'], ['Brands', 'brands'], ['Arcade', 'arcade'], ['Events', '#gaeste']])], ['SN', P([['Über uns', 'uber-uns'], ['Store', 'store'], ['Kontakt', 'kontakt'], ['Rechtliches', 'rechtliches']])], ['Hilfe', P([['Versand & Rückgabe', 'versand'], ['FAQ', 'faq'], ['Grössentabelle', 'groessen']])]] });
  if (cur) bottom.querySelector('.fs__cur').append(cur); mountFoot(bottom, { IMG, reduce });
  // ---------- Passe 17 : histoire SN = éventail de cartes (reproduction de la référence « Collections », analysis/animations.md)
  // une carte monte, devient une pile, la pile s'ouvre en éventail pendant que le titre sort de son masque. Faits : snstore.ch (Über uns, Journal).
  { const K = (h) => IMG(`img/c/k/${h}.webp`);
    const cards = [['Kleidung', '#fil', K('og-web-hoodie'), '#F4B321'], ['Sneakers', '#arc-sneakers', K('new-balance-204l-sea-salt-pink'), '#D4532A'], ['Caps & Beanies', '#arc-caps', K('supreme-x-true-religion-beanie-camouflage'), '#F1C9A5'],
      ['Rugs', '#arc-rugs', K('astro-helmet-rug-purple-pink'), '#2F93A3'], ['Accessoires', '#arc-acc', K('fox-racing-flexair-glove-neon-pink'), '#141210'], ['Looks', '#tenues', IMG('img/tenues/bape-womens.webp'), '#EE7B30']];
    const sec = document.createElement('section'); sec.className = 'dk'; sec.id = 'story'; sec.setAttribute('aria-label', 'Über SN');
    sec.innerHTML = `<h2 class="dk__title"><span class="dk__l dk__l--a"><span>Früher SneakerZH, heute</span></span><span class="dk__l dk__l--b"><span>SN Zürich</span></span></h2>
      <div class="dk__stage"><span class="dk__tag dk__tag--l">Release Days</span><span class="dk__tag dk__tag--r">VISTO im Store</span>
        ${cards.map(([n, h, im, c], i) => `<a class="dk__c${i === 5 ? ' dk__c--p' : ''}" href="${h}" aria-label="${n}"><span class="dk__ci" style="--c:${c}"><img src="${im}" alt="" decoding="async"><b class="dk__pill">${n}</b></span></a>`).join('')}</div>
      <p class="dk__txt">Münstergasse 24, im Niederdorf. Lieber wenige richtige Brands als alles, dazu Release Days, Events wie VISTO und ehrliche Beratung, online wie im Store.</p>
      <p class="dk__more"><a class="dk__cta" href="seite.html#/uber-uns">Über uns</a><a class="dk__lnk" href="seite.html#/store">Store ansehen</a></p>`;
    document.querySelector('.footer').before(sec); { const g = document.createElement('div'); g.innerHTML = gaesteHtml({ st, IMG }); const inv = g.firstElementChild; inv.classList.add('inv--s'); sec.after(inv); mountGaeste(inv.parentNode, { IMG, reduce }); }
    const stage = sec.querySelector('.dk__stage'), cs = [...sec.querySelectorAll('.dk__c')], lines = sec.querySelectorAll('.dk__l > span'), tags = sec.querySelectorAll('.dk__tag'), rest = sec.querySelectorAll('.dk__txt,.dk__more');
    const Y = [14, -26, -6, -30, 10, -16], R = [-7, 5, -1, -3, 6, 3]; let tl = null, seen = false;
    const build = () => { const done = tl ? tl.progress() === 1 : false; if (tl) tl.kill(); gsap.set([...cs, ...lines, ...tags, ...rest], { clearProps: 'all' });
      const W = stage.clientWidth, cw = cs[0].offsetWidth, step = Math.min(cw * .84, (W - cw) / 5), k = cw / 230;
      tl = gsap.timeline({ paused: true });
      tl.set(cs, { opacity: 0, rotation: -6, x: 0, y: 0, zIndex: (i) => 10 - i }).set(cs[1], { opacity: 1, y: innerHeight * .6 })
        .to(cs[1], { y: 0, duration: .34, ease: 'power3.out' })                                  // 1. une carte monte
        .addLabel('pile', '-=.04')                                                                // 2. la pile, tout de suite (passe 19 : plus d'attente)
        .set(cs, { opacity: 1 }, 'pile').to(cs, { x: (i) => i * 6 * k, rotation: (i) => -6 + i * 2.2, duration: .16, ease: 'back.out(2)' }, 'pile')
        .addLabel('fan', 'pile+=.14')
        .to(cs, { x: (i) => (i - 2.5) * step, y: (i) => Y[i] * k, rotation: (i) => R[i], duration: .7, ease: 'expo.out', stagger: .015 }, 'fan')       // 3. l'éventail
        .from(tags, { opacity: 0, scale: .5, duration: .45, ease: 'back.out(2)', stagger: .1 }, 'fan+=.12')
        .from(lines, { yPercent: 135, duration: .45, ease: 'power3.out', stagger: .08 }, 'fan')
        .from(rest, { opacity: 0, y: 40, duration: .45, ease: 'power3.out', stagger: .05 }, 'fan+=.1');
      if (reduce || done) tl.progress(1); else if (seen) tl.play(0); };
    build(); let rz = 0; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(build, 200); });
    if (!reduce) new IntersectionObserver(([e]) => { if (e.isIntersecting && e.intersectionRatio >= .22) { if (!seen) { seen = true; tl.play(0); } } else if (!e.isIntersecting && seen) { seen = false; tl.pause(0); } }, { threshold: [0, .22] }).observe(sec); }
}
