// Passe 18 — toutes les pages du site d'origine (snstore.ch), refaites dans le style du nouveau site.
// Une seule entrée (seite.html) avec un routeur par ancre : #/store, #/versand, #/shop/k/sneakers…
// Faits repris des pages publiques de snstore.ch (relevé du 13.12.2026) et reformulés ; les textes juridiques
// complets ne sont pas recopiés : la page « Rechtliches » renvoie vers les originaux.
import './style.css';
import '@fontsource-variable/archivo/wdth.css';
import './pages.css';
import './passe19.css';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { loadDetails, makeSearch, IDEEN } from './suche.js';
import { initSearch, chipHtml, satz } from './suche-ui.js';
import { HOURS, openNow } from './zeiten.js';
import { JOURNAL, RECHT } from './journal.js';
import { mountPass, mapHtml, mountMap, footHtml, mountFoot } from './marke.js';
import { ueberUns, mountUeber } from './ueber.js';
import gsap from 'gsap';
import { createElement, Menu, X, Search, ShoppingBag, MapPin, Mail, AtSign, Clock, CalendarPlus, ChevronDown, Shirt, Truck, RotateCcw, Store as StoreIc, Ruler, Sparkles } from 'lucide';
import { content } from './content.js';
import lookbook from './lookbook.json';
import tenues from './tenues.json';

const IMG = (p) => import.meta.env.BASE_URL + p;
const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const money = (v) => 'CHF ' + Number(v).toFixed(2);
const ic = (I) => createElement(I).outerHTML;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const st = content.store, HOME = IMG('index.html'), KM = (h) => IMG(`img/c/k/${h}.webp`); gsap.registerPlugin(ScrollTrigger); gsap.config({ nullTargetWarn: false });
const ext = ' target="_blank" rel="noopener"';
const slug = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// ---------- données (faits de snstore.ch)
const HOLIDAYS = [['So 20.12.', '11 bis 19 Uhr'], ['Do 24.12.', 'bis 16 Uhr'], ['25. und 26.12.', 'geschlossen'], ['28. bis 30.12.', '11 bis 19 Uhr'], ['31.12. bis 2.1.', 'geschlossen']];
const EVENTS = [
  ['2026-10-24', '14:00', '18:00', 'Tea Time with Clarks', 'Clarks lädt zum Tee: Brand Activation mit London Tea als Partner, dazu Clarks Originals zum Anschauen.', 'Store', 'tea-time'],
  ['2026-09-26', '14:00', '18:00', 'Timberland «The Right Time»', 'Der 6-Inch Boot im Mittelpunkt, Custom Airbrush von @llarrosch, Food und Drinks.', 'Store', 'timberland'],
  ['2026-08-29', '16:00', '20:00', 'Out of Shadow (OS2)', 'Das lokale Label, das es nur im Store gibt, zeigt weisse Kapuzenjacken und rote Caps.', 'Store', 'out-of-shadow'],
  ['2026-06-13', '14:00', '18:00', '1 Year Anniversary SN-Store', 'Ein Jahr an der Münstergasse 24: Jubiläums-Shirt, Bagels, Drinks und Musik, danach Afterparty in der Longstreet Bar.', 'Store', 'danke-fuer-2026'],
  ['2026-04-25', '13:00', '18:00', 'Clarks Wallabee Day', 'Launch von Clarks bei SN: ein Nachmittag rund um den Wallabee, mit Flash-Tattoos, Drinks und drei DJs.', 'Store', 'wallabee-day'],
  ['2025-11-01', '15:00', '18:00', 'Umbro x Slam Jam «Cult Unity»', 'Launch der Herbst/Winter-Kollektion 2025: englische Sportkleidung trifft italienische Schneiderei.', 'Release', ''],
];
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
      ['Welche Grösse soll ich bestellen?', 'Bei den meisten Marken hilft die Grössentabelle des Herstellers. Unsicher? Modell und übliche Grösse per E-Mail oder auf Instagram schicken.'],
      ['Meine Grösse ist ausverkauft?', 'Bei limitierten Releases kommt sie meist nicht wieder. Auf der Produktseite kannst du dich benachrichtigen lassen.'],
      ['Gibt es alles auch im Store?', 'Ja. Im Store gibt es zusätzlich Brands, die nur dort verkauft werden.'],
    ]],
    ['Store und Events', [
      ['Wo und wann?', 'Münstergasse 24, 8001 Zürich. Montag bis Freitag 11 bis 19 Uhr, Samstag 11 bis 18 Uhr, Sonntag geschlossen.'],
      ['Wie erfahre ich von Releases?', 'Am schnellsten im Newsletter und auf Instagram @snstore.ch.'],
      ['Gibt es Events?', 'Ja, immer wieder. Alle Termine und Rückblicke stehen auf der Events-Seite.'],
    ]],
  ],
};
const ASICS = { Herren: [[36, 4, 3, 22.5], [37, 4.5, 3.5, 23], [37.5, 5, 4, 23.5], [38, 5.5, 4.5, 24], [39, 6, 5, 24.5], [39.5, 6.5, 5.5, 25], [40, 7, 6, 25.25], [40.5, 7.5, 6.5, 25.5], [41.5, 8, 7, 26], [42, 8.5, 7.5, 26], [42.5, 9, 8, 27], [43.5, 9.5, 8.5, 27.5], [44, 10, 9, 28], [44.5, 10.5, 9.5, 28.25], [45, 11, 10, 28.5], [46, 11.5, 10.5, 29], [46.5, 12, 11, 29.5]],
  Damen: [[34.5, 4, 2, 21.5], [35, 4.5, 2.5, 22], [35.5, 5, 3, 22.5], [36, 5.5, 3.5, 22.75], [37, 6, 4, 23], [37.5, 6.5, 4.5, 23.5], [38, 7, 5, 24], [39, 7.5, 5.5, 24.5], [39.5, 8, 6, 25], [40, 8.5, 6.5, 25.5], [40.5, 9, 7, 25.75], [41.5, 9.5, 7.5, 26], [42, 10, 8, 26.5], [42.5, 10.5, 8.5, 27], [43.5, 11, 9, 27.5], [44, 11.5, 9.5, 28], [44.5, 12, 10, 28.5], [45, 12.5, 10.5, 28.75]] };
const CATS = [['sneakers', 'Sneakers'], ['vetements', 'Kleidung'], ['casquettes', 'Caps & Beanies'], ['accessoires', 'Accessoires']];
const NAV = [['Shop', '#/shop'], ['Brands', '#/brands'], ['Lookbook', '#/lookbook'], ['Events', '#/events'], ['Journal', '#/journal'], ['Store', '#/store'], ['Über uns', '#/uber-uns'], ['Versand & Rückgabe', '#/versand'], ['FAQ', '#/faq'], ['Kontakt', '#/kontakt'], ['Grössentabelle', '#/groessen'], ['Rechtliches', '#/rechtliches']];

// ---------- briques
const hero = (lines, sub, tags = []) => `<header class="ph"><h1 class="ph__t">${lines.map((l, i) => `<span class="ph__l${i % 2 ? ' ph__l--b' : ''}${l.length >= 12 ? ' ph__l--long' : ''}"><span>${l}</span></span>`).join('')}</h1>${sub ? `<p class="ph__s">${sub}</p>` : ''}${tags.length ? `<p class="ph__tags">${tags.map((t, i) => `<span class="ptag2" style="--r:${[-4, 3, -2, 5][i % 4]}deg">${t}</span>`).join('')}</p>` : ''}</header>`;
const tape = (words) => `<div class="tape tape--pg" aria-hidden="true"><div class="tape__b tape__b--a"><div class="tape__t">${Array.from({ length: 6 }, () => `<span>${words.map((w) => `<b>${w}</b><i>✦</i>`).join('')}</span>`).join('')}</div></div></div>`;
const acc = (groups) => groups.map(([h, qs]) => `<section class="qa rv"><h2>${h}</h2>${qs.map(([q, a]) => `<details class="qa__i"><summary>${q}${ic(ChevronDown)}</summary><p>${a}</p></details>`).join('')}</section>`).join('');
const facts = (arr) => `<ul class="pfacts rv">${arr.map(([I, a, b]) => `<li>${ic(I)}<b>${a}</b><span>${b}</span></li>`).join('')}</ul>`;
const cta = (label, href, o = '') => `<a class="pbtn${o}" href="${href}"${/^https?:/.test(href) ? ext : ''}>${label}</a>`;
const mapsUrl = st.directionsUrl;
const card2 = (p) => `<a class="pp2" href="${HOME}#/p/${p.handle}"><span class="pp2__im"><img src="${IMG(p.thumb || p.image)}" alt="" loading="lazy" decoding="async">${p.is_new ? '<i class="pp2__b">Neu</i>' : ''}${p.on_sale ? '<i class="pp2__b pp2__b--s">Sale</i>' : ''}</span><span class="pp2__v">${esc(p.vendor)}</span><b>${esc(p.title.replace(p.vendor + ' ', ''))}</b><span class="pp2__p">${p.on_sale && p.compare_at ? `<s>${money(p.compare_at)}</s> ` : ''}${money(p.price)}</span></a>`;

// ---------- pages
let cat = null; const catalogue = () => (cat ||= fetch(IMG('catalogue.json')).then((r) => r.json()).catch(() => []));
const R = {
  'uber-uns': async () => ({ title: 'Über uns', html: ueberUns({ IMG, esc, cat: await catalogue(), EVENTS, JOURNAL, cta, st }), after: (root) => mountUeber(root, { IMG, reduce }) }),

  store: () => { const [a, b, on] = openNow(); return { title: 'Store', html: hero(['Der Store an der', 'Münstergasse.'], 'Münstergasse 24, 8001 Zürich. 5 Minuten ab Bellevue oder Central.', ['Zürich Altstadt', 'Niederdorf'])
    + `<section class="mp">${mapHtml(st)}</section><section class="pgrid2"><article class="pcard rv"><h2>Öffnungszeiten</h2><p class="pbadge${on ? ' on' : ''}"><i></i>${a}${b ? ' · ' + b : ''}</p><table class="phours">${HOURS.map(([n, x, y], i) => `<tr${(new Date().getDay() + 6) % 7 === i ? ' class="today"' : ''}><th>${n}</th><td>${y ? `${x}:00 – ${y}:00` : 'geschlossen'}</td></tr>`).join('')}</table>
      <h3>Festtage</h3><ul class="phol">${HOLIDAYS.map(([d, h]) => `<li><b>${d}</b><span>${h}</span></li>`).join('')}</ul></article>
      <article class="pcard pcard--ink rv"><h2>Adresse</h2><address>SN Store<br>${st.address.join('<br>')}</address><p class="prow">${cta(ic(MapPin) + 'Route planen', mapsUrl, ' pbtn--w')}${cta(ic(Mail) + 'E-Mail', 'mailto:' + st.email, ' pbtn--g')}</p><p class="pmute">${st.email}<br>Instagram ${st.instagram.label}</p></article></section>`
    + `<section class="ptour"><h2 class="rv">Einmal durch den Store</h2><ol>${[['Eingang', 'Von der Tür in den Laden.'], ['Kasse', 'Hinter dem Tresen, Caps und Socken griffbereit.'], ['Streetwear-Ecke', 'Hoodies, Tees und die Puppen im Schaufenster.'], ['Sneaker-Wand', 'Das Regal bei der Wendeltreppe.']].map(([h, t], i) => `<li class="rv" style="--r:${[-3, 2, -1.5, 2.5][i]}deg"><i>${i + 1}</i><h3>${h}</h3><p>${t}</p></li>`).join('')}</ol></section>`
    + facts([[Ruler, 'Beratung und Anprobe', 'Grössen direkt vergleichen, mit Tipps vom Team.'], [StoreIc, 'Abholung im Store', 'Online bestellen, innert 1 Stunde abholen.'], [RotateCcw, 'Grössenfrage?', 'Passt die Grösse nicht, sucht das Team auf Kulanz eine Lösung.'], [Sparkles, 'Releases und Events', 'Neue Drops gleichzeitig im Store und online.']])
    + `<p class="pend rv">${cta('Events ansehen', '#/events')}${cta('Was ist neu?', '#/shop/neu', ' pbtn--l')}</p>`, after: (root) => mountMap(root, { IMG, reduce }) }; },

  kontakt: () => ({ title: 'Kontakt', html: hero(['Schreib', 'uns.'], 'Fragen zu Grössen, Bestellungen oder Releases. Antwort in der Regel innert 1 Werktag.')
    + `<section class="pgrid2"><form class="pcard pform rv" id="kForm" novalidate><h2>Nachricht schreiben</h2><label>Name<input name="n" autocomplete="name" required></label><label>E-Mail-Adresse<input name="e" type="email" autocomplete="email" required></label><label>Bestellnummer (optional)<input name="o" inputmode="numeric"></label><label>Nachricht<textarea name="m" rows="5" required></textarea></label><button class="pbtn" type="submit">Senden</button><p class="pform__msg" role="status" aria-live="polite"></p></form>
      <article class="pcard pcard--ink rv"><h2>Direkt</h2><ul class="plist">${[[MapPin, 'Store', st.address.join(', '), mapsUrl], [Mail, 'E-Mail', st.email, 'mailto:' + st.email], [AtSign, 'Instagram', st.instagram.label, st.instagram.url], [Clock, 'Öffnungszeiten', 'Mo–Fr 11–19 · Sa 11–18', '#/store']].map(([I, a, b, h]) => `<li>${ic(I)}<span><small>${a}</small><a href="${h}"${/^http/.test(h) ? ext : ''}>${b}</a></span></li>`).join('')}</ul></article></section>` }),

  versand: () => ({ title: 'Versand & Rückgabe', html: hero(['Versand &', 'Rückgabe.'], 'Versand ab Store mit der Schweizerischen Post.') + facts([[Truck, 'Gratisversand', 'ab CHF 100 (CH und LI)'], [Clock, 'Lieferung', '2 bis 3 Werktage'], [StoreIc, 'Abholung', 'gratis im Store'], [RotateCcw, 'Rückgabe', '15 Tage (Schweiz)']]) + acc(Q.versand) + `<p class="pend rv">${cta('Frage nicht dabei? Kontakt', '#/kontakt')}${cta('AGB lesen', '#/rechtliches/agb', ' pbtn--l')}</p>` }),

  faq: () => ({ title: 'FAQ', html: hero(['Gute', 'Frage.'], 'Die häufigsten Antworten zu Bestellung, Zahlung, Grössen und Store.') + acc(Q.faq) + `<p class="pend rv">${cta('Versand & Rückgabe', '#/versand')}${cta('Kontakt', '#/kontakt', ' pbtn--l')}</p>` }),

  events: () => { const now = new Date().toISOString().slice(0, 10), up = EVENTS.filter((e) => e[0] >= now), past = EVENTS.filter((e) => e[0] < now);
    const card = ([d, a, b, h, t, k, j], isUp) => { const dt = new Date(d + 'T12:00:00'); return `<article class="pev rv${isUp ? ' pev--up' : ''}"><time datetime="${d}"><b>${String(dt.getDate()).padStart(2, '0')}</b><span>${dt.toLocaleDateString('de-CH', { month: 'short' }).replace('.', '')} ${dt.getFullYear()}</span></time><div><p class="pev__k">${k}${isUp ? ' · Eintritt frei' : ' · Rückblick'}</p><h2>${h}</h2><p>${t}</p><p class="pev__m">Sa · ${a} bis ${b} · SN Store, Münstergasse 24</p><p class="prow">${isUp ? `<button class="pbtn" type="button" data-ics="${d}|${a}|${b}|${esc(h)}">${ic(CalendarPlus)}Im Kalender speichern</button>${cta('Route', mapsUrl, ' pbtn--l')}` : j ? cta('Rückblick lesen', `#/journal/${j}`, ' pbtn--l') : ''}</p></div></article>`; };
    return { title: 'Events', html: hero(['Events an der', 'Münstergasse.'], 'Releases, Store-Abende und mehr. Eintritt frei, einfach vorbeikommen.', ['Release Days', 'VISTO'])
      + (up.length ? `<section class="pevs"><h2 class="psec rv">Kommende Events</h2>${up.map((e) => card(e, true)).join('')}</section>` : `<p class="pnote rv">Aktuell ist kein neuer Termin angekündigt. Neue Events stehen zuerst im Newsletter und auf Instagram ${st.instagram.label}.</p>`)
      + `<section class="pevs"><h2 class="psec rv">Rückblick</h2>${past.map((e) => card(e, false)).join('')}</section>` }; },

  lookbook: () => { const groups = new Map(); [...lookbook.posts.flatMap((p) => p.items.map((i) => [p.title, p.source, i.image])), ...lookbook.profil.map((p) => [p.title, p.url, p.image]), ...tenues.map((t) => [null, t.source, 'img/lb/' + t.file.toLowerCase().replace(/\.jpe?g$/, '.webp')])].forEach(([t, u, im]) => { const g = groups.get(u) || { t, u, ims: [] }; g.t ||= t; if (!g.ims.includes(im)) g.ims.push(im); groups.set(u, g); });
    return { title: 'Lookbook', html: hero(['Look', 'book.'], 'Die Shootings von SN: echte Outfits aus dem Sortiment.', ['FW26'])
      + [...groups.values()].sort((a, b) => b.u.localeCompare(a.u)).map((g) => `<section class="plb"><div class="plb__h rv"><h2>${esc((g.t || 'Lookbook').replace(/ Lookbook.*| Shooting/g, ''))}</h2></div><div class="plb__r">${g.ims.map((im, i) => `<figure class="rv" style="--r:${[-1.5, 1, -0.5, 1.5][i % 4]}deg"><img src="${IMG(im)}" alt="${esc(g.t || 'Lookbook')}" loading="lazy" onerror="this.closest('figure').remove()"></figure>`).join('')}</div></section>`).join('')
      + `<p class="pend rv">${cta('Looks shoppen', HOME + '#tenues')}</p>` }; },

  journal: async ([slugA]) => { const J = JOURNAL.find((x) => x[0] === slugA), FC = ['#F4B321', '#141210', '#2F93A3', '#EE7B30', '#F1C9A5', '#D4532A', '#141210'];
    const tile = ([s, d, k, h, t], i) => `<a class="pjn__a rv" href="#/journal/${s}" style="--c:${FC[i % 7]}"><span class="pjn__k">${k}</span><time>${d}</time><h2>${h}</h2><p>${t}</p></a>`;
    if (!J) return { title: 'Journal', html: hero(['Was gibts', 'Neues?'], 'Brands, Events und die Reihe VISTO: Rap, Streetwear und Sneakerkultur im Store.') + `<section class="pjn">${JOURNAL.map(tile).join('')}</section>` };
    const [s, d, k, h, t, P, v, quelle] = J, i = JOURNAL.indexOf(J), c = v ? (await catalogue()).filter((p) => p.vendor === v && p.sizes_available.length).slice(0, 4) : [], next = [1, 2, 3].map((n) => JOURNAL[(i + n) % JOURNAL.length]);
    return { title: h, html: `<article class="art"><header style="--c:${FC[i % 7]}"${[1, 2, 5, 6].includes(i % 7) ? ' class="dark"' : ''}><p><a href="#/journal">Journal</a> <span>${k}</span> <time>${d}</time></p><h1>${h}</h1><p class="art__l">${t}</p></header><div class="art__t">${P.map((x) => `<p>${x}</p>`).join('')}<p class="pmute">${quelle || 'Nach dem Journal von SN.'}</p></div></article>`
      + (c.length ? `<section class="artp"><h2 class="psec">${esc(v)} im Shop</h2><div class="pgrid">${c.map(card2).join('')}</div></section>` : '') + `<section><h2 class="psec">Weiterlesen</h2><div class="pjn">${next.map((x) => tile(x, JOURNAL.indexOf(x))).join('')}</div></section>` }; },

  brands: async () => { const c = await catalogue(), m = new Map(); c.forEach((p) => m.set(p.vendor, (m.get(p.vendor) || 0) + 1));
    return { title: 'Brands', html: hero(['Alle', 'Brands.'], `${m.size} Marken im Onlineshop, direkt von den Brands und ihren offiziellen Vertriebspartnern.`) + `<section class="pbr">${[...m].sort((a, b) => a[0].localeCompare(b[0])).map(([v, n], i) => `<a class="pbr__a rv" href="#/shop/m/${slug(v)}" style="--r:${[-1, 1, 0][i % 3]}deg"><b>${esc(v)}</b><span>${n}</span></a>`).join('')}</section>` }; },

  groessen: () => ({ title: 'Grössentabelle', html: hero(['Welche', 'Grösse?'], 'ASICS Grössentabelle (EU, US, UK, Fusslänge). Bei anderen Marken hilft die Tabelle des Herstellers oder das Team im Store.')
    + `<section class="pgrid2"><article class="pcard rv"><h2>So misst du</h2><ol class="psteps"><li>Fuss flach auf ein Blatt Papier stellen, Ferse an der Wand.</li><li>Ferse und längsten Zeh markieren, Abstand messen.</li><li>Mit dem anderen Fuss wiederholen und den grösseren Wert nehmen.</li></ol><p class="pmute">Am besten am Abend messen: Füsse werden im Lauf des Tages etwas grösser.</p></article>
      ${Object.entries(ASICS).map(([g, rows]) => `<article class="pcard rv"><h2>ASICS ${g}</h2><table class="psz"><thead><tr><th>EU</th><th>US</th><th>UK</th><th>cm</th></tr></thead><tbody>${rows.map((r) => `<tr>${r.map((v) => `<td>${v}</td>`).join('')}</tr>`).join('')}</tbody></table></article>`).join('')}</section>` }),

  rechtliches: ([k0]) => { const k = RECHT[k0] ? k0 : 'impressum', [h, sub, L] = RECHT[k]; return { title: h, html: hero(['Rechtliches:', h + '.'], sub)
    + `<nav class="pchips" aria-label="Dokumente">${Object.entries(RECHT).map(([s, [l]]) => `<a href="#/rechtliches/${s}" class="pchip${s === k ? ' on' : ''}"${s === k ? ' aria-current="page"' : ''}>${l}</a>`).join('')}</nav><dl class="recht">${L.map(([a, b]) => `<div class="rv"><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl><p class="pnote rv">Das ist eine verständliche Kurzfassung. Rechtlich verbindlich ist der Originaltext der SNEAKERZH GmbH.</p>` }; },

  shop: async (args) => { const c = await catalogue(); const f = { k: null, m: null, flag: null }; if (args[0] === 'k') f.k = args[1]; else if (args[0] === 'm') f.m = args[1]; else if (args[0] === 'neu' || args[0] === 'sale') f.flag = args[0];
    const brand = f.m && c.find((p) => slug(p.vendor) === f.m)?.vendor, kn = f.k && CATS.find((x) => x[0] === f.k)?.[1];
    const title = brand || kn || (f.flag === 'neu' ? 'Neuheiten' : f.flag === 'sale' ? 'Sale' : 'Alle Produkte');
    const brands = [...new Set(c.map((p) => p.vendor))].sort();
    return { title, html: hero(title.length > 12 && title.includes(' ') ? [esc(title.split(' ').slice(0, Math.ceil(title.split(' ').length / 2)).join(' ')), esc(title.split(' ').slice(Math.ceil(title.split(' ').length / 2)).join(' ')) + '.'] : ['Shop', esc(title) + '.'], '')
      + `<div class="pshop"><nav class="pchips" aria-label="Filter">${[['Alle', '#/shop', !f.k && !f.m && !f.flag], ['Neu', '#/shop/neu', f.flag === 'neu'], ...CATS.map(([k, l]) => [l, '#/shop/k/' + k, f.k === k]), ['Sale', '#/shop/sale', f.flag === 'sale']].map(([l, h, on]) => `<a href="${h}" class="pchip${on ? ' on' : ''}"${on ? ' aria-current="page"' : ''}>${l}</a>`).join('')}</nav>
        <div class="ptools"><label class="psearch">${ic(Search)}<input id="shopQ" type="search" placeholder="Zum Beispiel: black hoodie, rosa Sneaker 38" aria-label="Im Shop suchen"></label><select id="shopM" aria-label="Marke"><option value="">Alle Marken</option>${brands.map((b) => `<option value="${slug(b)}"${slug(b) === f.m ? ' selected' : ''}>${esc(b)}</option>`).join('')}</select><select id="shopS" aria-label="Sortierung"><option value="neu">Neueste zuerst</option><option value="auf">Preis aufsteigend</option><option value="ab">Preis absteigend</option></select></div>
        <div class="srch__ideen srch__ideen--p" id="shopI">${IDEEN.map((x) => `<button type="button" data-q="${esc(x)}">${esc(x)}</button>`).join('')}</div><p class="pcount" id="shopN" aria-live="polite"></p><div class="pgrid" id="shopG"></div><p class="pend"><button class="pbtn" id="shopMore" type="button" hidden>Mehr laden</button></p></div>`,
      after: (root) => { const g = root.querySelector('#shopG'), n = root.querySelector('#shopN'), more = root.querySelector('#shopMore'), q = root.querySelector('#shopQ'), s = root.querySelector('#shopS'); let list = [], shown = 0, engine = null; loadDetails(IMG).then((d) => { engine = makeSearch(c, d); if (q.value.trim()) draw(true); });
        const draw = (reset) => { if (reset) { const t = q.value.trim(), r = t && engine ? engine.search(t) : null; list = (r ? r.list : c).filter((p) => (!f.k || p.category === f.k) && (!f.m || slug(p.vendor) === f.m) && (f.flag !== 'neu' || p.is_new) && (f.flag !== 'sale' || p.on_sale));
            if (!r || s.value !== 'neu') list.sort(s.value === 'auf' ? (a, b) => a.price - b.price : s.value === 'ab' ? (a, b) => b.price - a.price : (a, b) => (b.published_at || '').localeCompare(a.published_at || '')); g.innerHTML = ''; shown = 0; n.innerHTML = r ? `${list.length ? satz({ ...r, list }, t, esc) : 'Nichts gefunden.'} ${chipHtml(r, esc)}` : `${list.length} ${list.length === 1 ? 'Produkt' : 'Produkte'}`; }
          const part = list.slice(shown, shown + 48); shown += part.length;
          g.insertAdjacentHTML('beforeend', part.map(card2).join(''));
          more.hidden = shown >= list.length; if (!list.length) g.innerHTML = '<p class="pnote">Nichts gefunden. Anderen Begriff versuchen oder Filter zurücksetzen.</p>'; };
        q.addEventListener('input', () => draw(true)); root.querySelector('#shopI').addEventListener('click', (e) => { const b = e.target.closest('[data-q]'); if (b) { q.value = b.dataset.q; draw(true); } }); s.addEventListener('change', () => draw(true)); more.addEventListener('click', () => draw(false));
        root.querySelector('#shopM').addEventListener('change', (e) => { location.hash = e.target.value ? '#/shop/m/' + e.target.value : '#/shop'; }); draw(true); } }; },
};

// ---------- gabarit : en-tête, menu, footer
document.body.classList.add('pg');
document.body.innerHTML = `<a class="pskip" href="#view">Zum Inhalt</a>
  <header class="header phd"><div class="header__l"><button class="menu-btn tiny-link" type="button" aria-expanded="false" aria-controls="pmenu">Menü</button><a class="wordmark" href="${HOME}" aria-label="SN Zürich, Startseite">SN ZÜRICH</a></div>
    <nav class="phd__n" aria-label="Seiten">${NAV.slice(0, 7).map(([l, h]) => `<a href="${h}">${l}</a>`).join('')}</nav>
    <div class="header__r"><button class="icon" type="button" id="pgS" aria-label="Suchen">${ic(Search)}</button><a class="icon" href="${HOME}" aria-label="Warenkorb auf der Startseite">${ic(ShoppingBag)}</a></div></header>
  <aside class="pmenu" id="pmenu" hidden><button class="pmenu__x" type="button" aria-label="Menü schliessen">${ic(X)}</button><nav aria-label="Alle Seiten"><a href="${HOME}">Start</a>${NAV.map(([l, h]) => `<a href="${h}">${l}</a>`).join('')}</nav></aside>
  <main id="view" tabindex="-1"></main>
  <footer class="footer"><form id="mailForm"></form><div class="footer__bottom">${footHtml({ st, IMG, cols: [['Shop', [['Alle Produkte', '#/shop'], ['Neuheiten', '#/shop/neu'], ...CATS.map(([k, l]) => [l, '#/shop/k/' + k]), ['Sale', '#/shop/sale']]], ['Entdecken', [['Looks', HOME + '#tenues'], ['Brands', '#/brands'], ['Lookbook', '#/lookbook'], ['Events', '#/events'], ['Journal', '#/journal']]], ['SN', [['Über uns', '#/uber-uns'], ['Store', '#/store'], ['Kontakt', '#/kontakt'], ['Rechtliches', '#/rechtliches']]], ['Hilfe', [['Versand & Rückgabe', '#/versand'], ['FAQ', '#/faq'], ['Grössentabelle', '#/groessen']]]] })}</div></footer>`;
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

let seq = 0;
async function route() { const id = ++seq, parts = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean), name = R[parts[0]] ? parts[0] : 'shop';
  const page = await R[name](parts.slice(1)); if (id !== seq) return;
  ScrollTrigger.getAll().forEach((t) => t.kill()); document.title = `${page.title} · SN Zürich`; view.innerHTML = page.html; view.dataset.page = name; scrollTo(0, 0);
  document.querySelectorAll('.phd__n a,.pmenu a').forEach((a) => a.toggleAttribute('aria-current', a.getAttribute('href') === '#/' + name));
  page.after && page.after(view);
  view.querySelectorAll('.rv').forEach((el) => (reduce ? el.classList.add('in') : io.observe(el)));
  if (!reduce && view.querySelector('.ph__l')) { gsap.from(view.querySelectorAll('.ph__l > span'), { yPercent: 135, duration: .7, ease: 'power3.out', stagger: .12 }); gsap.from(view.querySelectorAll('.ph__s,.ptag2'), { opacity: 0, y: 24, duration: .5, ease: 'power3.out', stagger: .07, delay: .25, clearProps: 'transform,opacity' }); }
  runTape(); ScrollTrigger.refresh(); }
addEventListener('hashchange', route); route();

// formulaire de contact (démo : rien n'est envoyé) et export calendrier
document.addEventListener('submit', (e) => { const f = e.target.closest('#kForm'); if (!f) return; e.preventDefault(); const msg = f.querySelector('.pform__msg'), bad = [...f.querySelectorAll('[required]')].find((i) => !i.value.trim() || (i.type === 'email' && !/^\S+@\S+\.\S+$/.test(i.value)));
  if (bad) { msg.textContent = 'Bitte Name, gültige E-Mail-Adresse und Nachricht ausfüllen.'; bad.focus(); return; } msg.textContent = 'Demo: Es wird nichts gesendet. Im echten Shop geht die Nachricht an ' + st.email + '.'; });
document.addEventListener('click', (e) => { const b = e.target.closest('[data-ics]'); if (!b) return; const [d, a, z, h] = b.dataset.ics.split('|'), f = (t) => d.replace(/-/g, '') + 'T' + t.replace(':', '') + '00';
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//SN Zurich//Events//DE', 'BEGIN:VEVENT', `UID:${d}-${slug(h)}@snstore.ch`, `DTSTART;TZID=Europe/Zurich:${f(a)}`, `DTEND;TZID=Europe/Zurich:${f(z)}`, `SUMMARY:${h}`, 'LOCATION:SN Store\\, Münstergasse 24\\, 8001 Zürich', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  const u = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' })), l = Object.assign(document.createElement('a'), { href: u, download: slug(h) + '.ics' }); l.click(); setTimeout(() => URL.revokeObjectURL(u), 2000); });
