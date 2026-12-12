// Passe 13 — produit en relief sur la fiche : même technique que le portant (maillage déplacé par carte de profondeur).
import * as THREE from 'three';
export async function mountRelief(host, { map: mapUrl, depth: depthUrl, reduce }) {
  const mobile = innerWidth < 820, renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, mobile ? 1.5 : 2)); renderer.outputColorSpace = THREE.SRGBColorSpace;
  const cv = renderer.domElement; cv.className = 'pdp__gl'; host.append(cv);
  const L = new THREE.TextureLoader(), load = (u) => new Promise((ok, ko) => L.load(u, ok, undefined, ko));
  const [map, depth] = await Promise.all([load(mapUrl), load(depthUrl)]); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(26, 1, .1, 50); cam.position.z = 4.6;
  scene.add(new THREE.HemisphereLight(0xffffff, 0xd8d4cc, 1.25)); const key = new THREE.DirectionalLight(0xfff4e6, 1.3); key.position.set(1.2, 2, 3); scene.add(key);
  const glint = new THREE.PointLight(0xffffff, 0, 6, 1.6); scene.add(glint); // reflet de lumière qui glisse sur le relief
  const asp = map.image.width / map.image.height, h = asp > 1 ? 1.9 / asp : 1.9, w = h * asp, seg = mobile ? 72 : 160;
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h, Math.round(seg * Math.min(1, asp)), Math.round(seg * Math.min(1, 1 / asp))),
    new THREE.MeshStandardMaterial({ map, alphaTest: .5, displacementMap: depth, displacementScale: .16, bumpMap: depth, bumpScale: 5, roughness: .78, metalness: 0 }));
  scene.add(mesh);
  let ry = reduce ? 0 : -.55, rx = 0, vy = 0, mx = 0, my = 0, drag = false, lx = 0, raf = 0, t = 0, alive = true;
  const size = () => { const r = host.getBoundingClientRect(); if (!r.width) return; renderer.setSize(r.width, r.height, false); cam.aspect = r.width / r.height; cam.updateProjectionMatrix(); };
  size(); const ro = new ResizeObserver(size); ro.observe(host);
  const down = (e) => { drag = true; lx = e.clientX; host.setPointerCapture?.(e.pointerId); host.classList.add('is-drag'); };
  const move = (e) => { const r = host.getBoundingClientRect(); mx = (e.clientX - r.left) / r.width - .5; my = (e.clientY - r.top) / r.height - .5; if (drag) { const d = (e.clientX - lx) * .008; lx = e.clientX; ry += d; vy = d * 60; } };
  const up = () => { drag = false; host.classList.remove('is-drag'); };
  host.addEventListener('pointerdown', down); addEventListener('pointermove', move); addEventListener('pointerup', up);
  const frame = (now) => { if (!alive) return; const dt = .016; t += dt;
    if (!reduce) { if (!drag) { ry += vy * dt; vy *= .93; ry += (mx * .32 - ry) * .035; } ry = Math.max(-.75, Math.min(.75, ry)); rx += (-my * .16 - rx) * .06; }
    mesh.rotation.set(rx, ry, 0); mesh.position.y = reduce ? 0 : Math.sin(t * .9) * .012;
    const g = (t % 6) / 2.2; glint.intensity = reduce || g > 1 ? 0 : Math.sin(g * Math.PI) * 5; glint.position.set(-1.6 + g * 3.2, .5 - g * .6, 1.1);
    renderer.render(scene, cam); raf = requestAnimationFrame(frame); };
  renderer.render(scene, cam); raf = requestAnimationFrame(frame); cv.classList.add('on');
  return () => { alive = false; cancelAnimationFrame(raf); ro.disconnect(); host.removeEventListener('pointerdown', down); removeEventListener('pointermove', move); removeEventListener('pointerup', up);
    mesh.geometry.dispose(); mesh.material.dispose(); map.dispose(); depth.dispose(); renderer.dispose(); cv.remove(); };
}
