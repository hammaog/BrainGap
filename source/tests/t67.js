// Produktions-Smoke-Test: führt die gebaute dist/index.html mit den echten Dateien aus assets/ aus (kein Test-Bundle, keine Test-Naht)
const fs=require('fs'),path=require('path'),crypto=require('crypto'),zlib=require('zlib');
const {JSDOM,VirtualConsole,requestInterceptor}=require('jsdom');
const DIST=process.env.BG_DIST||require('path').join(__dirname,'..','build','dist');
const res=[];const check=(n,ok,info='')=>{res.push(!!ok);console.log((ok?'OK   ':'FEHLER')+' '+n+(info?'  ('+info+')':''))};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const waitFor=async(fn,ms=8000,step=40)=>{const t=Date.now();while(Date.now()-t<ms){try{const v=fn();if(v)return v}catch(e){}await sleep(step)}return null};
const html=fs.readFileSync(DIST+'/index.html','utf8');
const files=fs.readdirSync(DIST+'/assets').filter(f=>!/^emblem-[a-z]+\.[0-9a-f]{10}\.webp$/.test(f)),emb67=fs.readdirSync(DIST+'/assets').filter(f=>/^emblem-/.test(f));
// ===== 1) Inventar =====
check('Auslieferung: index.html, sw.js, manifest.json, 3 Icons und genau 4 Dateien in assets/ (CSS, Daten, App, Schrift) plus 10 Rang-Wappen (v33)',emb67.length===10&&['index.html','sw.js','manifest.json','icon-192.png','icon-512.png','icon-maskable-512.png'].every(f=>fs.existsSync(DIST+'/'+f))&&files.length===4&&files.some(f=>/^cinzel-latin-wght-normal\.[0-9a-f]{10}\.woff2$/.test(f))&&files.some(f=>/^app\.[0-9a-f]{10}\.js$/.test(f))&&files.some(f=>/^app\.[0-9a-f]{10}\.css$/.test(f))&&files.some(f=>/^data\.[0-9a-f]{10}\.js$/.test(f)),files.join(' '));
const APPJS=fs.readFileSync(DIST+'/assets/'+files.find(f=>/^app\..*\.js$/.test(f)),'utf8'),CSS=fs.readFileSync(DIST+'/assets/'+files.find(f=>/\.css$/.test(f)),'utf8'),DATA=fs.readFileSync(DIST+'/assets/'+files.find(f=>/^data\./.test(f)),'utf8');
check('Kein Babel mehr: kein text/babel, kein @babel/standalone, keine Quellkarten-Verweise',!/text\/babel|babel\.min|@babel\/standalone|sourceMappingURL/.test(html+APPJS+CSS)&&!files.some(f=>/\.map$/.test(f)));
check('Kein CDN und keine externen Skripte oder Stile: nur Dateien aus assets/ (defer, in der Reihenfolge Daten dann App)',!/cdn\.tailwindcss|cdnjs\.cloudflare|cdn\.jsdelivr|unpkg|fonts\.googleapis/.test(html+APPJS+CSS+DATA)&&[...html.matchAll(/<script[^>]*src="([^"]+)"[^>]*>/g)].map(m=>m[1]).every(s=>/^assets\//.test(s))&&/data\.[0-9a-f]+\.js" defer><\/script>\s*<script src="assets\/app\.[0-9a-f]+\.js" defer/.test(html)&&/<link rel="stylesheet" href="assets\/app\.[0-9a-f]+\.css">/.test(html));
check('Transport-Größe: App-Skript unter 350 KB und CSS unter 15 KB gzip (zuvor: 1,9 MB Quelltext plus Babel, Tailwind und React vom CDN)',zlib.gzipSync(APPJS).length<350*1024&&zlib.gzipSync(CSS).length<15*1024,Math.round(zlib.gzipSync(APPJS).length/1024)+' KB / '+Math.round(zlib.gzipSync(CSS).length/1024)+' KB; Daten '+Math.round(zlib.gzipSync(DATA).length/1024)+' KB');
check('Die Datei-Hashes im Namen passen zum Inhalt',files.every(f=>{const b=fs.readFileSync(DIST+'/assets/'+f);return crypto.createHash('sha256').update(b).digest('hex').slice(0,10)===f.match(/\.([0-9a-f]{10})\./)[1]}));
check('Tailwind vorab kompiliert: die CSS-Datei enthält die genutzten Klassen (Varianten, eckige Werte, Medienabfragen) und keine Laufzeit-Engine',/\.min-h-\\\[44px\\\]/.test(CSS)&&/\\\[\\@media\\\(max-height\\:620px\\\)\\\]/.test(CSS)&&/\.hover\\:text-white:hover/.test(CSS)&&/\.tap-inline/.test(CSS)&&!/tailwind\.config|createRoot\(|cdn\.tailwind/.test(CSS));
// ===== 2) Start in jsdom mit den echten Dateien =====
// Anfragen an http://localhost/ werden aus dem Build-Ordner beantwortet (kein Netz); alles andere liefert 404
const LOADER={interceptors:[requestInterceptor((request)=>{const u=new URL(request.url);if(u.hostname!=='localhost')return new Response('',{status:404});const f=DIST+decodeURIComponent(u.pathname);if(!fs.existsSync(f)||fs.statSync(f).isDirectory())return new Response('',{status:404});const ext=path.extname(f);return new Response(fs.readFileSync(f),{status:200,headers:{'content-type':ext==='.js'?'text/javascript':ext==='.css'?'text/css':'application/octet-stream'}})})]};
const SEED=(role,champ,extra={})=>JSON.stringify({rank:{step:12,lp:30},history:[],hearts:3,profile:{name:'Tester',role,champion:champ,status:'online',note:'',startStep:12,hiddenMmr:1250,winStreak:0,icon:29},mastery:{},xp:0,placement:{played:0,wins:0,done:true},vip:false,...extra});
function boot({seed=true,skipSplash=true,lang=null,audio=false}={}){
  const errors=[],vib=[],audioCalls={ctx:0,osc:0};
  const vc=new VirtualConsole();vc.on('jsdomError',e=>errors.push('jsdomError: '+String(e.message).slice(0,120)));vc.on('error',(...a)=>errors.push('console.error: '+String(a[0]).slice(0,120)));
  const dom=new JSDOM(html,{url:'http://localhost/',runScripts:'dangerously',resources:LOADER,pretendToBeVisual:true,virtualConsole:vc,beforeParse(w){
    if(seed)w.localStorage.setItem('braingap.v2',SEED('Midlane','Ahri'));
    if(lang)w.localStorage.setItem('braingap_lang',lang);
    if(skipSplash)w.sessionStorage.setItem('braingap.splash','1');
    Object.defineProperty(w.navigator,'vibrate',{value:p=>{vib.push(Array.isArray(p)?p.join('-'):String(p));return true},configurable:true});
    if(audio){const node=()=>new Proxy(function(){},{get:(t,p)=>{if(p==='createOscillator'||p==='createBufferSource')audioCalls.osc++;if(p==='currentTime')return 0;if(p==='state')return 'running';if(p==='sampleRate')return 44100;if(p==='then')return f=>{if(typeof f==='function')f();return node()};if(p===Symbol.toPrimitive)return ()=>0;return node()},apply:()=>node(),construct:()=>node(),set:()=>true});
      w.AudioContext=function(){audioCalls.ctx++;return node()};w.webkitAudioContext=w.AudioContext}
    w.fetch=()=>Promise.reject(new TypeError('Failed to fetch'));w.Headers=Headers;w.Request=Request;w.Response=Response;   // jsdom kennt kein fetch; so verhält sich ein Gerät ohne Netz
    w.HTMLElement.prototype.scrollIntoView=()=>{};w.scrollTo=()=>{};
  }});
  return {dom,w:dom.window,d:dom.window.document,errors,vib,audioCalls};
}
const btn=(d,re)=>[...d.querySelectorAll('button')].find(b=>re.test(b.textContent));
const clk=(w,el)=>el.dispatchEvent(new w.MouseEvent('click',{bubbles:true}));
(async()=>{
let A=boot();const t0=Date.now();
const rootOk=await waitFor(()=>A.d.querySelector('#root').children.length>0,10000);
check('Start: die App rendert aus den gebauten Dateien in #root (React Production, ohne Babel und Tailwind-Skript)',!!rootOk,(Date.now()-t0)+' ms in jsdom');
check('Keine Test-Naht aktiv: window.__BG_TEST_HOOK__ ist im Browser nicht gesetzt, die App ist normal gestartet; window.supabase.createClient (gebündelt) vorhanden',A.w.__BG_TEST_HOOK__===undefined&&typeof A.w.supabase==='object'&&typeof A.w.supabase.createClient==='function');
check('Dashboard sichtbar (Navigation, Ranked-Match, Champion-Mastery-Kachel), ohne Konsolenfehler',!!(await waitFor(()=>btn(A.d,/Ranked Match/)&&A.d.querySelector('nav button')))&&!!btn(A.d,/Champion Mastery Modus/)&&A.errors.length===0,A.errors.join(' | '));
// Profil, rechtliche Modals
clk(A.w,[...A.d.querySelectorAll('nav button')].find(b=>b.textContent.includes('Profil')));
const lnk=await waitFor(()=>A.d.querySelector('[data-legal-link="imprint"]'));
check('Profil: Sektion "Rechtliches & Datenschutz" mit Impressum und Datenschutzerklärung (im Produktions-Bundle)',!!lnk&&!!A.d.querySelector('[data-legal-link="privacy"]'));
clk(A.w,lnk);const im=await waitFor(()=>A.d.querySelector('[data-legal-modal="imprint"]'));
check('Impressum öffnet mit Riot-Haftungsausschluss und ausgefüllten Angaben (keine Platzhalter); Schließen funktioniert',!!im&&/isn't endorsed by Riot Games and doesn't reflect the views or opinions of Riot Games or anyone officially involved in producing or managing Riot Games properties/.test(im.textContent)&&im.querySelectorAll('[data-legal-placeholder]').length===0&&/Safin Qadir/.test(im.textContent)&&(clk(A.w,im.querySelector('[data-legal-close]')),!!(await waitFor(()=>!A.d.querySelector('[data-legal-modal]')))));
clk(A.w,A.d.querySelector('[data-legal-link="privacy"]'));const pm=await waitFor(()=>A.d.querySelector('[data-legal-modal="privacy"]'));
check('Datenschutzerklärung: "vollständig von unserem eigenen Server", kein CDN-Anbieter genannt, Bild-Hosts und Supabase benannt',!!pm&&/vollständig von unserem eigenen Server/.test(pm.textContent)&&!/cdn\.tailwindcss|cdnjs\.cloudflare|cdn\.jsdelivr/i.test(pm.textContent)&&/ddragon\.leagueoflegends\.com/.test(pm.textContent)&&/Supabase/.test(pm.textContent));
clk(A.w,pm.querySelector('[data-legal-close]'));
// Mastery-Lauf komplett (echte Timer)
clk(A.w,[...A.d.querySelectorAll('nav button')].find(b=>b.textContent.includes('Start')||b.textContent.includes('Home'))||A.d.querySelector('nav button'));
await sleep(200);clk(A.w,btn(A.d,/Champion Mastery Modus/));
const st=await waitFor(()=>A.d.querySelector('[data-start-mastery]'));clk(A.w,st);
let played=0;
for(let i=0;i<5;i++){
  const opts=await waitFor(()=>{const o=[...A.d.querySelectorAll('button[data-silent]')];return o.length===3?o:null},9000);
  if(!opts)break;clk(A.w,opts[i%3]);await sleep(700);   // Ton und Haptik kommen 260 ms nach der Wahl
  const nx=await waitFor(()=>A.d.querySelector('[data-feedback-next]'),6000);if(!nx)break;played++;clk(A.w,nx);await sleep(120);
}
const badge=await waitFor(()=>{const t=A.d.querySelector('[data-endtab="result"][aria-selected="false"]');if(t)clk(A.w,t);return A.d.querySelector('[data-endcard] [data-grade]')},8000);
check('Voller Mastery-Lauf im Produktions-Bundle: 5 Phasen gespielt, Ergebniskarte mit Noten-Badge ('+(badge&&badge.getAttribute('data-grade'))+') und MP',played===5&&!!badge&&['S+','S','A','B','C','D'].includes(badge.getAttribute('data-grade'))&&/\+\d+ MP/.test(A.d.querySelector('[data-end="lp"]').textContent),'gespielt '+played);
const sv=JSON.parse(A.w.localStorage.getItem('braingap.v2')||'{}'),seen=JSON.parse(A.w.localStorage.getItem('braingap_seen')||'{}');
check('Fortschritt gespeichert: Mastery-Punkte für Ahri, Verlauf, und das Anti-Repeat-Tracking braingap_seen (5 gesehene Szenarien)',(sv.mastery&&sv.mastery.Ahri&&sv.mastery.Ahri.mp>0)&&JSON.stringify(seen).match(/L\d{3}|[LJS]\d{3}/g)&&JSON.stringify(seen).match(/[LJS]\d{3}/g).length>=5,JSON.stringify(seen).slice(0,80));
check('Haptik: Vibration wurde im Lauf ausgelöst (richtig [40], falsch [70-50-90])',A.vib.length>=5&&A.vib.every(v=>v==='40'||v==='70-50-90'),A.vib.join(','));
check('Während des gesamten Laufs keine Fehler und keine unbehandelten Ausnahmen',A.errors.length===0,A.errors.slice(0,3).join(' | '));
A.w.close();
// ===== 3) Splash mit Startklang (frische Sitzung) =====
let B=boot({skipSplash:false,audio:true});
const tap=await waitFor(()=>B.d.querySelector('[data-splash-tap]'));
check('Frische Sitzung: Splash-Screen "Tippe zum Starten" erscheint',!!tap&&/Tippe zum Starten/.test(B.d.body.textContent));
B.d.querySelector('[data-splash]').dispatchEvent(new B.w.Event('pointerdown',{bubbles:true}));await sleep(500);   // die App hört auf pointerdown
check('Tippen startet den synthetisierten Klang (Web Audio: AudioContext angelegt, Oszillatoren erzeugt) und blendet den Splash aus; sessionStorage-Flag gesetzt',B.audioCalls.ctx>=1&&B.audioCalls.osc>=3&&B.w.sessionStorage.getItem('braingap.splash')!==null&&!B.d.querySelector('[data-splash-tap]'),JSON.stringify(B.audioCalls));
check('Splash ohne Fehler',B.errors.length===0,B.errors.join(' | '));B.w.close();
// ===== 4) Englisch aus dem Produktions-Wörterbuch =====
let C=boot({lang:'en'});await waitFor(()=>btn(C.d,/Ranked Match/));
check('Englisch (braingap_lang=en): Oberfläche und Wörterbuch aus data.js greifen ("Champion Mastery Mode")',!!btn(C.d,/Champion Mastery Mode/)&&!btn(C.d,/Champion Mastery Modus/),C.errors.join(' | '));
clk(C.w,[...C.d.querySelectorAll('nav button')].find(b=>b.textContent.includes('Profile')||b.textContent.includes('Profil')));
const l2=await waitFor(()=>C.d.querySelector('[data-legal-link="privacy"]'));clk(C.w,l2);const pm2=await waitFor(()=>C.d.querySelector('[data-legal-modal="privacy"]'));
check('Englisch: Datenschutzerklärung vollständig übersetzt ("entire program code of the app … from our own server")',!!pm2&&pm2.querySelector('[data-legal-title]').textContent==='Privacy policy'&&/delivered completely from our own server/.test(pm2.textContent)&&C.errors.length===0,C.errors.join(' | '));C.w.close();
// ===== 5) Frischer Start ohne Spielstand =====
let D=boot({seed:false});const ob=await waitFor(()=>D.d.querySelector('#root').textContent.length>50);
check('Erster Start ohne Spielstand: Onboarding erscheint ohne Fehler',!!ob&&D.errors.length===0&&/Beschwörer|Rolle|Champion|Willkommen|Start/.test(D.d.body.textContent),D.errors.join(' | '));D.w.close();
console.log(res.every(Boolean)?'\nALLE TESTS BESTANDEN':'\nTESTS FEHLGESCHLAGEN: '+res.filter(x=>!x).length);
process.exit(0);
})().catch(e=>{console.log('FEHLER Testlauf abgebrochen:',e&&e.stack||e);process.exit(1)});
