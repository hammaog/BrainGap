// Mountet die echte Scenario-Komponente in jsdom mit gefälschter Uhr und testet das Timer-Verhalten
const fs=require('fs');
const file=process.argv[2];
const {JSDOM}=require('jsdom');
const dom=new JSDOM('<!doctype html><div id="root"></div>',{url:'http://localhost/',pretendToBeVisual:true});
global.window=dom.window;dom.window.scrollTo=()=>{};global.document=dom.window.document;global.localStorage=dom.window.localStorage;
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
const autoResult=()=>{if(global.__KEEP_BOARD)return;const t=document.querySelector('[data-endtab="result"][aria-selected="false"]');if(t)act(()=>{t.dispatchEvent(new window.MouseEvent('click',{bubbles:true}))})};
const tick=ms=>{act(()=>{clock.tick(ms)});autoResult()};
const tickSec=n=>{for(let i=0;i<n;i++)tick(1000)};
const click=el=>{act(()=>{el.dispatchEvent(new window.MouseEvent('click',{bubbles:true}))});autoResult()};
const byLabel=(c,l)=>c.querySelector(`[aria-label="${l}"]`);
const byText=(c,t)=>[...c.querySelectorAll('button')].find(b=>b.textContent.trim()===t);
const res=[];const check=(n,ok,info='')=>{res.push(ok);console.log((ok?'OK   ':'FEHLER')+' '+n+(info?'  ('+info+')':''))};


const errs=[];const oe=console.error;console.error=(...a)=>{errs.push(String(a[0]).slice(0,160));};
const cont=document.createElement('div');document.body.appendChild(cont);const root=createRoot(cont);
act(()=>{root.render(React.createElement(api.App))});
const txt=()=>cont.textContent;
check('Onboarding erscheint',txt().includes('Willkommen, Beschwörer'));
const setVal=(el,v)=>{const set=Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype,'value').set;act(()=>{set.call(el,v);el.dispatchEvent(new window.Event('input',{bubbles:true}))})};
setVal(cont.querySelector('#acc'),'TestSpieler');
pickChamp(cont,'Jax');
click([...cont.querySelectorAll('button')].find(b=>b.textContent.trim().startsWith('Account erstellen')));
check('Dashboard nach Registrierung',txt().includes('Daily Run')&&txt().includes('TestSpieler'));
click([...cont.querySelectorAll('button')].find(b=>b.textContent.includes('Daily Run')&&!b.getAttribute('aria-label')));
check('Szenario startet',txt().includes('Phase')||txt().includes('Early Laning'),txt().slice(0,80).replace(/\s+/g,' '));
let phases=0;
for(let i=0;i<6;i++){
  const opt=[...cont.querySelectorAll('button[data-silent]')][0]; if(!opt)break;
  click(opt); phases++;
  const nextBtn=[...cont.querySelectorAll('button')].find(b=>/WEITER ZU (?:PHASE|FRAGE) \d|ZUM ENDERGEBNIS/.test(b.textContent));
  if(!nextBtn){console.log('   kein Weiter-Button nach Phase',phases);break}
  const hasStanding=/Gold|Ausgeglichen/.test(txt());
  if(i===0)check('Feedback mit Spielstand/Gold-Differenz',hasStanding,(txt().match(/(Dein Team|Gegner|Ausgeglichen)[^|]*\|[^|]*?(?=[A-ZÄÖÜ][a-zäöü]+ ?➔|Nächste)/)||[''])[0].slice(0,80));
  if(i===0){tickSec(5);check('Feedback bleibt dauerhaft stehen (kein Auto-Skip)',[...cont.querySelectorAll('button')].some(b=>/WEITER ZU (?:PHASE|FRAGE) \d|ZUM ENDERGEBNIS/.test(b.textContent)))}
  click(nextBtn);
  if(txt().includes('Rückblick anzeigen'))break;
}
check('5 Phasen gespielt, Rückblick-Link erscheint',phases===5&&txt().includes('Phasen-Rückblick anzeigen'),phases+' Phasen');
check('VICTORY oder DEFEAT mit Zurück zur Übersicht',/VICTORY|DEFEAT/.test(txt())&&txt().includes('Zurück zur Übersicht'));
console.error=oe;
const real=errs.filter(e=>!/act\(|not wrapped|Warning: An update/.test(e));
check('Keine React-Fehler/Warnungen im Durchlauf',real.length===0,real.slice(0,3).join(' | '));
console.log(res.every(Boolean)?'\nALLE TESTS BESTANDEN':'\nTESTS FEHLGESCHLAGEN: '+res.filter(x=>!x).length);

function openPicker(root){ if(!root.querySelector('#champ-panel')){ click([...root.querySelectorAll('button')].find(b=>/Champion (wechseln|wählen)/.test(b.textContent))); } }
function pickChamp(root,name){ openPicker(root); click([...root.querySelectorAll('button[data-champ]')].find(b=>b.getAttribute('data-champ')===name)); }
