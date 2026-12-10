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
const SRC0=fs.readFileSync(process.argv[2],'utf8');const SB=SRC0.split('<script type="text/babel">')[1];
const oscs=[],peaks=[],starts=[];
const mkNode=()=>{const n={connect(){return n},disconnect(){},start(t){starts.push(t)},stop(){},value:0,type:''};
 n.gain={value:0,setValueAtTime(){},exponentialRampToValueAtTime(v){peaks.push(v)},linearRampToValueAtTime(){}};
 ['Q','detune'].forEach(k=>{n[k]={value:0,setValueAtTime(){},exponentialRampToValueAtTime(){},linearRampToValueAtTime(){}}});
 n.frequency={value:0,vals:[],setValueAtTime(v){this.vals.push(v)},exponentialRampToValueAtTime(){},linearRampToValueAtTime(){}};return n};
class FakeAC{constructor(){this.sampleRate=44100;this.currentTime=0;this.state='running';this.destination={}}
 createDynamicsCompressor(){return mkNode()}createGain(){const g=mkNode();return g}createBuffer(){return {getChannelData:()=>new Float32Array(8)}}createConvolver(){return mkNode()}createOscillator(){const n=mkNode();oscs.push(n);return n}createBiquadFilter(){return mkNode()}createBufferSource(){return mkNode()}resume(){return Promise.resolve()}}
window.AudioContext=FakeAC;
const Sound=api.Sound;Sound.setMuted(false);
const spoken=[];window.speechSynthesis={speak(){spoken.push(1)},cancel(){}};
const pd=el=>act(()=>{el.dispatchEvent(new window.Event('pointerdown',{bubbles:true}))});
const ov=()=>document.querySelector('[data-splash]');
window.sessionStorage.clear();
let m=mountEl(React.createElement(api.Splash));
check('Neue Sitzung: Splash-Overlay liegt über der App (fixed, Vollbild, #030a12)',!!ov()&&ov().style.position==='fixed'&&(ov().style.inset==='0px'||ov().style.top==='0px')&&/(#030a12|rgb\(3, ?10, ?18\))/i.test(ov().style.background||ov().style.backgroundColor));
check('Logo (BrainGap.gg) mit Puls, goldenem Halo und Hextech-Gleam im Zentrum',!!ov().querySelector('[data-splash-logo] .lang-logo')&&!!ov().querySelector('.splash-halo')&&!!ov().querySelector('.splash-gleam')&&/BrainGap/.test(ov().textContent)&&/@keyframes bgGleam/.test(SRC0)&&/animation:bgGleam/.test(SRC0)&&/rgba\(200,170,110,\.45\)/.test(SB));
check('Darunter pulsierend "Tippe zum Starten" (Großschrift per CSS)',ov().querySelector('[data-splash-tap]').textContent==='Tippe zum Starten'&&/\.splash-tap \{ animation:bgTap/.test(SRC0)&&/uppercase/.test(SB.slice(SB.indexOf('data-splash-tap')-200,SB.indexOf('data-splash-tap')+200)));
check('Zentriert ohne Scrollbalken: Flex-Spalte, overflow hidden, border-box, Logo-Text unter 360 px kleiner, nowrap',ov().style.display==='flex'&&ov().style.flexDirection==='column'&&ov().style.alignItems==='center'&&ov().style.justifyContent==='center'&&ov().style.overflow==='hidden'&&ov().style.boxSizing==='border-box'&&/max-\[359px\]:text-3xl/.test(SB)&&/whitespace-nowrap/.test(SB));
check('Splash liegt über dem Sprachwechsel-Overlay (z-index) und ist per Tastatur bedienbar (role=button, tabIndex 0)',/zIndex: 100001/.test(SB)&&ov().getAttribute('role')==='button'&&ov().getAttribute('tabindex')==='0');
check('Vor dem Tippen ist es still',oscs.length===0&&!window.sessionStorage.getItem('braingap.splash'));
const n0=oscs.length;
pd(ov());
check('Tipp: der Startsound spielt SOFORT (im selben Aufruf, ohne Timer, erster Ton auf Zeit +10 ms)',oscs.length>n0&&Math.min(...starts)<=0.011,(oscs.length-n0)+' Töne');
check('Der Startsound kommt ohne Sprachausgabe',spoken.length===0);
check('Weiches Fade-Out über 400 ms (opacity 0, transition opacity 400ms ease), Overlay bleibt kurz im DOM',!!ov()&&ov().style.opacity==='0'&&/opacity 400ms ease/.test(ov().style.transition));
tick(390);check('Nach 390 ms ist das Overlay noch im Fade',!!ov());
tick(30);check('Nach 400 ms ist das Overlay entfernt, das Dashboard liegt frei',!ov());
check('Sitzung gemerkt (sessionStorage)',window.sessionStorage.getItem('braingap.splash')==='1');
m.unmount();
m=mountEl(React.createElement(api.Splash));
check('Gleiche Sitzung (z. B. Neuladen nach dem Sprachwechsel): kein Splash mehr',!ov());
m.unmount();
window.sessionStorage.clear();m=mountEl(React.createElement(api.Splash));
pd(ov());const n2=oscs.length;pd(ov());pd(ov());
check('Mehrfaches Tippen spielt den Sound nur einmal',oscs.length===n2);
tick(500);m.unmount();
window.sessionStorage.clear();Sound.setMuted(true);const n3=oscs.length;m=mountEl(React.createElement(api.Splash));pd(ov());tick(450);
check('Stumm: Tipp betritt die App ohne Ton (Overlay weg, keine Oszillatoren)',!ov()&&oscs.length===n3);
Sound.setMuted(false);m.unmount();
window.sessionStorage.clear();m=mountEl(React.createElement(api.Splash));const n4=oscs.length;
act(()=>{ov().dispatchEvent(new window.KeyboardEvent('keydown',{key:'Enter',bubbles:true}))});
check('Enter startet ebenfalls (Barrierefreiheit): Sound und Fade',oscs.length>n4&&ov().style.opacity==='0');tick(450);m.unmount();
api.setLangGlobal('en');window.sessionStorage.clear();m=mountEl(React.createElement(api.Splash));api.flushDom();
check('Englisch: "Tap to Enter"',ov().querySelector('[data-splash-tap]').textContent==='Tap to Enter',ov().textContent);
m.unmount();api.setLangGlobal('de');
check('Einbindung: genau einmal im Root neben der App, nicht innerhalb von App (kein Splash bei Tab-Wechseln)',/render\(<ErrorBoundary><App \/><Splash \/><\/ErrorBoundary>\)/.test(SB)&&(SB.match(/<Splash \/>/g)||[]).length===1);
check('Keine Stimme und keine alte Erst-Tap-Logik im Code',!/armWelcomeAudio|speechSynthesis|SpeechSynthesis/.test(SB));
// ===== Zusammenspiel mit den Fixes =====
check('Übersetzer-Fix bleibt: script/style/textarea/template ausgeschlossen, 700-Zeichen-Grenze, try/catch-Fallback',/SKIP_TAGS = \/\^\(SCRIPT\|STYLE\|TEXTAREA\|NOSCRIPT\|TEMPLATE\)/.test(SB)&&/TPL_MAX_LEN = 700/.test(SB)&&/function trStr\(s\) \{[\s\S]{0,200}try \{/.test(SB));
check('Sprachwechsel-Ladebalken bleibt: fester 1200-ms-Timer, pointer-events none, kein animationend',/LANG_SWITCH_MS = 1200/.test(SB)&&/pointerEvents = 'none'/.test(SB)&&!/onAnimationEnd=|addEventListener\(['"]animationend/i.test(SB));
console.log(res.every(Boolean)?'\nALLE TESTS BESTANDEN':'\nTESTS FEHLGESCHLAGEN: '+res.filter(x=>!x).length);
