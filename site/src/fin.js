// Passe 8B — bas de page façon app : page « lieu » avec carte, newsletter « Close Friends », liens sociaux.
import gsap from 'gsap';
import { createElement, MapPin, Mail, AtSign, Check } from 'lucide';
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
  form.innerHTML = `<div class="cf__top"><span class="cf__ava"><b>SN</b></span><div><p class="cf__k">Close Friends</p><h3 class="cf__t">Werde Teil der Close Friends. Drops, Restocks &amp; Raffles zuerst.</h3></div></div>
    <ul class="cf__perks" aria-label="Vorteile"><li>Drops zuerst</li><li>Restock-Alarm</li><li>Raffles</li></ul>
    <div class="mail-row cf__row"><label class="sr" for="mail">E-Mail-Adresse</label><span class="cf__field"><input id="mail" type="email" placeholder="E-Mail-Adresse" autocomplete="email" required /></span><button type="submit" class="cf__btn"><span>Beitreten</span></button></div>
    <p class="mail-msg" id="mailMsg" role="status"></p><p class="cf__demo">Demo: Es wird nichts gesendet.</p>`;
  form.addEventListener('input', () => { form.classList.remove('is-err'); form.querySelector('#mailMsg').textContent = ''; });
  form.addEventListener('sn:joined', () => { const btn = form.querySelector('.cf__btn'); btn.innerHTML = ic(Check); btn.disabled = true; btn.setAttribute('aria-label', 'Beigetreten');
    if (reduce) return; gsap.fromTo(btn, { scale: .6 }, { scale: 1, duration: .6, ease: 'back.out(3)' });
    const ava = form.querySelector('.cf__ava'), r = ava.getBoundingClientRect(); gsap.fromTo(ava, { scale: .8 }, { scale: 1, duration: .8, ease: 'elastic.out(1,.4)' });
    for (let k = 0; k < 16; k++) { const p = document.createElement('span'); p.className = `cf__bit${k % 3 ? '' : ' cf__bit--h'}`; p.textContent = k % 3 ? '' : '♥'; document.body.append(p); const a = (k / 16) * Math.PI * 2, d = 50 + Math.random() * 70;
      gsap.fromTo(p, { left: r.left + r.width / 2, top: r.top + r.height / 2, x: 0, y: 0, scale: .4, opacity: 1 }, { x: Math.cos(a) * d, y: Math.sin(a) * d - 30, scale: 1, rotation: Math.random() * 200 - 100, opacity: 0, duration: 1 + Math.random() * .5, ease: 'power2.out', onComplete: () => p.remove() }); } });
  // ---------- Footer : liens sociaux (icônes génériques)
  document.querySelector('.footer__cols')?.insertAdjacentHTML('beforeend', `<div><p class="eyebrow">Folgen</p><p class="ft__soc"><a href="${st.instagram.url}" target="_blank" rel="noopener" aria-label="${st.instagram.label}">${ic(AtSign)}</a><a href="mailto:${st.email}" aria-label="E-Mail">${ic(Mail)}</a><a href="${st.directionsUrl}" target="_blank" rel="noopener" aria-label="Route">${ic(MapPin)}</a></p></div>`);
  // ---------- Footer : le grand mot se révèle lettre par lettre à l'arrivée
  const word = document.querySelector('.footer__word');
  if (word) { word.innerHTML = [...word.textContent].map((ch, k) => `<span style="--k:${k}">${ch === ' ' ? '&nbsp;' : ch}</span>`).join('');
    if (reduce || !('IntersectionObserver' in window)) word.classList.add('is-rev'); else new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { o.disconnect(); word.classList.add('is-rev'); } }, { threshold: .35 }).observe(word); }
  // ---------- Passe 9 : le footer devient une carte profil SN sur fond noir
  const bottom = document.querySelector('.footer__bottom');
  if (bottom && shop) { const seen = new Set(), items = []; [shop.arrivals, shop.pin, shop.tops, shop.caps, shop.accessories].forEach((v) => (Array.isArray(v) ? v : []).forEach((it) => { if (it && it.handle && it.image && !seen.has(it.handle)) { seen.add(it.handle); items.push(it); } }));
    const six = [...items.filter((x) => x.is_new), ...items.filter((x) => !x.is_new)].slice(0, 6), wm = content.brand.wordmark, cur = document.querySelector('.header .cur');
    bottom.className = 'footer__bottom fp';
    bottom.innerHTML = `<p class="fp__wm" aria-hidden="true"><span>${`${wm} · `.repeat(4)}</span><span>${`${wm} · `.repeat(4)}</span></p>
      <div class="fp__head"><span class="ava--spin fp__ava"><b>SN</b></span><p class="fp__id"><b>${st.instagram.label || 'snstore.ch'}</b><small>${st.address.join(', ')}</small></p><a class="fp__follow" href="${st.instagram.url}" target="_blank" rel="noopener">Folgen</a></div>
      <div class="fp__grid">${six.map((it) => `<a href="${it.url}" aria-label="${it.title.replace(/"/g, '&quot;')}"><img src="${IMG(it.image)}" alt="" loading="lazy" /></a>`).join('')}</div>
      <nav class="fp__pills" aria-label="Footer">${[['Neuheiten', '#feature'], ['Sneakers', '#arc-sneakers'], ['Kleidung', '#fil'], ['Accessoires', '#arc-acc'], ['Über uns', 'https://snstore.ch/pages/uber-uns'], ['Kontakt', 'https://snstore.ch/pages/kontakt']].map(([l, h]) => `<a href="${h}"${h[0] === '#' ? '' : ' target="_blank" rel="noopener"'}>${l}</a>`).join('')}</nav>
      <div class="fp__end"><p class="ft__soc"><a href="${st.instagram.url}" target="_blank" rel="noopener" aria-label="${st.instagram.label}">${ic(AtSign)}</a><a href="mailto:${st.email}" aria-label="E-Mail">${ic(Mail)}</a><a href="${st.directionsUrl}" target="_blank" rel="noopener" aria-label="Route">${ic(MapPin)}</a></p><span class="fp__cur"></span><p class="footer__copy">© ${new Date().getFullYear()} SN Zürich · ${st.address.join(', ')}</p></div>`;
    if (cur) bottom.querySelector('.fp__cur').append(cur); }
}
