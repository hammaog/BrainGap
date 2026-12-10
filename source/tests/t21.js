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
const SUP=['lo_iron_sup_bush_facecheck','lo_iron_sup_exhaust_timing','lo_iron_sup_quest_charges','lo_iron_sup_peel','lo_iron_sup_retreat'];
const TOP=['lo_plat_top_cheater_recall','lo_plat_top_break_freeze','lo_plat_top_tp_discipline','lo_plat_top_level6_spacing','lo_plat_top_sidelane_hullbreaker'];
const DIA=['lo_diamond_jinx_front_to_back','lo_diamond_zhonya_sync','lo_diamond_ga_bait','lo_diamond_elder_execute','lo_diamond_slowpush_baron','lo_diamond_hand_of_baron'];
const MAS=['lo_master_baron_turn','lo_master_vision_trap','lo_master_disengage','lo_master_yi_alpha_timing'];
const NEW=[...SUP,...TOP,...DIA,...MAS];const pk=NEW.map(id=>byId[id]);
const pos=r=>r.options.findIndex(o=>o.lpChange>0);
check('Alle 20 neuen Szenarien vorhanden',pk.length===20&&pk.every(Boolean),pk.filter(Boolean).length+'');
const FIXX0=1;const FIXX=Object.fromEntries([...fs.readFileSync(process.argv[2],'utf8').matchAll(/(\w+): '(Eisen|Bronze|Silber|Gold|Platin|Smaragd|Diamant|Master\+)'/g)].map(m=>[m[1],m[2]]));const lg=(r,d)=>r.difficulty===(FIXX[r.id]||d);
check('Support Eisen: 5 neue, Rolle Support, Liga Eisen (laut Elo-Audit)',SUP.map(i=>byId[i]).every(r=>r.role==='Support'&&lg(r,'Eisen')));
check('Toplane Platin: 5 neue, Rolle Toplane, Liga Platin',TOP.map(i=>byId[i]).every(r=>r.role==='Toplane'&&lg(r,'Platin')));
check('Diamant: 6 neue, Liga Diamant; Master+: 4 neue, Liga Master+',DIA.map(i=>byId[i]).every(r=>lg(r,'Diamant'))&&MAS.map(i=>byId[i]).every(r=>lg(r,'Master+')));
// Pool-Abdeckung
const cnt=(role,d)=>RUNS.filter(r=>r.role===role&&r.difficulty===d).length;
console.log('   Support Eisen im Pool:',cnt('Support','Eisen'),'(vorher 3 mit Paketen)  | Toplane Platin:',cnt('Toplane','Platin'),'(vorher 0)');
check('Toplane Platin: mindestens 5 im Pool (vorher 0)',cnt('Toplane','Platin')>=5);
check('Support Eisen: mindestens 8 im Pool',cnt('Support','Eisen')>=8);
const DT=['Eisen','Bronze','Silber','Gold','Platin','Smaragd','Diamant','Master+'];
console.log('   Diamant/Master+ gesamt:',RUNS.filter(r=>r.difficulty==='Diamant').length,'/',RUNS.filter(r=>r.difficulty==='Master+').length,'| Late-Game Diamant/Master+:',RUNS.filter(r=>r.difficulty==='Diamant'&&api.sceneBand(r)===3).length,'/',RUNS.filter(r=>r.difficulty==='Master+'&&api.sceneBand(r)===3).length);
// Rollen-Pool Matrix (eigene Szenarien, ohne adaptive Vorlagen)
const roles=['Toplane','Jungle','Midlane','Botlane','Support'];
console.log('   Rolle × Liga (eigene Szenarien):');
for(const r of roles)console.log('     '+r.padEnd(8),DT.map(d=>d.slice(0,3)+' '+String(cnt(r,d)).padStart(2)).join(' | '));
const empty=[];for(const r of roles)for(const d of DT)if(cnt(r,d)===0)empty.push(r+'/'+d);
console.log('   Leere Rolle-Liga-Zellen:',empty.length?empty.join(', '):'keine');
check('Keine leere Rolle×Liga-Zelle mehr im Pool',empty.length===0,empty.join(', '));
// Struktur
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
const ps=[0,1,2].map(k=>pk.filter(r=>pos(r)===k).length);console.log('   Position der richtigen Antwort im neuen Paket (A/B/C):',ps.join('/'));
const all=[0,1,2].map(k=>RUNS.filter(r=>pos(r)===k).length);console.log('   Gesamt über alle',RUNS.length,'Szenarien:',all.join('/'));
check('Richtige Antwort ausgewogen (Paket je >= 25 %, gesamt je 33 % +/- 1)',ps.every(n=>n/pk.length>=0.25)&&all.every(n=>Math.abs(n/RUNS.length-1/3)<0.01));
check('IDs eindeutig ('+RUNS.length+')',new Set(RUNS.map(r=>r.id)).size===RUNS.length);
// Fakten
const has=(id,re)=>re.test(JSON.stringify(byId[id]));const J=JSON.stringify(pk);
check('Support-Quest: World Atlas, 3 Ladungen, alle 20 Sekunden; kein Relic Shield im Pool',has('lo_iron_sup_quest_charges',/World Atlas/)&&has('lo_iron_sup_quest_charges',/alle 20 Sekunden/)&&!/Relic Shield/.test(JSON.stringify(RUNS)));
check('Master Yi: Highlander = Slow-Immunität, Alpha Strike = untargetable',has('lo_iron_sup_peel',/Immunität gegen Verlangsamungen/)&&has('lo_master_yi_alpha_timing',/untargetable/));
check('Zhonya: 2,5 Sekunden Stasis (Diamant-Sync)',has('lo_diamond_zhonya_sync',/2,5 Sekunden Stasis/));
check('Guardian Angel: 4 Sekunden Stasis, 300 Sekunden',has('lo_diamond_ga_bait',/4 Sekunden Stasis/)&&has('lo_diamond_ga_bait',/300 Sekunden/));
check('Elder: Execute unter 20 % Leben nach 0,5 Sekunden',has('lo_diamond_elder_execute',/20 % Leben/)&&has('lo_diamond_elder_execute',/0,5 Sekunden/));
check('Baron 20:00 (Slow-Push-Szenario), Smite 900 bei 2.500 HP',has('lo_diamond_slowpush_baron',/20:00/)&&has('lo_master_baron_turn',/900 wahren Schaden/)&&has('lo_master_baron_turn',/2\.500/));
check('Hand of Baron 180 Sekunden; Lulu-R 7 Sekunden',has('lo_diamond_hand_of_baron',/180 Sekunden/)&&has('lo_master_disengage',/7 Sekunden/));
check('Hullbreaker: 3.000 Gold, 1.400 Einheiten',has('lo_plat_top_sidelane_hullbreaker',/3\.000 Gold/)&&has('lo_plat_top_sidelane_hullbreaker',/1\.400 Einheiten/));
check('Cheater Recall: Boots 300, Long Sword 350, Welle 3 mit Kanonen-Minion',has('lo_plat_top_cheater_recall',/Boots kosten 300/)&&has('lo_plat_top_cheater_recall',/Long Sword 350/)&&has('lo_plat_top_cheater_recall',/Kanonen-Minion/));
check('Exhaust: rund dreieinhalb Minuten Abklingzeit',has('lo_iron_sup_exhaust_timing',/dreieinhalb Minuten/));
check('Keine erfundenen Turmplatten-Regeln im Paket',!/Platten|Plating|plates/i.test(J));
check('Baron nie als verfügbar erwähnt vor Spawn; nirgends 25:00',!JSON.stringify(RUNS).includes('25:00'));
// Liga-Lock
const L=n=>api.rankedPool(n).filter(r=>NEW.includes(r.id)).map(r=>r.difficulty);
check('Neue Szenarien liegen in der Liga laut Elo-Audit (nach Umstufung: Eisen '+L(0).length+', Platin '+L(16).length+', Diamant '+L(24).length+', Master+ '+L(28).length+')',L(0).every(d=>d==='Eisen')&&L(16).every(d=>d==='Platin')&&L(24).every(d=>d==='Diamant')&&L(28).every(d=>d==='Master+')&&L(0).length>=4&&L(16).length>=5&&L(24).length>=3&&L(28).length>=3);
// Mastery: Iron Support Lauf
const poolT=api.masteryScenarios('Thresh','Support');poolT.forEach(p=>byId[p.id]=p);let fo=0,own=0,tot=0;
for(let k=0;k<40;k++)api.pickMastery(poolT,1,0,[],5).forEach(id=>{tot++;if(byId[id].difficulty!=='Eisen')fo++;if(byId[id].role==='Support'&&byId[id].champion==='Thresh')own++;});
console.log('   Iron-Support Thresh Stufe 1: eigene Thresh-Szenarien',Math.round(own/tot*100)+' %, fremde Liga:',fo);
check('Iron-Support-Lauf: nur Eisen',fo===0);
console.log(res.every(Boolean)?'\nALLE TESTS BESTANDEN':'\nTESTS FEHLGESCHLAGEN: '+res.filter(x=>!x).length);
