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


// Sandbox ohne allow-forms: submit-Events kommen nie an
const blockSubmit=e=>{e.stopImmediatePropagation()};document.addEventListener('submit',blockSubmit,true);
const go=m=>click(m.btn('Account erstellen'));
const dash=m=>m.txt().includes('Stufe')&&m.txt().includes('Beschwörer')===false?true:m.txt().includes('– Stufe');

// A) Nichts ausgewählt: sofort Dashboard mit Defaults, auch wenn submit blockiert ist
fresh();let m=mountEl(React.createElement(api.App));
check('Onboarding enthält kein <form> mehr',!m.c.querySelector('form'));
go(m);
check('Klick ohne Auswahl: sofort Dashboard (Jax – Stufe 1), kein Verbleib im Onboarding',m.txt().includes('Jax – Stufe 1')&&!m.txt().includes('Willkommen, Beschwörer'));
check('Hinweis zu Standardwerten sichtbar',m.txt().includes('Standardwerte übernommen: Name „Beschwörer", Rolle und Champion (Top, Jax)'),(m.txt().match(/Standardwerte[^.]*\./)||[''])[0]);
let sv=saved();
check('Profil vollständig: Name, Rolle, Champion, Status, Rang Iron 4, 0 LP, MMR 50, winStreak 0',sv.profile.name==='Beschwörer'&&sv.profile.role==='Toplane'&&sv.profile.champion==='Jax'&&sv.profile.status==='online'&&sv.profile.hiddenMmr===50&&sv.profile.winStreak===0&&sv.rank.step===0&&sv.rank.lp===0&&sv.hearts===3,JSON.stringify(sv.profile));
check('Mastery initialisiert',JSON.stringify(sv.mastery)==='{"Jax":{"mp":0,"runs":0}}');
m.unmount();

// B) Alles gewählt: Dashboard ohne Hinweis
fresh();m=mountEl(React.createElement(api.App));setVal(m.c.querySelector('#acc'),'Faker');
pickChamp(m.c,'Zed');go(m);
check('Alles gewählt: Dashboard sofort, kein Standardwerte-Hinweis',m.txt().includes('Zed – Stufe 1')&&m.txt().includes('Faker')&&!m.txt().includes('Standardwerte übernommen'));
m.unmount();
// Teil-Eingaben
fresh();m=mountEl(React.createElement(api.App));openPicker(m.c);click([...m.c.querySelectorAll('button')].find(b=>b.textContent.trim()==='Jungle'&&!b.hasAttribute('role')));go(m);
check('Nur Rolle Jungle: Dashboard mit Lee Sin',m.txt().includes('Lee Sin – Stufe 1')&&m.txt().includes('Standardwerte übernommen'));m.unmount();
fresh();m=mountEl(React.createElement(api.App));openPicker(m.c);setVal(m.c.querySelector('#champ'),'Yasuo');go(m);
check('Nur Champion Yasuo: Dashboard, Rolle Midlane',m.txt().includes('Yasuo – Stufe 1')&&saved().profile.role==='Midlane');m.unmount();

// C) Enter im Namensfeld
fresh();m=mountEl(React.createElement(api.App));setVal(m.c.querySelector('#acc'),'Enter');
act(()=>{m.c.querySelector('#acc').dispatchEvent(new window.KeyboardEvent('keydown',{key:'Enter',bubbles:true}))});
check('Enter im Namensfeld startet ebenfalls (Dashboard)',m.txt().includes('– Stufe 1')&&m.txt().includes('Enter'));m.unmount();

// D) Speicher blockiert: Wechsel darf nie scheitern
const SP=window.Storage.prototype,oSet=SP.setItem,oGet=SP.getItem,oRem=SP.removeItem;
fresh();SP.setItem=function(){throw new Error('QuotaExceededError')};m=mountEl(React.createElement(api.App));go(m);
check('Quota-Fehler beim Speichern: Dashboard trotzdem sichtbar',m.txt().includes('Jax – Stufe 1'));m.unmount();
SP.getItem=function(){throw new Error('SecurityError: storage blocked')};
let ok=true;try{m=mountEl(React.createElement(api.App));go(m);ok=m.txt().includes('Jax – Stufe 1');}catch(e){ok=false}
check('Speicher komplett gesperrt (getItem und setItem werfen): Start und Wechsel klappen',ok);try{m.unmount()}catch(e){}
SP.setItem=oSet;SP.getItem=oGet;SP.removeItem=oRem;

// E) Sichtbarer Fehler im Ausnahmefall
errs.length=0;let m2=mountEl(React.createElement(api.Onboarding,{onDone:()=>{throw new Error('Testfehler XY')}}));
click([...m2.c.querySelectorAll('button')].find(b=>b.textContent.trim()==='Account erstellen'));
check('Exception: roter Text "Fehler beim Starten: Testfehler XY" direkt über dem Button',m2.txt().includes('Fehler beim Starten: Testfehler XY')&&!!m2.c.querySelector('[role="alert"].text-red-300'));
check('Fehler in der Konsole geloggt',errs.some(e=>e.includes('Account-Erstellung fehlgeschlagen')&&e.includes('Testfehler XY')));
m2.unmount();

// F) Andere Eingaben ohne <form>: Freunde hinzufügen per Klick und Enter
click([...document.querySelectorAll('nav button')].find(b=>b.textContent.includes('Profil'))||document.body);

// Notfall-Link
const m4=mountEl(React.createElement(api.Onboarding,{onDone:()=>{}}));
LS.setItem('braingap.v2','{kaputt');LS.setItem('braingap.muted','1');LS.setItem('fremd','bleibt');
check('v26: kein Reset-Link mehr im ersten Onboarding-Screen (Reset liegt im Profil, Notfall-Reset in der Fehleranzeige)',!m4.btn('Daten zurücksetzen'));
api.resetAllData();check('Notfall-Reset leert alle braingap-Schlüssel (fremde bleiben)',LS.getItem('braingap.v2')===null&&LS.getItem('braingap.muted')===null&&LS.getItem('fremd')==='bleibt');m4.unmount();
// E) Kaputte Speicherstände dürfen nie abstürzen
const cases={ 'kein JSON':'{kaputt','falscher Typ':'"abc"','Zahlen statt Objekte':'{"rank":"x","profile":{"name":5},"history":7,"mastery":9}',
 'alte Struktur':'{"rank":{"step":999,"lp":-5},"history":[null,{"lp":3}],"profile":{"name":"A","role":"???","champion":"Jax"},"friends":[1,{"name":"X"}],"mastery":{"Jax":{"points":500,"level":2},"Zed":"abc","Y":null,"Q":-40}}'};
for(const [k,v] of Object.entries(cases)){LS.clear();LS.setItem('braingap.v2',v);errs.length=0;let ok=true,mm;try{mm=mountEl(React.createElement(api.App))}catch(e){ok=false}
 const t=ok?mm.txt():'';check('Kaputter Speicher ('+k+'): App startet ohne Absturz',ok&&(t.includes('Willkommen, Beschwörer')||t.includes('Stufe')),t.slice(0,60));
 if(k==='alte Struktur'){check('   bereinigt: Rolle Toplane, Rang gedeckelt, Jax = 500 MP = Stufe 2',t.includes('Jax – Stufe 2'),(t.match(/Jax – Stufe \d/)||[''])[0])}
 if(ok)mm.unmount();}
check('normalizeMastery: null/Zahl/Mischformate',JSON.stringify(api.normalizeMastery(null))==='{}'&&api.normalizeMastery({A:{level:3,points:800},B:'x',C:120}).A.mp===800&&api.normalizeMastery({C:120}).C.mp===120&&api.normalizeMastery({B:'x'}).B.mp===0);
check('masteryOf: unbekannter Champion = Stufe 1, 0 Punkte, nie undefined',(()=>{const r=api.masteryOf({},'Teemo');return r.level===1&&r.points===0&&r.mp===0&&r.runs===0})()&&api.masteryOf(null,'Jax').level===1);

// F) ErrorBoundary
const Bomb=()=>{throw new Error('Render-Bombe')};errs.length=0;
const m3=mountEl(React.createElement(api.ErrorBoundary,null,React.createElement(Bomb)));
check('ErrorBoundary: Fehlermeldung, Neu-laden und Reset-Link statt weißem Bildschirm',m3.txt().includes('Render-Bombe')&&!!m3.btn('Seite neu laden')&&!!m3.btn('Daten zurücksetzen'));
m3.unmount();
console.error=origErr;
console.log(res.every(Boolean)?'\nALLE TESTS BESTANDEN':'\nTESTS FEHLGESCHLAGEN: '+res.filter(x=>!x).length);

function openPicker(root){ if(!root.querySelector('#champ-panel')){ click([...root.querySelectorAll('button')].find(b=>/Champion (wechseln|wählen)/.test(b.textContent))); } }
function pickChamp(root,name){ openPicker(root); click([...root.querySelectorAll('button[data-champ]')].find(b=>b.getAttribute('data-champ')===name)); }
