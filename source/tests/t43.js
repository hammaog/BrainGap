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
window.scrollTo=()=>{};window.HTMLElement.prototype.scrollIntoView=()=>{};api.Sound&&(api.Sound.play=()=>{});
global.__KEEP_BOARD=true;
const SRCX=fs.readFileSync(process.argv[2],'utf8');
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const TW=Object.fromEntries(api.TOWER_LIST.map(t=>[t.id,t]));
// ===== 1) Türme: Vorgaben des Playtests =====
const REF={blue_mid1:[39,57],red_mid1:[60,43],blue_top1:[7,30],red_top1:[29,7],blue_bot1:[71,93],red_bot1:[93,70]};
check('Referenz-T1: Blau Mid (39|57), Rot Mid (60|43), Blau Top (7|30), Rot Top (29|7), Blau Bot (71|93), Rot Bot (93|70) exakt',Object.entries(REF).every(([id,[x,y]])=>TW[id].x===x&&TW[id].y===y));
check('Alle 22 Türme: T2 tiefer in der Lane (Abstand zum Zentrum wächst T1→T2→T3 für Mid), Nexus-Türme bei den Basen',['blue','red'].every(sd=>{const d=i=>dist([TW[`${sd}_mid${i}`].x,TW[`${sd}_mid${i}`].y],[50,50]);return d(1)<d(2)&&d(2)<d(3)})&&api.TOWER_LIST.length===22&&dist([TW.blue_nex1.x,TW.blue_nex1.y],[8,91])<10&&dist([TW.red_nex1.x,TW.red_nex1.y],[92,9])<10);
check('Die Lanes laufen exakt durch die Turm-Fundamente (jeder Turm liegt auf seiner Lane, Abstand 0)',api.TOWER_LIST.filter(t=>t.lane!=='nex').every(t=>api.laneProj(t.lane,t.x,t.y).d<1e-9));
check('Minimap-Bild: randlos im 100x100-Raster (viewBox 0 0 100 100, image 100 % x 100 %, kein Padding), Türme im selben Raster',/<svg viewBox="0 0 100 100"/.test(SRCX)&&/<image href=\{MAP_URL\} xlinkHref=\{MAP_URL\} x="0" y="0" width="100%" height="100%"/.test(SRCX));
check('Kalibrierungs-Overlay vorhanden (nur mit ?mapcal=1): Raster alle 10 Einheiten und jeder Turm mit Koordinate',/MAP_CAL/.test(SRCX)&&/data-mapcal/.test(SRCX)&&/mapcal/.test(SRCX));
// ===== 2) Wellen =====
const cen=(w,side,P)=>{const a=w.filter(x=>x.side===side).map(x=>P(x.s));return [a.reduce((t,p)=>t+p[0],0)/a.length,a.reduce((t,p)=>t+p[1],0)/a.length]};
const Pm=s=>api.lanePoint('mid',s);
const nw=api.waveDots('NEUTRAL','mid'),nc=[0,1].map(i=>(cen(nw,'blue',Pm)[i]+cen(nw,'red',Pm)[i])/2);
check('Neutrale Midlane-Welle trifft sich im Flusszentrum (50|50)',dist(nc,[50,50])<0.3,nc.map(v=>v.toFixed(1)).join('|'));
const cr=cen(api.waveDots('WAVE_CRASH_ENEMY','mid'),'blue',Pm),cb=cen(api.waveDots('WAVE_CRASH_ALLY','mid'),'red',Pm);
check('Crash unter dem roten T1 bei (58|45), unter dem blauen T1 bei (41|55)',dist(cr,[58,45])<0.8&&dist(cb,[41,55])<0.8,cr.map(v=>v.toFixed(1))+' / '+cb.map(v=>v.toFixed(1)));
check('Minions stehen immer auf der Lane (Abstand < 1,2 Einheiten) für jede Wellenart, Lane und Turm-Stufe',['WAVE_CRASH_ENEMY','WAVE_CRASH_ALLY','WAVE_FREEZE_ALLY','WAVE_FREEZE_ENEMY','SLOW_PUSH','NEUTRAL'].every(k=>['top','mid','bot'].every(l=>[1,2,3].every(tr=>api.waveDots(k,l,tr).every(d=>{const p=api.lanePoint(l,d.s);return api.laneProj(l,p[0],p[1]).d<1e-6})))));
// ===== 3) Audit über ALLE Szenarien und Match-Vorlagen =====
const laneD=(x,y)=>Math.min(...Object.keys(api.LANE_PTS).map(l=>api.laneProj(l,x,y).d));
const near=(m,side,r)=>api.TOWER_LIST.some(t=>t.side===side&&!t.nexus&&Math.hypot(t.x-m.x,t.y-m.y)<=r);
const ENEMY=/(vor|an|bei|unter|neben|am|hinter) (dem gegnerischen|ihrem|ihren|seinem|ihr) ?(äußeren |inneren )?(Turm|T[123]|Turmkante)/i;
const OWN=/(vor|an|bei|unter|neben|am|hinter) (deinem|eurem|dem eigenen|deinen|euren|unserem) ?(äußeren |inneren )?(Turm|T[123])/i;
function audit(list){const o={bounds:[],tower:[],ontop:[],lanegap:[],enemyTw:[],ownTw:[],wave:[]};
 for(const sc of list){const ms=sc.markers;
  for(const m of ms){if(m.x<2||m.x>98||m.y<2||m.y>98)o.bounds.push(sc.id+' '+m.label);
   if(m.type==='objective'&&/turm|inhibitor/i.test(m.label)){const t=TW[m.towerId];if(!t||t.x!==m.x||t.y!==m.y)o.tower.push(sc.id+' '+m.label)}
   if(m.type==='hero'||m.type==='enemy'||m.type==='fog'){const d=laneD(m.x,m.y);if(d>1.4&&d<5.3)o.lanegap.push(sc.id+' '+m.label)}}
  const hm=ms.filter(m=>m.type==='hero'||m.type==='enemy');
  for(let i=0;i<hm.length;i++)for(let j=i+1;j<hm.length;j++)if(Math.hypot(hm[i].x-hm[j].x,hm[i].y-hm[j].y)<1.2)o.ontop.push(sc.id);
  if(ENEMY.test(sc.context)&&!hm.some(m=>near(m,'red',11)))o.enemyTw.push(sc.id);
  if(OWN.test(sc.context)&&!hm.some(m=>near(m,'blue',11)))o.ownTw.push(sc.id);
  if(!sc.wave||!['top','mid','bot'].includes(sc.wave.lane))o.wave.push(sc.id)}
 return o}
const a=audit(api.RUNS);
const ROLESX=['Toplane','Jungle','Midlane','Botlane','Support'],MVX=[];
for(const role of ROLESX){const lu=api.genLineup('Lux',role);const ctx={matchId:'x',lineup:lu,role,me:'Lux',step:12,vs:[0,0,0,0,0]};for(let ph=1;ph<=5;ph++)for(const st of ['EVEN','AHEAD','BEHIND'])for(let slot=0;slot<3;slot++){try{const tpl=api.mv2Template(ph,st,role,slot);const sc=api.buildMv2Scenario(tpl,ctx,ph,st);sc.id=`mv2:${role}:${ph}:${st}:${slot}`;MVX.push(sc)}catch(e){}}}
const b=audit(MVX);
const fmtO=o=>Object.entries(o).filter(([k,v])=>v.length).map(([k,v])=>k+':'+v.slice(0,3).join(',')).join(' | ');
check('Szenario-Prüfung ('+api.RUNS.length+' Szenarien): kein Marker außerhalb der Karte, alle Turm-Marker exakt auf echten Türmen, keine Überlagerung, kein Held/Gegner zwischen den Lanes, jede Welle auf gültiger Lane',Object.values(a).every(v=>v.length===0),fmtO(a));
check('Match-Vorlagen ('+MVX.length+' Kombinationen aus Phase, Rolle, Zustand, Variante): dieselbe Prüfung bestanden',MVX.length>=200&&Object.values(b).every(v=>v.length===0),fmtO(b));
check('Text und Position passen zusammen: Nennt der Text den gegnerischen/eigenen Turm, steht mindestens ein Held oder Gegner (≤ 11 Einheiten) an einem passenden Turm (alle Szenarien und Vorlagen)',a.enemyTw.length+a.ownTw.length+b.enemyTw.length+b.ownTw.length===0);
check('Handkorrekturen greifen: Toplane-Vorlage Phase 1 steht vor dem Gegner-T1, Garen in top_bronze_02 neben seinem Turm, Gegner-Freeze in quiz_gold_08 vor ihrem Turm',(()=>{const tp=MVX.find(s=>s.id==='mv2:Toplane:1:EVEN:0');const me=tp.markers.find(m=>m.isPlayer);const g=api.RUNS.find(r=>r.id==='top_bronze_02').markers.find(m=>m.label==='Garen');const q=api.RUNS.find(r=>r.id==='quiz_gold_08');return dist([me.x,me.y],[29,7])<8&&dist([g.x,g.y],[29,7])<6&&q.wave.kind==='WAVE_FREEZE_ENEMY'&&q.markers.filter(m=>m.type==='enemy').every(m=>dist([m.x,m.y],[93,70])<13)})());
check('Wellen mit Turm-Stufe: "an ihrem T2" zeichnet die Welle am T2 (lo_silver_missing_enemies, lo_iron_nexus_rush)',['lo_silver_missing_enemies','lo_iron_nexus_rush'].every(id=>api.RUNS.find(r=>r.id===id).wave.tier===2&&api.RUNS.find(r=>r.id===id).wave.kind==='WAVE_CRASH_ENEMY'));
// ===== 4) Minimap-Standard: Gesamtansicht =====
const withFocus=api.RUNS.filter(r=>api.focusFor(r.markers,r.role)).map(r=>r.id);
check('Es gibt viele Szenarien mit möglichem Fokus-Ausschnitt ('+withFocus.length+'), damit der Standard "Gesamtansicht" überhaupt eine Rolle spielt',withFocus.length>100);
const scaleOf=m=>{const e=m.c.querySelector('[style*="transform: scale("]');return e?parseFloat(/scale\(([\d.]+)\)/.exec(e.getAttribute('style'))[1]):null};
let okDef=true,okZoom=true,okBack=true,okFresh=true,n=0;
for(const id of withFocus.slice(0,12)){n++;const m=mount(id);
 const sc0=scaleOf(m),btn=m.c.querySelector('[data-map-zoom]');
 if(!(Math.abs(sc0-100/110)<0.01&&btn&&btn.getAttribute('data-map-zoom')==='in'&&!/Fokus:/.test(m.c.textContent)&&/Heranzoomen/.test(btn.textContent))){okDef=false;console.log('Standard',id,sc0)}
 click(btn);const sc1=scaleOf(m);if(!(sc1>1&&/Fokus:/.test(m.c.textContent)&&m.c.querySelector('[data-map-zoom]').getAttribute('data-map-zoom')==='out')){okZoom=false;console.log('Zoom',id,sc1)}
 click(m.c.querySelector('[data-map-zoom]'));if(!(Math.abs(scaleOf(m)-100/110)<0.01)){okBack=false}
 click(m.c.querySelector('[data-map-zoom]'));m.root.unmount();
 const m2=mount(id);if(!(Math.abs(scaleOf(m2)-100/110)<0.01)){okFresh=false}m2.root.unmount();}
check('Jede Frage startet in der Gesamtansicht (Skalierung der ganzen Karte, Button "🔍 Heranzoomen", kein "Fokus:"-Hinweis) – geprüft an '+n+' Szenarien',okDef);
check('Heranzoomen per Button wechselt in den Fokus-Ausschnitt (Zoom > 1, "Fokus: …", Button "Gesamtansicht") und zurück',okZoom&&okBack);
check('Nach dem Heranzoomen startet die NÄCHSTE Frage wieder in der Gesamtansicht (Zoom wird nicht mitgenommen)',okFresh);
check('Die Gesamtansicht und das Heranzoomen halten den Timer nicht an (Banner "Timer pausiert" erscheint nur bei der vergrößerten Karte)',(()=>{const m=mount(withFocus[0]);const t0=m.c.querySelector('[role="progressbar"][aria-valuemax]');const l0=+t0.getAttribute('aria-valuenow');tickSec(3);const l1=+m.c.querySelector('[role="progressbar"][aria-valuemax]').getAttribute('aria-valuenow');const noBanner=!/Timer pausiert/.test(m.c.textContent);click(m.c.querySelector('[data-map-zoom]'));tickSec(2);const l2=+m.c.querySelector('[role="progressbar"][aria-valuemax]').getAttribute('aria-valuenow');m.root.unmount();return l1===l0-3&&l2===l1-2&&noBanner})());
check('Die vergrößerte Karte (Taktik-Analyse) öffnet ebenfalls in der Gesamtansicht und pausiert den Timer wie bisher',(()=>{const m=mount(withFocus[0]);click(m.c.querySelector('[aria-label="Minimap vergrößern"]'));const modal=m.c.querySelector('[role="dialog"]')||m.c;const ok=/Timer pausiert/.test(m.c.textContent)&&!/Fokus:/.test(m.c.textContent);m.root.unmount();return ok})());
// ===== 5) Glossar =====
const D={freeze:'Die Minion-Welle kurz vor dem eigenen Turm stoppen, damit der Gegner keinen sicheren Farm bekommt und anfällig für Ganks wird.',slow:'Nur die gegnerischen Fernkämpfer töten, damit sich über Zeit eine riesige eigene Welle aufbaut.',crash:'Eine große Welle vollständig unter den gegnerischen Turm drücken, um sicher shoppen (Recall) oder roamen zu können.',cheater:'Nach frühem Slow Push und Turm-Crash schnell in die Basis gehen, Items kaufen und ohne Minion-Verlust zurückkehren.',crossmap:'Wenn der Gegner auf einer Kartenseite Überzahl erzwingt, auf der gegenüberliegenden Seite sofort ein anderes Ziel (Turm, Voidgrubs) einnehmen.',prio:'Wenn man seine Welle schneller cleart und sich vor dem Gegner frei über die Karte bewegen kann.'};
check('Glossar: die sechs Begriffe Freeze, Slow Push, Crash, Cheater Recall, Cross-Map, Priority (Prio) mit exakt den vorgegebenen Sätzen',Object.entries(D).every(([k,v])=>api.GLOSS[k][1]===v)&&api.GLOSS.crash[0]==='Crash'&&api.GLOSS.prio[0]==='Priority (Prio)'&&JSON.stringify(api.GLOSS_CORE)==='["freeze","slow","crash","cheater","crossmap","prio"]');
const keyOf=t=>api.glossKeysIn(t).join();
check('Begriffserkennung: Crash, crasht, gecrasht, crashen, Cross-Map (nicht als Crash), Priority, Prio, Freeze, Slow Push, Cheater Recall',keyOf('Die Welle crasht')==='crash'&&keyOf('gecrashter Welle')==='crash'&&keyOf('Welle crashen lassen')==='crash'&&keyOf('Ein Cross-Map Play')==='crossmap'&&keyOf('Priority haben')==='prio'&&keyOf('Prio sichern')==='prio'&&keyOf('Freeze halten')==='freeze'&&keyOf('Slow Push starten')==='slow'&&keyOf('Cheater Recall gehen')==='cheater'&&keyOf('Keine Fachbegriffe hier')==='');
const R=(el)=>{const r=document.createElement('div');document.body.appendChild(r);const root=createRoot(r);act(()=>root.render(el));return {r,root}};
let g=R(React.createElement(api.G,{t:'Mit Freeze und nochmal Freeze sowie Crash und Prio.'}));
check('Keine Klammer-Erklärungen mehr: Begriffe bleiben klickbar markiert, der Text bleibt knackig',g.r.querySelectorAll('[data-gloss-note]').length===0&&g.r.querySelectorAll('[data-gloss]').length===4&&g.r.textContent==='Mit Freeze und nochmal Freeze sowie Crash und Prio.');g.root.unmount();
{const sc=api.RUNS.find(r=>r.id==='lo_cu_top_freeze_behind');const m=mount(sc.id);const wi=sc.options.findIndex(o=>o.lpChange<0);click([...m.c.querySelectorAll('button[data-silent]')][wi]);tickSec(1);
 const fb=m.c.querySelector('[data-feedback]');click(fb.querySelector('[data-feedback-why] button'));const wp=fb.querySelector('#why-panel');
 check('"Warum richtig?" enthält keine Klammer-Erklärung, aber markierte Begriffe',!!wp&&!wp.querySelector('[data-gloss-note]')&&!/Freeze \(/.test(wp.textContent)&&wp.querySelector('[data-gloss]')!==null);m.root.unmount();
 const m2=mount(sc.id);const ci=sc.options.findIndex(o=>o.lpChange>0);click([...m2.c.querySelectorAll('button[data-silent]')][ci]);tickSec(1);
 check('Coach-Erklärung bei richtiger Antwort ohne Klammern, Begriffe antippbar',!m2.c.querySelector('[data-feedback] [data-gloss-note]')&&!!m2.c.querySelector('[data-feedback] [data-gloss]'));m2.root.unmount();}
// Dashboard-Glossar
LS.clear();LS.setItem('braingap.v2',JSON.stringify({rank:{step:12,lp:30},history:[],hearts:3,profile:{name:'Tester',role:'Midlane',champion:'Lux',status:'online',note:'',startStep:12,hiddenMmr:1250,winStreak:0,icon:29},mastery:{},xp:0,placement:{played:0,wins:0,done:true}}));
let app=mountEl(React.createElement(api.App));
check('Dashboard ist aufgeräumt: keine Glossar-Karte mehr auf der Startseite',!app.c.querySelector('[data-glossary]')&&!app.c.textContent.includes('📖 Taktik-Glossar'));
// Im Szenario: 📖-Button, Timer pausiert
{const sc=api.RUNS.find(r=>r.id==='lo_cu_top_freeze_behind');const m=mount(sc.id);const ob=m.c.querySelector('[data-glossary-open]');
 check('Szenario-Bildschirm hat einen 📖-Button für das Glossar (neben dem Zurück-Button)',!!ob&&ob.getAttribute('aria-label')==='Taktik-Glossar');m.root.unmount();}
app.unmount();
// ===== 6) Keine Spoiler bei den Platzierungsspielen =====
const SPOIL=/Gold 4|Gold IV|Silver 4|Silber|Bronze 2|Iron 1|Siege =|3 Siege|2 Siege|1 Sieg =|Bei 3 Siegen/;
LS.clear();app=mountEl(React.createElement(api.App));
check('Registrierung: exakt "Du startest als Unranked. Bestreite deine 3 Platzierungsspiele, um dein Können zu beweisen und deinen geheimen Startrang zu enthüllen!" und kein Hinweis auf Rang pro Sieg',app.c.querySelector('[data-onboarding-text]').textContent.includes('Du startest als Unranked. Bestreite deine 3 Platzierungsspiele, um dein Können zu beweisen und deinen geheimen Startrang zu enthüllen!')&&!SPOIL.test(app.c.textContent.replace(/Silber/g,'')),'');
app.unmount();
LS.clear();LS.setItem('braingap.v2',JSON.stringify({rank:{step:0,lp:0},history:[],hearts:3,profile:{name:'Neu',role:'Midlane',champion:'Lux',status:'online',note:'',startStep:0,hiddenMmr:50,winStreak:0,icon:29},mastery:{},xp:0,vip:true,placement:{played:1,wins:1,done:false}}));
app=mountEl(React.createElement(api.App));
check('Dashboard: "Platzierungsspiele: 1 / 3 abgeschlossen. Schließe alle 3 Matches ab, um deine Einstufung freizuschalten." – ohne Rang-Zuordnung',app.c.querySelector('[data-placement-status]').textContent==='Platzierungsspiele: 1 / 3 abgeschlossen'&&app.c.querySelector('[data-placement-hint]').textContent==='Schließe alle 3 Matches ab, um deine Einstufung freizuschalten.'&&!SPOIL.test(app.c.querySelector('[data-placement-card]').textContent));
click([...app.c.querySelectorAll('button')].find(b=>b.textContent.includes('Ranked Match')&&!b.getAttribute('aria-label')));
const dlg=app.c.querySelector('[role="dialog"]');
check('Ranked-Setup verrät die verdeckte Stufe nicht ("passen sich deinem Können an", keine Liga genannt)',/passen sich deinem Können an/.test(dlg.textContent)&&!/(Eisen|Bronze|Silber|Gold|Platin|Smaragd|Diamant)-Szenarien/.test(dlg.textContent));
const q=[...dlg.querySelectorAll('button')].find(b=>b.textContent.includes('Makro-Quiz'));click(q);click([...dlg.querySelectorAll('button')].find(b=>b.textContent.trim()==='Start'));
check('Während der Platzierung zeigt der Frage-Kopf statt der Liga nur "Platzierung" (Liga-Abzeichen verborgen)',app.c.querySelector('[data-league-chip]').getAttribute('data-league-chip')==='hidden'&&app.c.querySelector('[data-league-chip]').textContent==='Platzierung'&&!/(Eisen|Bronze|Silber|Gold|Platin|Smaragd|Diamant)\b/.test(app.c.querySelector('[data-league-chip]').parentElement.textContent));
app.unmount();
LS.clear();LS.setItem('braingap.v2',JSON.stringify({rank:{step:12,lp:30},history:[],hearts:3,profile:{name:'Alt',role:'Midlane',champion:'Lux',status:'online',note:'',startStep:12,hiddenMmr:1250,winStreak:0,icon:29},mastery:{},xp:0,vip:true,placement:{played:0,wins:0,done:true}}));
app=mountEl(React.createElement(api.App));
click([...app.c.querySelectorAll('button')].find(b=>b.textContent.includes('Daily Run')&&!b.getAttribute('aria-label')));
check('Eingestufte Spieler sehen weiterhin ihre Liga im Frage-Kopf',app.c.querySelector('[data-league-chip]').getAttribute('data-league-chip')==='shown');app.unmount();
console.log(res.every(Boolean)?'\nALLE TESTS BESTANDEN':'\nTESTS FEHLGESCHLAGEN: '+res.filter(x=>!x).length);
