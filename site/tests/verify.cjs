const { chromium } = require('playwright');
const res=[]; const ok=(n,c,d='')=>{res.push([c?'OK ':'KO ',n,d]);};
(async()=>{
  const b=await chromium.launch({channel:'chrome',args:['--use-gl=angle','--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required']}); /* Chrome : le Chromium de Playwright n'a pas le codec H.264 des reels */ const errs=[]; // GPU activé : le portant est en WebGL
  const pg=await b.newPage({viewport:{width:1440,height:810}});
  pg.on('console',m=>{if(['error','warning'].includes(m.type()))errs.push(m.text())}); pg.on('pageerror',e=>errs.push(String(e)));
  const fails=[]; pg.on('requestfailed',r=>{ if(/\.mp4$|\/img\/c\/[km]\//.test(r.url())&&/ABORTED/.test((r.failure()||{}).errorText||'')) return; /* cartes recyclées de l'arc : un chargement de vignette interrompu quand la carte change de produit */ /* lecture vidéo : requêtes partielles annulées par le navigateur */ fails.push(r.url()); });
  await pg.goto('http://localhost:4173'); await pg.waitForTimeout(3800);
  const W=i=>pg.evaluate(i=>document.querySelectorAll('#filItems li .g')[i].getBoundingClientRect().toJSON(),i);
  // 1 fil des vêtements
  const items=await pg.locator('#filItems li').count(); ok('Fil: tous les vêtements du catalogue (163)',items===163,items);
  const before=[await W(2),await W(1)];
  await pg.locator('#filItems li').nth(2).hover({force:true}); await pg.waitForTimeout(1200);
  const after=[await W(2),await W(1)];
  ok('Fil: survol agrandit le vêtement',after[0].width>before[0].width*1.05,`${before[0].width|0}→${after[0].width|0}px`);
  ok('Fil: légende affichée',(await pg.locator('#filCaption.on').count())===1,await pg.textContent('#filCaption'));
  await pg.mouse.move(700,5); await pg.evaluate(()=>scrollTo(0,500)); await pg.waitForTimeout(1500);
  const w6=await W(1); ok('Fil: le défilement déplace les pièces',Math.abs(w6.x-after[1].x)>200,`${(w6.x-after[1].x)|0}px`); await pg.evaluate(()=>scrollTo(0,0)); await pg.waitForTimeout(1200);
  ok('Fil: légende masquée hors survol',(await pg.locator('#filCaption.on').count())===0);
  await pg.locator('#filItems li').nth(1).focus(); ok('Fil: focus clavier = survol',(await pg.locator('#filCaption.on').count())===1);
  await pg.locator('#filItems li').nth(1).click({force:true}); await pg.waitForTimeout(1400);
  ok('Fil: clic = mise en avant sur place',(await pg.locator('#fil.is-open #filSpot img').count())===1&&(await pg.locator('#filAdd').isVisible())&&!/#\/p\//.test(pg.url()),await pg.textContent('.fil__name'));
  await pg.keyboard.press('Escape'); await pg.waitForTimeout(1300);
  ok('Fil: Échap raccroche le vêtement',(await pg.locator('#fil.is-open').count())===0&&(await pg.locator('#filItems li img').count())===163);
  await pg.mouse.move(700,700);
  // 2 arc des sneakers
  const pin=await pg.evaluate(()=>{const e=document.querySelector('#arc-sneakers');return{t:e.offsetTop,h:e.offsetHeight}});
  const names=[],counts=[];
  for(const f of [0,.25,.5,.75,1]){await pg.evaluate(([t,h,f])=>scrollTo(0,t+f*(h-innerHeight)),[pin.t,pin.h,f]); await pg.waitForTimeout(1500); names.push(await pg.textContent('#arc-sneakers .arc__name')); counts.push(await pg.textContent('#arc-sneakers .arc__count'));}
  ok('Arc: 5 produits défilent',new Set(names).size===5,names.join(' | '));
  ok('Arc: compteur 01→180',counts[0].startsWith('01')&&counts[4].startsWith('180'),counts.join(','));
  await pg.evaluate(t=>scrollTo(0,t+4*document.querySelector('#arc-sneakers').dataset.step),pin.t); await pg.waitForTimeout(1800);
  const op=await pg.evaluate(()=>[...document.querySelectorAll('#arc-sneakers .arc__items li')].sort((a,b)=>a.dataset.i-b.dataset.i).map(l=>{const r=l.querySelector('img').getBoundingClientRect();return{s:+l.style.getPropertyValue('--s'),x:r.x+r.width/2,y:r.y+r.height/2}}));
  ok('Arc: courant grand au centre, suivant en bas à gauche, précédent en haut à droite',op[4].s>.95&&op[5].s<.6&&op[3].s<.6&&op[5].x<op[4].x&&op[5].y>op[4].y&&op[3].x>op[4].x&&op[3].y<op[4].y,op.slice(3,6).map(o=>`${o.s}@${o.x|0},${o.y|0}`).join(' '));
  const sticky=await pg.evaluate(()=>document.querySelector('#arc-sneakers .arc__sticky').getBoundingClientRect().top);
  ok('Arc: section bien épinglée',Math.abs(sticky)<2,sticky);
  await pg.locator('#arc-sneakers .asz:not([disabled])').first().click(); await pg.waitForTimeout(1600);
  ok('Arc: clic sur une taille = panier + notification',(await pg.locator('.atoast:visible').count())===1&&(await pg.textContent('#cartN'))==='1',await pg.textContent('.atoast'));
  await pg.locator('#arc-sneakers .arc__all').click(); await pg.waitForTimeout(1200);
  const g1=(await pg.locator('#arc-sneakers .acard:visible').count())>=150&&!(await pg.locator('#arc-sneakers .arc__items').isVisible());
  await pg.locator('#arc-sneakers .arc__all').click(); await pg.waitForTimeout(1200);
  ok('Arc: « Alle anzeigen » = grille de toutes les paires du catalogue, puis retour à l\'arc',g1&&(await pg.locator('#arc-sneakers .arc__items').isVisible())&&(await pg.locator('#arc-sneakers .acard:visible').count())===0);
  ok('Arc: 4 sous-sections',(await pg.locator('#arcs .arc').count())===4);
  // 3 arcs suivants (remplacent les carrousels) : enchaînement, molette, grille
  for(const id of ['caps','rugs','acc']){
    const a=await pg.evaluate(id=>{const e=document.getElementById('arc-'+id);return{t:e.offsetTop,n:+e.querySelector('.arc__wheel span:last-child').textContent}},id);
    await pg.evaluate(([t,id])=>scrollTo(0,t+ +document.getElementById('arc-'+id).dataset.step),[a.t,id]); await pg.waitForTimeout(1600);
    const c0=await pg.textContent(`#arc-${id} .arc__count`);
    ok(`Arc ${id}: épinglé, premier produit au centre`,(await pg.locator(`#arc-${id}.is-pinned.is-live`).count())===1&&c0.startsWith('01')&&(await pg.locator(`#arc-${id} .arc__items li.is-cur`).count())===1,c0);
    await pg.locator(`#arc-${id} .arc__wheel input`).evaluate(e=>{e.value=1;e.dispatchEvent(new Event('input',{bubbles:true}))}); await pg.waitForTimeout(1600);
    const c1=await pg.textContent(`#arc-${id} .arc__count`); ok(`Arc ${id}: la molette avance d'un produit`,c1.startsWith('02'),c1);
    await pg.locator(`#arc-${id} .arc__all`).click(); await pg.waitForTimeout(1100); const g=await pg.locator(`#arc-${id} .acard:visible`).count();
    await pg.locator(`#arc-${id} .arc__all`).click(); await pg.waitForTimeout(1100);
    ok(`Arc ${id}: grille « Alle anzeigen » complète puis retour`,g>=a.n&&(await pg.locator(`#arc-${id} .acard:visible`).count())===0,`${g}/${a.n}`);
  }
  // social : double-clic = cœur, signet = Gespeichert
  await pg.evaluate(()=>document.querySelector('#feed .post').scrollIntoView({block:'center'})); await pg.waitForTimeout(1500);
  await pg.locator('#feed .post').first().locator('.post__media').dblclick({position:{x:200,y:200}}); await pg.waitForTimeout(250);
  const hv=await pg.locator('#feed .post').first().locator('.post__heart').evaluate(e=>+getComputedStyle(e).opacity); await pg.waitForTimeout(900);
  ok('Feed: double-clic = cœur qui pulse + « Gefällt 1 Mal »',hv>.3&&(await pg.locator('#feed .post.is-liked').count())===1&&/Gefällt 1 Mal/.test(await pg.locator('#feed .post').first().locator('.post__likes').textContent()),'cœur '+hv.toFixed(2));
  const t0=await pg.locator('#feed .post').first().locator('.post__slide img').first().getAttribute('alt');
  await pg.locator('#feed .post').first().locator('.save').click(); await pg.waitForTimeout(500); await pg.locator('#savedBtn').click(); await pg.waitForTimeout(400);
  ok('Feed: signet = produit dans « Gespeichert » (header)',(await pg.textContent('#savedN'))==='1'&&(await pg.locator('#savedList:visible').textContent()).includes(t0),t0);
  await pg.locator('#savedBtn').click();
  const gr=await pg.evaluate((require_tn)=>{const g=document.querySelector('.feed__grid'),c=[...g.querySelectorAll('.post')].map(p=>p.getBoundingClientRect());return{row:c.filter(r=>Math.abs(r.top-c[0].top)<4).length,n:c.length,mid:Math.round(Math.abs((c[0].left+c[Math.min(2,c.length-1)].right)/2-document.documentElement.clientWidth/2)),lb:[...g.querySelectorAll('.post__slide img')].every(im=>/img\/lb\//.test(im.getAttribute('src'))),neu:(()=>{const k=u=>u.split('/').pop().replace(/\.\w+$/,'').toLowerCase(),f=[...g.querySelectorAll('.post__slide img')].map(im=>k(im.getAttribute('src'))),pr=[...document.querySelectorAll('.prof__six img')].map(im=>k(im.getAttribute('src'))),tn=require_tn;return new Set([...f,...pr]).size===f.length+pr.length&&!f.concat(pr).some(x=>tn.includes(x))})()}},require('../src/tenues.json').map(t=>t.file.replace(/\.\w+$/,'').toLowerCase()));
  ok('15C Beiträge: centré, 3 par ligne sur ordinateur, 6 posts au plus, uniquement des photos de Lookbook (aucune photo produit des arcs ou de la corde), aucune photo répétée entre Beiträge, profil et Looks',gr.row===3&&gr.n>=3&&gr.n<=6&&gr.mid<=2&&gr.lb&&gr.neu,JSON.stringify(gr));
  // reels : seule la vidéo visible joue, pseudo affiché, paysage non déformé
  await pg.evaluate(()=>document.querySelector('#reels').scrollIntoView()); await pg.waitForTimeout(2500);
  const rs=()=>pg.evaluate(()=>[...document.querySelectorAll('.reel')].map(r=>{const v=r.querySelector('.reel__v');return{play:!v.paused&&v.currentTime>0,who:r.querySelector('.reel__who').textContent,land:r.classList.contains('reel--land'),fit:getComputedStyle(v).objectFit,bg:!!r.querySelector('.reel__bg'),muted:v.muted}}));
  const r0=await rs(); ok('Reels: 5 vidéos, la première (@snstore.ch) joue seule, son coupé',r0.length===5&&r0[0].play&&r0[0].muted&&r0.slice(1).every(x=>!x.play)&&r0.slice(0,3).every(x=>x.who==='@snstore.ch'),r0.map(x=>x.who+(x.play?' ▶':'')).join(' '));
  await pg.evaluate(()=>{const s=document.querySelector('.reels__scroll'),r=s.children[1];s.scrollTo(r.offsetLeft-(s.clientWidth-r.offsetWidth)/2,0)}); await pg.waitForTimeout(2500);
  const r1=await rs(); ok('Reels: aimantation, la suivante joue et la précédente s\'arrête',r1[1].play&&!r1[0].play,r1.map(x=>x.play?'▶':'·').join(''));
  const box=await pg.evaluate(()=>{const b=document.querySelector('.reel.is-cur .reel__box').getBoundingClientRect(),all=[...document.querySelectorAll('.reel__box')].map(x=>x.getBoundingClientRect());return{h:b.height/innerHeight,in:b.top>=0&&b.bottom<=innerHeight+1&&b.left>=0&&b.right<=innerWidth,ratio:b.width/b.height,vois:all.filter(x=>x.right>0&&x.left<innerWidth).length}});
  ok('Reels: vidéo active entière (≤ 80 % de l\'écran, 9:16), voisins visibles',box.h<=.805&&box.in&&Math.abs(box.ratio-9/16)<.02&&box.vois>=2,JSON.stringify(box));
  const ld=r0.filter(x=>x.land); ok('Reels: paysage centré sur fond flou, non déformé',ld.length===2&&ld.every(x=>x.fit==='contain'&&x.bg)&&r0.filter(x=>!x.land).every(x=>x.fit==='cover'),ld.map(x=>x.who).join(' '));
  await pg.locator('.reel').nth(1).locator('.snd').click(); ok('Reels: bouton son',(await rs())[1].muted===false);
  // Look der Woche, lookbook et « Looks » : supprimés en passe 14B (répétitions)
  ok('14B: « Look der Woche » et « Looks » supprimés',await pg.evaluate(()=>!document.querySelector('#feature')&&!document.querySelector('#look')&&!document.querySelector('.lk__card')&&!document.querySelector('.lw__board')));
  { // Passe 8B (fin) : Looks, reels, footer
 await pg.evaluate(()=>document.querySelector('#reels').scrollIntoView({block:'center'})); await pg.waitForTimeout(900);
    const rl=await pg.evaluate(()=>{const r=document.querySelector('.reel.is-cur'),nx=document.querySelector('.reel.is-cur ~ .reel');return{segs:r.querySelectorAll('.reel__segs i').length,n:document.querySelectorAll('.reel').length,cur:r.querySelectorAll('.reel__segs .cur').length,wave:!!r.querySelector('.reel__wave'),t3d:nx?getComputedStyle(nx).transform.startsWith('matrix3d'):true}});
    ok('Reels: barre segmentée (un segment par reel), onde, voisins en rotation 3D',rl.segs===rl.n&&rl.cur===1&&rl.wave&&rl.t3d,JSON.stringify(rl));
    await pg.evaluate(()=>scrollTo(0,document.body.scrollHeight)); await pg.waitForTimeout(1800);
    const fw=await pg.evaluate(()=>{const f=document.querySelector('.ft2'),rgb=c=>c.match(/\d+/g).slice(0,3).map(Number),bg=rgb(getComputedStyle(document.querySelector('.footer')).backgroundColor);return{old:document.querySelectorAll('.fp__wm,.footer__word,.fp__pills,.fp__grid').length,light:bg.every(v=>v>225),links:f.querySelectorAll('.ft2__cols a[href^="#"]').length,hours:/Mo.*Sa/.test(f.textContent),addr:/Münstergasse 24/.test(f.textContent),soc:f.querySelectorAll('.ft__soc a').length,follow:getComputedStyle(f.querySelector('.ft2__follow')).backgroundImage.includes('gradient'),ring:getComputedStyle(f.querySelector('.ft2__ring')).backgroundImage.includes('gradient'),cur:!!f.querySelector('.cur'),over:document.documentElement.scrollWidth-innerWidth}});
    ok('15C Footer: clair, sans grand texte creux ni carrés ; liens utiles, horaires, adresse, réseaux, CHF ; dégradé seulement sur l\'anneau et Folgen',fw.old===0&&fw.light&&fw.links>=5&&fw.hours&&fw.addr&&fw.soc===3&&fw.follow&&fw.ring&&fw.cur&&fw.over<=0,JSON.stringify(fw));
    { // Passe 15C : histoire SN en 3 étapes liées au scroll ; reels : voisins inclinés en 3D, barre de progression
      await pg.evaluate(()=>{const s=document.querySelector('#story');scrollTo(0,s.offsetTop-innerHeight-400)}); await pg.waitForTimeout(500);
      await pg.evaluate(()=>{const s=document.querySelector('#story');scrollTo(0,s.offsetTop)}); await pg.waitForTimeout(450);
      const d0=await pg.evaluate(()=>{const c=[...document.querySelectorAll('#story .dk__c')];return{vis:c.filter(x=>+getComputedStyle(x).opacity>.5).length,span:Math.round(c[5].getBoundingClientRect().left-c[0].getBoundingClientRect().left)}});
      await pg.waitForTimeout(4200);
      const d1=await pg.evaluate(()=>{const s=document.querySelector('#story'),c=[...s.querySelectorAll('.dk__c')],r=c.map(x=>x.getBoundingClientRect()),cw=c[0].offsetWidth;return{n:c.length,vis:c.filter(x=>+getComputedStyle(x).opacity>.99).length,order:r.every((b,i)=>!i||b.left>r[i-1].left+cw*.4),span:Math.round(r[5].left-r[0].left),cw,tilt:new Set(c.map(x=>getComputedStyle(x).transform)).size,title:s.querySelector('.dk__title').textContent,ty:s.querySelector('.dk__l--b span').getBoundingClientRect().top-s.querySelector('.dk__l--b').getBoundingClientRect().top,txt:s.textContent,hrefs:c.map(x=>x.getAttribute('href')).join(),imgs:[...s.querySelectorAll('.dk__c img')].every(i=>i.complete&&i.naturalWidth>0),circle:document.querySelectorAll('.st3,.st3__arc,.st3__dot').length,over:document.documentElement.scrollWidth-innerWidth}});
      ok('17 Histoire SN: une carte monte seule, puis la pile s\'ouvre en éventail de 6 cartes inclinées (vraies pièces, liens vers les sections), titre sorti de son masque, faits SN ; plus de rond',d0.vis===1&&d0.span<20&&d1.n===6&&d1.vis===6&&d1.order&&d1.span>d1.cw*2.5&&d1.tilt===6&&/SneakerZH/.test(d1.title)&&/SN Zürich/.test(d1.title)&&Math.abs(d1.ty)<8&&/Münstergasse 24/.test(d1.txt)&&/VISTO/.test(d1.txt)&&d1.hrefs==='#fil,#arc-sneakers,#arc-caps,#arc-rugs,#arc-acc,#tenues'&&d1.imgs&&d1.circle===0&&d1.over<=0,JSON.stringify([d0,d1]).slice(0,600));
      { // Passe 18 : pages du site d'origine refaites (seite.html), reliées au menu, au footer et aux fiches produit
        const p2=await b.newPage({viewport:{width:1440,height:900}}); const pe=[]; p2.on('pageerror',e=>pe.push(e.message)); p2.on('response',r=>r.status()>=400&&pe.push(r.status()+' '+r.url().slice(-40)));
        const base='http://localhost:4173/', seen={};
        for(const n of ['shop','brands','lookbook','events','journal','store','uber-uns','versand','faq','kontakt','groessen','rechtliches']){ await p2.goto(base+'seite.html#/'+n,{waitUntil:'networkidle'}); await p2.reload({waitUntil:'networkidle'}); await p2.waitForTimeout(500);
          seen[n]=await p2.evaluate(()=>({h1:document.querySelector('.ph__t').textContent.trim().length,over:document.documentElement.scrollWidth-innerWidth,title:document.title,foot:document.querySelectorAll('.ft2__cols a').length,font:getComputedStyle(document.body).fontFamily.split(',')[0],bg:getComputedStyle(document.body).backgroundColor,insta:/instagram/i.test(document.querySelector('#view').textContent.replace(/Instagram @snstore\.ch|Instagram/g,''))})); }
        const v=Object.values(seen); ok('18 Pages: les 12 pages du site d\'origine existent dans le style du site (titre, footer, même police et même fond), sans erreur ni débordement',v.length===12&&v.every(x=>x.h1>3&&x.over<=0&&x.foot>=15&&/SN Zürich/.test(x.title)&&x.bg==='rgb(246, 243, 238)')&&new Set(v.map(x=>x.font)).size===1&&pe.length===0,JSON.stringify([seen.shop,pe]).slice(0,400));
        await p2.goto(base+'seite.html#/shop/k/accessoires',{waitUntil:'networkidle'}); await p2.waitForTimeout(500); const n1=await p2.textContent('#shopN'); await p2.fill('#shopQ','glove'); await p2.waitForTimeout(300); const n2=await p2.textContent('#shopN'); await p2.click('.pp2'); await p2.waitForTimeout(3500);
        const fx=await p2.evaluate(()=>({pdp:!!document.querySelector('#pdp')&&!document.querySelector('#pdp').hidden,name:(document.querySelector('.pdp__name')||{}).textContent||''}));
        ok('18 Shop: filtre par catégorie (12 accessoires), recherche, clic sur un produit = sa fiche sur la page d\'accueil',n1==='12 Produkte'&&/^\d+ Produkte?$/.test(n2)&&parseInt(n2)<12&&fx.pdp&&/Glove/.test(fx.name),JSON.stringify([n1,n2,fx]));
        await p2.goto(base+'seite.html#/store',{waitUntil:'networkidle'}); await p2.waitForTimeout(500); const stx=await p2.evaluate(()=>({rows:document.querySelectorAll('.phours tr').length,sat:[...document.querySelectorAll('.phours tr')][5].textContent,badge:document.querySelector('.pbadge').textContent,tour:document.querySelectorAll('.ptour li').length,route:document.querySelector('.pcard--ink a').href}));
        await p2.goto(base+'seite.html#/kontakt'); await p2.waitForTimeout(600); await p2.click('#kForm button'); const m1=await p2.textContent('.pform__msg'); await p2.fill('[name=n]','Test'); await p2.fill('[name=e]','test@exemple.ch'); await p2.fill('[name=m]','Hallo'); await p2.click('#kForm button'); const m2=await p2.textContent('.pform__msg');
        await p2.goto(base+'seite.html#/versand'); await p2.waitForTimeout(600); await p2.click('.qa__i summary'); const qa=await p2.evaluate(()=>({n:document.querySelectorAll('.qa__i').length,open:document.querySelector('.qa__i').open,t:document.querySelector('.qa__i p').textContent}));
        ok('18 Store / Kontakt / Versand: horaires réels (samedi 11–18), badge ouvert/fermé, visite en 4 étapes, formulaire validé puis message de démo (rien n\'est envoyé), questions dépliables avec les vrais tarifs',stx.rows===7&&/11:00 – 18:00/.test(stx.sat)&&/geöffnet|Geschlossen/.test(stx.badge)&&stx.tour===4&&/maps/.test(stx.route)&&/Bitte/.test(m1)&&/Demo: Es wird nichts gesendet/.test(m2)&&qa.n===11&&qa.open&&/CHF 8\.90/.test(qa.t),JSON.stringify([stx,m1,m2,qa]).slice(0,400));
        await p2.close();
        const lk=await pg.evaluate(()=>({foot:[...document.querySelectorAll('.ft2__cols a[href^="seite.html#/"]')].length,menu:document.querySelectorAll('.side__more a').length,cta:document.querySelector('.dk__cta').getAttribute('href'),blank:[...document.querySelectorAll('.ft2__cols a[href^="seite.html"]')].some(a=>a.target==='_blank')}));
        ok('18 Liens: footer, menu et « Über uns » de la page d\'accueil mènent aux nouvelles pages (même onglet)',lk.foot>=10&&lk.menu>=8&&lk.cta==='seite.html#/uber-uns'&&!lk.blank,JSON.stringify(lk)); }
      { await pg.evaluate(()=>document.querySelector('#tenues').scrollIntoView({block:'center'})); await pg.waitForTimeout(1300); await pg.evaluate(()=>document.querySelector('.tape').scrollIntoView({block:'center'})); await pg.waitForTimeout(500); const x=()=>pg.evaluate(()=>[...document.querySelectorAll('.tape__t')].map(t=>new DOMMatrix(getComputedStyle(t).transform).m41));
        const a=await x(); await pg.waitForTimeout(400); const b2=await x(); await pg.mouse.wheel(0,-60); await pg.waitForTimeout(350); const c=await x();
        const tn=await pg.evaluate(()=>({in:document.querySelector('#tenues').classList.contains('is-in'),op:getComputedStyle(document.querySelector('.tn__title span')).opacity,imgs:[...document.querySelectorAll('.tn__fig img')].map(i=>i.naturalHeight).filter(Boolean)}));
        ok('17 Rubans: deux bandes croisées qui défilent en sens opposés, le sens suit le scroll ; titre des Looks entré ; personnes redétourées en haute définition (≥ 850 px de haut)',a[0]>b2[0]&&a[1]<b2[1]&&c[0]>b2[0]&&tn.in&&tn.op==='1'&&tn.imgs.length>=2&&tn.imgs.every(h=>h>=850),JSON.stringify([a,b2,c,tn])); }
      { await pg.evaluate(()=>document.querySelector('#reels').scrollIntoView({block:'center'})); await pg.waitForTimeout(1300);
        const k0=await pg.evaluate(()=>+document.querySelector('.reel.is-cur').dataset.r); const f0=await pg.evaluate(()=>[...document.querySelectorAll('.reel')].map(r=>+r.style.getPropertyValue('--d')));
        await pg.click('.reels__nav--n'); await pg.waitForTimeout(200); const f1=await pg.evaluate(()=>[...document.querySelectorAll('.reel')].map(r=>+r.style.getPropertyValue('--d'))); await pg.waitForTimeout(1000);
        const f2=await pg.evaluate(()=>({d:[...document.querySelectorAll('.reel')].map(r=>+r.style.getPropertyValue('--d')),cur:+document.querySelector('.reel.is-cur').dataset.r,tr:getComputedStyle(document.querySelector('.reel')).transform}));
        const bx=await pg.locator('.reel.is-cur').boundingBox(); await pg.mouse.move(bx.x+150,bx.y+200); await pg.mouse.down(); for(let i=1;i<=12;i++){await pg.mouse.move(bx.x+150+i*22,bx.y+200); await pg.waitForTimeout(16);} await pg.mouse.up(); await pg.waitForTimeout(1200);
        const f3=await pg.evaluate(()=>+document.querySelector('.reel.is-cur').dataset.r);
        ok('17 Reels: coverflow continu (la position de chaque reel suit le défilement, valeurs intermédiaires pendant le trajet), flèche = reel suivant, glisser à la souris = reel précédent',Math.abs(f0[k0])<.02&&Math.abs(f0[k0+1]-1)<.02&&f1[k0]<-.05&&f1[k0]>-.98&&Math.abs(f2.d[k0+1])<.02&&f2.cur===k0+1&&/matrix3d/.test(f2.tr)&&f3===k0,JSON.stringify([f0,f1,f2,f3])); }
      await pg.evaluate(()=>document.querySelector('#reels').scrollIntoView({block:'center'})); await pg.waitForTimeout(1300);
      const rl=await pg.evaluate(()=>{const c=document.querySelector('.reel.is-cur'),n=c.nextElementSibling,v=c.querySelector('video');return{tilt:n?getComputedStyle(n).transform:'',cur:getComputedStyle(c).transform,segs:c.querySelectorAll('.reel__segs i, .reel__segs span').length,muted:v?v.muted:null,def:[...document.querySelectorAll('.reel video')].filter(x=>x!==v).every(x=>x.muted),playing:v?!v.paused:null}});
      ok('15C Reels: reel central à plat en lecture muette, voisin incliné en 3D, barre de progression en haut',/matrix3d/.test(rl.tilt)&&(rl.cur==='none'||/^matrix\(1, 0, 0, 1/.test(rl.cur))&&rl.segs>=1&&rl.playing===true&&rl.def===true,JSON.stringify(rl)); // le son a pu être activé par un test précédent : on contrôle la sourdine par défaut
      await pg.evaluate(()=>scrollTo(0,0)); await pg.waitForTimeout(500); }
    await pg.evaluate(()=>scrollTo(0,0)); await pg.waitForTimeout(500);
    const hd=await pg.evaluate(()=>{const h=document.querySelector('.header'),w=h.querySelector('.wordmark').getBoundingClientRect(),s=h.querySelector('.hsearch').getBoundingClientRect();return{logoLeft:w.left<200,pill:Math.abs(s.left+s.width/2-innerWidth/2)<30&&s.height>=40,icons:[...h.querySelectorAll('.header__r .icon')].filter(b=>b.getBoundingClientRect().width>0).map(b=>b.getAttribute('aria-label'))}});
    ok('Header façon app: logo à gauche, recherche en pilule centrée, icônes Looks / Reels / Gespeichert / panier / profil',hd.logoLeft&&hd.pill&&['Looks','Reels','Gespeichert','Panier','Profil'].every(l=>hd.icons.includes(l)),JSON.stringify(hd));
    await pg.click('.menu-btn'); await pg.waitForTimeout(800);
    const sd=await pg.evaluate(()=>{const m=document.querySelector('#menu'),r=m.getBoundingClientRect();return{w:Math.round(r.width),l:Math.round(r.left),items:[...m.querySelectorAll('.side__i span')].map(x=>x.textContent),on:m.querySelectorAll('.side__i.on').length}});
    await pg.mouse.click(900,500); await pg.waitForTimeout(800); const sdOff=await pg.evaluate(()=>document.querySelector('#menu').classList.contains('on'));
    ok('Menu: barre latérale gauche (10 entrées, élément actif), se ferme au clic dehors',sd.l===0&&sd.w<=300&&sd.items.length===11&&sd.items[0]==='Start'&&sd.items.includes('Über uns')&&sd.on===1&&!sdOff,JSON.stringify([sd,sdOff]));
    const act0=await pg.evaluate(()=>document.querySelector('#menu .side__i.on span').textContent); await pg.click('.menu-btn'); await pg.waitForTimeout(600); await pg.click('#menu [data-act="@fil"]'); await pg.waitForTimeout(2200); const kl=await pg.evaluate(()=>({y:Math.round(scrollY),act:document.querySelector('#menu .side__i.on span')?.textContent}));
    ok('Menu: « Start » actif en haut, « Kleidung » mène au fil des vêtements et devient actif',act0==='Start'&&kl.y>300&&kl.act==='Kleidung',JSON.stringify([act0,kl]));
    { // Passe 15B : Entdecken supprimé, section « Looks » (vraies photos des Lookbooks SN) : carrousel, puis vue produit
      await pg.evaluate(()=>document.querySelector('#tenues').scrollIntoView({block:'center'})); await pg.waitForTimeout(1200);
      const t0=await pg.evaluate(()=>{const s=document.querySelector('#tenues'),f=[...s.querySelectorAll('.tn__slide:not([hidden]) .tn__fig')],st=s.querySelector('.tn__stage').getBoundingClientRect(),ti=s.querySelector('.tn__title');return{ex:!!document.querySelector('#explore,.explore__grid'),figs:f.length,loaded:f.every(b=>{const i=b.querySelector('img');return i.complete&&i.naturalWidth>0}),title:ti.textContent,amp:ti.querySelector('i').textContent,cross:f.some(b=>{const r=b.getBoundingClientRect(),t=ti.getBoundingClientRect();return r.left<t.right&&r.right>t.left&&r.top<t.bottom&&r.bottom>t.top}),tall:f.map(b=>Math.round(b.getBoundingClientRect().height/st.height*100)),dots:s.querySelectorAll('.tn__dot').length,who:s.querySelector('.tn__who b').textContent,ring:getComputedStyle(s.querySelector('.tn__ring')).backgroundImage.includes('gradient'),txt:s.querySelector('.tn__txt').textContent,over:document.documentElement.scrollWidth>innerWidth}});
      ok('15B: Entdecken supprimé ; Looks = titre sur 2 lignes avec « & », deux personnes qui traversent le titre, anneau de story, @snstore.ch, points',!t0.ex&&t0.figs===2&&t0.loaded&&/Zürich.*Streetwear/.test(t0.title)&&t0.amp==='&'&&t0.cross&&t0.dots>=2&&t0.who==='@snstore.ch'&&t0.ring&&!t0.over,JSON.stringify(t0));
      await pg.locator('.tn__nav--n').click(); await pg.waitForTimeout(1000);
      const t1=await pg.evaluate(()=>{const s=document.querySelector('#tenues');return{vis:[...s.querySelectorAll('.tn__slide')].map(x=>!x.hidden),on:[...s.querySelectorAll('.tn__dot')].findIndex(d=>d.classList.contains('on')),txt:s.querySelector('.tn__txt').textContent}});
      ok('15B: flèche = tenue suivante (une seule diapositive visible, point actif déplacé, légende changée)',t1.vis.filter(Boolean).length===1&&t1.vis[1]&&t1.on===1&&t1.txt!==t0.txt,JSON.stringify(t1));
      await pg.locator('.tn__slide:not([hidden]) .tn__fig--r').click(); await pg.waitForTimeout(1400);
      const cat=require('../public/catalogue.json'), looks=require('../src/tenues.json');
      const t2=await pg.evaluate(()=>{const s=document.querySelector('#tenues'),p=s.querySelector('.tn__panel'),r=p.getBoundingClientRect(),st=s.querySelector('.tn__stage').getBoundingClientRect();return{open:s.querySelector('.tn__stage').classList.contains('is-open'),in:r.left>=st.left-1&&r.right<=st.right+1&&r.width>200,name:p.querySelector('.tn__name').textContent,price:p.querySelector('.tn__price').textContent,sizes:p.querySelectorAll('.tn__sz').length,add:p.querySelector('.tn__add span').textContent,list:[...p.querySelectorAll('.tn__li')].map(l=>[l.querySelector('span').textContent,l.querySelector('b').textContent]),thumbs:s.querySelectorAll('.tn__th').length,look:s.querySelector('.tn__fig.is-sel').dataset.look,titleOp:+getComputedStyle(s.querySelector('.tn__title')).opacity}});
      const lk=looks.find(l=>l.id===t2.look)||{products:[]}, real=lk.products.map(h=>cat.find(c=>c.handle===h)).filter(Boolean);
      ok('15B: clic sur une tenue = vue produit (panneau, miniatures, tailles, « In den Warenkorb ») ; tous les produits du look listés avec leur prix réel',t2.open&&t2.in&&t2.sizes>=1&&/Warenkorb|Ausverkauft/.test(t2.add)&&t2.thumbs===real.length&&t2.list.length===real.length&&real.length>=2&&real.every((c,i)=>t2.list[i][0]===c.title&&t2.list[i][1].replace(/[^0-9]/g,'').startsWith(String(Math.round(c.price))))&&t2.titleOp<.3,JSON.stringify(t2));
      await pg.keyboard.press('Escape'); await pg.waitForTimeout(1100);
      ok('15B: Échap ramène au carrousel',await pg.evaluate(()=>!document.querySelector('.tn__stage').classList.contains('is-open')));
    }
  }
  { // Passe 14A : stories « vues » par visite, liens vers les arcs, corde préchargée, plus d'ombres chaînées
    const a14=await pg.evaluate(()=>({ls:localStorage.getItem('sn-stories-vues'),eager:[...document.querySelectorAll('#filItems li:not(.cat) img')].every(im=>im.loading==='eager'),vides:[...document.querySelectorAll('#filItems img[src]')].filter(im=>!im.complete||!im.naturalWidth).length,neu:document.querySelectorAll('.stk--new').length,sh:[...document.querySelectorAll('img[src*="socks"][src*="/img/c/"]')].map(im=>(getComputedStyle(im).filter.match(/drop-shadow/g)||[]).length),old:document.querySelectorAll('img[src*="/img/sticker/"],img[src*="/img/derive/"]').length}));
    ok('14A: corde à linge chargée d\'avance (eager, aucune image vide), pastille verte retirée, une seule ombre sur les chaussettes, rien en localStorage',a14.ls===null&&a14.eager&&a14.vides===0&&a14.neu===0&&a14.old===0&&a14.sh.every(n=>n<=1),JSON.stringify(a14)); // 16B : chaussettes et premières pièces en détourage BiRefNet, plus aucun ancien détourage
    await pg.evaluate(()=>scrollTo(0,document.body.scrollHeight)); await pg.waitForTimeout(1200); await pg.evaluate(()=>document.querySelector('.ft2__cols a[href="#arc-acc"]').click()); await pg.waitForTimeout(400);
    const j14=await pg.evaluate(()=>{const s=document.querySelector('#arc-acc'),c=s.querySelector('.arc__items li.is-cur'),r=c&&c.getBoundingClientRect();return{pinned:s.classList.contains('is-pinned'),op:c?+c.style.opacity:-1,vis:!!r&&r.top>=0&&r.bottom<=innerHeight+10&&r.width>50,name:s.querySelector('.arc__name').textContent}});
    ok('14A: footer → Accessoires arrive directement sur un produit visible (pas d\'écran vide)',j14.pinned&&j14.op===1&&j14.vis&&j14.name.length>3,JSON.stringify(j14)); await pg.evaluate(()=>scrollTo(0,0)); await pg.waitForTimeout(500);
  }
  { // Passe 14B : tout le catalogue, virtualisé, sans répétition
    await pg.evaluate(()=>scrollTo(0,0)); await pg.waitForTimeout(700);
    const b14=await pg.evaluate(()=>({fil:document.querySelectorAll('#filItems li').length,src:document.querySelectorAll('#filItems img[src]').length,arcs:[...document.querySelectorAll('.arc')].map(a=>[a.querySelectorAll('.arc__items li').length,+a.querySelector('.arc__wheel span:last-child').textContent])}));
    const tot=b14.fil+b14.arcs.reduce((s,a)=>s+a[1],0);
    ok('14B: corde = 163 vêtements (images chargées seulement près de l\'écran), arcs = 15 cartes recyclées, 362 produits au total sans doublon',b14.fil===163&&b14.src<70&&b14.arcs.every(a=>a[0]===15)&&b14.arcs[0][1]===180&&tot===362,JSON.stringify([b14,tot]));
    const t0=await pg.evaluate(()=>document.querySelector('#arc-sneakers').offsetTop); await pg.evaluate(t=>scrollTo(0,t+120*document.querySelector('#arc-sneakers').dataset.step),t0); await pg.waitForTimeout(1800);
    const far=await pg.evaluate(()=>{const s=document.querySelector('#arc-sneakers'),c=s.querySelector('.arc__items li.is-cur'),im=c&&c.querySelector('img');return{count:s.querySelector('.arc__count').textContent,lis:s.querySelectorAll('.arc__items li').length,ok:!!im&&im.complete&&im.naturalWidth>0,vis:[...s.querySelectorAll('.arc__items li')].filter(l=>+l.style.opacity>0).length}});
    ok('14B: arc des sneakers au 121ᵉ produit : image chargée, toujours 15 cartes dans la page',far.count.startsWith('121')&&far.lis===15&&far.ok&&far.vis>=3,JSON.stringify(far)); await pg.evaluate(()=>scrollTo(0,0)); await pg.waitForTimeout(500);
  }
  { // Passe 15A : détourages, même taille, mouvement lié au scroll, 120 px par produit, arrêt doux
    const ouvert=await pg.locator('#fil.is-open').count(); if(ouvert){ await pg.keyboard.press('Escape'); await pg.waitForTimeout(900); } // un test précédent peut laisser un vêtement ouvert (scroll fluide en pause)
    const t0=await pg.evaluate(()=>document.querySelector('#arc-sneakers').offsetTop);
    await pg.evaluate(t=>scrollTo(0,t+200*30),t0); await pg.waitForTimeout(1500);
    const a15=await pg.evaluate(async()=>{const s=document.querySelector('#arc-sneakers'),lis=[...s.querySelectorAll('.arc__items li')].filter(l=>+l.style.opacity>0),ims=lis.map(l=>l.querySelector('img'));
      const corner=async im=>{await im.decode().catch(()=>{});const c=document.createElement('canvas');c.width=im.naturalWidth;c.height=im.naturalHeight;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0);return x.getImageData(1,1,1,1).data[3]+x.getImageData(c.width-2,1,1,1).data[3]};
      const cur=s.querySelector('li.is-cur img');
      return{step:+s.dataset.step,count:s.querySelector('.arc__count').textContent,k:ims.every(im=>/\/img\/c\/[km]\//.test(im.src)),m:ims.filter(im=>/\/img\/c\/m\//.test(im.src)).every(im=>getComputedStyle(im).mixBlendMode==='multiply'&&getComputedStyle(im).filter==='none'),isM:/\/img\/c\/m\//.test(cur.src),alpha:(await Promise.all(ims.slice(0,4).map(corner))).reduce((x,y)=>x+y,0),box:[...new Set(ims.map(im=>im.offsetWidth+'x'+im.offsetHeight))],tr:[...s.querySelectorAll('.arc__items li, .arc__items img')].some(e=>/transform|all/.test(getComputedStyle(e).transitionProperty)),blend:getComputedStyle(cur).mixBlendMode,sh:(getComputedStyle(cur).filter.match(/drop-shadow/g)||[]).length}});
    ok('15A: arc = 200 px par produit, images détourées (coins transparents), même boîte pour tous, ombre douce, aucune transition sur transform',a15.step===200&&a15.count.startsWith('31')&&a15.k&&a15.alpha===0&&a15.box.length===1&&!a15.tr&&a15.m&&(a15.isM?a15.blend==='multiply'&&a15.sh===0:a15.blend==='normal'&&a15.sh===1),JSON.stringify(a15)); // 16A : une pièce en repli (m/) est en multiply, sans ombre CSS
    await pg.evaluate(t=>scrollTo(0,t+200*50),t0); const now=await pg.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(document.querySelector('#arc-sneakers .arc__count').textContent)))));
    ok('15A: le produit suit le scroll sans retard (bon produit dès l\'image suivante)',now.startsWith('51'),now);
    await pg.evaluate(t=>scrollTo(0,t+200*60+44),t0); await pg.waitForTimeout(1400); const sn=await pg.evaluate(t=>Math.round(scrollY-t),t0);
    ok('15A: arrêt doux sur le produit le plus proche',Math.abs(sn-200*60)<3,sn+' '+await pg.evaluate(()=>document.documentElement.className+' | '+[...document.querySelectorAll('.is-open,[aria-modal=true]:not([hidden]),.drawer.open,.menu.is-open')].map(e=>e.className).join(',')+' | grid '+document.querySelectorAll('.arc.is-grid').length+' pinned '+document.querySelector('#arc-sneakers').className));
    for(const id of ['caps','rugs','acc']){ const r=await pg.evaluate(async id=>{const s=document.getElementById('arc-'+id);scrollTo(0,s.offsetTop+ +s.dataset.step*2);await new Promise(r=>setTimeout(r,1300));const ims=[...s.querySelectorAll('.arc__items li')].filter(l=>+l.style.opacity>0).map(l=>l.querySelector('img'));return{n:ims.length,k:ims.every(im=>/\/img\/(c\/k|sticker)\//.test(im.src)&&im.complete&&im.naturalWidth>0),box:[...new Set(ims.map(im=>im.offsetWidth+'x'+im.offsetHeight))].length}},id); ok(`15A: arc ${id} détouré, même taille pour tous`,r.n>=2&&r.k&&r.box===1,JSON.stringify(r)); }
    const c15=await pg.evaluate(async()=>{const f=document.querySelector('#fil');scrollTo(0,f.offsetTop+120*80);await new Promise(r=>setTimeout(r,1500));const vis=[...document.querySelectorAll('#filItems li.cat')].filter(l=>{const r=l.getBoundingClientRect();return r.right>0&&r.left<innerWidth});return{n:vis.length,k:vis.every(l=>{const im=l.querySelector('img');return /\/img\/c\/k\//.test(im.src)&&im.complete&&im.naturalWidth>0}),w:[...new Set(vis.map(l=>l.offsetWidth+'x'+l.querySelector('img').offsetHeight))].length,h:f.offsetHeight,all:document.querySelectorAll('#filItems li').length}});
    ok('15A: corde détourée, même taille pour toutes les pièces, environ 120 px de scroll par pièce',c15.n>=3&&c15.k&&c15.w===1&&Math.abs((c15.h-810*1.9)/c15.all-120)<25,JSON.stringify(c15)); await pg.evaluate(()=>scrollTo(0,0)); await pg.waitForTimeout(500);
  }
  // 6 footer
  await pg.evaluate(()=>scrollTo(0,document.documentElement.scrollHeight)); await pg.waitForTimeout(1000);
  await pg.fill('#mail','pasunmail'); await pg.click('#mailForm button'); ok('Close Friends: e-mail invalide refusé en douceur',/Prüf bitte/.test(await pg.textContent('#mailMsg'))&&await pg.evaluate(()=>document.querySelector('#mailForm').classList.contains('is-err')));
  await pg.fill('#mail','test@exemple.ch'); await pg.click('#mailForm button'); await pg.waitForTimeout(900); const cf=await pg.evaluate(()=>({msg:document.querySelector('#mailMsg').textContent,inn:document.querySelector('#mailForm').classList.contains('is-in'),btn:!!document.querySelector('.cf__btn svg')&&document.querySelector('.cf__btn').disabled,t:document.querySelector('.cf__t').textContent,ring:getComputedStyle(document.querySelector('.cf__ava')).backgroundImage,bg:getComputedStyle(document.querySelector('#mailForm')).backgroundColor,btnbg:getComputedStyle(document.querySelector('.cf__btn')).backgroundImage,perks:document.querySelectorAll('.cf__perks li').length,rad:parseFloat(getComputedStyle(document.querySelector('#mail')).borderRadius),k:document.querySelector('.cf__k').textContent,svc:document.querySelectorAll('.place__svc li').length,mapw:Math.round(document.querySelector('#placeMap').getBoundingClientRect().width/document.documentElement.clientWidth*100),acts:[...document.querySelectorAll('.place__acts a')].map(a=>a.textContent.trim()).join(),open:document.querySelector('#placeOpen span').textContent,map:!!document.querySelector('#placeMap')})); ok('15C Close Friends: fond clair, anneau et bouton en dégradé (plus de noir ni de vert), champ arrondi, aucune pastille, « Du bist dabei ✓ » ; carte du store pleine largeur avec badge, actions, essayer / retirer',cf.msg==='Du bist dabei ✓'&&cf.inn&&cf.btn&&/Close Friends/.test(cf.k)&&/gradient/.test(cf.ring)&&!/31, 170, 89|155, 225, 93/.test(cf.ring+cf.btnbg)&&/gradient/.test(cf.btnbg)&&cf.bg==='rgb(255, 255, 255)'&&cf.perks===0&&cf.rad>=20&&cf.svc===2&&cf.mapw>=99&&cf.acts==='Route,E-Mail,Instagram'&&/geöffnet|Geschlossen/.test(cf.open)&&cf.map,JSON.stringify(cf));
  // nav / anchors
  await pg.evaluate(()=>scrollTo(0,0)); await pg.waitForTimeout(500);
  await pg.click('.menu-btn'); await pg.waitForTimeout(700); await pg.click('#menu a.side__i[href="#about"]'); await pg.waitForTimeout(2400); const ya=await pg.evaluate(()=>({y:scrollY,on:document.querySelector('#menu').classList.contains('on'),act:document.querySelector('#menu .side__i.on span')?.textContent})); ok('Menu: « Über uns » → footer (scroll fluide), menu refermé, élément actif',ya.y>5000&&!ya.on&&ya.act==='Über uns',JSON.stringify(ya));
  ok('Bulle de chat fixe',await pg.evaluate(()=>getComputedStyle(document.querySelector('#chat')).position==='fixed'));
  const hs=await pg.evaluate(()=>document.documentElement.scrollWidth<=innerWidth); ok('Desktop: pas de débordement horizontal',hs);
  // mobile
  // stories : lecteur plein écran
  { const sp=await b.newPage({viewport:{width:1440,height:810}}); sp.on('pageerror',e=>errs.push('S '+e)); await sp.goto('http://localhost:4173'); await sp.waitForTimeout(2500);
    const s0=await sp.evaluate(()=>({n:document.querySelectorAll('.story').length,green:getComputedStyle(document.querySelector('.story--new .story__ring')).backgroundColor,notes:[...document.querySelectorAll('.story__note')].map(x=>x.textContent)}));
    ok('Stories: anneau vert sur Neuheiten, notes au-dessus de ronds',s0.green==='rgb(31, 170, 89)'&&s0.notes.includes('Restock!')&&s0.notes.includes('Neue Drops'),JSON.stringify(s0));
    await sp.locator('.story').first().click(); await sp.waitForTimeout(700);
    const s1=await sp.evaluate(()=>{const c=document.querySelector('.sv__col').getBoundingClientRect();return{open:!document.querySelector('.sv').hidden,bars:document.querySelectorAll('.sv__bars i').length,ratio:c.width/c.height,sticker:!!document.querySelector('.sv__sticker b').textContent,blur:getComputedStyle(document.querySelector('.sv__bg')).backdropFilter,nb:document.querySelector('.sv__head small').textContent}});
    ok('Stories: clic sur un rond → colonne 9:16, barres, sticker produit, fond flouté',s1.open&&s1.bars>=2&&Math.abs(s1.ratio-9/16)<.02&&s1.sticker&&/blur/.test(s1.blur)&&s1.nb.startsWith('1/'),JSON.stringify(s1));
    await sp.waitForTimeout(5000);
    const s2=await sp.evaluate(()=>({nb:document.querySelector('.sv__head small').textContent,cd:document.querySelectorAll('.sv__cd span').length,t:document.querySelector('.sv__count b')?.textContent}));
    ok('Stories: avance automatique après 5 s, compte à rebours « Drop in 3 Tagen »',s2.nb.startsWith('2/')&&s2.cd===4&&s2.t==='Drop in 3 Tagen',JSON.stringify(s2));
    const col=await sp.locator('.sv__col').boundingBox(); await sp.mouse.click(col.x+col.width*.8,col.y+col.height*.5); await sp.waitForTimeout(300);
    const s3=await sp.evaluate(()=>document.querySelector('.sv__head small').textContent); await sp.mouse.click(col.x+col.width*.1,col.y+col.height*.5); await sp.waitForTimeout(300);
    const s4=await sp.evaluate(()=>document.querySelector('.sv__head small').textContent);
    ok('Stories: tap à droite = suivante, tap à gauche = précédente',s3.startsWith('3/')&&s4.startsWith('2/'),s3+' '+s4);
    await sp.mouse.move(col.x+col.width*.5,col.y+col.height*.5); await sp.mouse.down(); await sp.waitForTimeout(700); const pz=await sp.evaluate(()=>document.querySelector('.sv').classList.contains('is-paused')); await sp.mouse.up();
    ok('Stories: appui long = pause',pz);
    await sp.keyboard.press('Escape'); await sp.waitForTimeout(300);
    const s5=await sp.evaluate(()=>({hid:document.querySelector('.sv').hidden,seen:document.querySelector('.story').classList.contains('seen'),ring:getComputedStyle(document.querySelector('.story .story__ring')).backgroundColor}));
    ok('Stories: Échap ferme, anneau gris une fois vu',s5.hid&&s5.seen&&s5.ring==='rgb(207, 203, 195)',JSON.stringify(s5));
    await sp.reload(); await sp.waitForTimeout(1500); ok('Stories: « vue » mémorisée après rechargement',await sp.evaluate(()=>document.querySelector('.story').classList.contains('seen')&&!document.querySelectorAll('.story')[1].classList.contains('seen')));
    // reels façon app
    await sp.evaluate(()=>document.querySelector('#reels').scrollIntoView()); await sp.waitForTimeout(1500);
    const ro=await sp.evaluate(()=>{const r=document.querySelector('.reel.is-cur');return{id:r.querySelector('.reel__id b:not(.ava b)')?.textContent,fo:r.querySelector('.reel__follow').textContent,au:r.querySelector('.reel__audio').textContent.trim(),spin:getComputedStyle(r.querySelector('.reel__disc svg')).animationName,nums:/\d/.test(r.querySelector('.reel__side').textContent)}});
    ok('Reels: pseudo + Folgen, ligne audio avec disque qui tourne, pas de chiffres inventés',!!ro.fo&&/Originalton · /.test(ro.au)&&ro.spin==='spin'&&!ro.nums,JSON.stringify(ro));
    await sp.locator('.reel.is-cur .reel__shop').click(); await sp.waitForTimeout(600);
    ok('Reels: « Produkte ansehen » ouvre la feuille de produits',await sp.evaluate(()=>!document.querySelector('.rsheet').hidden&&document.querySelectorAll('.rsheet li a').length>=2));
    await sp.keyboard.press('Escape'); await sp.waitForTimeout(500);
    await sp.locator('.story').nth(2).click(); await sp.waitForTimeout(800); for(let i=0;i<3;i++){await sp.keyboard.press('ArrowRight');await sp.waitForTimeout(150);}
    await sp.locator('.sv__opt').first().click(); await sp.waitForTimeout(1000);
    const s6=await sp.evaluate(()=>({q:document.querySelector('.sv__poll b')?.textContent,p:[...document.querySelectorAll('.sv__opt em')].map(x=>x.textContent)}));
    ok('Stories: sondage « Welche Farbe? », pourcentages après le vote',s6.q==='Welche Farbe?'&&s6.p[0]==='100 %'&&s6.p[1]==='0 %',JSON.stringify(s6));
    await sp.keyboard.press('Escape');
    // viewer multi-angles
    await sp.goto('http://localhost:4173/#/p/adidas-ki6669'); await sp.waitForTimeout(2500);
    const a0=await sp.evaluate(()=>({n:document.querySelectorAll('.ang img').length,th:document.querySelectorAll('.ang__thumbs button').length,on:[...document.querySelectorAll('.ang img')].findIndex(i=>i.classList.contains('on')),loaded:document.querySelector('.ang img.on')?.naturalWidth>0}));
    const ab=await sp.locator('.ang').boundingBox(); await sp.mouse.move(ab.x+ab.width*.7,ab.y+ab.height*.5); await sp.waitForTimeout(300);
    const lp=await sp.evaluate(()=>getComputedStyle(document.querySelector('.ang__loupe')).opacity);
    await sp.mouse.down(); await sp.mouse.move(ab.x+ab.width*.7-160,ab.y+ab.height*.5,{steps:8}); const a1=await sp.evaluate(()=>[...document.querySelectorAll('.ang img')].findIndex(i=>i.classList.contains('on'))); await sp.mouse.up(); await sp.waitForTimeout(900);
    await sp.locator('.ang__thumbs button').nth(4).click(); await sp.waitForTimeout(300);
    const a2=await sp.evaluate(()=>({on:[...document.querySelectorAll('.ang img')].findIndex(i=>i.classList.contains('on')),n:document.querySelector('.ang__n').textContent}));
    ok('Fiche: viewer multi-angles (vues du produit, vignettes, loupe au survol)',a0.n>=5&&a0.th===a0.n&&a0.on===0&&a0.loaded&&+lp>.9,JSON.stringify(a0)+' loupe '+lp);
    ok('Fiche: glisser change d\'angle, vignette choisit la vue',a1>=1&&a2.on===4&&a2.n.startsWith('5 /'),a1+' '+JSON.stringify(a2));
    // 6A : stories avec la photo d'origine, produit entier
    await sp.goto('http://localhost:4173/'); await sp.waitForTimeout(1500); const bad=[]; const ns=await sp.locator('.story').count();
    for(let g=0;g<ns;g++){ await sp.evaluate((g)=>document.querySelectorAll('.story')[g].click(),g); await sp.waitForTimeout(600); const k=await sp.evaluate(()=>document.querySelectorAll('.sv__bars i').length);
      for(let i=0;i<k;i++){ await sp.waitForTimeout(200); const r=await sp.evaluate(()=>{const im=document.querySelector('.sv__media img'); if(!im) return null; const a=im.getBoundingClientRect(),c=document.querySelector('.sv__slide').getBoundingClientRect(); return{src:im.getAttribute('src'),fit:getComputedStyle(im).objectFit,inside:a.top>=c.top-1&&a.bottom<=c.bottom+1&&a.left>=c.left-1&&a.right<=c.right+1,ok:im.naturalWidth>0,canvas:!!document.querySelector('.sv canvas')}});
        if(r&&(!/img\/p\//.test(r.src)||/derive/.test(r.src)||r.fit!=='contain'||!r.inside||!r.ok||r.canvas)) bad.push(g+'/'+i+' '+JSON.stringify(r)); if(i<k-1) await sp.keyboard.press('ArrowRight'); }
      await sp.keyboard.press('Escape'); await sp.waitForTimeout(120); }
    ok('Stories: photo d\'origine partout (jamais le relief), produit entier',bad.length===0,bad.join(' | ').slice(0,300));
    await sp.evaluate(()=>document.querySelectorAll('.story')[1].click()); await sp.waitForTimeout(1000);
    const fr=await sp.evaluate(()=>{const sl=document.querySelector('.sv__slide'),im=sl.querySelector('img'),c=document.createElement('canvas');c.width=im.naturalWidth;c.height=im.naturalHeight;const x=c.getContext('2d');x.drawImage(im,0,0);const d=x.getImageData(4,4,1,1).data;return{bg:getComputedStyle(sl).backgroundColor,px:`rgb(${d[0]}, ${d[1]}, ${d[2]})`,blend:getComputedStyle(im).mixBlendMode}});
    const cl=(t)=>t.match(/\d+/g).map(Number); ok('Stories: le fond reprend la couleur exacte du fond de la photo (plus de cadre)',cl(fr.bg).every((v,i)=>Math.abs(v-cl(fr.px)[i])<=2),JSON.stringify(fr));
    await sp.keyboard.press('Escape'); await sp.waitForTimeout(200);
    // passe 7 : aucun produit marqué « sans relief » n'est rendu avec son détourage
    { const nr=require('../src/norelief.json'); await sp.evaluate(()=>scrollTo(0,document.querySelector('#arc-acc').offsetTop+innerHeight)); await sp.waitForTimeout(900);
      const rel=await sp.evaluate((nr)=>[...document.querySelectorAll('img')].map(i=>i.getAttribute('src')||'').filter(u=>/img\/derive\//.test(u)&&nr.some(h=>u.includes(h))),nr);
      const shown=await sp.evaluate((nr)=>[...document.querySelectorAll('.arc__items img')].filter(i=>nr.some(h=>/img\/c\/[km]\//.test(i.getAttribute('src')||'')&&(i.getAttribute('src')||'').includes(h))).length,nr);
      ok('Sans relief: aucun produit marqué « sans relief » rendu en relief (chaussettes en détourage BiRefNet sur l\'arc)',nr.length>=1&&rel.length===0&&shown>=1,JSON.stringify({rel,shown})); await sp.evaluate(()=>scrollTo(0,0)); await sp.waitForTimeout(700);
      // story Über uns : texte centré avec marges
      await sp.evaluate(()=>[...document.querySelectorAll('.story')].pop().click()); await sp.waitForTimeout(900);
      const ub=await sp.evaluate(()=>{const t=document.querySelector('.sv__big').getBoundingClientRect(),c=document.querySelector('.sv__slide').getBoundingClientRect();return{l:t.left-c.left,r:c.right-t.right,dc:Math.abs((t.top+t.bottom)/2-(c.top+c.bottom)/2),ta:getComputedStyle(document.querySelector('.sv__big')).textAlign}});
      ok('Story « Über uns »: texte centré, marges ≥ 24 px',ub.l>=24&&ub.r>=24&&ub.dc<6&&ub.ta==='center',JSON.stringify(ub));
      // cube entre catégories
      await sp.keyboard.press('Escape'); await sp.waitForTimeout(300); await sp.evaluate(()=>document.querySelectorAll('.story')[0].click()); await sp.waitForTimeout(800);
      for(let i=0;i<3;i++){await sp.keyboard.press('ArrowRight');await sp.waitForTimeout(120);} const cube=await sp.evaluate(()=>{const g=document.querySelector('.sv__ghost');return{cube:document.querySelector('.sv').classList.contains('is-cube'),rot:g?new DOMMatrix(getComputedStyle(g).transform).is2D===false:false}}); await sp.waitForTimeout(900);
      const after=await sp.evaluate(()=>({ghost:!!document.querySelector('.sv__ghost'),g:document.querySelector('.sv__head b').textContent}));
      ok('Stories: transition cube 3D entre catégories',cube.cube&&cube.rot&&!after.ghost&&after.g==='Kleidung',JSON.stringify([cube,after])); await sp.keyboard.press('Escape'); await sp.waitForTimeout(300);
      // profil utile
      await sp.evaluate(()=>document.querySelector('#profil').scrollIntoView()); await sp.waitForTimeout(900);
      const pf=await sp.evaluate(()=>({open:document.querySelector('#profOpen span').textContent,acts:[...document.querySelectorAll('.prof__acts .pa')].map(a=>[a.textContent.trim(),a.getAttribute('href')||'']),tabs:document.querySelectorAll('.ptab,[data-pane],.prof .more,.prof .flip').length,six:[...document.querySelectorAll('.prof__six .cell img')].map(im=>im.getAttribute('src')),hl:document.querySelectorAll('.prof__hl .hl').length,h:Math.round(document.querySelector('.prof').getBoundingClientRect().height)}));
      ok('Profil: badge ouvert/fermé, actions Route / E-Mail / Folgen / Teilen',/^(Jetzt geöffnet · bis \d\d:\d\d|Geschlossen · öffnet .*um \d\d:\d\d)$/.test(pf.open)&&pf.acts.some(a=>a[0]==='Route'&&/maps/.test(a[1]))&&pf.acts.some(a=>a[0]==='E-Mail'&&a[1]==='mailto:store@sneakerzh.ch')&&pf.acts.some(a=>a[0]==='Folgen'&&/snstore\.ch/.test(a[1]))&&pf.acts.some(a=>a[0]==='Teilen'),JSON.stringify(pf).slice(0,300));
      ok('15C Profil: court (en-tête, stories, 6 photos au plus, plus d\'onglets ni de longue grille de produits)',pf.tabs===0&&pf.six.length>=3&&pf.six.length<=6&&pf.six.every(u=>/img\/lb\//.test(u))&&pf.hl>=3&&pf.h<1500,JSON.stringify(pf));
      await sp.locator('.hl[data-s="Sneakers"]').click(); await sp.waitForTimeout(700); ok('Profil: un highlight ouvre le lecteur de stories',await sp.evaluate(()=>!document.querySelector('.sv').hidden&&document.querySelector('.sv__head b').textContent==='Sneakers')); await sp.keyboard.press('Escape'); await sp.waitForTimeout(300);
      // carte qui se retourne, cœurs, mur 3D, stickers
      ok('Stickers présents',await sp.evaluate(()=>document.querySelectorAll('.stk').length===3));
      // mur de posts 3D léger : 30 vignettes WebP répétées, visible dans le hero, plongée au scroll
      await sp.evaluate(()=>scrollTo(0,0)); await sp.waitForTimeout(700);
      const w0=await sp.evaluate(()=>{const w=document.querySelector('.wall'),im=[...w.querySelectorAll('img')],t=w.querySelector('.wall__grid span').getBoundingClientRect();const vis=im.filter(i=>{const r=i.getBoundingClientRect();return r.bottom>90&&r.top<innerHeight*.6&&r.right>0&&r.left<innerWidth}).length;return{n:im.length,uniq:new Set(im.map(i=>i.getAttribute('src'))).size,webp:im.every(i=>/img\/mur\/\d\d\.webp$/.test(i.getAttribute('src'))&&i.naturalWidth===240),vis,op:+getComputedStyle(w).opacity,cam:getComputedStyle(w.querySelector('.wall__cam')).transform}});
      await sp.evaluate(()=>scrollTo(0,innerHeight*.25)); await sp.waitForTimeout(900); const w1=await sp.evaluate(()=>new DOMMatrix(getComputedStyle(document.querySelector('.wall__cam')).transform).m43);
      ok('3D: mur de posts léger (30 vignettes WebP 240 px), visible dans le hero, plongée au scroll',w0.n===60&&w0.uniq===30&&w0.webp&&w0.vis>=10&&w0.op>.9&&w1>80,JSON.stringify([w0,w1]).slice(0,300)); await sp.evaluate(()=>scrollTo(0,0)); await sp.waitForTimeout(500);
      await sp.evaluate(()=>document.querySelector('#feed .post__media').scrollIntoView({block:'center'})); await sp.waitForTimeout(600); await sp.locator('#feed .post__media').first().dblclick(); await sp.waitForTimeout(350);
      ok('3D: gerbe de cœurs au double-clic',await sp.evaluate(()=>document.querySelectorAll('.fh').length>=5)); await sp.waitForTimeout(600); }
    // passe 8A : catalogue complet, tuiles chargées, sticker sans fond, flèches des reels sans dépassement
    { const cat=require('../public/catalogue.json');
      await sp.evaluate(()=>document.querySelector('#reels').scrollIntoView({block:'center'})); await sp.waitForTimeout(900);
      const mv=await sp.evaluate(()=>new Promise(res=>{const sc=document.querySelector('.reels__scroll'),s0=sc.scrollLeft,xs=[];document.querySelector('.reels__nav--n, .reels__next, [data-reel="next"], .reels .rnav--n')?.click();const t0=performance.now();const f=t=>{xs.push(sc.scrollLeft);t-t0<1400?requestAnimationFrame(f):res({s0,end:sc.scrollLeft,max:Math.max(...xs),xs:xs.filter((_,i)=>i%5===0).map(Math.round).join(' '),back:xs.some((x,i)=>i&&x<xs[i-1]-1),target:(()=>{const r=sc.querySelector('.reel.is-cur');return r?r.offsetLeft-(sc.clientWidth-r.offsetWidth)/2:-1})()})};requestAnimationFrame(f)}));
      ok('Reels: la flèche amène exactement au reel suivant, sans dépassement ni retour',mv.end>mv.s0+50&&mv.max<=mv.end+1&&!mv.back&&Math.abs(mv.end-mv.target)<2,JSON.stringify(mv)); await sp.evaluate(()=>scrollTo(0,0)); await sp.waitForTimeout(500); }
    // restes 8A : recherche sur tout le catalogue, posts du catalogue sans doublon
    { await sp.evaluate(()=>scrollTo(0,0)); await sp.waitForTimeout(500); await sp.locator('.hsearch').click(); await sp.waitForTimeout(300); await sp.fill('#srchIn','new balance'); await sp.waitForTimeout(300);
      const s1=await sp.evaluate(()=>({n:document.querySelectorAll('.srch__c').length,txt:document.querySelector('.srch__n').textContent,all:[...document.querySelectorAll('.srch__c b')].every(b=>/new balance/i.test(b.textContent))}));
      await sp.fill('#srchIn','zzzqq'); await sp.waitForTimeout(250); const s0=await sp.evaluate(()=>[document.querySelectorAll('.srch__c').length,document.querySelector('.srch__n').textContent]);
      await sp.fill('#srchIn','samba'); await sp.waitForTimeout(250); await sp.locator('.srch__c').first().click(); await sp.waitForTimeout(900);
      const s2=await sp.evaluate(()=>({srch:document.querySelector('.srch').hidden,pdp:!document.querySelector('#pdp').hidden,name:document.querySelector('.pdp__name').textContent}));
      ok('Recherche: tout le catalogue (marque, nom), message si rien, clic = fiche',s1.n>=20&&s1.all&&/Treffer/.test(s1.txt)&&s0[0]===0&&/Nichts gefunden/.test(s0[1])&&s2.srch&&s2.pdp&&/samba/i.test(s2.name),JSON.stringify([s1,s0,s2]).slice(0,400)); await sp.keyboard.press('Escape'); await sp.waitForTimeout(500);
      const pp=await sp.evaluate(()=>{const h=[...document.querySelectorAll('.feed__grid .post .ptag')].map(b=>b.dataset.h);return{n:document.querySelectorAll('.feed__grid .post').length,h:h.length,uniq:new Set(h).size,cat:[...document.querySelectorAll('.feed__grid .post__slide img')].filter(i=>!/img\/lb\//.test(i.getAttribute('src'))).length}});
      ok('15C Posts: 6 au plus, produits étiquetés sans doublon, aucune photo produit du catalogue',pp.n<=6&&pp.h===pp.uniq&&pp.cat===0,JSON.stringify(pp)); }
    { const amb=await sp.evaluate(()=>[...document.querySelectorAll('.reel')].map(r=>r.style.getPropertyValue('--amb'))); ok('Reels: ombre colorée tirée de chaque vidéo',amb.length===5&&amb.every(x=>/^rgba\(\d+,\d+,\d+,\.55\)$/.test(x))&&new Set(amb).size>=3,JSON.stringify(amb)); }
    // 6A : fiche « post ouvert », similaires de la même famille, panier
    for(const h of ['thug-club-basic-beanie-black','new-balance-740-ps-black-grey']){ await sp.goto('http://localhost:4173/#/p/'+h); await sp.waitForTimeout(900);
      const sm=await sp.evaluate(()=>({k:[...document.querySelectorAll('#pdp .pcard')].map(a=>a.dataset.kind),cols:getComputedStyle(document.querySelector('#pdp .pdp__cards')).gridTemplateColumns.split(' ').length,t:document.querySelector('#pdp .pdp__name').textContent}));
      ok('Fiche: similaires de la même catégorie, par multiples de 3 ('+h.split('-').slice(0,2).join(' ')+')',sm.k.length>=3&&sm.k.length%3===0&&new Set(sm.k).size===1&&sm.cols===3&&(h.includes('beanie')?sm.k[0]==='beanie':sm.k[0]==='sneakers'),JSON.stringify(sm).slice(0,200)); }
    const fp=await sp.evaluate(()=>{const c=document.querySelector('.pp').getBoundingClientRect(),m=document.querySelector('.pp__media').getBoundingClientRect(),s=document.querySelector('.pp__side').getBoundingClientRect();return{side:m.right<=s.left+1,who:document.querySelector('.pp__who b').textContent,follow:document.querySelector('.pp__follow').textContent,rows:[...document.querySelectorAll('.pc summary>span:nth-child(2) b')].map(x=>x.textContent),bar:document.querySelectorAll('.pp__bar .pb').length,dots:document.querySelectorAll('.ang__dots i').length,blur:getComputedStyle(document.querySelector('#pdp .pdp__bg')).filter,inV:c.top>=0&&c.bottom<=innerHeight}});
    ok('Fiche: post ouvert (média à gauche, colonne avec Folgen, lignes dépliables, actions, fond flou)',fp.side&&fp.who==='snstore.ch'&&fp.follow==='Folgen'&&fp.rows.join()==='Material,Passform,Versand'&&fp.bar===4&&fp.dots===5&&/blur/.test(fp.blur)&&fp.inV,JSON.stringify(fp));
    await sp.locator('#pdpSave').click(); const sv1=await sp.evaluate(()=>({t:document.querySelector('#pdpSave span').textContent,n:document.querySelector('#savedN').textContent}));
    ok('Fiche: « Gespeichert » relié à la liste du header',sv1.t==='Gespeichert'&&sv1.n==='1',JSON.stringify(sv1));
    await sp.locator('#pdp .sz:not(.is-out)').first().click(); await sp.locator('#pdpAdd').click(); await sp.waitForTimeout(2200);
    const c1=await sp.evaluate(()=>({open:!document.querySelector('#drawer').hidden,h:document.querySelector('.drawer__h').textContent,th:document.querySelector('.ci__th').getBoundingClientRect().width,more:[...document.querySelectorAll('.drawer__rounds .story')].map(a=>a.dataset.kind),tot:document.querySelector('#drawerTotal').textContent,pay:document.querySelector('.drawer__pay').getBoundingClientRect().width/document.querySelector('.drawer__panel').getBoundingClientRect().width}));
    ok('Panier: en-tête « Warenkorb (n) », miniature ronde 44 px, suggestions de la même catégorie, total, bouton pleine largeur',c1.open&&c1.h==='Warenkorb (1)'&&Math.round(c1.th)===44&&c1.more.length>=3&&new Set(c1.more).size===1&&/70/.test(c1.tot)&&c1.pay>.85,JSON.stringify(c1));
    await sp.locator('.ci__p').click(); await sp.waitForTimeout(1200); const c2=await sp.evaluate(()=>({h:document.querySelector('.drawer__h').textContent,tot:document.querySelector('#drawerTotal').textContent,n:document.querySelector('#cartN').textContent}));
    ok('Panier: quantité + met à jour le total',c2.h==='Warenkorb (2)'&&/140/.test(c2.tot)&&c2.n==='2',JSON.stringify(c2));
    const rb=await sp.locator('.ci__row').boundingBox(); await sp.mouse.move(rb.x+rb.width*.5,rb.y+rb.height/2); await sp.mouse.down(); await sp.mouse.move(rb.x+rb.width*.5-200,rb.y+rb.height/2,{steps:8}); await sp.mouse.up(); await sp.waitForTimeout(900);
    const c3=await sp.evaluate(()=>({empty:!!document.querySelector('.drawer__empty'),go:document.querySelector('.drawer__go')?.textContent,n:document.querySelector('#cartN').hidden}));
    ok('Panier: glisser vers la gauche supprime, panier vide avec « Entdecke Neuheiten »',c3.empty&&c3.go==='Entdecke Neuheiten'&&c3.n,JSON.stringify(c3));
    await sp.keyboard.press('Escape'); await sp.waitForTimeout(600);
    await sp.goto('http://localhost:4173/#/p/arach-ny-phobia-hoodie'); await sp.waitForTimeout(1500);
    await sp.close(); }
  const m=await b.newPage({viewport:{width:390,height:800},hasTouch:true,isMobile:true}); m.on('pageerror',e=>errs.push('M '+e));
  await m.goto('http://localhost:4173'); await m.waitForTimeout(3200);
  ok('Mobile: pas de débordement horizontal',await m.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),await m.evaluate(()=>document.documentElement.scrollWidth));
  await m.locator('#filItems li').nth(0).tap({force:true}); await m.waitForTimeout(1000); ok('Mobile: tap sur vêtement = mise en avant plein écran',(await m.locator('#fil.is-open #filAdd').count())===1); await m.locator('#filX').tap(); await m.waitForTimeout(600); await m.locator('.tabs button[data-h="#reels"]').tap(); await m.waitForTimeout(2600); ok('Mobile: onglet Reels mène aux reels et lance la vidéo',await m.evaluate(()=>{const r=document.querySelector('#reels').getBoundingClientRect(),v=document.querySelector('.reel__v');return Math.abs(r.top)<innerHeight*.3&&!v.paused}));
  const sm=await m.evaluate(()=>[...document.querySelectorAll('.card')].every(c=>c.getBoundingClientRect().width>0)); ok('Mobile: cartes visibles',sm);
  // reduced motion
  const r=await b.newPage({viewport:{width:1280,height:720}}); await r.emulateMedia({reducedMotion:'reduce'}); await r.goto('http://localhost:4173'); await r.waitForTimeout(1500);
  ok('Reduced-motion: contenu visible sans animation',(await r.locator('#filItems li').first().evaluate(e=>getComputedStyle(e).opacity))==='1');
  ok('Erreurs console / requêtes échouées',errs.length===0&&fails.length===0,JSON.stringify([...errs,...fails]));
  res.forEach(r=>console.log(r.join(' | '))); console.log(res.filter(r=>r[0]==='KO ').length+' échec(s)');
  await b.close();
})();
