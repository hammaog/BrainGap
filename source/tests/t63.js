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
const SRC0=fs.readFileSync(process.argv[2],'utf8');const SB=SRC0.split('<script type="text/babel">')[1].split('</script>')[0];
const $b=(root,t)=>[...root.querySelectorAll('button')].find(b=>b.textContent.includes(t));
const norm=n=>n.toLowerCase().replace(/[^a-z]/g,'');
const esc=n=>n.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const ROLES=['Toplane','Jungle','Midlane','Botlane','Support'];
const CHAMP={Toplane:'Jax',Jungle:'Lee Sin',Midlane:'Ahri',Botlane:'Jinx',Support:'Thresh'};
const baseId=id=>id.split('~')[0];
// ===== 1) Umfang und Gliederung =====
check('Pro Rolle 55 eigenständige Szenarien (5 Phasen mal 11), im Gesamtpool 275',ROLES.every(r=>api.bankSize(r)===55)&&ROLES.reduce((n,r)=>n+api.bankSize(r),0)===275);
check('Jede der 5 Phasen hat pro Rolle 10 bis 12 Situationen (hier 11)',ROLES.every(r=>[1,2,3,4,5].every(ph=>{const n=api.bankPool(r,ph).length;return n>=10&&n<=12})));
const famIds={};ROLES.forEach(r=>{famIds[r]=[1,2,3,4,5].flatMap(ph=>api.bankPool(r,ph).map(a=>a[0]))});
check('Alle Bausteine einer Rolle haben eindeutige IDs, die Phase steckt in der ID (L1xx bis L5xx, J, S)',ROLES.every(r=>new Set(famIds[r]).size===55)&&ROLES.every(r=>[1,2,3,4,5].every(ph=>api.bankPool(r,ph).every(a=>a[0][1]===String(ph)))));
check('Familien: Top, Mid und Bot teilen den Lane-Pool, Jungle und Support haben eigene Pools (insgesamt 165 Bausteine)',famIds.Toplane.join()===famIds.Midlane.join()&&famIds.Midlane.join()===famIds.Botlane.join()&&famIds.Jungle[0][0]==='J'&&famIds.Support[0][0]==='S'&&Object.values(api.MASTERY_BANK).reduce((n,f)=>n+Object.values(f).reduce((m,a)=>m+a.length,0),0)===165);
// ===== 2) Inhalt: jede Situation, jede Rolle, beide Sprachen =====
let bad=[],left=[],names=[],cnt=0;
for(const role of ROLES){const me=CHAMP[role];for(let ph=1;ph<=5;ph++)for(const arch of api.bankPool(role,ph)){
  const lu=api.genLineup(me,role);const sc=api.buildBankScenario(arch,{lineup:lu,role,me,phase:ph,runId:'x'+cnt,step:12});cnt++;
  const txt=sc.context+' '+sc.coachHint+' '+sc.options.map(o=>o.label+' '+o.feedback+' '+(o.chain||[]).join(' ')).join(' ');
  if(/\{[A-Z_0-9]+\}/.test(txt))left.push(arch[0]);
  if(sc.options.length!==3||sc.options.filter(o=>o.lpChange>0).length!==1||new Set(sc.options.map(o=>o.label.slice(3))).size!==3)bad.push(arch[0]);
  if(!sc.context.includes(me)||!sc.context.includes(lu.red[role]))names.push(arch[0]);
}}
check('Alle 275 Szenarien rendern vollständig: keine offenen Platzhalter, 3 verschiedene Optionen, genau eine richtige',cnt===275&&left.length===0&&bad.length===0,left.concat(bad).slice(0,4).join(','));
check('Champion und Matchup-Gegner stecken in jedem Fragetext (Name des Gegners aus dem Lineup)',names.length===0,names.slice(0,4).join(','));
{const lu=api.genLineup('Jinx','Botlane');const sc=api.buildBankScenario(api.bankPool('Botlane',1)[0],{lineup:lu,role:'Botlane',me:'Jinx',phase:1,runId:'k1',step:12});
 check('Klasse und Schadensart des Champions stehen im Fragetext (Jinx: Marksman, AD-Schaden); Hybrid-Champions "Hybrid"',/Jinx \(Marksman, AD-Schaden\)/.test(sc.context)&&(()=>{const l2=api.genLineup("Kog'Maw",'Botlane');const s2=api.buildBankScenario(api.bankPool('Botlane',1)[0],{lineup:l2,role:'Botlane',me:"Kog'Maw",phase:1,runId:'k2',step:12});return /Hybrid-Schaden/.test(s2.context)})(),sc.context.slice(0,90))}
check('Begründung: jede falsche Option nennt zwei konkrete Folgen (Direkte Folge, Team-Schaden), die richtige eine Coaching-Erklärung',(()=>{const lu=api.genLineup('Ahri','Midlane');return api.bankPool('Midlane',2).every(a=>{const sc=api.buildBankScenario(a,{lineup:lu,role:'Midlane',me:'Ahri',phase:2,runId:'e',step:12});return sc.options.every(o=>o.lpChange>0?o.feedback.length>20:(o.chain&&o.chain.length===2&&o.chain.every(c=>c.length>8)))})})());
// Phasen-Zeitfenster
check('Zeitfenster je Phase: 1:10-3:10, 6:00-8:30, 14:00-18:10, 22:00-26:30, 30:00-36:00; Phasennamen in der richtigen Reihenfolge',(()=>{const W={1:[70,190],2:[360,510],3:[840,1090],4:[1320,1590],5:[1800,2160]};const NM={1:'Early Laning',2:'Objektive',3:'Mid-Game',4:'Baron/Soul',5:'Late Game'};const lu=api.genLineup('Jax','Toplane');return [1,2,3,4,5].every(ph=>api.bankPool('Toplane',ph).every(a=>{const sc=api.buildBankScenario(a,{lineup:lu,role:'Toplane',me:'Jax',phase:ph,runId:'z',step:12});const [m,s]=sc.gameTime.split(':').map(Number);const sec=m*60+s;return sec>=W[ph][0]&&sec<W[ph][1]&&sc.phase===NM[ph]}))})());
// ===== 3) Anti-Repeat: 10 Matches, 50 Runden =====
LS.clear();
const runMatches=(role,champ,n)=>{const all=[];for(let k=0;k<n;k++){const picks=api.drawBankRun(champ,role);const lu=api.genLineup(champ,role);const ids=[];for(const pk of picks){const sc=api.buildBankScenario(pk.arch,{lineup:lu,role,me:champ,phase:pk.phase,runId:'m'+k,step:12});ids.push(baseId(sc.id));api.SeenBank.mark(champ,role,pk.phase,pk.arch[0])}all.push(ids)}return all};
let allOk=true,info=[];
for(const role of ROLES){LS.clear();const ms=runMatches(role,CHAMP[role],10);const flat=ms.flat();const dupe=flat.length-new Set(flat).size;const per=[1,2,3,4,5].every(ph=>new Set(ms.map(m=>m[ph-1])).size===10);if(flat.length!==50||dupe!==0||!per){allOk=false;info.push(role+':'+flat.length+'/'+dupe)}}
check('10 aufeinanderfolgende Mastery-Matches desselben Champions (50 Runden) ziehen keine doppelte Szenario-ID, für alle fünf Rollen',allOk,info.join(' '));
check('In jedem Match steht pro Phase genau eine Situation dieser Phase (Phase 1 bis 5 in dieser Reihenfolge)',(()=>{LS.clear();const picks=api.drawBankRun('Jax','Toplane');return picks.map(p=>p.phase).join()==='1,2,3,4,5'&&picks.every(p=>p.arch[0][1]===String(p.phase))})());
// ===== 4) Zurücksetzen =====
// v26: Backline-Situationen ("hinter der Frontline") kommen nur für Fernkampf-Klassen; Jax hat in der Toplane deshalb weniger Situationen
check('Klassen-Filter: Jax (Toplane) bekommt keine Backline-Situation, Vayne (Marksman) alle',[1,2,3,4,5].every(ph=>api.bankPool('Toplane',ph).filter(a=>!api.fitsChamp(a[3],'Jax')).every(a=>!api.drawBankRun('Jax','Toplane').some(p=>p.arch[0]===a[0])))&&[1,2,3,4,5].every(ph=>api.bankPool('Toplane',ph).every(a=>api.fitsChamp(a[3],'Vayne'))));
LS.clear();const ROLE='Toplane',CH='Vayne';
runMatches(ROLE,CH,11);
const sn=api.SeenBank.get(CH,ROLE);
check('Nach 11 Matches sind alle 11 Situationen jeder Phase gesehen (seenScenarioIds voll)',[1,2,3,4,5].every(ph=>sn[ph]&&sn[ph].length===11&&new Set(sn[ph]).size===11),JSON.stringify([1,2,3,4,5].map(ph=>(sn[ph]||[]).length)));
{const last=[1,2,3,4,5].map(ph=>sn[ph][10]);const picks=api.drawBankRun(CH,ROLE);
 check('Match 12: alle Phasen laufen wieder von vorn, aber nie dieselbe Situation wie zuletzt in der Phase',picks.length===5&&picks.every((pk,i)=>pk.arch[0]!==last[i]));
 picks.forEach(pk=>api.SeenBank.mark(CH,ROLE,pk.phase,pk.arch[0]));
 const sn2=api.SeenBank.get(CH,ROLE);
 check('Nach dem ersten Treffer des neuen Durchlaufs ist der Verlauf zurückgesetzt: je Phase genau 1 gesehene Situation',[1,2,3,4,5].every(ph=>sn2[ph].length===1),JSON.stringify([1,2,3,4,5].map(ph=>sn2[ph].length)))}
LS.clear();
{// nur Phase 1 vollständig durch: nur Phase 1 setzt zurück
 for(const a of api.bankPool('Midlane',1))api.SeenBank.mark('Ahri','Midlane',1,a[0]);api.SeenBank.mark('Ahri','Midlane',2,api.bankPool('Midlane',2)[0][0]);
 const picks=api.drawBankRun('Ahri','Midlane');const s=api.SeenBank.get('Ahri','Midlane');
 check('Der Verlauf wird pro Phase zurückgesetzt, nicht global: Phase 2 zieht weiter nur Ungesehenes (nicht die schon gesehene)',picks[1].arch[0]!==api.bankPool('Midlane',2)[0][0]&&s[1].length===11&&s[2].length===1)}
LS.clear();
{api.SeenBank.mark('Jax','Toplane',1,'L101');api.SeenBank.mark('Lux','Midlane',1,'L102');
 check('Der Verlauf gilt pro Champion und Rolle (Jax Top und Lux Mid sind getrennt)',JSON.stringify(api.SeenBank.get('Jax','Toplane')[1])==='["L101"]'&&JSON.stringify(api.SeenBank.get('Lux','Midlane')[1])==='["L102"]'&&Object.keys(JSON.parse(LS.getItem('braingap_seen'))).sort().join()==='jax|Toplane,lux|Midlane')}
LS.setItem('braingap_seen','kaputt{');
check('Beschädigter Speicher: kein Absturz, leerer Verlauf, Weiterspielen möglich',(()=>{try{const g=api.SeenBank.get('Jax','Toplane');const p=api.drawBankRun('Jax','Toplane');api.SeenBank.mark('Jax','Toplane',1,'L101');return Object.keys(g).length===0&&p&&p.length===5&&JSON.parse(LS.getItem('braingap_seen'))['jax|Toplane'][1][0]==='L101'}catch(e){return false}})());
LS.clear();
// ===== 5) Im Spiel: Mastery-Lauf mit Gegner aus dem Ladebildschirm =====
const seed=(c,r)=>{LS.clear();LS.setItem('braingap.v2',JSON.stringify({rank:{step:12,lp:30},history:[],hearts:0,profile:{name:'Tester',role:r,champion:c,status:'online',note:'',startStep:12,hiddenMmr:1250,winStreak:0,icon:29},mastery:{},xp:0,placement:{played:0,wins:0,done:true},vip:false}))};
const playMatch=(app,full,lab,answerRight,lang)=>{
  const bt=re=>[...app.c.querySelectorAll('button')].find(b=>re.test(b.textContent));
  click([...app.c.querySelectorAll('button')].find(b=>/Champion Mastery (Modus|Mode)/.test(b.textContent)&&!b.getAttribute('aria-label')));
  
  const opp=(app.c.querySelector('[data-matchup]').textContent.match(/(gegen|against|vs\.?)\s*(.+)$/)||[])[2];
  click(app.c.querySelector('[data-start-mastery]'));tickSec(4);
  const ids=[],ctxs=[];
  for(let st=0;st<5;st++){
    const all=Object.values(api.DYN).filter(s=>s._bank);
    const ctxOf=x=>lang==='en'?api.bankRender(x._bank.arch,x._bank.ctx,'en').context:x.context;
    let sc=null;for(let i=all.length-1;i>=0;i--)if(app.c.textContent.includes(ctxOf(all[i]))){sc=all[i];break}
    if(!sc)return {opp,ids,ctxs,fail:'Szenario '+(st+1)+' nicht gefunden'};
    ids.push(baseId(sc.id));ctxs.push(ctxOf(sc));
    const idx=sc.options.findIndex(o=>answerRight?o.lpChange>0:o.lpChange<0);
    click([...app.c.querySelectorAll('button[data-silent]')][idx]);tick(300);
    const nx=document.querySelector('[data-feedback-next]');if(nx)click(nx);
  }
  return {opp,ids,ctxs};
};
seed('Jax','Toplane');let app=mountEl(React.createElement(api.App));
const m1=playMatch(app,'Jax','Top',true);
check('Mastery-Match im Spiel: 5 Runden aus der Bank (mb_-IDs), eine pro Phase, Champion und Gegner im Text',!m1.fail&&m1.ids.length===5&&m1.ids.every((id,i)=>id.startsWith('mb_L'+(i+1)))&&m1.ctxs.every(c=>c.includes('Jax')&&m1.opp&&c.includes(m1.opp)),m1.fail||m1.ids.join());
const seenAfter=api.SeenBank.get('Jax','Toplane');
check('Beantwortete Situationen werden gespeichert (localStorage braingap_seen, 5 Einträge, je Phase einer)',[1,2,3,4,5].every((ph,i)=>seenAfter[ph]&&seenAfter[ph].length===1&&seenAfter[ph][0]===m1.ids[i].slice(3)),JSON.stringify(seenAfter));
app.unmount();document.body.innerHTML='<div id="root"></div>';
const savedSeen=LS.getItem('braingap_seen');seed('Jax','Toplane');LS.setItem('braingap_seen',savedSeen);
app=mountEl(React.createElement(api.App));
const m2=playMatch(app,'Jax','Top',false);
check('Zweites Match: keine einzige Situation aus dem ersten Match wiederholt (auch bei falschen Antworten)',!m2.fail&&m2.ids.length===5&&m2.ids.every(id=>!m1.ids.includes(id)),m2.fail||m2.ids.join());
check('Auch falsch beantwortete Situationen zählen als gesehen (10 gesehene nach zwei Matches)',[1,2,3,4,5].every(ph=>api.SeenBank.get('Jax','Toplane')[ph].length===2));
app.unmount();document.body.innerHTML='<div id="root"></div>';
// ===== 6) Englisch =====
const DEW=/[äöüÄÖÜß]|\b(und|der|die|das|nicht|mit|für|von|zu|ist|im|auf|dein|Gegner|Welle|oder|aber|nur|noch|alle|keine|kein|wird|werden|sind|haben)\b/;
let enMiss=0,enLong=0;
for(const role of ROLES)for(let ph=1;ph<=5;ph++)for(const a of api.bankPool(role,ph))a.slice(1).forEach(t=>{const e=api.trStr(t);if(e===t)enMiss++;if(e.length>=150||t.length>=150)enLong++});
check('Zweisprachig: alle 1.650 Textbausteine der Bank stehen im englischen Wörterbuch, jeder Text unter 150 Zeichen',enMiss===0&&enLong===0&&api.trStr('Minute {T}: Du bist {ME} ({CLS}, {DMG}-Schaden) gegen {OPPN}.')!=='Minute {T}: Du bist {ME} ({CLS}, {DMG}-Schaden) gegen {OPPN}.',enMiss+'/'+enLong);
api.setLangGlobal('en');seed('Ahri','Midlane');app=mountEl(React.createElement(api.App));api.flushDom();
const m3=playMatch(app,'Ahri','Mid',true,'en');
check('Englisch im Spiel: die Fragen erscheinen komplett englisch (Header "Minute m:ss: You are Ahri (Burst Mage, AP damage) against …"), ohne deutsche Reste',!m3.fail&&m3.ctxs.length===5&&m3.ctxs.every(c=>/^Minute \d+:\d\d: You are Ahri \(Burst Mage, AP damage\) against /.test(c)&&!DEW.test(c)),m3.fail||m3.ctxs[0]);
app.unmount();document.body.innerHTML='<div id="root"></div>';
api.setLangGlobal('de');
console.log(res.every(Boolean)?'\nALLE TESTS BESTANDEN':'\nTESTS FEHLGESCHLAGEN: '+res.filter(x=>!x).length);
