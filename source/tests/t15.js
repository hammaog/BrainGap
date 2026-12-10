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
let __bgapi;window.__BG_TEST_HOOK__=o=>{__bgapi=o};new Function('require','window','document','localStorage',fs.readFileSync(BGDIR+'/app.js','utf8'))(require,window,document,localStorage);delete window.__BG_TEST_HOOK__;const api=__bgapi;api.FEATURES.social=true;api.FEATURES.monetization=true;   /* v26: diese Suite prüft Freunde, Werbung und VIP, die per Schalter ausgeblendet sind */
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


const LS=window.localStorage;window.HTMLElement.prototype.scrollIntoView=function(){};
const setVal=(el,v)=>{const set=Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype,'value').set;act(()=>{set.call(el,v);el.dispatchEvent(new window.Event('input',{bubbles:true}))})};
const mountEl=(el)=>{const c=document.createElement('div');document.body.appendChild(c);const r=createRoot(c);act(()=>{r.render(el)});return {c,r,txt:()=>c.textContent,btn:t=>[...c.querySelectorAll('button')].find(b=>b.textContent.trim().startsWith(t)),unmount:()=>{act(()=>r.unmount());c.remove()}}};
const submit=(m)=>click(m.btn('Account erstellen')||m.btn('Mit Standardwerten'));
const saved=()=>JSON.parse(LS.getItem('braingap.v2')||'null');
const errs=[];const origErr=console.error;console.error=(...a)=>{errs.push(a.map(String).join(' '))};
const fresh=()=>{LS.clear()};


document.addEventListener('submit',e=>{e.stopImmediatePropagation()},true);
LS.clear();const m=mountEl(React.createElement(api.App));
setVal(m.c.querySelector('#acc'),'Tester');pickChamp(m.c,'Jax');click(m.btn('Account erstellen'));
click([...m.c.querySelectorAll('nav button')].find(b=>b.textContent.includes('Profil')));
click([...m.c.querySelectorAll('button')].find(b=>b.textContent.startsWith('Freunde')));
const inp=m.c.querySelector('input[aria-label="Beschwörername"]');
setVal(inp,'NeuerFreund');click(m.btn('Hinzufügen'));
check('Freund per Klick auf "Hinzufügen" (ohne Form-Submit)',m.txt().includes('NeuerFreund'));
setVal(m.c.querySelector('input[aria-label="Beschwörername"]'),'EnterFreund');
act(()=>{m.c.querySelector('input[aria-label="Beschwörername"]').dispatchEvent(new window.KeyboardEvent('keydown',{key:'Enter',bubbles:true}))});
check('Freund per Enter-Taste',m.txt().includes('EnterFreund'));
// Coach im Szenario (Daily Run)
click([...m.c.querySelectorAll('nav button')].find(b=>b.textContent.includes('Home')));
click([...m.c.querySelectorAll('button')].find(b=>b.textContent.includes('Daily Run')&&!b.getAttribute('aria-label')));
const coachBtn=[...m.c.querySelectorAll('button')].find(b=>/Coach/.test(b.textContent));
check('Coach-Button im Szenario gefunden',!!coachBtn);
click(coachBtn);
setVal(m.c.querySelector('input[placeholder="Frag den Coach..."]'),'Was tun?');
click(m.c.querySelector('button[aria-label="Senden"]'));
check('Coach: Nachricht per Senden-Klick (ohne Form-Submit)',m.txt().includes('Was tun?'));
console.log(res.every(Boolean)?'\nALLE TESTS BESTANDEN':'\nTESTS FEHLGESCHLAGEN');

function openPicker(root){ if(!root.querySelector('#champ-panel')){ click([...root.querySelectorAll('button')].find(b=>/Champion (wechseln|wählen)/.test(b.textContent))); } }
function pickChamp(root,name){ openPicker(root); click([...root.querySelectorAll('button[data-champ]')].find(b=>b.getAttribute('data-champ')===name)); }
