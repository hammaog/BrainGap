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
window.scrollTo=()=>{};window.HTMLElement.prototype.scrollIntoView=()=>{};const realPlay=api.Sound.play;api.Sound.play=()=>{};
const SRC0=fs.readFileSync(process.argv[2],'utf8');const SB=SRC0.split('<script type="text/babel">')[1].split('</script>')[0];
const $b=(root,t)=>[...root.querySelectorAll('button')].find(b=>b.textContent.includes(t));
const nav=window.navigator;
const calls=[];
const setVib=fn=>Object.defineProperty(nav,'vibrate',{value:fn,configurable:true,writable:true});
const rmVib=()=>{try{delete nav.vibrate}catch(e){}if('vibrate' in nav)Object.defineProperty(nav,'vibrate',{value:undefined,configurable:true,writable:true})};
const mockVib=()=>{calls.length=0;setVib(p=>{calls.push(Array.isArray(p)?p.slice():p);return true})};
const seed=(extra={})=>{LS.clear();LS.setItem('braingap.v2',JSON.stringify({rank:{step:12,lp:30},history:[],hearts:3,profile:{name:'Tester',role:'Midlane',champion:'Lux',status:'online',note:'',startStep:12,hiddenMmr:1250,winStreak:0,icon:29},mastery:{},xp:0,placement:{played:0,wins:0,done:true},vip:false,...extra}))};
// ===== 1) Haptik: Muster und Feature-Detection =====
mockVib();
check('Muster: richtig [40] ms, falsch oder Tod [70, 50, 90] ms',JSON.stringify(api.HAPTIC_PATTERNS.correct)==='[40]'&&JSON.stringify(api.HAPTIC_PATTERNS.wrong)==='[70,50,90]');
LS.clear();
check('Standard ohne gespeicherte Einstellung: aktiviert',api.Haptics.isOn()===true);
check('Richtig löst genau den Impuls [40] aus',api.Haptics.pulse('correct')===true&&calls.length===1&&JSON.stringify(calls[0])==='[40]');
calls.length=0;
check('Falsch löst den Doppel-Impuls [70, 50, 90] aus',api.Haptics.pulse('wrong')===true&&calls.length===1&&JSON.stringify(calls[0])==='[70,50,90]');
calls.length=0;api.Haptics.setOn(false);
check('Ausgeschaltet (localStorage braingap_haptics = 0): keine Vibrationsaufrufe',LS.getItem('braingap_haptics')==='0'&&api.Haptics.isOn()===false&&api.Haptics.pulse('correct')===false&&api.Haptics.pulse('wrong')===false&&calls.length===0);
api.Haptics.setOn(true);
check('Wieder eingeschaltet (braingap_haptics = 1): es vibriert wieder',LS.getItem('braingap_haptics')==='1'&&api.Haptics.pulse('correct')===true&&calls.length===1);
calls.length=0;LS.setItem('braingap_haptics','kaputt');
check('Ein ungültiger gespeicherter Wert gilt als aktiviert (nur "0" schaltet aus)',api.Haptics.isOn()===true);
check('Unbekannte Muster-Namen lösen nichts aus',api.Haptics.pulse('xyz')===false&&calls.length===0);
LS.clear();rmVib();
check('Feature-Detection: ohne navigator.vibrate (z. B. iOS) kein Aufruf, kein Fehler, supported() = false',api.Haptics.supported()===false&&api.Haptics.pulse('correct')===false&&api.Haptics.pulse('wrong')===false);
setVib(()=>{throw new Error('blockiert')});
check('Wirft vibrate (z. B. gesperrt), bleibt die App stabil',(()=>{try{return api.Haptics.pulse('correct')===false}catch(e){return false}})());
check('Quelltext: Feature-Detection \'vibrate\' in navigator, Schalter-Schlüssel braingap_haptics',/'vibrate' in window\.navigator/.test(SB)&&/HAPTICS_KEY = 'braingap_haptics'/.test(SB));
// ===== 2) Haptik im Spiel: richtige und falsche Antworten =====
const answer=(id,good)=>{const m=mount(id);const sc=m.sc;const i=sc.options.findIndex(o=>good?o.lpChange>0:o.lpChange<0);const btns=[...m.c.querySelectorAll('button')].filter(b=>/^[ABC]/.test(b.textContent.trim()));click(btns[i]);tick(300);m.root.unmount();document.body.innerHTML='<div id="root"></div>'};
mockVib();LS.clear();
answer('top_smaragd_01',true);
check('Richtige Antwort im Szenario: ein Impuls [40] nach dem Lock-in',calls.length===1&&JSON.stringify(calls[0])==='[40]',JSON.stringify(calls));
mockVib();answer('top_smaragd_01',false);
check('Falsche Antwort im Szenario: Doppel-Impuls [70, 50, 90]',calls.length===1&&JSON.stringify(calls[0])==='[70,50,90]',JSON.stringify(calls));
mockVib();LS.setItem('braingap_haptics','0');answer('top_smaragd_01',true);answer('top_smaragd_01',false);
check('Bei ausgeschaltetem Schalter vibriert weder richtig noch falsch',calls.length===0,JSON.stringify(calls));
LS.clear();
mockVib();
{const m=mount('top_smaragd_01');for(let k=0;k<400&&!document.querySelector('[data-feedback]');k++)tick(1000);tick(300);
 check('Zeit abgelaufen zählt als falsche Entscheidung: Doppel-Impuls',calls.length>=1&&JSON.stringify(calls[calls.length-1])==='[70,50,90]',JSON.stringify(calls));m.root.unmount();document.body.innerHTML='<div id="root"></div>'}
// ===== 3) Einstellungs-Schalter =====
const toProfile=a=>click([...a.c.querySelectorAll('nav button')].find(b=>/Profil/.test(b.textContent)));
mockVib();seed();let app=mountEl(React.createElement(api.App));toProfile(app);
const row=()=>app.c.querySelector('[data-settings-haptics]'),sw=()=>app.c.querySelector('[data-haptics-switch]');
check('Profil > Einstellungen: Zeile "Vibration / Haptik" direkt neben der Sprachauswahl',!!row()&&/Vibration \/ Haptik/.test(row().textContent)&&row().parentElement===app.c.querySelector('[data-settings-lang]').parentElement);
check('Der Schalter ist standardmäßig an (role=switch, aria-checked=true) und eine große Touch-Fläche (min 44 px)',sw().getAttribute('role')==='switch'&&sw().getAttribute('aria-checked')==='true'&&/min-h-\[44px\]/.test(sw().className)&&!sw().disabled);
calls.length=0;click(sw());
check('Ausschalten: aria-checked=false, localStorage braingap_haptics = 0, keine Vibration dabei',sw().getAttribute('aria-checked')==='false'&&LS.getItem('braingap_haptics')==='0'&&calls.length===0);
app.unmount();document.body.innerHTML='<div id="root"></div>';
seed();LS.setItem('braingap_haptics','0');app=mountEl(React.createElement(api.App));toProfile(app);
check('Persistenz: nach einem Neustart bleibt der Schalter aus (gespeichert als 0)',sw().getAttribute('aria-checked')==='false');
calls.length=0;click(sw());
check('Einschalten: aria-checked=true, localStorage braingap_haptics = 1, kurze Vorschau [40]',sw().getAttribute('aria-checked')==='true'&&LS.getItem('braingap_haptics')==='1'&&calls.length===1&&JSON.stringify(calls[0])==='[40]');
app.unmount();document.body.innerHTML='<div id="root"></div>';
rmVib();seed();LS.removeItem('braingap_haptics');app=mountEl(React.createElement(api.App));toProfile(app);
check('Gerät ohne Vibration: der Schalter ist deaktiviert, aus (aria-checked=false) und erklärt es',sw().disabled===true&&sw().getAttribute('aria-checked')==='false'&&/unterstützt keine Vibration/.test(row().textContent));
calls.length=0;click(sw());
check('Gerät ohne Vibration: Klick ändert nichts und speichert nichts',LS.getItem('braingap_haptics')===null&&calls.length===0);
app.unmount();document.body.innerHTML='<div id="root"></div>';
// ===== 4) Englisch =====
mockVib();api.setLangGlobal('en');seed();app=mountEl(React.createElement(api.App));api.flushDom();toProfile(app);api.flushDom();
check('Englisch: "Vibration / Haptics", Hinweis und Tooltip übersetzt',/Vibration \/ Haptics/.test(row().textContent)&&/Short pulses for right and wrong answers\./.test(row().textContent)&&sw().getAttribute('title')==='Haptic feedback'&&sw().getAttribute('aria-label')==='Vibration / Haptics');
rmVib();app.unmount();document.body.innerHTML='<div id="root"></div>';seed();app=mountEl(React.createElement(api.App));api.flushDom();toProfile(app);api.flushDom();
check('Englisch ohne Vibrations-Unterstützung: "This device does not support vibration."',/This device does not support vibration\./.test(row().textContent));
app.unmount();document.body.innerHTML='<div id="root"></div>';api.setLangGlobal('de');mockVib();
// ===== 5) Startsound: weich, sauber eingepegelt =====
const evs=[];const oscList=[];
const mkG=()=>{const ev=[];const g={value:0,setValueAtTime(v,t){ev.push(['set',v,t])},exponentialRampToValueAtTime(v,t){ev.push(['exp',v,t])},linearRampToValueAtTime(v,t){ev.push(['lin',v,t])}};g.ev=ev;return g};
const mkN=()=>{const n={connect(){return n},disconnect(){},start(t){n.st=t},stop(t){n.sp=t},type:'',gain:mkG(),Q:{value:0,setValueAtTime(){},exponentialRampToValueAtTime(){}},detune:{value:0},frequency:{vals:[],value:0,setValueAtTime(v){this.vals.push(v)},exponentialRampToValueAtTime(){}},threshold:{value:0},knee:{value:0},ratio:{value:0},attack:{value:0},release:{value:0}};return n};
const gains=[];let compNode=null,masterNode=null;
class FakeAC2{constructor(){this.sampleRate=44100;this.currentTime=0;this.state='running';this.destination={}}
 createDynamicsCompressor(){compNode=mkN();return compNode}createGain(){const n=mkN();gains.push(n);return n}createBuffer(){return {getChannelData:()=>new Float32Array(8)}}createConvolver(){return mkN()}createOscillator(){const n=mkN();oscList.push(n);return n}createBiquadFilter(){return mkN()}createBufferSource(){return mkN()}resume(){return Promise.resolve()}}
window.AudioContext=FakeAC2;
api.Sound.play=realPlay;const Snd=api.Sound;Snd.setMuted(false);Snd.unlock();
const g0=gains.length;
Snd.play('welcome');
const voiceGains=gains.filter(g=>g.gain.ev.length>=3&&g.gain.ev[0][0]==='set');
const att=voiceGains.map(g=>g.gain.ev[1][2]-g.gain.ev[0][2]);
check('Startsound: jeder Einsatz startet bei praktisch null (0,0001) und steigt weich an (kein Knacken)',voiceGains.length>=8&&voiceGains.every(g=>g.gain.ev[0][1]<=0.001),String(voiceGains.length));
check('Weicher Attack: Grundtöne und Sweep mindestens 100 ms, Chime-Töne mindestens 15 ms, nichts unter 10 ms',Math.min(...att)>=0.015&&att.filter(a=>a>=0.1).length>=5,att.map(a=>a.toFixed(3)).join(','));
check('Sanftes Ausklingen: jede Hüllkurve endet wieder bei 0,0001 und der Oszillator läuft danach noch kurz weiter',voiceGains.every(g=>g.gain.ev[g.gain.ev.length-1][1]<=0.001)&&oscList.every(o=>o.sp>o.st));
check('Gedeckelte Pegel: keine Stimme über 0,5, Master 0,18',Math.max(...voiceGains.map(g=>g.gain.ev[1][1]))<=0.5&&gains.some(g=>g.gain.value===0.18)&&/VOLUME = 0\.18/.test(SB),'max '+Math.max(...voiceGains.map(g=>g.gain.ev[1][1])));
check('Limiter am Ausgang: Schwelle -12 dB, Verhältnis 14:1, Attack 3 ms, Release 200 ms',!!compNode&&compNode.threshold.value===-12&&compNode.ratio.value===14&&compNode.attack.value===0.003&&compNode.release.value===0.2);
const fq=oscList.map(o=>o.frequency.vals[0]);
check('Präzise Resonanzfrequenzen: A1 55 Hz, A2 110 Hz, Quinte E3 164,81 Hz, Akkord A5 880, C#6 1108,73, E6 1318,51',[55,110,164.81,880].every(f=>fq.includes(f))&&fq.some(f=>Math.abs(f-1108.73)<0.01)&&fq.some(f=>Math.abs(f-1318.51)<0.01),fq.join(','));
check('Rein synthetisch: nur Sinus und Dreieck (warm, kein Sägezahn), keine Audio-Datei, keine Sprachausgabe',oscList.every(o=>o.type==='sine'||o.type==='triangle')&&!/speechSynthesis|SpeechSynthesis|new Audio\(/.test(SB)&&!/['"`][^'"`\s]*\.(mp3|wav|ogg|m4a)['"`]/.test(SB));
check('Stummschalter bleibt gültig: stumm = kein neuer Oszillator',(()=>{const n=oscList.length;Snd.setMuted(true);Snd.play('welcome');const ok=oscList.length===n;Snd.setMuted(false);return ok})());
// ===== 6) Visuelle Veredelung der Antwort-Karten =====
const css=SRC0;
const kf=name=>{const m=css.match(new RegExp('@keyframes '+name+' \\{([^]*?\\})\\s*\\}'));return m?m[0]:''};
check('Animationen nur mit opacity und transform (keine Layout-Eigenschaften), Reduced-Motion schaltet sie ab',['hxin','hxreveal'].every(n=>{const k=kf(n);return k&&/opacity/.test(k)&&/transform/.test(k)&&!/(width|height|margin|padding|top|left|right|bottom|font)/.test(k)})&&/prefers-reduced-motion: reduce\) \{ \.hx-in,\.hx-reveal \{ animation:none; \} \}/.test(css));
// Ranked-Match: eine richtige, eine falsche Entscheidung und der End-Screen
mockVib();seed({hearts:3});
const m2=mountEl(React.createElement(api.App));
click([...m2.c.querySelectorAll('button')].find(b=>b.textContent.includes('Ranked Match')&&!b.getAttribute('aria-label')));
const dlg=m2.c.querySelector('[role="dialog"]');click($b(dlg,'Match-Simulation'));click([...dlg.querySelectorAll('button')].find(b=>b.textContent.trim()==='Mid'));click([...dlg.querySelectorAll('button')].find(b=>b.textContent.trim()==='Start'));click($b(m2.c,'Annehmen'));click($b(m2.c,'Bestätigen: Lux'));
toPlan(m2);click(planBtn(m2,true));click($b(m2.c,'Phase 1 starten'));
const curMv=()=>{const all=Object.values(api.DYN).filter(s=>s.mv2);for(let i=all.length-1;i>=0;i--)if(m2.c.textContent.includes(all[i].context))return all[i];return null};
const seq=[];let okCard=null,badCard=null,deathHaptic=null;
for(let ph=1;ph<=5;ph++){
  const sc=curMv();const good=ph%2===1;
  const idx=sc.options.findIndex(o=>good?o.lpChange>0:o.lpChange<0);
  calls.length=0;
  click([...m2.c.querySelectorAll('button[data-silent]')][idx]);tick(300);
  seq.push((calls[0]||[]).join('-'));
  const fb=document.querySelector('[data-feedback]');
  if(good&&!okCard)okCard=fb;if(!good&&!badCard){badCard=fb;badCard={ok:fb.getAttribute('data-feedback'),html:fb.innerHTML,card:fb.firstElementChild}}
  if(good&&okCard===fb)okCard={ok:fb.getAttribute('data-feedback'),html:fb.innerHTML,card:fb.firstElementChild};
  click(document.querySelector('[data-feedback-next]'));
}
check('Im Match: richtige Phasen vibrieren [40], Fehlentscheidungen (Tod) [70, 50, 90] in der richtigen Reihenfolge',seq.join(' | ')==='40 | 70-50-90 | 40 | 70-50-90 | 40',seq.join(' | '));
check('Richtige Antwort: Hextech-Glow in Cyan und Gold (box-shadow), weiche Einblendung (hx-in), Report-Block in Cyan',okCard&&okCard.card.getAttribute('data-glow')==='cyan-gold'&&/rgba\(10,\s*200,\s*185/.test(okCard.card.style.boxShadow)&&/rgba\(200,\s*155,\s*60/.test(okCard.card.style.boxShadow)&&/hx-in/.test(okCard.card.className)&&/data-ok-report/.test(okCard.html));
check('Fehlentscheidung: roter Rand-Glow und klar lesbarer Fehler-Report (Deine Wahl, Direkte Folge, Team-Schaden)',badCard&&badCard.card.getAttribute('data-glow')==='red'&&/rgba\(232,\s*64,\s*87/.test(badCard.card.style.boxShadow)&&/data-error-report/.test(badCard.html)&&/Direkte Folge/.test(badCard.html)&&/Team-Schaden/.test(badCard.html)&&/Deine Wahl/.test(badCard.html)&&/border-\[#E84057\]/.test(badCard.html));
check('Das Fehler-Feedback nennt die Folge auf der Map (v26: Gold-Verlust, bei Tod zusätzlich 💀 KDA) und die Karte behält ihre feste Breite (max-w-360, kein Layout-Sprung)',/Gold-Verlust|KDA/.test(badCard.html)&&/max-w-\[360px\]/.test(badCard.card.className));
const card=m2.c.querySelector('[data-endcard]');
check('End-Screen: Ergebnis-Karte mit Hextech-Glow (cyan/gold bei Sieg, rot bei Niederlage)',!!card&&/cyan-gold|red/.test(card.getAttribute('data-endglow'))&&/rgba/.test(card.style.boxShadow),card&&card.getAttribute('data-endglow'));
check('End-Screen: Rang- und XP-/LP-Zähler blenden weich ein (hx-reveal mit gestaffelter Verzögerung 120 und 260 ms)',(()=>{const a=m2.c.querySelector('[data-reveal="rank"]'),b=m2.c.querySelector('[data-reveal="counter"]');return !!a&&!!b&&/hx-reveal/.test(a.className)&&/hx-reveal/.test(b.className)&&a.style.animationDelay==='120ms'&&b.style.animationDelay==='260ms'})());
console.log(res.every(Boolean)?'\nALLE TESTS BESTANDEN':'\nTESTS FEHLGESCHLAGEN: '+res.filter(x=>!x).length);
