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

const cards=mm=>[...mm.c.querySelectorAll('[data-champ-grid] button[data-champ]')];
const tabs=mm=>[...mm.c.querySelectorAll('[aria-label="Rollen-Filter"] [role="tab"]')];
const toggle=mm=>[...mm.c.querySelectorAll('button')].find(b=>/Champion (wechseln|wählen)|Schließen/.test(b.textContent));
const banner=mm=>mm.c.querySelector('[aria-live="polite"]').textContent;
// ================= 1) Draven-Kachel =================
LS.clear();let mm=mountEl(React.createElement(api.App));click(toggle(mm));
check('171 Kacheln im gemeinsamen Raster',cards(mm).length===171);
click(tabs(mm).find(t=>t.textContent.includes('Bot')));
check('Botlane-Raster: 24 Champions, darunter Jinx, Kai\'Sa, Ezreal, Draven',cards(mm).length===24&&['Jinx',"Kai'Sa",'Ezreal','Draven'].every(n=>cards(mm).some(b=>b.getAttribute('data-champ')===n)));
const dc=cards(mm).find(b=>b.getAttribute('data-champ')==='Draven');
check('Draven-Kachel: Riot-Porträt (Data Dragon Draven.png)',[...dc.querySelectorAll('img')].some(i=>i.src.includes('ddragon.leagueoflegends.com')&&i.src.endsWith('/Draven.png')),[...dc.querySelectorAll('img')].map(i=>i.src).join());
const nameEl=[...dc.querySelectorAll('span')].find(s=>s.textContent==='Draven'&&!s.querySelector('span'));
check('Draven-Kachel: Name in Gold (#C89B3C)',!!nameEl&&nameEl.className.includes('text-[#C89B3C]'),nameEl&&nameEl.className);
check('Draven-Kachel: sichtbarer Spielstil-Tag "Noxus-Marksman"',dc.textContent==='DravenMarksman',dc.textContent);
check('Alle 171 Kacheln: goldener Name und sichtbarer Tag (Klasse)',cards(mm).every(b=>{const n=b.getAttribute('data-champ');return b.textContent.startsWith(n)&&b.textContent.length>n.length+2&&[...b.querySelectorAll('span')].some(s=>s.textContent===n&&s.className.includes('text-[#C89B3C]'))}));
click(dc);
check('Klick: Panel klappt zu, Banner "Draven" mit Rolle Bot und "Stufe 1 • 0 MP"',!mm.c.querySelector('#champ-panel')&&banner(mm).includes('Draven')&&banner(mm).includes('Bot • Stufe 1 • 0 MP'),banner(mm));
click(toggle(mm));check('Draven ist in der geöffneten Auswahl aktiv (Häkchen)',!!cards(mm).find(b=>b.getAttribute('data-champ')==='Draven').querySelector('svg path[d="M20 6 9 17l-5-5"]'));click(toggle(mm));
click(mm.btn('Account erstellen'));
check('Registrierung mit Draven-Kachel: Dashboard "Draven – Stufe 1"',mm.txt().includes('Draven – Stufe 1')&&JSON.parse(LS.getItem('braingap.v2')).profile.role==='Botlane');
const seen=[];
for(let r=0;r<2;r++){click([...mm.c.querySelectorAll('button')].find(b=>b.textContent.includes('Champion Mastery')&&!b.getAttribute('aria-label')));masteryFlow(mm.c);
 for(let i=0;i<5;i++){const w=/Du bist ([^()]+?) \(/.exec(mm.txt());const bd=[...mm.c.querySelectorAll('span.rounded-md')].map(s=>s.textContent.trim()).filter(t=>['Eisen','Bronze','Silber','Gold','Platin','Smaragd','Diamant','Master+'].includes(t));seen.push([w&&w[1],bd[0]]);
  click([...mm.c.querySelectorAll('button[data-silent]')][0]);click([...mm.c.querySelectorAll('button')].find(b=>/WEITER ZU (?:PHASE|FRAGE) \d|ZUM ENDERGEBNIS/.test(b.textContent)));}
 click([...mm.c.querySelectorAll('button')].find(b=>/Zurück zur Übersicht/.test(b.textContent))||document.body);}
check('Draven-Kachel: 10 Mastery-Fragen im UI, immer Draven und immer Badge Eisen',seen.length===10&&seen.every(s=>s[0]==='Draven'&&s[1]==='Eisen'),JSON.stringify(seen.filter(s=>s[0]!=='Draven'||s[1]!=='Eisen')));
click([...mm.c.querySelectorAll('nav button')].find(b=>b.textContent.includes('Profil')));click(toggle(mm));
check('Profil-Auswahl enthält Draven ebenfalls',cards(mm).some(b=>b.getAttribute('data-champ')==='Draven'));
mm.unmount();
// ================= 2) Dünne Zellen =================
const RUNSX=api.RUNS,Gx=api.GENERIC,byIdx={};RUNSX.forEach(r=>byIdx[r.id]=r);
const N2=api.normName,roleChamp2={Toplane:'Garen',Jungle:'Warwick',Midlane:'Lux',Botlane:'Ashe',Support:'Sona'};
const DT2=['Eisen','Bronze','Silber','Gold','Platin','Smaragd','Diamant','Master+'];
const cell=(role,league)=>Gx[role].map(id=>byIdx[id]).filter(r=>r.difficulty===league).length;
const four=[['Botlane','Master+'],['Jungle','Silber'],['Jungle','Gold'],['Midlane','Platin']];
console.log('   Vorlagen vorher -> jetzt: Botlane/Master+ 0 ->',cell('Botlane','Master+'),'| Jungle/Silber 1 ->',cell('Jungle','Silber'),'| Jungle/Gold 1 ->',cell('Jungle','Gold'),'| Midlane/Platin 1 ->',cell('Midlane','Platin'));
check('Alle vier dünnen Zellen haben jetzt mindestens 5 Vorlagen',four.every(([r,l])=>cell(r,l)>=5));
const NEW17=['lo_master_bot_elder_safety','lo_master_bot_ga_wakeup','lo_master_bot_wave_before_baron','lo_master_bot_zhonya_window','lo_master_bot_baron_vs_inhib','lo_silver_jg_scuttle_respawn','lo_silver_jg_voidgrubs_prio','lo_silver_jg_reset_dragon','lo_silver_jg_gank_choice','lo_gold_jg_smite_sync','lo_gold_jg_dive_top','lo_gold_jg_soul_vision','lo_gold_jg_camp_respawn','lo_plat_mid_roam_crash','lo_plat_mid_freeze_jungler','lo_plat_mid_cannon_recall','lo_plat_mid_slowpush_dragon','lo_plat_mid_baron_setup'].map(id=>byIdx[id]);
check('18 neue Vorlagen vorhanden und in GENERIC der passenden Rolle',NEW17.every(Boolean)&&NEW17.every(r=>Gx[r.role].includes(r.id)));
const kit2=/(?<![\p{L}])[QWER](?![\p{L}])|\([QWER]\)|\([A-Z][a-z']+( [A-Z][a-z']+)+\)|Haken|Flay|Laterne|Charm|Schatten|Passive|Hook|Rocket Grab|Sweetspot|Windwall|Ultimate|Stun|Stapel|Adoration|Death Mark|Axt|Äxte|Alpha Strike|Highlander|Boarding Party|Ladung|World Atlas|Exhaust|Ignite/u;
const tx=r=>[r.context,r.coachHint,...r.options.flatMap(o=>[o.label,o.feedback,...(o.chain||[])])].join(' ');
check('Neue Vorlagen: keine Fähigkeiten oder Kit-Begriffe (voll neutral)',NEW17.every(r=>!kit2.test(tx(r))),NEW17.filter(r=>kit2.test(tx(r))).map(r=>r.id).join());
const b2=[];for(const r of NEW17){
 if(r.options.length!==3||r.options.filter(o=>o.lpChange>0).length!==1)b2.push(r.id+' Optionen');
 r.options.filter(o=>o.lpChange<=0).forEach(o=>{if(!(o.chain&&o.chain.length===2&&o.chain.every(c=>c.length>20)))b2.push(r.id+' Kette')});
 [r.context,r.coachHint,...r.options.map(o=>o.label),...r.options.flatMap(o=>[o.feedback,...(o.chain||[])])].forEach(t=>{if(!/[.!?]$/.test(t))b2.push(r.id+': '+t.slice(-20))});
 if(r.markers.filter(x=>x.isPlayer).length!==1)b2.push(r.id+' Spielermarker');
 r.markers.forEach(x=>{if(x.x<0||x.x>100||x.y<0||x.y>100)b2.push(r.id+' Koordinate');if((x.type==='hero'||x.type==='enemy')&&!x.isPlayer&&!x.champion)b2.push(r.id+' Marker ohne Champion')});
 r.options.forEach((o,i)=>{if(!o.label.startsWith('ABC'[i]+': '))b2.push(r.id+' Label')});
 if(!/^Du bist /.test(r.context)||!/Minute \d\d:\d\d/.test(r.context))b2.push(r.id+' Kontext');}
check('18 neue Vorlagen: 3 Optionen, 1 richtige, 2 falsche mit Kausalkette, Satzenden, Marker, Labels',b2.length===0,b2.slice(0,4).join(' | '));
// Streng unter sich: nicht-Kern-Champions in diesen Zellen
const STEP={ 'Master+':28,'Silber':8,'Gold':12,'Platin':16 };
let strictBad=[],strictTot=0;
for(const [role,league] of four){const t=DT2.indexOf(league);for(const champ of [roleChamp2[role],'Draven']){if(champ==='Draven'&&role!=='Botlane')continue;const pool=api.masteryScenarios(champ,role);
 for(let lvl=1;lvl<=7;lvl++)for(let k=0;k<10;k++){const ids=api.pickMastery(pool,lvl,STEP[league],[],5);strictTot++;ids.forEach(id=>{const sc=byIdx[id]||api.DYN[id];if(sc.difficulty!==league)strictBad.push(champ+' '+role+'/'+league+' -> '+sc.difficulty+' ('+id+')');});}}}
console.log('   Läufe in den 4 Zellen (Ashe/Draven Bot Master+, Warwick Silber/Gold, Lux Platin):',strictTot,'| Szenarien aus fremder Liga:',strictBad.length);
check('Die 4 Zellen bleiben streng unter sich (0 fremde Liga-Szenarien)',strictBad.length===0&&strictTot>=250,strictBad.slice(0,3).join(' | '));
// Zero Tolerance Champion-Lock für diese Zellen
let vio=[],sc2=0;const allC=[...new Set(RUNSX.map(r=>r.champion))];
for(const [champ,role] of [['Draven','Botlane'],['Ashe','Botlane'],['Jinx','Botlane'],['Warwick','Jungle'],['Lee Sin','Jungle'],['Lux','Midlane'],['Ahri','Midlane'],['Kayn','Jungle']]){
 const name=api.champLabel(champ),pool=api.masteryScenarios(champ,role);
 for(let k=0;k<150;k++){const ids=api.pickMastery(pool,1+Math.floor(Math.random()*7),Math.floor(Math.random()*31),[],5);
  for(const id of ids){const sc=byIdx[id]||api.DYN[id];sc2++;if(N2(sc.champion)!==N2(name)||sc.role!==role)vio.push(name+': '+sc.champion+'/'+sc.role+' ('+id+')');
   const mmx=/^Du bist (.+?) \(/.exec(sc.context);if(!mmx||N2(mmx[1])!==N2(name))vio.push(name+': Kontext '+id);
   const pmk=sc.markers.filter(x=>x.isPlayer);if(pmk.length!==1||N2(pmk[0].label).indexOf(N2(name))!==0)vio.push(name+': Marker '+id);
   const T=tx(sc);for(const o of allC){if(N2(o)===N2(name))continue;const esc=o.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');if(new RegExp('(Du (bist|spielst) '+esc+'\\b)|(\\b'+esc+' \\((Top|Jungle|Mid|Bot|Support)\\))').test(T)){vio.push(name+': Fremdname '+o+' ('+id+')');break;}}}}}
console.log('   Zero-Tolerance-Nachtest (Draven, Ashe, Jinx, Warwick, Lee Sin, Lux, Ahri, Kayn):',sc2,'Szenarien, Verstöße:',vio.length);
check('ZERO TOLERANCE bleibt: 0 fremde Champions oder Rollen in '+sc2+' Szenarien',vio.length===0&&sc2>=5000,vio.slice(0,3).join(' | '));
// Restliche dünne Zellen
const thin=[];for(const role of Object.keys(Gx))DT2.forEach(d=>{const c=cell(role,d);if(c<5)thin.push(role+'/'+d+'('+c+')')});
console.log('   Zellen mit < 5 Vorlagen (vorher 31 von 40):',thin.length,'von 40');
console.log('   ',thin.join(', '));
// Fakten
const hasX=(id,re)=>re.test(JSON.stringify(byIdx[id]));
check('Fakten: Baron 20:00, Elder-Execute 20 %/0,5 s, GA 4 s/300 s, Zhonya 2,5 s/120 s, Hand of Baron 180 s',hasX('lo_master_bot_wave_before_baron',/20:00/)&&hasX('lo_master_bot_elder_safety',/20 % Leben/)&&hasX('lo_master_bot_elder_safety',/0,5 Sekunden/)&&hasX('lo_master_bot_ga_wakeup',/4 Sekunden Stasis/)&&hasX('lo_master_bot_ga_wakeup',/300 Sekunden/)&&hasX('lo_master_bot_zhonya_window',/2,5 Sekunden Stasis, 120 Sekunden/)&&hasX('lo_master_bot_baron_vs_inhib',/180 Sekunden/));
check('Fakten: Scuttle-Respawn 2:30, Voidgrubs 6:00, Smite 900, Recall 8 s, Camp-Respawn 2:15, Boots 300',hasX('lo_silver_jg_scuttle_respawn',/2:30/)&&hasX('lo_silver_jg_voidgrubs_prio',/seit 6:00/)&&hasX('lo_gold_jg_smite_sync',/900 wahren Schaden/)&&hasX('lo_silver_jg_reset_dragon',/8 Sekunden/)&&hasX('lo_gold_jg_camp_respawn',/2:15/)&&hasX('lo_plat_mid_cannon_recall',/Boots kosten 300/));
check('Wave-Regeln: Freeze knapp außerhalb der Turmreichweite, Slow Push vor Objectives, Crash dann Recall',hasX('lo_plat_mid_freeze_jungler',/außerhalb deiner Turmreichweite/)&&hasX('lo_plat_mid_slowpush_dragon',/langsam pushen/)&&hasX('lo_plat_mid_cannon_recall',/crashen lassen und sofort recallen/));
// Daten
const posx=r=>r.options.findIndex(o=>o.lpChange>0);const allp=[0,1,2].map(k=>RUNSX.filter(r=>posx(r)===k).length);
console.log('   Position der richtigen Antwort über alle',RUNSX.length,'Szenarien (A/B/C):',allp.join('/'));
check('Antwort-Balance A/B/C bleibt ausgewogen (je 33 % +/- 1)',allp.every(n=>Math.abs(n/RUNSX.length-1/3)<0.01));
check('IDs eindeutig ('+RUNSX.length+') und nirgends 25:00',new Set(RUNSX.map(r=>r.id)).size===RUNSX.length&&!JSON.stringify(RUNSX).includes('25:00'));
console.log(res.every(Boolean)?'\nALLE TESTS BESTANDEN':'\nTESTS FEHLGESCHLAGEN: '+res.filter(x=>!x).length);
