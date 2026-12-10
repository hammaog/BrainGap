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


const RUNS=api.RUNS;const lo=RUNS.filter(r=>r.id.startsWith('lo_'));const mast=RUNS.filter(r=>r.id.startsWith('mast_'));
const pos=r=>r.options.findIndex(o=>o.lpChange>0);
check('Paket enthält mindestens 20 neue Szenarien ('+lo.length+')',lo.length>=20);
const byTier={};lo.forEach(r=>byTier[r.difficulty]=(byTier[r.difficulty]||0)+1);console.log('   Verteilung nach Liga:',JSON.stringify(byTier));
const byRole={};lo.forEach(r=>byRole[r.role]=(byRole[r.role]||0)+1);console.log('   Verteilung nach Rolle:',JSON.stringify(byRole));
const band=k=>lo.filter(r=>api.sceneBand(r)===k).length;console.log('   Phasen (früh/mid/spät):',band(1),band(2),band(3));

check('Late-Game (22+ Min) in Eisen und Bronze: je mindestens 4',api.RUNS.filter(r=>r.difficulty==='Eisen'&&api.sceneBand(r)===3).length>=4&&api.RUNS.filter(r=>r.difficulty==='Bronze'&&api.sceneBand(r)===3).length>=4);
check('Support in Eisen und Bronze: mindestens 3 bzw. 3',lo.filter(r=>r.role==='Support'&&r.difficulty==='Eisen').length>=3&&lo.filter(r=>r.role==='Support'&&r.difficulty==='Bronze').length>=3);
const bad=[];
for(const r of lo){
 if(r.options.length!==3||r.options.filter(o=>o.lpChange>0).length!==1)bad.push(r.id+' Optionen');
 r.options.filter(o=>o.lpChange<=0).forEach(o=>{if(!(o.chain&&o.chain.length===2&&o.chain.every(c=>c.length>20)))bad.push(r.id+' Kette')});
 [r.context,r.coachHint,...r.options.map(o=>o.label),...r.options.flatMap(o=>[o.feedback,...(o.chain||[])])].forEach(t=>{if(!/[.!?]$/.test(t))bad.push(r.id+': '+t.slice(-24))});
 if(r.markers.filter(m=>m.isPlayer).length!==1)bad.push(r.id+' Spielermarker');
 r.markers.forEach(m=>{if(m.x<0||m.x>100||m.y<0||m.y>100)bad.push(r.id+' Koordinate');if((m.type==='hero'||m.type==='enemy')&&!m.isPlayer&&!m.champion)bad.push(r.id+' Marker ohne Champion')});
 r.options.forEach((o,i)=>{if(!o.label.startsWith('ABC'[i]+': '))bad.push(r.id+' Label')});
 if(!/^Du bist /.test(r.context)||!/Minute \d\d:\d\d/.test(r.context)&&!/Minute \d+/.test(r.context))bad.push(r.id+' Kontext (Champion/Minute)');
 if(!r.context.includes(r.champion))bad.push(r.id+' Champion im Kontext');
}
check('Struktur: 3 Optionen, 1 richtige, 2 falsche mit 2-stufiger Kette (+ Option = 3 Stufen), Satzenden, Marker, Labels',bad.length===0,bad.slice(0,5).join(' | '));
const ids=RUNS.map(r=>r.id);check('IDs eindeutig ('+ids.length+')',new Set(ids).size===ids.length);
const ps=[0,1,2].map(k=>lo.filter(r=>pos(r)===k).length);console.log('   Position der richtigen Antwort (A/B/C) im Paket:',ps.join('/'));
check('Paket: richtige Antwort gleichmäßig verteilt (je >= 25 %)',ps.every(n=>n/lo.length>=0.25));
const pm=[0,1,2].map(k=>mast.filter(r=>pos(r)===k).length);console.log('   Position der richtigen Antwort in den 36 mast_-Szenarien:',pm.join('/'));
check('mast_: richtige Antwort nicht dominiert (je 25 bis 40 %)',pm.every(n=>n/mast.length>0.25&&n/mast.length<0.40),pm.join('/'));
const all=[0,1,2].map(k=>RUNS.filter(r=>pos(r)===k).length);console.log('   Gesamt über alle',RUNS.length,'Szenarien:',all.join('/'));
check('Gesamt: keine Position über 45 %',all.every(n=>n/RUNS.length<0.45));
check('mast_: Labels A/B/C passen zur Reihenfolge',mast.every(r=>r.options.every((o,i)=>o.label.startsWith('ABC'[i]+': '))));
// Fakten-Stichproben (gegen Wiki geprüft)
const has=(id,re)=>re.test(JSON.stringify(RUNS.find(r=>r.id===id)));
check('Zhonya: 2,5 Sekunden Stasis, 120 s (Zed/Leona-Szenarien)',has('lo_silver_zed_stasis',/2,5 Sekunden/)&&has('lo_bronze_zhonya_window',/2,5 Sekunden Stasis, 120 Sekunden/));
check('Blitzcrank Q: rund 20 Sekunden auf Rang 1',has('lo_iron_blitz_miss',/rund 20 Sekunden/));
check('Level 2 Botlane: 9 Minions (Welle 1 + 3 Melee)',has('lo_iron_level2_leona',/9 Minions/)&&has('lo_iron_level2_leona',/drei Nahkampf-Minions/));
check('Item-Preise: B.F. Sword 1.300 Gold, Serrated Dirk 1.000 Gold (nicht 1.100)',has('lo_bronze_bf_sword',/1\.300 Gold/)&&has('lo_silver_zed_dirk',/1\.000 Gold/)&&!has('lo_silver_zed_dirk',/1\.100/));
check('Flash 300 s (Syndra, Darius), Malphite R Rang 3 etwa 80 s, Morgana E rund 26 s',has('lo_silver_syndra_punish',/300 Sekunden/)&&has('lo_bronze_darius_overextend',/300 Sekunden/)&&has('lo_bronze_malphite_window',/80 Sekunden/)&&has('lo_bronze_morgana_shield',/26 Sekunden/));
check('Thresh Flay unterbricht Tristanas Rocket Jump',has('lo_silver_thresh_flay',/Rocket Jump/)&&has('lo_silver_thresh_flay',/unterbrichst/));
check('Dein Szenario-Pool: Lost Chapter 1.300 wird nirgends behauptet',!JSON.stringify(lo).includes('Lost Chapter'));
// Liga-Lock: neue Szenarien werden von der richtigen Liga gezogen
const L=n=>api.rankedPool(n).filter(r=>r.id.startsWith('lo_')).map(r=>r.difficulty);
check('Iron-Spieler (Step 0) bekommt nur Eisen-Pakete, Bronze nur Bronze, Silber nur Silber',[0,4,8].every((st,i)=>L(st).length>0&&L(st).every(d=>d===['Eisen','Bronze','Silber'][i])),[0,4,8].map(st=>L(st).length).join('/'));
// Mastery-Auswahl (Liga- und Champion-Lock) wird jetzt in t22 geprüft
console.log(res.every(Boolean)?'\nALLE TESTS BESTANDEN':'\nTESTS FEHLGESCHLAGEN: '+res.filter(x=>!x).length);
