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
window.scrollTo=()=>{};window.HTMLElement.prototype.scrollIntoView=()=>{};api.Sound&&(api.Sound.play=()=>{});
const SRC0=fs.readFileSync(process.argv[2],'utf8');const SB=SRC0.split('<script type="text/babel">')[1];
const GOLD57={rank:{step:12,lp:30},history:[],hearts:3,profile:{name:'Tester',role:'Midlane',champion:'Lux',status:'online',note:'',startStep:12,hiddenMmr:1250,winStreak:0,icon:29},mastery:{},xp:0,placement:{played:0,wins:0,done:true},vip:false};
const mountDash=()=>{LS.clear();LS.setItem('braingap.v2',JSON.stringify(GOLD57));return mountEl(React.createElement(api.App))};
const TIPS=api.TIPS,NT=TIPS.length;
const doyRef=(y,m,d)=>Math.round((new Date(y,m,d)-new Date(y-1,11,31))/86400000);
// ===== Pool =====
check('Pool: 25 bis 30 Tipps ('+NT+'), alle verschieden',NT>=25&&NT<=30&&new Set(TIPS).size===NT);
check('Jeder Tipp ist kompakt: unter 160 Zeichen (Deutsch) und weit unter der 700-Zeichen-Grenze',TIPS.every(t=>t.length<160),String(Math.max(...TIPS.map(t=>t.length))));
const ORIG=['Crash vor Recall','Slow Push: Baue etwa','Freeze: Halte','Baron spawnt seit Patch 26.1','Zhonya\'s gibt 2,5 Sekunden Stasis','Flash hat 300 Sekunden','Smite macht 600','Prio bedeutet','Der Turm beschießt zuerst','Level 2 in der Botlane','Control Wards kosten 75','Cheater Recall','Der Scuttle Crab spawnt um 2:55','Elder Immolation'];
check('Die 14 bisherigen Tipps bleiben erhalten, der Zhonya-Tipp ist im Pool',ORIG.every(o=>TIPS.some(t=>t.includes(o)))&&TIPS.some(t=>/Zhonya/.test(t)));
const CATS={'Slow Push (nur Caster-Minions)':/Slow Push: Töte nur die Caster/,'Freeze-Bedingungen':/Freeze braucht/,'Crash-Regel vor Roams':/Crash vor dem Roam/,'Recall auf Cannon-Welle':/Recall auf die Kanonen-Welle/,'Tempo nach Shove':/Tempo nach dem Shove/,'Full Clear 3:15 bis 3:30':/3:15 bis 3:30/,'Deep Wards an Buffs':/Deep Ward am gegnerischen Buff/,'Scuttle-Prio':/Scuttle-Prio/,'Level-2-Spike Sololane':/Level 2 auf der Sololane/,'Flash-Timer 300 s im Chat':/Flash-Timer der Gegner \(300 Sekunden\) im Chat/,'Cross-Map (Herald/Türme)':/Cross-Map-Play[\s\S]*Herald/,'Teamfight-Spacing':/Teamfight-Spacing/,'Zhonya':/Zhonya/};
check('Alle Kategorien sind abgedeckt: '+Object.keys(CATS).length+' Themen aus Wave, Recall, Jungle, Level/Cooldown, Objectives, Teamfight',Object.entries(CATS).every(([k,re])=>TIPS.some(t=>re.test(t))),Object.entries(CATS).filter(([k,re])=>!TIPS.some(t=>re.test(t))).map(x=>x[0]).join(','));
// ===== Tageswechsel =====
check('Formel (Tag des Jahres) % Anzahl: 1. Januar, 12. Oktober und 31. Dezember stimmen mit einer unabhängigen Berechnung überein',[[2026,0,1],[2026,9,12],[2026,11,31],[2028,11,31]].every(([y,m,d])=>api.tipIndexForDate(new Date(y,m,d))===doyRef(y,m,d)%NT),'');
const idxs=[];for(let k=0;k<NT;k++)idxs.push(api.tipIndexForDate(new Date(2026,5,1+k)));
check('An '+NT+' aufeinanderfolgenden Tagen erscheint jeder Tipp genau einmal (reine Rotation)',new Set(idxs).size===NT);
check('Nach '+NT+' Tagen kehrt derselbe Tipp zurück, am selben Tag bleibt er gleich',api.tipIndexForDate(new Date(2026,5,1))===api.tipIndexForDate(new Date(2026,5,1+NT))&&api.tipIndexForDate(new Date(2026,5,1,8))===api.tipIndexForDate(new Date(2026,5,1,23,59)));
const dayCheck=(y,m,d)=>{clock.setSystemTime(new Date(y,m,d,12,0,0));const a=mountDash();const t=a.c.querySelector('[data-tip-text]').textContent;a.unmount();document.body.innerHTML='<div id="root"></div>';return t};
const t1=dayCheck(2026,9,12),t2=dayCheck(2026,9,13),t1b=dayCheck(2026,9,12);
check('Dashboard zeigt am Tag den Tipp (Tag des Jahres % Anzahl), am Folgetag den nächsten, am selben Tag wieder denselben',t1===TIPS[doyRef(2026,9,12)%NT]&&t2===TIPS[doyRef(2026,9,13)%NT]&&t1!==t2&&t1===t1b,t1.slice(0,40));
// ===== Würfel-Button =====
clock.setSystemTime(new Date(2026,9,12,12,0,0));
const app=mountDash();
const txt=()=>app.c.querySelector('[data-tip-text]');const btn=app.c.querySelector('[data-tip-refresh]');
check('Dezenter Würfel-Button in der Kachel (aria-label "Neuer Tipp", 44x44 px Touch-Fläche)',!!btn&&btn.getAttribute('aria-label')==='Neuer Tipp'&&/h-\[44px\] w-\[44px\]/.test(btn.className)&&btn.textContent==='🎲');
check('Stabile Kachelhöhe: der Tipp-Text hat min-height (6rem), die Kachel springt nicht',/min-h-\[6rem\]/.test(txt().className)&&/min-h-\[6rem\]/.test(SB));
const before=txt().textContent;
click(btn);
check('Klick: weicher Fade (opacity 0 mit transition 180 ms), der Text bleibt zunächst gleich',txt().style.opacity==='0'&&/opacity 180ms ease/.test(txt().style.transition)&&txt().textContent===before);
click(btn);tick(100);
check('Ein zweiter Klick während des Fades wird ignoriert',txt().textContent===before);
tick(100);
const after=txt().textContent;
check('Nach 180 ms erscheint ein anderer Tipp aus dem Pool und blendet wieder ein (opacity 1)',after!==before&&TIPS.includes(after)&&txt().style.opacity==='1');
let same=0,seen=new Set([after]),prev=after;
for(let k=0;k<80;k++){click(btn);tick(200);const c=txt().textContent;if(c===prev)same++;seen.add(c);prev=c}
check('80 weitere Klicks: nie zweimal derselbe Tipp hintereinander, alle stammen aus dem Pool, viele verschiedene erscheinen',same===0&&[...seen].every(t=>TIPS.includes(t))&&seen.size>=20,seen.size+' verschiedene');
check('Der Kachel-Titel bleibt "Pro-Taktik-Tipp des Tages" und die Kachel behält data-tip',app.c.querySelector('[data-tip]').textContent.includes('Pro-Taktik-Tipp des Tages'));
app.unmount();document.body.innerHTML='<div id="root"></div>';
// ===== Zweisprachig =====
api.setLangGlobal('en');
let miss=[],long=[];for(const t of TIPS){const e=api.T(t);if(e===t)miss.push(t.slice(0,40));if(e.length>=160||t.length>=700)long.push(t.slice(0,30))}
check('Alle '+NT+' Tipps stehen im englischen Wörterbuch (keine Lücken), jeder Text unter 160 Zeichen',miss.length===0&&long.length===0,miss.slice(0,3).join(' | ')+long.join(','));
check('Die Tipps sind exakte Wörterbuch-Treffer (nicht über Vorlagen)',TIPS.every(t=>api.EN_UI[t]!==undefined));
const ae=mountDash();api.flushDom();
const et=ae.c.querySelector('[data-tip-text]').textContent;
check('Englisch: Kachel zeigt den englischen Tipp und "New tip"',et===api.T(TIPS[api.tipIndexForDate(new Date(2026,9,12,12))])&&/Pro Tactics Tip of the Day/.test(ae.c.querySelector('[data-tip]').textContent)&&ae.c.querySelector('[data-tip-refresh]').getAttribute('aria-label')==='New tip',et.slice(0,50));
click(ae.c.querySelector('[data-tip-refresh]'));tick(200);api.flushDom();
const e2=ae.c.querySelector('[data-tip-text]').textContent;
check('Englisch: nach dem Würfeln erscheint ein anderer englischer Tipp',e2!==et&&TIPS.some(t=>api.T(t)===e2),e2.slice(0,40));
ae.unmount();api.setLangGlobal('de');
check('Quelltext: Rotation per (Tag des Jahres) % Länge, Zufallswahl immer verschieden vom aktuellen, kein Speichern nötig',/return doy % len;/.test(SB)&&/const randomOtherTip = i => \(i \+ 1 \+ Math\.floor\(Math\.random\(\) \* \(TIPS\.length - 1\)\)\) % TIPS\.length;/.test(SB));
console.log(res.every(Boolean)?'\nALLE TESTS BESTANDEN':'\nTESTS FEHLGESCHLAGEN: '+res.filter(x=>!x).length);
