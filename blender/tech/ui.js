// Génère les textures d'interface (PNG) utilisées dans les scènes Blender.
const { chromium } = require('playwright');
const out = __dirname + '/tex/';
const base = `*{margin:0;box-sizing:border-box}body{font-family:Inter,sans-serif;-webkit-font-smoothing:antialiased;background:transparent}`;

const noms = ['Client 0101 · Dupont','Client 0102 · Muller','Client 0103 · Bernard','Client 0104 · Meier','Client 0105 · Girard','Client 0106 · Keller','Client 0107 · Roux','Client 0108 · Weber','Client 0109 · Blanc','Client 0110 · Fischer','Client 0111 · Morel','Client 0112 · Huber','Client 0113 · Fontaine','Client 0114 · Graf','Client 0115 · Lambert','Client 0116 · Brunner','Client 0117 · Perrin','Client 0118 · Schmid'];
const statut = ['À relancer','Payé','En attente','À relancer','Devis envoyé','Payé'];

function tableur() {
  let rows = '';
  for (let i = 0; i < 26; i++) {
    const n = noms[i % noms.length];
    const dup = [3, 9, 15].includes(i);
    const s = statut[(i * 7) % statut.length];
    rows += `<tr${dup ? ' class="dup"' : ''}><td class="h">${i + 2}</td><td>${n}</td><td>Rue du Rhône ${10 + i * 3}</td><td>027 ${300 + i * 17} ${10 + i * 3} ${40 + i}</td><td class="${s === 'À relancer' ? 'r' : ''}">${s}</td><td class="n">${(1200 + i * 437) % 9800}.00</td><td>${(i * 3) % 28 + 1}.${(i % 12) + 1}.2026</td></tr>`;
  }
  return `<style>${base}body{background:#fff;width:1600px;height:1000px}
  .bar{height:64px;background:#1f7a46;color:#fff;display:flex;align-items:center;padding:0 24px;font-weight:600;font-size:22px;gap:30px}
  .bar span{opacity:.75;font-weight:500;font-size:18px}
  .fx{height:44px;border-bottom:1px solid #d6d6d6;display:flex;align-items:center;padding:0 16px;font-size:17px;color:#444;gap:14px}
  .fx b{border:1px solid #ccc;padding:3px 10px;font-weight:500}
  table{border-collapse:collapse;font-size:17px;color:#222;width:100%}
  td,th{border:1px solid #dcdcdc;padding:6px 10px;height:33px;white-space:nowrap}
  th{background:#f2f2f2;font-weight:500;color:#555}
  td.h,th.h{background:#f2f2f2;color:#777;width:46px;text-align:center}
  td.n{text-align:right}.r{background:#fde3e1;color:#b3261e}
  tr.dup td:not(.h){background:#fff4c2}
  </style><div class="bar">Clients_2026_FINAL_v3.xlsx <span>Fichier  Accueil  Insertion  Données</span></div>
  <div class="fx"><b>B5</b> fx  Client 0104 · Meier</div>
  <table><tr><th class="h"></th><th>A · Client</th><th>B · Adresse</th><th>C · Téléphone</th><th>D · Statut</th><th>E · Montant</th><th>F · Date</th></tr>
  <tr><td class="h">1</td><td><b>Client</b></td><td><b>Adresse</b></td><td><b>Téléphone</b></td><td><b>Statut</b></td><td><b>CHF</b></td><td><b>Dernier contact</b></td></tr>${rows}</table>`;
}

function fiche(titre, accent, app) {
  return `<style>${base}body{width:900px;height:500px}
  .w{width:900px;height:500px;border-radius:28px;background:rgba(255,255,255,.92);overflow:hidden;border:2px solid rgba(255,255,255,1)}
  .t{height:66px;background:${accent};display:flex;align-items:center;padding:0 26px;gap:12px;color:#fff;font-weight:600;font-size:24px}
  .d{width:15px;height:15px;border-radius:50%;background:rgba(255,255,255,.55)}
  .c{padding:30px 36px;display:grid;grid-template-columns:200px 1fr;row-gap:20px;font-size:25px;color:#222}
  .k{color:#888;font-weight:500}.v{font-weight:600;border-bottom:2px solid #eee;padding-bottom:6px}
  </style><div class="w"><div class="t"><div class="d"></div><div class="d"></div><div class="d"></div>&nbsp;${app}</div>
  <div class="c"><div class="k">Client</div><div class="v">${titre}</div><div class="k">Adresse</div><div class="v">Rue du Rhône 13, Sion</div>
  <div class="k">Téléphone</div><div class="v">027 351 13 44</div><div class="k">Statut</div><div class="v">À relancer</div><div class="k">Montant</div><div class="v">CHF 2'480.00</div></div></div>`;
}

function mail(de, sujet, heure) {
  return `<style>${base}body{width:1000px;height:230px}
  .n{width:1000px;height:230px;border-radius:44px;background:rgba(255,255,255,.9);display:flex;align-items:center;gap:30px;padding:0 40px;border:2px solid #fff}
  .i{width:120px;height:120px;border-radius:28px;background:linear-gradient(160deg,#4c8dff,#1d5fe0);display:grid;place-items:center}
  .i div{width:66px;height:46px;border:6px solid #fff;border-radius:8px;position:relative}
  .x{flex:1}.a{display:flex;justify-content:space-between;font-size:30px;font-weight:700;color:#111}.a span{font-weight:500;color:#999;font-size:26px}
  .s{font-size:29px;color:#333;margin-top:10px;font-weight:500}
  </style><div class="n"><div class="i"><div></div></div><div class="x"><div class="a">${de}<span>${heure}</span></div><div class="s">${sujet}</div></div></div>`;
}

function carte(label, sous) {
  return `<style>${base}body{width:900px;height:520px}
  .c{width:900px;height:520px;padding:54px;display:flex;flex-direction:column;justify-content:space-between;color:#fff}
  .p{width:84px;height:84px;border-radius:24px;background:#e3001b;display:grid;place-items:center}
  .p i{position:relative;width:44px;height:44px}.p i:before,.p i:after{content:'';position:absolute;background:#fff}
  .p i:before{left:15px;top:4px;width:14px;height:36px}.p i:after{left:4px;top:15px;width:36px;height:14px}
  .l{font-size:74px;font-weight:700;letter-spacing:-2px;line-height:1}.s{font-size:30px;opacity:.65;margin-top:16px;font-weight:500}
  </style><div class="c"><div class="p"><i></i></div><div><div class="l">${label}</div><div class="s">${sous}</div></div></div>`;
}

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  const shot = async (html, f) => { await p.setContent(html); await p.waitForTimeout(150);
    const el = await p.$('body'); await el.screenshot({ path: out + f, omitBackground: true }); };
  await p.setViewportSize({ width: 1600, height: 1000 }); await shot(tableur(), 'tableur.png');
  await p.setViewportSize({ width: 900, height: 500 });
  await shot(fiche('Client 0104 · Meier', '#1f7a46', 'Tableur'), 'fiche_tableur.png');
  await shot(fiche('Client 0104 · Meier', '#1d5fe0', 'Messagerie'), 'fiche_mail.png');
  await shot(fiche('Client 0104 · Meier', '#555b66', 'Dossier client'), 'fiche_dossier.png');
  await p.setViewportSize({ width: 1000, height: 230 });
  const m = [['Client 0104 · Meier','RE: RE: Facture mars ?','09:12'],['Client 0102 · Muller','Pouvez-vous renvoyer le devis','09:14'],['Client 0107 · Roux','Changement d\'adresse','09:15'],
             ['Client 0110 · Fischer','Relance — paiement','09:21'],['Client 0113 · Fontaine','Fichier en pièce jointe','09:26'],['Client 0116 · Brunner','Quelle version est la bonne ?','09:30']];
  for (let i = 0; i < m.length; i++) await shot(mail(...m[i]), `mail_${i}.png`);
  await p.setViewportSize({ width: 900, height: 520 });
  const c = [['Fiduciaire',''],['Régie immobilière',''],['Garage',''],['Artisan','']];
  for (let i = 0; i < c.length; i++) await shot(carte(...c[i]), `carte_${i}.png`);
  await b.close();
})();
