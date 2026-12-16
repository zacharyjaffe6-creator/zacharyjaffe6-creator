// « Enregistrement d'écran » d'elzak.ch sur ordinateur : images successives de l'écran (1440×900 @1.5x) pendant un défilement doux.
const {chromium} = require('playwright');
const fs = require('fs');
(async () => {
  fs.mkdirSync('img_bureau', {recursive: true});
  const b = await chromium.launch();
  const p = await b.newPage({viewport: {width: 1440, height: 900}, deviceScaleFactor: 1.5});
  await p.goto('https://www.elzak.ch/', {waitUntil: 'networkidle'});
  await p.waitForTimeout(2500);
  const N = 180, MAX = 1700;
  for (let i = 0; i < N; i++) {
    const t = i / (N - 1);
    const e = t < 0.2 ? 0 : (1 - Math.cos(Math.PI * (t - 0.2) / 0.8)) / 2; // pause puis défilement doux
    await p.evaluate((v) => window.scrollTo(0, v), Math.round(e * MAX));
    await p.waitForTimeout(40);
    await p.screenshot({path: `img_bureau/${String(i).padStart(4, '0')}.jpg`, quality: 92, type: 'jpeg'});
  }
  await b.close();
})();
