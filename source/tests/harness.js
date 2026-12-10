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

// ---- Test 1: Timer läuft normal
let {c,sc}=mount('top_bronze_01');const start=secs(c);console.log('Start:',start,'s (Limit',sc.timeLimit+')');
tickSec(3);const t1=secs(c);check('Timer läuft ohne Pause',t1===start-3,`${start} -> ${t1} nach 3 s`);
// ---- Test 2: Karte öffnen -> keine einzige Sekunde mehr
click(byLabel(c,'Minimap vergrößern'));
const open=!!c.querySelector('[aria-label="Karte schließen"]');check('Karten-Modal ist offen',open);
const before=secs(c)??t1;
const seen=new Set();for(let i=0;i<60;i++){tick(1000);const v=[...c.querySelectorAll('div')].map(x=>x.textContent.trim()).find(t=>/^\d+s$/.test(t));seen.add(v)}
const modalSecs=(c.textContent.match(/(\d+)s/g)||[]);
check('Modal offen: 60 s vergehen, Anzeige unverändert',seen.size===1&&[...seen][0]===t1+'s',`Anzeige ${[...seen].join(',')}`);
check('Hinweis "Timer pausiert" sichtbar',c.textContent.includes('Timer pausiert'));
// ---- Test 3: schließen -> läuft ab dem alten Stand weiter
click(byLabel(c,'Karte schließen'));check('Modal geschlossen',!c.querySelector('[aria-label="Karte schließen"]'));
tickSec(2);const t3=secs(c);check('Nach dem Schließen läuft die Restzeit weiter',t3===t1-2,`${t1} -> ${t3} nach 2 s`);
// ---- Test 4: Gesamtansicht ist Standard und pausiert den Timer NICHT; Heranzoomen ebenfalls nicht
const zin=c.querySelector('[data-map-zoom="in"]');check('Karte startet in der Gesamtansicht: Button "Heranzoomen" vorhanden',!!zin&&/Heranzoomen/.test(zin.textContent)&&!/Fokus:/.test(c.textContent));
if(zin){const b=secs(c);tickSec(3);check('Gesamtansicht: der Timer läuft (3 s vergehen)',secs(c)===b-3,`${b} -> ${secs(c)}`);
 click(zin);const b2=secs(c);tickSec(2);check('Nach dem Heranzoomen (Fokus-Ansicht) läuft der Timer ebenfalls weiter',secs(c)===b2-2&&/Fokus:/.test(c.textContent),`${b2} -> ${secs(c)}`);
 click(c.querySelector('[data-map-zoom="out"]'));tickSec(1);check('Zurück zur Gesamtansicht: Timer läuft weiter, Fokus-Hinweis weg',secs(c)===b2-3&&!/Fokus:/.test(c.textContent),`${b2} -> ${secs(c)}`);}
// ---- Test 5: Auslauf nach genau Limit aktiver Sekunden, trotz langer Karten-Pause dazwischen
const m2=mount('quiz_eisen_01');const lim=m2.sc.timeLimit;tickSec(5);click(byLabel(m2.c,'Minimap vergrößern'));tickSec(120);click(byLabel(m2.c,'Karte schließen'));
tickSec(lim-5-1);check('Kurz vor Ablauf noch kein Timeout',!m2.c.textContent.includes('Fehlentscheidung'),`${secs(m2.c)} s übrig`);
tickSec(2);check('Timeout nach genau Limit aktiver Sekunden (Karten-Pause zählt nicht)',m2.c.textContent.includes('Keine Entscheidung (Zeit abgelaufen)'));
console.log(res.every(Boolean)?'\nALLE TESTS BESTANDEN':'\nTESTS FEHLGESCHLAGEN: '+res.filter(x=>!x).length);
