// t71: Testbericht 10.12. (v27): ein Spielstand aus einer Quelle, Features hinter Flags, Inhalte nach Champion-Klasse, Pronomen, Draft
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
// ===== 1) Ein Spielstand aus einer Quelle =====
{const lu=api.genLineup('Jinx','Botlane');
 const sb=api.buildScoreboard({win:true,lineup:lu,role:'Botlane',name:'Tester',k:3,d:1,a:4,ratio:0.8,minutes:28,hint:{exact:true,tk:9,ek:4,gold:2500,tb:7,tr:2,dB:2,dR:1,bB:1,bR:0},seed:7});
 check('Scoreboard übernimmt Kills, Türme, Drachen und Baron genau aus dem Match-HUD',sb.blue.kills===9&&sb.red.kills===4&&sb.blue.towers===7&&sb.red.towers===2&&sb.blue.dragons===2&&sb.red.dragons===1&&sb.blue.barons===1&&sb.red.barons===0,JSON.stringify([sb.blue.kills,sb.red.kills,sb.blue.towers,sb.red.towers]));
 const gd=sb.blue.gold-sb.red.gold;check('Scoreboard: Gold-Vorsprung entspricht dem HUD (2.500, höchstens 100 Abweichung durch Rundung)',Math.abs(gd-2500)<=100,String(gd));
 const me=sb.blue.players.find(p=>p.me);check('Scoreboard: eigenes KDA genau wie im Match (3/1/4)',me&&me.k===3&&me.d===1&&me.a===4);
 const n1=api.lineupNames(lu,'Tester'),n2=api.lineupNames(lu,'Tester');const all=[...Object.values(n1.blue),...Object.values(n1.red)];
 check('Spielernamen: Ladebildschirm und Scoreboard nutzen dieselben 10 Namen (gleiches Lineup, gleiche Namen, keine doppelten)',JSON.stringify(n1)===JSON.stringify(n2)&&new Set(all).size===10&&n1.blue.Botlane==='Tester'&&sb.blue.players.every(p=>p.me||p.name===n1.blue[p.role])&&sb.red.players.every(p=>p.name===n1.red[p.role]));}
{const base={gold:-400,d:1,ek:1};
 const death=api.badEvFor(base,'Gegner-Jungler Vi fängt dich im Fluss.'),noDeath=api.badEvFor(base,'Die Welle läuft in deinen Turm, und du verlierst zwei Wellen Farm.');
 check('"Eliminiert" nur bei echtem Tod: Folgekette mit "fängt dich" zählt einen Tod',death.death===true&&death.d>=1,JSON.stringify(death));
 check('Folgekette ohne eigenen Tod: kein Tod, nur halber Gold-Verlust',!noDeath.death&&!noDeath.d&&noDeath.gold===-200,JSON.stringify(noDeath));
 const ev=api.normEv({tk:1,k:1,a:2});check('Team-Kills sind nie kleiner als eigene Kills plus Assists',ev.tk>=3,JSON.stringify(ev));}
{const k=[0,1,2,3,4,5].map(c=>api.scoreRun(c,5,1250,{step:12,lp:50}).kind);
 check('Endtext passt zum Ergebnis (5/5 Dominanter Sieg, 4/5 Klarer Sieg, 3/5 Knapper Sieg, 0/5 Stomp-Niederlage)',k[5]==='Dominanter Sieg'&&k[4]==='Klarer Sieg'&&k[3]==='Knapper Sieg'&&k[0]==='Stomp-Niederlage'&&k[1]==='Deutliche Niederlage',k.join(', '));}
// ===== 2) Funktionen bis zur Riot-Freigabe aus =====
check('Werbung, Supporter/VIP und simulierte Freunde sind bis zur Riot-Freigabe ausgeschaltet (FEATURES)',api.FEATURES.monetization===false&&api.FEATURES.social===false);
{check('Level-Kurve flacher: Level L braucht 250 · L · (L-1) XP (Level 2 bei 500 XP, Level 3 bei 1.500 XP)',api.xpLevel(499).level===1&&api.xpLevel(500).level===2&&api.xpLevel(1499).level===2&&api.xpLevel(1500).level===3,JSON.stringify([api.xpLevel(500),api.xpLevel(1500)]));}
// ===== 3) Inhalte =====
check('Klassen-Filter: "hinter der Frontline" passt zu Jinx und Lux, nicht zu Jax oder Darius',api.fitsChamp('Gestaffelt hinter der Frontline bleiben.','Jinx')&&api.fitsChamp('Hinter eurer Frontline bleiben und beschießen.','Lux')&&!api.fitsChamp('Hinter der Frontline bleiben.','Jax')&&!api.fitsChamp('Hinter der Frontline bleiben.','Darius')&&api.fitsChamp('Die Welle schieben.','Jax'));
{LS.clear();let bad=[];for(let i=0;i<12;i++){api.drawBankRun('Jax','Toplane').forEach(p=>{if(!api.fitsChamp(p.arch[3],'Jax'))bad.push(p.arch[0])})}
 check('Mastery mit Jax: in 12 Matches keine Backline-Situation',bad.length===0,bad.join());}
{LS.clear();let bad=[];for(let i=0;i<12;i++)for(let ph=1;ph<=5;ph++){const t=api.pickRankedTemplate('Toplane',ph,'even','Jax');const g=t.rbArch?t.rbArch[3]:(t.good||[])[0];if(!api.fitsChamp(g,'Jax'))bad.push(t.rid);api.SeenRanked.mark('Toplane',ph,t.rid)}
 check('Ranked mit Jax: keine Backline-Situation in 60 Runden',bad.length===0,bad.join());}
{LS.clear();let obj=0;for(let i=0;i<5;i++){const t=api.pickRankedTemplate('Jungle',2,'even','Vi');if(api.OBJ_RE.test(api.tplText(t)))obj++;api.SeenRanked.mark('Jungle',2,t.rid)}
 check('Phase "Objektive": die ersten 5 Ranked-Matches im Jungle drehen sich um Objectives (ungesehene Objective-Situationen zuerst)',obj===5,obj+'/5');}
{const lu=api.genLineup('Jax','Toplane');const a=api.bankPool('Toplane',1).find(x=>x[0]==='L103');const secs=[0,1,2,3,4,5,6,7].map(i=>{const sc=api.buildBankScenario(a,{lineup:lu,role:'Toplane',me:'Jax',phase:1,runId:'r'+i,step:12});const m=sc.context.match(/Minute (\d+):(\d+)/);return +m[1]*60+ +m[2]});
 check('Erster Recall mit etwa 1.000 Gold liegt am Ende der Early-Phase (2:40 bis 3:10)',secs.every(s=>s>=160&&s<=190),secs.join());
 const sc=api.buildBankScenario(a,{lineup:lu,role:'Toplane',me:'Jax',phase:1,runId:'r',step:12});check('Goldwert stimmt: erste Komponente mit 1.000 Gold',/1\.000 Gold/.test(JSON.stringify(sc)),'');}
{const lu=api.genLineup('Jax','Toplane');const a=api.bankPool('Toplane',1).find(x=>x[0]==='L106');
 const mk=opp=>{const l={...lu,red:{...lu.red,Toplane:opp}};return JSON.stringify(api.buildBankScenario(a,{lineup:l,role:'Toplane',me:'Jax',phase:1,runId:'x',step:12}))};
 const fem=mk('Akali'),mal=mk('Darius');
 check('Pronomen: Akali bekommt "sie", Darius "er" (gleiche Situation)',/um sie aus dem Busch/.test(fem)&&/wenn sie die Minions/.test(fem)&&/um ihn aus dem Busch/.test(mal)&&/wenn er die Minions/.test(mal),'');
 check('femPronouns ändert nur Text nach dem Namen (Drache vorher bleibt "er")',api.femPronouns('Der Drache: er spawnt gleich. Ahri steht an seinem Turm, er hat Flash.','Ahri',false)==='Der Drache: er spawnt gleich. Ahri steht an ihrem Turm, sie hat Flash.'&&api.femPronouns('Ahri is at his tower, he has Flash.','Ahri',true)==='Ahri is at her tower, she has Flash.');}
{const sp=api.styleProfile({Toplane:'Gnar',Jungle:'Lee Sin',Midlane:'Akali',Botlane:"Kai'Sa",Support:'Leona'});
 check('Draft: Team mit Leona, Akali und Kai\'Sa ist Engage, nicht Poke',sp.top==='ENGAGE',JSON.stringify(sp.score));
 check('Draft: Akali und Kai\'Sa zählen als Engage',api.styleOf('Akali','Midlane')==='ENGAGE'&&api.styleOf("Kai'Sa",'Botlane')==='ENGAGE');}
// ===== 4) Englisch =====
api.setLangGlobal('en');check('Neue Texte sind übersetzt (Endtext, Übung starten)',api.trStr('Klarer Sieg')==='Clear win'&&api.trStr('Knapper Sieg')==='Narrow win'&&api.trStr('Deutliche Niederlage')==='Clear loss'&&api.trStr('Übung starten')==='Start practice');api.setLangGlobal('de');
check('Keine Konsolenfehler',errs.length===0,errs.slice(0,2).join(' | ').slice(0,200));
console.log(res.every(Boolean)?'\nALLE TESTS BESTANDEN':'\nTESTS FEHLGESCHLAGEN: '+res.filter(x=>!x).length);
