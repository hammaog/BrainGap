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
const TODAY=new Date().toISOString().slice(0,10);
const $b=(root,t)=>[...root.querySelectorAll('button')].find(b=>b.textContent.includes(t));
const played=[];api.Sound.play=t=>{played.push(t)};
const GOLD={rank:{step:12,lp:30},history:[],hearts:2,profile:{name:'Tester',role:'Midlane',champion:'Lux',status:'online',note:'',startStep:12,hiddenMmr:1250,winStreak:0,icon:29},mastery:{},xp:0};
const boot=(over={})=>{LS.clear();LS.setItem('braingap.v2',JSON.stringify({...GOLD,...over}));return mountEl(React.createElement(api.App));};
const dismissLevel=m=>{const d=m.c.querySelector('[aria-label="Level-Up"]');if(d)click($b(d,'Weiter'));};
const modeBtn=(m,t)=>[...m.c.querySelectorAll('button')].find(b=>b.textContent.includes(t)&&!b.getAttribute('aria-label'));
const answerFirst=(m,ok)=>{const sc=[...Object.values(api.DYN),...api.RUNS].filter(r=>m.c.textContent.includes(r.context)).pop();const idx=ok===undefined?0:sc.options.findIndex(o=>ok?o.lpChange>0:o.lpChange<0);click([...m.c.querySelectorAll('button[data-silent]')][idx]);return sc;};
const nextQ=m=>[...m.c.querySelectorAll('button')].find(b=>/WEITER ZU (?:PHASE|FRAGE) \d|ZUM ENDERGEBNIS/.test(b.textContent));
const runMastery=(m,ok)=>{click(modeBtn(m,'Champion Mastery'));masteryFlow(m.c);for(let i=0;i<5;i++){answerFirst(m,ok);click(nextQ(m));}};
const toDash=m=>click($b(m.c,'Zurück zur Übersicht'));

// ===== A) Lineups und Match-Vorlagen =====
let good=0,uniq=0,fixedMe=0,diffEnemy=0;const NL=300;
for(let i=0;i<NL;i++){const role=api.ROLES_ORDER[i%5];const me=Object.keys(api.ROLE_POOL[role])[i%Object.keys(api.ROLE_POOL[role]).length];const lu=api.genLineup(me,role);
 const names=[...api.ROLES_ORDER.map(r=>lu.blue[r]),...api.ROLES_ORDER.map(r=>lu.red[r])];if(new Set(names.map(api.normName)).size===10)uniq++;if(lu.blue[role]===me)fixedMe++;
 const sc=api.archScore(lu.blue),rk=Object.entries(sc).sort((a,b)=>b[1]-a[1]);if(rk[0][0]===lu.win&&rk[0][1]-rk[1][1]>=1)good++;if(lu.enemyArch!==lu.win)diffEnemy++;}
check("Lineups ("+NL+"): immer 10 verschiedene Champions, du fest auf deiner Rolle",uniq===NL&&fixedMe===NL,uniq+'/'+fixedMe);
check('Gegnerische Win Condition und Schadensprofil sind eindeutig bestimmbar (Schritt 1 und 2 der Draft-Analyse)',(()=>{let ok=0;for(let i=0;i<NL;i++){const lu=api.genLineup('Lux','Midlane');if(api.styleProfile(lu.red).clear&&['AD','AP','MIX'].includes(api.dmgClass(lu.red)))ok++}return ok===NL})());
check('Eigener Champion außerhalb der Pools (Teemo/Top) funktioniert',(()=>{const lu=api.genLineup('Teemo','Toplane');return lu.blue.Toplane==='Teemo'&&new Set([...Object.values(lu.blue),...Object.values(lu.red)]).size===10})());
// Vorlagen: alle Rollen, alle Zustände
const problems=[];let variants=0;const posCount=[0,0,0];
for(const role of api.ROLES_ORDER){for(let rep=0;rep<12;rep++){const me=Object.keys(api.ROLE_POOL[role])[rep%3];const lu=api.genLineup(me,role);const ctx={matchId:'t'+role+rep,lineup:lu,role,me,step:(rep%8)*4};
 const names=new Set([...Object.values(lu.blue),...Object.values(lu.red)]);
 for(let ph=1;ph<=5;ph++)for(const stt of (ph===1?['EVEN']:['AHEAD','BEHIND','EVEN'])){const sc=api.buildMv2Scenario(api.mv2Template(ph,stt,role),ctx,ph,stt);variants++;
  const all=JSON.stringify(sc);if(/[{}]/.test(sc.context+sc.coachHint+sc.options.map(o=>o.label+o.feedback+(o.chain||[]).join()).join()))problems.push('Platzhalter offen '+ph+stt);
  if(sc.options.length!==3||sc.options.filter(o=>o.lpChange>0).length!==1)problems.push('Optionen '+ph+stt);
  sc.options.filter(o=>o.lpChange<=0).forEach(o=>{if(!(o.chain&&o.chain.length===2))problems.push('Kette '+ph+stt)});
  if(sc.markers.filter(x=>x.isPlayer).length!==1||sc.markers.find(x=>x.isPlayer).label!==me)problems.push('Spielermarker '+ph+stt);
  sc.markers.forEach(x=>{if(x.x<0||x.x>100||x.y<0||x.y>100)problems.push('Koordinate');if(x.champion&&!names.has(x.champion))problems.push('Marker-Champion fremd '+x.champion)});
  if(sc.champion!==me||sc.role!==role)problems.push('Protagonist');
  const t=sc.context+sc.options.map(o=>o.label+(o.chain||[]).join(' ')).join(' ');
  allPoolNames=[...new Set(api.ROLES_ORDER.flatMap(r=>Object.keys(api.ROLE_POOL[r])))];
  allPoolNames.filter(c=>!names.has(c)).forEach(c=>{if(new RegExp('(?<![\\p{L}])'+c.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?![\\p{L}])','u').test(t))problems.push('Fremdname '+c+' '+ph+stt)});
  posCount[sc.options.findIndex(o=>o.lpChange>0)]++;
  if(!/Minute \d\d:\d\d/.test(sc.context.replace(/^.*?(Minute \d\d:\d\d).*$/,'$1'))&&ph>0&&!/Minute/.test(sc.context))problems.push('Minute fehlt');}}}
console.log('   Vorlagen-Varianten gebaut:',variants,'| Position der richtigen Antwort A/B/C:',posCount.join('/'));
check('Alle Match-Vorlagen (alle Rollen, Phasen, Zustände): vollständig gefüllt, 3 Optionen, Ketten, Marker, nur Lineup-Champions',problems.length===0,problems.slice(0,4).join(' | '));
check('Richtige Antwort verteilt sich auf A, B und C (je 25 bis 40 %)',posCount.every(n=>n/variants>0.25&&n/variants<0.40),posCount.join('/'));
check('Zustands-Vorlagen: P2 Dive/Voidgrubs vs. Turm verteidigen, P3 T2-Druck vs. Turm-Tausch, P4 Baron-Bait vs. Smite-Steal, P5 Nexus-Push vs. 3:2-Comeback',(()=>{const T=(p,s)=>JSON.stringify(api.MV2[p][s]);return /Voidgrubs/.test(T(2,'AHEAD'))&&/Dive/.test(T(2,'AHEAD'))&&/verteidigen/.test(T(2,'BEHIND'))&&/T2-Turm/.test(T(3,'AHEAD'))&&/Turm-Tausch/.test(T(3,'BEHIND'))&&/Baron anfangen/.test(T(4,'AHEAD'))&&/Smite-Steal/.test(T(4,'BEHIND'))&&/Nexus/.test(T(5,'AHEAD'))&&/3:2/.test(T(5,'BEHIND'))})());
check('Phasen-Zeiten passen: P1 0-6, P2 7-14, P3 15-20, P4 21-27, P5 ab 28 Minuten',(()=>{const mn=t=>parseInt(t.time);const r=[[0,6],[7,14],[15,20],[21,27],[28,99]];return [1,2,3,4,5].every(p=>(p===1?Object.values(api.MV2[1]):Object.values(api.MV2[p])).every(t=>mn(t)>=r[p-1][0]&&mn(t)<=r[p-1][1]))})());
check('Zustandsautomat: EVEN+ok=AHEAD, EVEN+falsch=BEHIND, AHEAD+falsch=EVEN, BEHIND+ok=EVEN',api.nextState('EVEN',true)==='AHEAD'&&api.nextState('EVEN',false)==='BEHIND'&&api.nextState('AHEAD',false)==='EVEN'&&api.nextState('BEHIND',true)==='EVEN'&&api.nextState('AHEAD',true)==='AHEAD'&&api.nextState('BEHIND',false)==='BEHIND');
check('Benotung: 5/5 ohne Tod = S+, 5/5 = S, 4/5 = S/A, 3/5 = A/B, 2/5 = B, darunter C',api.mv2Grade(5,0)==='S+'&&api.mv2Grade(5,1)==='S'&&api.mv2Grade(4,1)==='S'&&api.mv2Grade(4,3)==='A'&&api.mv2Grade(3,1)==='A'&&api.mv2Grade(3,2)==='B'&&api.mv2Grade(2,0)==='B'&&api.mv2Grade(1,0)==='C'&&api.mv2Grade(0,5)==='C');

// ===== B) Level, XP, Quests =====
check('Level-Formel (v26, seltener): Beispiel "Lv. 4 Beschwörer • 320 / 2000 XP"',(()=>{const l=api.xpLevel(3000+320);return l.level===4&&l.into===320&&l.need===2000})());
check('Level-Grenzen (v26): 0 XP = Lv. 1 (500 nötig), 500 = Lv. 2, 1.500 = Lv. 3',api.xpLevel(0).level===1&&api.xpLevel(0).need===500&&api.xpLevel(499).level===1&&api.xpLevel(500).level===2&&api.xpLevel(1500).level===3);
check('Quests: 3 verschiedene pro Tag, 150 bis 250 XP, Auswahl wechselt täglich',(()=>{let ok=true;const seen=new Set();for(let d=1;d<=60;d++){const ids=api.questIds('2026-11-'+String(d%28+1).padStart(2,'0')+'x'+d);if(new Set(ids).size!==3)ok=false;seen.add(ids.join())}return ok&&seen.size>1&&api.QUEST_POOL.every(q=>q.xp>=150&&q.xp<=250)})());
check('Quests setzen sich am nächsten Tag zurück',(()=>{const a=api.freshQuests({date:'2000-01-01',ids:['a','b','c'],progress:{a:3},claimed:{a:true}});return a.date===TODAY&&a.ids.length===3&&Object.keys(a.progress).length===0})());
let m=boot();
check('Dashboard: "Lv. 1 Beschwörer • 0 / 500 XP" mit Fortschrittsbalken',m.c.querySelector('[data-xp-label]').textContent==='Lv. 1 Beschwörer • 0 / 500 XP'&&!!m.c.querySelector('[role="progressbar"][aria-valuenow="0"]'));
check('Dashboard: kompakte Missions-Kachel (Titel, Fortschritt, Öffnen) statt langer Liste, Pro-Taktik-Tipp bleibt',!!m.c.querySelector('[data-missions-tile]')&&m.txt().includes('Tägliche Missionen')&&/\d\/3 erledigt/.test(m.c.querySelector('[data-missions-badge]').textContent)&&m.txt().includes('Öffnen')&&!m.c.querySelector('[data-quest]')&&m.txt().includes('Pro-Taktik-Tipp des Tages')&&!!m.c.querySelector('[data-tip]'));
click(m.c.querySelector('[data-missions-tile]'));
check('Klick öffnet das Missions-Fenster mit den 3 Tagesaufgaben, Fortschritt und Belohnung (+XP)',!!m.c.querySelector('[data-missions-modal]')&&m.c.querySelectorAll('[data-quest]').length===3&&[...m.c.querySelectorAll('[data-quest-reward]')].every(e=>/^\+\d+ XP$/.test(e.textContent))&&m.c.querySelectorAll('[data-quest] [role="progressbar"]').length===3);
click(m.c.querySelector('[data-missions-close]'));check('X schließt das Missions-Fenster',!m.c.querySelector('[data-missions-modal]'));
click(m.c.querySelector('[data-missions-tile]'));act(()=>{window.dispatchEvent(new window.KeyboardEvent('keydown',{key:'Escape',bubbles:true}))});check('Escape schließt das Missions-Fenster',!m.c.querySelector('[data-missions-modal]'));
click(m.c.querySelector('[data-missions-tile]'));click(m.c.querySelector('[data-missions-backdrop]'));check('Klick daneben schließt das Missions-Fenster',!m.c.querySelector('[data-missions-modal]'));
click(m.c.querySelector('[data-missions-tile]'));click(m.c.querySelector('[data-missions-modal]'));check('Klick ins Fenster schließt nicht',!!m.c.querySelector('[data-missions-modal]'));click(m.c.querySelector('[data-missions-close]'));
check('Missions-Kachel sitzt unter "Freunde online" und über dem Hextech-Schild',(()=>{const all=[...m.c.querySelectorAll('*')],i=all.indexOf(m.c.querySelector('[data-missions-tile]')),f=all.findIndex(e=>/Freunde online/i.test(e.textContent)&&e.children.length===0),sh=all.findIndex(e=>/Hextech-Schild/.test(e.textContent)&&e.children.length===0);return i>f&&(sh<0||i<sh)})());
check('Letzte Runs NICHT mehr im Dashboard',!m.txt().includes('Letzte Runs'));
click([...m.c.querySelectorAll('nav button')].find(b=>b.textContent.includes('Profil')));
check('Letzte Runs jetzt im Profil (Tilt-Prävention)',m.txt().includes('Letzte Runs')&&!!m.c.querySelector('[data-history]'));
check('Profil: XP-Anzeige und goldene Supporter-Karte (2 € werbefrei)',m.txt().includes('Lv. 1 Beschwörer')&&!!m.c.querySelector('[data-supporter]')&&m.txt().includes('Werde Supporter (2 €)')&&m.txt().includes('werbefrei'));
check('Navigation: genau 3 Tabs (Home, Leaderboard, Profil), kein Premium',[...m.c.querySelectorAll('nav button')].map(b=>b.textContent.trim().replace(/^\d+/,'')).join('|')==='Home|Leaderboard|Profil'&&!m.txt().includes('BrainGap Premium'));
m.unmount();
// Level-Up füllt Herzen
m=boot({hearts:1,xp:470});openRanked=null;
click(modeBtn(m,'Ranked Match'));let dlg=m.c.querySelector('[role="dialog"]');click($b(dlg,'Match-Simulation'));click([...dlg.querySelectorAll('button')].find(b=>b.textContent.trim()==='Mid'));click([...dlg.querySelectorAll('button')].find(b=>b.textContent.trim()==='Start'));
click($b(m.c,'Annehmen'));click($b(m.c,'Bestätigen: Lux'));
const bl=[...m.c.querySelectorAll('[data-lineup="blue"] [data-champ-slot]')].map(e=>e.getAttribute('data-champ-slot'));
toPlan(m);
played.length=0;click(planBtn(m,true));
check('Besetzung wurde vor dem Gameplan korrekt gelesen (5 Champions)',bl.length===5);
check('Level-Up: Popup "LEVEL UP!" und alle 3 Herzen sofort aufgeladen (Hearts 1 -> 3)',!!m.c.querySelector('[aria-label="Level-Up"]')&&m.txt().includes('LEVEL UP!')&&saved().hearts===3&&played.includes('promotion'),'hearts '+saved().hearts);
m.unmount();
// Quests über Mastery: XP-Quellen 150-250
const today=api.freshQuests(null).date;
m=boot({hearts:1,quests:{date:today,ids:['correct8','mastery1','win1'],progress:{correct8:7},claimed:{}}});
played.length=0;runMastery(m,true);
check('Quest-XP: 8 richtig (+150), Mastery-Run (+200), Sieg (+250) = 600 XP, Level 2 (v26: seltenere Level-Ups)',saved().xp===600&&api.xpLevel(600).level===2,String(saved().xp));
check('Quest-Hinweis erscheint und Level-Up füllt Herzen (1 -> 3)',saved().hearts===3&&!!m.c.querySelector('[aria-label="Level-Up"]'));
dismissLevel(m);
check('Mastery vergibt nur MP: Rang, MMR, Serie und Herzen unverändert (nur Level-Up füllt)',(()=>{const s=saved();return s.rank.step===12&&s.rank.lp===30&&s.profile.hiddenMmr===1250&&s.profile.winStreak===0&&s.history[0].lp===0&&s.history[0].mp===400&&s.mastery.Lux.mp===400})(),JSON.stringify(saved().rank));
check('Mastery-Ergebnis: "+400 MP (inkl. S+-Bonus), keine LP" und kein LP-Block',(m.txt().includes('+400 MP')&&m.txt().includes('keine LP · Rang bleibt'))&&!/MMR [+\-−]?\d/.test(m.txt())&&!m.txt().includes('Kein Herz verloren')&&!m.txt().includes('−1 Herz'));
check('Mastery-Run in der Historie als "+400 MP" (Profil)',(()=>{toDash(m);click([...m.c.querySelectorAll('nav button')].find(b=>b.textContent.includes('Profil')));return m.c.querySelector('[data-history]').textContent.includes('+400 MP')})());
m.unmount();
m=boot({hearts:0});click(modeBtn(m,'Champion Mastery'));masteryFlow(m.c);
check('Mastery ist auch ohne Herzen spielbar (kostet kein Herz)',!!m.c.querySelector('button[data-silent]')&&m.txt().includes('Mastery · Stufe'));
click(m.c.querySelector('[aria-label="Zurück zum Hauptmenü"]'));
check('Abbruch-Dialog nennt bei Mastery keinen Herzverlust',m.txt().includes('Zurück zum Dashboard?')&&!m.txt().includes('verlierst dafür 1 Herz')&&m.txt().includes('risikofrei'));
click($b(m.c,'Ja, abbrechen'));
check('Mastery abbrechen kostet kein Herz und keine Serie',saved().hearts===0&&saved().profile.winStreak===0&&m.txt().includes('Daily Run'));m.unmount();
// Ranked-Quiz: nur LP
m=boot({hearts:2});click(modeBtn(m,'Ranked Match'));dlg=m.c.querySelector('[role="dialog"]');click($b(dlg,'Makro-Quiz'));click([...dlg.querySelectorAll('button')].find(b=>b.textContent.trim()==='Start'));
for(let i=0;i<5;i++){answerFirst(m,true);click(nextQ(m));}
check('Ranked-Quiz: LP gebucht, aber keine Mastery-Punkte (kein Champion gespielt)',(saved().rank.step*100+saved().rank.lp)>1230&&JSON.stringify(saved().mastery)==='{}',JSON.stringify(saved().mastery));m.unmount();

// ===== C) Mastery unbegrenzt, Titel, Spaced Repetition =====
check('Titel: 1-4 Novize, 5-6 Adept, 7-9 Meister, 10-19 Großmeister, 20+ Legende',[1,4].every(l=>api.masteryTitle(l)==='Novize')&&[5,6].every(l=>api.masteryTitle(l)==='Adept')&&[7,9].every(l=>api.masteryTitle(l)==='Meister')&&[10,19].every(l=>api.masteryTitle(l)==='Großmeister')&&[20,50].every(l=>api.masteryTitle(l)==='Legende'));
const sh=(mp)=>{const c=document.createElement('div');document.body.appendChild(c);const r=createRoot(c);act(()=>{r.render(React.createElement(api.MasteryShowcase,{mastery:{Ahri:{mp,runs:5}}}))});const t=c.textContent;act(()=>r.unmount());return t};
check('Showcase: Stufe 9 "Meister" (9.000 MP), Stufe 11 "Großmeister", Stufe 20 "Legende"',sh(9000).includes('Stufe 9')&&sh(9000).includes('Meister')&&sh(12500).includes('Stufe 11')&&sh(12500).includes('Großmeister')&&sh(30500).includes('Stufe 20')&&sh(30500).includes('Legende'));
const pool=api.masteryScenarios('Draven','Botlane').filter(s=>s.difficulty==='Eisen'),M=10;
const ids=pool.map(s=>s.id);
const syn=Array.from({length:8},(_,i)=>({id:'syn'+i+'~t',difficulty:'Eisen',gameTime:'05:00'}));   // 8 gleichwertige Fragen
const S1={};['syn0','syn1','syn2'].forEach(k=>{S1[k]={seen:1,failedAt:null}});
let playedPicks=0,playedBase=0;for(let k=0;k<200;k++){api.pickMastery(syn,1,0,[],5,{srs:S1,matchCount:M}).forEach(i=>{if(S1[i.split('~')[0]])playedPicks++});api.pickMastery(syn,1,0,[],5).forEach(i=>{if(S1[i.split('~')[0]])playedBase++});}
check('Spaced Repetition: ungespielte Fragen kommen zuerst (gespielte Fragen: '+playedPicks+' statt '+playedBase+' Treffern ohne SRS)',playedPicks===0&&playedBase>0,playedPicks+'/'+playedBase);
const SB={};ids.slice(0,3).forEach((i,k)=>{SB[i.split('~')[0]]={seen:1,failedAt:M-(k+1)}});   // vor 1, 2 und 3 Matches falsch
let blockedOk=true,freeOk=false;for(let k=0;k<60;k++){const picks=api.pickMastery(pool,1,0,[],5,{srs:SB,matchCount:M}).map(i=>i.split('~')[0]);if(picks.includes(ids[0].split('~')[0])||picks.includes(ids[1].split('~')[0]))blockedOk=false;if(picks.includes(ids[2].split('~')[0]))freeOk=true;}
check('2-Match-Sperre: vor 1 oder 2 Matches falsch = gesperrt, vor 3 Matches falsch = wieder frei (currentMatchCount - failedAt > 2)',blockedOk,'');
check('Nach der Sperre taucht die Frage wieder auf',freeOk);
const SA={};ids.forEach(i=>{SA[i.split('~')[0]]={seen:2,failedAt:M}});let keepLeague=true;for(let k=0;k<30;k++)api.pickMastery(pool.concat(api.masteryScenarios('Draven','Botlane').filter(s=>s.difficulty==='Bronze')),1,0,[],5,{srs:SA,matchCount:M}).forEach(i=>{const sc=api.DYN[i]||api.RUNS.find(r=>r.id===i);if(sc.difficulty!=='Eisen')keepLeague=false});
check('Liga-Lock hat Vorrang vor der Sperre: auch wenn alle Eisen-Fragen gesperrt sind, kommt keine Bronze-Frage',keepLeague);
m=boot({hearts:2});runMastery(m,false);
const s2=saved();const ent=Object.values(s2.srs);
check('App: falsch beantwortete Mastery-Fragen werden mit failedAt=0 gemerkt, Matchzähler = 1',ent.length===5&&ent.every(e=>e.seen===1&&e.failedAt===0)&&s2.matchCount===1,JSON.stringify(s2.srs).slice(0,120)+' mc='+s2.matchCount);m.unmount();

// ===== D) Wappen, Icons, Freunde =====
m=boot({rank:{step:12,lp:30}});click([...m.c.querySelectorAll('nav button')].find(b=>b.textContent.includes('Profil')));
const em=[...m.c.querySelectorAll('[data-emblem="gold"]')];
check('Profil: großes Wappen (84 px, mit Hextech-Glow) plus Miniatur neben dem Rang',em.length===2&&em[0].style.width==='84px'&&!!em[0].querySelector('.rankglow')&&em[1].style.width==='22px'&&m.txt().includes('Gold 4'));
const img=em[0].querySelector('img');const seq=[];seq.push(img.src);
for(let i=0;i<3;i++){act(()=>{img.dispatchEvent(new window.Event('error'))});const cur=em[0].querySelector('img');if(cur)seq.push(cur.src);}
check('Wappen-Quelle: CommunityDragon, 2. Pfad, dann iron.png, dann eingebautes Wappen',/rcp-fe-lol-shared-components\/global\/default\/gold\.png$/.test(seq[0])&&/ranked-emblem\/emblem-gold\.png$/.test(seq[1])&&/default\/iron\.png$/.test(seq[2])&&!!em[0].querySelector('[data-emblem-fallback]'),seq.join(' > '));
check('Alle 10 Ligen haben ein Wappen-Mapping (iron bis challenger)',['iron','bronze','silver','gold','platinum','emerald','diamond','master','grandmaster','challenger'].every(t=>/communitydragon\.org/.test(api.emblemSrc(t)[0])&&api.emblemSrc(t)[0].endsWith('/'+t+'.png')));
click(m.c.querySelector('button[aria-label="Beschwörer-Icon ändern"]'));
const picker=m.c.querySelector('[role="dialog"][aria-label="Beschwörer-Icon wählen"]');const icons=[...picker.querySelectorAll('[data-icon]')];
check('Icon-Picker: 8 bis 10 Riot-Icons via Data Dragon (14.1.1)',icons.length>=8&&icons.length<=10&&icons.every(b=>/cdn\/14\.1\.1\/img\/profileicon\/\d+\.png$/.test(b.querySelector('img').src)),icons.length+' Icons');
click(icons.find(b=>b.getAttribute('data-icon')==='5'));
check('Icon wählen: Profil speichert die neue ID und der Dialog schließt',saved().profile.icon===5&&!m.c.querySelector('[aria-label="Beschwörer-Icon wählen"]')&&/profileicon\/5\.png$/.test(m.c.querySelector('button[aria-label="Beschwörer-Icon ändern"] img').src));
const bimg=m.c.querySelector('button[aria-label="Beschwörer-Icon ändern"] img');act(()=>{bimg.dispatchEvent(new window.Event('error'))});
check('Icon-Fallback: bei Ladefehler erscheint der Anfangsbuchstabe',m.c.querySelector('button[aria-label="Beschwörer-Icon ändern"]').textContent==='T');
click([...m.c.querySelectorAll('nav button')].find(b=>b.textContent.includes('Home')));
check('Dashboard: Beschwörer-Icon ebenfalls klickbar',!!m.c.querySelector('button[aria-label="Beschwörer-Icon ändern"]'));
check('Freundesliste: "1 Freund online" mit pulsierendem Punkt',m.c.querySelector('[data-friends-online]').textContent==='1 Freund online'&&!!m.c.querySelector('.pulsedot'));
click(m.c.querySelector('[data-friends-online]').closest('button'));
check('Klick öffnet Dropdown mit Freunden und Status',!!m.c.querySelector('[role="menu"]')&&m.c.querySelector('[role="menu"]').textContent.includes('PoroBuddy')&&m.c.querySelector('[role="menu"]').textContent.includes('Online'));
m.unmount();
m=boot({friends:[{name:'A',step:3,lp:1,status:'online',note:''},{name:'B',step:3,lp:1,status:'online',note:''},{name:'C',step:3,lp:1,status:'match',note:''},{name:'D',step:3,lp:1,status:'online',note:''},{name:'E',step:3,lp:1,status:'online',note:''}]});
check('Mehrere Freunde: "4 Freunde online" (nur Status online zählt)',m.c.querySelector('[data-friends-online]').textContent==='4 Freunde online');m.unmount();

// ===== E) Werbung: Hextech-Schild und Frequenz =====
m=boot({hearts:3});
check('Hextech-Schild-Karte mit exaktem Text',m.c.querySelector('[data-shield]').textContent.includes('🛡️ Hextech-Schild: 1 Werbespot ansehen → 30 Minuten garantiert werbefrei lernen!'));
click($b(m.c.querySelector('[data-shield]'),'Ansehen'));
check('Werbespot: 5-Sekunden-Countdown, danach Aktivierung möglich',!!m.c.querySelector('[aria-label="Hextech-Schild: Werbespot"]')&&m.txt().includes('Noch 5 s')&&!$b(m.c,'30 Minuten werbefrei aktivieren'));
tickSec(5);click($b(m.c,'30 Minuten werbefrei aktivieren'));
const now=Date.now();
check('Schild aktiv: 30 Minuten garantiert werbefrei',saved().shieldUntil>=now+29*60000&&saved().shieldUntil<=now+31*60000&&m.c.querySelector('[data-shield]').getAttribute('data-shield')==='on'&&m.txt().includes('Hextech-Schild aktiv'));
tick(31*60*1000);
check('Nach 30 Minuten läuft das Schild ab',m.c.querySelector('[data-shield]').getAttribute('data-shield')==='off');
m.unmount();
m=boot({hearts:3});let adSeen=[];
for(let r=0;r<3;r++){click(modeBtn(m,'Champion Mastery'));masteryFlow(m.c);const midAd=!!m.c.querySelector('[aria-label="Anzeige"]');for(let i=0;i<5;i++){answerFirst(m,true);click(nextQ(m));}if(midAd)adSeen.push('mitten im Lauf');toDash(m);adSeen.push(!!m.c.querySelector('[aria-label="Anzeige"]'));dismissLevel(m);if(m.c.querySelector('[aria-label="Anzeige"]')){tickSec(5);click($b(m.c,'Weiter'));}}
check('Werbung ohne Schild: erst nach dem 3. vollendeten Match, nie mittendrin',JSON.stringify(adSeen)==='[false,false,true]',JSON.stringify(adSeen));
check('Nach der Werbung beginnt der Zähler neu (sinceAd 0)',saved().sinceAd===0);m.unmount();
m=boot({hearts:3,shieldUntil:Date.now()+20*60000});let adSeen2=[];
for(let r=0;r<3;r++){click(modeBtn(m,'Champion Mastery'));masteryFlow(m.c);for(let i=0;i<5;i++){answerFirst(m,true);click(nextQ(m));}toDash(m);adSeen2.push(!!m.c.querySelector('[aria-label="Anzeige"]'));dismissLevel(m);}
check('Mit aktivem Schild: auch nach 3 Matches keine Werbung',adSeen2.every(x=>x===false),JSON.stringify(adSeen2));m.unmount();

// ===== F) Übungsmodus: wechselnde Champions =====
const champs=[];let practiceBad=[];
for(let i=0;i<16;i++){const mp=boot({hearts:3,rank:{step:12,lp:30}});click(modeBtn(mp,'Übungsmodus'));const d=mp.c.querySelector('[role="dialog"]');click([...d.querySelectorAll('button')].find(b=>b.textContent.trim()==='Mid'));click($b(d,'Übung starten'));
 const t=mp.txt();const mm=/Übung · ([^(]+?) \(1\/5\)/.exec(t);if(!mm){practiceBad.push('kein Tag');}else{champs.push(mm[1]);if(!(mm[1] in api.ROLE_POOL.Midlane))practiceBad.push('Champion nicht in Mid-Pool '+mm[1]);if(!t.includes('Du bist '+mm[1]+' ('))practiceBad.push('Text ohne '+mm[1]);}
 if(saved().history.length!==0)practiceBad.push('Historie verändert');mp.unmount();}
console.log('   Übungsmodus (Mid), Champions über 16 Starts:',[...new Set(champs)].join(', '));
check('Übungsmodus rotiert durch Champions der Rolle (mindestens 4 verschiedene, nicht nur Ahri)',new Set(champs).size>=4&&practiceBad.length===0,practiceBad.slice(0,3).join(' | '));

// ===== G) Glossar =====
const Wrap=()=>{const [k,setK]=React.useState(null);return React.createElement(api.GlossCtx.Provider,{value:setK},React.createElement('div',null,React.createElement(api.G,{t:'Cheater Recall, Slow Push, Freeze, Stasis und Prio; auch einfrieren und Lane-Prio.'}),k&&React.createElement(api.GlossSheet,{k,onClose:()=>setK(null)})));};
const gm=mountEl(React.createElement(Wrap));
const terms=[...gm.c.querySelectorAll('[data-gloss]')];
check('Glossar: Freeze, Prio, Cheater Recall, Slow Push und Stasis sind unterstrichen (7 Fundstellen)',terms.length===7&&['freeze','prio','cheater','slow','stasis'].every(k=>terms.some(t=>t.getAttribute('data-gloss')===k))&&terms.every(t=>t.className.includes('underline')),terms.length+' Treffer');
let glossOk=true;['cheater','slow','freeze','stasis','prio'].forEach(k=>{const el=terms.find(t=>t.getAttribute('data-gloss')===k);click(el);const dlg=gm.c.querySelector('[role="dialog"]');const body=dlg&&dlg.querySelector('p').textContent;const sentences=(body||'').split(/(?<=\.)\s/).filter(Boolean);if(!dlg||sentences.length!==1||!body.endsWith('.'))glossOk=false;if(dlg)click(dlg.querySelector('[data-coach-close]'));});
check('Tippen öffnet das Coach-Sarah-Fenster mit einer Erklärung aus genau einem Satz, das X schließt es',glossOk&&!gm.c.querySelector('[role="dialog"]'));
gm.unmount();
// ===== H) Quellcode: Footer, PWA, Verdrahtung =====
const SRCX=fs.readFileSync(process.argv[2],'utf8');
const disc='BrainGap.gg isn’t endorsed by Riot Games and doesn’t reflect the views or opinions of Riot Games or anyone officially involved in producing or managing League of Legends. League of Legends and Riot Games are trademarks or registered trademarks of Riot Games, Inc. League of Legends © Riot Games, Inc.';
check('Footer: <footer> mit dem exakten Riot-Disclaimer und Links zu Impressum und Datenschutz unten im Dokument, klein und grau, mindestens 12 px und kontrastreich (v21)',SRCX.includes('<footer class="riot-footer">'+disc+'<span class="legal-links"><a href="impressum.html">Impressum</a> · <a href="privacy.html">Datenschutz</a></span></footer>')&&SRCX.indexOf('<footer')>SRCX.indexOf('<div id="root">')&&/footer\.riot-footer \{[^}]*font-size:12px[^}]*color:#9AA6BA/.test(SRCX));
check('PWA: theme-color, apple-mobile-web-app-capable, mobile-web-app-capable, Manifest-Link und Touch-Icon im <head>',(()=>{const head=SRCX.slice(0,SRCX.indexOf('</head>'));return /name="theme-color"/.test(head)&&/name="apple-mobile-web-app-capable" content="yes"/.test(head)&&/name="mobile-web-app-capable" content="yes"/.test(head)&&/rel="manifest" href="manifest\.json"/.test(head)&&/rel="apple-touch-icon"/.test(head)})());
check('Head: externes Manifest statt Inline-Manifest, Favicon und Apple-Touch-Icon auf die PNGs',(()=>{const head=SRCX.slice(0,SRCX.indexOf('</head>'));return head.includes('<link rel="manifest" href="manifest.json">')&&!/data:application\/manifest/.test(head)&&!/rel="manifest" href="data:/.test(head)&&head.includes('<link rel="icon" type="image/png" sizes="192x192" href="/icon-192.png">')&&head.includes('<link rel="apple-touch-icon" href="icon-192.png">')&&!/href="data:/.test(head)&&(head.match(/rel="manifest"/g)||[]).length===1})());
check('manifest.json: gültiges JSON mit standalone, Name, Scope, 192er und 512er PNG-Icons (any) plus maskable, alle Dateien vorhanden',(()=>{const dir=(process.env.BG_DIST||require('path').dirname(process.argv[2]));const j=JSON.parse(fs.readFileSync(dir+'/manifest.json','utf8'));const png=f=>{const b=fs.readFileSync(dir+f);return b.slice(1,4).toString()==='PNG'?{w:b.readUInt32BE(16),h:b.readUInt32BE(20)}:null};const has=(sz,pu)=>j.icons.some(x=>x.sizes===sz&&x.type==='image/png'&&x.purpose===pu&&(()=>{const d=png(x.src);return d&&d.w===+sz.split('x')[0]&&d.h===d.w})());return j.display==='standalone'&&j.name==='BrainGap.gg'&&j.short_name==='BrainGap'&&j.start_url==='/'&&j.scope==='/'&&j.lang==='de'&&has('192x192','any')&&has('512x512','any')&&has('512x512','maskable')&&!j.icons.some(x=>/^data:/.test(x.src))})());
check('Glossar ist im Szenario (Kontext, Optionen, Feedback, Kette) eingebunden',(SRCX.match(/<G t=\{/g)||[]).length>=8);
check('Keine Premium-Seite mehr; einziges <form> ist das Kontaktformular',(SRCX.match(/<form/g)||[]).length===1&&/<form onSubmit=\{submit\} noValidate[^>]*data-contact-form/.test(SRCX)&&!/function Premium\(/.test(SRCX));
console.log(res.every(Boolean)?'\nALLE TESTS BESTANDEN':'\nTESTS FEHLGESCHLAGEN: '+res.filter(x=>!x).length);
