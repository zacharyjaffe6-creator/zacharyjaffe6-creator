// Passe 18 — toutes les pages du site d'origine (snstore.ch), refaites dans le style du nouveau site.
// Une seule entrée (seite.html) avec un routeur par ancre : #/store, #/versand, #/shop/k/sneakers…
// Faits repris des pages publiques de snstore.ch (relevé du 13.12.2026) et reformulés ; les textes juridiques
// complets ne sont pas recopiés : la page « Rechtliches » renvoie vers les originaux.
import './style.css';
import './pages.css';
import gsap from 'gsap';
import { createElement, Menu, X, Search, ShoppingBag, MapPin, Mail, AtSign, Clock, CalendarPlus, ArrowUpRight, ChevronDown, Shirt, Truck, RotateCcw, Store as StoreIc, Ruler, Sparkles } from 'lucide';
import { content } from './content.js';
import lookbook from './lookbook.json';
import tenues from './tenues.json';

const IMG = (p) => import.meta.env.BASE_URL + p;
const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const money = (v) => 'CHF ' + Number(v).toFixed(2);
const ic = (I) => createElement(I).outerHTML;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const st = content.store, HOME = IMG('index.html'), SN = 'https://snstore.ch';
const ext = ' target="_blank" rel="noopener"';
const slug = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// ---------- données (faits de snstore.ch)
const HOURS = [['Montag', 11, 19], ['Dienstag', 11, 19], ['Mittwoch', 11, 19], ['Donnerstag', 11, 19], ['Freitag', 11, 19], ['Samstag', 11, 18], ['Sonntag', 0, 0]];
const HOLIDAYS = [['So 20.12.', '11 bis 19 Uhr'], ['Do 24.12.', 'bis 16 Uhr'], ['25. und 26.12.', 'geschlossen'], ['28. bis 30.12.', '11 bis 19 Uhr'], ['31.12. bis 2.1.', 'geschlossen']];
const EVENTS = [
  ['2026-10-24', '14:00', '18:00', 'Tea Time with Clarks', 'Clarks lädt zum Tee: Brand Activation mit London Tea als Partner, dazu Clarks Originals zum Anschauen.', 'Store', 'tea-time-with-clarks-rueckblick'],
  ['2026-09-26', '14:00', '18:00', 'Timberland «The Right Time»', 'Der 6-Inch Boot im Mittelpunkt, Custom Airbrush von @llarrosch, Food und Drinks.', 'Store', 'timberland-the-right-time-rueckblick'],
  ['2026-08-29', '16:00', '20:00', 'Out of Shadow (OS2)', 'Das lokale Label, das es nur im Store gibt, zeigt weisse Kapuzenjacken und rote Caps.', 'Store', 'out-of-shadow-os2-rueckblick'],
  ['2026-06-13', '14:00', '18:00', '1 Year Anniversary SN-Store', 'Ein Jahr an der Münstergasse 24: Jubiläums-Shirt, Bagels, Drinks und Musik, danach Afterparty in der Longstreet Bar.', 'Store', ''],
  ['2026-04-25', '13:00', '18:00', 'Clarks Wallabee Day', 'Launch von Clarks bei SN: ein Nachmittag rund um den Wallabee, mit Flash-Tattoos, Drinks und drei DJs.', 'Store', 'clarks-wallabee-day-rueckblick'],
  ['2025-11-01', '15:00', '18:00', 'Umbro x Slam Jam «Cult Unity»', 'Launch der Herbst/Winter-Kollektion 2025: englische Sportkleidung trifft italienische Schneiderei.', 'Release', ''],
];
const JOURNAL = [
  ['04.12.26', 'Brands', 'Thug Club aus Seoul', 'Die Outsider aus Itaewon: woher das Label kommt.', 'thug-club-aus-seoul'],
  ['12.11.26', 'VISTO', 'VISTO Episode 06: KK', 'Nach dem Electronic-Abstecher geht es zurück zum Rap.', 'visto-episode-06-kk'],
  ['24.10.26', 'Event', 'Tea Time with Clarks', 'Rückblick auf den Nachmittag mit Tee im Store.', 'tea-time-with-clarks-rueckblick'],
  ['15.10.26', 'VISTO', 'VISTO Episode 05: Mukuna', 'VISTO öffnet sich zum ersten Mal Richtung Electronic.', 'visto-episode-05-mukuna'],
  ['26.09.26', 'Event', 'Timberland «The Right Time»', 'Airbrush auf dem 6-Inch Boot: der Rückblick.', 'timberland-the-right-time-rueckblick'],
  ['18.09.26', 'VISTO', 'VISTO Episode 04: Raph', 'Episode 04 der Reihe im Store.', 'visto-episode-04-raph'],
  ['29.08.26', 'Event', 'Out of Shadow: ein Abend in Weiss', 'Das lokale Label OS2 zu Gast an der Münstergasse.', 'out-of-shadow-os2-rueckblick'],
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
      ['EU, EWR oder Vereinigtes Königreich?', 'Widerruf binnen 14 Tagen ab Erhalt, ohne Angabe von Gründen. Die Rücksendekosten trägst du. Details stehen in den AGB auf snstore.ch.'],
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
const ASICS = { Herren: [[36, 4, 3, 22.5], [37, 4.5, 3.5, 23], [37.5, 5, 4, 23.5], [38, 5.5, 4.5, 24], [39, 6, 5, 24.5], [39.5, 6.5, 5.5, 25], [40, 7, 6, 25.25], [40.5, 7.5, 6.5, 25.5], [41.5, 8, 7, 26], [42, 8.5, 7.5, 26], [42.5, 9, 8, 27], [43.5, 9.5, 8.5, 27.5], [44, 10, 9, 28], [44.5, 10.5, 9.5, 28.25], [45, 11, 10, 28.5], [46, 11.5, 10.5, 29], [46.5, 12, 11, 29.5]] };
const CATS = [['sneakers', 'Sneakers'], ['vetements', 'Kleidung'], ['casquettes', 'Caps & Beanies'], ['accessoires', 'Accessoires']];
const NAV = [['Shop', '#/shop'], ['Brands', '#/brands'], ['Lookbook', '#/lookbook'], ['Events', '#/events'], ['Journal', '#/journal'], ['Store', '#/store'], ['Über uns', '#/uber-uns'], ['Versand & Rückgabe', '#/versand'], ['FAQ', '#/faq'], ['Kontakt', '#/kontakt'], ['Grössentabelle', '#/groessen'], ['Rechtliches', '#/rechtliches']];

// ---------- briques
const openNow = () => { const d = new Date(), z = new Date(d.toLocaleString('en-US', { timeZone: 'Europe/Zurich' })), i = (z.getDay() + 6) % 7, h = z.getHours() + z.getMinutes() / 60, [, a, b] = HOURS[i];
  if (b && h >= a && h < b) return ['Jetzt geöffnet', `bis ${b}:00`, true];
  for (let k = h < a && b ? 0 : 1; k < 8; k++) { const [n, a2, b2] = HOURS[(i + k) % 7]; if (b2) return ['Geschlossen', `öffnet ${k === 0 ? 'heute' : k === 1 ? 'morgen' : n} um ${a2}:00`, false]; } return ['Geschlossen', '', false]; };
const hero = (lines, sub, tags = []) => `<header class="ph"><h1 class="ph__t">${lines.map((l, i) => `<span class="ph__l${i % 2 ? ' ph__l--b' : ''}${l.length >= 12 ? ' ph__l--long' : ''}"><span>${l}</span></span>`).join('')}</h1>${sub ? `<p class="ph__s">${sub}</p>` : ''}${tags.length ? `<p class="ph__tags">${tags.map((t, i) => `<span class="ptag2" style="--r:${[-4, 3, -2, 5][i % 4]}deg">${t}</span>`).join('')}</p>` : ''}</header>`;
const tape = (words) => `<div class="tape tape--pg" aria-hidden="true"><div class="tape__b tape__b--a"><div class="tape__t">${Array.from({ length: 6 }, () => `<span>${words.map((w) => `<b>${w}</b><i>✦</i>`).join('')}</span>`).join('')}</div></div></div>`;
const acc = (groups) => groups.map(([h, qs]) => `<section class="qa rv"><h2>${h}</h2>${qs.map(([q, a]) => `<details class="qa__i"><summary>${q}${ic(ChevronDown)}</summary><p>${a}</p></details>`).join('')}</section>`).join('');
const facts = (arr) => `<ul class="pfacts rv">${arr.map(([I, a, b]) => `<li>${ic(I)}<b>${a}</b><span>${b}</span></li>`).join('')}</ul>`;
const cta = (label, href, o = '') => `<a class="pbtn${o}" href="${href}"${/^https?:/.test(href) ? ext : ''}>${label}</a>`;
const mapsUrl = st.directionsUrl;

// ---------- pages
let cat = null; const catalogue = () => (cat ||= fetch(IMG('catalogue.json')).then((r) => r.json()).catch(() => []));
const R = {
  'uber-uns': () => ({ title: 'Über uns', html: hero(['Sneakers und', 'Streetwear.'], 'SN Store, früher SneakerZH: die Adresse in Zürich für Footwear, Streetwear und Brands, die es in der Schweiz sonst kaum gibt. Mitten in der Altstadt, an der Münstergasse 24.', ['Zürich Altstadt', 'Früher SneakerZH'])
    + tape(['Auswahl', 'Zürich', 'Community', 'Release Days', 'VISTO'])
    + `<section class="pvals">${[['Auswahl', 'Lieber wenige richtige Brands als alles. Was im Regal steht, ist selbst ausgesucht und wird vom Team getragen.', '#F4B321'], ['Zürich', 'Zuhause und Massstab: ein Store in der Altstadt, der sich mit den besten Adressen in Europa messen will.', '#2F93A3'], ['Community', 'Release Days, Events und ehrliche Beratung, auf Augenhöhe, online wie im Store.', '#EE7B30']].map(([h, t, c], i) => `<article class="pval rv" style="--c:${c};--r:${[-2, 1.5, -1][i]}deg"><i>0${i + 1}</i><h2>${h}</h2><p>${t}</p></article>`).join('')}</section>
      <section class="psplit rv"><div><h2>Footwear im Fokus</h2><p>Limitierte Releases, Klassiker und Neuheiten. Dazu Streetwear von Brands wie BAPE, Fear of God, Supreme und Vandy The Pink, und laufend Neues.</p><p>Wer Beratung will, eine Grösse vergleichen oder ein Piece in der Hand halten möchte, kommt an der Münstergasse vorbei.</p><p class="prow">${cta('Zum Store', '#/store')}${cta('Shop ansehen', '#/shop', ' pbtn--l')}</p></div>
      <div class="pduo">${tenues.slice(0, 2).map((t, i) => `<img class="pduo__p pduo__p--${i}" src="${IMG(t.img)}" alt="${esc(t.lookbook)}: ${esc(t.name)}" loading="lazy">`).join('')}</div></section>` }),

  store: () => { const [a, b, on] = openNow(); return { title: 'Store', html: hero(['Der Store an der', 'Münstergasse.'], 'Münstergasse 24, 8001 Zürich. 5 Minuten ab Bellevue oder Central.', ['Zürich Altstadt', 'Niederdorf'])
    + `<section class="pgrid2"><article class="pcard rv"><h2>Öffnungszeiten</h2><p class="pbadge${on ? ' on' : ''}"><i></i>${a}${b ? ' · ' + b : ''}</p><table class="phours">${HOURS.map(([n, x, y], i) => `<tr${(new Date().getDay() + 6) % 7 === i ? ' class="today"' : ''}><th>${n}</th><td>${y ? `${x}:00 – ${y}:00` : 'geschlossen'}</td></tr>`).join('')}</table>
      <h3>Festtage</h3><ul class="phol">${HOLIDAYS.map(([d, h]) => `<li><b>${d}</b><span>${h}</span></li>`).join('')}</ul></article>
      <article class="pcard pcard--ink rv"><h2>Adresse</h2><address>SN Store<br>${st.address.join('<br>')}</address><p class="prow">${cta(ic(MapPin) + 'Route planen', mapsUrl, ' pbtn--w')}${cta(ic(Mail) + 'E-Mail', 'mailto:' + st.email, ' pbtn--g')}</p><p class="pmute">${st.email}<br>Instagram ${st.instagram.label}</p></article></section>`
    + `<section class="ptour"><h2 class="rv">Einmal durch den Store</h2><ol>${[['Eingang', 'Von der Tür in den Laden.'], ['Kasse', 'Hinter dem Tresen, Caps und Socken griffbereit.'], ['Streetwear-Ecke', 'Hoodies, Tees und die Puppen im Schaufenster.'], ['Sneaker-Wand', 'Das Regal bei der Wendeltreppe.']].map(([h, t], i) => `<li class="rv" style="--r:${[-3, 2, -1.5, 2.5][i]}deg"><i>${i + 1}</i><h3>${h}</h3><p>${t}</p></li>`).join('')}</ol></section>`
    + facts([[Ruler, 'Beratung und Anprobe', 'Grössen direkt vergleichen, mit Tipps vom Team.'], [StoreIc, 'Abholung im Store', 'Online bestellen, innert 1 Stunde abholen.'], [RotateCcw, 'Grössenfrage?', 'Passt die Grösse nicht, sucht das Team auf Kulanz eine Lösung.'], [Sparkles, 'Releases und Events', 'Neue Drops gleichzeitig im Store und online.']])
    + `<p class="pend rv">${cta('Events ansehen', '#/events')}${cta('Was ist neu?', '#/shop/neu', ' pbtn--l')}</p>` }; },

  kontakt: () => ({ title: 'Kontakt', html: hero(['Schreib', 'uns.'], 'Fragen zu Grössen, Bestellungen oder Releases. Antwort in der Regel innert 1 Werktag.')
    + `<section class="pgrid2"><form class="pcard pform rv" id="kForm" novalidate><h2>Nachricht schreiben</h2><label>Name<input name="n" autocomplete="name" required></label><label>E-Mail-Adresse<input name="e" type="email" autocomplete="email" required></label><label>Bestellnummer (optional)<input name="o" inputmode="numeric"></label><label>Nachricht<textarea name="m" rows="5" required></textarea></label><button class="pbtn" type="submit">Senden</button><p class="pform__msg" role="status" aria-live="polite"></p></form>
      <article class="pcard pcard--ink rv"><h2>Direkt</h2><ul class="plist">${[[MapPin, 'Store', st.address.join(', '), mapsUrl], [Mail, 'E-Mail', st.email, 'mailto:' + st.email], [AtSign, 'Instagram', st.instagram.label, st.instagram.url], [Clock, 'Öffnungszeiten', 'Mo–Fr 11–19 · Sa 11–18', '#/store']].map(([I, a, b, h]) => `<li>${ic(I)}<span><small>${a}</small><a href="${h}"${/^http/.test(h) ? ext : ''}>${b}</a></span></li>`).join('')}</ul></article></section>` }),

  versand: () => ({ title: 'Versand & Rückgabe', html: hero(['Versand &', 'Rückgabe.'], 'Versand ab Store mit der Schweizerischen Post.') + facts([[Truck, 'Gratisversand', 'ab CHF 100 (CH und LI)'], [Clock, 'Lieferung', '2 bis 3 Werktage'], [StoreIc, 'Abholung', 'gratis im Store'], [RotateCcw, 'Rückgabe', '15 Tage (Schweiz)']]) + acc(Q.versand) + `<p class="pend rv">${cta('Frage nicht dabei? Kontakt', '#/kontakt')}${cta('AGB auf snstore.ch', SN + '/pages/agb', ' pbtn--l')}</p>` }),

  faq: () => ({ title: 'FAQ', html: hero(['Gute', 'Frage.'], 'Die häufigsten Antworten zu Bestellung, Zahlung, Grössen und Store.') + acc(Q.faq) + `<p class="pend rv">${cta('Versand & Rückgabe', '#/versand')}${cta('Kontakt', '#/kontakt', ' pbtn--l')}</p>` }),

  events: () => { const now = new Date().toISOString().slice(0, 10), up = EVENTS.filter((e) => e[0] >= now), past = EVENTS.filter((e) => e[0] < now);
    const card = ([d, a, b, h, t, k, j], isUp) => { const dt = new Date(d + 'T12:00:00'); return `<article class="pev rv${isUp ? ' pev--up' : ''}"><time datetime="${d}"><b>${String(dt.getDate()).padStart(2, '0')}</b><span>${dt.toLocaleDateString('de-CH', { month: 'short' }).replace('.', '')} ${dt.getFullYear()}</span></time><div><p class="pev__k">${k}${isUp ? ' · Eintritt frei' : ' · Rückblick'}</p><h2>${h}</h2><p>${t}</p><p class="pev__m">Sa · ${a} bis ${b} · SN Store, Münstergasse 24</p><p class="prow">${isUp ? `<button class="pbtn" type="button" data-ics="${d}|${a}|${b}|${esc(h)}">${ic(CalendarPlus)}Im Kalender speichern</button>${cta('Route', mapsUrl, ' pbtn--l')}` : j ? cta('Rückblick im Journal' + ic(ArrowUpRight), `${SN}/blogs/was-gibts-neues/${j}`, ' pbtn--l') : ''}</p></div></article>`; };
    return { title: 'Events', html: hero(['Events an der', 'Münstergasse.'], 'Releases, Store-Abende und mehr. Eintritt frei, einfach vorbeikommen.', ['Release Days', 'VISTO'])
      + (up.length ? `<section class="pevs"><h2 class="psec rv">Kommende Events</h2>${up.map((e) => card(e, true)).join('')}</section>` : `<p class="pnote rv">Aktuell ist kein neuer Termin angekündigt. Neue Events stehen zuerst im Newsletter und auf Instagram ${st.instagram.label}.</p>`)
      + `<section class="pevs"><h2 class="psec rv">Rückblick</h2>${past.map((e) => card(e, false)).join('')}</section>` }; },

  lookbook: () => { const groups = new Map(); [...lookbook.posts.flatMap((p) => p.items.map((i) => [p.title, p.source, i.image])), ...lookbook.profil.map((p) => [p.title, p.url, p.image]), ...tenues.map((t) => [null, t.source, 'img/lb/' + t.file.toLowerCase().replace(/\.jpe?g$/, '.webp')])].forEach(([t, u, im]) => { const g = groups.get(u) || { t, u, ims: [] }; g.t ||= t; if (!g.ims.includes(im)) g.ims.push(im); groups.set(u, g); });
    return { title: 'Lookbook', html: hero(['Look', 'book.'], 'Die Shootings von SN: echte Outfits aus dem Sortiment.', ['FW26'])
      + [...groups.values()].sort((a, b) => b.u.localeCompare(a.u)).map((g) => `<section class="plb"><div class="plb__h rv"><h2>${esc((g.t || 'Lookbook').replace(/ Lookbook.*| Shooting/g, ''))}</h2>${cta('Ganzes Lookbook' + ic(ArrowUpRight), g.u, ' pbtn--l')}</div><div class="plb__r">${g.ims.map((im, i) => `<figure class="rv" style="--r:${[-1.5, 1, -0.5, 1.5][i % 4]}deg"><img src="${IMG(im)}" alt="${esc(g.t || 'Lookbook')}" loading="lazy" onerror="this.closest('figure').remove()"></figure>`).join('')}</div></section>`).join('')
      + `<p class="pend rv">${cta('Looks shoppen', HOME + '#tenues')}</p>` }; },

  journal: () => ({ title: 'Journal', html: hero(['Was gibts', 'Neues?'], 'Brands, Events und die Reihe VISTO: Rap, Streetwear und Sneakerkultur im Store.', ['VISTO', 'Rückblicke'])
    + `<section class="pjn">${JOURNAL.map(([d, k, h, t, s], i) => `<a class="pjn__a rv" href="${SN}/blogs/was-gibts-neues/${s}"${ext} style="--c:${['#F4B321', '#141210', '#2F93A3', '#EE7B30', '#F1C9A5', '#D4532A', '#141210'][i % 7]}"><span class="pjn__k">${k}</span><time>${d}</time><h2>${h}</h2><p>${t}</p><span class="pjn__go">Auf snstore.ch lesen${ic(ArrowUpRight)}</span></a>`).join('')}</section><p class="pnote rv">Die Artikel selbst liegen auf snstore.ch und werden dort gelesen.</p>` }),

  brands: async () => { const c = await catalogue(), m = new Map(); c.forEach((p) => m.set(p.vendor, (m.get(p.vendor) || 0) + 1));
    return { title: 'Brands', html: hero(['Alle', 'Brands.'], `${m.size} Marken im Onlineshop, direkt von den Brands und ihren offiziellen Vertriebspartnern.`) + `<section class="pbr">${[...m].sort((a, b) => a[0].localeCompare(b[0])).map(([v, n], i) => `<a class="pbr__a rv" href="#/shop/m/${slug(v)}" style="--r:${[-1, 1, 0][i % 3]}deg"><b>${esc(v)}</b><span>${n}</span></a>`).join('')}</section>` }; },

  groessen: () => ({ title: 'Grössentabelle', html: hero(['Welche', 'Grösse?'], 'ASICS Grössentabelle (EU, US, UK, Fusslänge). Bei anderen Marken hilft die Tabelle des Herstellers oder das Team im Store.')
    + `<section class="pgrid2"><article class="pcard rv"><h2>So misst du</h2><ol class="psteps"><li>Fuss flach auf ein Blatt Papier stellen, Ferse an der Wand.</li><li>Ferse und längsten Zeh markieren, Abstand messen.</li><li>Mit dem anderen Fuss wiederholen und den grösseren Wert nehmen.</li></ol><p class="pmute">Am besten am Abend messen: Füsse werden im Lauf des Tages etwas grösser.</p></article>
      <article class="pcard rv"><h2>ASICS Herren</h2><table class="psz"><thead><tr><th>EU</th><th>US</th><th>UK</th><th>cm</th></tr></thead><tbody>${ASICS.Herren.map((r) => `<tr>${r.map((v) => `<td>${v}</td>`).join('')}</tr>`).join('')}</tbody></table><p class="pmute">Damen-Tabelle: ${`<a href="${SN}/pages/asics-grossentabelle"${ext}>auf snstore.ch</a>`}.</p></article></section>` }),

  rechtliches: () => ({ title: 'Rechtliches', html: hero(['Recht', 'liches.'], 'Die vollständigen Rechtstexte liegen auf snstore.ch. Hier die Eckdaten und die Links.')
    + `<section class="pgrid2"><article class="pcard pcard--ink rv"><h2>Impressum</h2><address>SNEAKERZH GmbH<br>Münstergasse 24<br>8001 Zürich, Schweiz</address><p class="pmute">UID: CHE-188.398.570<br>${st.email}</p></article>
      <article class="pcard rv"><h2>Dokumente</h2><ul class="pdocs">${[['Impressum', 'impressum'], ['AGB', 'agb'], ['Datenschutzerklärung', 'datenschutzerklarung'], ['Rückerstattungsrichtlinie', 'ruckerstattungsrichtlinie']].map(([l, s]) => `<li><a href="${SN}/pages/${s}"${ext}>${l}${ic(ArrowUpRight)}</a></li>`).join('')}</ul><p class="pmute">Kurzfassung zu Versand und Rückgabe: <a href="#/versand">Versand & Rückgabe</a>.</p></article></section>` }),

  shop: async (args) => { const c = await catalogue(); const f = { k: null, m: null, flag: null }; if (args[0] === 'k') f.k = args[1]; else if (args[0] === 'm') f.m = args[1]; else if (args[0] === 'neu' || args[0] === 'sale') f.flag = args[0];
    const brand = f.m && c.find((p) => slug(p.vendor) === f.m)?.vendor, kn = f.k && CATS.find((x) => x[0] === f.k)?.[1];
    const title = brand || kn || (f.flag === 'neu' ? 'Neuheiten' : f.flag === 'sale' ? 'Sale' : 'Alle Produkte');
    const brands = [...new Set(c.map((p) => p.vendor))].sort();
    return { title, html: hero(title.length > 12 && title.includes(' ') ? [esc(title.split(' ').slice(0, Math.ceil(title.split(' ').length / 2)).join(' ')), esc(title.split(' ').slice(Math.ceil(title.split(' ').length / 2)).join(' ')) + '.'] : ['Shop', esc(title) + '.'], '')
      + `<div class="pshop"><nav class="pchips" aria-label="Filter">${[['Alle', '#/shop', !f.k && !f.m && !f.flag], ['Neu', '#/shop/neu', f.flag === 'neu'], ...CATS.map(([k, l]) => [l, '#/shop/k/' + k, f.k === k]), ['Sale', '#/shop/sale', f.flag === 'sale']].map(([l, h, on]) => `<a href="${h}" class="pchip${on ? ' on' : ''}"${on ? ' aria-current="page"' : ''}>${l}</a>`).join('')}</nav>
        <div class="ptools"><label class="psearch">${ic(Search)}<input id="shopQ" type="search" placeholder="Im Shop suchen" aria-label="Im Shop suchen"></label><select id="shopM" aria-label="Marke"><option value="">Alle Marken</option>${brands.map((b) => `<option value="${slug(b)}"${slug(b) === f.m ? ' selected' : ''}>${esc(b)}</option>`).join('')}</select><select id="shopS" aria-label="Sortierung"><option value="neu">Neueste zuerst</option><option value="auf">Preis aufsteigend</option><option value="ab">Preis absteigend</option></select></div>
        <p class="pcount" id="shopN" aria-live="polite"></p><div class="pgrid" id="shopG"></div><p class="pend"><button class="pbtn" id="shopMore" type="button" hidden>Mehr laden</button></p></div>`,
      after: (root) => { const g = root.querySelector('#shopG'), n = root.querySelector('#shopN'), more = root.querySelector('#shopMore'), q = root.querySelector('#shopQ'), s = root.querySelector('#shopS'); let list = [], shown = 0;
        const draw = (reset) => { if (reset) { const t = q.value.trim().toLowerCase(); list = c.filter((p) => (!f.k || p.category === f.k) && (!f.m || slug(p.vendor) === f.m) && (f.flag !== 'neu' || p.is_new) && (f.flag !== 'sale' || p.on_sale) && (!t || (p.title + ' ' + p.vendor + ' ' + p.type).toLowerCase().includes(t)));
            list.sort(s.value === 'auf' ? (a, b) => a.price - b.price : s.value === 'ab' ? (a, b) => b.price - a.price : (a, b) => (b.published_at || '').localeCompare(a.published_at || '')); g.innerHTML = ''; shown = 0; n.textContent = `${list.length} ${list.length === 1 ? 'Produkt' : 'Produkte'}`; }
          const part = list.slice(shown, shown + 48); shown += part.length;
          g.insertAdjacentHTML('beforeend', part.map((p) => `<a class="pp2" href="${HOME}#/p/${p.handle}"><span class="pp2__im"><img src="${IMG(p.thumb || p.image)}" alt="" loading="lazy" decoding="async">${p.is_new ? '<i class="pp2__b">Neu</i>' : ''}${p.on_sale ? '<i class="pp2__b pp2__b--s">Sale</i>' : ''}</span><span class="pp2__v">${esc(p.vendor)}</span><b>${esc(p.title.replace(p.vendor + ' ', ''))}</b><span class="pp2__p">${p.on_sale && p.compare_at ? `<s>${money(p.compare_at)}</s> ` : ''}${money(p.price)}</span></a>`).join(''));
          more.hidden = shown >= list.length; if (!list.length) g.innerHTML = '<p class="pnote">Nichts gefunden. Anderen Begriff versuchen oder Filter zurücksetzen.</p>'; };
        q.addEventListener('input', () => draw(true)); s.addEventListener('change', () => draw(true)); more.addEventListener('click', () => draw(false));
        root.querySelector('#shopM').addEventListener('change', (e) => { location.hash = e.target.value ? '#/shop/m/' + e.target.value : '#/shop'; }); draw(true); } }; },
};

// ---------- gabarit : en-tête, menu, footer
document.body.classList.add('pg');
document.body.innerHTML = `<a class="pskip" href="#view">Zum Inhalt</a>
  <header class="header phd"><div class="header__l"><button class="menu-btn tiny-link" type="button" aria-expanded="false" aria-controls="pmenu">Menü</button><a class="wordmark" href="${HOME}" aria-label="SN Zürich, Startseite">SN ZÜRICH</a></div>
    <nav class="phd__n" aria-label="Seiten">${NAV.slice(0, 7).map(([l, h]) => `<a href="${h}">${l}</a>`).join('')}</nav>
    <div class="header__r"><a class="icon" href="#/shop" aria-label="Im Shop suchen">${ic(Search)}</a><a class="icon" href="${HOME}" aria-label="Warenkorb auf der Startseite">${ic(ShoppingBag)}</a></div></header>
  <aside class="pmenu" id="pmenu" hidden><button class="pmenu__x" type="button" aria-label="Menü schliessen">${ic(X)}</button><nav aria-label="Alle Seiten"><a href="${HOME}">Start</a>${NAV.map(([l, h]) => `<a href="${h}">${l}</a>`).join('')}</nav></aside>
  <main id="view" tabindex="-1"></main>
  <footer class="footer"><div class="footer__bottom ft2"><div class="ft2__brand"><span class="ft2__ring"><b>SN</b></span><p class="ft2__id"><b>${st.instagram.label}</b><small>Sneakers und Streetwear in Zürich</small></p><a class="ft2__follow" href="${st.instagram.url}"${ext}>Folgen</a></div>
    <div class="ft2__cols"><div><h3>Shop</h3><ul>${[['Alle Produkte', '#/shop'], ['Neuheiten', '#/shop/neu'], ...CATS.map(([k, l]) => [l, '#/shop/k/' + k]), ['Brands', '#/brands']].map(([l, h]) => `<li><a href="${h}">${l}</a></li>`).join('')}</ul></div>
      <div><h3>Store</h3><p>${st.address.join('<br>')}</p><p>Mo–Fr 11–19 · Sa 11–18</p><p><a href="#/store">Store und Öffnungszeiten</a></p></div>
      <div><h3>SN</h3><ul>${[['Über uns', '#/uber-uns'], ['Lookbook', '#/lookbook'], ['Events', '#/events'], ['Journal', '#/journal']].map(([l, h]) => `<li><a href="${h}">${l}</a></li>`).join('')}</ul></div>
      <div><h3>Hilfe</h3><ul>${[['Versand & Rückgabe', '#/versand'], ['FAQ', '#/faq'], ['Grössentabelle', '#/groessen'], ['Kontakt', '#/kontakt'], ['Rechtliches', '#/rechtliches']].map(([l, h]) => `<li><a href="${h}">${l}</a></li>`).join('')}</ul></div></div>
    <div class="ft2__end"><p class="footer__copy">© ${new Date().getFullYear()} SN Zürich · ${st.address.join(', ')}</p></div></div></footer>`;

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
  document.title = `${page.title} · SN Zürich`; view.innerHTML = page.html; view.dataset.page = name; scrollTo(0, 0);
  document.querySelectorAll('.phd__n a,.pmenu a').forEach((a) => a.toggleAttribute('aria-current', a.getAttribute('href') === '#/' + name));
  page.after && page.after(view);
  view.querySelectorAll('.rv').forEach((el) => (reduce ? el.classList.add('in') : io.observe(el)));
  if (!reduce) { gsap.from(view.querySelectorAll('.ph__l > span'), { yPercent: 135, duration: .7, ease: 'power3.out', stagger: .12 }); gsap.from(view.querySelectorAll('.ph__s,.ptag2'), { opacity: 0, y: 24, duration: .5, ease: 'power3.out', stagger: .07, delay: .25, clearProps: 'transform,opacity' }); }
  runTape(); }
addEventListener('hashchange', route); route();

// formulaire de contact (démo : rien n'est envoyé) et export calendrier
document.addEventListener('submit', (e) => { const f = e.target.closest('#kForm'); if (!f) return; e.preventDefault(); const msg = f.querySelector('.pform__msg'), bad = [...f.querySelectorAll('[required]')].find((i) => !i.value.trim() || (i.type === 'email' && !/^\S+@\S+\.\S+$/.test(i.value)));
  if (bad) { msg.textContent = 'Bitte Name, gültige E-Mail-Adresse und Nachricht ausfüllen.'; bad.focus(); return; } msg.textContent = 'Demo: Es wird nichts gesendet. Im echten Shop geht die Nachricht an ' + st.email + '.'; });
document.addEventListener('click', (e) => { const b = e.target.closest('[data-ics]'); if (!b) return; const [d, a, z, h] = b.dataset.ics.split('|'), f = (t) => d.replace(/-/g, '') + 'T' + t.replace(':', '') + '00';
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//SN Zurich//Events//DE', 'BEGIN:VEVENT', `UID:${d}-${slug(h)}@snstore.ch`, `DTSTART;TZID=Europe/Zurich:${f(a)}`, `DTEND;TZID=Europe/Zurich:${f(z)}`, `SUMMARY:${h}`, 'LOCATION:SN Store\\, Münstergasse 24\\, 8001 Zürich', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  const u = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' })), l = Object.assign(document.createElement('a'), { href: u, download: slug(h) + '.ics' }); l.click(); setTimeout(() => URL.revokeObjectURL(u), 2000); });
