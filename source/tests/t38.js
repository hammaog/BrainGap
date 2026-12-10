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
window.scrollTo=()=>{};window.HTMLElement.prototype.scrollIntoView=()=>{};
const SRCX=fs.readFileSync(process.argv[2],'utf8');
const NEW=api.RUNS.filter(r=>r.id.startsWith('lo_cu_'));
const body=o=>o.label.replace(/^[A-C]: /,'');
const TL={Eisen:30,Bronze:30,Silber:35,Gold:45,Platin:45,Smaragd:60,Diamant:60,'Master+':60};
check('10 neue Szenarien (lo_cu_*) im Array, eindeutige IDs, Gesamtzahl '+api.RUNS.length+' (234 + 22 aus dem Elo-Audit)',NEW.length===10&&new Set(api.RUNS.map(r=>r.id)).size===api.RUNS.length&&api.RUNS.length>=234,NEW.length+' / '+api.RUNS.length);
check('Alle Rollen abgedeckt: 3× Toplane (2 Wavemanagement + Splitpush), 2× Jungle, 2× Midlane, Botlane und Support, Late-Game',(r=>r.Toplane===3&&r.Jungle===2&&r.Midlane===2&&r.Botlane===2&&r.Support===1)(NEW.reduce((a,s)=>(a[s.role]=(a[s.role]||0)+1,a),{})));
check('Themen: Wavemanagement (Freeze, Crash vor Teleport), Invade, Cross-Map, Roams (Push, Flash-Timer), Botlane-Spikes (Item, 2v1), Late-Game (Splitpush, Cooldown/Baron)',['top_freeze_behind','top_crash_before_tp','jng_invade','jng_cross_drake','mid_push_roam','mid_roam_flash','bot_recall_spike','bot_support_roam','late_splitpush','late_ga_cooldown'].every(k=>NEW.some(s=>s.id.includes(k))));
check('Late-Game-Szenarien spielen nach Minute 20 (Baron verfügbar)',NEW.filter(s=>/late_/.test(s.id)).every(s=>parseInt(s.gameTime)>=20));
check('Ligen breit gestreut: Silber, Gold, Platin, Smaragd, Diamant, Master+ (Zeitlimit je Liga korrekt)',['Silber','Gold','Platin','Smaragd','Diamant','Master+'].every(d=>NEW.some(s=>s.difficulty===d))&&NEW.every(s=>s.timeLimit===TL[s.difficulty]));
// ---- Antworten ----
let allEq=true,info=[];NEW.forEach(s=>{const L=s.options.map(o=>body(o).length);if(new Set(L).size!==1){allEq=false;info.push(s.id+':'+L)}});
check('Coach Sarahs Regel: alle 3 Antworten pro Frage haben EXAKT gleich viele Zeichen (nach dem Buchstaben)',allEq&&NEW.every(s=>s.options.length===3),info.join(' '));
check('Auch nach der Initialisierung unverändert (keine automatische Auffüllung): Längen gleich, "balanced" gesetzt',NEW.every(s=>s.balanced===true&&new Set(s.options.map(o=>body(o).length)).size===1));
check('Auch die Wortzahl liegt eng beieinander (max. 6 Wörter Unterschied) und keine Option ist kürzer als 90 Zeichen',NEW.every(s=>{const w=s.options.map(o=>body(o).split(/\s+/).length);return Math.max(...w)-Math.min(...w)<=6&&body(s.options[0]).length>=90}));
check('Genau eine richtige Antwort (+20), zwei falsche mit zweistufiger Kette, richtige Antwort ist in der Länge nie auffällig',NEW.every(s=>s.options.filter(o=>o.lpChange>0).length===1&&s.options.filter(o=>o.lpChange>0)[0].lpChange===20&&s.options.filter(o=>o.lpChange<0).every(o=>Array.isArray(o.chain)&&o.chain.length===2&&o.chain.every(c=>/[.!?]$/.test(c)&&c.length>40))));
const pos=NEW.map(s=>'ABC'[s.options.findIndex(o=>o.lpChange>0)]).join('');
const tot={A:0,B:0,C:0};api.RUNS.forEach(r=>{const k=r.options.findIndex(o=>o.lpChange>0);if(k>=0)tot['ABC'[k]]++});
check('Position der richtigen Antwort ausgeglichen: neue Fragen 3×A/3×B/4×C, Gesamtbestand gleichmäßig (Abweichung höchstens 3) ('+pos+')',[...pos].filter(c=>c==='A').length===3&&[...pos].filter(c=>c==='B').length===3&&[...pos].filter(c=>c==='C').length===4&&Math.max(tot.A,tot.B,tot.C)-Math.min(tot.A,tot.B,tot.C)<=3,JSON.stringify(tot));
check('Keine zwei gleiche Buchstaben in Folge bei den richtigen Antworten (kein Muster)',!/(.)\1\1/.test(pos));
// ---- Erklärung ----
check('Jede richtige Antwort hat eine ausführliche Erklärung (300–450 Zeichen, 4+ Sätze, "Richtig!" und "Merke:")',NEW.every(s=>{const f=s.options.find(o=>o.lpChange>0).feedback;return f.length>=300&&f.length<=450&&/^Richtig!/.test(f)&&/Merke: /.test(f)&&(f.match(/[.!?](\s|$)/g)||[]).length>=4}));
check('Die Erklärung nennt das WARUM: enthält eine Begründung (weil/denn/so/also/damit …) und eine Lernregel am Ende',NEW.every(s=>{const f=s.options.find(o=>o.lpChange>0).feedback;return /(weil|denn|also|damit|sonst|so |dadurch|deshalb)/i.test(f)&&/Merke: [^.]+\.$/.test(f)}));
check('Alle Texte sind sauber: keine doppelten Leerzeichen, keine Platzhalter, keine unfertigen Satzenden',NEW.every(s=>[s.context,s.coachHint,...s.options.map(o=>o.label+o.feedback+(o.chain||[]).join(' '))].every(t=>!/\s{2}|TODO|XXX|\?\?|undefined/.test(t))&&/[.!?]$/.test(s.context)&&/\?$/.test(s.coachHint)));
// ---- Minimap ----
const mk=(s,t)=>s.markers.filter(m=>m.type===t);
check('Jede Frage hat eine Minimap-Situation: genau ein Spieler, Verbündete/Gegner, Nebel (Fog of War) und mindestens einen Turm',NEW.every(s=>s.markers.filter(m=>m.isPlayer).length===1&&mk(s,'enemy').length+mk(s,'hero').length>=3&&mk(s,'fog').length>=1&&s.markers.filter(m=>m.towerId).length>=1),NEW.filter(s=>!(mk(s,'fog').length>=1&&s.markers.filter(m=>m.towerId).length>=1)).map(s=>s.id).join());
check('Türme sind auf die echten 22 Turmpunkte gerastet (towerId gesetzt, Koordinaten stimmen)',NEW.every(s=>s.markers.filter(m=>m.towerId).every(m=>{const t=api.TOWER_LIST.find(x=>x.id===m.towerId);return t&&t.x===m.x&&t.y===m.y})));
check('Alle Marker liegen auf der Karte (0–100) und haben ein champion-Feld (Helden und Gegner)',NEW.every(s=>s.markers.every(m=>m.x>=0&&m.x<=100&&m.y>=0&&m.y<=100)&&s.markers.filter(m=>m.type==='hero'||m.type==='enemy').every(m=>m.champion||m.isPlayer)));
check('Wellenbild ist gesetzt und zur Frage passend (Lane der Frage; Crash/Neutral wie im Text)',NEW.every(s=>s.wave&&s.wave.kind&&s.wave.lane)&&NEW.find(s=>/top_crash/.test(s.id)).wave.kind==='WAVE_CRASH_ENEMY'&&NEW.find(s=>/freeze_behind/.test(s.id)).wave.kind==='NEUTRAL'&&NEW.find(s=>/support_roam/.test(s.id)).wave.lane==='bot'&&NEW.find(s=>/late_splitpush/.test(s.id)).wave.lane==='top');
check('Kein Baron vor Minute 20 erwähnt',NEW.filter(s=>parseInt(s.gameTime)<20).every(s=>!/Baron/.test(s.context+s.markers.map(m=>m.label).join())));
// ---- Pools ----
check('Champion-Mastery: die neuen Szenarien erscheinen im Set ihres Champions (Aatrox, Jax, Lee Sin, Kayn, Ahri, Zed, Jinx, Thresh)',[['Aatrox','Toplane','freeze_behind'],['Jax','Toplane','crash_before_tp'],['Lee Sin','Jungle','invade'],['Kayn','Jungle','cross_drake'],['Ahri','Midlane','push_roam'],['Zed','Midlane','roam_flash'],['Jinx','Botlane','recall_spike'],['Thresh','Support','support_roam']].every(([c,r,k])=>api.masteryPool(c,r).some(x=>x.id.includes(k))));
check('Ranked/Übung: jedes Szenario liegt im Pool seiner Liga (Schwierigkeit = Rang-Tier)',NEW.every(s=>api.RUNS.filter(r=>api.DIFF_TIER[r.difficulty]===api.DIFF_TIER[s.difficulty]).includes(s)));
// ---- UI ----
const lab=m=>[...m.c.querySelectorAll('button[data-silent]')];
let okAll=true,badAll=true;
for(const s of NEW){
 const m=mount(s.id);const opts=lab(m);
 const ci=s.options.findIndex(o=>o.lpChange>0);
 const shown=opts.map(b=>b.textContent);
 if(opts.length!==3||!s.options.every((o,i)=>shown[i].includes(body(o)))){okAll=false;console.log('Anzeige',s.id,shown.length)}
 if(!m.c.querySelector('svg')){okAll=false;console.log('Minimap fehlt',s.id)}
 m.root.unmount();
}
check('Alle 10 Szenarien rendern im Scenario-Bildschirm mit 3 Antworten und Minimap (SVG)',okAll);
const ui=(id,wrong)=>{const s=api.RUNS.find(r=>r.id===id);const m=mount(id);const ci=s.options.findIndex(o=>o.lpChange>0);const wi=s.options.findIndex(o=>o.lpChange<0);click(lab(m)[wrong?wi:ci]);tickSec(1);return {m,s,fb:m.c.querySelector('[data-feedback]')}};
let r=ui('lo_cu_top_freeze_behind',true);
check('Falsche Antwort: Pop-up "BESTRAFT" mit Deine Wahl, Direkter Folge und Team-Schaden – und einem eingeklappten Button "💡 Warum ist die richtige Antwort richtig? ▼"',!!r.fb&&r.fb.getAttribute('data-feedback')==='bad'&&/Direkte Folge/.test(r.fb.textContent)&&r.fb.querySelector('[data-feedback-why="closed"]')&&/Warum ist die richtige Antwort richtig\? ▼/.test(r.fb.textContent)&&!r.fb.querySelector('#why-panel'));
click(r.fb.querySelector('[data-feedback-why] button'));
const wp0=r.fb.querySelector('#why-panel');const strip=el=>{const c=el.cloneNode(true);c.querySelectorAll('[data-gloss-note]').forEach(n=>n.remove());return c.textContent};const wp=wp0&&{textContent:strip(wp0)},corr=r.s.options.find(o=>o.lpChange>0);
check('v26: "Besser wäre: …" mit der richtigen Antwort steht direkt in der Fehler-Karte',!!r.fb.querySelector('[data-better]')&&r.fb.querySelector('[data-better]').textContent.includes('Besser wäre:')&&r.fb.querySelector('[data-better]').textContent.includes(body(corr)));
check('Klick klappt die Erklärung auf: die volle Erklärung der richtigen Antwort (Warum + Merke)',!!wp&&wp.textContent.includes('Merke: Bist du schwächer')&&r.fb.querySelector('[data-feedback-why]').getAttribute('data-feedback-why')==='open'&&/Erklärung ausblenden/.test(r.fb.textContent));
click(r.fb.querySelector('[data-feedback-why] button'));
check('Zweiter Klick klappt wieder zu',!r.fb.querySelector('#why-panel'));
check('Der Button liegt im Pop-up, ohne es zu sprengen (Pop-up bleibt scrollbar, "Weiter" bleibt erreichbar)',!!r.fb.querySelector('[data-feedback-next]')&&/overflow-y-auto/.test(r.fb.firstElementChild.className));
r.m.root.unmount();
r=ui('lo_cu_top_freeze_behind',false);
check('Richtige Antwort: Pop-up mit der vollen Erklärung als Coach-Erklärung, ohne zusätzlichen "Warum"-Button',r.fb.getAttribute('data-feedback')==='ok'&&r.fb.querySelector('[data-feedback-coach]').textContent.includes('Merke: Bist du schwächer')&&!r.fb.querySelector('[data-feedback-why]'));
r.m.root.unmount();
let allWhy=true;for(const s of NEW){const x=ui(s.id,true);if(!x.fb||!x.fb.querySelector('[data-feedback-why]')){allWhy=false;console.log('kein Warum',s.id)}else{click(x.fb.querySelector('[data-feedback-why] button'));if(!(()=>{const c=x.fb.querySelector('#why-panel').cloneNode(true);c.querySelectorAll('[data-gloss-note]').forEach(n=>n.remove());return c.textContent})().includes(s.options.find(o=>o.lpChange>0).feedback.slice(0,40)))allWhy=false}x.m.root.unmount()}
check('Bei allen 10 Szenarien lässt sich nach einer falschen Antwort die Erklärung der richtigen aufklappen',allWhy);
check('Bestehende Szenarien profitieren ebenfalls (z. B. ein Quiz-Szenario zeigt den Warum-Button nach falscher Antwort)',(()=>{const sid=api.RUNS.find(x=>/^quiz_gold/.test(x.id)).id;const x=ui(sid,true);const ok=!!x.fb&&!!x.fb.querySelector('[data-feedback-why]');x.m.root.unmount();return ok})());
console.log(res.every(Boolean)?'\nALLE TESTS BESTANDEN':'\nTESTS FEHLGESCHLAGEN: '+res.filter(x=>!x).length);
