// Tests légers de l'environnement ELZAK Motion Studio. Lancer : node tests/run-tests.mjs (depuis ELZAK-MOTION-STUDIO/)
import {execSync} from 'node:child_process';
import {existsSync, mkdirSync, statSync} from 'node:fs';
const R = new URL('..', import.meta.url).pathname; const OUT = R + 'tests/out/'; mkdirSync(OUT, {recursive: true});
const B = '--browser-executable=/opt/pw-browsers/headless_shell_as_downloaded/chrome-headless-shell';
const BL = '/opt/blender-4.2.23-linux-x64/blender';
const tests = [
  ['Node', 'node -v'],
  ['FFmpeg encode', `ffmpeg -y -loglevel error -f lavfi -i testsrc2=s=1080x1920:r=60:d=1 -c:v libx264 -crf 18 -pix_fmt yuv420p ${OUT}ffmpeg.mp4`, OUT + 'ffmpeg.mp4'],
  ['Blender 4.2 Cycles', `${BL} -b --python ${R}tests/blender_test.py`, OUT + 'blender_test.png'],
  ['Remotion + GSAP', `cd ${R}lab && npx remotion still src/index.ts Test-Gsap ${OUT}gsap.png --frame=45 ${B} --log=error`, OUT + 'gsap.png'],
  ['Remotion + Three.js/R3F (verre)', `cd ${R}lab && npx remotion still src/index.ts Test-Verre ${OUT}verre.png --frame=30 --gl=swangle ${B} --log=error`, OUT + 'verre.png'],
  ['HyperFrames CLI', `cd ${R}tools/hyperframes && npx hyperframes --version`],
];
let ok = 0;
for (const [nom, cmd, fichier] of tests) {
  const t0 = Date.now();
  try {
    execSync(cmd, {stdio: 'pipe', timeout: 300000});
    if (fichier && (!existsSync(fichier) || statSync(fichier).size < 1000)) throw new Error('fichier absent');
    ok++; console.log(`OK    ${nom} (${((Date.now() - t0) / 1000).toFixed(1)} s)`);
  } catch (e) { console.log(`ÉCHEC ${nom} : ${String(e.message).split('\n')[0]}`); }
}
console.log(`${ok}/${tests.length} tests réussis`);
