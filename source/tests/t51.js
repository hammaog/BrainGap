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
const html=fs.readFileSync(file,'utf8');const BGDIR=process.env.BG_TEST_DIR||require('path').join(__dirname,'..','build','dist-test');new Function('window',fs.readFileSync(BGDIR+'/data.js','utf8'))(window);
if(process.env.BG_COLLECT_CLASSES){const __S=new Set(),__O=React.createElement;React.createElement=function(t,p){if(p&&typeof p.className==='string')__S.add(p.className);return __O.apply(this,arguments)};process.on('exit',()=>{try{const __D=require('path').join(require('os').tmpdir(),'bgcls');require('fs').mkdirSync(__D,{recursive:true});require('fs').writeFileSync(require('path').join(__D,process.pid+'.json'),JSON.stringify([...__S]))}catch(e){}})}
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
api.Sound.play=()=>{};window.scrollTo=()=>{};
const GOLD={rank:{step:12,lp:30},history:[],hearts:3,profile:{name:'T',role:'Midlane',champion:'Lux',status:'online',note:'',startStep:12,hiddenMmr:1250,winStreak:0,icon:29},mastery:{},xp:0};
LS.clear();LS.setItem('braingap.v2',JSON.stringify(GOLD));const m=mountEl(React.createElement(api.App));
click([...m.c.querySelectorAll('button')].find(b=>b.textContent.includes('Ranked Match')&&!b.getAttribute('aria-label')));const d=m.c.querySelector('[role="dialog"]');
click($b(d,'Match-Simulation'));click([...d.querySelectorAll('button')].find(b=>b.textContent.trim()==='Mid'));click([...d.querySelectorAll('button')].find(b=>b.textContent.trim()==='Start'));click($b(m.c,'Annehmen'));click($b(m.c,'Bestätigen: Lux'));
toPlan(m);click(planBtn(m,true));click($b(m.c,'Phase 1 starten'));
const curMv=()=>{const all=Object.values(api.DYN).filter(s=>s.mv2);for(let i=all.length-1;i>=0;i--)if(m.c.textContent.includes(all[i].context))return all[i];return null};
const chip=()=>{const el=document.querySelector('[data-feedback] [data-chip="kda"]');return el?el.textContent:null};
const hud=()=>{const h=m.c.querySelector('[data-hud="kda"]');return h?h.textContent:null};
const out=[];
const exp=[];let dd=0;
for(let ph=1;ph<=4;ph++){const sc=curMv();let idx=sc.options.findIndex(o=>o.lpChange<0&&o.ev&&o.ev.death);if(idx<0)idx=sc.options.findIndex(o=>o.lpChange<0);const died=!!sc.options[idx].ev.death;if(died)dd++;exp.push(died?'💀 KDA: 0/'+dd+'/0 | HUD 0 / '+dd+' / 0':'null | HUD 0 / '+dd+' / 0');click([...m.c.querySelectorAll('button[data-silent]')][idx]);out.push('Phase '+ph+': '+chip()+' | HUD '+hud());click(document.querySelector('[data-feedback-next]'));}
check('KDA-Badge (v26): Tode zählen strikt kumuliert, aber nur bei Antworten, deren Folge ein Tod ist; sonst kein KDA-Badge (Badge = HUD)',out.every((l,i)=>l.endsWith(exp[i])),out.join(' ; ')+' // erwartet '+exp.join(' ; '));

m.unmount();document.body.innerHTML='<div id="root"></div>';
LS.clear();LS.setItem('braingap.v2',JSON.stringify(GOLD));const m2=mountEl(React.createElement(api.App));
click([...m2.c.querySelectorAll('button')].find(b=>b.textContent.includes('Ranked Match')&&!b.getAttribute('aria-label')));const d2=m2.c.querySelector('[role="dialog"]');
click($b(d2,'Match-Simulation'));click([...d2.querySelectorAll('button')].find(b=>b.textContent.trim()==='Mid'));click([...d2.querySelectorAll('button')].find(b=>b.textContent.trim()==='Start'));click($b(m2.c,'Annehmen'));click($b(m2.c,'Bestätigen: Lux'));
toPlan(m2);click(planBtn(m2,true));click($b(m2.c,'Phase 1 starten'));
const out2=[];
for(let ph=1;ph<=3;ph++){for(let k=0;k<400&&!document.querySelector('[data-feedback]');k++){tick(1000)}out2.push('Phase '+ph+': '+chip()+' | HUD '+(m2.c.querySelector('[data-hud="kda"]')||{}).textContent);click(document.querySelector('[data-feedback-next]'));}
check('v26: Zeitablauf kostet Gold, aber nie ein Leben (kein KDA-Badge, HUD bleibt 0 / 0 / 0)',out2.every(l=>l.endsWith('null | HUD 0 / 0 / 0')),out2.join(' ; '));
const SRC0=fs.readFileSync(process.argv[2],"utf8");
const HEAD=SRC0.slice(0,SRC0.indexOf('<script src'));
check('Header (Dashboard und Szenario): kein LangToggle mehr im Quelltext der Header',!/<Hearts n=\{hearts\} \/><LangToggle/.test(SRC0)&&!/<LangToggle \/><SoundToggle/.test(SRC0)&&(SRC0.match(/<LangToggle/g)||[]).length===1);
check('Szenario-Kopfzeile: Glossar-, Poro-Coach- (v29) und Home-Button mindestens 44x44 px, Icons 21 px',(SRC0.match(/h-\[44px\] w-\[44px\] min-h-\[44px\] min-w-\[44px\]/g)||[]).length===3&&/<Icon n="book" size=\{21\}/.test(SRC0)&&/<Icon n="home" size=\{21\}/.test(SRC0));
check('Szenario-Kopfzeile: der Titel (Zeit • Phase) bleibt flexibel und bricht um statt abgeschnitten zu werden (v26)',/inline-flex min-w-0 shrink items-center/.test(SRC0)&&/min-w-0 text-xs font-bold leading-tight \[overflow-wrap:anywhere\]" data-scenario-tag="true">\{tag\}/.test(SRC0));
check('Tab-Bar: Icons 24 px und Touch-Bereich mindestens 60 px hoch',/min-h-\[60px\] py-2\.5 flex flex-col items-center justify-center/.test(SRC0)&&/<Icon n=\{ic\} size=\{24\}/.test(SRC0));
check('PWA: Manifest relativ verlinkt',/<link rel="manifest" href="manifest\.json">/.test(HEAD));
check('PWA: iOS-Meta-Tags (capable, translucent Statusleiste, Titel BrainGap)',/<meta name="apple-mobile-web-app-capable" content="yes">/.test(HEAD)&&/<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">/.test(HEAD)&&/<meta name="apple-mobile-web-app-title" content="BrainGap">/.test(HEAD));
check('PWA: apple-touch-icon verweist auf icon-192.png, und die Datei existiert',/<link rel="apple-touch-icon" href="icon-192\.png">/.test(HEAD)&&fs.existsSync((process.env.BG_DIST||require('path').dirname(process.argv[2]))+'/icon-192.png'));
const MAN=JSON.parse(fs.readFileSync((process.env.BG_DIST||require('path').dirname(process.argv[2]))+'/manifest.json','utf8'));
check('PWA: manifest.json ist installierbar (name, start_url, display standalone, Icons 192 und 512)',!!MAN.name&&!!MAN.start_url&&/standalone|fullscreen/.test(MAN.display)&&(MAN.icons||[]).some(i=>/192/.test(i.sizes))&&(MAN.icons||[]).some(i=>/512/.test(i.sizes)));
console.log(res.every(Boolean)?'\nALLE TESTS BESTANDEN':'\nTESTS FEHLGESCHLAGEN: '+res.filter(x=>!x).length);
