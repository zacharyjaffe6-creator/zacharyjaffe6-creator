// Textures des objets de verre : contenus des tuiles (fond transparent, taille exacte de chaque tuile) + plaque.
// Usage : node capture3.cjs <disposition.json> <dossier_sortie>
const {chromium} = require('playwright'); const path = require('path'); const fs = require('fs');
(async () => {
  const D = JSON.parse(fs.readFileSync(process.argv[2])); const out = process.argv[3]; fs.mkdirSync(out, {recursive: true});
  const b = await chromium.launch(); const ctx = await b.newContext({deviceScaleFactor: 2}); const p = await ctx.newPage();
  for (const [f, def] of Object.entries(D.fonctions)) for (const [i, [, , w, h]] of def.tuiles.entries()) {
    const W = Math.round(w * 400), H = Math.round(h * 400); await p.setViewportSize({width: W, height: H});
    await p.goto('file://' + path.resolve(__dirname, 'tuiles3.html') + `?f=${f}&i=${i}&w=${W}&h=${H}`); await p.evaluate(() => document.fonts.ready);
    await p.screenshot({path: path.join(out, `${f}_${i}.png`), omitBackground: true});
  }
  await p.setViewportSize({width: 1448, height: 920}); await p.goto('file://' + path.resolve(__dirname, 'plaque3.html'));
  await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(200); await p.screenshot({path: path.join(out, 'plaque.png'), omitBackground: true});
  await b.close();
})();
