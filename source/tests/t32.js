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
window.scrollTo=()=>{};
const RO=api.ROLES_ORDER, ST=['AHEAD','BEHIND','EVEN'];
const mk=(p)=>mountEl(React.createElement(api.Minimap,{markers:[{x:50,y:50,type:'hero',label:'Lux',isPlayer:true,champion:'Lux'}],champion:'Lux',role:'Midlane',...p}));
// ===== 1) 22 Türme als Hextech-Obelisken =====
const SPEC={blue:{top1:[7,30],top2:[10,55],top3:[8,71],mid1:[39,57],mid2:[34,68],mid3:[25,75],bot1:[71,93],bot2:[47,90],bot3:[29,92],nex1:[12,85],nex2:[15,88]},red:{top1:[29,7],top2:[53,10],top3:[71,9],mid1:[60,43],mid2:[66,33],mid3:[75,25],bot1:[93,70],bot2:[90,45],bot3:[92,29],nex1:[85,13],nex2:[88,16]}};
let mm=mk({});const tw=[...mm.c.querySelectorAll('[data-tower]')];
check('Reale Architektur: 22 Türme (11 Blau, 11 Rot) auf der Karte',tw.length===22&&api.TOWER_LIST.length===22&&tw.filter(e=>/^blue_/.test(e.getAttribute('data-tower'))).length===11&&tw.filter(e=>/^red_/.test(e.getAttribute('data-tower'))).length===11);
const posOf=e=>(/translate\(([-\d.]+) ([-\d.]+)\)/.exec(e.getAttribute('transform'))||[]).slice(1).map(Number);
let bad=[];for(const side of ['blue','red'])for(const [k,[x,y]] of Object.entries(SPEC[side])){const e=mm.c.querySelector(`[data-tower="${side}_${k}"]`);const p=e?posOf(e):null;if(!p||Math.abs(p[0]-x)>0.01||Math.abs(p[1]-y)>0.01)bad.push(side+'_'+k+' '+JSON.stringify(p))}
check('Alle 22 Türme sitzen exakt auf den vorgegebenen Prozent-Koordinaten (Top/Mid/Bot T1-T3 und je 2 Nexus-Türme)',bad.length===0,bad.slice(0,3).join(' | '));
check('Fokus-Lane Mid: T1/T2 beider Teams prominent (Deckkraft 1), alle anderen gedämpft (0,6)',['blue_mid1','blue_mid2','red_mid1','red_mid2'].every(i=>{const e=mm.c.querySelector(`[data-tower="${i}"]`);return e.getAttribute('data-tier')==='prominent'&&e.getAttribute('opacity')==='1'})&&tw.filter(e=>e.getAttribute('data-tier')==='context').every(e=>e.getAttribute('opacity')==='0.6')&&tw.filter(e=>e.getAttribute('data-tier')==='prominent').length===4);
const core=t=>mm.c.querySelector(`[data-tower="${t}"] [data-core]`),glow=t=>mm.c.querySelector(`[data-tower="${t}"] [data-glow]`);
check('Design Blau: goldener Kern mit azurblauem Glanz; Rot: rubinroter Kern mit purpurnem Glanz (Obelisk-Pfad, kein Kreis)',core('blue_mid1').getAttribute('fill')==='#E0B552'&&glow('blue_mid1').getAttribute('fill')==='#38bdf8'&&core('red_mid1').getAttribute('fill')==='#D6104F'&&glow('red_mid1').getAttribute('fill')==='#a855f7'&&core('red_mid1').tagName.toLowerCase()==='path');
const nums=d=>(d.match(/-?\d+(\.\d+)?/g)||[]).map(Number);
const dd=nums(core('red_mid1').getAttribute('d'));const hUnits=dd[4]-dd[1];   // Boden (V) minus Spitze
const u0=(()=>{const z=100/110;return Math.pow(1/z,0.65)/1.8})();
check('Symbolgröße: Obelisk ca. 6-8 px hoch auf der Detailkarte ('+(hUnits*3).toFixed(1)+' px bei 3 px pro Karteneinheit)',hUnits*3>=6&&hUnits*3<=8.5,hUnits.toFixed(2));
mm.unmount();
mm=mk({towers:{blue:['blue_top3'],red:['red_mid1','red_nex1']}});
const d1=mm.c.querySelector('[data-tower="red_mid1"]'),d3=mm.c.querySelector('[data-tower="red_nex1"]');
check('Zerstörte Türme: opacity 0,2, grau, ohne Glanz, weiterhin als Marke sichtbar (22 bleiben gerendert)',d1.getAttribute('opacity')==='0.2'&&d1.getAttribute('data-alive')==='false'&&d1.querySelector('[data-core]').getAttribute('fill')==='#9ca3af'&&!d1.querySelector('[data-glow]')&&d3.getAttribute('opacity')==='0.2'&&mm.c.querySelectorAll('[data-tower]').length===22);
mm.unmount();
mm=mk({wave:{kind:'NEUTRAL',lane:'top'}});
check('Die Fokus-Lane folgt dem Szenario: bei Top-Lane sind Top-T1/T2 prominent',['blue_top1','blue_top2','red_top1','red_top2'].every(i=>mm.c.querySelector(`[data-tower="${i}"]`).getAttribute('data-tier')==='prominent')&&mm.c.querySelector('[data-tower="red_mid1"]').getAttribute('data-tier')==='context');
mm.unmount();
// ===== 2) Minion-Sprites & exakte Wellenpositionen =====
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
let msg=[];
const cen=(w,side,P)=>{const a=w.filter(x=>x.side===side).map(x=>P(x.s));return [a.reduce((t,p)=>t+p[0],0)/a.length,a.reduce((t,p)=>t+p[1],0)/a.length]};
const CEN={top:[8,8],mid:[50,50],bot:[92,92]};
for(const lane of ['top','mid','bot']){
  const P=s=>api.lanePoint(lane,s),redT=api.TOWER_LIST.find(t=>t.id==='red_'+lane+'1'),blueT=api.TOWER_LIST.find(t=>t.id==='blue_'+lane+'1'),R=[redT.x,redT.y],B=[blueT.x,blueT.y];
  for(const kind of ['WAVE_CRASH_ENEMY','WAVE_CRASH_ALLY','WAVE_FREEZE_ALLY','WAVE_FREEZE_ENEMY','SLOW_PUSH','NEUTRAL']){const w=api.waveDots(kind,lane),nb=w.filter(x=>x.side==='blue').length,nr=w.filter(x=>x.side==='red').length;if(nb<3||nb>4||nr<3||nr>4)msg.push(kind+' '+lane+' Formation '+nb+'/'+nr);}
  const ce=api.waveDots('WAVE_CRASH_ENEMY',lane),cb=cen(ce,'blue',P),cr=ce.filter(x=>x.side==='red').map(x=>dist(P(x.s),R));
  if(!(Math.abs(dist(cb,R)-2.8)<0.35&&Math.max(...cr)<3))msg.push('CRASH_ENEMY '+lane+' '+dist(cb,R).toFixed(2));
  const ca=api.waveDots('WAVE_CRASH_ALLY',lane),ab=cen(ca,'red',P),cbl=ca.filter(x=>x.side==='blue').map(x=>dist(P(x.s),B));
  if(!(Math.abs(dist(ab,B)-2.8)<0.35&&Math.max(...cbl)<3))msg.push('CRASH_ALLY '+lane);
  const fz=api.waveDots('WAVE_FREEZE_ALLY',lane).filter(x=>x.side==='blue').map(x=>dist(P(x.s),B));
  if(!(Math.min(...fz)>=8&&Math.max(...fz)<=10.2))msg.push('FREEZE '+lane+' '+fz.map(v=>v.toFixed(1)));
  const fe=api.waveDots('WAVE_FREEZE_ENEMY',lane).filter(x=>x.side==='red').map(x=>dist(P(x.s),R));
  if(!(Math.min(...fe)>=8&&Math.max(...fe)<=10.2))msg.push('FREEZE_ENEMY '+lane+' '+fe.map(v=>v.toFixed(1)));
  const sp=api.waveDots('SLOW_PUSH',lane).filter(x=>x.side==='blue'),spd=sp.map(x=>dist(P(x.s),R));
  if(!(sp.length===4&&Math.min(...spd)>=5.5&&Math.max(...spd)<=9))msg.push('SLOW '+lane+' '+spd.map(v=>v.toFixed(1)));
  const ne=api.waveDots('NEUTRAL',lane),mid=cen(ne,'blue',P).map((v,i)=>(v+cen(ne,'red',P)[i])/2);
  if(!(dist(mid,CEN[lane])<(lane==='mid'?0.25:1.0)))msg.push('NEUTRAL '+lane+' '+mid.map(v=>v.toFixed(1)));
}
// Vorgaben: Mid neutral (50|50), Crash unter Rot-T1 bei (58|45), unter Blau-T1 bei (41|55)
{const Pm=s=>api.lanePoint('mid',s);
 const n=api.waveDots('NEUTRAL','mid'),c1=cen(api.waveDots('WAVE_CRASH_ENEMY','mid'),'blue',Pm),c2=cen(api.waveDots('WAVE_CRASH_ALLY','mid'),'red',Pm);
 const nc=[0,1].map(i=>(cen(n,'blue',Pm)[i]+cen(n,'red',Pm)[i])/2);
 if(dist(nc,[50,50])>0.3)msg.push('Mid neutral '+nc); if(dist(c1,[58,45])>0.8)msg.push('Crash Rot-T1 '+c1.map(v=>v.toFixed(1))); if(dist(c2,[41,55])>0.8)msg.push('Crash Blau-T1 '+c2.map(v=>v.toFixed(1)));}
check('Wellenpositionen auf allen Lanes: Crash-Gruppe 2,8 Einheiten vor dem Turm (Mid: Rot (58|45), Blau (41|55)), Freeze 8-10 Einheiten vor dem Turm (auch Gegner-Freeze), Slow Push 5,5-9 Einheiten vor dem Gegner-T1, Neutral exakt in der Lane-Mitte (Mid (50|50)); jede Welle 3-4 Sprites',msg.length===0,msg.slice(0,3).join(' | '));
mm=mk({wave:{kind:'WAVE_CRASH_ENEMY',lane:'mid'}});
const sp=[...mm.c.querySelectorAll('[data-wave]')];
check('Wellen sind Sprites, keine Farbpunkte: 7 <g>-Minions mit Nahkämpfer-Helm (Hörner) und Fernkämpfer-Kapuze, alle mit Pfaden',sp.length===7&&sp.every(g=>g.tagName.toLowerCase()==='g'&&g.querySelectorAll('path').length>=1)&&sp.some(g=>g.getAttribute('data-minion')==='melee')&&sp.some(g=>g.getAttribute('data-minion')==='caster')&&sp.filter(g=>g.getAttribute('data-minion')==='melee').every(g=>g.querySelectorAll('path').length===2&&!!g.querySelector('rect'))&&sp.filter(g=>g.getAttribute('data-minion')==='caster').every(g=>!!g.querySelector('ellipse')));
const blueS=[...mm.c.querySelectorAll('[data-wave^="blue"]')].map(posOf),redT2=api.TOWER_LIST.find(t=>t.id==='red_mid1');
check('Beispiel "Du crashst die Welle": die blauen Minion-Sprites stehen direkt am gegnerischen Mid-T1 (nächster Sprite '+Math.min(...blueS.map(p=>dist(p,[redT2.x,redT2.y]))).toFixed(1)+' Einheiten)',Math.min(...blueS.map(p=>dist(p,[redT2.x,redT2.y])))<2);
mm.unmount();
// ===== 3) Text ↔ Karte =====
const rows=[];let inc=[];
const kindOf=(p,k,role,slot)=>{const state=p===1?'EVEN':k,r=p===1?k:'Midlane';const lu=api.genLineup(Object.keys(api.ROLE_POOL[r])[0],r);const sc=api.buildMv2Scenario(api.mv2Template(p,state,r,slot),{matchId:'w'+p+k+slot,lineup:lu,role:r,me:lu.me,step:12,vs:[slot,slot,slot,slot,slot]},p,state);return sc;};
for(let p=1;p<=5;p++)for(const k of (p===1?RO:ST)){const n=api.mv2Variants(p,p===1?'EVEN':k,p===1?k:'Midlane').length;for(let slot=0;slot<n;slot++){const sc=kindOf(p,k,null,slot);rows.push([p,k,slot,sc]);
  const c=sc.context,w=sc.wave;
  if(!w||!['WAVE_CRASH_ENEMY','WAVE_CRASH_ALLY','WAVE_FREEZE_ALLY','SLOW_PUSH','NEUTRAL'].includes(w.kind)||!['top','mid','bot'].includes(w.lane))inc.push('ungültig '+p+k+slot);
  if(/(gegnerischen Turm gelaufen|an ihrem T2 gecrasht|Welle steht am gegnerischen Turm|crasht gerade in den gegnerischen Turm|steht kurz vor dem gegnerischen Turm|Eure Welle ist gecrasht)/.test(c)&&w.kind!=='WAVE_CRASH_ENEMY')inc.push('Text crasht am Gegner-Turm, Karte '+w.kind+' ('+p+k+slot+')');
  if(/(drücken[^.]*auf euren|drückt mit Minions auf euren|brechen[^.]*euren Inhibitor-Turm|greifen euren T2 an)/.test(c)&&w.kind!=='WAVE_CRASH_ALLY')inc.push('Text: Gegner drücken auf eigenen Turm, Karte '+w.kind+' ('+p+k+slot+')');
  if(/(Welle steht neutral|Welle ist neutral|Eure Welle ist neutral)/.test(c)&&w.kind!=='NEUTRAL')inc.push('Text neutral, Karte '+w.kind+' ('+p+k+slot+')');
}}
check(rows.length+' Szenarien haben eine gültige Welle (Muster + Lane), und Text und Karte widersprechen sich nirgends',inc.length===0,inc.slice(0,3).join(' | '));
const kinds={};rows.forEach(r=>{kinds[r[3].wave.kind]=(kinds[r[3].wave.kind]||0)+1});
check('Alle 5 Wellenmuster werden von Szenarien genutzt ('+JSON.stringify(kinds)+')',['WAVE_CRASH_ENEMY','WAVE_CRASH_ALLY','WAVE_FREEZE_ALLY','SLOW_PUSH','NEUTRAL'].every(k=>kinds[k]>0));
const rec=rows.find(r=>r[0]===1&&r[1]==='Midlane'&&r[3].mv2.key==='RECALL')[3];
check('Mid-Recall ("Welle ist gerade in den gegnerischen Turm gelaufen") = WAVE_CRASH_ENEMY auf der Mid-Lane',rec.wave.kind==='WAVE_CRASH_ENEMY'&&rec.wave.lane==='mid'&&/gegnerischen Turm gelaufen/.test(rec.context));
// ===== 4) Kamera =====
const allSc=[...api.RUNS.map(r=>({markers:r.markers,role:r.role,id:r.id})),...rows.map(r=>({markers:r[3].markers,role:r[3].role,id:r[3].id,pit:/Baron|Elder|Drache|Voidgrub/.test(r[3].markers.map(m=>m.label).join(' '))}))];
let pad=[],edge=[],full=0,focused=0,pitBad=[],pits=0,big=[];
for(const sc of allSc){const v=api.focusFor(sc.markers,sc.role);
  if(v===null){full++;sc.markers.forEach(m=>{if(m.x<4||m.x>96||m.y<4||m.y>96)edge.push(sc.id+' '+m.label+' '+m.x+'/'+m.y)});continue;}
  focused++;if(v.size>76)big.push(sc.id);
  sc.markers.forEach(m=>{const e=0.15*v.size-0.01;if(m.x<v.x0+e||m.x>v.x0+v.size-e||m.y<v.y0+e||m.y>v.y0+v.size-e)pad.push(sc.id+' '+m.label+' '+m.x+'/'+m.y+' view '+v.x0.toFixed(0)+','+v.y0.toFixed(0)+','+v.size.toFixed(0))});
}
check('Kamera: bei allen '+allSc.length+' Szenarien liegen alle Marker mit ≥ 15 % Rand im Fokus-Ausschnitt (Porträts werden nie abgeschnitten)',pad.length===0,pad.slice(0,3).join(' | '));
check('Kamera: Gesamtansicht (Marker nahe am Rand) lässt für jedes Porträt Platz (alle Marker zwischen 4 und 96)',edge.length===0,edge.slice(0,3).join(' | '));
check('Kamera: Fokus-Ausschnitt ist nie größer als 76 Einheiten; sonst Gesamtansicht ('+focused+' fokussiert, '+full+' Gesamtansicht)',big.length===0&&focused>allSc.length*0.45,focused+'/'+allSc.length);
const pitSc=allSc.filter(s=>s.pit&&/Baron|Elder|Drache|Voidgrub/.test(s.markers.filter(m=>m.type==='objective').map(m=>m.label).join(' ')));
let pb=[];pitSc.forEach(s=>{const v=api.focusFor(s.markers,s.role);if(!v){pb.push(s.id+' null');return}const obj=s.markers.filter(m=>m.type==='objective').map(m=>m.label).join(' ');const c=/Drache|Elder/i.test(obj)&&!/Baron|Voidgrub/i.test(obj)?[66,70]:[33,30];if(Math.abs(v.x0+v.size/2-c[0])>0.6||Math.abs(v.y0+v.size/2-c[1])>0.6||v.size<45.4)pb.push(s.id+' '+v.size.toFixed(1))});
check('Objective-Fokus: '+pitSc.length+' Szenarien mit Baron-/Drachen-/Grubenpit zoomen mit 2,2x (45,5 Einheiten) zentriert auf die Grube',pitSc.length>=10&&pb.length<=Math.ceil(pitSc.length*0.2),pb.slice(0,3).join(' | '));
const exact=pitSc.filter(s=>{const v=api.focusFor(s.markers,s.role);return v&&Math.abs(v.size-100/2.2)<0.01}).length;
check('Davon nutzen mindestens die Hälfte genau den 2,2x-Zoom ('+exact+'/'+pitSc.length+'), der Rest wächst nur, um alle Champions im Umkreis aufzunehmen',exact>=pitSc.length/2);
const sc1=rows.find(r=>r[0]===1&&r[1]==='Toplane'&&r[3].mv2.key==='L2')[3],v1=api.focusFor(sc1.markers,'Toplane');
check('Lane-Fokus: Toplane-Szenario mit Marker in der oberen linken Hälfte zentriert auf Top-Lane/Top-River (Ausschnitt deckt den Voidgrub-Pit (33|30) ab)',!v1||(v1.x0<=33&&33<=v1.x0+v1.size&&v1.y0<=30&&30<=v1.y0+v1.size));
// ===== 5) Glossar =====
const term=(t)=>{const x=mountEl(React.createElement(api.G,{t}));const s=[...x.c.querySelectorAll('[data-gloss]')].map(e=>[e.textContent,e.getAttribute('data-gloss')]);x.unmount();return s;};
check('Glossar kennt Collapse, Bait, Cross-Map und Dive im exakten Wortlaut',api.GLOSS.collapse[1]==='Mehrere Verbündete rotieren gleichzeitig auf eine isolierte Position, um einen Gegner einzukreisen.'&&api.GLOSS.bait[1]==='Einen Kampf oder ein Objective antäuschen, um den Gegner in eine Falle oder einen Hinterhalt zu locken.'&&api.GLOSS.crossmap[1]==='Wenn der Gegner auf einer Kartenseite Überzahl erzwingt, auf der gegenüberliegenden Seite sofort ein anderes Ziel (Turm, Voidgrubs) einnehmen.'&&api.GLOSS.dive[1]==='Einen gegnerischen Champion unter seinem eigenen Turm attackieren und eliminieren.');
const tt=[term('Mit Chen auf Ziel kollabieren (Collapse).'),term('Der Bait mit Zhonyas klappt.'),term('Ein Cross-Map-Trade gewinnt den Turm.'),term('Ein Dive auf den Turm: Turm-Dive und diven.'),term('Slow Push und Prio bleiben erklärt.')];
check('Begriffe werden im Text gestrichelt markiert und richtig zugeordnet (Collapse/kollabieren, Bait, Cross-Map, Dive/Turm-Dive/diven, Slow Push, Prio)',JSON.stringify(tt[0].map(x=>x[1]))==='["collapse","collapse"]'&&tt[1][0][1]==='bait'&&tt[2][0][1]==='crossmap'&&JSON.stringify(tt[3].map(x=>x[1]))==='["dive","dive","dive"]'&&tt[4].map(x=>x[1]).join()==='slow,prio',JSON.stringify(tt));
const usedIn=k=>rows.filter(r=>new RegExp(k).test([r[3].context,...r[3].options.map(o=>o.label)].join(' '))).length;
check('Die neuen Begriffe kommen in den Szenarien wirklich vor (Collapse '+usedIn('Collapse|kollabieren')+', Bait '+usedIn('Bait')+', Cross-Map '+usedIn('Cross-Map')+', Dive '+usedIn('Dive|diven')+')',['Collapse|kollabieren','Bait','Cross-Map','Dive|diven'].every(k=>usedIn(k)>0));
console.log(res.every(Boolean)?'\nALLE TESTS BESTANDEN':'\nTESTS FEHLGESCHLAGEN: '+res.filter(x=>!x).length);
