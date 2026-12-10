// Passe 14B — vignettes du catalogue « fondues » : le gris du fond photo (#efefef) est ramené à la couleur du site (#f6f3ee)
// par un gain par canal (246/239, 243/239, 238/239). Les vignettes d'origine (public/img/c/t/) ne sont pas modifiées ; sortie dans public/img/c/a/.
// Usage : node scripts/derive-fond.cjs
const sharp = require('sharp'), fs = require('fs'), path = require('path');
const src = path.join(__dirname, '../public/img/c/t'), out = path.join(__dirname, '../public/img/c/a');
(async () => { fs.mkdirSync(out, { recursive: true }); const files = fs.readdirSync(src).filter((f) => f.endsWith('.webp')); let n = 0;
  for (let i = 0; i < files.length; i += 8) await Promise.all(files.slice(i, i + 8).map(async (f) => { await sharp(path.join(src, f)).linear([246 / 239, 243 / 239, 238 / 239], [0, 0, 0]).webp({ quality: 82 }).toFile(path.join(out, f)); n++; }));
  console.log(n, 'vignettes'); })();
