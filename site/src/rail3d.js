// Passe 11 — portant du hero en vraie 3D (Three.js).
// Le DOM (#railItems li, invisibles) reste la source de vérité : mise en page, survol, clavier, tactile, légende.
// La scène lit la position des <li> à chaque image ; 1 unité monde = 1 px CSS dans le plan de la barre (z = 0).
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const REF = 400;            // hauteur de référence d'un vêtement (unités locales, mises à l'échelle ensuite)
const RY = 0;               // toutes les pièces sont présentées de face
const DIST = 1000;          // distance caméra → plan de la barre

function woodTexture() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 128; const g = c.getContext('2d');
  const base = g.createLinearGradient(0, 0, 0, 128); base.addColorStop(0, '#d9b584'); base.addColorStop(.5, '#cda470'); base.addColorStop(1, '#c0935e');
  g.fillStyle = base; g.fillRect(0, 0, 512, 128);
  let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 90; i++) { // veines : longues courbes fines dans le sens du fil
    const y = rnd() * 128, a = .05 + rnd() * .16, w = .4 + rnd() * 1.6, amp = 1 + rnd() * 5, f = .008 + rnd() * .02, ph = rnd() * 6;
    g.strokeStyle = rnd() > .25 ? `rgba(120,78,38,${a})` : `rgba(240,214,170,${a})`; g.lineWidth = w; g.beginPath();
    for (let x = 0; x <= 512; x += 8) { const yy = y + Math.sin(x * f + ph) * amp; x ? g.lineTo(x, yy) : g.moveTo(x, yy); } g.stroke();
  }
  for (let i = 0; i < 3; i++) { const x = rnd() * 512, y = 20 + rnd() * 88; for (let r = 14; r > 2; r -= 3) { g.strokeStyle = `rgba(110,70,34,${.06 + (14 - r) * .012})`; g.beginPath(); g.ellipse(x, y, r * 2.2, r * .6, 0, 0, 7); g.stroke(); } }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t;
}

export function initRail3D({ stage, rail, list, items, reduce, base }) {
  const mobile = matchMedia('(max-width:820px)').matches || matchMedia('(pointer:coarse)').matches;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' }); // lève une erreur si WebGL indisponible
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, mobile ? 1.5 : 2));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.NoToneMapping;
  const cv = renderer.domElement; cv.className = 'rail__gl'; cv.setAttribute('aria-hidden', 'true'); stage.append(cv);

  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; pm.dispose();
  const camera = new THREE.PerspectiveCamera(30, 1, 50, 6000);

  // éclairage de boutique : lumière principale (ombres), spots doux au-dessus, ambiance
  scene.add(new THREE.HemisphereLight(0xffffff, 0xdedad2, 1.15));
  const key = new THREE.DirectionalLight(0xfff6ea, 1.55); key.castShadow = true;
  key.shadow.mapSize.set(mobile ? 1024 : 2048, mobile ? 1024 : 2048); key.shadow.radius = 7; key.shadow.bias = -0.0006; key.shadow.normalBias = 1.5;
  scene.add(key, key.target);
  const spots = [-.3, .3].map((k) => { const s = new THREE.SpotLight(0xfff1dc, 2.2, 0, .5, .9, 0); scene.add(s, s.target); s.userData.k = k; return s; });

  const chrome = new THREE.MeshStandardMaterial({ color: 0xe9eaed, metalness: 1, roughness: .16, envMapIntensity: 1.25 });
  const wood = new THREE.MeshPhysicalMaterial({ map: woodTexture(), roughness: .48, clearcoat: .45, clearcoatRoughness: .35, envMapIntensity: .6 });
  const shadowMat = (o) => new THREE.ShadowMaterial({ opacity: o, color: 0x1a1612 });

  // barre chromée + fixations murales
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 40, 1).rotateZ(Math.PI / 2), chrome); bar.castShadow = true; scene.add(bar);
  const caps = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), chrome); m.castShadow = true; scene.add(m); return m; });
  const brackets = [0, 1].map(() => {
    const g = new THREE.Group();
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(.8, .8, 1, 24).rotateX(Math.PI / 2).translate(0, 0, -.5), chrome);
    const flange = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.6, .5, 32).rotateX(Math.PI / 2), chrome);
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.45, 2.2, 28).rotateZ(Math.PI / 2), chrome);
    arm.castShadow = flange.castShadow = collar.castShadow = true; g.add(arm, flange, collar); g.userData = { arm, flange }; scene.add(g); return g;
  });
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), shadowMat(.12)); wall.receiveShadow = true; scene.add(wall);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), shadowMat(.1)); floor.receiveShadow = true; scene.add(floor);

  // crochet : fil chromé (courbe tubulaire) qui passe par-dessus la barre (rayon 5 en unités locales)
  const hookGeoFor = (L) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0, -L, 0], [0, -L * .55, 0], [0, -14, .5], [0, -8, 4.5], [0, -1, 8], [0, 5.2, 5.6], [0, 7, 0], [0, 5.2, -5.4], [0, 0, -8], [0, -4, -7.2]].map((p) => new THREE.Vector3(...p))), 72, 1.45, 10, false);
  const tipGeo = new THREE.SphereGeometry(1.45, 10, 8);
  const seg = mobile ? 56 : 128;
  const uTime = { value: 0 };
  const loader = new THREE.TextureLoader();
  const load = (u) => new Promise((ok, ko) => loader.load(u, ok, undefined, ko));

  const things = items.map((it, i) => {
    const root = new THREE.Group(), turn = new THREE.Group(); turn.rotation.y = RY; root.add(turn); scene.add(root);
    const tip = new THREE.Mesh(tipGeo, chrome); tip.position.set(0, -4, -7.2); root.add(tip);
    return { it, i, root, turn, li: it.li, th: (i % 2 ? 1 : -1) * (reduce ? 0 : .1 + Math.random() * .1), om: 0, ry: RY, zf: 0, x: null, uAmp: { value: 0 }, ph: i * 1.7, ready: false };
  });

  const ready = Promise.all(things.map(async (t) => {
    const name = t.it.image.split('/').pop().replace(/\.\w+$/, '');
    const [map, depth] = await Promise.all([load(`${base}img/derive/${name}.webp`), load(`${base}img/derive/${name}-d.jpg`)]);
    map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8;
    const asp = map.image.width / map.image.height, bottom = t.it.clip, gh = bottom && asp > .9 ? REF * .6 : REF, gw = gh * asp;
    // cintre
    const ferrule = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.6, 5, 16), chrome); ferrule.position.y = 5; ferrule.castShadow = true; t.turn.add(ferrule);
    if (bottom) { // cintre à pinces : traverse en bois + deux pinces métalliques qui mordent la ceinture
      const cw = document.createElement('canvas'); cw.width = cw.height = 48; const gc = cw.getContext('2d', { willReadFrequently: true }); gc.drawImage(map.image, 0, 0, 48, 48);
      const pw = gc.getImageData(0, 2, 48, 1).data; let nb = 0; for (let x = 0; x < 48; x++) if (pw[x * 4 + 3] > 128) nb++;
      const hw = gw * Math.max(.4, nb / 48) * 1.06, barW = new THREE.Mesh(new THREE.CapsuleGeometry(4.6, hw - 9, 6, 16).rotateZ(Math.PI / 2), wood); barW.castShadow = true; barW.position.y = -1; t.turn.add(barW);
      for (const sx of [-1, 1]) {
        const clip = new THREE.Group(); clip.position.set(sx * hw * .33, -9, 3);
        const jawF = new THREE.Mesh(new THREE.BoxGeometry(15, 20, 1.6), chrome), jawB = jawF.clone(); jawF.position.z = 5.5; jawF.rotation.x = -.16; jawB.position.z = -5.5; jawB.rotation.x = .16;
        const spring = new THREE.Mesh(new THREE.TorusGeometry(4.2, 1, 8, 20).rotateY(Math.PI / 2), chrome); spring.position.y = 7;
        const stem = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 9, 8), chrome); stem.position.y = 9;
        [jawF, jawB, spring, stem].forEach((m) => { m.castShadow = true; clip.add(m); }); t.turn.add(clip);
      }
      t.gy = -14;
    } else { // cintre en bois galbé : profil extrudé, biseauté
      // ligne d'épaules mesurée sur la silhouette : le cintre est à l'intérieur du vêtement, à hauteur d'épaules
      const c = document.createElement('canvas'); c.width = c.height = 48; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(map.image, 0, 0, 48, 48);
      const px = g.getImageData(0, 0, 48, 48).data; let f = 0, nw = 30;
      for (let y = 0; y < 24; y++) { let n = 0; for (let x = 0; x < 48; x++) if (px[(y * 48 + x) * 4 + 3] > 128) n++; if (n > 26) { f = y / 48; nw = n; break; } }
      const hw = Math.min(gw * nw / 48 * .74, 250), d = hw * .16, sh = new THREE.Shape();
      sh.moveTo(-hw / 2, -d); sh.bezierCurveTo(-hw * .3, -d * .35, -hw * .1, 5, 0, 6); sh.bezierCurveTo(hw * .1, 5, hw * .3, -d * .35, hw / 2, -d);
      sh.quadraticCurveTo(hw / 2 + 3, -d - 6, hw / 2 - 4, -d - 9); sh.bezierCurveTo(hw * .28, -d * .35 - 11, hw * .1, -8, 0, -7); sh.bezierCurveTo(-hw * .1, -8, -hw * .28, -d * .35 - 11, -hw / 2 + 4, -d - 9); sh.quadraticCurveTo(-hw / 2 - 3, -d - 6, -hw / 2, -d);
      const geo = new THREE.ExtrudeGeometry(sh, { depth: 4, bevelEnabled: true, bevelThickness: 1.6, bevelSize: 1.8, bevelSegments: 4, curveSegments: 28 }).translate(0, 0, -8);
      const uv = geo.attributes.uv; for (let k = 0; k < uv.count; k++) uv.setXY(k, uv.getX(k) / 180 + .5, uv.getY(k) / 46 + .5); // fil du bois dans la longueur
      const body = new THREE.Mesh(geo, wood); body.castShadow = true; t.turn.add(body);
      t.gy = f * gh + 10 + d * .5;
    }
    // vêtement : plan subdivisé déplacé par la carte de profondeur, relief d'éclairage recalculé depuis la même carte
    const geo = new THREE.PlaneGeometry(gw, gh, Math.round(seg * Math.min(1, asp)), seg).translate(0, -gh / 2, 0);
    const mat = new THREE.MeshStandardMaterial({ map, alphaTest: .5, displacementMap: depth, displacementScale: 15, bumpMap: depth, bumpScale: 4, roughness: .92, metalness: 0, envMapIntensity: .35, side: THREE.DoubleSide });
    const wave = (sg) => (sh) => { // tissu vivant : ondulation qui grandit vers le bas (le haut reste tenu par le cintre)
      sh.uniforms.uTime = uTime; sh.uniforms.uAmp = t.uAmp; sh.uniforms.uPh = { value: t.ph };
      sh.vertexShader = 'uniform float uTime;uniform float uAmp;uniform float uPh;\n' + sh.vertexShader.replace('#include <displacementmap_vertex>',
        `#include <displacementmap_vertex>\n float kk = clamp(-position.y / ${gh.toFixed(1)}, 0., 1.); kk *= kk;\n transformed.z += (sin(position.y * .031 + uTime * 1.25 + uPh) + .5 * sin(position.x * .045 - uTime * 1.7 + uPh)) * uAmp * kk * ${sg}.;`);
    };
    mat.onBeforeCompile = wave(1); mat.customProgramCacheKey = () => 'g' + t.i;
    const mesh = new THREE.Mesh(geo, mat); mesh.position.set(0, t.gy, 2); mesh.castShadow = true;
    const dm = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map, alphaTest: .5, displacementMap: depth, displacementScale: 15 }); dm.onBeforeCompile = wave(1); dm.customProgramCacheKey = () => 'd' + t.i;
    mesh.customDepthMaterial = dm; t.turn.add(mesh);
    // de face, un seul relief : le cintre est derrière le vêtement, dans les épaules ; seul le crochet dépasse au-dessus du col
    const narrow = W < 820, hpx = (items[0].li.offsetHeight - 30) || 300, scB = (narrow ? W * .3 : W * .124) / 190; t.gw = gw; t.gh = gh;
    // largeur visée : hauts ≈ 24 % de l'écran (ils se chevauchent un peu, comme sur un vrai portant), bas ≈ 12 % ; mobile : ≥ 60 % de l'écran
    t.k = Math.min((narrow ? W * .64 : bottom ? W * .122 : W * .245) / gw, hpx / gh) / scB;
    const L = bottom ? 40 : Math.max(40, t.gy * t.k + 20); t.L = L; t.turn.position.y = -L; t.turn.scale.setScalar(t.k);
    const hook = new THREE.Mesh(hookGeoFor(L), chrome); hook.castShadow = true; t.root.add(hook); t.ready = true;
  }));

  let W = 0, H = 0, sc = 1, camX = 0, running = false, last = 0, raf = 0;
  const size = () => {
    W = stage.clientWidth; H = stage.clientHeight; renderer.setSize(W, H, false);
    camera.fov = 2 * Math.atan(H / 2 / DIST) * 180 / Math.PI; camera.aspect = W / H; camera.updateProjectionMatrix();
  };
  const layout = (dt) => {
    const hpx = (items[0].li.offsetHeight - 30) || 300, narrow = W < 820; sc = (narrow ? W * .3 : W * .124) / 190;
    const rl = rail.offsetLeft, y = H / 2 - rail.offsetTop, x0 = narrow ? -W : rl - W / 2, x1 = narrow ? W : x0 + rail.offsetWidth, sl = rail.scrollLeft, r = 5 * sc, back = -80 * sc;
    bar.position.set((x0 + x1) / 2, y, 0); bar.scale.set(x1 - x0, r, r);
    caps.forEach((c, k) => { c.position.set(k ? x1 : x0, y, 0); c.scale.setScalar(r * 1.02); });
    brackets.forEach((b, k) => { b.position.set(k ? x1 - 26 * sc : x0 + 26 * sc, y, 0); b.scale.setScalar(r); b.userData.arm.scale.z = -back / r; b.userData.flange.position.z = back / r + .25; });
    wall.position.set(camX, 0, back); wall.scale.set(W * 1.6, H * 1.4, 1);
    floor.position.set(camX, -H / 2 + H * .07, 0); floor.scale.set(W * 1.6, 1, 700);
    key.position.set(camX + W * .06, y + 430, 1150); key.target.position.set(camX, y - hpx * .6, 0);
    const c = key.shadow.camera; c.left = -W * .62; c.right = W * .62; c.top = H * .75; c.bottom = -H * .75; c.near = 50; c.far = 3200; c.updateProjectionMatrix();
    spots.forEach((s) => { s.position.set(s.userData.k * W, H * .62, 420); s.target.position.set(s.userData.k * W * .7, y - hpx * .5, 0); });
    for (const t of things) {
      const x = rl + t.li.offsetLeft - sl + t.li.offsetWidth / 2 - W / 2, hot = t.li.classList.contains('is-hot');
      const vx = t.x == null || !dt ? 0 : (x - t.x) / dt; t.x = x;
      if (reduce) { t.ry = hot ? 0 : RY; t.zf = hot ? 1 : 0; t.th = 0; }
      else {
        if (hot && !t.hot) t.om += (t.i % 2 ? 1 : -1) * 2.4;          // réaction au survol / toucher
        t.om += (-vx * .0016 - 34 * t.th - 2.1 * t.om + Math.sin(uTime.value * .7 + t.ph) * .22) * dt; t.th += t.om * dt; // pendule amorti autour du crochet
        const e = 1 - Math.exp(-dt * 6.5); t.ry += ((hot ? 0 : RY) - t.ry) * e; t.zf += ((hot ? 1 : 0) - t.zf) * e;
        t.uAmp.value = 1.2 + Math.min(5, Math.abs(t.om) * 7 + Math.abs(t.th) * 22);
      }
      t.hot = hot;
      const hs = t.gw ? Math.max(1, Math.min(2.1, H * .7 / ((t.L + t.gh * t.k) * sc), W * (narrow ? .8 : .3) / (t.gw * t.k * sc))) : 1; // survol : la pièce avance et grandit, sans pivoter
      t.root.position.set(x, y, t.zf * 60 + (t.i % 2) * 14 - t.i * 3); t.root.scale.setScalar(sc * (1 + t.zf * (hs - 1))); t.root.rotation.z = t.th;
      t.root.renderOrder = hot ? 2 : 0;
    }
  };
  const frame = (now) => {
    raf = 0; if (!running) return;
    const dt = Math.min(.05, (now - last) / 1000 || .016); last = now; if (!reduce) uTime.value += dt;
    // travelling latéral : la caméra glisse le long du portant au scroll ; les zones de survol DOM suivent du même décalage
    const p = reduce ? 0 : Math.min(1, Math.max(0, scrollY / (stage.clientHeight || 1)));
    camX += (p * W * .11 - camX) * (1 - Math.exp(-dt * 8)); if (reduce) camX = 0;
    camera.position.set(camX, 0, DIST); camera.rotation.set(0, 0, 0);
    list.style.transform = Math.abs(camX) > .5 ? `translateX(${-camX.toFixed(1)}px)` : '';
    layout(dt); renderer.render(scene, camera);
    raf = requestAnimationFrame(frame);
  };
  const start = () => { if (!running) { running = true; last = performance.now(); raf = requestAnimationFrame(frame); } };
  const stop = () => { running = false; };
  size(); addEventListener('resize', size);
  list.addEventListener('pointermove', (e) => { // passer la main dans les vêtements les fait bouger
    if (reduce || e.pointerType === 'touch') return; const li = e.target.closest('li'); const t = li && things.find((q) => q.li === li);
    if (t) t.om += Math.max(-.5, Math.min(.5, -e.movementX * .012));
  });
  let visible = true;
  new IntersectionObserver(([en]) => { visible = en.isIntersecting; visible && !document.hidden ? start() : stop(); }).observe(stage);
  document.addEventListener('visibilitychange', () => (visible && !document.hidden ? start() : stop()));
  cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); stop(); rail.classList.remove('gl'); });
  return ready.then(() => { renderer.compile(scene, camera); layout(0); renderer.render(scene, camera); rail.classList.add('gl'); start(); });
}
