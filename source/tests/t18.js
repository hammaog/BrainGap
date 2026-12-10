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


const LS=window.localStorage;
const setVal=(el,v)=>{const set=Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype,'value').set;act(()=>{set.call(el,v);el.dispatchEvent(new window.Event('input',{bubbles:true}))})};
const mountEl=(el)=>{const c=document.createElement('div');document.body.appendChild(c);const r=createRoot(c);act(()=>{r.render(el)});return {c,r,txt:()=>c.textContent,btn:t=>[...c.querySelectorAll('button')].find(b=>b.textContent.trim().startsWith(t)),unmount:()=>{act(()=>r.unmount());c.remove()}}};
const submit=(m)=>click(m.btn('Account erstellen')||m.btn('Mit Standardwerten'));
const saved=()=>JSON.parse(LS.getItem('braingap.v2')||'null');
const errs=[];const origErr=console.error;console.error=(...a)=>{errs.push(a.map(String).join(' '))};
const fresh=()=>{LS.clear()};


document.addEventListener('submit',e=>{e.stopImmediatePropagation()},true);
const cards=m=>[...m.c.querySelectorAll('[data-champ-grid] button[data-champ]')];
const tabs=m=>[...m.c.querySelectorAll('[aria-label="Rollen-Filter"] [role="tab"]')];
const toggle=m=>[...m.c.querySelectorAll('button')].find(b=>/Champion (wechseln|wählen)|Schließen/.test(b.textContent));
const banner=m=>m.c.querySelector('[aria-live="polite"]').textContent;
// ===== 1) Kompaktes, ausklappbares Banner =====
LS.clear();let m=mountEl(React.createElement(api.App));
check('Eingeklappt: kein Panel, keine Kacheln, kein Suchfeld',!m.c.querySelector('#champ-panel')&&cards(m).length===0&&!m.c.querySelector('#champ'));
check('Banner ohne Auswahl: "Kein Main gewählt" + Button "Champion wählen ▾"',banner(m).includes('Kein Main gewählt')&&toggle(m).textContent==='Champion wählen ▾'&&toggle(m).getAttribute('aria-expanded')==='false');
click(toggle(m));
check('Klick öffnet das Panel (aria-expanded, 6 Filter-Tabs mit Beschriftung "Nach Rolle filtern", Suchfeld; die Main-Rolle-Chips liegen getrennt unter dem Raster)',!!m.c.querySelector('#champ-panel')&&toggle(m).getAttribute('aria-expanded')==='true'&&tabs(m).length===6&&!!m.c.querySelector('#champ')&&m.txt().includes('Champion suchen oder eintippen')&&m.txt().includes('Nach Rolle filtern')&&m.txt().includes('Main-Rolle')&&!!(m.c.querySelector('[data-champ-grid]').compareDocumentPosition(m.c.querySelector('[data-own-role]'))&4));
check('Ein einziges Raster mit allen 171 Champions: runde Avatare (w-12) mit Kurznamen, 4 Spalten, keine großen Karten',cards(m).length===171&&!!m.c.querySelector('.grid-cols-4')&&cards(m).every(b=>!!b.querySelector('span.w-12.h-12.rounded-full')&&b.textContent.startsWith(b.getAttribute('data-champ'))&&b.textContent.length<=30)&&!m.c.querySelector('.w-16.h-16'),cards(m).map(b=>b.textContent).join(','));
const filt=l=>{click(tabs(m).find(t=>t.textContent.includes(l)));return cards(m).map(b=>b.getAttribute('data-champ')).join(',')};
const cnt=l=>{filt(l);return cards(m).length};
check('Rollenfilter filtert das Gesamtraster: Alle 171, Top 44, Jungle 36, Mid 41, Bot 24, Support 26',cnt('Top')===44&&cnt('Jungle')===36&&cnt('Mid')===41&&cnt('Bot')===24&&cnt('Support')===26&&cnt('Alle')===171);
check('Rollenfilter: Top enthält Jax, Aatrox, Darius (und K\'Sante), nicht Lux; Mid enthält Ahri, Zed, Yasuo',(()=>{filt('Top');const t=cards(m).map(b=>b.getAttribute('data-champ'));filt('Mid');const d=cards(m).map(b=>b.getAttribute('data-champ'));filt('Alle');return ['Jax','Aatrox','Darius',"K'Sante"].every(n=>t.includes(n))&&!t.includes('Lux')&&['Ahri','Zed','Yasuo'].every(n=>d.includes(n))})());
click(toggle(m));
check('Erneuter Klick ("Schließen ▴") klappt wieder zu',!m.c.querySelector('#champ-panel')&&toggle(m).textContent==='Champion wählen ▾');
click(toggle(m));click(cards(m).find(b=>b.getAttribute('data-champ')==='Zed'));
check('Auswahl klappt das Panel automatisch zu',!m.c.querySelector('#champ-panel')&&cards(m).length===0);
check('Banner: Porträt, Name, Rolle, Mastery-Status "Mid • Stufe 1 • 0 MP", Button "Champion wechseln ▾"',banner(m).includes('Zed')&&banner(m).includes('Mid • Stufe 1 • 0 MP')&&toggle(m).textContent==='Champion wechseln ▾'&&!!m.c.querySelector('[aria-live="polite"]').parentElement.querySelector('img[src*="ddragon"]'),banner(m));
click(toggle(m));
check('Aktive Auswahl im Panel: Häkchen und goldener Rahmen bei Zed',cards(m).filter(b=>b.getAttribute('aria-pressed')==='true').length===1&&!!cards(m).find(b=>b.getAttribute('data-champ')==='Zed').querySelector('svg path[d="M20 6 9 17l-5-5"]')&&cards(m).find(b=>b.getAttribute('data-champ')==='Zed').innerHTML.includes('border-[#C89B3C]'));
// beliebiger Champion über die Suche (Beispiel Neuling, Bot)
setVal(m.c.querySelector('#champ'),'Neuling');
check('Suche: Neuling eingetippt -> Banner zeigt Neuling mit der bisherigen Rolle (Mid), Panel bleibt offen',banner(m).includes('Neuling')&&banner(m).includes('Mid • Stufe 1 • 0 MP')&&!!m.c.querySelector('#champ-panel'));
check('Eigener Champion (Neuling, nicht im Pool): jetzt erscheint "Rolle für eigenen Champion" mit den fünf Rollen-Chips',!!m.c.querySelector('[data-own-role]')&&m.txt().includes('Rolle für eigenen Champion')&&[...m.c.querySelectorAll('[data-own-role] button')].length===5);
click([...m.c.querySelectorAll('#champ-panel button')].find(b=>b.textContent.trim()==='Bot'&&!b.hasAttribute('role')));
check('Rolle Bot gewählt -> Banner "Bot • Stufe 1 • 0 MP"',banner(m).includes('Neuling')&&banner(m).includes('Bot • Stufe 1 • 0 MP'));
act(()=>{m.c.querySelector('#champ').dispatchEvent(new window.KeyboardEvent('keydown',{key:'Enter',bubbles:true}))});
check('Enter im Suchfeld klappt zu, Neuling bleibt gewählt',!m.c.querySelector('#champ-panel')&&banner(m).includes('Neuling'));
click(m.btn('Account erstellen'));
check('Registrierung mit Neuling: Dashboard "Neuling – Stufe 1"',m.txt().includes('Neuling – Stufe 1'));
click([...m.c.querySelectorAll('nav button')].find(b=>b.textContent.includes('Profil')));
check('Profil: ebenfalls eingeklapptes Banner (keine 15 Kacheln)',cards(m).length===0&&banner(m).includes('Neuling')&&!!toggle(m));
m.unmount();
LS.clear();LS.setItem('braingap.v2',JSON.stringify({rank:{step:0,lp:0},history:[],hearts:3,profile:{name:'X',role:'Toplane',champion:'Jax',status:'online',note:'',startStep:0,hiddenMmr:50,winStreak:0},mastery:{Jax:{mp:900,runs:4}}}));
m=mountEl(React.createElement(api.App));click([...m.c.querySelectorAll('nav button')].find(b=>b.textContent.includes('Profil')));
check('Profil-Banner mit echtem Fortschritt: "Top • Stufe 3 • 900 MP"',banner(m).includes('Jax')&&banner(m).includes('Top • Stufe 3 • 900 MP'),banner(m));
m.unmount();

// ===== 2) Liga-Reihenfolge im Mastery-Modus (Champion-Lock hat Vorrang, siehe t22) =====
const STEPS=[0,4,8,12,16,20,24,28,29,30];const ROLES2=['Toplane','Jungle','Midlane','Botlane','Support'];
const byId={};api.RUNS.forEach(r=>byId[r.id]=r);const getSc=id=>byId[id]||api.DYN[id];
const CHN={Toplane:'Garen',Jungle:'Warwick',Midlane:'Katarina',Botlane:'Ashe',Support:'Sona'};
let needless=0,total=0,combos=0,phaseBad=0,phaseTot=0;
for(const step of STEPS){const L=api.rankedTier(step);for(const role of ROLES2){const pool=api.masteryScenarios(CHN[role],role);pool.forEach(p=>byId[p.id]=p);
 const same=pool.filter(p=>api.DIFF_TIER[p.difficulty]===L);
 for(const lvl of [1,2,3,4,5,6,7]){combos++;const band=lvl<=2?1:lvl<=4?2:3;
  for(let k=0;k<4;k++){const q=api.pickMastery(pool,lvl,step,[],5);const sc=q.map(getSc);total+=sc.length;
   const own=sc.filter(s=>api.DIFF_TIER[s.difficulty]===L).length;if(own!==Math.min(5,same.length))needless++;
   if(same.length>=5){phaseTot++;const exp=same.map(s=>Math.abs(api.sceneBand(s)-band)).sort((a,b)=>a-b).slice(0,5).join('');const got=sc.map(s=>Math.abs(api.sceneBand(s)-band)).sort((a,b)=>a-b).join('');if(exp!==got)phaseBad++;}}}}}
console.log('   geprüft:',combos,'Kombinationen (Rang × Rolle × Stufe),',total,'Szenarien');
check('Eigene Liga hat immer Vorrang: Anzahl der Szenarien aus der eigenen Liga = min(5, Angebot)',needless===0,needless+' Abweichungen');
check('Stufe -> Phase: bei genug Szenarien in der Liga optimal ('+(phaseTot-phaseBad)+'/'+phaseTot+')',phaseBad===0);
console.log(res.every(Boolean)?'\nALLE TESTS BESTANDEN':'\nTESTS FEHLGESCHLAGEN: '+res.filter(x=>!x).length);
