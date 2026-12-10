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
const autoResult=()=>{if(global.__KEEP_BOARD)return;const t=document.querySelector('[data-endtab="result"][aria-selected="false"]');if(t)act(()=>{t.dispatchEvent(new window.MouseEvent('click',{bubbles:true}))})};
const tick=ms=>{act(()=>{clock.tick(ms)});autoResult()};
const tickSec=n=>{for(let i=0;i<n;i++)tick(1000)};
const click=el=>{act(()=>{el.dispatchEvent(new window.MouseEvent('click',{bubbles:true}))});autoResult()};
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


const SRC=fs.readFileSync(process.argv[2],'utf8');
const RUNS=api.RUNS,G=api.GENERIC;const byId={};RUNS.forEach(r=>byId[r.id]=r);const N=api.normName;
const getSc=id=>byId[id]||api.DYN[id];
const roles=['Toplane','Jungle','Midlane','Botlane','Support'];
const allChamps=[...new Set(RUNS.map(r=>r.champion))];
const txtOf=r=>[r.context,r.coachHint,...r.options.flatMap(o=>[o.label,o.feedback,...(o.chain||[])])].join(' ');

// Plan-Frage: richtige Antwort aus den Champions auf dem Gameplan-Screen ableiten (analyzeMatchup ist die Quelle der Wahrheit)
const planCorrect=m=>{const rd=s=>{const o={};[...m.c.querySelectorAll(`[data-plan-team="${s}"] [data-champ]`)].forEach((e,i)=>{o[api.ROLES_ORDER[i]]=e.getAttribute('data-champ')});return o};return api.analyzeMatchup({blue:rd('blue'),red:rd('red')}).correct;};
const planBtn=(m,ok)=>{const c=planCorrect(m);return [...m.c.querySelectorAll('button[data-arch]')].find(o=>(o.getAttribute('data-arch')===c)===ok);};

const toPlan=m=>{const d=m.c.querySelector('[data-an="dmg"]');if(d){click(m.c.querySelector('[data-an="dmg"]'));click(m.c.querySelector('[data-an="style"]'));}click(m.c.querySelector('[data-to-plan]'));};

function masteryFlow(root){const B=t=>[...root.querySelectorAll('button')].find(b=>b.textContent.includes(t));const a=B('Annehmen');if(a){click(a);click(B('Bestätigen'));}const s=root.querySelector('[data-start-mastery]');if(!s)return;click(s);tickSec(3);}   // v26: Mastery startet ohne Ready Check und Champion-Wahl direkt im Ladebildschirm
clock.setSystemTime(new Date('2026-10-12T10:00:00Z'));
const $b=(root,t)=>[...root.querySelectorAll('button')].find(b=>b.textContent.includes(t));
api.Sound.play=()=>{};
const calls=[];window.scrollTo=(x,y)=>calls.push([x,y]);
const GOLD={rank:{step:12,lp:30},history:[],hearts:2,profile:{name:'Tester',role:'Midlane',champion:'Lux',status:'online',note:'',startStep:12,hiddenMmr:1250,winStreak:0,icon:29},mastery:{},xp:0};
const boot=()=>{LS.clear();LS.setItem('braingap.v2',JSON.stringify(GOLD));return mountEl(React.createElement(api.App));};
const SRCX=fs.readFileSync(process.argv[2],'utf8');
const openRanked=m=>{click([...m.c.querySelectorAll('button')].find(b=>b.textContent.includes('Ranked Match')&&!b.getAttribute('aria-label')));const d=m.c.querySelector('[role="dialog"]');click($b(d,'Match-Simulation'));click([...d.querySelectorAll('button')].find(b=>b.textContent.trim()==='Mid'));click([...d.querySelectorAll('button')].find(b=>b.textContent.trim()==='Start'));};
const ancestors=el=>{const out=[];for(let e=el;e&&e.id!=='root';e=e.parentElement)out.push(e);return out;};

// ===== 1) Ready Check als echtes Modal-Overlay =====
let m=boot();openRanked(m);
const modal=m.c.querySelector('[data-ready-modal]');
check('Ready Check ist ein Modal (role=dialog, aria-modal) mit Klasse modal-overlay',!!modal&&modal.className==='modal-overlay'&&modal.getAttribute('role')==='dialog'&&modal.getAttribute('aria-modal')==='true');
const rule=/\.modal-overlay \{([^}]*)\}/.exec(SRCX)[1].replace(/\s+/g,' ');
check('Overlay-CSS: fixed, inset 0, rgba(1,10,19,.85), blur(8px), z-index 9999, Flexbox zentriert',/position:fixed/.test(rule)&&/inset:0/.test(rule)&&/background:rgba\(1,10,19,\.85\)/.test(rule)&&/backdrop-filter:blur\(8px\)/.test(rule)&&/z-index:9999/.test(rule)&&/display:flex/.test(rule)&&/align-items:center/.test(rule)&&/justify-content:center/.test(rule),rule);
check('Startseite bleibt im Hintergrund sichtbar (Dashboard und Navigation noch gerendert)',m.txt().includes('Daily Run')&&m.txt().includes('Champion Mastery')&&!!m.c.querySelector('nav'));
check('Das Modal ist KEIN eigener Screen: kein Champion-Wahl-Inhalt, Inhalt des Kastens steht im Overlay',!m.txt().includes('Champion-Auswahl')&&modal.querySelector('[data-ready-count]')&&modal.textContent.includes('SPIEL GEFUNDEN!')&&!!$b(modal,'Annehmen'));
check('Der Kasten ist das einzige Kind des Overlays (zentriert per Flexbox)',modal.children.length===1);
tickSec(11);
check('Timeout: Modal weg, Startseite unverändert da',!m.c.querySelector('[data-ready-modal]')&&m.txt().includes('Daily Run')&&!!m.c.querySelector('nav'));
m.unmount();
m=boot();openRanked(m);click($b(m.c,'Ablehnen'));
check('Ablehnen: Modal weg, Startseite da, kein Herz verloren',!m.c.querySelector('[data-ready-modal]')&&m.txt().includes('Daily Run')&&saved().hearts===2);
m.unmount();

// ===== 2) Nach Annehmen: sauberer Wechsel auf die Champion-Wahl =====
m=boot();openRanked(m);calls.length=0;
click($b(m.c.querySelector('[data-ready-modal]'),'Annehmen'));
check('Annehmen: Modal schließt sich, Champion-Auswahl erscheint',!m.c.querySelector('[data-ready-modal]')&&m.txt().includes('Champion-Auswahl'));
check('Startseite ist ersetzt (kein Dashboard, keine Nav mehr), kein leerer Screen',!m.txt().includes('Daily Run')&&!m.c.querySelector('nav')&&m.txt().includes('Bestätigen: Lux'));
check('window.scrollTo(0, 0) wurde beim Ansichtswechsel erzwungen',calls.length>=1&&calls.every(c=>c[0]===0&&c[1]===0),JSON.stringify(calls));
const title=[...m.c.querySelectorAll('div')].find(d=>d.textContent==='Champion-Auswahl'&&d.children.length===0);
const anc=ancestors(title);
check('Champion-Wahl liegt im normalen Fluss: kein Vorfahre ist absolut positioniert (kein Höhen-Kollaps)',!anc.some(e=>/(^|\s)(absolute|fixed)(\s|$)/.test(e.className||'')),anc.map(e=>e.className).filter(c=>/absolute|fixed/.test(c)).join(' | '));
const wrap=anc.find(e=>/overflow-y-auto/.test(e.className||''));
check('Container: flex-1, min-h-0, volle Breite, keine feste Höhe',!!wrap&&/flex-1/.test(wrap.className)&&/min-h-0/.test(wrap.className)&&/w-full/.test(wrap.className)&&!/\bh-(screen|\[)/.test(wrap.className),wrap&&wrap.className);
const grid=m.c.querySelector('button[data-pick]').parentElement;
const pool=Object.keys(api.ROLE_POOL.Midlane);
check('Champion-Kacheln: Raster 4 Spalten (ab sm 5), zentriert, alle '+pool.length+' Champions des Pools sofort im DOM',/grid-cols-4/.test(grid.className)&&/sm:grid-cols-5/.test(grid.className)&&/justify-items-center/.test(grid.className)&&m.c.querySelectorAll('button[data-pick]').length===pool.length,m.c.querySelectorAll('button[data-pick]').length+'/'+pool.length);
check('Inhalt begrenzt und zentriert (max-w-[400px], mx-auto)',/max-w-\[400px\]/.test(grid.parentElement.className)&&/mx-auto/.test(grid.parentElement.className));
check('Rahmen exakt so hoch wie der Bildschirm (h-[min(100dvh,820px)]), Inhalt scrollt intern',/h-\[min\(100dvh,820px\)\]/.test(m.c.firstElementChild.className)&&!/min-h-\[min/.test(m.c.firstElementChild.className),m.c.firstElementChild.className.slice(0,140));
// Weitere Schritte starten ebenfalls oben und bleiben im Fluss
calls.length=0;click($b(m.c,'Bestätigen: Lux'));
check('Ladebildschirm: scrollTo(0, 0), 10 Slots, im normalen Fluss',calls.some(c=>c[0]===0&&c[1]===0)&&m.c.querySelectorAll('[data-lineup]').length===10&&!ancestors(m.c.querySelector('[data-lineup]')).some(e=>/(^|\s)absolute(\s|$)/.test(e.className||'')));
calls.length=0;toPlan(m);
check('Gameplan: scrollTo(0, 0), 3 Optionen, im normalen Fluss',calls.some(c=>c[0]===0&&c[1]===0)&&m.c.querySelectorAll('button[data-arch]').length===3&&!ancestors(m.c.querySelector('button[data-arch]')).some(e=>/(^|\s)absolute(\s|$)/.test(e.className||'')));
m.unmount();
// ===== 3) Quellcode =====
const pf=SRCX.slice(SRCX.indexOf('function PregameFlow'),SRCX.indexOf('/* ---------- Match-HUD'));
check('PregameFlow enthält kein absolutes Vollbild-Overlay mehr (kein "absolute inset-0")',!/absolute inset-0/.test(pf));
check('Ansichtswechsel erzwingt window.scrollTo(0, 0) im App-Effekt und im Pregame-Flow',(SRCX.match(/window\.scrollTo\(0, 0\)/g)||[]).length>=3);
console.log(res.every(Boolean)?'\nALLE TESTS BESTANDEN':'\nTESTS FEHLGESCHLAGEN: '+res.filter(x=>!x).length);
