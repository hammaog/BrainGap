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
const SRC0=fs.readFileSync(process.argv[2],'utf8');const SB=SRC0.split('<script type="text/babel">')[1].split('</script>')[0];
const oscs=[],peaks=[],starts=[];
const mkNode=()=>{const n={connect(){return n},disconnect(){},start(t){starts.push(t)},stop(){},value:0,type:''};
 n.gain={value:0,setValueAtTime(){},exponentialRampToValueAtTime(v){peaks.push(v)},linearRampToValueAtTime(){}};
 ['Q','detune'].forEach(k=>{n[k]={value:0,setValueAtTime(){},exponentialRampToValueAtTime(){},linearRampToValueAtTime(){}}});
 n.frequency={value:0,vals:[],setValueAtTime(v){this.vals.push(v)},exponentialRampToValueAtTime(){},linearRampToValueAtTime(){}};return n};
class FakeAC{constructor(){this.sampleRate=44100;this.currentTime=0;this.state='running';this.destination={}}
 createDynamicsCompressor(){return mkNode()}createGain(){const g=mkNode();return g}createBuffer(){return {getChannelData:()=>new Float32Array(8)}}createConvolver(){return mkNode()}createOscillator(){const n=mkNode();oscs.push(n);return n}createBiquadFilter(){return mkNode()}createBufferSource(){return mkNode()}resume(){return Promise.resolve()}}
window.AudioContext=FakeAC;
const Sound=api.Sound;Sound.setMuted(false);Sound.unlock();
const spoken=[];window.speechSynthesis={cancel(){spoken.push('cancel')},speak(){spoken.push('speak')}};window.SpeechSynthesisUtterance=function(t){spoken.push('utterance')};
check('Keine Sprachausgabe im Quelltext (kein SpeechSynthesis, kein "What\'s up!")',!/speechSynthesis|SpeechSynthesis|What's up/i.test(SB));
let r=api.playWelcomeAudio();tick(1500);
check('Startsound läuft (Rückgabe true) und nutzt die Sprachausgabe nie, selbst wenn das Gerät sie hätte',r===true&&spoken.length===0,spoken.join(','));
const fr=oscs.map(o=>o.frequency.vals[0]);
check('Tiefer, satter Resonanzton: Sinus bei 110 Hz und Sub bei 55 Hz',fr.some(f=>f===110)&&fr.some(f=>f===55),fr.join(','));
check('Warmer Sweep A2 bis A4: Dreieck-Oszillator, tiefpassgefiltert (240 bis 2200 Hz), kein Sägezahn mehr',oscs.some(o=>o.type==='triangle')&&!oscs.some(o=>o.type==='sawtooth')&&/type: 'triangle', f0: 110, f1: 440[\s\S]{0,140}fsweep: \[240, 2200\]/.test(SB));
check('Nachhallender Kristall-Akkord in A-Dur: A5 (880), C#6 (1108,73) und E6 (1318,5) mit Hall-Anteil',fr.some(f=>f===880)&&fr.some(f=>Math.abs(f-1108.73)<0.1)&&fr.some(f=>Math.abs(f-1318.51)<0.1)&&/wet: 0\.65/.test(SB));
check('Gedeckelte Pegel: keine einzelne Stimme über 0,5, dazu Master-Gain 0,18 und Kompressor',peaks.length>8&&Math.max(...peaks)<=0.5&&/VOLUME = 0\.18/.test(SB)&&/createDynamicsCompressor/.test(SB),'max '+Math.max(...peaks));
check('Sofortiger Einsatz: erster Ton auf aktuelle Zeit plus 10 ms (keine künstliche Verzögerung)',Math.min(...starts)<=0.011,String(Math.min(...starts)));
const n0=oscs.length;Sound.setMuted(true);r=api.playWelcomeAudio();tick(1500);
check('Stummschalter respektiert: kein Ton, Rückgabe false',r===false&&oscs.length===n0);
Sound.setMuted(false);
let thrown=false;const ou=Sound.unlock;Sound.unlock=()=>{throw new Error('x')};try{r=api.playWelcomeAudio()}catch(e){thrown=true}Sound.unlock=ou;
check('Wirft die Audio-Schicht, bleibt die App stabil (try/catch, Rückgabe false)',!thrown&&r===false);
check('Quelltext: keine externe Audio-Datei',!/['"`][^'"`\s]*\.(mp3|wav|ogg|m4a)['"`]|new Audio\(/.test(SB));
console.log(res.every(Boolean)?'\nALLE TESTS BESTANDEN':'\nTESTS FEHLGESCHLAGEN: '+res.filter(x=>!x).length);
