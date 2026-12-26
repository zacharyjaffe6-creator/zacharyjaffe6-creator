// Capture des 6 écrans ELZAK (HTML net → PNG 1600x1000) pour les textures Blender. Usage : node capture.cjs <dossier_sortie>
const {chromium} = require('playwright'); const path = require('path');
(async () => {
  const out = process.argv[2]; const b = await chromium.launch(); const p = await b.newPage({viewport: {width: 1600, height: 1000}});
  for (const e of ['relances', 'planning', 'factures', 'client', 'tableau', 'fiche']) {
    await p.goto('file://' + path.resolve(__dirname, 'ecrans.html') + '?e=' + e); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
    await p.screenshot({path: path.join(out, e + '.png')});
  }
  await b.close();
})();
