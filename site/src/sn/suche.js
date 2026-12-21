// Recherche « comme on parle » : comprend couleurs, types de pièces, styles, matières, marques, tailles, prix, public,
// en allemand, anglais et français mélangés, avec fautes de frappe et négations. 100 % local, aucune API.
// Faits produit : public/details.json (scripts/build-details.py). Utilisé par la recherche du header et par la page Shop.
let dp = null; export const loadDetails = (IMG) => (dp ||= fetch(IMG('details.json')).then((r) => (r.ok ? r.json() : {})).catch(() => ({})));
export const norm = (t) => String(t).toLowerCase().replace(/ß/g, 'ss').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[’'`´]/g, ' ').replace(/[^a-z0-9.<>&+*-]+/g, ' ').replace(/\s+/g, ' ').trim();

// ---------- couleurs : mots de l'utilisateur, puis noms de coloris des marques
const FARBEN = {
  schwarz: ['Schwarz', '#141210', 'schwarz schwarze schwarzer schwarzes schwarzen black blk noir noire noirs noires nero dunkel dark', 'black blacktop magnet phantom charcoal midnight iron torte castlerock schwarz'],
  weiss: ['Weiss', '#ffffff', 'weiss weisse weisser weisses weissen weis white wht blanc blanche blancs blanches bianco hell', 'white whipcream calcium pristine angora weiss sea-salt shell gardenia'],
  grau: ['Grau', '#9b9b98', 'grau graue grauer graues grauen grey gray gris grise silber silver argent silbern', 'grey gray grau silver ash pewter graystone slate steel concrete raincloud timberwolf alloy cloudscape neptune meteorite fjord smoke owl moonbeam'],
  beige: ['Beige', '#dcc9a6', 'beige creme cream sand ecru elfenbein ivory offwhite nude khaki', 'beige sand linen ivory cream bone oatmeal stoneware turtledove bisque angora mushroom straw tan wheat nomad incense cashew calcium truffle hinoki quicksand sandstone salt off vanilla whipcream shell'],
  braun: ['Braun', '#7a5232', 'braun braune brauner braunes braunen brown marron brun bruns brune camel cognac', 'brown maple wood toffee caramel cinnamon chipmunk bark pumpernickel torte dapple mushroom tan tiger breakfast incense morel thunder sesame wheat bronze'],
  rot: ['Rot', '#c8291f', 'rot rote roter rotes roten red rouge rouges bordeaux weinrot burgundy', 'red rot burgundy rosewood cordial risk'],
  pink: ['Pink', '#f58ac0', 'pink rosa rosafarben rose roses rosé magenta fuchsia', 'pink rosa rhododendron peach nk satin'],
  orange: ['Orange', '#ee7b30', 'orange orangen orangefarben', 'orange tangerine peach apricot'],
  gelb: ['Gelb', '#f4c531', 'gelb gelbe gelber gelbes gelben yellow jaune jaunes gold golden dore', 'yellow sunshine gold lime limelight gelb wheat straw'],
  gruen: ['Grün', '#4b7a4c', 'grun grune gruner grunes grunen gruen gruene green vert verte verts vertes oliv olive mint', 'green grun fern olive olivine moss oakmoss wakame seafoam lime menthol army military neongrun spruce nordic forest medusa mosaic utility leaf'],
  blau: ['Blau', '#2f62b0', 'blau blaue blauer blaues blauen blue bleu bleue bleus bleues navy marine hellblau dunkelblau turkis tuerkis teal', 'blue blau navy indigo denim blueberry ink ice galaxy kobalt deep-end insignia'],
  lila: ['Lila', '#7d56b0', 'lila violett violet violette purple mauve flieder lavendel', 'purple violet grape crocus taro acai blackberry lila violett'] };
const CAT = (c) => (p) => p.it.category === c, TYP = (re) => (p) => re.test(p.it.type) || re.test(p.t), INF = (re) => (p) => re.test(p.all);
// [étiquette, groupe, mots, test] — même groupe « typ » : l'un ou l'autre ; autres groupes : tous
const DEF = [
  ['Schuhe', 'typ', 'schuh schuhe shoe shoes chaussure chaussures kicks treter footwear scarpe', CAT('sneakers')],
  ['Sneakers', 'typ', 'sneaker sneakers turnschuh turnschuhe basket baskets trainers laufschuh laufschuhe runner', (p) => p.it.type === 'Sneakers'],
  ['Boots', 'typ', 'boot boots stiefel stiefelette bottes bottines botte', TYP(/boot/i)],
  ['Loafers & Derbies', 'typ', 'loafer loafers derby derbies mokassin mokassins moccasin mocassin mocassins halbschuhe wallabees', TYP(/loafers|derb|wallabee/i)],
  ['Sandalen', 'typ', 'sandale sandalen sandals sandales slides slide latschen schlappen flipflops flip-flops zehentrenner mules mule claquettes tongs', TYP(/sandal|slide|mule|havaianas/i)],
  ['Hoodies', 'typ', 'hoodie hoodies hoody hoddie kapuzenpulli kapuzenpullover kapuze sweat-capuche capuche kapuzenjacke', TYP(/hoodie/i)],
  ['Zip-Hoodies & Jacken mit Reissverschluss', 'typ', 'zip zipper zip-up ziphoodie zip-hoodie reissverschluss', TYP(/zip/i)],
  ['Pullover', 'typ', 'pullover pulli pullis pull pulls sweater sweaters sweatshirt sweatshirts crewneck jumper strickpullover', (p) => /Sweaters|Hoodies/.test(p.it.type) || /sweater|crewneck|sweatshirt/i.test(p.t)],
  ['T-Shirts', 'typ', 'tshirt tshirts t-shirt t-shirts tee tees shirt shirts oberteil top tops kurzarm', TYP(/^tees$|\btee\b|t-shirt/i)],
  ['Longsleeves', 'typ', 'longsleeve longsleeves langarm langarmshirt manches-longues ls', TYP(/longsleeve/i)],
  ['Jerseys', 'typ', 'jersey jerseys trikot trikots maillot', TYP(/jersey/i)],
  ['Hosen', 'typ', 'hose hosen pants pant trousers pantalon pantalons beinkleid', TYP(/sweatpants|jeans|hosen|pants/i)],
  ['Jogginghosen', 'typ', 'jogginghose jogginghosen jogger joggers sweatpants sweatpant trainerhose trackpants jogging joggings trainingshose', TYP(/sweatpants|track pants/i)],
  ['Jeans', 'typ', 'jeans jean denimhose', TYP(/jeans|denim pants/i)],
  ['Cargos', 'typ', 'cargo cargos cargohose cargohosen cargopants', INF(/cargo/)],
  ['Shorts', 'typ', 'short shorts kurze-hose bermuda bermudas sweatshorts', TYP(/shorts?\b/i)],
  ['Jacken', 'typ', 'jacke jacken jacket jackets veste vestes blouson mantel coat manteau windbreaker', TYP(/jacket|puffer|poncho/i)],
  ['Puffer', 'typ', 'puffer puffers daunenjacke daunenjacken steppjacke doudoune doudounes', TYP(/puffer|down/i)],
  ['Kleidung', 'typ', 'kleidung kleider klamotten clothes clothing apparel vetement vetements habits outfit outfits', CAT('vetements')],
  ['Caps', 'typ', 'cap caps kappe kappen casquette casquettes basecap trucker snapback', (p) => /\bcap\b|trucker|snapback/i.test(p.t)],
  ['Beanies', 'typ', 'beanie beanies mutze mutzen muetze bonnet bonnets wollmutze strickmutze', (p) => /beanie/i.test(p.t)],
  ['Kopfbedeckung', 'typ', 'hut hute hat hats chapeau headwear kopfbedeckung', CAT('casquettes')],
  ['Handschuhe', 'typ', 'handschuh handschuhe glove gloves gant gants', TYP(/glove|handschuh/i)],
  ['Socken', 'typ', 'socke socken sock socks chaussette chaussettes', TYP(/sock/i)],
  ['Teppiche', 'typ', 'teppich teppiche rug rugs tapis carpet', (p) => /\brug|teppich/i.test(p.t)],
  ['Hund', 'typ', 'hund hunde dog leine hundeleine leash chien laisse', (p) => /leash|running.?dog/i.test(p.t)],
  ['Wohnen', 'typ', 'home wohnen deko interior zimmer maison deco stuhl chair', (p) => p.it.type === 'Home' || /chair/i.test(p.t)],
  ['Accessoires', 'typ', 'accessoire accessoires accessory accessories zubehor', (p) => /accessoires|casquettes/.test(p.it.category)],
  ['Vintage', 'stil', 'vintage retro oldschool old-school nostalgie y2k 2000er 2000s 90er 90s archiv archive used second-hand used-look', INF(/vintage|retro|2000er|2000s|y2k|archiv|verwaschen|washed|gealtert|getragenen look|crackle|distressed/)],
  ['Washed', 'stil', 'washed verwaschen ausgewaschen waschung faded delave acid-wash', INF(/washed|verwasch|waschung|heavy-wash|faded/)],
  ['Camo', 'stil', 'camo camouflage tarn tarnmuster tarnfarben army military militar', INF(/camo|tarn|military|\barmy\b/)],
  ['Oversized', 'stil', 'oversized oversize baggy weit weite loose relaxed locker large ample boxy', INF(/oversize|baggy|relaxed|boxy|weiter schnitt|locker|weites bein/)],
  ['Slim', 'stil', 'slim eng enge skinny tapered schmal fitted', INF(/slim|tapered|schmal|fitted|eng geschn/)],
  ['Cropped', 'stil', 'cropped crop kurz-geschnitten', INF(/cropped|verkurzt/)],
  ['Motocross', 'stil', 'motocross moto motorrad biker mx bike racing', INF(/motocross|motorrad|moto\b|\bbike\b|fox racing/)],
  ['Running', 'stil', 'running laufen joggen rennen sportlich sport sporty sportswear training gym fitness', INF(/running|laufschuh|sportlich|training|runner/)],
  ['Outdoor', 'stil', 'outdoor wandern hiking trail trekking berge wald', INF(/outdoor|trail|wander|waterproof|wasserdicht|gore-tex/)],
  ['Wasserdicht', 'stil', 'wasserdicht wasserfest waterproof regen rain regenfest impermeable pluie gore-tex goretex', INF(/wasserdicht|waterproof|gore-tex|wasserabweis/)],
  ['Warm', 'stil', 'warm warme warmes winter herbst kalt chaud hiver cozy kuschelig', (p) => /fleece|puffer|angeraut|\bwarm|wolle|mohair|primaloft|beanie|daunen|gefuttert/.test(p.all) || /Puffers|Hoodies|Boots/.test(p.it.type)],
  ['Sommer', 'stil', 'sommer summer ete strand beach leicht luftig ferien', (p) => /Shorts|Tees|Sandals/.test(p.it.type)],
  ['Elegant', 'stil', 'elegant schick chic fein buro office business anzug hochzeit klassisch', (p) => /Loafers/.test(p.it.type) || /elegant|derby|lackleder/.test(p.all)],
  ['Schlicht', 'stil', 'schlicht basic basics clean minimal minimalistisch minimaliste simpel simple ruhig uni plain', INF(/schlicht|basic\b|\bclean|minimalis|reduziert|aufgeraumt|unaufgeregt/)],
  ['Auffällig', 'stil', 'auffallig bunt bunte bunter buntes multicolor mehrfarbig colorful colourful colore crazy wild statement', (p) => /multi|statement|allover|bunt|auffallig/.test(p.all) || Object.keys(p.k).length >= 4],
  ['Neon', 'stil', 'neon fluo fluorescent leuchtend grell', INF(/neon|fluo|hi viz/)],
  ['Metallic', 'stil', 'metallic metallisch glanzend shiny glanz glitzer brillant', INF(/metallic|glanz|shiny|patent|lackleder/)],
  ['Reflektierend', 'stil', 'reflektierend reflective reflektor', INF(/reflekt|reflective|reflection/)],
  ['Animal Print', 'stil', 'animal animalprint leo leopard leopardenmuster tiger kuh kuhmuster cow zebra', INF(/\btiger\b|leopard|cow print|kuhmuster|animal/)],
  ['Shark', 'stil', 'shark hai haifisch requin', INF(/shark/)],
  ['Blumen', 'stil', 'blumen blume flower flowers floral fleur fleurs wreath', INF(/blumen|flower|wreath|baumwollkranz/)],
  ['Spinnennetz', 'stil', 'spinne spinnennetz spider web', INF(/sp5der|\bweb\b|spinnennetz/)],
  ['Karo', 'stil', 'karo kariert karomuster plaid check flanell flannel carreaux', INF(/plaid|kariert|karo|flannel|blue check/)],
  ['Streifen', 'stil', 'streifen gestreift striped stripes raye rayures', INF(/streifen|stripe/)],
  ['Mit Print', 'stil', 'print prints grafik graphic bedruckt motiv imprime', INF(/\bprint|-print|grafik|graphic|siebdruck/)],
  ['Plateau', 'stil', 'plateau platform chunky klobig dicke-sohle dad-shoe', INF(/plateau|platform|chunky|9060|grosse pod|dicke sohle/)],
  ['Skate', 'stil', 'skate skaten skater skateboard', INF(/skate|bape sta|low-profile/)],
  ['Geschenk bis 100', 'stil', 'geschenk geschenke gift gifts cadeau cadeaux geschenkidee weihnachten', (p) => p.it.price <= 100],
  ['Leder', 'material', 'leder leather cuir echtleder', INF(/leder|leather/)], ['Wildleder', 'material', 'wildleder veloursleder suede daim nubuk nubuck velours', INF(/wildleder|velours|suede|nubu/)],
  ['Lackleder', 'material', 'lackleder lack patent vernis', INF(/lackleder|patent/)], ['Denim', 'material', 'denim', (p) => /denim/i.test(p.t) || /jeans/i.test(p.it.type)],
  ['Mesh', 'material', 'mesh netz atmungsaktiv', INF(/mesh|atmungsaktiv/)], ['Baumwolle', 'material', 'baumwolle cotton coton', INF(/baumwoll|cotton/)],
  ['Fleece', 'material', 'fleece polaire', INF(/fleece/)], ['Strick', 'material', 'strick gestrickt knit knitted tricot maille', INF(/strick|knit/)], ['Nylon', 'material', 'nylon', INF(/nylon/)], ['Canvas', 'material', 'canvas segeltuch toile', INF(/canvas/)], ['Wolle', 'material', 'wolle wool laine', INF(/\bwolle\b|\bwool\b|mohair/)],
  ['Damen', 'fuer', 'damen dame frau frauen women woman womens wmns ladies girl girls femme femmes fille freundin madchen', (p) => p.x.includes('Damen')], ['Herren', 'fuer', 'herren herr mann manner men man mens homme hommes freund boys-mens', (p) => p.x.includes('Herren')],
  ['Kids', 'fuer', 'kids kid kinder kind baby babys enfant enfants children child junior infant toddler', (p) => p.x.includes('Kids') || /\b(ps|gs|infant|kids)\b/i.test(p.t)],
  ['Neu', 'flag', 'neu neue neues neuer neuheiten new nouveau nouveaute nouveautes latest drop drops neuste neueste', (p) => p.it.is_new], ['Sale', 'flag', 'sale rabatt reduziert angebot angebote aktion solde soldes discount deal deals promo outlet', (p) => p.it.on_sale]];
const BRANDS = { 'new balance': 'nb newbalance new-balance', bape: 'bathing a-bathing-ape', 'billionaire boys club': 'bbc billionaire', icecream: 'ice-cream', 'fox racing': 'fox', 'vandy the pink': 'vandy vtp', 'thug club': 'thug thugclub', sp5der: 'spider sp5 spyder', 'fear of god': 'fog essentials essential fearofgod', 'denim tears': 'denimtears', 'maison mihara': 'mihara maison-mihara miharayasuhiro yasuhiro', asics: 'asic', timberland: 'timbs timberlands timber', clarks: 'clark clarcks', 'sn zurich': 'sn-zurich', 'vale forever': 'vale', mizuno: '', saucony: '', supreme: '', godspeed: '', havaianas: '', adidas: '' };
const STOP = new Set('und and et y mit with avec fur for pour in im am an der die das den dem ein eine einen einer a the un une des les le la de du d l von vom zu zum zur ich suche such i want need je cherche veux voudrais looking look show me zeig mir zeige find finde etwas something quelque chose was gibt es alle all tous toutes alles every or oder ou & + bitte please svp auf on sur aus from farbe color colour couleur in-der gr style stil look chf franken teil teile sachen stuff things bitte mein meine meinen meinem meiner dein deine my mon ma mes ton ta coole cool nice schone schon beau belle swag drip fresh'.split(' '));
const NEG = new Set('ohne nicht kein keine keinen not no without sans pas non except ausser'.split(' '));
const LEX = new Map(); // mot normalisé → concept
for (const [k, [label, hex, words]] of Object.entries(FARBEN)) { const c = { id: 'f-' + k, g: 'farbe', label, hex, k }; words.split(' ').forEach((w) => LEX.set(norm(w), c)); }
for (const [label, g, words, test] of DEF) { const c = { id: g + '-' + label, g, label, test }; words.split(' ').forEach((w) => { const n = norm(w); if (!LEX.has(n)) LEX.set(n, c); if (n.includes('-')) LEX.set(n.replace(/-/g, ' '), c); }); }
LEX.set('khaki', LEX.get('oliv')); LEX.set('off white', LEX.get('creme')); LEX.set('hell blau', LEX.get('blau'));
const NAMES = new Map(); for (const [k, v] of Object.entries(FARBEN)) v[3].split(' ').forEach((w) => { NAMES.set(w, [...(NAMES.get(w) || []), k]); });
const lev = (a, b, max) => { if (Math.abs(a.length - b.length) > max) return 9; let p = [...Array(b.length + 1).keys()], pp = null; for (let i = 1; i <= a.length; i++) { const c = [i]; for (let j = 1; j <= b.length; j++) { c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); if (pp && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) c[j] = Math.min(c[j], pp[j - 2] + 1); } pp = p; p = c; } return p[b.length]; };

export function makeSearch(items, details = {}) {
  const P = items.filter((x) => x.title && x.image).map((it) => { const d = details[it.handle] || {}, t = norm(it.title), cw = norm(`${d.c || ''} ${it.title.split(' – ')[1] || ''} ${(it.options?.Farbe || []).join(' ')}`).replace('sea salt', 'sea-salt').replace('deep end', 'deep-end').replace('off white', 'off ivory');
    const named = []; cw.split(/[ \/]+/).forEach((w) => (NAMES.get(w) || []).forEach((c) => named.includes(c) || named.push(c)));
    const facts = [d.m, d.c, d.mo, ...(d.f || []), ...(d.b || []), ...(d.s || [])].filter(Boolean).join(' ');
    return { it, d, t: it.title, n: t, v: norm(it.vendor || ''), k: d.k || {}, x: d.x || [], named, all: norm(`${it.title} ${it.vendor} ${it.type} ${facts} ${d.w || ''}`), tw: `${t} ${norm(it.vendor || '')} ${norm(d.a || '')}`.split(/[ -]+/) }; });
  const lex = new Map(LEX); [...new Set(P.map((p) => p.v))].forEach((v) => { if (!v) return; const key = Object.keys(BRANDS).find((b) => v.includes(b)) || v, c = { id: 'm-' + v, g: 'marke', label: P.find((p) => p.v === v).it.vendor, test: (p) => p.v === v || p.n.startsWith(v) }; [v, key, ...(BRANDS[key] || '').split(' ')].filter(Boolean).forEach((w) => lex.set(w, c)); });
  const vocab = new Set(P.flatMap((p) => p.tw)), keys = [...lex.keys()].filter((w) => w.length >= 4);
  const titel = [...vocab];
  const hasCol = (p, k, many) => p.named.includes(k) || (p.k[k] || 0) >= (many ? .12 : p.named.length ? .45 : .3);
  const test = (c, p, many) => (c.g === 'farbe' ? hasCol(p, c.k, many) : c.test(p));
  const free = (w) => ({ id: 'w-' + w, g: 'wort', label: w, test: titel.some((x) => x.startsWith(w)) ? (p) => p.tw.some((x) => x.startsWith(w)) : (p) => w.length >= 4 && p.all.includes(w) });
  const find = (w, last) => { if (lex.has(w)) return lex.get(w); if (w.length < 2) return null; if (last && w.length >= 3 && w.length < 6) { const h = keys.find((k) => k.startsWith(w)); if (h) return lex.get(h); } if (w.length >= 3 && vocab.has(w)) return free(w);
    if (last && w.length >= 3) { const hit = keys.find((k) => k.startsWith(w)); if (hit) return lex.get(hit); if ([...vocab].some((x) => x.startsWith(w))) return free(w); }
    if (w.length >= 4 && !/\d/.test(w)) { const max = w.length >= 8 ? 2 : 1; let b = null, bd = 9; for (const k of keys) { if (k[0] !== w[0]) continue; const d = lev(w, k, max); if (d < bd) { bd = d; b = lex.get(k); } } for (const k of vocab) if (k.length >= 4 && k[0] === w[0]) { const d = lev(w, k, max); if (d < bd) { bd = d; b = free(k); } } if (bd <= max) return b; }
    const f = free(w); return P.some(f.test) ? f : null; };

  // mots composés allemands : « Regenjacke » = wasserdicht + Jacke, « Skaterschuhe » = Skate + Schuhe
  const split = (w) => { for (let i = 3; i <= w.length - 4; i++) { const b = w.slice(i), a = w.slice(0, i); if (!lex.has(b)) continue; const h = lex.get(a) || lex.get(a.replace(/(en|er|s|n|e)$/, '')) || (a.length > 4 && find(a, false)); if (h) return [h, lex.get(b)]; } return null; };
  // marques que SN ne vend pas : le dire, ne pas deviner
  const FREMD = new Set('nike jordan jordans puma yeezy stussy carhartt palace converse vans salomon hoka reebok stone-island moncler gucci prada balenciaga dickies patagonia corteiz trapstar represent amiri rhude champion ralph lauren lacoste'.split(' '));

  function parse(q) { let s = ' ' + norm(q) + ' '; const oder = / (oder|or|ou) /.test(s), cons = [], unknown = [], fremd = [], add = (c, neg) => { if (!cons.some((x) => x.c.id === c.id)) cons.push({ c, neg: !!neg }); };
    const price = (re, mk) => { s = s.replace(re, (_, a, b) => { add(mk(+a, +b)); return ' '; }); };
    price(/ (\d{2,4}) ?(?:-|bis|to|a) ?(\d{2,4}) ?(?:chf|fr|franken|francs|.-)(?= )/, (a, b) => ({ id: 'preis', g: 'preis', label: `CHF ${a}–${b}`, test: (p) => p.it.price >= a && p.it.price <= b }));
    price(/ (?:unter|under|bis|max|maximal|moins de|below|weniger als|less than|jusqu a|<) ?(?:chf |fr )?(\d{2,4})(?: ?(?:chf|fr|franken|francs|.-))?(?= )/, (a) => ({ id: 'preis', g: 'preis', label: `bis CHF ${a}`, test: (p) => p.it.price <= a }));
    price(/ (?:uber|ueber|over|ab|mindestens|plus de|above|mehr als|more than|>) ?(?:chf |fr )?(\d{2,4})(?: ?(?:chf|fr|franken|francs|.-))?(?= )/, (a) => ({ id: 'preis', g: 'preis', label: `ab CHF ${a}`, test: (p) => p.it.price >= a }));
    s = s.replace(/ (?:gunstig|gunstige|gunstiges|billig|billige|cheap|pas cher|preiswert)(?= )/g, () => { add({ id: 'preis', g: 'preis', label: 'bis CHF 100', test: (p) => p.it.price <= 100 }); return ' '; });
    s = s.replace(/ (?:(?:eu|gr\.?|grosse|groesse|size|taille|pointure|nr) ?(\d{2}(?:\.5)?)|((?:3[5-9]|4[0-8])(?:\.5)?))(?= )/, (_, a, b) => { const z = a || b; add({ id: 'gr', g: 'groesse', label: `Grösse ${z}`, test: (p) => p.it.sizes_available.some((x) => norm(x).replace(/^eu /, '') === z) }); return ' '; });
    s = s.replace(/ (?:gr\.?|grosse|groesse|size|taille)? ?(xxs|xs|s|m|l|xl|xxl|2xl)(?= )/, (_, z) => { const Z = z.toUpperCase(); add({ id: 'gr', g: 'groesse', label: `Grösse ${Z}`, test: (p) => p.it.sizes_available.some((x) => x.toUpperCase() === Z) }); return ' '; });
    const w = s.trim().split(' ').filter(Boolean); let neg = false;
    for (let i = 0; i < w.length; i++) { if (NEG.has(w[i])) { neg = true; continue; }
      let hit = null, len = 0; for (const n of [3, 2]) { const ph = w.slice(i, i + n).join(' '); if (i + n <= w.length && lex.has(ph)) { hit = lex.get(ph); len = n; break; } }
      if (!hit) { if (STOP.has(w[i]) && !(lex.has(w[i]))) continue; const parts = w[i].includes('-') && !lex.has(w[i]) && !vocab.has(w[i]) ? w[i].split('-').filter((x) => x && !STOP.has(x)) : [w[i]]; len = 1;
        for (const x of parts) { if (FREMD.has(x) && !vocab.has(x)) { fremd.push(x); continue; } const two = !lex.has(x) && !vocab.has(x) && x.length > 6 && split(x); if (two) { two.forEach((c) => add(c, neg)); continue; } const c = find(x, i === w.length - 1); c ? add(c, neg) : unknown.push(x); } } else add(hit, neg);
      neg = false; i += len - 1; }
    return { cons, unknown, fremd, oder }; }

  function search(q) { const { cons, unknown, fremd, oder } = parse(q), pos = cons.filter((x) => !x.neg).map((x) => x.c), not = cons.filter((x) => x.neg).map((x) => x.c);
    const label = cons.map((x) => ({ label: (x.neg ? 'ohne ' : '') + x.c.label, hex: x.c.hex, g: x.c.g, id: x.c.id })); if (!cons.length) return { list: [], chips: label, unknown, fremd, exact: true };
    const cols = pos.filter((c) => c.g === 'farbe'), alt = oder && cols.length > 1, many = cols.length > 1 && !alt, OR = alt ? ['typ', 'marke', 'groesse', 'farbe'] : ['typ', 'marke', 'groesse'], or = OR.map((g) => pos.filter((c) => c.g === g)).filter((a) => a.length), and = pos.filter((c) => !OR.includes(c.g));
    const base = P.filter((p) => !not.some((c) => test(c, p, false))), total = or.length + and.length;
    // « hoodie zip », « leather boots » : deux types qui se recoupent → les deux ; sinon l'un ou l'autre
    const orOk = or.map((a) => { const ok = (c, p) => test(c, p, false), inter = a.length > 1 && a[0].g === 'typ' && base.some((p) => a.every((c) => ok(c, p))); return (p) => (inter ? a.every((c) => ok(c, p)) : a.some((c) => ok(c, p))); });
    const rank = (p) => { let s = 0; cols.forEach((c, i) => { const j = p.named.indexOf(c.k); s += (j === 0 ? 3 : j > 0 ? 1.5 : 0) + (p.k[c.k] || 0) * 3; }); pos.forEach((c) => { if (c.g === 'wort' && p.n.includes(c.label)) s += 3; if (c.g === 'stil' && new RegExp(norm(c.label).split(' ')[0]).test(p.n)) s += 2; }); return s + (p.it.is_new ? .4 : 0); };
    const sort = (l) => l.map((p) => [rank(p), p]).sort((a, b) => b[0] - a[0]).map((x) => x[1].it);
    const full = base.filter((p) => orOk.every((f) => f(p)) && and.every((c) => test(c, p, many))); if (full.length || !total) return { list: sort(full), chips: label, unknown, fremd, exact: true };
    let best = 0; const sc = base.map((p) => { const a = orOk.filter((f) => f(p)).length * 1.6 + and.filter((c) => test(c, p, many)).length; best = Math.max(best, a); return [a, p]; });
    return { list: best && total > 1 ? sort(sc.filter((x) => x[0] >= best - .01).map((x) => x[1])) : [], chips: label, unknown, fremd, exact: false }; }
  return { search, parse };
}
export const IDEEN = ['Black Shoes', 'Rosa und Schwarz', 'Vintage Hoodie', 'Camo', 'Sneaker unter 120 CHF', 'Warme Jacke', 'Wildleder Boots', 'Weisse Sneaker 42', 'Baggy Jeans'];
