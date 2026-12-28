// Capture du site public elzak.ch en mobile (390 px, @3x), page entière, après défilement (charge les images paresseuses).
const {chromium} = require('playwright');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({viewport: {width: 390, height: 844}, deviceScaleFactor: 3, isMobile: true, hasTouch: true});
  await p.goto('https://www.elzak.ch/', {waitUntil: 'networkidle'});
  for (let y = 0; y < 9000; y += 400) { await p.evaluate((v) => window.scrollTo(0, v), y); await p.waitForTimeout(150); }
  await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(800);
  const h = await p.evaluate(() => document.documentElement.scrollHeight);
  console.log('hauteur', h);
  await p.screenshot({path: 'mobile_full.png', fullPage: true, clip: {x: 0, y: 0, width: 390, height: Math.min(h, 5200)}});
  await b.close();
})();
