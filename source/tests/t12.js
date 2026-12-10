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


const RUNS=api.RUNS;
// ===== 1) Stufen, Punkte, Fortschritt =====
const lv=[[0,1],[299,1],[300,2],[749,2],[750,3],[1399,3],[1400,4],[2199,4],[2200,5],[3199,5],[3200,6],[4499,6],[4500,7],[6499,7],[6500,8],[8500,9],[10500,10],[28499,18],[28500,19],[30500,20]];
check('Stufen-Schwellen 0/300/750/1.400/2.200/3.200/4.500, danach alle 2.000 MP (unbegrenzt)',lv.every(([mp,l])=>api.masteryLevel(mp)===l),lv.filter(([mp,l])=>api.masteryLevel(mp)!==l).join(' '));
const g=[[5,5,350],[4,5,300],[3,5,150],[2,5,50],[1,5,50],[0,5,50]];check('MP: 5/5 +350, 4/5 +300, 3/5 +150, darunter +50',g.every(([c,n,e])=>api.masteryGain(c,n)===e),g.map(([c,n])=>c+'/'+n+'='+api.masteryGain(c,n)).join(' '));
const pr=api.masteryProgress(2450);check('Fortschritt 2.450 MP = Stufe 5, 250/1.000 (25 %)',pr.level===5&&pr.into===250&&pr.span===1000&&pr.pct===25,JSON.stringify(pr));
check('Ab Stufe 7 geht es weiter: 9.000 MP = Stufe 9 mit 500/2.000',api.masteryProgress(9000).level===9&&api.masteryProgress(9000).into===500&&api.masteryProgress(9000).span===2000&&api.masteryProgress(9000).pct===25);
// ===== 2) 15 Kern-Champions =====
const tiles=api.MASTERY_TILES;check('16 Kern-Champions: je 3 in Top, Jungle, Mid, Support und 4 in Bot (mit Draven)',tiles.length===16&&['Toplane','Jungle','Midlane','Support'].every(r=>tiles.filter(t=>t[1]===r).length===3)&&tiles.filter(t=>t[1]==='Botlane').length===4);
const want={Top:['Jax','Aatrox','Darius'],Jungle:['Lee Sin','Viego','Kayn'],Mid:['Ahri','Zed','Yasuo'],Bot:['Jinx',"Kai'Sa",'Ezreal'],Support:['Thresh','Leona','Nautilus']};
const names=tiles.map(t=>t[0]);check('Champion-Auswahl wie gefordert',Object.values(want).flat().every(n=>names.includes(n)));
const rows=tiles.map(([c,r])=>[c,api.masteryPool(c,r).length]);console.log('   Handgeschriebene Szenarien:',rows.map(([c,n])=>c+' '+n).join(' | '));
check('Jeder Kern-Champion hat mindestens 4 handgeschriebene Szenarien',rows.every(([c,n])=>n>=4));
const mast=RUNS.filter(r=>r.id.startsWith('mast_'));check('36 neue Mastery-Szenarien der Kern-Champions (plus 5 für Draven)',mast.filter(r=>r.champion!=='Draven').length===36&&mast.filter(r=>r.champion==='Draven').length===5,mast.length+'');
const bad=[];for(const r of mast){for(const t of [r.context,r.coachHint,...r.options.flatMap(o=>[o.feedback,...(o.chain||[])])])if(!/[.!?]$/.test(t))bad.push(r.id+': '+t.slice(-30));
 if(r.options.length!==3||r.options.filter(o=>o.lpChange>0).length!==1||r.options.filter(o=>o.lpChange<=0).some(o=>!(o.chain&&o.chain.length===2)))bad.push(r.id+' Struktur');
 if(r.markers.filter(m=>m.isPlayer).length!==1)bad.push(r.id+' Spieler-Marker');
 if(r.markers.some(m=>(m.type==='hero'||m.type==='enemy')&&!m.isPlayer&&!m.champion))bad.push(r.id+' Marker ohne champion');}
check('Neue Szenarien: Struktur, Ketten, Satzenden, Marker',bad.length===0,bad.slice(0,4).join(' | '));
const bands={1:0,2:0,3:0};mast.forEach(r=>bands[api.sceneBand(r)]++);console.log('   Bänder der neuen Szenarien (1/2/3):',JSON.stringify(bands));
const ids=RUNS.map(r=>r.id);check('Szenario-IDs eindeutig ('+ids.length+')',new Set(ids).size===ids.length);
// Kern-Inhalte laut Vorgabe
const has=(id,re)=>re.test(JSON.stringify(RUNS.find(r=>r.id===id)));
check('Aatrox: Q-Sweetspot-Spacing und E',has('mast_aatrox_1',/Sweetspot/)&&has('mast_aatrox_1',/E den Winkel/));
check('Viego: Passive-Übernahme',has('mast_viego_2',/Körper übernehmen/));
check('Zed: Schatten-Rückzug vs. Death-Mark-All-In',has('mast_zed_2',/All-in/)&&has('mast_zed_3',/Schatten \(W\) zurücktauschen/));
check("Kai'Sa: Ultimate-Schild-Flanke",has('mast_kaisa_3',/Flanke/)&&has('mast_kaisa_3',/Schild/));
// ===== 4) App-Durchlauf: MP, Level-Up, Persistenz, Profil, Dashboard =====
const cont=document.createElement('div');document.body.appendChild(cont);const root=createRoot(cont);act(()=>{root.render(React.createElement(api.App))});
const txt=()=>cont.textContent;const btn=t=>[...cont.querySelectorAll('button')].find(b=>b.textContent.includes(t));
const setVal=(el,v)=>{const set=Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype,'value').set;act(()=>{set.call(el,v);el.dispatchEvent(new window.Event('input',{bubbles:true}))})};
setVal(cont.querySelector('#acc'),'Meister');
pickChamp(cont,'Aatrox');
click(btn('Account erstellen'));
check('Dashboard-Kachel: "Aatrox – Stufe 1"',txt().includes('Aatrox – Stufe 1'),(txt().match(/Aatrox – Stufe \d+[^A-Z]*/)||[''])[0]);
const saved=()=>JSON.parse(window.localStorage.getItem('braingap.v2'));
const played=[];const origPlay=api.Sound.play;api.Sound.play=t=>{played.push(t)};
const findSc=()=>[...RUNS,...Object.values(api.DYN)].find(r=>txt().includes(r.context.slice(0,45)));
const runMastery=(nCorrect)=>{played.length=0;click([...cont.querySelectorAll('button')].find(b=>b.textContent.includes('Champion Mastery')&&!b.getAttribute('aria-label')));masteryFlow(cont);
 const tag=(txt().match(/Mastery · Stufe \d \(\d\/5\)/)||[''])[0];
 for(let i=0;i<5;i++){const sc=findSc();const win=i<nCorrect;const idx=sc.options.findIndex(o=>win?o.lpChange>0:o.lpChange<=0);
  click([...cont.querySelectorAll('button[data-silent]')][idx]);click([...cont.querySelectorAll('button')].find(b=>/WEITER ZU (?:PHASE|FRAGE) \d|ZUM ENDERGEBNIS/.test(b.textContent)));}
 return tag;};
const finish=()=>{const pop=txt().includes('Mastery-Stufe aufgestiegen!');return pop};
let tag=runMastery(5);check('Lauf-Kopf zeigt die Stufe ("Mastery · Stufe 1 (1/5)")',/Mastery · Stufe 1 \(1\/5\)/.test(tag),tag);
let pop=finish();check('5/5 = +400 MP (350 plus 50 S+-Bonus), gespeichert im localStorage',saved().mastery.Aatrox.mp===400&&saved().mastery.Aatrox.runs===1,JSON.stringify(saved().mastery));
check('Level-Up-Popup "Mastery-Stufe aufgestiegen!" (Stufe 1 ➔ 2)',pop&&txt().includes('Stufe 1 ➔ Stufe 2'));
check('Popup spielt promotion, aber kein victory/defeat',played.includes('promotion')&&!played.includes('victory')&&!played.includes('defeat'),played.join(','));
click([...cont.querySelectorAll('button')].find(b=>b.textContent.trim()==='Weiter'&&b.className.includes('bg-[#C89B3C]')));
check('Ergebnis zeigt Mastery-Block (+400 MP inkl. Bonus, Fortschritt)',txt().includes('+400 MP')&&/\d+ \/ \d+ MP bis Stufe 3/.test(txt()));
click(btn('Zurück zur Übersicht'));
check('Dashboard danach "Aatrox – Stufe 2"',txt().includes('Aatrox – Stufe 2'));
runMastery(3);check('3/5 = +150 MP (550), kein Popup',saved().mastery.Aatrox.mp===550&&!txt().includes('Mastery-Stufe aufgestiegen!'),'MP '+saved().mastery.Aatrox.mp);
click(btn('Zurück zur Übersicht'));
runMastery(0);check('0/5 = +50 Trost-MP (600), Stufe bleibt, Niederlage',saved().mastery.Aatrox.mp===600&&masteryOk(600)&&/DEFEAT/.test(txt()),'MP '+saved().mastery.Aatrox.mp);
function masteryOk(mp){return api.masteryLevel(mp)===2}
click(btn('Zurück zur Übersicht'));
runMastery(5);click(btn('Zurück zur Übersicht'));  // 1.000 -> Stufe 3
check('Weiterer 5/5-Lauf (+400 mit S+-Bonus): 1.000 MP = Stufe 3 (Popup erschien)',saved().mastery.Aatrox.mp===1000&&api.masteryLevel(1000)===3,'MP '+saved().mastery.Aatrox.mp);
// Profil
click([...cont.querySelectorAll('nav button')].find(b=>b.textContent.includes('Profil')));
check('Profil: "Meister-Champion: Aatrox (Stufe 3 • 1.000 MP)"',txt().includes('Meister-Champion: Aatrox (Stufe 3 • 1.000 MP)'),(txt().match(/Meister-Champion: [^)]*\)/)||[''])[0]);
check('Profil: Fortschrittsbalken und ausklappbare Liste',/\d+ \/ \d+ MP bis Stufe 4/.test(txt())&&txt().includes('Alle gelevelten Champions (1)')&&!!cont.querySelector('details'));
check('Profil: Hextech-Rahmen am Porträt',!!cont.querySelector('[class*="border-[3px]"][class*="border-[#C89B3C]"]'));
api.Sound.play=origPlay;
// Emblem-Anzeige für Stufe 5 und 7
{const c=document.createElement('div');document.body.appendChild(c);const r=createRoot(c);
 act(()=>{r.render(React.createElement(api.MasteryShowcase,{mastery:{Ahri:{mp:2450,runs:9}}}))});
 check('Showcase wie im Beispiel: "Meister-Champion: Ahri (Stufe 5 • 2.450 MP)" mit Hextech-Emblem',c.textContent.includes('Meister-Champion: Ahri (Stufe 5 • 2.450 MP)')&&c.textContent.includes('Hextech-Emblem'));
 act(()=>{r.render(React.createElement(api.MasteryShowcase,{mastery:{Ahri:{mp:4600,runs:20},Jax:{mp:300,runs:1}}}))});
 check('Stufe 7: Meister-Wappen, Liste mit 2 Champions',c.textContent.includes('Meister-Wappen')&&c.textContent.includes('Alle gelevelten Champions (2)')&&c.textContent.includes('Meister'));}
console.log(res.every(Boolean)?'\nALLE TESTS BESTANDEN':'\nTESTS FEHLGESCHLAGEN: '+res.filter(x=>!x).length);

function openPicker(root){ if(!root.querySelector('#champ-panel')){ click([...root.querySelectorAll('button')].find(b=>/Champion (wechseln|wählen)/.test(b.textContent))); } }
function pickChamp(root,name){ openPicker(root); click([...root.querySelectorAll('button[data-champ]')].find(b=>b.getAttribute('data-champ')===name)); }
