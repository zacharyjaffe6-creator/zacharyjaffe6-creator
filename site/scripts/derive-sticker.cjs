// Détourage « sticker » des produits clairs sur fond uni (#efefef). La couleur seule ne suffit pas pour un produit blanc :
// on repère le contour (tout ce qui s'écarte du fond), on l'épaissit pour le fermer, on remplit le fond depuis les bords,
// et tout ce qui reste enfermé est le produit. Bords adoucis. Dérivés dans public/img/sticker/, originaux intacts.
// Usage : node scripts/derive-sticker.cjs [tolérance=3] [fermeture=18]
const sharp = require('sharp'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), list = require('../src/norelief.json'), TOL = +(process.argv[2] || 3), R = +(process.argv[3] || 18);
const gray = (buf, W, H) => sharp(buf, { raw: { width: W, height: H, channels: 1 } });
(async () => { fs.mkdirSync(`${ROOT}/public/img/sticker`, { recursive: true });
  for (const h of list) { const { data, info } = await sharp(`${ROOT}/public/img/p/${h}-1.jpg`).ensureAlpha().raw().toBuffer({ resolveWithObject: true }), W = info.width, H = info.height, N = W * H;
    const bg = [data[0], data[1], data[2]], edge = Buffer.alloc(N);
    for (let i = 0; i < N; i++) edge[i] = Math.max(Math.abs(data[i * 4] - bg[0]), Math.abs(data[i * 4 + 1] - bg[1]), Math.abs(data[i * 4 + 2] - bg[2])) > TOL ? 255 : 0;
    const fat = await gray(edge, W, H).blur(R).threshold(18).extractChannel(0).raw().toBuffer(); // contour épaissi (fermé)
    const seen = new Uint8Array(N), st = []; const push = (x, y) => { const i = y * W + x; if (x < 0 || y < 0 || x >= W || y >= H || seen[i] || fat[i]) return; seen[i] = 1; st.push(i); };
    for (let x = 0; x < W; x++) { push(x, 0); push(x, H - 1); } for (let y = 0; y < H; y++) { push(0, y); push(W - 1, y); }
    while (st.length) { const i = st.pop(), x = i % W, y = (i / W) | 0; push(x + 1, y); push(x - 1, y); push(x, y + 1); push(x, y - 1); }
    const obj = Buffer.alloc(N); for (let i = 0; i < N; i++) obj[i] = seen[i] ? 0 : 255;
    const thin = await gray(obj, W, H).blur(R).threshold(200).median(15).blur(4).threshold(128).blur(1.2).extractChannel(0).raw().toBuffer(); // on retire l'épaisseur ajoutée, bords adoucis
    for (let i = 0; i < N; i++) data[i * 4 + 3] = thin[i];
    await sharp(data, { raw: { width: W, height: H, channels: 4 } }).trim().webp({ quality: 88 }).toFile(`${ROOT}/public/img/sticker/${h}-1.webp`); console.log('sticker', h); } })();
