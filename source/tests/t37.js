const fs=require('fs'),vm=require('vm'),path=require('path');
const BGV=process.env.BG_EXPECT_VERSION||JSON.parse(require('fs').readFileSync(require('path').join(__dirname,'..','build','build-info.json'),'utf8')).version;
const dir=process.env.BG_DIST||require('path').join(__dirname,'..','build','dist'),SW=fs.readFileSync(dir+'/sw.js','utf8'),HTML=fs.readFileSync(dir+'/index.html','utf8');const crypto=require('crypto');
const BASE='https://braingap.example';
const res=[];const check=(n,ok,info='')=>{res.push(!!ok);console.log((ok?'OK   ':'FEHLER')+' '+n+(info?'  ('+info+')':''))};
const unhandled=[];process.on('unhandledRejection',e=>unhandled.push(e));
function makeCaches(){const store=new Map();
 const norm=(r,ign)=>{const u=new URL(typeof r==='string'?r:r.url,BASE);if(ign)u.search='';return u.href};
 const mk=name=>{const m=store.get(name);return{async put(r,rs){m.set(norm(r),rs)},async match(r,o={}){const k=norm(r,o.ignoreSearch);for(const [kk,v] of m){if(norm(kk,!!o.ignoreSearch)===k)return v.clone?v.clone():v}return undefined},async keys(){return[...m.keys()]}}};
 return{store,async open(n){if(!store.has(n))store.set(n,new Map());return mk(n)},async keys(){return[...store.keys()]},async delete(n){return store.delete(n)}};}
function boot(scope){const L={},caches=makeCaches(),calls=[],timers=[];
 const ctx={caches,Response,Headers,URL,AbortController,console,Promise,
  Request:class extends Request{constructor(u,o){super(typeof u==='string'?new URL(u,BASE).href:u,o)}},
  fetch:(...a)=>ctx.__fetch(...a),setTimeout:(f,ms)=>{timers.push({f,ms});return timers.length},clearTimeout:()=>{}};
 ctx.self={location:{origin:BASE},addEventListener:(t,f)=>{L[t]=f},skipWaiting:()=>{calls.push('skipWaiting');return Promise.resolve()},clients:{claim:()=>{calls.push('claim');return Promise.resolve()}},registration:scope?{scope}:{}};
 vm.createContext(ctx);vm.runInContext(SW,ctx);
 const net={},log=[];
 ctx.__fetch=async(req,init)=>{const url=typeof req==='string'?req:req.url;log.push(url);const h=net[url];if(!h)throw new TypeError('offline: '+url);return h(req,init)};
 return{L,caches,calls,timers,ctx,net,log};}
const ok=(body='x',o={})=>()=>new Response(body,{status:200,...o});
async function install(env){const p=[];env.L.install({waitUntil:x=>p.push(x)});await Promise.all(p)}
async function activate(env){const p=[];env.L.activate({waitUntil:x=>p.push(x)});await Promise.all(p)}
async function fire(env,req){let r=null;const bg=[];const ev={request:req,respondWith:p=>{r=Promise.resolve(p)},waitUntil:p=>bg.push(Promise.resolve(p).catch(()=>{}))};env.L.fetch(ev);const out=r?await r:null;await Promise.all(bg);return{res:out,handled:!!r}}
const rq=(url,o={})=>({url:new URL(url,BASE).href,method:'GET',mode:'cors',...o,headers:new Headers(o.headers||{})});
const nav=u=>rq(u,{mode:'navigate'});
const lib=n=>vm.runInContext(n,boot().ctx);
(async()=>{
const e0=boot();const rd=n=>vm.runInContext(n,e0.ctx);
const VERSION=rd('VERSION'),PAGE=rd('PAGE_ASSETS'),ICONS=rd('ICON_ASSETS'),BUILD=rd('BUILD_ASSETS');
const abs=u=>new URL(u,BASE+'/').href;
// ===== Konsistenz mit der gebauten index.html =====
const refs=[...HTML.matchAll(/(?:src|href)="(assets\/[^"]+)"/g)].map(m=>m[1]);
check('VERSION = aktuelle Build-Version und Cache-Namen tragen die VERSION',VERSION===BGV&&rd('CORE_CACHE')==='braingap-core-'+BGV&&rd('ASSET_CACHE')==='braingap-assets-'+BGV);
const EMB=[...BUILD].filter(a=>/^assets\/emblem-[a-z]+\.[0-9a-f]{10}\.webp$/.test(a));
check('BUILD_ASSETS = die 4 Dateien der index.html (CSS, Daten, App-Skript, Schrift) plus die 10 selbst gehosteten Rang-Wappen (v33)',JSON.stringify([...BUILD].filter(a=>!EMB.includes(a)).sort())===JSON.stringify([...refs].sort())&&refs.length===4&&EMB.length===10&&BUILD.length===14,BUILD.join(' | '));
check('Alle Build-Dateien existieren und der Hash im Dateinamen passt zum Inhalt (Cache-Busting stimmt)',BUILD.every(f=>{const b=fs.readFileSync(dir+'/'+f);const m=f.match(/\.([0-9a-f]{10})\.\w+$/);return m&&crypto.createHash('sha256').update(b).digest('hex').slice(0,10)===m[1]}));
const man=JSON.parse(fs.readFileSync(dir+'/manifest.json','utf8'));
check('Seite, Manifest und alle Manifest-Icons liegen im Build und sind in PAGE_ASSETS/ICON_ASSETS enthalten',[...man.icons.map(i=>i.src.replace(/^\//,''))].every(u=>ICONS.includes(u)&&fs.existsSync(dir+'/'+u))&&PAGE.includes('index.html')&&PAGE.includes('manifest.json')&&PAGE.includes('./')&&fs.existsSync(dir+'/index.html'));
check('Keine externen Skripte mehr: kein CDN im Service Worker und keine https-Skripte oder -Stile in der index.html',!/https?:\/\/(cdn|unpkg|fonts)/.test(SW)&&!/(?:src|href)="https?:/.test(HTML.replace(/<link rel="[^"]*(?:manifest|icon)[^>]*>/g,'')));
// ===== Install =====
const seedNet=(env,missing=[])=>{for(const u of [...PAGE,...ICONS,...BUILD]){if(missing.includes(u))continue;env.net[abs(u)]=ok('body:'+u)}};
let env=boot();seedNet(env);await install(env);
const coreK=(await (await env.caches.open('braingap-core-'+BGV)).keys()).length,assetK=(await (await env.caches.open('braingap-assets-'+BGV)).keys()).length;
check('Install: Seite, Manifest und 3 Icons ('+coreK+') im Core-Cache, alle 14 Build-Dateien (4 + 10 Wappen) im Asset-Cache ('+assetK+'), skipWaiting',coreK===PAGE.length+ICONS.length&&assetK===14&&env.calls.includes('skipWaiting'));
env=boot();seedNet(env,['assets/'+BUILD[0].split('/')[1]]);env.net[abs(BUILD[0])]=()=>new Response('weg',{status:404});
let threw=false;try{await install(env)}catch(e){threw=true}
check('Strikt: fehlt eine Build-Datei (404), schlägt die Installation fehl, skipWaiting wird NICHT aufgerufen (kein halber Cache, der alte Stand bleibt aktiv)',threw&&!env.calls.includes('skipWaiting'));
env=boot();seedNet(env,[ICONS[1]]);env.net[abs(ICONS[1])]=()=>new Response('weg',{status:404});threw=false;try{await install(env)}catch(e){threw=true}
check('Ein fehlendes Icon (404) verhindert die Installation nicht (Best effort), Fehlerantworten werden nicht gecacht',!threw&&env.calls.includes('skipWaiting')&&(await (await env.caches.open('braingap-core-'+BGV)).keys()).length===PAGE.length+ICONS.length-1);
env=boot();threw=false;try{await install(env)}catch(e){threw=true}
check('Install komplett offline: schlägt fehl und aktiviert nichts (alter Service Worker bleibt)',threw&&!env.calls.includes('skipWaiting'));
env=boot();seedNet(env);env.net[abs(BUILD[2])]=(req,init)=>new Promise((_,rej)=>{init.signal.addEventListener('abort',()=>rej(new Error('abort')))});
{const p=[];env.L.install({waitUntil:x=>p.push(x.catch(()=>'abgebrochen'))});await new Promise(s=>setImmediate(s));const tm=env.timers.filter(x=>x.ms===15000);tm.forEach(x=>x.f());const r=await Promise.all(p);
 check('Hängende Datei: nach 15 Sekunden wird abgebrochen, die Installation scheitert sauber ('+tm.length+' Zeitlimits)',tm.length===PAGE.length+BUILD.length&&r[0]==='abgebrochen'&&!env.calls.includes('skipWaiting'))}
// ===== Activate =====
env=boot();for(const n of ['braingap-core-v21','braingap-libs-v21','braingap-assets-v21','other-app-cache','braingap-core-'+BGV,'braingap-assets-'+BGV])await env.caches.open(n);
await activate(env);const ks=await env.caches.keys();
check('Activate: alle alten BrainGap-Caches (v21, auch libs) werden gelöscht, aktuelle und fremde Caches bleiben, clients.claim',JSON.stringify(ks.sort())===JSON.stringify(['braingap-assets-'+BGV,'braingap-core-'+BGV,'other-app-cache'])&&env.calls.includes('claim'));
// ===== Was NICHT abgefangen wird =====
env=boot();const pass=async req=>!(await fire(env,req)).handled;
const passes=await Promise.all([pass(rq('/x',{method:'POST'})),pass(rq('https://lpumfwuaururbzabqldx.supabase.co/rest/v1/profiles?select=*')),pass(rq('https://lpumfwuaururbzabqldx.supabase.co/auth/v1/token?grant_type=password',{method:'POST'})),pass(rq('https://ddragon.leagueoflegends.com/cdn/14.20.1/img/champion/Lux.png')),pass(rq('https://raw.communitydragon.org/latest/x.png')),pass(rq('/sw.js')),pass(rq('/assets/'+BUILD[2].split('/')[1],{headers:{range:'bytes=0-9'}})),pass(rq('chrome-extension://abc/x.js'))]);
check('Nicht abgefangen: POST, Supabase (Daten und Login), Data Dragon, CommunityDragon, sw.js, Range-Anfragen, fremde Protokolle',passes.every(Boolean),JSON.stringify(passes));
check('Ehemalige CDN-Skripte werden nicht mehr behandelt (Tailwind, React, Babel, Supabase-SDK)',(await Promise.all(['https://cdn.tailwindcss.com','https://cdnjs.cloudflare.com/ajax/libs/react/18.2.0/umd/react.production.min.js','https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2'].map(u=>pass(rq(u))))).every(Boolean));
// ===== Seite: Network-First =====
env=boot();seedNet(env);await install(env);env.log.length=0;env.net[abs('index.html')]=ok('NEU');env.net[abs('./')]=ok('NEU');
let x=await fire(env,nav('/'));let t=await x.res.text();
check('Navigation online: frische Seite vom Netz, und der Cache wird für "/" und "/index.html" aktualisiert',x.handled&&t==='NEU'&&(await (await env.caches.open('braingap-core-'+BGV)).match(abs('index.html')).then(r=>r.text()))==='NEU');
delete env.net[abs('index.html')];delete env.net[abs('./')];
x=await fire(env,nav('/'));t=await x.res.text();
check('Navigation offline: der zuletzt gespeicherte Stand erscheint (Sofortstart ohne Netz)',x.res.status===200&&t==='NEU');
env.net[abs('./')]=()=>new Response('kaputt',{status:503});x=await fire(env,nav('/index.html'));t=await x.res.text();
check('Serverfehler (503) bei der Navigation: statt der Fehlerseite kommt der gespeicherte Stand',t==='NEU');
env=boot();x=await fire(env,nav('/'));t=await x.res.text();
check('Weder Netz noch Cache: kleine Offline-Seite (503) mit verständlichem Text',x.res.status===503&&/Du bist offline/.test(t));
// ===== Build-Dateien: Cache-First =====
env=boot();seedNet(env);await install(env);env.log.length=0;
const rs=await Promise.all(BUILD.map(async f=>{const r=await fire(env,rq('/'+f));return {t:await r.res.text(),h:r.handled}}));
check('Gehashte Build-Dateien kommen aus dem Cache, ohne das Netz zu berühren (Cache-First), auch offline',rs.every((r,i)=>r.h&&r.t==='body:'+BUILD[i])&&env.log.length===0);
env=boot();env.net[abs(BUILD[2])]=ok('vom Netz');x=await fire(env,rq('/'+BUILD[2]));t=await x.res.text();
check('Fehlt eine Build-Datei im Cache, wird sie geholt und gespeichert; beim zweiten Mal kommt sie ohne Netz',t==='vom Netz'&&(delete env.net[abs(BUILD[2])],(await (await fire(env,rq('/'+BUILD[2]))).res.text())==='vom Netz'));
// ===== Eigene Dateien: Stale-While-Revalidate =====
env=boot();seedNet(env);await install(env);env.log.length=0;env.net[abs('manifest.json')]=ok('neu');
x=await fire(env,rq('/manifest.json'));t=await x.res.text();
check('Manifest und Icons: sofort aus dem Cache, im Hintergrund aktualisiert (nächster Aufruf liefert den neuen Stand)',t==='body:manifest.json'&&(await (await fire(env,rq('/manifest.json'))).res.text())==='neu');
// ===== Offline-Gesamtstart =====
env=boot();seedNet(env);await install(env);await activate(env);env.net={};env.log.length=0;
const page=await fire(env,nav('/'));const assetsOff=await Promise.all(BUILD.map(f=>fire(env,rq('/'+f))));
check('Offline-Start (nach dem ersten Besuch, ganz ohne Netz): Seite und alle 3 Build-Dateien werden aus dem Cache geliefert, keine Netzanfrage',page.res.status===200&&assetsOff.every(a=>a.res.status===200)&&env.log.filter(u=>!/assets|index|braingap\.example\/$/.test(u)).length===0);
// ===== Unterverzeichnis (z. B. GitHub Pages unter /repo/) =====
env=boot('https://braingap.example/repo/');const need=[...PAGE,...ICONS,...BUILD].map(u=>new URL(u,'https://braingap.example/repo/').href);for(const u of need)env.net[u]=ok('b');
await install(env);
check('Scope-sicher: bei Betrieb unter /repo/ werden alle Dateien unter diesem Pfad geholt (kein Zugriff auf die Domain-Wurzel)',need.every(u=>env.log.includes(u))&&env.log.every(u=>u.startsWith('https://braingap.example/repo/')),env.log.slice(0,2).join(' '));
check('Keine unbehandelten Promise-Fehler im Service Worker',unhandled.length===0,String(unhandled.length));
console.log(res.every(Boolean)?'\nALLE TESTS BESTANDEN':'\nTESTS FEHLGESCHLAGEN: '+res.filter(x=>!x).length);
})();
