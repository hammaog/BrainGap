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
const TODAY=new Date().toISOString().slice(0,10);
const $b=(root,t)=>[...root.querySelectorAll('button')].find(b=>b.textContent.includes(t));
const fmtG=g=>(g>=0?'+':'-')+Math.abs(g).toLocaleString('de-DE')+'g';
const played=[];const origPlay=api.Sound.play;api.Sound.play=t=>{played.push(t)};
const GOLD={rank:{step:12,lp:30},history:[],hearts:2,profile:{name:'Tester',role:'Midlane',champion:'Lux',status:'online',note:'',startStep:12,hiddenMmr:1250,winStreak:0,icon:29},mastery:{},xp:0};
const boot=(over={})=>{LS.clear();LS.setItem('braingap.v2',JSON.stringify({...GOLD,...over}));return mountEl(React.createElement(api.App));};
const dismissLevel=m=>{const d=m.c.querySelector('[aria-label="Level-Up"]');if(d)click($b(d,'Weiter'));};
const openRanked=(m,roleText)=>{click([...m.c.querySelectorAll('button')].find(b=>b.textContent.includes('Ranked Match')&&!b.getAttribute('aria-label')));
 const dlg=m.c.querySelector('[role="dialog"]');click($b(dlg,'Match-Simulation'));click([...dlg.querySelectorAll('button')].find(b=>b.textContent.trim()===roleText));click([...dlg.querySelectorAll('button')].find(b=>b.textContent.trim()==='Start'));};
const curMv=m=>{const all=Object.values(api.DYN).filter(s=>s.mv2);for(let i=all.length-1;i>=0;i--)if(m.c.textContent.includes(all[i].context))return all[i];return null;};
const answer=(m,ok)=>{const sc=curMv(m);let idx=sc.options.findIndex(o=>ok?o.lpChange>0:(o.lpChange<0&&o.ev&&o.ev.death));if(idx<0)idx=sc.options.findIndex(o=>ok?o.lpChange>0:o.lpChange<0);sc._chosen=sc.options[idx];click([...m.c.querySelectorAll('button[data-silent]')][idx]);return sc;};   // v26: falsch = möglichst eine Antwort, deren Folge ein Tod ist
const nextBtn=m=>[...m.c.querySelectorAll('button')].find(b=>/WEITER ZU (?:PHASE|FRAGE) \d|ZUM ENDERGEBNIS/.test(b.textContent));
const champsIn=m=>{const out=new Set();[...m.c.querySelectorAll('img,image')].filter(e=>!e.closest('header')).forEach(e=>{const u=e.src||e.getAttribute('href')||'';const mm=/champion\/([A-Za-z]+)\.png/.exec(u);if(mm)out.add(mm[1].toLowerCase());});return out;};

// ===== 1) Ready Check =====
let m=boot();played.length=0;
openRanked(m,'Mid');
check('Ready Check: "SPIEL GEFUNDEN!" mit Countdown 10 und Button [Annehmen]',m.txt().includes('SPIEL GEFUNDEN!')&&m.c.querySelector('[data-ready-count]').textContent==='10'&&!!$b(m.c,'Annehmen'));
check('Tiefer Gong über die Web Audio API beim Ready Check (ready_gong)',played.includes('ready_gong')&&typeof api.Sound.PROFILES.ready_gong==='function');
tickSec(4);check('Countdown läuft herunter (10 -> 6)',m.c.querySelector('[data-ready-count]').textContent==='6',m.c.querySelector('[data-ready-count]').textContent);
tickSec(7);check('Ablauf der 10 Sekunden: Ready Check endet, zurück im Dashboard ohne Match',!m.txt().includes('SPIEL GEFUNDEN!')&&m.txt().includes('Daily Run'));
m.unmount();
m=boot();openRanked(m,'Mid');click($b(m.c,'Ablehnen'));
check('Ablehnen: zurück ins Dashboard, kein Herz verloren',m.txt().includes('Daily Run')&&saved().hearts===2);m.unmount();

// ===== 2) Champion-Wahl, Ladebildschirm, Gameplan =====
m=boot();openRanked(m,'Mid');click($b(m.c,'Annehmen'));
check('Champion-Auswahl: dein Main (Lux) ist vorgewählt, Bestätigen-Button',m.txt().includes('Champion-Auswahl')&&!!$b(m.c,'Bestätigen: Lux'));
click($b(m.c,'Bestätigen: Lux'));
const slots=sd=>[...m.c.querySelectorAll(`[data-lineup="${sd}"] [data-champ-slot]`)].map(e=>e.getAttribute('data-champ-slot'));
const blue=slots('blue'),red=slots('red');
check('Ladebildschirm: Dein Team (Blau) und Gegner (Rot), je 5 Champions',m.txt().includes('Dein Team (Blau)')&&m.txt().includes('Gegner (Rot)')&&blue.length===5&&red.length===5,blue.join()+' | '+red.join());
check('10 verschiedene Champions, du bist auf deiner Rolle (Mid) gesetzt',new Set([...blue,...red]).size===10&&blue[2]==='Lux');
check('Beschwörer-Icon (Data Dragon) und Name bei deinem Slot',!![...m.c.querySelectorAll('[data-lineup="blue"] img')].find(i=>/profileicon\/29\.png/.test(i.src))&&m.txt().includes('Tester'));

toPlan(m);
const opts=[...m.c.querySelectorAll('button[data-arch]')];const win=planCorrect(m);
check('Gameplan-Screen: Draft-Analyse mit 3 Optionen, genau eine ist die richtige Antwort',m.txt().includes('Analysiere den gegnerischen Draft')&&opts.length===3&&opts.filter(o=>o.getAttribute('data-arch')===win).length===1&&!!m.c.querySelector('[data-plan-kind]'));
const quest0=api.questIds(TODAY);const planQuest=quest0.includes('plan1')?150:0;
click(opts.find(o=>o.getAttribute('data-arch')===win));
check('Richtige Win-Condition: "Gameplan verstanden! +50 Taktik-XP"',m.txt().includes('Gameplan verstanden! +50 Taktik-XP'));
dismissLevel(m);
check('+50 XP (plus ggf. Quest) werden gebucht',saved().xp===50+planQuest,saved().xp+' erwartet '+(50+planQuest));
check('Gameplan gibt XP nur einmal (zweiter Klick ändert nichts)',(()=>{click(opts.find(o=>o.getAttribute('data-arch')!==win));return saved().xp===50+planQuest})());
m.unmount();
m=boot();openRanked(m,'Mid');click($b(m.c,'Annehmen'));click($b(m.c,'Bestätigen: Lux'));
const blue2=slots('blue');toPlan(m);const w2=planCorrect(m);
click([...m.c.querySelectorAll('button[data-arch]')].find(o=>o.getAttribute('data-arch')!==w2));
check('Falsche Win-Condition: Erklärung statt XP',m.txt().includes('Nicht ganz.')&&saved().xp===0);m.unmount();

// ===== 3) Match: feste Besetzung, Spielzustand, HUD, Banner =====
m=boot();played.length=0;openRanked(m,'Mid');click($b(m.c,'Annehmen'));click($b(m.c,'Bestätigen: Lux'));
const L={blue:slots('blue'),red:slots('red')};const lineupNames=[...L.blue,...L.red];
toPlan(m);click(planBtn(m,true));dismissLevel(m);
click($b(m.c,'Phase 1 starten'));
const allPool=[...new Set(api.ROLES_ORDER.flatMap(r=>Object.keys(api.ROLE_POOL[r])))];
const DD_ALIAS={wukong:'monkeyking',renataglasc:'renata',nunuwillump:'nunu'};   // Bild-IDs bei Data Dragon heißen anders als der Champion (Wukong -> MonkeyKing.png)
const lnorm=new Set(lineupNames.map(api.normName).flatMap(n=>[n,DD_ALIAS[n]].filter(Boolean)));
const outcomes=[true,false,false,true,true];let st=api.MV2_START,state='EVEN';const phaseLog=[];
let foreign=[],badImg=[];
check('Phase 1: HUD startet bei 0 ⚔️ 0, KDA 0 / 0 / 0, Gold +0g',m.c.querySelector('[data-hud="tk"]').textContent==='0'&&m.c.querySelector('[data-hud="kda"]').textContent==='0 / 0 / 0'&&m.c.querySelector('[data-hud="gold"]').textContent==='+0g');
for(let i=0;i<5;i++){
 const sc=curMv(m);phaseLog.push([sc.mv2.phase,sc.mv2.state]);
 // feste Besetzung: nur die 10 Champions des Lineups im Text und auf der Karte
 const body=m.c.textContent;allPool.filter(c=>!lineupNames.includes(c)).forEach(c=>{if(new RegExp('(?<![\\p{L}])'+c.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?![\\p{L}])','u').test(body))foreign.push('Phase '+(i+1)+': '+c)});
 champsIn(m).forEach(c=>{if(!lnorm.has(c))badImg.push('Phase '+(i+1)+': '+c)});
 const expectState=state;
 if(sc.mv2.state!==expectState||sc.mv2.phase!==i+1)foreign.push('Zustand/Phase falsch '+sc.mv2.phase+'/'+sc.mv2.state+' statt '+(i+1)+'/'+expectState);
 answer(m,outcomes[i]);
 const ev=sc._chosen.ev;   // tatsächlich gespielte Antwort (v26: Ereignis hängt an der Antwort)
 st=api.applyEv(st,ev);state=api.nextState(state,outcomes[i]);
 const hud=m.c.querySelector('[data-hud="kda"]').textContent;
 if(hud!==`${st.k} / ${st.d} / ${st.a}`||m.c.querySelector('[data-hud="tk"]').textContent!==String(st.tk)||m.c.querySelector('[data-hud="ek"]').textContent!==String(st.ek)||m.c.querySelector('[data-hud="gold"]').textContent!==fmtG(st.gold))foreign.push('HUD Phase '+(i+1)+': '+hud);
 if(i===0){check('Phase 1 richtig: Banner passend zum Ereignis (Kill-Banner "Lux ⚔️ <Gegner> ELIMINIERT!" mit +300g bzw. "VORTEIL GESICHERT!")',(()=>{if(ev.kill){const b=m.c.querySelector('[data-banner="kill"]');return !!b&&b.textContent.includes('Lux ⚔️ '+L.red[2]+' ELIMINIERT!')&&b.textContent.includes(fmtG(ev.gold))}return !!m.c.querySelector('[data-banner="good"]')&&!m.c.querySelector('[data-banner="kill"]')})());
  check('HUD sofort synchron mit dem Ereignis der gespielten Variante (Team, KDA, Gold)',m.c.querySelector('[data-hud="tk"]').textContent===String(st.tk)&&hud===`${st.k} / ${st.d} / ${st.a}`&&m.c.querySelector('[data-hud="gold"]').textContent===fmtG(st.gold));
  tickSec(4);check('Banner bleiben im Pop-up stehen, bis der Spieler selbst weiterklickt (kein Timer)',!!m.c.querySelector('[data-banners]'));}
 if(i===1)check('Phase 2 falsch: roter Flash und "DU WURDEST ELIMINIERT!" genau dann, wenn die Antwort einen Tod bedeutet',ev.death?(!!m.c.querySelector('[data-banner="death"]')&&m.c.querySelector('[data-banner="death"]').textContent==='DU WURDEST ELIMINIERT!'&&!!m.c.querySelector('.redflash')):!m.c.querySelector('[data-banner="death"]'));
 if(i===3)check('Phase 4 (Rückstand): Objective-Banner entspricht der Variante ('+(ev.obj||'keines')+')',ev.obj?(!!m.c.querySelector('[data-banner="obj"]')&&m.c.querySelector('[data-banner="obj"]').textContent===ev.obj):!m.c.querySelector('[data-banner="obj"]'));
 click(nextBtn(m));
}
check('Besetzung fest: in allen 5 Phasen kein Champion außerhalb der 10 im Text ('+foreign.length+' Abweichungen)',foreign.length===0,foreign.slice(0,3).join(' | '));
check('Besetzung fest: auch auf der Minimap nur die 10 Champions',badImg.length===0,badImg.slice(0,3).join(' | '));
check('Spielzustand-Folge EVEN > AHEAD > EVEN > BEHIND > EVEN: '+phaseLog.map(x=>x[1]).join(' > '),JSON.stringify(phaseLog)===JSON.stringify([[1,'EVEN'],[2,'AHEAD'],[3,'EVEN'],[4,'BEHIND'],[5,'EVEN']]));
// ===== 4) End-Screen =====
check('End-Screen: VICTORY bei 3 von 5',m.txt().includes('VICTORY')&&m.txt().includes('Match Complete · 3 von 5 richtig'));
check('End-Screen: KDA, Team-Statistik, Gold-Lead stimmen mit dem HUD überein',(()=>{const q=k=>m.c.querySelector(`[data-end="${k}"]`).textContent;return q('kda')===`${st.k} / ${st.d} / ${st.a}`&&q('team')===`${st.tk} : ${st.ek}`&&q('gold')===fmtG(st.gold)})(),(()=>{const q=k=>m.c.querySelector(`[data-end="${k}"]`)&&m.c.querySelector(`[data-end="${k}"]`).textContent;return [q('kda'),q('team'),q('gold')].join(' | ')+' erwartet '+st.k+'/'+st.d+'/'+st.a+' | '+st.tk+':'+st.ek+' | '+fmtG(st.gold)})());
check('End-Screen: Leistungsnote nach den richtigen Runden (hier "A" bei 3 von 5, v23)',m.c.querySelector('[data-grade]').getAttribute('data-grade')==='A');
check('Fanfare (synthetischer Sieg-Sound) im End-Screen gespielt',played.includes('fanfare'));
const sv=saved();const qx=api.questIds(TODAY);const gain={ranked1:200,win1:250,plan1:150};const qXp=qx.reduce((a,id)=>a+(gain[id]||0),0);
dismissLevel(m);
check('Ranked Match gibt LP UND eine kleine MP-Menge: LP gestiegen, Lux +40 MP (Note A, v23)',(sv.rank.step*100+sv.rank.lp)>1230&&sv.mastery.Lux&&sv.mastery.Lux.mp===40,JSON.stringify(sv.rank)+' '+JSON.stringify(sv.mastery));
check('Historie-Eintrag enthält LP und MP',sv.history[0].lp>0&&sv.history[0].mp===40);
check('XP: Gameplan +50, Match +50 (plus Quests): '+(100+qXp),saved().xp===100+qXp,String(saved().xp));
m.unmount();
// Niederlage: LP und MP (Trost), Herz weg
m=boot({hearts:2,xp:0});openRanked(m,'Mid');click($b(m.c,'Annehmen'));click($b(m.c,'Bestätigen: Lux'));
toPlan(m);click(planBtn(m,false));click($b(m.c,'Phase 1 starten'));
let stl=api.MV2_START,stt='EVEN';for(let i=0;i<5;i++){const sc9=curMv(m);answer(m,false);stl=api.applyEv(stl,sc9.mv2.ev.bad);stt=api.nextState(stt,false);click(nextBtn(m));}
const sl=saved();
check('Niederlage 0/5: DEFEAT, LP weg, Herz weg, trotzdem +25 symbolische MP für Lux (Note D, v23)',m.txt().includes('DEFEAT')&&(sl.rank.step*100+sl.rank.lp)<1230&&sl.hearts===1&&sl.mastery.Lux.mp===25,JSON.stringify(sl.rank)+' h'+sl.hearts+' '+JSON.stringify(sl.mastery));
check('Niederlage: Note D (0 von 5), Tode höchstens 5 (nur Antworten, deren Folge ein Tod ist), Spielstand Rückstand',m.c.querySelector('[data-grade]').getAttribute('data-grade')==='D'&&+m.c.querySelector('[data-end="kda"]').textContent.split(' / ')[1]<=5);
m.unmount();
console.log(res.every(Boolean)?'\nALLE TESTS BESTANDEN':'\nTESTS FEHLGESCHLAGEN: '+res.filter(x=>!x).length);
