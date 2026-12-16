// « Enregistrement d'écran » d'elzak.ch en mobile : images successives de l'écran (390×844 @3x) pendant un défilement doux.
const {chromium} = require('playwright');
const fs = require('fs');
(async () => {
  fs.mkdirSync('img', {recursive: true});
  const b = await chromium.launch();
  const p = await b.newPage({viewport: {width: 390, height: 844}, deviceScaleFactor: 3, isMobile: true, hasTouch: true});
  await p.goto('https://www.elzak.ch/', {waitUntil: 'networkidle'});
  await p.waitForTimeout(2500);
  const N = 120, MAX = 1500;
  for (let i = 0; i < N; i++) {
    const t = i / (N - 1);
    const e = t < 0.25 ? 0 : (1 - Math.cos(Math.PI * (t - 0.25) / 0.75)) / 2; // pause puis défilement doux
    await p.evaluate((v) => window.scrollTo(0, v), Math.round(e * MAX));
    await p.waitForTimeout(40);
    await p.screenshot({path: `img/${String(i).padStart(4, '0')}.jpg`, quality: 92, type: 'jpeg'});
  }
  await b.close();
})();
