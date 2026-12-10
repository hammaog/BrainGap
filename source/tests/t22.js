function masteryFlow(root){const B=t=>[...root.querySelectorAll('button')].find(b=>b.textContent.includes(t));const a=B('Annehmen');if(a){click(a);click(B('Bestätigen'));}const s=root.querySelector('[data-start-mastery]');if(!s)return;click(s);tickSec(3);}   // v26: Mastery startet ohne Ready Check und Champion-Wahl direkt im Ladebildschirm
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
// ================= 1) Draven-Set =================
const dr=['mast_draven_1','mast_draven_2','mast_draven_3','mast_draven_4','mast_draven_5'].map(id=>byId[id]);
check('Draven: 5 handgeschriebene Szenarien, Rolle Botlane',dr.every(Boolean)&&dr.every(r=>r.champion==='Draven'&&r.role==='Botlane')&&api.masteryPool('Draven','Botlane').length===5);
console.log('   Draven nach Liga/Minute:',dr.map(r=>r.difficulty+' '+r.gameTime).join(' | '));
check('Draven: Ligen Eisen, Bronze, Silber, Gold, Platin; Minuten 06:30, 03:15, 08:20, 14:00, 28:00',JSON.stringify(dr.map(r=>[r.difficulty,r.gameTime]))===JSON.stringify([['Eisen','06:30'],['Bronze','03:15'],['Silber','08:20'],['Gold','14:00'],['Platin','28:00']]));
const has=(id,re)=>re.test(JSON.stringify(byId[id]));
check('Draven 1: Adoration 25 + 2 pro Stack (90 Stacks = 205 Gold), Tod = Hälfte der Stacks',has('mast_draven_1',/25 plus 2 Gold pro Stack/)&&has('mast_draven_1',/205 Bonusgold/)&&(25+2*90===205)&&has('mast_draven_1',/Hälfte deiner/));
check('Draven 2: Lux/Binding, Axt fallen lassen, kein Stack/W-Reset ohne Axt',has('mast_draven_2',/Light Binding/)&&has('mast_draven_2',/fallen lassen/)&&has('mast_draven_2',/W-Reset/));
check('Draven 3: Alistar-Headbutt, E im Dash-Moment, Flash-Fehler',has('mast_draven_3',/Headbutt/)&&has('mast_draven_3',/Dash-Moment/)&&has('mast_draven_3',/Flash/));
check('Draven 4: R recastbar nach 1 Sekunde, Rang 1 rund 100 Sekunden',has('mast_draven_4',/nach 1 Sekunde/)&&has('mast_draven_4',/rund 100 Sekunden/));
check('Draven 5: W-Reset durch gefangene Axt, Front-to-Back, Flash-Fehler',has('mast_draven_5',/Blood Rush/)&&has('mast_draven_5',/Front-to-Back/)&&has('mast_draven_5',/Flash/));
check('Draven: Kein "über 500 Gold"-Versprechen (korrigiert: 25 + 2 × Stacks)',!/über 500/.test(JSON.stringify(dr)));
// ================= 2) Zero-Tolerance: Champion-Lock =================
const CORE=api.MASTERY_TILES.map(t=>[t[0],t[1]]);
const OTHER=[['Katarina','Midlane'],['Garen','Toplane'],['Warwick','Jungle'],['Sona','Support'],['Ashe','Botlane'],['Teemo','Toplane'],['Zeri','Botlane'],['Nocturne','Jungle'],['Lux','Midlane'],['Janna','Support'],["Cho'Gath",'Toplane']];
const TEST=[['Draven','Botlane'],...CORE,...OTHER];
let runs=0,scen=0,viol=[];
const roleTag=/\((Top|Jungle|Mid|Bot|Support)\)/;
for(const [champ,role] of TEST){
 const name=api.champLabel(champ);const pool=api.masteryScenarios(champ,role);const nRuns=champ==='Draven'?200:100;
 for(let k=0;k<nRuns;k++){
  const step=Math.floor(Math.random()*31),level=1+Math.floor(Math.random()*7);
  const ids=api.pickMastery(pool,level,step,[],5);runs++;
  if(ids.length!==5)viol.push(name+': Lauf mit '+ids.length+' Szenarien');
  for(const id of ids){const sc=getSc(id);scen++;
   if(!sc){viol.push(name+': unbekannte ID '+id);continue}
   if(N(sc.champion)!==N(name))viol.push(name+': fremder Protagonist '+sc.champion+' ('+id+')');
   if(sc.role!==role)viol.push(name+': fremde Rolle '+sc.role+' ('+id+')');
   const pm=sc.markers.filter(m=>m.isPlayer);
   if(pm.length!==1||N(pm[0].label).indexOf(N(name))!==0)viol.push(name+': Spielermarker "'+(pm[0]&&pm[0].label)+'" ('+id+')');
   const mm=/^Du bist (.+?) \(/.exec(sc.context);if(!mm||N(mm[1])!==N(name))viol.push(name+': Kontext beginnt mit "'+sc.context.slice(0,30)+'" ('+id+')');
   const T=txtOf(sc);
   for(const other of allChamps){if(N(other)===N(name))continue;const re=new RegExp('(Du (bist|spielst) '+other.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'\\b)|(\\b'+other.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+' \\((Top|Jungle|Mid|Bot|Support)\\))');if(re.test(T)){viol.push(name+': fremde Spielfigur "'+other+'" im Text ('+id+')');break;}}
   if(id.includes('~')){const orig=byId[id.split('~')[0]];if(orig&&N(orig.champion)!==N(name)){const re=new RegExp('\\b'+orig.champion.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'\\b');if(re.test(JSON.stringify(sc)))viol.push(name+': Name des Original-Champions '+orig.champion+' noch im Szenario ('+id+')');}}
  }}}
console.log('   simuliert:',runs,'Mastery-Läufe,',scen,'Szenarien,',TEST.length,'Champions (Draven 200, andere je 100); Verstöße:',viol.length);
if(viol.length)console.log('   ',viol.slice(0,8).join('\n    '));
check('ZERO TOLERANCE: 0 fremde Champions, Rollen, Spielfiguren oder Original-Namen in '+scen+' Szenarien',viol.length===0&&scen>=8000);
// ================= 3) Kein Auffüllen im Code =================
const pm=SRC.slice(SRC.indexOf('function pickMastery'),SRC.indexOf('\n}\n',SRC.indexOf('function pickMastery'))+3);
check('Code: pickMastery nutzt weder rankedPool noch andere Pools (kein Auffüllen)',!/rankedPool|RUNS\.filter|fill/.test(pm),pm.slice(0,60));
const ms=SRC.slice(SRC.indexOf('function masteryScenarios'),SRC.indexOf('\n}\n',SRC.indexOf('function masteryScenarios'))+3);
check('Code: masteryScenarios filtert hart auf den Champion',/filter\(sc => normName\(sc\.champion\) === normName\(name\)\)/.test(ms));
check('Code: playMastery hat zweite Sicherung (Pool- und Queue-Filter auf den Champion)',(SRC.match(/normName\(sc\.champion\) === me/g)||[]).length>=2);
// ================= 4) Liga-Verhalten =================
const roleChamp={Toplane:'Garen',Jungle:'Warwick',Midlane:'Katarina',Botlane:'Ashe',Support:'Sona'};
const DT=['Eisen','Bronze','Silber','Gold','Platin','Smaragd','Diamant','Master+'];
const stepOf=[0,4,8,12,16,20,24,28];
let optimal=true,badCell=[];const thin=[];
console.log('   Vorlagen je Rolle × Liga (adaptiv, nur eigene Rolle):');
for(const role of roles){let line=role.padEnd(8);const pool=api.masteryScenarios(roleChamp[role],role);
 DT.forEach((d,t)=>{const same=pool.filter(s=>api.DIFF_TIER[s.difficulty]===t).length;line+=' | '+d.slice(0,3)+' '+String(same).padStart(2);if(same<5)thin.push(role+'/'+d+'('+same+')');
  for(let k=0;k<15;k++){const ids=api.pickMastery(pool,1+k%7,stepOf[t],[],5);const got=ids.filter(id=>api.DIFF_TIER[getSc(id).difficulty]===t).length;if(got!==Math.min(5,same)){optimal=false;badCell.push(role+'/'+d+': '+got+' statt '+Math.min(5,same));}
   if(same<5){const ds=pool.map(s=>Math.abs(api.DIFF_TIER[s.difficulty]-t)).sort((a,b)=>a-b).slice(0,5).join('');const gd=ids.map(id=>Math.abs(api.DIFF_TIER[getSc(id).difficulty]-t)).sort((a,b)=>a-b).join('');if(ds!==gd){optimal=false;badCell.push(role+'/'+d+' Abstand '+gd+' statt '+ds);}}}});
 console.log('     '+line);}
check('Liga-Lock: eigene Liga immer zuerst; bei Mangel nächstgelegene Liga derselben Rolle (optimal in 600 Stichproben)',optimal,badCell.slice(0,3).join(' | '));
check('Eisen (Startliga): in allen 5 Rollen mindestens 5 Vorlagen, also streng nur Eisen',roles.every(r=>api.masteryScenarios(roleChamp[r],r).filter(s=>s.difficulty==='Eisen').length>=5));
console.log('   Zellen mit weniger als 5 Vorlagen (nutzen Nachbar-Liga derselben Rolle):',thin.length,'von 40:',thin.join(', '));
// Draven je Liga
const dp=api.masteryScenarios('Draven','Botlane');console.log('   Draven-Pool je Liga:',DT.map((d,t)=>d.slice(0,3)+' '+dp.filter(s=>api.DIFF_TIER[s.difficulty]===t).length).join(' | '),'(davon handgeschrieben:',dp.filter(s=>!s.id.includes('~')).length+')');
check('Draven in Iron: nur Eisen (mind. 5 Szenarien in der Liga)',dp.filter(s=>s.difficulty==='Eisen').length>=5);
// ================= 5) Vorlagen-Qualität: keine Fähigkeiten in neutralen Vorlagen =================
const kit=/(?<![\p{L}])[QWER](?![\p{L}])|\([QWER]\)|\([A-Z][a-z']+( [A-Z][a-z']+)+\)|Haken|Flay|Laterne|Charm|Schatten|Passive|Hook|Rocket Grab|Sweetspot|Windwall|Ultimate|Stun|Stapel|Adoration|Death Mark|Axt|Äxte|Alpha Strike|Highlander|Boarding Party|Ladung|World Atlas|Exhaust|Ignite/u;
const NEW_PROMO=[...G.Toplane,...G.Jungle,...G.Midlane,...G.Botlane,...G.Support].filter(id=>id.startsWith('lo_'));
const kitBad=NEW_PROMO.filter(id=>kit.test(txtOf(byId[id])));
check('Neu aufgenommene Vorlagen ('+NEW_PROMO.length+') enthalten keine Fähigkeiten/Kit-Begriffe',kitBad.length===0,kitBad.join(','));
check('Alle Vorlagen-IDs existieren und haben passende Rolle',Object.entries(G).every(([role,ids])=>ids.every(id=>byId[id]&&byId[id].role===role)));
// ================= 6) App-Durchlauf: Draven in Iron =================
LS.clear();LS.setItem('braingap.v2',JSON.stringify({rank:{step:0,lp:0},history:[],hearts:3,profile:{name:'Tester',role:'Botlane',champion:'Draven',status:'online',note:'',startStep:0,hiddenMmr:50,winStreak:0},mastery:{}}));
const m=mountEl(React.createElement(api.App));const seen=[];
for(let r=0;r<3;r++){click([...m.c.querySelectorAll('button')].find(b=>b.textContent.includes('Champion Mastery')&&!b.getAttribute('aria-label')));masteryFlow(m.c);
 for(let i=0;i<5;i++){const body=m.txt();const who=/Du bist ([^()]+?) \(/.exec(body);const badges=[...m.c.querySelectorAll('span.rounded-md')].map(s=>s.textContent.trim()).filter(t=>DT.includes(t));
  seen.push({who:who&&who[1],badge:badges[0],head:body.includes('Draven')});
  click([...m.c.querySelectorAll('button[data-silent]')][0]);click([...m.c.querySelectorAll('button')].find(b=>/WEITER ZU (?:PHASE|FRAGE) \d|ZUM ENDERGEBNIS/.test(b.textContent)));}
 click([...m.c.querySelectorAll('button')].find(b=>/Zurück zur Übersicht/.test(b.textContent))||document.body);}
console.log('   Im UI gesehen:',seen.length,'Fragen in 3 Läufen; Protagonisten:',[...new Set(seen.map(s=>s.who))].join(','),'| Badges:',[...new Set(seen.map(s=>s.badge))].join(','));
check('UI: Draven in Iron, 15 Fragen: immer "Du bist Draven", immer Badge Eisen',seen.length===15&&seen.every(s=>s.who==='Draven'&&s.badge==='Eisen'&&s.head),JSON.stringify(seen.filter(s=>s.who!=='Draven'||s.badge!=='Eisen').slice(0,2)));
check('UI: Mastery-Punkte nur für Draven',Object.keys(JSON.parse(LS.getItem('braingap.v2')).mastery).join()==='Draven');
m.unmount();
// ================= 7) Daten-Qualität =================
const NEW15=['mast_draven_1','mast_draven_2','mast_draven_3','mast_draven_4','mast_draven_5','lo_iron_top_tp_wave','lo_iron_top_dragon_flank','lo_iron_top_split_baron','lo_iron_jg_first_dragon','lo_iron_jg_gank_overextended','lo_iron_jg_baron_smite','lo_iron_mid_scuttle_help','lo_iron_mid_objective_rotate','lo_iron_sup_ward_timing','lo_iron_sup_roam_bounce'].map(id=>byId[id]);
const bad=[];for(const r of NEW15){if(!r){bad.push('fehlt');continue}
 if(r.options.length!==3||r.options.filter(o=>o.lpChange>0).length!==1)bad.push(r.id+' Optionen');
 r.options.filter(o=>o.lpChange<=0).forEach(o=>{if(!(o.chain&&o.chain.length===2&&o.chain.every(c=>c.length>20)))bad.push(r.id+' Kette')});
 [r.context,r.coachHint,...r.options.map(o=>o.label),...r.options.flatMap(o=>[o.feedback,...(o.chain||[])])].forEach(t=>{if(!/[.!?]$/.test(t))bad.push(r.id+': '+t.slice(-20))});
 if(r.markers.filter(x=>x.isPlayer).length!==1)bad.push(r.id+' Spielermarker');
 r.markers.forEach(x=>{if(x.x<0||x.x>100||x.y<0||x.y>100)bad.push(r.id+' Koordinate');if((x.type==='hero'||x.type==='enemy')&&!x.isPlayer&&!x.champion)bad.push(r.id+' Marker ohne Champion')});
 r.options.forEach((o,i)=>{if(!o.label.startsWith('ABC'[i]+': '))bad.push(r.id+' Label')});
 if(!/^Du bist /.test(r.context)||!/Minute \d\d:\d\d/.test(r.context))bad.push(r.id+' Kontext');}
check('15 neue Szenarien: 3 Optionen, 1 richtige, 2 falsche mit Kausalkette, Satzenden, Marker, Labels',bad.length===0,bad.slice(0,4).join(' | '));
const pos=r=>r.options.findIndex(o=>o.lpChange>0);const all=[0,1,2].map(k=>RUNS.filter(r=>pos(r)===k).length);
console.log('   Position der richtigen Antwort über alle',RUNS.length,'Szenarien (A/B/C):',all.join('/'));
check('Antwort-Balance A/B/C bleibt ausgewogen (je 33 % +/- 1)',all.every(n=>Math.abs(n/RUNS.length-1/3)<0.01));
check('IDs eindeutig ('+RUNS.length+')',new Set(RUNS.map(r=>r.id)).size===RUNS.length);
check('Nirgends 25:00 im Pool (Baron 20:00)',!JSON.stringify(RUNS).includes('25:00'));
console.log(res.every(Boolean)?'\nALLE TESTS BESTANDEN':'\nTESTS FEHLGESCHLAGEN: '+res.filter(x=>!x).length);
