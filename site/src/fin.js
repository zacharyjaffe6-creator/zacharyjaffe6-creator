// Passe 8B — bas de page façon app : page « lieu » avec carte, newsletter « Close Friends », liens sociaux.
import gsap from 'gsap';
import { createElement, MapPin, Mail, AtSign, Check, Shirt, ShoppingBag } from 'lucide';
const ic = (I) => createElement(I).outerHTML;
const LNGLAT = [8.5439954, 47.3715081]; // Münstergasse 24, 8001 Zürich (géocodage OpenStreetMap / Nominatim, 09.12.2026)

export function initFin({ content, reduce, shop, IMG }) {
  const visit = document.querySelector('.footer__visit'), form = document.querySelector('#mailForm'); if (!visit || !form) return;
  const st = content.store;
  // ---------- Store besuchen = page « lieu »
  visit.classList.add('place');
  visit.insertAdjacentHTML('afterbegin', `<div class="place__map" id="placeMap" role="img" aria-label="Karte: ${st.address.join(', ')}"><span class="place__pin place__pin--still"><b>SN</b></span></div>`);
  visit.querySelector('address').insertAdjacentHTML('afterend', '<p class="prof__open place__open" id="placeOpen" role="status"><i></i><span></span></p>');
  visit.insertAdjacentHTML('beforeend', `<div class="place__acts"><a class="pa pa--main" href="${st.directionsUrl}" target="_blank" rel="noopener">${ic(MapPin)}Route</a><a class="pa" href="mailto:${st.email}">${ic(Mail)}E-Mail</a><a class="pa" href="${st.instagram.url}" target="_blank" rel="noopener">${ic(AtSign)}Instagram</a></div>`);
  // même badge « ouvert / fermé » que le profil (calculé là-bas sur les horaires officiels)
  const src = document.querySelector('#profOpen'), dst = visit.querySelector('#placeOpen');
  const sync = () => { if (!src) return; dst.classList.toggle('is-open', src.classList.contains('is-open')); dst.querySelector('span').textContent = src.querySelector('span').textContent; };
  sync(); src && new MutationObserver(sync).observe(src, { subtree: true, childList: true, characterData: true, attributes: true });
  // carte MapLibre + OpenStreetMap, chargée seulement à l'approche
  const box = visit.querySelector('#placeMap');
  const start = async () => { try { const [mod] = await Promise.all([import('maplibre-gl'), import('maplibre-gl/dist/maplibre-gl.css')]), maplibregl = mod.Map ? mod : mod.default;
      maplibregl.setWorkerUrl && maplibregl.setWorkerUrl((await import('maplibre-gl/dist/maplibre-gl-worker.mjs?url')).default);
      const style = await fetch('https://tiles.openfreemap.org/styles/positron').then((r) => r.json()); style.layers = style.layers.filter((l) => !/shield/.test(l.id)); // style épuré : sans les écussons d'autoroute
      const map = new maplibregl.Map({ container: box, style, center: LNGLAT, zoom: 15.6, cooperativeGestures: true, attributionControl: { compact: true } });
      const el = document.createElement('span'); el.className = 'place__mk'; el.innerHTML = '<span class="place__pin"><b>SN</b></span>'; new maplibregl.Marker({ element: el, anchor: 'bottom' }).setLngLat(LNGLAT).addTo(map);
      map.on('load', () => { box.classList.add('is-live'); if (!reduce) map.easeTo({ zoom: 16.4, duration: 1800 }); }); } catch (e) { console.warn('carte', e); box.classList.add('is-off'); } };
  'IntersectionObserver' in window ? new IntersectionObserver((es, io) => { if (es[0].isIntersecting) { io.disconnect(); start(); } }, { rootMargin: '500px' }).observe(box) : start();

  // ---------- Newsletter = « Close Friends »
  form.classList.add('cf');
  form.innerHTML = `<div class="cf__top"><span class="cf__ava"><b>SN</b></span><div><p class="cf__k">Close Friends</p><h3 class="cf__t">Drops, Restocks und Raffles zuerst.</h3></div></div>
    <div class="mail-row cf__row"><label class="sr" for="mail">E-Mail-Adresse</label><span class="cf__field"><input id="mail" type="email" placeholder="E-Mail-Adresse" autocomplete="email" required /></span><button type="submit" class="cf__btn"><span>Beitreten</span></button></div>
    <p class="mail-msg" id="mailMsg" role="status"></p><p class="cf__demo">Demo: Es wird nichts gesendet.</p>`;
  form.addEventListener('input', () => { form.classList.remove('is-err'); form.querySelector('#mailMsg').textContent = ''; });
  form.addEventListener('sn:joined', () => { const btn = form.querySelector('.cf__btn'); btn.innerHTML = ic(Check); btn.disabled = true; btn.setAttribute('aria-label', 'Beigetreten');
    if (reduce) return; gsap.fromTo(btn, { scale: .6 }, { scale: 1, duration: .6, ease: 'back.out(3)' });
    const ava = form.querySelector('.cf__ava'), r = ava.getBoundingClientRect(); gsap.fromTo(ava, { scale: .8 }, { scale: 1, duration: .8, ease: 'elastic.out(1,.4)' });
    for (let k = 0; k < 16; k++) { const p = document.createElement('span'); p.className = `cf__bit${k % 3 ? '' : ' cf__bit--h'}`; p.textContent = k % 3 ? '' : '♥'; document.body.append(p); const a = (k / 16) * Math.PI * 2, d = 50 + Math.random() * 70;
      gsap.fromTo(p, { left: r.left + r.width / 2, top: r.top + r.height / 2, x: 0, y: 0, scale: .4, opacity: 1 }, { x: Math.cos(a) * d, y: Math.sin(a) * d - 30, scale: 1, rotation: Math.random() * 200 - 100, opacity: 0, duration: 1 + Math.random() * .5, ease: 'power2.out', onComplete: () => p.remove() }); } });
  // ---------- Passe 15C : carte du store en pleine largeur, avec une fiche posée dessus (adresse, horaires, Route, essayer / retirer)
  { const card = document.createElement('div'); card.className = 'place__card'; [...visit.children].forEach((c) => { if (c !== box) card.append(c); }); visit.append(card); visit.classList.add('place--wide');
    card.querySelector('.underlined')?.remove(); { const ph = card.querySelector('#ftPhone'); if (ph && !/\d{3}/.test(ph.textContent)) { ph.previousElementSibling?.remove(); ph.remove(); } } // pas de numéro confirmé : la ligne n'est pas affichée
    card.querySelector('.place__acts').insertAdjacentHTML('beforebegin', `<ul class="place__svc" aria-label="Im Store"><li>${ic(Shirt)}Im Store anprobieren und Grössen vergleichen</li><li>${ic(ShoppingBag)}Online bestellen, im Store abholen</li></ul>`); }
  // ---------- Passe 15C : footer clair (liens utiles, horaires, adresse, réseaux) ; dégradé seulement sur l'anneau et « Folgen »
  const bottom = document.querySelector('.footer__bottom');
  if (bottom) { const cur = document.querySelector('.header .cur'), ext = ' target="_blank" rel="noopener"', li = (a) => a.map(([l, h]) => `<li><a href="${h}"${/^https?:/.test(h) ? ext : ''}>${l}</a></li>`).join('');
    bottom.className = 'footer__bottom ft2';
    bottom.innerHTML = `<div class="ft2__brand"><span class="ft2__ring"><b>SN</b></span><p class="ft2__id"><b>@${(st.instagram.label || 'snstore.ch').replace(/^@/, '')}</b><small>Sneakers und Streetwear in Zürich</small></p><a class="ft2__follow" href="${st.instagram.url}"${ext}>Folgen</a></div>
      <div class="ft2__cols">
        <div><h3>Shop</h3><ul>${li([['Kleidung', '#fil'], ['Sneakers', '#arc-sneakers'], ['Caps & Beanies', '#arc-caps'], ['Rugs', '#arc-rugs'], ['Accessoires', '#arc-acc'], ['Looks', '#tenues'], ['Alle Produkte', 'seite.html#/shop'], ['Brands', 'seite.html#/brands']])}</ul></div>
        <div><h3>Store</h3><p>${st.address.join('<br />')}</p><p>${st.hours}</p><p><a href="${st.directionsUrl}"${ext}>Route planen</a></p></div>
        <div><h3>SN</h3><ul>${li([['Über uns', 'seite.html#/uber-uns'], ['Store', 'seite.html#/store'], ['Lookbook', 'seite.html#/lookbook'], ['Events', 'seite.html#/events'], ['Journal', 'seite.html#/journal'], ['Versand & Rückgabe', 'seite.html#/versand'], ['FAQ', 'seite.html#/faq'], ['Kontakt', 'seite.html#/kontakt'], ['Rechtliches', 'seite.html#/rechtliches']])}</ul></div>
        <div><h3>Kontakt</h3><p><a href="mailto:${st.email}">${st.email}</a></p><p class="ft__soc"><a href="${st.instagram.url}"${ext} aria-label="${st.instagram.label}">${ic(AtSign)}</a><a href="mailto:${st.email}" aria-label="E-Mail">${ic(Mail)}</a><a href="${st.directionsUrl}"${ext} aria-label="Route">${ic(MapPin)}</a></p></div>
      </div>
      <div class="ft2__end"><span class="fp__cur"></span><p class="footer__copy">© ${new Date().getFullYear()} SN Zürich · ${st.address.join(', ')}</p></div>`;
    if (cur) bottom.querySelector('.fp__cur').append(cur); }
  // ---------- Passe 17 : histoire SN = éventail de cartes (reproduction de la référence « Collections », analysis/animations.md)
  // une carte monte, devient une pile, la pile s'ouvre en éventail pendant que le titre sort de son masque. Faits : snstore.ch (Über uns, Journal).
  { const K = (h) => IMG(`img/c/k/${h}.webp`);
    const cards = [['Kleidung', '#fil', K('og-web-hoodie'), '#F4B321'], ['Sneakers', '#arc-sneakers', K('new-balance-204l-sea-salt-pink'), '#D4532A'], ['Caps & Beanies', '#arc-caps', K('supreme-x-true-religion-beanie-camouflage'), '#F1C9A5'],
      ['Rugs', '#arc-rugs', K('astro-helmet-rug-purple-pink'), '#2F93A3'], ['Accessoires', '#arc-acc', K('fox-racing-flexair-glove-neon-pink'), '#141210'], ['Looks', '#tenues', IMG('img/tenues/bape-womens.webp'), '#EE7B30']];
    const sec = document.createElement('section'); sec.className = 'dk'; sec.id = 'story'; sec.setAttribute('aria-label', 'Über SN');
    sec.innerHTML = `<h2 class="dk__title"><span class="dk__l dk__l--a"><span>Früher SneakerZH, heute</span></span><span class="dk__l dk__l--b"><span>SN Zürich</span></span></h2>
      <div class="dk__stage"><span class="dk__tag dk__tag--l">Release Days</span><span class="dk__tag dk__tag--r">VISTO im Store</span>
        ${cards.map(([n, h, im, c], i) => `<a class="dk__c${i === 5 ? ' dk__c--p' : ''}" href="${h}" aria-label="${n}"><span class="dk__ci" style="--c:${c}"><img src="${im}" alt="" loading="lazy" decoding="async"><b class="dk__pill">${n}</b></span></a>`).join('')}</div>
      <p class="dk__txt">Münstergasse 24, im Niederdorf. Lieber wenige richtige Brands als alles, dazu Release Days, Events wie VISTO und ehrliche Beratung, online wie im Store.</p>
      <p class="dk__more"><a class="dk__cta" href="seite.html#/uber-uns">Über uns</a><a class="dk__lnk" href="https://snstore.ch/blogs/was-gibts-neues/visto-bei-sn-zurich-rap-streetwear-und-sneakerkultur-im-niederdorf" target="_blank" rel="noopener">VISTO im Journal</a></p>`;
    document.querySelector('.footer').before(sec);
    const stage = sec.querySelector('.dk__stage'), cs = [...sec.querySelectorAll('.dk__c')], lines = sec.querySelectorAll('.dk__l > span'), tags = sec.querySelectorAll('.dk__tag'), rest = sec.querySelectorAll('.dk__txt,.dk__more');
    const Y = [14, -26, -6, -30, 10, -16], R = [-7, 5, -1, -3, 6, 3]; let tl = null, seen = false;
    const build = () => { const done = tl ? tl.progress() === 1 : false; if (tl) tl.kill(); gsap.set([...cs, ...lines, ...tags, ...rest], { clearProps: 'all' });
      const W = stage.clientWidth, cw = cs[0].offsetWidth, step = Math.min(cw * .84, (W - cw) / 5), k = cw / 230;
      tl = gsap.timeline({ paused: true });
      tl.set(cs, { opacity: 0, rotation: -6, x: 0, y: 0, zIndex: (i) => 10 - i }).set(cs[1], { opacity: 1, y: innerHeight * .6 })
        .to(cs[1], { y: 0, duration: .6, ease: 'power3.out' })                                   // 1. une carte monte (18 images)
        .addLabel('pile', '+=1.5')                                                                // pause
        .set(cs, { opacity: 1 }, 'pile').to(cs, { x: (i) => i * 6 * k, rotation: (i) => -6 + i * 2.2, duration: .3, ease: 'back.out(2)' }, 'pile')   // 2. la pile
        .addLabel('fan', 'pile+=.6')
        .to(cs, { x: (i) => (i - 2.5) * step, y: (i) => Y[i] * k, rotation: (i) => R[i], duration: .8, ease: 'expo.out', stagger: .02 }, 'fan')        // 3. l'éventail (24 images)
        .from(tags, { opacity: 0, scale: .5, duration: .45, ease: 'back.out(2)', stagger: .1 }, 'fan-=.2')
        .from(lines, { yPercent: 135, duration: .55, ease: 'power3.out', stagger: .2 }, 'fan+=.1')
        .from(rest, { opacity: 0, y: 40, duration: .6, ease: 'power3.out', stagger: .08 }, 'fan+=.15');
      if (reduce || done) tl.progress(1); else if (seen) tl.play(0); };
    build(); let rz = 0; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(build, 200); });
    if (!reduce) new IntersectionObserver(([e]) => { if (e.isIntersecting && e.intersectionRatio >= .45) { if (!seen) { seen = true; tl.play(0); } } else if (!e.isIntersecting && seen) { seen = false; tl.pause(0); } }, { threshold: [0, .45] }).observe(sec); }
}
