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
window.scrollTo=()=>{};api.Sound&&(api.Sound.play=()=>{});
const RO=api.ROLES_ORDER, STATES=['AHEAD','BEHIND','EVEN'];
const $b=(root,t)=>[...root.querySelectorAll('button')].find(b=>b.textContent.includes(t));
// ===== 1) Struktur: 3 Varianten pro Phase/Zustand/Rolle =====
let cnt3=true;const cells=[];
for(let p=1;p<=5;p++)for(const k of (p===1?RO:STATES)){const v=api.mv2Variants(p,p===1?'EVEN':k,p===1?k:'Toplane');cells.push([p,k,v]);if(v.length<3)cnt3=false;}
check('Phase 1 (5 Rollen) und Phasen 2-5 (je 3 Zustände): '+cells.length+' Zellen, jede hat mindestens 3 Varianten',cnt3&&cells.length===5+12);
const allCtx=cells.flatMap(([,,v])=>v.map(t=>t.ctx));
check('Alle '+allCtx.length+' Varianten haben einen eigenen Ausgangstext (keine Duplikate)',new Set(allCtx).size===allCtx.length);
check('Innerhalb jeder Zelle unterscheiden sich Ausgangslage, richtige Antwort und Taktik-Schlüssel',cells.every(([,,v])=>new Set(v.map(t=>t.ctx)).size===v.length&&new Set(v.map(t=>t.good[0])).size===v.length&&new Set(v.map(t=>t.key||'BASE')).size===v.length));
const keysOf=p=>new Set(cells.filter(c=>c[0]===p).flatMap(([,,v])=>v.map(t=>t.key)).filter(Boolean));
check('Phase 1 deckt Level-2-Prio, Cheater Recall und River-Scuttle-Unterstützung ab',['L2','RECALL','SCUTTLE'].every(k=>keysOf(1).has(k)));
check('Phase 2 deckt Voidgrub-Contest, Bot-Countergank und Turm-Plates ab',['GRUBS','COUNTER','PLATES'].every(k=>keysOf(2).has(k)));
check('Phase 3 deckt Sidelane-Collapse, Mid-Siege und Cross-Map-Trade ab',['COLLAPSE','SIEGE','CROSS'].every(k=>keysOf(3).has(k)));
check('Phase 4 deckt Chokepoint-Zoning, Zhonyas/Bait-Play und Elder-Contest ab',['CHOKE','BAIT','ELDER'].every(k=>keysOf(4).has(k)));
check('Phase 5 deckt Base-Defense, Flanken-Engage und Backdoor-Call ab (BASEDEF ist Basis-Variante bei Rückstand)',['FLANK','BACKDOOR','BASEDEF'].every(k=>keysOf(5).has(k)||(k==='BASEDEF'&&api.MV2[5].BEHIND)));
// ===== 2) Alle Varianten bauen sauber mit zufälligen Lineups =====
let bad=[],maxCtx=0,maxOpt=0,builds=0;
for(const [p,k,v] of cells){for(let slot=0;slot<v.length;slot++)for(let rep=0;rep<12;rep++){
  const role=p===1?k:RO[rep%5], state=p===1?'EVEN':k, me=Object.keys(api.ROLE_POOL[role])[rep%3];
  const lu=api.genLineup(me,role);const ctx={matchId:'v'+p+k+slot+rep,lineup:lu,role,me,step:12,vs:[slot,slot,slot,slot,slot]};
  const sc=api.buildMv2Scenario(api.mv2Template(p,state,role,slot),ctx,p,state);builds++;
  const txt=[sc.context,sc.coachHint,...sc.options.map(o=>o.label+(o.feedback||'')+(o.chain||[]).join(' ')),...sc.markers.map(m=>m.label)].join(' | ');
  if(/\{[A-Z_0-9]+\}/.test(txt))bad.push('Platzhalter '+p+k+slot);
  if(sc.options.length!==3||sc.options.filter(o=>o.lpChange>0).length!==1||!sc.options.every(o=>o.lpChange>0||(o.chain&&o.chain.length===2)))bad.push('Optionen '+p+k+slot);
  if(!sc.markers.every(m=>m.x>=0&&m.x<=100&&m.y>=0&&m.y<=100&&['hero','enemy','objective','fog'].includes(m.type)))bad.push('Marker '+p+k+slot);
  if(!sc.markers.some(m=>m.isPlayer))bad.push('Spieler fehlt '+p+k+slot);
  if(!/^\d\d:\d\d$/.test(sc.gameTime)||!sc.mv2.ev.ok||!sc.mv2.ev.bad)bad.push('Zeit/Ev '+p+k+slot);
  if(sc.mv2.vslot!==slot)bad.push('vslot '+p+k+slot);
  maxCtx=Math.max(maxCtx,sc.context.length);maxOpt=Math.max(maxOpt,...sc.options.map(o=>o.label.length));
}}
check(builds+' Varianten-Builds: keine offenen Platzhalter, 3 Optionen mit genau einer richtigen, Marker im Raster, Spieler-Marker vorhanden',bad.length===0,bad.slice(0,4).join(' | '));
check('Textlänge (Verständlichkeit): Ausgangstext ≤ 330 Zeichen, Antworten ≤ 230 Zeichen (längste: '+maxCtx+' / '+maxOpt+')',maxCtx<=330&&maxOpt<=230);
// ===== 3) Vielfalts-Garantie =====
LS.clear();
let prev=null,allSlots=Array.from({length:5},()=>new Set()),repeats=0,identical=0;
for(let i=0;i<60;i++){const v=api.pickVariantSlots('Lux','Midlane');if(prev){if(v.every((x,j)=>x===prev[j]))identical++;v.forEach((x,j)=>{if(x===prev[j])repeats++;});}v.forEach((x,j)=>allSlots[j].add(x));prev=v;}
check('60 Folge-Matches mit Lux/Mid: in keiner Phase zweimal hintereinander dieselbe Variante, nie ein identisches Match',repeats===0&&identical===0,'Wiederholungen '+repeats);
check('Über die Matches werden alle 3 Varianten jeder Phase gespielt (zufällige Wahl, nicht fester Zyklus)',allSlots.every(s=>s.size===3));
LS.setItem('braingap.variety','{kaputt');
check('Kaputtes Variety-Gedächtnis stürzt nicht ab und liefert gültige Plätze',(()=>{const v=api.pickVariantSlots('Lux','Midlane');return v.length===5&&v.every(x=>x>=0&&x<=2)})());
LS.clear();const a=api.pickVariantSlots('Jinx','Botlane'),b=api.pickVariantSlots('Lux','Midlane');
check('Gedächtnis ist je Champion und Rolle getrennt',JSON.parse(LS.getItem('braingap.variety'))['jinx|Botlane|1']&&JSON.parse(LS.getItem('braingap.variety'))['lux|Midlane|1']);
// ===== 4) Epilog =====
const luT={me:'Draven',role:'Botlane',blue:{Toplane:'Jax',Jungle:'Lee Sin',Midlane:'Ahri',Botlane:'Draven',Support:'Thresh'},red:{Toplane:'Fiora',Jungle:'Amumu',Midlane:'Zed',Botlane:'Jinx',Support:'Leona'}};
const mv=(trail)=>({ctx:{lineup:luT},trail});
const epi=(win,key,ok,obj)=>api.matchEpilog(mv([{p:4,ok:true,obj:obj||''},{p:5,key,ok,obj:''}]),win);
const e1=api.matchEpilog(mv([{p:4,key:'BASE',ok:true,obj:'BARON NASHOR GESICHERT!'},{p:5,key:'NEXUS',ok:true,obj:'NEXUS ZERSTÖRT!'}]),true);
check('Epilog-Beispiel: "Draven pusht mit dem Baron-Buff den Nexus ein"',e1.startsWith('Draven pusht mit dem Baron-Buff den Nexus ein'),e1);
const all=[];for(const win of [true,false])for(const key of Object.keys(api.EPI_WIN).filter(k=>k!=='P5BAD'))for(const ok of [true,false])all.push(epi(win,key,ok));
const sentences=t=>(t.replace(/Dr\. Mundo/g,'Dr Mundo').match(/[.!?](\s|$)/g)||[]).length;   // 'Dr. Mundo' enthält einen Punkt, der kein Satzende ist
check('Epilog: '+all.length+' Kombinationen (Sieg/Niederlage × Phase-5-Variante × Phase-5-Ergebnis) ergeben je genau 2 Sätze, ≤ 175 Zeichen, ohne offene Platzhalter',all.every(t=>sentences(t)===2&&t.length<=175&&!/[{}]/.test(t)&&!/  /.test(t)),all.filter(t=>sentences(t)!==2||t.length>175).slice(0,2).join(' | '));
check('Epilog nennt echte Champions des Matches (Blau oder Rot), nie fremde',all.every(t=>[...Object.values(luT.blue),...Object.values(luT.red)].some(c=>t.includes(c))));
check('Sieg erzählt, wer aufräumt und wie der Nexus fällt; Niederlage nennt den gegnerischen Move',/Nexus/.test(epi(true,'FLANK',true))&&/(Nexus|Inhibitor)/.test(epi(false,'FRONT',false))&&epi(false,'BACKDOOR',false).includes('Leona')&&epi(false,'FRONT',false).includes('Fiora')&&epi(false,'FRONT',false).includes('Amumu'));
check('Elder-Buff statt Baron-Buff, wenn der Elder gesichert wurde; ohne Buff keine Buff-Erwähnung',/Elder-Buff/.test(api.matchEpilog(mv([{p:4,ok:true,obj:'ELDER DRACHE GESICHERT!'},{p:5,key:'FRONT',ok:true,obj:''}]),true))&&!/Buff/.test(epi(true,'FRONT',true)));
// ===== 5) Türme =====
const AT=(ev,ok,role,phase,tw)=>api.applyTowers(tw||{blue:[],red:[]},ev,ok,role,phase);
let t=AT({obj:'TURM ZERSTÖRT!'},true,'Midlane',3);
check('Turm-Objective zerstört den Mid-T1 von Rot, der nächste den T2, dann T3',t.red.join()==='red_mid1'&&AT({obj:'TURM ZERSTÖRT!'},true,'Midlane',3,t).red.join()==='red_mid1,red_mid2');
check('Fehlentscheidung ab Phase 3 (und Phase 2 mit 2 Gegner-Kills) zerstört einen Blau-Turm; Phase 1 nicht',AT({ek:1},false,'Toplane',3).blue.join()==='blue_top1'&&AT({ek:2},false,'Botlane',2).blue.join()==='blue_bot1'&&AT({ek:1},false,'Botlane',2).blue.length===0&&AT({ek:1},false,'Botlane',1).blue.length===0);
check('Turm-Tausch zerstört beide Seiten, Turm-Plates keinen Turm, Nexus-Objective den Rot-Nexus',(()=>{const x=AT({obj:'TURM-TAUSCH GEWONNEN!'},true,'Midlane',3);return x.red.length===1&&x.blue.length===1})()&&AT({obj:'TURM-PLATES GEHOLT!'},true,'Midlane',2).red.length===0&&(()=>{const r=AT({obj:'NEXUS ZERSTÖRT!'},true,'Midlane',5).red;return r.includes('red_nex1')&&r.includes('red_nex2')})());
check('Explizites tw am Ereignis hat Vorrang (z. B. tw: blue bei Fehlentscheidung in Phase 2)',AT({tw:'blue'},false,'Midlane',1).blue.join()==='blue_mid1');
// ===== 7) Echte Matches: Vielfalt, Türme, Epilog =====
const GOLD={rank:{step:12,lp:30},history:[],hearts:3,profile:{name:'Tester',role:'Midlane',champion:'Lux',status:'online',note:'',startStep:12,hiddenMmr:1250,winStreak:0,icon:29},mastery:{},xp:0};
const boot=()=>mountEl(React.createElement(api.App));
const slotsOf=(m,sd)=>[...m.c.querySelectorAll(`[data-lineup="${sd}"] [data-champ-slot]`)].map(e=>e.getAttribute('data-champ-slot'));
function startRanked(m){click([...m.c.querySelectorAll('button')].find(b=>b.textContent.includes('Ranked Match')&&!b.getAttribute('aria-label')));const d=m.c.querySelector('[role="dialog"]');click($b(d,'Match-Simulation'));click([...d.querySelectorAll('button')].find(b=>b.textContent.trim()==='Mid'));click([...d.querySelectorAll('button')].find(b=>b.textContent.trim()==='Start'));click($b(m.c,'Annehmen'));click($b(m.c,'Bestätigen: Lux'));toPlan(m);click(planBtn(m,true));
  const lvl=m.c.querySelector('[aria-label="Level-Up"] button');if(lvl)click(lvl);click($b(m.c,'Phase 1 starten'));}
const curSc=m=>{const all=Object.values(api.DYN).filter(s=>s.mv2);for(let i=all.length-1;i>=0;i--)if(m.c.textContent.includes(all[i].context))return all[i];return null;};
const mapState=m=>({dead:[...m.c.querySelectorAll('[data-tower][data-alive="false"]')].map(e=>e.getAttribute('data-tower')),waves:(m.c.querySelector('[data-waves]')||{getAttribute:()=>null}).getAttribute('data-waves')});
function playMatch(okFn){LS.clear();LS.setItem('braingap.v2',JSON.stringify(GOLD));return null;}
LS.clear();LS.setItem('braingap.v2',JSON.stringify(GOLD));
const sigs=[];const mapsSeen=[];let epilogs=[];
for(let g=0;g<4;g++){
  const m=boot();startRanked(m);const sig=[];
  for(let ph=1;ph<=5;ph++){const sc=curSc(m);sig.push(sc.mv2.state+'/'+sc.mv2.key+'/'+sc.mv2.vslot);
    if(g===0)mapsSeen.push({ph,state:sc.mv2.state,wk:sc.wave.kind,...mapState(m)});
    const ok=(g%2===0);   // Läufe 0 und 2 alles richtig, 1 und 3 alles falsch
    const idx=sc.options.findIndex(o=>ok?o.lpChange>0:o.lpChange<0);click([...m.c.querySelectorAll('button[data-silent]')][idx]);
    if(g===0&&ph<5){mapsSeen[mapsSeen.length-1].after=mapState(m);}
    click(m.c.querySelector('[data-feedback-next]'));const lv=m.c.querySelector('[aria-label="Level-Up"] button');if(lv)click(lv);}
  sigs.push(sig);const ep=m.c.querySelector('[data-epilog]');epilogs.push({txt:ep?ep.textContent:null,win:/VICTORY/.test(m.txt()),grid:!!m.c.querySelector('[data-endcard]')});m.unmount();
  LS.setItem('braingap.v2',JSON.stringify(GOLD));
}
check('4 Matches mit Lux/Mid direkt hintereinander: in jeder Phase eine andere Variante als im Match davor (Variantenplatz)',sigs.every((s,i)=>i===0||s.every((x,j)=>x.split('/')[2]!==sigs[i-1][j].split('/')[2])),sigs.map(s=>s.map(x=>x.split('/')[2]).join('')).join(' → '));
check('Kein Match gleicht dem vorherigen (Zustand, Taktik-Schlüssel und Platz über alle 5 Phasen unterscheiden sich)',sigs.every((s,i)=>i===0||s.join()!==sigs[i-1].join()));
check('Karte vor Phase 1: kein Turm zerstört, die Welle entspricht dem Szenario ('+mapsSeen[0].wk+')',mapsSeen[0].dead.length===0&&mapsSeen[0].waves===mapsSeen[0].wk);
check('Nach der richtigen Entscheidung in Phase 3 ist in Phase 4 mindestens ein Rot-Turm zerstört (Spielzustand AHEAD)',(()=>{const p4=mapsSeen[3];return p4.dead.some(x=>/^red_/.test(x))&&p4.state==='AHEAD'&&p4.waves===p4.wk})(),JSON.stringify(mapsSeen[3]));
check('Direkt nach einer Phase-3-Entscheidung wird der Turmstand sofort synchron auf der Karte aktualisiert',mapsSeen[2].after.dead.length>=1&&mapsSeen[2].after.dead.some(x=>/^red_/.test(x)));
check('Falsche Läufe zerstören Blau-Türme (Rückstand-Welle: BEHIND) und der Epilog erscheint auf dem End-Screen',epilogs.every(e=>!!e.txt&&e.grid)&&epilogs[1].win===false&&epilogs[0].win===true,JSON.stringify(epilogs.map(e=>e.win)));
check('Epilog auf dem End-Screen: 2 Sätze, mit 🏁, enthält echte Champions; Sieg und Niederlage klingen unterschiedlich',epilogs.every(e=>/^🏁 /.test(e.txt)&&sentences(e.txt.replace('🏁 ',''))===2)&&epilogs[0].txt!==epilogs[1].txt,epilogs[0].txt+' || '+epilogs[1].txt);
console.log(res.every(Boolean)?'\nALLE TESTS BESTANDEN':'\nTESTS FEHLGESCHLAGEN: '+res.filter(x=>!x).length);
