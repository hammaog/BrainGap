// Mountet die echte Scenario-Komponente in jsdom mit gefälschter Uhr und testet das Timer-Verhalten
const fs=require('fs');
const file=process.argv[2];
const {JSDOM}=require('jsdom');
const dom=new JSDOM('<!doctype html><div id="root"></div>',{url:'http://localhost/',pretendToBeVisual:true});
global.window=dom.window;global.document=dom.window.document;global.localStorage=dom.window.localStorage;
global.IS_REACT_ACT_ENVIRONMENT=true;
const FakeTimers=require('@sinonjs/fake-timers');
const clock=FakeTimers.install({toFake:['setTimeout','clearTimeout','setInterval','clearInterval','performance','Date']});
const React=require('react');const {createRoot}=require('react-dom/client');const {act}=require('react-dom/test-utils');
const html=fs.readFileSync(file,'utf8');
const BGDIR=process.env.BG_TEST_DIR||require('path').join(__dirname,'..','build','dist-test');if(process.env.BG_COLLECT_CLASSES){const __S=new Set(),__O=React.createElement;React.createElement=function(t,p){if(p&&typeof p.className==='string')__S.add(p.className);return __O.apply(this,arguments)};process.on('exit',()=>{try{const __D=require('path').join(require('os').tmpdir(),'bgcls');require('fs').mkdirSync(__D,{recursive:true});require('fs').writeFileSync(require('path').join(__D,process.pid+'.json'),JSON.stringify([...__S]))}catch(e){}})}
let __bgapi;window.__BG_TEST_HOOK__=o=>{__bgapi=o};new Function('require','window','document','localStorage',fs.readFileSync(BGDIR+'/app.js','utf8'))(require,window,document,localStorage);delete window.__BG_TEST_HOOK__;const api=__bgapi;
const mount=(id,extra={})=>{const c=document.createElement('div');document.body.appendChild(c);const root=createRoot(c);
 const sc=api.getScenario(id);
 act(()=>{root.render(React.createElement(api.Scenario,{scenario:sc,practice:false,tag:'Test',momentum:null,timeCap:null,format:'match',stage:0,stages:5,record:{c:0,w:0},onNext(){},onAbort(){},...extra}))});
 return {c,root,sc};};
const secs=c=>{const d=[...c.querySelectorAll('div')].find(x=>x.children.length===0&&/^\d+s$/.test(x.textContent.trim()));return d?parseInt(d.textContent):null};
const tick=ms=>act(()=>{clock.tick(ms)});
const tickSec=n=>{for(let i=0;i<n;i++)tick(1000)};
const click=el=>act(()=>{el.dispatchEvent(new window.MouseEvent('click',{bubbles:true}))});
const byLabel=(c,l)=>c.querySelector(`[aria-label="${l}"]`);
const byText=(c,t)=>[...c.querySelectorAll('button')].find(b=>b.textContent.trim()===t);
const res=[];const check=(n,ok,info='')=>{res.push(ok);console.log((ok?'OK   ':'FEHLER')+' '+n+(info?'  ('+info+')':''))};


const XL='http://www.w3.org/1999/xlink';
// Timer einmal im "Burst"-Stil: ein großer Zeitsprung muss genauso exakt sein wie Einzelsekunden
{const {c}=mount('top_bronze_01');const s0=secs(c);act(()=>{clock.tick(5000)});check('Intervall-Timer: 5 s am Stück = 5 Sekunden',secs(c)===s0-5,`${s0} -> ${secs(c)}`);
 click(byLabel(c,'Minimap vergrößern'));act(()=>{clock.tick(300000)});check('5 Minuten bei offener Karte: kein Tick',secs(c)===s0-5,`${secs(c)}`);
 click(byLabel(c,'Karte schließen'));act(()=>{clock.tick(2000)});check('danach läuft es weiter',secs(c)===s0-7,`${secs(c)}`);}
// Antwort während Karte geschlossen stoppt den Timer sofort
{const {c}=mount('top_bronze_01');const b=[...c.querySelectorAll('button')].find(x=>/^A:/.test(x.textContent.trim())||x.textContent.trim().startsWith('A'));
 act(()=>{b&&b.dispatchEvent(new window.MouseEvent('click',{bubbles:true}))});const s1=secs(c);act(()=>{clock.tick(20000)});check('Nach der Antwort kein Weiterlaufen',secs(c)===s1&&!c.textContent.includes('Keine Entscheidung'),`${s1} -> ${secs(c)}`);}
// ---- Porträts als SVG-Image
const names=[['Lee Sin','LeeSin'],["Kai'Sa",'Kaisa'],["Kha'Zix",'Khazix'],['Jarvan IV','JarvanIV'],['Dr. Mundo','DrMundo'],['Wukong','MonkeyKing'],['yasuo','Yasuo'],["Cho'Gath",'Chogath'],["Vel'Koz",'Velkoz'],['LeBlanc','Leblanc'],["Rek'Sai",'RekSai'],['Nunu & Willump','Nunu'],['Renata Glasc','Renata'],["K'Sante",'KSante'],["Bel'Veth",'Belveth'],['Miss Fortune','MissFortune'],['Thresh','Thresh']];
const bad=names.filter(([a,b])=>api.ddName(a)!==b);check('Namen-Normalizer ('+names.length+' Fälle)',bad.length===0,bad.map(x=>x[0]+'→'+api.ddName(x[0])).join(', '));
const sc=api.getScenario('top_smaragd_02');const {c:c2}=mount('top_smaragd_02');
const imgs=[...c2.querySelectorAll('svg image')].filter(i=>i.getAttribute('width')!=='100%');
const expected=sc.markers.filter(m=>(m.type==='hero'||m.type==='enemy')&&!m.isPlayer).length;
check('SVG-Porträts für alle Hero/Enemy-Marker ('+expected+')',imgs.length===expected,`${imgs.length} <image>`);
const i0=imgs[0];console.log('   Beispiel:',i0.getAttribute('href'));
check('href gesetzt',imgs.every(i=>/ddragon\.leagueoflegends\.com\/cdn\/14\.20\.1\/img\/champion\/[A-Za-z]+\.png$/.test(i.getAttribute('href'))));
check('xlink:href gesetzt (gleiche URL)',imgs.every(i=>i.getAttributeNS(XL,'href')===i.getAttribute('href')));
check('clip-path auf <image> mit vorhandenem clipPath',imgs.every(i=>{const m=(i.getAttribute('clip-path')||'').match(/url\(#([^)]+)\)/);return m&&c2.querySelector('#'+m[1]+' circle')}));
const ids=[...c2.querySelectorAll('clipPath')].map(x=>x.id);check('clipPath-IDs eindeutig',new Set(ids).size===ids.length,ids.join(','));
// Fallback erst bei echtem Fehler
const before=[...c2.querySelectorAll('svg image')].filter(i=>i.getAttribute('width')!=='100%').length;
act(()=>{imgs[0].dispatchEvent(new window.Event('error'))});
const after=[...c2.querySelectorAll('svg image')].filter(i=>i.getAttribute('width')!=='100%').length;
check('onError entfernt nur das fehlerhafte Bild (Fallback-Buchstabe bleibt sichtbar)',after===before-1,`${before} -> ${after}`);
check('Fallback-Buchstabe vorhanden',[...c2.querySelectorAll('svg text')].some(t=>/^[A-Z]$/.test(t.textContent.trim())));
// Vorschau und Modal gleichzeitig: IDs bleiben eindeutig
click(byLabel(c2,'Minimap vergrößern'));
const ids2=[...c2.querySelectorAll('clipPath')].map(x=>x.id);check('Vorschau + Großansicht: clipPath-IDs weiter eindeutig',new Set(ids2).size===ids2.length,ids2.length+' IDs');
check('Großansicht zeigt Beschriftungen unter den Porträts',[...c2.querySelectorAll('svg text')].some(t=>/Renekton/.test(t.textContent)));
// Datencheck: jeder Marker hat konkreten Champion
let miss=0,dupe=0,self=0,total=0;
for(const r of api.RUNS){const seen=new Set();for(const m of r.markers){if((m.type!=='hero'&&m.type!=='enemy')||m.isPlayer)continue;total++;if(!m.champion){miss++;continue}
 if(seen.has(m.champion))dupe++;seen.add(m.champion);if(m.champion.toLowerCase()===r.champion.toLowerCase())self++;}}
check('Alle '+total+' Verbündeten/Gegner-Marker haben ein champion-Feld',miss===0,miss+' fehlen');
check('Kein Champion doppelt in einem Szenario',dupe===0,dupe+' Doppelte');
check('Kein Marker zeigt den eigenen Champion als Fremden',self===0,self+' Treffer');
// Mastery-Variante: gleicher Champion wie ein Marker -> Fallback statt Doppel-Porträt
const ad=api.masteryScenarios('Darius','Toplane');const clash=ad.flatMap(s=>s.markers).filter(m=>m.champion&&m.champion.toLowerCase()==='darius').length;
check('Adaptiert mit Champion Darius: kein zweites Darius-Porträt',clash===0,clash+' Treffer');
console.log(res.every(Boolean)?'\nALLE TESTS BESTANDEN':'\nTESTS FEHLGESCHLAGEN: '+res.filter(x=>!x).length);
