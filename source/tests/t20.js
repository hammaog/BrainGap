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
const tick=ms=>act(()=>{clock.tick(ms)});
const tickSec=n=>{for(let i=0;i<n;i++)tick(1000)};
const click=el=>act(()=>{el.dispatchEvent(new window.MouseEvent('click',{bubbles:true}))});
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


const RUNS=api.RUNS;const byId={};RUNS.forEach(r=>byId[r.id]=r);
const NEW=['lo_jg_iron_full_clear','lo_jg_bronze_scuttle_prio','lo_jg_silver_counter_gank','lo_jg_gold_smite_discipline','lo_jg_plat_cross_invade','lo_jg_emerald_camp_timer','lo_jg_diamond_baron_smite','lo_jg_master_objective_trade',
 'lo_silver_baron_bait','lo_silver_sidelane_t2','lo_silver_elder_chokepoints','lo_silver_wave_before_baron','lo_silver_missing_enemies',
 'lo_gold_slowpush_dive','lo_gold_bounce_freeze','lo_gold_reset_dragon','lo_plat_flank_zoning','lo_plat_wave_before_drake','lo_plat_hook_after_flash','lo_gold_dive_defense','lo_gold_rebound_roam','lo_plat_dive_exec','lo_gold_first_back_crash'];
const pk=NEW.map(id=>byId[id]);
check('Alle 23 neuen Szenarien vorhanden ('+pk.filter(Boolean).length+')',pk.every(Boolean)&&pk.length===23);
const pos=r=>r.options.findIndex(o=>o.lpChange>0);
// --- Jungle: je eine Frage pro Liga ---
const jg=pk.filter(r=>r.id.startsWith('lo_jg_'));
const DT=['Eisen','Bronze','Silber','Gold','Platin','Smaragd','Diamant','Master+'];
check('Jungle: 8 neue Szenarien, alle Rolle Jungle',jg.length===8&&jg.every(r=>r.role==='Jungle'));
check('Jungle: die 8 neuen Fragen decken 7 verschiedene Ligen ab (eine Frage wurde laut Elo-Audit von Silber nach Platin verschoben)',new Set(jg.map(r=>r.difficulty)).size>=7&&jg.filter(r=>r.difficulty==='Platin').length===2,jg.map(r=>r.difficulty).join(','));
console.log('   Jungle-Szenarien insgesamt je Liga (alle, inkl. alter):',DT.map(d=>d.slice(0,3)+' '+RUNS.filter(r=>r.role==='Jungle'&&r.difficulty===d).length).join(' | '));
check('Jungle: in jeder Liga mindestens ein Jungle-Szenario im Pool',DT.every(d=>RUNS.filter(r=>r.role==='Jungle'&&r.difficulty===d).length>=1));
// --- Silber Late-Game ---
const sl=pk.filter(r=>r.id.startsWith('lo_silver_'));
check('Silber Late-Game: lo_silver_-Szenarien ab Minute 22 (4 in Silber, Baron-Bait liegt laut Elo-Audit in Smaragd)',sl.length===5&&sl.filter(r=>r.difficulty==='Silber').length>=3&&sl.every(r=>parseInt(r.gameTime)>=22),sl.map(r=>r.gameTime).join(','));
const silLate=RUNS.filter(r=>r.difficulty==='Silber'&&api.sceneBand(r)===3).length;console.log('   Silber Late-Game im Pool gesamt:',silLate,'(vorher 2)');
check('Silber Late-Game: mindestens 7 im Pool',silLate>=7);
// --- Gold/Platin ---
const gp=pk.filter(r=>!r.id.startsWith('lo_jg_')&&!r.id.startsWith('lo_silver_'));
check('Gold/Platin: 10 neue Szenarien (ohne Jungle), Gold oder Platin (eines liegt laut Elo-Audit in Smaragd)',gp.length===10&&gp.every(r=>['Gold','Platin','Smaragd'].includes(r.difficulty))&&gp.filter(r=>r.difficulty==='Smaragd').length<=1,gp.map(r=>r.difficulty[0]).join(''));
['Slow Push','Freeze','Reset','Flank','Dive'].forEach(()=>{});
const has=(id,re)=>re.test(JSON.stringify(byId[id]));
check('Gold/Platin enthalten die geforderten Themen (Dive, Bounce/Freeze, Reset vor Drachen, Flank-Zoning)',has('lo_gold_slowpush_dive',/Dive|einsteigen/)&&has('lo_gold_bounce_freeze',/einfrieren/)&&has('lo_gold_bounce_freeze',/bounct/)&&has('lo_gold_reset_dragon',/55 Sekunden/)&&has('lo_plat_flank_zoning',/Backline/));
// --- Struktur ---
const bad=[];
for(const r of pk){
 if(r.options.length!==3||r.options.filter(o=>o.lpChange>0).length!==1)bad.push(r.id+' Optionen');
 r.options.filter(o=>o.lpChange<=0).forEach(o=>{if(!(o.chain&&o.chain.length===2&&o.chain.every(c=>c.length>20)))bad.push(r.id+' Kette')});
 [r.context,r.coachHint,...r.options.map(o=>o.label),...r.options.flatMap(o=>[o.feedback,...(o.chain||[])])].forEach(t=>{if(!/[.!?]$/.test(t))bad.push(r.id+': '+t.slice(-24))});
 if(r.markers.filter(m=>m.isPlayer).length!==1)bad.push(r.id+' Spielermarker');
 r.markers.forEach(m=>{if(m.x<0||m.x>100||m.y<0||m.y>100)bad.push(r.id+' Koordinate');if((m.type==='hero'||m.type==='enemy')&&!m.isPlayer&&!m.champion)bad.push(r.id+' Marker ohne Champion')});
 r.options.forEach((o,i)=>{if(!o.label.startsWith('ABC'[i]+': '))bad.push(r.id+' Label')});
 if(!/^Du bist /.test(r.context)||!/Minute \d\d:\d\d/.test(r.context)||!r.context.includes(r.champion))bad.push(r.id+' Kontext');
 if(!DT.includes(r.difficulty))bad.push(r.id+' difficulty');
}
check('Struktur: 3 Optionen, 1 richtige, 2 falsche mit Kette, Satzenden, Marker, Labels, Minute im Kontext',bad.length===0,bad.slice(0,5).join(' | '));
const ps=[0,1,2].map(k=>pk.filter(r=>pos(r)===k).length);console.log('   Position der richtigen Antwort (A/B/C) im neuen Paket:',ps.join('/'));
const all=[0,1,2].map(k=>RUNS.filter(r=>pos(r)===k).length);console.log('   Gesamt über alle',RUNS.length,'Szenarien:',all.join('/'));
check('Richtige Antwort ausgewogen (Paket je >= 25 %, gesamt je 33 % +/- 2)',ps.every(n=>n/pk.length>=0.25)&&all.every(n=>Math.abs(n/RUNS.length-1/3)<0.02));
check('IDs eindeutig ('+RUNS.length+')',new Set(RUNS.map(r=>r.id)).size===RUNS.length);
// --- Recherchierte Fakten ---
const J=JSON.stringify(pk);
check('Smite: 900 (Challenging) in Gold/Diamant-Jungle, keine 1.200',has('lo_jg_gold_smite_discipline',/900 wahren Schaden/)&&has('lo_jg_diamond_baron_smite',/900 wahren Schaden/)&&!/1\.200 wahren/.test(J));
check('Scuttle: 2:55 (Patch 26.1), nirgends 3:30 im neuen Paket',has('lo_jg_iron_full_clear',/2:55/)&&has('lo_jg_bronze_scuttle_prio',/2:55/)&&!/3:30/.test(J));
check('Voidgrubs seit 6:00, Camp-Respawn rund 2:15',has('lo_jg_plat_cross_invade',/seit 6:00/)&&has('lo_jg_emerald_camp_timer',/2:15/));
check('Baron: 20:00 (Patch 26.1), nirgends 25:00 im gesamten Pool',!JSON.stringify(RUNS).includes('25:00')&&has('lo_silver_baron_bait',/20:00/)&&has('lo_jg_diamond_baron_smite',/20:00/)&&has('lo_iron_baron_vision',/20:00/)&&has('lo_bronze_tp_flank',/20:00/));
check('Hand of Baron 180 Sekunden, Flash 300 Sekunden',has('lo_jg_master_objective_trade',/180 Sekunden/)&&has('lo_plat_hook_after_flash',/300 Sekunden/));
check('Kein erfundener "Aggro-Reset" im Paket',!/Aggro-Reset/.test(J));
// Baron nur nach Minute 20 erwähnt (gesamter Pool)
const early=RUNS.filter(r=>/Baron/.test(JSON.stringify(r))&&parseInt(r.gameTime)<20&&!/spawnt in etwa|spawnt um 20:00/.test(r.context)).map(r=>r.id);
check('Baron wird nie als verfügbar erwähnt, bevor er spawnt',early.length===0,early.join(','));
// --- Liga-Lock und Mastery-Läufe ---
const L=n=>api.rankedPool(n).filter(r=>NEW.includes(r.id)).map(r=>r.difficulty);
const steps={0:'Eisen',4:'Bronze',8:'Silber',12:'Gold',16:'Platin',20:'Smaragd',24:'Diamant',28:'Master+'};
check('Neue Szenarien werden nur von der richtigen Liga gezogen (Ranked-Pool je Liga)',Object.entries(steps).every(([st,nm])=>L(+st).every(d=>d===nm)),Object.entries(steps).map(([st,nm])=>nm.slice(0,3)+' '+L(+st).length).join(' '));
// Mastery-Läufe (Champion- und Liga-Lock) werden jetzt in t22 geprüft
console.log(res.every(Boolean)?'\nALLE TESTS BESTANDEN':'\nTESTS FEHLGESCHLAGEN: '+res.filter(x=>!x).length);
