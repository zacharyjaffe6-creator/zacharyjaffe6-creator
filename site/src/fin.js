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
  if (bottom) { const cur = document.querySelector('.header .cur'), ext = ' target="_blank" rel="noopener"', li = (a) => a.map(([l, h]) => `<li><a href="${h}"${h[0] === '#' ? '' : ext}>${l}</a></li>`).join('');
    bottom.className = 'footer__bottom ft2';
    bottom.innerHTML = `<div class="ft2__brand"><span class="ft2__ring"><b>SN</b></span><p class="ft2__id"><b>@${(st.instagram.label || 'snstore.ch').replace(/^@/, '')}</b><small>Sneakers und Streetwear in Zürich</small></p><a class="ft2__follow" href="${st.instagram.url}"${ext}>Folgen</a></div>
      <div class="ft2__cols">
        <div><h3>Shop</h3><ul>${li([['Kleidung', '#fil'], ['Sneakers', '#arc-sneakers'], ['Caps & Beanies', '#arc-caps'], ['Rugs', '#arc-rugs'], ['Accessoires', '#arc-acc'], ['Looks', '#tenues']])}</ul></div>
        <div><h3>Store</h3><p>${st.address.join('<br />')}</p><p>${st.hours}</p><p><a href="${st.directionsUrl}"${ext}>Route planen</a></p></div>
        <div><h3>SN</h3><ul>${li([['Über uns', 'https://snstore.ch/pages/uber-uns'], ['Lookbook', 'https://snstore.ch/pages/lookbook'], ['Kontakt', 'https://snstore.ch/pages/kontakt']])}</ul></div>
        <div><h3>Kontakt</h3><p><a href="mailto:${st.email}">${st.email}</a></p><p class="ft__soc"><a href="${st.instagram.url}"${ext} aria-label="${st.instagram.label}">${ic(AtSign)}</a><a href="mailto:${st.email}" aria-label="E-Mail">${ic(Mail)}</a><a href="${st.directionsUrl}"${ext} aria-label="Route">${ic(MapPin)}</a></p></div>
      </div>
      <div class="ft2__end"><span class="fp__cur"></span><p class="footer__copy">© ${new Date().getFullYear()} SN Zürich · ${st.address.join(', ')}</p></div>`;
    if (cur) bottom.querySelector('.fp__cur').append(cur); }
  // ---------- Passe 15C : histoire SN en 3 étapes liées au scroll (faits : snstore.ch/pages/uber-uns, rien d'inventé)
  { const steps = [['SN Store, früher SneakerZH.', 'Die Adresse in Zürich für Sneakers und Streetwear: ausgewählte Brands, limitierte Releases und ein Team, das die Kultur dahinter lebt.'],
      ['Münstergasse 24, im Niederdorf.', 'Mitten in der Altstadt: unser Zuhause und unser Massstab. Grössen vergleichen, Fragen stellen, Pieces anfassen: im Store nehmen wir uns Zeit.'],
      ['Auswahl. Zürich. Community.', 'Lieber wenige richtige Brands als alles. Dazu Release Days, Events wie VISTO (Rap, Streetwear und Sneakerkultur im Store) und ehrliche Beratung, online wie im Store.']];
    const sec = document.createElement('section'); sec.className = 'st3'; sec.id = 'story'; sec.setAttribute('aria-label', 'Über SN');
    sec.innerHTML = `<div class="st3__pin"><p class="st3__k">Über SN</p>
      <svg class="st3__arc" viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="96" /><circle class="st3__run" cx="100" cy="100" r="96" pathLength="1" /></svg><span class="st3__dot" aria-hidden="true"><b>SN</b></span>
      <ol class="st3__steps">${steps.map(([h, t], i) => `<li class="st3__s${i ? '' : ' on'}"><h2>${h}</h2><p>${t}</p></li>`).join('')}</ol>
      <p class="st3__more"><a href="https://snstore.ch/pages/uber-uns" target="_blank" rel="noopener">Über uns auf snstore.ch</a><a href="https://snstore.ch/blogs/was-gibts-neues/visto-bei-sn-zurich-rap-streetwear-und-sneakerkultur-im-niederdorf" target="_blank" rel="noopener">VISTO im Journal</a></p></div>`;
    document.querySelector('.footer').before(sec);
    const run = sec.querySelector('.st3__run'), dot = sec.querySelector('.st3__dot'), lis = [...sec.querySelectorAll('.st3__s')], arc = sec.querySelector('.st3__arc');
    let last = -1; const upd = () => { const r = sec.getBoundingClientRect(), tr = r.height - innerHeight; if (r.bottom < -50 || r.top > innerHeight + 50) return; const p = tr > 0 ? Math.min(1, Math.max(0, -r.top / tr)) : 0;
      // même geste que les arcs : la pastille SN parcourt le cercle au rythme du scroll, le trait se remplit derrière elle
      run.style.strokeDashoffset = (1 - p).toFixed(4); const a = -Math.PI / 2 + p * Math.PI * 2, b = arc.getBoundingClientRect(), pb = sec.firstElementChild.getBoundingClientRect(), R = b.width / 2 * .96;
      dot.style.transform = `translate(${(b.left - pb.left + b.width / 2 + Math.cos(a) * R).toFixed(1)}px,${(b.top - pb.top + b.height / 2 + Math.sin(a) * R).toFixed(1)}px) translate(-50%,-50%)`;
      const k = Math.min(steps.length - 1, Math.floor(p * steps.length)); if (k !== last) { last = k; lis.forEach((l, i) => { l.classList.toggle('on', i === k); l.classList.toggle('was', i < k); }); } };
    addEventListener('scroll', upd, { passive: true }); addEventListener('resize', upd); requestAnimationFrame(upd); }
}
