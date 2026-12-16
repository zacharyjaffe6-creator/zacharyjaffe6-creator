// Passe 19 — les blocs signés SN, partagés par la page d'accueil et les autres pages :
// 1. Release Pass (newsletter)  2. carte du quartier  3. footer dont le nom se laisse marcher dessus.
import gsap from 'gsap';
import { createElement, ArrowUpRight, MapPin } from 'lucide';
import { openNow } from './zeiten.js';
import WEGE from './wege.json';
const ic = (I) => { const s = createElement(I); s.setAttribute('aria-hidden', 'true'); return s.outerHTML; };
const ext = ' target="_blank" rel="noopener"';
const FARBEN = ['#F4B321', '#D4532A', '#2F93A3', '#EE7B30'];
const K = (IMG, h) => IMG(`img/c/k/${h}.webp`);
export const PAARE = ['bape-bape-sta-5-m2-blue', 'clarks-wallabee-x-supraw-pink-interest-26334191', 'timberland-prem-6-in-lace-waterproof-boot-tb1100617131', 'bape-bape-sta-5-m2-pink'];

// « Folgen » : un autocollant qu'on décolle, le compte est écrit dessous
export const peel = (st) => `<a class="peel" href="${st.instagram.url}"${ext} aria-label="${st.instagram.label} folgen"><span class="peel__b" aria-hidden="true">${st.instagram.label}</span><span class="peel__f" aria-hidden="true">Folgen</span><i class="peel__c" aria-hidden="true"></i></a>`;

// ---------- 1. Release Pass
export const passHtml = (IMG) => `<div class="np__say"><h2>Zuerst da, wenn es droppt.</h2><p>Drops, Restocks und Raffles kommen zuerst per E-Mail. Trag dich ein und hol dir deinen Pass.</p></div>
  <div class="np__tk"><div class="np__main"><p class="np__word" aria-hidden="true">SN Sneakers</p><p class="np__name" aria-hidden="true">Dein Name</p>
      <div class="np__row"><label class="sr" for="mail">E-Mail-Adresse</label><input id="mail" type="email" placeholder="E-Mail-Adresse" autocomplete="email" required /><button type="submit">Eintragen</button></div></div>
    <div class="np__stub" aria-hidden="true"><img src="${K(IMG, PAARE[0])}" alt="" loading="lazy" decoding="async" /><span class="np__bars"></span><b>Release Pass</b></div>
    <span class="np__stamp" aria-hidden="true">Dabei</span></div>
  <p class="np__msg" id="mailMsg" role="status"></p><p class="np__demo">Demo: Es wird nichts gesendet.</p>`;
export function mountPass(form, { IMG, reduce }) { if (!form) return; form.className = 'np'; form.id = 'mailForm'; form.noValidate = true; form.innerHTML = passHtml(IMG);
  const inp = form.querySelector('#mail'), name = form.querySelector('.np__name'), bars = form.querySelector('.np__bars'), shoe = form.querySelector('.np__stub img'), tk = form.querySelector('.np__tk'), stub = form.querySelector('.np__stub'), msg = form.querySelector('#mailMsg'), stamp = form.querySelector('.np__stamp');
  // le code-barres est calculé à partir de l'adresse tapée : chaque pass est différent
  const code = (t) => { let h = 7; bars.innerHTML = Array.from({ length: 26 }, (_, i) => { h = (h * 31 + (t.charCodeAt(i % Math.max(1, t.length)) || 11) + i) % 997; return `<i style="flex:${1 + (h % 4)}"></i>`; }).join(''); }; code('');
  inp.addEventListener('input', () => { form.classList.remove('is-err'); msg.textContent = ''; const t = inp.value.trim(), n = t.split('@')[0].split(/[._\-+\d]+/).filter(Boolean).map((w) => w[0].toUpperCase() + w.slice(1)).join(' ');
    name.textContent = n || 'Dein Name'; form.classList.toggle('has-n', !!n); code(t);
    if (!reduce) gsap.timeline({ overwrite: true }).to(shoe, { y: -12, rotation: -15 + (t.length % 2) * 8, duration: .09, ease: 'power2.out', overwrite: true }).to(shoe, { y: 0, rotation: -8, duration: .28, ease: 'bounce.out' }); });
  if (!reduce && matchMedia('(hover:hover)').matches) { const rx = gsap.quickTo(tk, 'rotationX', { duration: .5, ease: 'power3' }), ry = gsap.quickTo(tk, 'rotationY', { duration: .5, ease: 'power3' }); gsap.set(tk, { transformPerspective: 1100 });
    tk.addEventListener('pointermove', (e) => { const r = tk.getBoundingClientRect(); ry(((e.clientX - r.left) / r.width - .5) * 9); rx(((e.clientY - r.top) / r.height - .5) * -9); }); tk.addEventListener('pointerleave', () => { rx(0); ry(0); }); }
  form.addEventListener('submit', (e) => { e.preventDefault(); if (form.classList.contains('is-in')) return; const v = inp.value.trim(); // démo : rien n'est envoyé
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(v)) { form.classList.add('is-err'); msg.textContent = v ? 'Da fehlt noch etwas. Prüf bitte deine E-Mail-Adresse.' : 'Trag zuerst deine E-Mail-Adresse ein.'; if (!reduce) gsap.fromTo(tk, { x: -9 }, { x: 0, duration: .5, ease: 'elastic.out(1.4,.25)' }); inp.focus(); return; }
    form.classList.add('is-in'); inp.blur(); inp.disabled = true; form.querySelector('button').disabled = true; form.querySelector('button').textContent = 'Eingetragen'; msg.textContent = 'Du stehst auf der Liste.';
    if (reduce) return; gsap.timeline().fromTo(stamp, { scale: 2.6, opacity: 0, rotation: -2 }, { scale: 1, opacity: 1, rotation: -11, duration: .26, ease: 'power4.in' }).fromTo(tk, { y: 5 }, { y: 0, duration: .5, ease: 'elastic.out(1,.3)' })
      .to(stub, { rotation: 9, x: 22, y: 12, duration: .55, ease: 'back.out(2.2)' }, '-=.3').to(shoe, { y: -26, rotation: -22, duration: .22, ease: 'power2.out' }, '<').to(shoe, { y: 0, rotation: -8, duration: .5, ease: 'bounce.out' }); }); }

// ---------- 2. Carte : rendu maison aux couleurs SN (tuiles libres OpenFreeMap / OpenStreetMap)
export const LNGLAT = [8.5439954, 47.3715081]; // Münstergasse 24 (géocodage OpenStreetMap, 09.12.2026)
const badge = () => { const [a, b, on] = openNow(); return `<p class="mp__open${on ? ' is-open' : ''}" role="status"><i></i>${a}${b ? ` · ${b}` : ''}</p>`; };
export const mapHtml = (st, more = '') => `<div class="mp__map" id="placeMap" role="img" aria-label="Karte: ${st.address.join(', ')}, zu Fuss von Central und Bellevue"></div>
  <div class="mp__card">${badge()}<address>${st.address.join('<br />')}</address><p class="mp__h">Montag bis Freitag 11 bis 19 Uhr<br />Samstag 11 bis 18 Uhr</p><p class="mp__w">5 Minuten zu Fuss ab Bellevue oder Central.</p><p class="mp__a"><a class="mp__btn" href="${st.directionsUrl}"${ext}>${ic(MapPin)}Route planen</a>${more}</p></div>`;
export function mountMap(root, { IMG, reduce }) { const box = root.querySelector('.mp__map'); if (!box) return;
  const start = async () => { try { const [mod] = await Promise.all([import('maplibre-gl'), import('maplibre-gl/dist/maplibre-gl.css')]), ml = mod.Map ? mod : mod.default; if (!box.isConnected) return;
      ml.setWorkerUrl && ml.setWorkerUrl((await import('maplibre-gl/dist/maplibre-gl-worker.mjs?url')).default);
      const src = 'omt', line = (id, cls, color, w, extra = {}) => ({ id, type: 'line', source: src, 'source-layer': 'transportation', filter: ['in', ['get', 'class'], ['literal', cls]], layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': color, 'line-width': ['interpolate', ['exponential', 1.6], ['zoom'], 13, w * .25, 18, w * 2.4], ...extra } });
      const small = matchMedia('(max-width:760px)').matches;
      const map = new ml.Map({ container: box, center: LNGLAT, zoom: small ? 15.2 : 15.7, pitch: reduce ? 0 : 35, bearing: -12, maxPitch: 62, cooperativeGestures: true, attributionControl: { compact: true }, canvasContextAttributes: { antialias: true },
        locale: { 'CooperativeGesturesHandler.WindowsHelpText': 'Strg gedrückt halten und scrollen, um zu zoomen', 'CooperativeGesturesHandler.MacHelpText': '⌘ gedrückt halten und scrollen, um zu zoomen', 'CooperativeGesturesHandler.MobileHelpText': 'Karte mit zwei Fingern bewegen' },
        style: { version: 8, glyphs: 'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf', sources: { [src]: { type: 'vector', url: 'https://tiles.openfreemap.org/planet' } }, light: { anchor: 'viewport', color: '#fff6e8', intensity: .38, position: [1.3, 215, 38] }, layers: [
          { id: 'bg', type: 'background', paint: { 'background-color': '#F1E7D6' } },
          { id: 'park', type: 'fill', source: src, 'source-layer': 'park', paint: { 'fill-color': '#DCD99B', 'fill-opacity': .8 } }, { id: 'gruen', type: 'fill', source: src, 'source-layer': 'landcover', filter: ['in', ['get', 'class'], ['literal', ['grass', 'wood']]], paint: { 'fill-color': '#DCD99B', 'fill-opacity': .8 } },
          { id: 'wasser', type: 'fill', source: src, 'source-layer': 'water', paint: { 'fill-color': '#2F93A3' } },
          line('gasse', ['path', 'pedestrian', 'track'], '#FFFDF8', 3), line('str', ['minor', 'service'], '#FFFDF8', 6), line('gross', ['primary', 'secondary', 'tertiary', 'trunk'], '#FFFFFF', 9), line('tram', ['tram', 'rail', 'transit'], '#D9C7AC', 1),
          { id: 'haus', type: 'fill-extrusion', source: src, 'source-layer': 'building', minzoom: 13, paint: { 'fill-extrusion-color': ['interpolate', ['linear'], ['coalesce', ['get', 'render_height'], 8], 4, '#FAD9B8', 16, '#F5C899', 40, '#EDB07A'], 'fill-extrusion-height': ['coalesce', ['get', 'render_height'], 8], 'fill-extrusion-base': ['coalesce', ['get', 'render_min_height'], 0], 'fill-extrusion-opacity': .94 } },
          { id: 'namen', type: 'symbol', source: src, 'source-layer': 'transportation_name', minzoom: 15, layout: { 'symbol-placement': 'line', 'text-field': ['get', 'name'], 'text-font': ['Noto Sans Regular'], 'text-size': 11, 'text-max-angle': 30 }, paint: { 'text-color': '#5b5145', 'text-halo-color': '#FFFDF8', 'text-halo-width': 1.4 } },
        ] } });
      const mk = (cls, html, at, anchor = 'bottom') => { const el = document.createElement('span'); el.className = cls; el.innerHTML = html; return new ml.Marker({ element: el, anchor }).setLngLat(at).addTo(map); };
      mk('mp__sn', `<span class="mp__box"><img src="${K(IMG, PAARE[0])}" alt="" /><b>SN Sneakers</b></span>`, LNGLAT);
      mk('mp__tag', '<b>Central</b>', WEGE.central[0]); mk('mp__tag mp__tag--b', '<b>Bellevue</b>', WEGE.bellevue[0]);
      const boat = mk('mp__boat', `<img src="${K(IMG, PAARE[1])}" alt="" />`, [8.5427, 47.3722], 'center'); // une Wallabee qui descend la Limmat
      map.on('load', () => { box.classList.add('is-live'); map.setPadding(small ? { top: 60, bottom: 10, left: 0, right: 0 } : { left: Math.min(460, box.clientWidth * .34), top: 70, right: 0, bottom: 0 });
        // traces de semelles sur les deux chemins réels (itinéraires piétons OpenStreetMap)
        const R = Math.PI / 180, kx = 111320 * Math.cos(LNGLAT[1] * R), feats = [];
        Object.values(WEGE).forEach((path, w) => { let i = 0, left = 0; for (let k = 1; k < path.length; k++) { const [ax, ay] = path[k - 1], [bx, by] = path[k], dx = (bx - ax) * kx, dy = (by - ay) * 110570, L = Math.hypot(dx, dy); if (!L) continue; const br = Math.atan2(dx, dy) / R; let d = left;
            for (; d < L; d += 9) { const side = i % 2 ? 1 : -1, ox = dy / L * side * 1.9, oy = -dx / L * side * 1.9; feats.push({ type: 'Feature', properties: { i, w, r: br, s: side > 0 ? 'r' : 'l' }, geometry: { type: 'Point', coordinates: [ax + (dx * d / L + ox) / kx, ay + (dy * d / L + oy) / 110570] } }); i++; } left = d - L; } });
        for (const s of ['l', 'r']) { const c = document.createElement('canvas'); c.width = 36; c.height = 64; const x = c.getContext('2d'); if (s === 'l') { x.translate(36, 0); x.scale(-1, 1); } x.fillStyle = '#141210'; // semelle : avant-pied, talon, rainures
          x.beginPath(); x.moveTo(8, 30); x.bezierCurveTo(2, 14, 8, 2, 19, 2); x.bezierCurveTo(32, 2, 34, 18, 28, 34); x.bezierCurveTo(26, 40, 10, 40, 8, 30); x.fill(); x.beginPath(); x.ellipse(18, 52, 9, 10, 0, 0, 7); x.fill(); x.globalCompositeOperation = 'destination-out'; x.fillRect(0, 12, 36, 2.6); x.fillRect(0, 20, 36, 2.6); x.fillRect(0, 28, 36, 2.6); x.fillRect(0, 51, 36, 2.6); map.addImage('fuss-' + s, x.getImageData(0, 0, 36, 64), { pixelRatio: 2 }); }
        map.addSource('fuss', { type: 'geojson', data: { type: 'FeatureCollection', features: feats } });
        map.addLayer({ id: 'fuss', type: 'symbol', source: 'fuss', layout: { 'icon-image': ['concat', 'fuss-', ['get', 's']], 'icon-rotate': ['get', 'r'], 'icon-rotation-alignment': 'map', 'icon-pitch-alignment': 'map', 'icon-allow-overlap': true, 'icon-size': ['interpolate', ['linear'], ['zoom'], 14, .22, 17, .62] }, paint: { 'icon-opacity': 1 } }, 'namen');
        const n = Math.max(...feats.map((f) => f.properties.i)) + 1;
        // la maison du store en jaune SN : le bâtiment sous le repère
        const mark = () => { const p = map.project(LNGLAT); let h = map.queryRenderedFeatures([[p.x - 3, p.y - 3], [p.x + 3, p.y + 3]], { layers: ['haus'] })[0]; if (!h) return setTimeout(mark, 500); if (map.getSource('snhaus')) return; const H = (h.properties.render_height || 14) + .8;
          // les maisons mitoyennes arrivent en un seul objet : ne garder que le contour qui contient l'adresse, sinon le plus proche
          const polys = h.geometry.type === 'MultiPolygon' ? h.geometry.coordinates : [h.geometry.coordinates], far = (r) => Math.min(...r.map(([a, b]) => Math.hypot((a - LNGLAT[0]) * kx, (b - LNGLAT[1]) * 110570))), inside = (r) => r.reduce((v, [x1, y1], i) => { const [x2, y2] = r[(i + 1) % r.length]; return (y1 > LNGLAT[1]) !== (y2 > LNGLAT[1]) && LNGLAT[0] < ((x2 - x1) * (LNGLAT[1] - y1)) / (y2 - y1) + x1 ? !v : v; }, false);
          const own = polys.find((c) => inside(c[0])) || polys.sort((a, b) => far(a[0]) - far(b[0]))[0];
          map.addSource('snhaus', { type: 'geojson', data: { type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: own } } }); map.addLayer({ id: 'snhaus', type: 'fill-extrusion', source: 'snhaus', paint: { 'fill-extrusion-color': '#F4B321', 'fill-extrusion-height': H, 'fill-extrusion-opacity': 1 } }); box.dataset.haus = 1; };
        map.once('idle', mark); if (reduce) return;
        map.easeTo({ zoom: small ? 15.9 : 16.6, pitch: 54, bearing: -24, duration: 3200, easing: (t) => 1 - Math.pow(1 - t, 4) });
        let vis = false, touched = false, head = 0, last = 0, t0 = performance.now() + 3300; new IntersectionObserver(([e]) => { vis = e.isIntersecting; if (vis) requestAnimationFrame(loop); }).observe(box); map.on('mousedown', () => { touched = true; }); map.on('touchstart', () => { touched = true; });
        function loop(t) { if (!vis || !box.isConnected) return; if (t - last > 110) { last = t; head = (head + 1) % (n + 26); map.setPaintProperty('fuss', 'icon-opacity', ['let', 'd', ['-', head, ['get', 'i']], ['case', ['<', ['var', 'd'], 0], .12, ['max', .12, ['-', 1, ['/', ['var', 'd'], 26]]]]]); const u = (t / 60000) % 1; boat.setLngLat([8.54285 - u * .0007, 47.3752 - u * .0062]); }
          if (!touched && t > t0) map.setBearing(-24 + Math.sin((t - t0) / 9000) * 16); requestAnimationFrame(loop); }
        box._map = map; }); } catch (e) { console.warn('carte', e); box.classList.add('is-off'); } };
  'IntersectionObserver' in window ? new IntersectionObserver((es, io) => { if (es[0].isIntersecting) { io.disconnect(); start(); } }, { rootMargin: '500px' }).observe(box) : start(); }

// ---------- 3. Footer
export const footHtml = ({ st, cols, home, IMG }) => `<div class="fs"><div class="fs__word" role="img" aria-label="SN Sneakers">${[...'SN SNEAKERS'].map((c) => (c === ' ' ? '<i class="fs__sp"></i>' : `<span class="fs__l" aria-hidden="true">${c}</span>`)).join('')}<img class="fs__foot" src="${K(IMG, PAARE[0])}" alt="" /><img class="fs__foot" src="${K(IMG, PAARE[0])}" alt="" /></div>
  <div class="fs__go"><a href="mailto:${st.email}" style="--c:#F4B321"><small>Schreib uns</small><b>${st.email}</b>${ic(ArrowUpRight)}</a><a href="${st.directionsUrl}"${ext} style="--c:#EE7B30"><small>Komm vorbei</small><b>${st.address[0]}</b>${ic(ArrowUpRight)}</a><div><small>Bleib dran</small>${peel(st)}</div></div>
  <div class="fs__cols">${cols.map(([h, a]) => `<div><h3>${h}</h3><ul>${a.map(([l, u]) => `<li><a href="${u}">${l}</a></li>`).join('')}</ul></div>`).join('')}</div>
  <div class="fs__end"><p class="footer__copy">© ${new Date().getFullYear()} SN Zürich · ${st.address.join(', ')}</p><span class="fs__cur"></span></div></div>`;
// une paire de sneakers marche sur les lettres et suit le curseur ; la lettre sous la semelle s'écrase
export function mountFoot(root, { IMG, reduce }) { const word = root.querySelector('.fs__word'); if (!word) return; const L = [...word.querySelectorAll('.fs__l')], F = [...word.querySelectorAll('.fs__foot')];
  let W = 0, fs = 0, sw = 0, boxes = []; const fit = () => { word.style.fontSize = '100px'; const w = L[L.length - 1].offsetLeft + L[L.length - 1].offsetWidth - L[0].offsetLeft; fs = (word.clientWidth / w) * 100; word.style.fontSize = `${fs}px`; W = word.clientWidth; boxes = L.map((l) => [l.offsetLeft, l.offsetWidth]); sw = boxes[1][1] * 1.3; F.forEach((f) => { f.style.width = `${sw}px`; }); };
  fit(); document.fonts && document.fonts.ready.then(() => { fit(); put(); }); addEventListener('resize', () => { fit(); feet.forEach((f) => { f.x = Math.min(W - sw * .3, f.x); }); put(); });
  const sq = L.map(() => ({ v: 1, s: 0, t: 1 })), at = (x) => { let b = 0, d = 1e9; boxes.forEach(([l, w], i) => { const k = Math.abs(l + w / 2 - x); if (k < d) { d = k; b = i; } }); return b; };
  const feet = [{ x: W * .8, y: 0 }, { x: W * .8 + sw * .55, y: 0 }]; let tx = null, dir = 1, mv = null, pair = 0, on = false, hop = 0;
  const put = () => F.forEach((f, i) => { const k = feet[i], l = at(k.x), top = k.up ? 0 : (1 - sq[l].v) * L[l].offsetHeight; f.style.transform = `translate3d(${k.x - sw / 2}px,${top - k.y - hop}px,0) rotate(${(k.r || 0) * dir}deg) scaleX(${dir})`; f.style.zIndex = i ? 1 : 3; });
  const land = (k) => { const l = at(k.x); sq[l].s -= .055; L[l].style.setProperty('--c', FARBEN[l % 4]); L[l].classList.add('hit'); clearTimeout(L[l]._t); L[l]._t = setTimeout(() => L[l].classList.remove('hit'), 900); };
  const step = (t) => { if (!on) return; const mid = (feet[0].x + feet[1].x) / 2;
    if (!mv && tx !== null && Math.abs(tx - mid) > sw * .42) { dir = tx > mid ? 1 : -1; const b = (feet[0].x < feet[1].x) === (dir > 0) ? feet[0] : feet[1], o = b === feet[0] ? feet[1] : feet[0], far = Math.min(2.1, Math.max(1, Math.abs(tx - mid) / (sw * 2.4))); mv = { k: b, from: b.x, to: Math.max(sw * .3, Math.min(W - sw * .3, o.x + dir * sw * .62 * far)), t0: t, d: 190 }; if (Math.abs(mv.to - mv.from) < 2) mv = null; else b.up = true; }
    if (mv) { const p = Math.min(1, (t - mv.t0) / mv.d), e = p * p * (3 - 2 * p), k = mv.k; k.x = mv.from + (mv.to - mv.from) * e; k.y = Math.sin(p * Math.PI) * sw * .34; k.r = p < .5 ? 22 * Math.sin(p * Math.PI) : -12 * Math.sin(p * Math.PI); if (p === 1) { k.y = 0; k.r = 0; k.up = false; land(k); mv = null; } }
    const load = new Map(); feet.forEach((k) => { if (!k.up) load.set(at(k.x), .84); });
    sq.forEach((q, i) => { const g = load.get(i) || 1; q.s = (q.s + (g - q.v) * .16) * .8; q.v += q.s; L[i].style.transform = `scaleY(${q.v.toFixed(4)})`; }); put(); requestAnimationFrame(step); };
  if (reduce) { put(); return; }
  let first = true; new IntersectionObserver(([e]) => { if (e.isIntersecting && !on) { on = true; if (first) { first = false; feet[0].x = sw * .4; feet[1].x = sw * .95; tx = W - sw * .6; } requestAnimationFrame(step); } else if (!e.isIntersecting) on = false; }, { threshold: .35 }).observe(word);
  const aim = (e) => { tx = e.clientX - word.getBoundingClientRect().left; }; word.addEventListener('pointermove', aim); word.addEventListener('pointerdown', (e) => { aim(e); // toucher : la paire suivante saute dans le rang
    pair = (pair + 1) % PAARE.length; F.forEach((f) => { f.src = K(IMG, PAARE[pair]); }); const o = { v: 0 }; gsap.to(o, { v: 1, duration: .5, ease: 'none', onUpdate: () => { hop = Math.sin(o.v * Math.PI) * sw * .8; }, onComplete: () => { hop = 0; feet.forEach(land); } }); });
  put(); word._f = { feet, sq, pairOf: () => pair }; }
