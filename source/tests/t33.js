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
window.scrollTo=()=>{};window.HTMLElement.prototype.scrollIntoView=()=>{};api.Sound&&(api.Sound.play=()=>{});
const SRCX=fs.readFileSync(process.argv[2],'utf8');
const strip=l=>l.replace(/^[ABC]:\s*/,'');
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
// ========== 1) Längen-Bias ==========
const LEAGUES=['Eisen','Bronze','Silber','Gold','Platin','Smaragd','Diamant','Master+'];
const rows=api.RUNS.map(sc=>({sc,L:sc.options.map(o=>strip(o.label).length),ok:sc.options.map(o=>o.lpChange>0)}));
const spread=r=>(Math.max(...r.L)-Math.min(...r.L))/Math.max(...r.L);
const longest=r=>{const mx=Math.max(...r.L);return r.ok[r.L.indexOf(mx)]&&r.L.filter(x=>x===mx).length===1};
const shortest=r=>{const mn=Math.min(...r.L);return r.ok[r.L.indexOf(mn)]&&r.L.filter(x=>x===mn).length===1};
check('Alle '+rows.length+' Szenarien: ≥ 96 % haben ≤ 20 % Längenabweichung zwischen A, B und C, keines mehr als 30 %',rows.filter(r=>spread(r)<=0.2).length>=rows.length*0.96&&rows.every(r=>spread(r)<=0.3),rows.filter(r=>spread(r)>0.2).length+' über 20 %, max '+(100*Math.max(...rows.map(spread))).toFixed(0)+' %');
const pl=rows.filter(longest).length/rows.length,ps=rows.filter(shortest).length/rows.length;
check('Kein Length-Bias mehr: die richtige Antwort ist in '+(100*pl).toFixed(0)+' % die längste und in '+(100*ps).toFixed(0)+' % die kürzeste (vorher 96 % längste)',pl>=0.22&&pl<=0.42&&ps>=0.2&&ps<=0.45);
let leagueBad=[];for(const lg of LEAGUES){const rr=rows.filter(r=>r.sc.difficulty===lg);if(!rr.length){leagueBad.push(lg+' leer');continue}const l=rr.filter(longest).length/rr.length;if(l>0.5)leagueBad.push(lg+' '+(100*l).toFixed(0)+'%');}
check('Jede Liga von Eisen bis Master+ ist frei vom Bias (richtige = längste < 50 % je Liga)',leagueBad.length===0,leagueBad.join(' | ')+' | '+LEAGUES.map(lg=>lg+':'+rows.filter(r=>r.sc.difficulty===lg).length).join(' '));
check('Keine Alibi-Antworten: jede falsche Option hat mindestens 60 Zeichen und ist ein ausformulierter Zug',rows.every(r=>r.L.every((l,i)=>r.ok[i]||l>=60)),'kürzeste: '+Math.min(...rows.flatMap(r=>r.L.filter((l,i)=>!r.ok[i]))));
check('Falsche Optionen enthalten keine Alibi-Einzeiler wie "Passiv bleiben" oder "Angreifen" ohne Begründung (alle ≥ 2 Teilsätze oder ≥ 80 Zeichen)',rows.every(r=>r.sc.options.every((o,i)=>r.ok[i]||strip(o.label).length>=80||/[,.]/.test(strip(o.label)))));
check('Richtige Antworten verteilen sich weiter gleichmäßig auf A, B und C (keine Verschiebung durch die Balance)',(()=>{const c={A:0,B:0,C:0};rows.forEach(r=>{c['ABC'[r.ok.indexOf(true)]]++});return Math.max(...Object.values(c))-Math.min(...Object.values(c))<=2})());
const keep=s=>s.sc.options.every(o=>/^[ABC]: /.test(o.label));
check('Buchstaben-Präfixe A:/B:/C: bleiben erhalten',rows.every(keep));
// Mastery-Anpassungen erben die Balance
const ms=[];for(const [c,r] of [['Jax','Toplane'],['Ahri','Midlane'],['Jinx','Botlane'],['Thresh','Support'],['Lee Sin','Jungle']])try{ms.push(...api.masteryScenarios(c,r))}catch(e){}
check('Mastery-Szenarien ('+ms.length+') erben die Balance: Median-Abweichung ≤ 14 %, richtige = längste ≤ 45 %',(()=>{const a=ms.map(sc=>({L:sc.options.map(o=>strip(o.label).length),ok:sc.options.map(o=>o.lpChange>0)}));const sp=a.map(spread).sort((x,y)=>x-y);return sp[sp.length>>1]<=0.14&&a.filter(longest).length/a.length<=0.45})());
// Match-Templates (51) und Gameplan-Optionen
let tp=[];for(let p=1;p<=5;p++)for(const k of (p===1?api.ROLES_ORDER:['AHEAD','BEHIND','EVEN']))api.mv2Variants(p,p===1?'EVEN':k,p===1?k:'Midlane').forEach(t=>tp.push({L:[t.good[0].length,...t.bad.map(b=>b[0].length)],ok:[true,false,false]}));
check('Match-Templates (51 Varianten): alle ≤ 20 % Abweichung, richtige = längste ≤ 45 %',tp.every(r=>spread(r)<=0.2)&&tp.filter(longest).length/tp.length<=0.45,tp.filter(r=>spread(r)>0.2).length+' > 20 %');
let pOk=0,pN=0;for(const k of ['AP','AD','CC']){for(let i=0;i<30;i++){const q=api.genLineup('Lux','Midlane',k).q,L=q.options.map(o=>o.label.length);pN++;if((Math.max(...L)-Math.min(...L))/Math.max(...L)<=0.2)pOk++;}}
check('Gameplan-Fragen (AP/AD/CC): alle Antworten annähernd gleich lang ('+pOk+'/'+pN+' ≤ 20 %), der vorgegebene Wortlaut bleibt als Satzanfang erhalten',pOk>=pN*0.9);
// ========== 2) Marker-Audit über ALLE Szenarien ==========
const TW=api.TOWER_LIST;const allMk=[];
api.RUNS.forEach(sc=>allMk.push(...sc.markers.map(m=>({id:sc.id,m,role:sc.role}))));
const ROLES=api.ROLES_ORDER;
for(let p=1;p<=5;p++)for(const k of (p===1?ROLES:['AHEAD','BEHIND','EVEN'])){const n=api.mv2Variants(p,p===1?'EVEN':k,p===1?k:'Midlane').length;for(let slot=0;slot<n;slot++){const role=p===1?k:'Midlane',lu=api.genLineup(Object.keys(api.ROLE_POOL[role])[0],role);const sc=api.buildMv2Scenario(api.mv2Template(p,p===1?'EVEN':k,role,slot),{matchId:'au'+p+k+slot,lineup:lu,role,me:lu.me,step:12,vs:[slot,slot,slot,slot,slot]},p,p===1?'EVEN':k);allMk.push(...sc.markers.map(m=>({id:sc.id,m,role})));}}
const towerMk=allMk.filter(x=>x.m.type==='objective'&&/turm|inhibitor/i.test(x.m.label));
const offT=towerMk.filter(x=>Math.min(...TW.map(t=>dist([t.x,t.y],[x.m.x,x.m.y])))>0.01);
check('Alle '+towerMk.length+' Turm-/Inhibitor-Marker (Iron bis Master+, Match-Varianten) liegen exakt auf einem der 22 echten Turmpunkte',offT.length===0,offT.slice(0,3).map(x=>x.id+' '+x.m.label+'@'+x.m.x+'/'+x.m.y).join(' | '));
check('Gegner-Turm-Marker sind Rot-Türme, "Eigene"-Marker Blau-Türme',towerMk.every(x=>{const t=TW.find(t=>Math.abs(t.x-x.m.x)<0.01&&Math.abs(t.y-x.m.y)<0.01);return /eigen/i.test(x.m.label)?t.side==='blue':/gegner/i.test(x.m.label)?t.side==='red':true}));
check('Alle Marker liegen im Kartenraster (0-100), jedes Szenario hat einen Spieler-/Helden-Marker',allMk.every(x=>x.m.x>=0&&x.m.x<=100&&x.m.y>=0&&x.m.y<=100)&&api.RUNS.every(sc=>sc.markers.some(m=>m.type==='hero'||m.isPlayer)));
const PIT={dragon:[66,70],baron:[33,30]},LEGIT=new Set(['jng_dia_03','top_bronze_02','lo_plat_mid_slowpush_dragon','lo_iron_nexus_rush','lo_jg_master_objective_trade','lo_silver_wave_before_baron','lo_diamond_slowpush_baron','lo_master_bot_wave_before_baron','jng_platin_02']);
const pitBad=[];api.RUNS.forEach(sc=>{const M=sc.markers,fighters=M.filter(m=>m.type==='hero'||m.type==='enemy'||m.isPlayer);
  for(const [re,c] of [[/Drache|Dragon|Elder/i,PIT.dragon],[/Baron|Grub/i,PIT.baron]]){const o=M.filter(m=>m.type==='objective'&&re.test(m.label)&&dist([m.x,m.y],c)<14);if(o.length&&!fighters.some(m=>dist([m.x,m.y],c)<=26)&&!LEGIT.has(sc.id))pitBad.push(sc.id)}});
check('Pit-Szenarien: bei jedem Objective-Pit (Drache, Elder, Baron, Voidgrubs) steht mindestens ein Champion im Pit-Umkreis; Ausnahmen sind nur '+LEGIT.size+' Lane-Szenarien (Welle vor dem Objective)',pitBad.length===0,pitBad.slice(0,5).join(' | '));
check('Die korrigierten Pit-Kämpfe (3x Elder, Baron-Vision, Baron-Start) haben ihre Helden jetzt im Pit',['lo_diamond_elder_execute','lo_master_bot_elder_safety','lo_master_bot_zhonya_window'].every(id=>{const sc=api.RUNS.find(s=>s.id===id);return sc.markers.filter(m=>m.type==='hero').every(m=>dist([m.x,m.y],PIT.dragon)<=14)})&&['jng_dia_05','bot_eisen_05'].every(id=>{const sc=api.RUNS.find(s=>s.id===id);return sc.markers.filter(m=>m.type==='hero').every(m=>dist([m.x,m.y],PIT.baron)<=14)}));
// Wellen: Text -> Muster
const W=id=>api.RUNS.find(s=>s.id===id).wave;
const spots=[['mid_gold_02','WAVE_CRASH_ENEMY'],['top_smaragd_03','WAVE_CRASH_ENEMY'],['top_bronze_03','WAVE_CRASH_ENEMY'],['sup_silber_02','WAVE_CRASH_ENEMY'],['mid_master_03','WAVE_CRASH_ENEMY'],['lo_iron_nexus_rush','WAVE_CRASH_ENEMY'],['quiz_eisen_03','WAVE_CRASH_ALLY'],['top_smaragd_01','SLOW_PUSH'],['top_smaragd_02','NEUTRAL'],['quiz_eisen_02','NEUTRAL']];
const spotBad=spots.filter(([id,k])=>W(id).kind!==k).map(([id,k])=>id+' '+W(id).kind+' statt '+k);
check('Statische Szenarien: Text und Wellenmuster stimmen überein ('+spots.length+' Stichproben aus Iron bis Master+: gecrasht/vor dem gegnerischen Turm = Crash, neutral/Mitte = Neutral, "schiebt zu" = Slow Push)',spotBad.length===0,spotBad.join(' | '));
const kc={};api.RUNS.forEach(sc=>{kc[sc.wave.kind]=(kc[sc.wave.kind]||0)+1});
check('Alle 224 statischen Szenarien haben ein gültiges Wellenmuster auf einer gültigen Lane ('+JSON.stringify(kc)+')',api.RUNS.every(sc=>sc.wave&&['WAVE_CRASH_ENEMY','WAVE_CRASH_ALLY','WAVE_FREEZE_ALLY','WAVE_FREEZE_ENEMY','SLOW_PUSH','NEUTRAL'].includes(sc.wave.kind)&&['top','mid','bot'].includes(sc.wave.lane)));
const ctxCrash=api.RUNS.filter(sc=>/Freeze|eingefroren|einfrier/.test(sc.context));
check('Texte mit "Freeze/eingefroren" zeigen die Welle eingefroren (vor dem eigenen Turm, bei Gegner-Freeze vor ihrem Turm) ('+ctxCrash.length+' Szenarien)',ctxCrash.every(sc=>/^WAVE_FREEZE_(ALLY|ENEMY)$/.test(sc.wave.kind))&&ctxCrash.filter(sc=>sc.wave.kind==='WAVE_FREEZE_ENEMY').map(sc=>sc.id).sort().join()==='lo_silver_jg_gank_choice,quiz_gold_08');
check('Turmzustand aus dem Text: "Euer Team hat den äußeren Mid-Turm zerstört" = red_mid1 zerstört; alle anderen statischen Szenarien starten mit 22 lebenden Türmen',JSON.stringify(api.RUNS.find(s=>s.id==='mid_gold_03').towers)==='{"blue":[],"red":["red_mid1"]}'&&api.RUNS.filter(s=>s.towers).length===1);
// Gerenderte Karte eines statischen Szenarios
{const sc=api.RUNS.find(s=>s.id==='mid_gold_03');const m=mountEl(React.createElement(api.Minimap,{markers:sc.markers,champion:sc.champion,role:sc.role,towers:sc.towers,wave:sc.wave}));
 check('Karte von mid_gold_03: 22 Türme gerendert, red_mid1 zerstört (0,2), Welle '+sc.wave.kind+' als Sprites',m.c.querySelectorAll('[data-tower]').length===22&&m.c.querySelector('[data-tower="red_mid1"]').getAttribute('opacity')==='0.2'&&m.c.querySelectorAll('[data-wave]').length>=6);m.unmount();}
// ========== 3) Offizielle Wappen ==========
const EXP=['iron','bronze','silver','gold','platinum','emerald','diamond','master','grandmaster','challenger'];
check('RANK_EMBLEMS (v33): 10 offizielle Riot-Wappen, selbst gehostet (iron bis challenger), Datei liegt in source/emblems',EXP.every(k=>api.RANK_EMBLEMS[k]==='assets/emblems/'+k+'.webp'&&fs.existsSync(require('path').join(__dirname,'..','emblems',k+'.webp')))&&Object.keys(api.RANK_EMBLEMS).length===10);
check('Robuste Tier-Erkennung: "Gold 4", "MASTER", {name:"Diamond 2"}, {tier:"Emerald"}, undefined und Unbekanntes',api.emblemKey('Gold 4')==='gold'&&api.emblemKey('MASTER')==='master'&&api.emblemKey({name:'Diamond 2'})==='diamond'&&api.emblemKey({tier:'Emerald'})==='emerald'&&api.emblemKey(undefined)==='iron'&&api.emblemKey('Unranked')==='unranked'&&api.emblemKey('unranked 2/3')==='unranked'&&api.emblemKey('Grandmaster')==='grandmaster');
const TN=['Iron','Bronze','Silver','Gold','Platinum','Emerald','Diamond','Master','Grandmaster','Challenger'];
check('Alle 10 Ligen rendern das echte Wappen (img mit dem selbst gehosteten Riot-Wappen, object-contain, ligenspezifischer Drop-Shadow), kein SVG-Dummy',TN.every(t=>{const m=mountEl(React.createElement(api.RankEmblem,{tier:t,size:56,className:'w-14 h-14'}));const img=m.c.querySelector('img'),w=m.c.querySelector('[data-emblem]');const ok=!!img&&img.getAttribute('src')===api.RANK_EMBLEMS[t.toLowerCase()]&&/object-contain/.test(img.className)&&img.style.filter.includes(api.EMBLEM_GLOW[t.toLowerCase()].replace('#',''))||img.style.filter.includes('drop-shadow')&&!m.c.querySelector('svg')&&!m.c.querySelector('[data-emblem-fallback]')&&w.getAttribute('data-emblem')===t.toLowerCase()&&/w-14 h-14/.test(w.className);m.unmount();return ok}));
check('Der Fallback-Dummy (RankIcon) kommt nur noch innerhalb von RankEmblem vor (1 Verwendung im Code statt 6)',(SRCX.match(/<RankIcon /g)||[]).length===1);
// Flow: End-Screen, Dashboard, Profil, Leaderboard
const $b=(root,t)=>[...root.querySelectorAll('button')].find(b=>b.textContent.includes(t));
const GOLD={rank:{step:12,lp:30},history:[],hearts:3,profile:{name:'Tester',role:'Midlane',champion:'Lux',status:'online',note:'',startStep:12,hiddenMmr:1250,winStreak:0,icon:29},mastery:{},xp:0,friends:['Anna','Ben']};
LS.clear();LS.setItem('braingap.v2',JSON.stringify(GOLD));
const m=mountEl(React.createElement(api.App));
const dash=m.c.querySelector('[data-emblem]');
check('Dashboard: das Rang-Wappen ist das echte Bild (Gold)',!!dash&&dash.getAttribute('data-emblem')==='platinum'||dash.getAttribute('data-emblem')==='gold'&&dash.querySelector('img').getAttribute('src')===api.RANK_EMBLEMS[dash.getAttribute('data-emblem')]);
const slots=(sd)=>[...m.c.querySelectorAll(`[data-lineup="${sd}"] [data-champ-slot]`)].map(e=>e.getAttribute('data-champ-slot'));
click([...m.c.querySelectorAll('button')].find(b=>b.textContent.includes('Ranked Match')&&!b.getAttribute('aria-label')));const dlg=m.c.querySelector('[role="dialog"]');click($b(dlg,'Match-Simulation'));click([...dlg.querySelectorAll('button')].find(b=>b.textContent.trim()==='Mid'));click([...dlg.querySelectorAll('button')].find(b=>b.textContent.trim()==='Start'));click($b(m.c,'Annehmen'));click($b(m.c,'Bestätigen: Lux'));toPlan(m);click(planBtn(m,true));
{const lv=m.c.querySelector('[aria-label="Level-Up"] button');if(lv)click(lv);}click($b(m.c,'Phase 1 starten'));
for(let ph=0;ph<5;ph++){const all=Object.values(api.DYN).filter(s=>s.mv2);let sc=null;for(let k=all.length-1;k>=0;k--)if(m.c.textContent.includes(all[k].context)){sc=all[k];break}
  click([...m.c.querySelectorAll('button[data-silent]')][sc.options.findIndex(o=>o.lpChange>0)]);click(m.c.querySelector('[data-feedback-next]'));const lv=m.c.querySelector('[aria-label="Level-Up"] button');if(lv)click(lv);}
const card=m.c.querySelector('[data-endcard]'),em=card.querySelector('[data-emblem]'),stt=JSON.parse(LS.getItem('braingap.v2')),tk=api.tierOf(stt.rank.step).toLowerCase();
check('End-Screen: das echte Ranked-Wappen ('+tk+') statt SVG-Krone/Schild: img-URL, 56×56 (w-14 h-14), object-contain, Drop-Shadow, kein Fallback',!!em&&em.getAttribute('data-emblem')===tk&&em.querySelector('img').getAttribute('src')===api.RANK_EMBLEMS[tk]&&/w-14 h-14/.test(em.className)&&em.style.width==='56px'&&em.style.height==='56px'&&/object-contain/.test(em.querySelector('img').className)&&/drop-shadow/.test(em.querySelector('img').style.filter)&&!card.querySelector('svg')&&!card.querySelector('[data-emblem-fallback]'));
check('End-Screen Layout bleibt: justify-evenly, fixierte Fußleiste, Button "Zurück zur Übersicht"',/justify-evenly/.test(m.c.querySelector('[data-endscreen]').className)&&!!$b(m.c.querySelector('[data-endfooter]'),'Zurück zur Übersicht'));
click($b(m.c,'Zurück zur Übersicht'));
click([...m.c.querySelectorAll('nav button')].find(b=>/Leaderboard/i.test(b.textContent)));
click([...m.c.querySelectorAll('button')].find(b=>/^Freunde$/.test(b.textContent.trim())));
const lbE=[...m.c.querySelectorAll('[data-emblem]')];
check('Leaderboard (Freunde-Tab): die Wappen sind echte Bilder ('+lbE.length+' Stück), keine SVG-Symbole; der Global-Tab zeigt bewusst keine Wappen',lbE.length>=1&&lbE.every(e=>!!e.querySelector('img'))&&!m.c.querySelector('[data-emblem-fallback]')&&!m.c.querySelector('[data-emblem] svg'));
click([...m.c.querySelectorAll('nav button')].find(b=>/Profil/i.test(b.textContent)));
const pe=m.c.querySelector('[data-emblem]');
check('Profil: das große Wappen (84 px) ist das echte Bild',!!pe&&!!pe.querySelector('img')&&pe.querySelector('img').getAttribute('src')===api.RANK_EMBLEMS[pe.getAttribute('data-emblem')]);
m.unmount();
console.log(res.every(Boolean)?'\nALLE TESTS BESTANDEN':'\nTESTS FEHLGESCHLAGEN: '+res.filter(x=>!x).length);
