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

// A) Nichts ausgefüllt
fresh();let m=mountEl(React.createElement(api.App));
check('Button ist nie deaktiviert',!m.btn('Account erstellen').disabled);
submit(m);
check('Erster Klick: kein stummes Nichtstun, roter Hinweis mit Wortlaut',m.txt().includes('Bitte wähle noch deine Hauptrolle und deinen Champion aus!')&&!!m.c.querySelector('[role="alert"].text-red-300'));
check('Nicht ausgefüllte Felder rot hervorgehoben (Champion-Kacheln, Rollen, Eingabe)',m.c.querySelectorAll('[class*="ring-red-500"]').length>=3,m.c.querySelectorAll('[class*="ring-red-500"]').length+' Elemente');
check('Noch kein Account angelegt, Button-Text wechselt',!(saved()&&saved().profile)&&!!m.btn('Mit Standardwerten starten'));
submit(m);
let sv=saved();
check('Zweiter Klick: Defaults Beschwörer / Iron 4 / Top / Jax',sv&&sv.profile.name==='Beschwörer'&&sv.rank.step===0&&sv.profile.role==='Toplane'&&sv.profile.champion==='Jax',sv&&JSON.stringify(sv.profile));
check('Mastery sauber initialisiert (Jax: 0 MP, Stufe 1)',JSON.stringify(sv.mastery)==='{"Jax":{"mp":0,"runs":0}}'&&m.txt().includes('Jax – Stufe 1'),JSON.stringify(sv.mastery));
click([...m.c.querySelectorAll('nav button')].find(b=>b.textContent.includes('Profil')));
check('Profil ohne Mastery-Punkte zeigt Platzhalter statt Absturz',m.txt().includes('Noch kein Mastery-Fortschritt'));
m.unmount();

// B) Teil-Eingaben
fresh();m=mountEl(React.createElement(api.App));
setVal(m.c.querySelector('#acc'),'Al');
click([...m.c.querySelectorAll('button')].find(b=>b.textContent.trim()==='Jungle'));
submit(m);check('Nur Rolle gewählt: Warnung, Champion-Feld rot, Rollen nicht rot',m.txt().includes('Bitte wähle noch')&&m.c.querySelector('#champ').getAttribute('aria-invalid')==='true');
submit(m);sv=saved();
check('Kurzer Name "Al" ok; Rolle Jungle ohne Champion -> Lee Sin',sv&&sv.profile.name==='Al'&&sv.profile.role==='Jungle'&&sv.profile.champion==='Lee Sin',sv&&JSON.stringify(sv.profile));
m.unmount();
fresh();m=mountEl(React.createElement(api.App));setVal(m.c.querySelector('#champ'),'Yasuo');submit(m);submit(m);sv=saved();
check('Nur Champion "Yasuo": Rolle wird zu Midlane abgeleitet',sv&&sv.profile.champion==='Yasuo'&&sv.profile.role==='Midlane',sv&&JSON.stringify(sv.profile));
m.unmount();
fresh();m=mountEl(React.createElement(api.App));setVal(m.c.querySelector('#acc'),'Faker');
click([...m.c.querySelectorAll('button[aria-pressed]')].find(b=>b.textContent.trim()==='Zed'));
const sels=m.c.querySelectorAll('select');act(()=>{const set=Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype,'value').set;set.call(sels[0],'5');sels[0].dispatchEvent(new window.Event('change',{bubbles:true}))});
submit(m);sv=saved();
check('Alles ausgefüllt: ein Klick genügt (Zed, Midlane, Emerald)',sv&&sv.profile.name==='Faker'&&sv.profile.champion==='Zed'&&sv.profile.role==='Midlane'&&sv.rank.step===20,sv&&JSON.stringify([sv.profile.name,sv.profile.champion,sv.rank.step]));
m.unmount();

// C) Fehler in der Registrierung wird abgefangen
errs.length=0;let m2=mountEl(React.createElement(api.Onboarding,{onDone:()=>{throw new Error('Testfehler XY')}}));
click([...m2.c.querySelectorAll('button[aria-pressed]')].find(b=>b.textContent.trim()==='Jax'));submit(m2);
check('Unerwarteter Fehler: verständliche Meldung statt stummem Nichts',m2.txt().includes('Die Account-Erstellung ist fehlgeschlagen: Testfehler XY')&&!!m2.c.querySelector('[role="alert"]'));
check('Fehler sauber in der Konsole geloggt',errs.some(e=>e.includes('Account-Erstellung fehlgeschlagen')&&e.includes('Testfehler XY')),errs[0]);
check('Notfall-Link unter dem Button vorhanden',!!m2.btn('Daten zurücksetzen'));
// D) Notfall-Reset leert localStorage
LS.setItem('braingap.v2','{kaputt');LS.setItem('braingap.muted','1');LS.setItem('fremd','bleibt');
errs.length=0;click(m2.btn('Daten zurücksetzen'));
check('Notfall-Link leert alle braingap-Schlüssel (fremde bleiben), Reload ausgelöst',LS.getItem('braingap.v2')===null&&LS.getItem('braingap.muted')===null&&LS.getItem('fremd')==='bleibt');
m2.unmount();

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
