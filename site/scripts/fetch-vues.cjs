// Récupère, comme un visiteur, les vues publiques d'un même produit sur sa page officielle (JSON produit public de la boutique).
// Dérivés dans public/img/vues/<handle>/ ; les photos d'origine de public/img/p/ ne sont pas touchées. Usage : node scripts/fetch-vues.cjs [nombre]
const fs = require('fs'), shop = require('../src/shop.json');
const all = new Map(); Object.values(shop).flatMap((v) => (Array.isArray(v) ? v : [v])).filter(Boolean).forEach((it) => all.has(it.handle) || all.set(it.handle, it));
(async () => {
  let out = {}; try { out = JSON.parse(fs.readFileSync('src/vues.json', 'utf8')); } catch (e) {}
  const max = +process.argv[2] || 10;
  for (const it of [...all.values()].slice(0, max)) {
    if (out[it.handle]) continue; // déjà récupéré
    try {
      const r = await fetch(`https://snstore.ch/products/${it.handle}.json`, { headers: { 'user-agent': 'Mozilla/5.0' } });
      if (!r.ok) { console.log(it.handle, 'HTTP', r.status); continue; }
      const imgs = ((await r.json()).product.images || []).slice(0, 8);
      if (imgs.length < 2) { console.log(it.handle, imgs.length, 'vue'); continue; }
      const dir = `public/img/vues/${it.handle}`; fs.mkdirSync(dir, { recursive: true }); out[it.handle] = [];
      for (let i = 0; i < imgs.length; i++) {
        const u = imgs[i].src.replace(/(\.[a-z]+)(\?|$)/i, '_900x$1$2'), b = await fetch(u, { headers: { 'user-agent': 'Mozilla/5.0' } });
        if (!b.ok) continue; fs.writeFileSync(`${dir}/${i + 1}.jpg`, Buffer.from(await b.arrayBuffer())); out[it.handle].push(`img/vues/${it.handle}/${i + 1}.jpg`);
      }
      console.log(it.handle, out[it.handle].length, 'vues');
      await new Promise((ok) => setTimeout(ok, 400));
    } catch (e) { console.log(it.handle, 'erreur', e.message); }
  }
  fs.writeFileSync('src/vues.json', JSON.stringify(out, null, 1));
})();
