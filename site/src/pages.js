// Passe 18 — toutes les pages du site d'origine (snstore.ch), refaites dans le style du nouveau site.
// Une seule entrée (seite.html) avec un routeur par ancre : #/store, #/versand, #/shop/k/sneakers…
// Faits repris des pages publiques de snstore.ch (relevé du 13.12.2026) et reformulés ; les textes juridiques
// complets ne sont pas recopiés : la page « Rechtliches » renvoie vers les originaux.
import './style.css';
import '@fontsource-variable/instrument-sans/index.css'; import '@fontsource-variable/bodoni-moda/wght.css'; import '@fontsource-variable/bodoni-moda/wght-italic.css';
import './pages.css';
import './passe19.css';
import './passe20.css';
import './passe21.css';
import './passe22.css';
import './passe23.css';
import './passe24.css';
import './passe25.css'; import './passe26.css'; import './passe27.css'; import './passe28.css';
import { spinne } from './spinne.js';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { loadDetails, makeSearch, IDEEN } from './suche.js';
import { initSearch, chipHtml, satz } from './suche-ui.js';
import { JOURNAL, RECHT } from './journal.js';
import { etk, mountPass, mapHtml, mountMap, footHtml, mountFoot } from './marke.js';
import { ueberUns, mountUeber } from './ueber.js';
import gsap from 'gsap';
import mul from './multiply.json';
import { brandsHtml, mountBrands } from './marken.js';
import { groessenHtml, mountGroessen } from './dienst.js';
import { faqHtml, mountFaq } from './faq.js';
import { kontaktHtml, mountKontakt } from './hilfe.js';
import { versandHtml, mountVersand } from './paket.js';
import { rechtHtml, mountRecht } from './akte.js';
import { makeWissen } from './wissen.js';
import { storeHtml, mountStore } from './store/seite.js';
import { createElement, Menu, X, Search, ShoppingBag, MapPin, Mail, AtSign, Clock, CalendarPlus, ChevronDown, Shirt, Truck, RotateCcw, Store as StoreIc, Ruler, Sparkles } from 'lucide';
import { content } from './content.js';
import tenues from './tenues.json';

const IMG = (p) => import.meta.env.BASE_URL + p;
const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const money = (v) => 'CHF ' + Number(v).toFixed(2);
const ic = (I) => createElement(I).outerHTML;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const MUL = new Set(mul), VOLL = new Set(['bape-abc-camo-shark-sweat-shorts-pink', 'billionaire-boys-club-bb-hyper-trail-jacket-black', 'vandy-the-pink-vd7129-103']); // passe 20 : photo d’origine à fond blanc quand le détourage a échoué au contrôle
const st = content.store, HOME = IMG('index.html'), KM = (h) => IMG(`img/c/${!MUL.has(h) ? 'k' : VOLL.has(h) ? 'v' : 'm'}/${h}.webp`); gsap.registerPlugin(ScrollTrigger); gsap.config({ nullTargetWarn: false });
const ext = ' target="_blank" rel="noopener"';
const slug = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// ---------- données (faits de snstore.ch)
const HOLIDAYS = [['So 20.12.', '11 bis 19 Uhr'], ['Do 24.12.', 'bis 16 Uhr'], ['25. und 26.12.', 'geschlossen'], ['28. bis 30.12.', '11 bis 19 Uhr'], ['31.12. bis 2.1.', 'geschlossen']];
const Q = {
  versand: [
    ['Versand', [
      ['Was kostet der Versand?', 'Schweiz und Liechtenstein CHF 8.90, gratis ab CHF 100. Europa CHF 19.50, gratis ab CHF 300. Übrige Länder CHF 29.50, gratis ab CHF 400. Gerechnet wird an der Kasse nach Lieferadresse und Warenwert.'],
      ['Wohin wird geliefert?', 'Mit der Schweizerischen Post ab Store in die Schweiz, nach Liechtenstein, in ganz Europa und in die übrigen Länder. Ausgenommen: Russland, Belarus, Iran, Nordkorea, Syrien, Kuba, Afghanistan, Jemen, Sudan, Südsudan, Libyen und Somalia.'],
      ['Wie lange dauert es?', 'Bestellungen bis 14:00 Uhr an Werktagen gehen am selben Tag raus. Richtwerte der Post, ohne Garantie: Schweiz und Liechtenstein 2 bis 3 Werktage, Europa 4 bis 8, übrige Länder 5 bis 15.'],
      ['Kann ich das Paket verfolgen?', 'Ja. Mit dem Versand kommt eine E-Mail mit der Sendungsnummer, auch bei Lieferungen ins Ausland.'],
      ['Abholung im Store?', 'Gratis. An der Kasse «Abholung Münstergasse 24» wählen: Die Bestellung liegt innert 1 Stunde während der Öffnungszeiten bereit. Bestellnummer und Ausweis mitbringen.'],
      ['Zoll und Einfuhrabgaben?', 'Preise in CHF. Ausserhalb der Schweiz und Liechtensteins können Einfuhrumsatzsteuer, Zoll und Gebühren des Zustellers anfallen. Sie sind nicht im Preis enthalten.'],
    ]],
    ['Rückgabe', [
      ['Zurückgeben oder umtauschen?', 'Zurückgeben ja, umtauschen nein. Online-Bestellungen mit Lieferung in die Schweiz: 15 Tage ab Erhalt, ungetragen, vollständig, mit Etiketten und im Originalkarton. Rückgabe vorher per E-Mail mit Bestellnummer anmelden.'],
      ['Wer zahlt die Rücksendung?', 'Du. Eine Rücknahmegebühr gibt es nicht. Nach Prüfung wird der Kaufpreis innert 14 Tagen über das ursprüngliche Zahlungsmittel erstattet, ohne die ursprünglichen Versandkosten.'],
      ['Die Grösse passt nicht?', 'Artikel innert 15 Tagen ungetragen zurückschicken und die passende Grösse neu bestellen.'],
      ['Defekt oder falsch geliefert?', 'Spätestens 5 Tage nach Erhalt mit Bestellnummer und Fotos melden. Die gesetzlichen Gewährleistungsrechte bleiben bestehen.'],
      ['EU, EWR oder Vereinigtes Königreich?', 'Widerruf binnen 14 Tagen ab Erhalt, ohne Angabe von Gründen. Die Rücksendekosten trägst du. Details stehen unter Rechtliches, Rückerstattung.'],
    ]],
  ],
  faq: [
    ['Bestellen', [
      ['Brauche ich ein Kundenkonto?', 'Nein, bestellen geht auch als Gast. Mit Konto siehst du Bestellungen und Sendungsverfolgung an einem Ort.'],
      ['Bestellung ändern oder stornieren?', 'Solange das Paket nicht unterwegs ist: sofort mit Bestellnummer schreiben. Bestellungen bis 14:00 Uhr an Werktagen gehen am selben Tag raus.'],
      ['Keine Bestellbestätigung erhalten?', 'Erst im Spam-Ordner nachsehen, dann mit Name und Bestelldatum schreiben.'],
      ['Kann ich reservieren?', 'Ohne Bestellung nicht. Online bestellen und «Abholung Münstergasse 24» wählen: innert 1 Stunde bereit.'],
    ]],
    ['Zahlung', [
      ['Welche Zahlungsarten gibt es?', 'TWINT und Kreditkarte, alle Preise in CHF.'],
      ['Ist die Zahlung sicher?', 'Ja, sie läuft verschlüsselt über den Zahlungsanbieter. Der Store sieht die Kartendaten nicht.'],
    ]],
    ['Produkte und Grössen', [
      ['Ist alles original?', 'Ja. Die Ware kommt direkt von den Brands und ihren offiziellen Vertriebspartnern.'],
      ['Welche Marken führt ihr?', 'Unter anderem New Balance, Asics, Mizuno, Timberland, Clarks, BAPE und Thug Club. Alle Marken stehen unter Brands.'],
      ['Welche Grösse soll ich bestellen?', 'Bei den meisten Marken hilft die Grössentabelle des Herstellers. Unsicher? Modell und übliche Grösse per E-Mail oder auf dem Profil @snstore.ch schicken.'],
      ['Meine Grösse ist ausverkauft?', 'Bei limitierten Releases kommt sie meist nicht wieder. Auf der Produktseite kannst du dich benachrichtigen lassen.'],
      ['Gibt es alles auch im Store?', 'Ja. Im Store gibt es zusätzlich Brands, die nur dort verkauft werden.'],
    ]],
    ['Store und Events', [
      ['Wo und wann?', 'Münstergasse 24, 8001 Zürich. Montag bis Freitag 11 bis 19 Uhr, Samstag 11 bis 18 Uhr, Sonntag geschlossen.'],
      ['Wie erfahre ich von Releases?', 'Am schnellsten im Newsletter und auf dem Profil @snstore.ch.'],
      ['Gibt es Events?', 'Ja, immer wieder. Anmelden kannst du dich auf der Startseite, dann kommt die Einladung per E-Mail.'],
    ]],
  ],
};
const ASICS = { Herren: [[36, 4, 3, 22.5], [37, 4.5, 3.5, 23], [37.5, 5, 4, 23.5], [38, 5.5, 4.5, 24], [39, 6, 5, 24.5], [39.5, 6.5, 5.5, 25], [40, 7, 6, 25.25], [40.5, 7.5, 6.5, 25.5], [41.5, 8, 7, 26], [42, 8.5, 7.5, 26], [42.5, 9, 8, 27], [43.5, 9.5, 8.5, 27.5], [44, 10, 9, 28], [44.5, 10.5, 9.5, 28.25], [45, 11, 10, 28.5], [46, 11.5, 10.5, 29], [46.5, 12, 11, 29.5]],
  Damen: [[34.5, 4, 2, 21.5], [35, 4.5, 2.5, 22], [35.5, 5, 3, 22.5], [36, 5.5, 3.5, 22.75], [37, 6, 4, 23], [37.5, 6.5, 4.5, 23.5], [38, 7, 5, 24], [39, 7.5, 5.5, 24.5], [39.5, 8, 6, 25], [40, 8.5, 6.5, 25.5], [40.5, 9, 7, 25.75], [41.5, 9.5, 7.5, 26], [42, 10, 8, 26.5], [42.5, 10.5, 8.5, 27], [43.5, 11, 9, 27.5], [44, 11.5, 9.5, 28], [44.5, 12, 10, 28.5], [45, 12.5, 10.5, 28.75]] };
const NAV = [['Brands', '#/brands'], ['Arcade', '#/arcade'], ['Store', '#/store'], ['Über uns', '#/uber-uns'], ['Versand & Rückgabe', '#/versand'], ['FAQ', '#/faq'], ['Kontakt', '#/kontakt'], ['Grössentabelle', '#/groessen'], ['Rechtliches', '#/rechtliches']], WEG = { shop: 1, journal: 1, events: 1 }; // passe 25 : le catalogue vit sur l'accueil

// ---------- pages
let cat = null; const catalogue = () => (cat ||= fetch(IMG('catalogue.json')).then((r) => r.json()).catch(() => []));
const mapsUrl = st.directionsUrl; let wissen = null; const hilfe = async () => { if (!wissen) { const c = await catalogue(), d = await loadDetails(IMG).catch(() => ({})); wissen = makeWissen({ Q, RECHT, JOURNAL, FEST: HOLIDAYS, ASICS, c, engine: makeSearch(c, d || {}), money }); } return { wissen, KM, IMG, esc, money, HOME, reduce }; };
// la barre s'efface en descendant, revient dès qu'on remonte
{ let alt = 0; addEventListener('scroll', () => { const y = scrollY; if (Math.abs(y - alt) < 6) return; document.body.classList.toggle('phd-zu', y > alt && y > 160 && !document.querySelector('.pmenu:not([hidden])')); alt = y; }, { passive: true }); }
const R = {
  'uber-uns': async () => { const c = await catalogue(); return { title: 'Über uns', html: ueberUns({ IMG, esc, cat: c, st }), after: (root) => mountUeber(root, { IMG, reduce, cat: c, KM }) }; },

  store: () => ({ title: 'Store', html: storeHtml({ IMG, KM, st }), after: (root) => mountStore(root, { IMG, reduce }) }),

  kontakt: async () => { const o = await hilfe(); return { title: 'Kontakt', html: kontaktHtml(st, mapsUrl, IMG), after: (root) => mountKontakt(root, st, o) }; },

  versand: async () => { const o = await hilfe(); return { title: 'Versand & Rückgabe', html: versandHtml(Q.versand, IMG), after: (root) => mountVersand(root, Q.versand, o) }; },

  faq: async () => { const o = await hilfe(); return { title: 'FAQ', html: faqHtml(Q.faq, o), after: (root) => mountFaq(root, o) }; },

  arcade: async () => { const c = await catalogue(), { arcadeHtml, mountArcade } = await import('./arcade/arcade.js'); return { title: 'Arcade', html: arcadeHtml(), after: (root) => mountArcade(root, { c, KM, IMG, esc, money, HOME, reduce }) }; },

  brands: async () => { const c = await catalogue(); return { title: 'Brands', html: brandsHtml({ c, IMG, esc }), after: (root) => mountBrands(root, { c, K: KM, IMG, esc, money, HOME, reduce }) }; },

  groessen: () => ({ title: 'Grössentabelle', html: groessenHtml(ASICS, IMG), after: (root) => mountGroessen(root, ASICS, { IMG, reduce }) }),

  rechtliches: ([k0]) => { const k = RECHT[k0] ? k0 : 'impressum'; return { title: RECHT[k][0], html: rechtHtml(RECHT, k), after: (root) => mountRecht(root, { reduce }) }; },

};

// ---------- gabarit : en-tête, menu, footer
document.body.classList.add('pg');
document.body.innerHTML = `<a class="pskip" href="#view">Zum Inhalt</a>
  <header class="header phd"><div class="header__l"><button class="menu-btn tiny-link" type="button" aria-expanded="false" aria-controls="pmenu">Menü</button><a class="wordmark" href="${HOME}" aria-label="SN Zürich, Startseite">SN ZÜRICH</a></div>
    <nav class="phd__n" aria-label="Seiten">${NAV.slice(0, 4).map(([l, h]) => `<a href="${h}">${l}</a>`).join('')}</nav>
    <div class="header__r"><button class="icon" type="button" id="pgS" aria-label="Suchen">${ic(Search)}</button><a class="icon" href="${HOME}" aria-label="Warenkorb auf der Startseite">${ic(ShoppingBag)}</a></div></header>
  <aside class="pmenu" id="pmenu" hidden><button class="pmenu__x" type="button" aria-label="Menü schliessen">${ic(X)}</button><nav aria-label="Alle Seiten"><a href="${HOME}">Start</a>${NAV.map(([l, h]) => `<a href="${h}">${l}</a>`).join('')}</nav></aside>
  <main id="view" tabindex="-1"></main>
  <footer class="footer"><form id="mailForm"></form><div class="footer__bottom">${footHtml({ st, IMG, cols: [['Shop', [['Kleidung', HOME + '?k=kleidung'], ['Sneakers', HOME + '?k=sneakers'], ['Caps & Accessoires', HOME + '?k=extras']]], ['Entdecken', [['Looks', HOME + '#tenues'], ['Brands', '#/brands'], ['Arcade', '#/arcade'], ['Events', HOME + '#gaeste']]], ['SN', [['Über uns', '#/uber-uns'], ['Store', '#/store'], ['Kontakt', '#/kontakt'], ['Rechtliches', '#/rechtliches']]], ['Hilfe', [['Versand & Rückgabe', '#/versand'], ['FAQ', '#/faq'], ['Grössentabelle', '#/groessen']]]] })}</div></footer>`;
mountPass(document.querySelector('#mailForm'), { IMG, reduce }); mountFoot(document.querySelector('.footer__bottom'), { IMG, reduce });
{ let api = null; const go = async () => { api ||= initSearch({ items: await catalogue(), details: await loadDetails(IMG), IMG, money, esc, href: (it) => `${HOME}#/p/${it.handle}` }); api.open(); }; document.querySelector('#pgS').addEventListener('click', go); addEventListener('hashchange', () => api && api.close()); }

const view = document.querySelector('#view'), menu = document.querySelector('#pmenu'), mbtn = document.querySelector('.menu-btn');
const setMenu = (on) => { menu.hidden = !on; mbtn.setAttribute('aria-expanded', on); document.body.classList.toggle('pmenu-on', on); if (on) menu.querySelector('a').focus(); };
mbtn.addEventListener('click', () => setMenu(menu.hidden)); menu.addEventListener('click', (e) => { if (e.target.closest('a,.pmenu__x')) setMenu(false); });
addEventListener('keydown', (e) => { if (e.key === 'Escape' && !menu.hidden) { setMenu(false); mbtn.focus(); } });

// rubans : même logique que sur la page d'accueil (vitesse et sens liés au scroll)
let tapeRaf = 0; const runTape = () => { cancelAnimationFrame(tapeRaf); const t = view.querySelector('.tape__t'); if (!t || reduce) return; let pos = 0, ly = scrollY, dir = 1, vel = 0; const w = t.firstElementChild.offsetWidth;
  const loop = () => { if (!t.isConnected) return; const d = scrollY - ly; ly = scrollY; if (d) dir = d > 0 ? 1 : -1; vel += (Math.min(60, Math.abs(d)) - vel) * .15; pos = (pos + dir * (.6 + vel * .22)) % w; t.style.transform = `translate3d(${-(((pos % w) + w) % w)}px,0,0)`; tapeRaf = requestAnimationFrame(loop); }; loop(); };
const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12, rootMargin: '0px 0px -6% 0px' });

let seq = 0, live = null;
async function route() { const id = ++seq, parts = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean), name = R[parts[0]] ? parts[0] : 'uber-uns'; if (WEG[parts[0]]) { location.replace(HOME + (parts[1] === 'm' ? `?m=${parts[2]}` : parts[2] === 'sneakers' ? '?k=sneakers' : parts[0] === 'events' ? '#gaeste' : '')); return; }
  const page = await R[name](parts.slice(1)); if (id !== seq) return; document.title = `${page.title} · SN Zürich`;
  typeof live === 'function' ? live() : live && live.kill && live.kill(); live = null; document.body.classList.remove('phd-neg', 'phd-klar', 'phd-zu');
  ScrollTrigger.getAll().forEach((t) => t.kill()); view.innerHTML = page.html; view.dataset.page = name; scrollTo(0, 0);
  document.querySelectorAll('.phd__n a,.pmenu a').forEach((a) => a.toggleAttribute('aria-current', a.getAttribute('href') === '#/' + name));
  live = (page.after && page.after(view)) || null; window.__sn = live;
  view.querySelectorAll('.rv').forEach((el) => (reduce ? el.classList.add('in') : io.observe(el)));
  if (!reduce && view.querySelector('.ph__l')) { gsap.from(view.querySelectorAll('.ph__l > span'), { yPercent: 135, duration: .7, ease: 'power3.out', stagger: .12 }); gsap.from(view.querySelectorAll('.ph__s,.ptag2'), { opacity: 0, y: 24, duration: .5, ease: 'power3.out', stagger: .07, delay: .25, clearProps: 'transform,opacity' }); }
  runTape(); ScrollTrigger.refresh(); }
addEventListener('hashchange', route); route();


window.__sp = spinne();
