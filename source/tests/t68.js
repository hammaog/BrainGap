// Mountet die echte Scenario-Komponente in jsdom mit gefälschter Uhr und testet das Timer-Verhalten
const BGV=process.env.BG_EXPECT_VERSION||JSON.parse(require('fs').readFileSync(require('path').join(__dirname,'..','build','build-info.json'),'utf8')).version;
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
// ===== Audit-Bibliothek: spielt echte Läufe in der App =====
window.scrollTo=()=>{};window.HTMLElement.prototype.scrollIntoView=()=>{};api.Sound&&(api.Sound.play=()=>{});
let SEED=12345;const rndA=()=>{let t=(SEED+=0x6D2B79F5);t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296};   // mulberry32
const $bb=(root,t)=>[...root.querySelectorAll('button')].find(b=>b.textContent.includes(t));
const consoleErrs=[];const _ce=console.error;console.error=(...a)=>{const x=String(a[0]);if(!/Not implemented|not wrapped in act/.test(x))consoleErrs.push(x.slice(0,140))};
const vib=[];Object.defineProperty(window.navigator,'vibrate',{value:p=>{vib.push(Array.isArray(p)?p.join('-'):String(p));return true},configurable:true,writable:true});
const seedSave=(role,champ,extra={})=>{LS.clear();LS.setItem('braingap.v2',JSON.stringify({rank:{step:12,lp:30},history:[],hearts:3,profile:{name:'Tester',role,champion:champ,status:'online',note:'',startStep:12,hiddenMmr:1250,winStreak:0,icon:29},mastery:{},xp:0,placement:{played:0,wins:0,done:true},vip:false,...extra}))};
const savedSave=()=>JSON.parse(LS.getItem('braingap.v2')||'{}');
const ROLE_LABEL={Toplane:'Top',Jungle:'Jungle',Midlane:'Mid',Botlane:'Bot',Support:'Support'};
function playRanked(app,role,champ,skill,log){
  const out={ok:false,steps:[],phases:[]};
  try{
    click([...app.c.querySelectorAll('button')].find(b=>b.textContent.includes('Ranked Match')&&!b.getAttribute('aria-label')));
    const dlg=app.c.querySelector('[role="dialog"]');
    if(!dlg){out.err='kein Ranked-Dialog (Herzen?)';return out}
    click($bb(dlg,'Match-Simulation'));
    click([...dlg.querySelectorAll('button')].find(b=>b.textContent.trim()===ROLE_LABEL[role]));
    click([...dlg.querySelectorAll('button')].find(b=>b.textContent.trim()==='Start'));
    click($bb(app.c,'Annehmen'));click($bb(app.c,'Bestätigen: '+champ));
    toPlan(app);click(planBtn(app,rndA()<skill));click($bb(app.c,'Phase 1 starten'));
    const curMv=()=>{const all=Object.values(api.DYN).filter(s=>s.mv2);for(let i=all.length-1;i>=0;i--)if(app.c.textContent.includes(all[i].context))return all[i];return null};
    for(let ph=1;ph<=5;ph++){
      const sc=curMv();if(!sc){out.err='Phase '+ph+' nicht gefunden';return out}
      const good=rndA()<skill;
      const idx=sc.options.findIndex(o=>good?o.lpChange>0:o.lpChange<0);
      const ctxTxt=sc.context;const pick=sc.options[idx];
      click([...app.c.querySelectorAll('button[data-silent]')][idx]);tick(300);
      const fb=document.querySelector('[data-feedback]');
      out.phases.push({ph,good,key:(sc._tpl&&sc._tpl.key)||'',ctx:ctxTxt,pick:pick.label,fb:fb?fb.textContent.replace(/\s+/g,' ').slice(0,260):'',kda:(app.c.textContent.match(/KDA: \d+\/\d+\/\d+/)||[''])[0]});
      click(document.querySelector('[data-feedback-next]'));
    }
    const c=app.c;const b=c.querySelector('[data-grade]');
    out.grade=b&&b.getAttribute('data-grade');out.head=(c.textContent.match(/VICTORY|DEFEAT/)||[''])[0];
    out.lp=(c.querySelector('[data-end="lp"]')||{}).textContent;out.endText=c.textContent.replace(/\s+/g,' ').slice(0,420);
    out.epilog=(c.textContent.match(/🏁[^🏁]{10,200}/)||[''])[0];
    out.ok=true;
    const back=[...c.querySelectorAll('button')].find(b=>/Zurück zur Übersicht|Weiter|Zur Übersicht/.test(b.textContent));
    if(back)click(back);
  }catch(e){out.err=String(e.message||e).slice(0,160)}
  return out;
}
const SRC68=fs.readFileSync(process.argv[2],'utf8'),SB68=SRC68.split('<script type="text/babel">')[1].split('</script>')[0];
const DIST68=process.env.BG_DIST||require('path').join(__dirname,'..','build','dist');
const ROLES68=['Toplane','Jungle','Midlane','Botlane','Support'],CH68={Toplane:'Darius',Jungle:'Lee Sin',Midlane:'Ahri',Botlane:'Jinx',Support:'Thresh'};
const avg68=a=>a.reduce((x,y)=>x+y,0)/a.length;const neut68=t=>t.replace(/\{[A-Z_0-9]+\}/g,'xxxxxxx');
const FAM68={Toplane:'lane',Midlane:'lane',Botlane:'lane',Jungle:'jungle',Support:'support'};
// ===== 1) Pool =====
let minC=999;const tot=new Set(),pre={m:0,b:0,x:0};
for(const r of ROLES68)for(let p=1;p<=5;p++)for(const s of (p===1?['EVEN']:['AHEAD','EVEN','BEHIND'])){const c=api.rankedCandidates(r,p,s);minC=Math.min(minC,c.length)}
ROLES68.forEach(r=>[1,2,3,4,5].forEach(p=>['AHEAD','EVEN','BEHIND'].forEach(s=>api.rankedCandidates(r,p,s).forEach(t=>tot.add(t.rid)))));
tot.forEach(id=>{if(/^m\d/.test(id))pre.m++;else if(/^R[LJS]/.test(id))pre.x++;else pre.b++});
check('Ranked-Pool: je Rolle, Phase und Spielzustand mindestens 12 Kandidaten (kleinster Wert '+minC+', vorher 3): genug für 10 bis 12 Matches ohne Wiederholung',minC>=12,String(minC));
check('Pool insgesamt: '+tot.size+' verschiedene Situationen (vorher 51): '+pre.m+' Match-Vorlagen, '+pre.b+' aus der Mastery-Bank, '+pre.x+' eigene Ranked-Situationen',tot.size>=250&&pre.m===51&&pre.b===165&&pre.x===45,JSON.stringify(pre));
const EX=['lane','jungle','support'].flatMap(f=>[1,2,3,4,5].flatMap(p=>(api.RANKED_EXTRA[f]||{})[p]||[]));
check('Eigene Ranked-Situationen: 45 (3 Familien, 5 Phasen, je 3), Kennungen RL/RJ/RS, Phase stimmt mit der Kennung überein',EX.length===45&&['lane','jungle','support'].every(f=>[1,2,3,4,5].every(p=>((api.RANKED_EXTRA[f]||{})[p]||[]).length===3&&(api.RANKED_EXTRA[f][p]).every(a=>a[0]===({lane:'RL',jungle:'RJ',support:'RS'})[f]+p+a[0].slice(3)&&a[0].length===5))));
// ===== 2) Qualität der neuen Situationen (v20-Standards) =====
const BAN=/\ballein|ignorier|[Gg]ar nicht|\b[Ss]ofort|\b[Oo]hne\b|[Nn]ichts\b|\b[Nn]ur\b|\b[Ss]tur\b|\beinfach|nicht beachten/;
const dev68=a=>{const L=[a[3],a[5],a[8]].map(t=>neut68(t).length);const mu=avg68(L);return Math.max(...L.map(l=>Math.abs(l-mu)))};
check('Anti-Guessing: die Antwortlängen A, B und C weichen je Situation höchstens ±15 Zeichen vom Mittel ab (alle 45)',EX.every(a=>dev68(a)<=15),'max '+Math.max(...EX.map(dev68)).toFixed(1));
check('Die richtige Option ist nicht systematisch die längste: höchstens 50 % (Zufall 33 %)',EX.filter(a=>a[3].length>Math.max(a[5].length,a[8].length)).length/45<=0.5,(100*EX.filter(a=>a[3].length>Math.max(a[5].length,a[8].length)).length/45).toFixed(0)+' %');
check('Keine Signalwörter (allein, ignorieren, gar nicht, sofort, ohne, nur, stur, einfach) in den Antwortzeilen',EX.every(a=>![a[3],a[5],a[8]].some(t=>BAN.test(t))),EX.filter(a=>[a[3],a[5],a[8]].some(t=>BAN.test(t))).map(a=>a[0]).join());
check('Keine starren Uhrzeiten und kein Teleport in Kontext, Hinweis, Optionen und Folgen',EX.every(a=>a.slice(1).every(t=>!/\b\d{1,2}:\d{2}\b/.test(t)&&!/Teleport/i.test(t))));
check('Falsche Optionen bilden realistische SoloQ-Fehler ab: Ziel oder Begründung in jeder (mindestens 8 Wörter), beide Folgen verschieden und konkret (mindestens 30 Zeichen)',EX.every(a=>[a[5],a[8]].every(t=>t.split(/\s+/).length>=8)&&a[6]!==a[7]&&a[9]!==a[10]&&[a[6],a[7],a[9],a[10]].every(t=>t.length>=30)));
const cons=EX.flatMap(a=>[a[6],a[7],a[9],a[10]]);
const LEV=/Welle|Cooldown|Level|Leben|Smite|Flash|Item|Gold|Respawn|Prio|Vision|Plates|Platten|Turm|Überzahl|Unterzahl|Fenster|Tempo|Sekunden|Prozent|Schaden|Buff|Reset|Spike|Peel|Engage|Crowd|Ward|Zonierung/;
check('Folgen einzigartig (mindestens 95 %) und die Erklärung der richtigen Antwort nennt einen taktischen Hebel (mindestens 90 %, Ø mindestens 90 Zeichen)',new Set(cons).size/cons.length>=0.95&&EX.filter(a=>LEV.test(a[4])).length/45>=0.9&&avg68(EX.map(a=>a[4].length))>=90,(100*new Set(cons).size/cons.length).toFixed(0)+' % / '+EX.filter(a=>LEV.test(a[4])).length+' / Ø '+avg68(EX.map(a=>a[4].length)).toFixed(0));
// ===== 3) Szenario-Bau (Deutsch und Englisch) =====
const GER=/\b(und|der|die|das|nicht|werden|deine|dein|mit|auf|zum|zur)\b/;
let built=0,bad=[],devBad=0;
for(const r of ['Toplane','Jungle','Botlane','Support'])for(let p=1;p<=5;p++)for(const a of api.rankedBankPool(r,p)){
  const lu=api.genLineup(CH68[r],r),ctx={matchId:'t68'+built,lineup:lu,role:r,me:CH68[r],step:12};
  const sc=api.buildMv2Scenario({rbArch:a,rid:a[0]},ctx,p,p===1?'EVEN':'AHEAD');built++;
  const txt=sc.context+' '+sc.coachHint+sc.options.map(o=>o.label+(o.feedback||'')+(o.chain||[]).join('')).join('');
  if(/\{[A-Z_0-9]+\}/.test(txt)||sc.options.length!==3||sc.options.filter(o=>o.lpChange>0).length!==1||!sc.markers.some(m=>m.isPlayer)||!sc.mv2||!sc.mv2.ev||!sc.mv2.ev.ok||!sc.options.every(o=>o.ev&&(o.lpChange>0?!o.ev.death:o.ev.gold<0))||sc.mv2.ev.bad.death||!/^Minute \d+:\d{2}: Du bist /.test(sc.context))bad.push(a[0]);
  const L=sc.options.map(o=>o.label.slice(3).length),mu=avg68(L);if(Math.max(...L.map(l=>Math.abs(l-mu)))>20)devBad++;
}
check('Alle '+built+' Pool-Situationen (Bank und eigene) bauen als Ranked-Runde: 3 Optionen, genau eine richtige, Spieler-Marker, KDA-Ereignisse je Antwort (Fehler kosten Gold, Tod nur laut Text; Zeitablauf nie ein Tod), Kopfzeile, keine offenen Platzhalter',bad.length===0&&built>=200,bad.slice(0,5).join()+' ('+built+')');
check('Gerenderte Antwortlängen im Ranked-Bau: höchstens 3 % der Runden mit mehr als 20 Zeichen Abweichung (Namenslängen)',devBad/built<=0.03,devBad+' von '+built);
api.setLangGlobal('en');
{const lu=api.genLineup('Jinx','Botlane'),ctx={matchId:'t68en',lineup:lu,role:'Botlane',me:'Jinx',step:12};const a=api.RANKED_EXTRA.lane[2][1];
 const sc=api.buildMv2Scenario({rbArch:a,rid:a[0]},ctx,2,'AHEAD');const en=api.locSc(sc);const t=en.context+' '+en.coachHint+en.options.map(o=>o.label+(o.feedback||'')+(o.chain||[]).join(' ')).join(' ');
 check('Englisch: eine eigene Ranked-Situation erscheint vollständig übersetzt (Kopfzeile "Minute …: You are Jinx …", "enemy jungler", keine deutschen Reste, keine offenen Platzhalter)',/^Minute \d+:\d{2}: You are Jinx/.test(en.context)&&!GER.test(t)&&!/\{[A-Z_0-9]+\}/.test(t)&&en.options.length===3,en.context.slice(0,120));}
api.setLangGlobal('de');
// ===== 4) Anti-Repeat (Logik) =====
const dupAt=(arr)=>{const seen=new Set();for(let i=0;i<arr.length;i++){if(seen.has(arr[i]))return i;seen.add(arr[i])}return arr.length};
function sim(role,regime,matches){LS.clear();const ids={1:[],2:[],3:[],4:[],5:[]};
  for(let m=0;m<matches;m++)for(let p=1;p<=5;p++){const s=p===1?'EVEN':regime==='ahead'?'AHEAD':regime==='behind'?'BEHIND':regime==='even'?'EVEN':['AHEAD','EVEN','BEHIND'][Math.floor(Math.random()*3)];
    const t=api.pickRankedTemplate(role,p,s);ids[p].push(t.rid);api.SeenRanked.mark(role,p,t.rid)}
  return ids}
let worst=999,worstInfo='';
for(const r of ROLES68)for(const reg of ['ahead','behind','even','mixed']){const ids=sim(r,reg,15);for(let p=1;p<=5;p++){const d=dupAt(ids[p]);if(d<worst){worst=d;worstInfo=r+' '+reg+' Phase '+p}}}
check('Anti-Repeat: 15 aufeinanderfolgende Matches (75 Runden) je Rolle ohne doppelte Situation, bei jedem Spielverlauf (nur Vorsprung, nur Rückstand, nur Gleichstand, gemischt): frühestens Wiederholung nach '+worst+' Matches',worst>=15,worstInfo);
{const ids=sim('Toplane','ahead',60);const cons2=[1,2,3,4,5].every(p=>ids[p].every((x,i)=>i===0||x!==ids[p][i-1]));
 const pool=api.rankedCandidates('Toplane',3,'AHEAD').length;const firstDup=dupAt(ids[3]);
 check('Erschöpfung und Neustart: nach allen '+pool+' Situationen eines Pfads (Rolle, Phase) beginnt dieser Pfad von vorn, die zuletzt gespielte Situation kommt nie direkt wieder (60 Matches)',firstDup>=pool&&cons2&&firstDup<=pool+1,'erste Wiederholung bei '+firstDup+' von '+pool)}
{LS.clear();for(const id of ['a','b','c'])api.SeenRanked.mark('Jungle',2,id);const before=JSON.stringify(api.SeenRanked.get('Jungle',2));
 for(let i=0;i<40;i++){const t=api.pickRankedTemplate('Toplane',2,'AHEAD');api.SeenRanked.mark('Toplane',2,t.rid)}
 check('Pfade sind unabhängig: das Durchspielen von Toplane Phase 2 verändert den Verlauf von Jungle Phase 2 nicht; Speicher unter braingap_seen_ranked, Form { Rolle: { Phase: [Kennungen] } }',JSON.stringify(api.SeenRanked.get('Jungle',2))===before&&api.SEEN_RANKED_KEY==='braingap_seen_ranked'&&Array.isArray(JSON.parse(LS.getItem('braingap_seen_ranked')).Toplane['2']))}
{LS.clear();const t=api.pickRankedTemplate('Midlane',4,'EVEN');check('Ziehen allein markiert nichts als gesehen (nur beantwortete Runden zählen)',api.SeenRanked.get('Midlane',4).length===0&&!!t.rid);
 for(const bad of ['{kaputt','[1,2]','null','"x"','{"Midlane":5}','{"Midlane":{"4":"x"}}']){LS.setItem('braingap_seen_ranked',bad);let ok=true;try{const x=api.pickRankedTemplate('Midlane',4,'EVEN');api.SeenRanked.mark('Midlane',4,x.rid);ok=api.SeenRanked.get('Midlane',4).includes(x.rid)}catch(e){ok=false}if(!ok){check('Beschädigter Speicher ('+bad+') bringt nichts zum Absturz',false);break}}
 check('Beschädigter oder fremdartiger Speicherinhalt (6 Varianten) bringt nichts zum Absturz, die Ziehung funktioniert weiter',true)}
// ===== 5) Im Spiel (UI) =====
const rkBtn=(app,t)=>[...app.c.querySelectorAll('button')].find(b=>b.textContent.includes(t));
const freshRk=(role,champ,extra={})=>{seedSave(role,champ,extra);document.body.innerHTML='<div id="root"></div>';return mountEl(React.createElement(api.App))};
const curRk=app=>{const all=Object.values(api.DYN).filter(s=>s.mv2);for(let i=all.length-1;i>=0;i--)if(app.c.textContent.includes(all[i].context.slice(0,60)))return all[i];return null};
const toDash68=app=>{for(let k=0;k<6;k++){if([...app.c.querySelectorAll('button')].some(b=>b.textContent.includes('Ranked Match')&&!b.getAttribute('aria-label')))return true;const b=[...app.c.querySelectorAll('button')].find(b=>/Zurück zur Übersicht|Weiter|Zur Übersicht|Schließen/.test(b.textContent));if(!b)break;click(b);tick(400)}return false};
function playRk(app,role,champ,pat){
  const R={rids:[],ok:false};
  click([...app.c.querySelectorAll('button')].find(b=>b.textContent.includes('Ranked Match')&&!b.getAttribute('aria-label')));
  const dlg=app.c.querySelector('[role="dialog"]');if(!dlg){R.err='kein Dialog';return R}
  click([...dlg.querySelectorAll('button')].find(b=>b.textContent.includes('Match-Simulation')));click([...dlg.querySelectorAll('button')].find(b=>b.textContent.trim()===({Toplane:'Top',Jungle:'Jungle',Midlane:'Mid',Botlane:'Bot',Support:'Support'})[role]));click([...dlg.querySelectorAll('button')].find(b=>b.textContent.trim()==='Start'));
  click(rkBtn(app,'Annehmen'));click(rkBtn(app,'Bestätigen: '+champ));toPlan(app);click(planBtn(app,true));click(rkBtn(app,'Phase 1 starten'));
  for(let p=1;p<=5;p++){const sc=curRk(app);if(!sc){R.err='Phase '+p;return R}R.rids.push(sc._tpl.rid);const a=pat[p-1];
    if(a==='x'){click(app.c.querySelector('[aria-label="Zurück zum Hauptmenü"]'));click(rkBtn(app,'Ja, abbrechen'));R.aborted=true;return R}
    if(a==='t'){for(let k=0;k<400&&!document.querySelector('[data-feedback]');k++)tick(1000)}
    else{const idx=sc.options.findIndex(o=>a==='r'?o.lpChange>0:o.lpChange<0);click([...app.c.querySelectorAll('button[data-silent]')][idx]);tick(300)}
    click(document.querySelector('[data-feedback-next]'))}
  const c=app.c,b=c.querySelector('[data-grade]'),lp=c.querySelector('[data-end="lp"]');
  R.grade=b&&b.getAttribute('data-grade');R.lpTxt=lp&&lp.textContent;R.lp=lp?parseInt(lp.textContent.replace(/[^\d−-]/g,'').replace('−','-')):null;R.cap=(c.querySelector('[data-lp-grade]')||{}).textContent;R.capG=(c.querySelector('[data-lp-grade]')||{getAttribute(){return null}}).getAttribute('data-lp-grade');R.head=(c.textContent.match(/VICTORY|DEFEAT/)||[''])[0];R.ok=true;return R}
// 5a) zehn aufeinanderfolgende Ranked-Matches
{const app=freshRk('Toplane','Darius',{hearts:3});const pats=['rrrrr','rrrrr','rrrrr','rrrrr','rrrrr','wrrrr','rwrrr','rrwrr','rrrwr','rrrrw'];const R=[];
 for(const pt of pats){const r=playRk(app,'Toplane','Darius',pt);R.push(r);if(!r.ok||!toDash68(app))break}
 const per=[0,1,2,3,4].map(i=>R.map(r=>r.rids[i]));const dups=per.map(a=>a.length-new Set(a).size);const sv=JSON.parse(LS.getItem('braingap.v2')),seen=JSON.parse(LS.getItem('braingap_seen_ranked')||'{}');
 check('10 aufeinanderfolgende Ranked-Matches im Spiel (50 Runden, Darius, Top): '+R.filter(r=>r.ok).length+' gespielt, in keiner Phase eine doppelte Situation (Duplikate je Phase: '+dups.join('/')+')',R.length===10&&R.every(r=>r.ok)&&dups.every(d=>d===0),dups.join('/'));
 check('Verlauf gespeichert: braingap_seen_ranked enthält für Toplane in jeder Phase genau 10 gesehene Situationen',[1,2,3,4,5].every(p=>(seen.Toplane||{})[p]&&seen.Toplane[p].length===10),JSON.stringify(Object.values(seen.Toplane||{}).map(a=>a.length)));
 const mp=(sv.mastery.Darius||{}).mp,gains=sv.history.slice(0,10).map(h=>h.mp);
 check('MP im Ranked: 5 Matches mit Note S+ (50) und 5 mit Note S (45) ergeben genau 475 MP, jede Gutschrift liegt zwischen 25 und 50 (vorher 350 je Sieg: 3.500 MP)',mp===475&&gains.every(g=>g>=25&&g<=50),mp+' | '+gains.join(','));
 check('Alle zehn Matches gewonnen, die Noten S+ (5 mal) und S (5 mal) stimmen mit den richtigen Antworten überein',R.slice(0,5).every(r=>r.grade==='S+')&&R.slice(5).every(r=>r.grade==='S')&&R.every(r=>r.head==='VICTORY'),R.map(r=>r.grade).join(' '));
 app.unmount()}
// 5b) beantwortet, Zeitablauf, Abbruch
{const app=freshRk('Toplane','Darius',{hearts:3});LS.removeItem('braingap_seen_ranked');const r=playRk(app,'Toplane','Darius','rwtxx');const seen=JSON.parse(LS.getItem('braingap_seen_ranked')||'{}').Toplane||{};
 check('Nur beantwortete Runden zählen: Phase 1 (richtig) und 2 (falsch) sind gesehen, Phase 3 (Zeit abgelaufen) und 4 (Abbruch) und 5 (nie erreicht) nicht',r.aborted&&(seen[1]||[]).length===1&&(seen[2]||[]).length===1&&(seen[3]||[]).length===0&&(seen[4]||[]).length===0&&(seen[5]||[]).length===0,JSON.stringify(seen));
 app.unmount()}
// 5c) LP nach Note
const LPCASES=[['rrrrr','S+',24,26,'VICTORY'],['rrrrw','S',20,22,'VICTORY'],['rrrww','A',17,19,'VICTORY'],['rrrrt','A',17,19,'VICTORY'],['rrrtw','B',12,15,'VICTORY'],['rrwww','C',-14,-14,'DEFEAT'],['wwwww','D',-24,-20,'DEFEAT']];
const lpRes={};
for(const [pt,g,lo,hi,hd] of LPCASES){const app=freshRk('Toplane','Darius',{hearts:3});const r=playRk(app,'Toplane','Darius',pt);lpRes[pt]=r;
 check('LP nach Note, Match '+pt.toUpperCase()+': Note '+g+', '+r.lpTxt+' LP (erlaubt '+Math.min(lo,hi)+' bis '+Math.max(lo,hi)+'), '+hd+', Beschriftung "LP nach Note '+g+'"',r.ok&&r.grade===g&&r.lp>=Math.min(lo,hi)&&r.lp<=Math.max(lo,hi)&&r.head===hd&&r.capG===g&&r.cap==='LP nach Note '+g,JSON.stringify({g:r.grade,lp:r.lp,h:r.head,c:r.cap}));app.unmount()}
check('Die Staffelung steigt mit der Note: S+ > S > A > B beim Gewinn, und jede Note bringt klar mehr als die nächste',lpRes.rrrrr.lp>lpRes.rrrrw.lp&&lpRes.rrrrw.lp>lpRes.rrrww.lp&&lpRes.rrrww.lp>lpRes.rrrtw.lp&&lpRes.rrrrr.lp-lpRes.rrrtw.lp>=8,[lpRes.rrrrr.lp,lpRes.rrrrw.lp,lpRes.rrrww.lp,lpRes.rrrtw.lp].join(' > '));
// Ab Diamant
{const app=freshRk('Toplane','Darius',{hearts:3,rank:{step:24,lp:50}});const r=playRk(app,'Toplane','Darius','rrrww');
 check('Ab Diamant (Stufe 24) reichen 3 von 5 nicht: Note A, DEFEAT, der Verlust wird durch die Note gedämpft: '+r.lp+' LP (statt −14 bei 2/5 und −18 und mehr ohne Dämpfung)',r.ok&&r.grade==='A'&&r.head==='DEFEAT'&&r.lp===-10&&r.capG==='A',JSON.stringify({g:r.grade,lp:r.lp,h:r.head}));app.unmount()}
{const app=freshRk('Toplane','Darius',{hearts:3,rank:{step:24,lp:50}});const r=playRk(app,'Toplane','Darius','rrrrw');
 check('Ab Diamant bleibt 4 von 5 (Note S) ein Sieg mit +20 bis +22 LP',r.ok&&r.grade==='S'&&r.head==='VICTORY'&&r.lp>=20&&r.lp<=22,JSON.stringify({g:r.grade,lp:r.lp}));app.unmount()}
// ===== 6) scoreRun (Berechnung) =====
const SR=(c,n,mmr,step,o)=>api.scoreRun(c,n,mmr,{step,lp:30},o);
const T={lo:1230-100,mid:1230,hi:1230+100};   // MMR-Lücke -1, 0 und +1 (Rang 12/30)
const rg=(c,o,step=12)=>[T.lo,T.mid,T.hi].map(m=>SR(c,5,m,step,o).lp);
check('scoreRun: S+ 24 bis 26, S 20 bis 22, A 17 bis 19, B 12 bis 15 (über die ganze MMR-Spanne)',JSON.stringify(rg(5,{}))==='[24,25,26]'&&JSON.stringify(rg(4,{}))==='[20,21,22]'&&JSON.stringify(rg(3,{}))==='[17,18,19]'&&JSON.stringify(rg(3,{timeouts:1}))==='[12,14,15]'&&JSON.stringify(rg(4,{timeouts:1}))==='[17,18,19]',[rg(5,{}),rg(4,{}),rg(3,{}),rg(3,{timeouts:1})].map(x=>x.join('/')).join(' | '));
check('scoreRun Niederlagen: 2 von 5 gibt −14, 0 bis 1 von 5 gibt −20 bis −24; Ranked ab Diamant: 3 von 5 mit Note A gibt −10, mit Note B −12',rg(2,{}).every(x=>x===-14)&&rg(1,{}).every(x=>x<=-20&&x>=-24)&&rg(0,{}).every(x=>x<=-20&&x>=-24)&&SR(3,5,1230,24,{ranked:true}).lp===-10&&SR(3,5,1230,24,{ranked:true,timeouts:1}).lp===-12&&!SR(3,5,1230,24,{ranked:true}).win);
check('Der Diamant-Schwellenwert gilt nur für Ranked: Mastery, Daily und Übung bleiben bei 3 von 5 ein Sieg; unter Diamant (Stufe 23) ebenso',SR(3,5,1230,28,{}).win&&SR(3,5,1230,23,{ranked:true}).win&&SR(3,5,1230,24,{ranked:true}).win===false&&SR(4,5,1230,28,{ranked:true}).win&&api.HIGH_ELO_STEP===24&&api.WIN_NEED_HIGH===4);
check('Gedämpfte Niederlage ist spürbar kleiner als eine ungedämpfte (−10 gegen −14 und −20): die Note schützt den Rang',SR(3,5,1230,24,{ranked:true}).lp>SR(2,5,1230,24,{ranked:true}).lp&&SR(3,5,1230,24,{ranked:true}).lp>SR(0,5,1230,24,{ranked:true}).lp+8);
// ===== 7) MP-Inflation =====
check('Ranked-MP symbolisch: S+ 50, S 45, A 40, B 35, C 30, D 25 (alles zwischen 25 und 50), Mastery-Spitze unverändert bei 400 (350 plus 50 Bonus)',JSON.stringify(api.RANKED_MP)==='{"S+":50,"S":45,"A":40,"B":35,"C":30,"D":25}'&&Object.values(api.RANKED_MP).every(v=>v>=25&&v<=50)&&api.masteryGain(5,5)===350&&api.GRADE_MP_BONUS['S+']===50);
{let need7=0;for(let mp=0;mp<20000;mp+=10){if(api.masteryLevel(mp)>=7){need7=mp;break}}
 const rankedNeed=Math.ceil(need7/50),masteryNeed=Math.ceil(need7/400);
 check('Stufe 7 bleibt eine Langzeit-Auszeichnung: sie braucht '+need7+' MP, also mindestens '+rankedNeed+' perfekte Ranked-Matches (vorher 15 Matches à 350 MP) und etwa '+masteryNeed+' perfekte Mastery-Läufe',need7>=3000&&rankedNeed>=60&&masteryNeed>=8&&api.masteryLevel(15*50)<=3,'MP '+need7+' | 15 perfekte Ranked-Matches = 750 MP = Stufe '+api.masteryLevel(750))}
// ===== 8) Englisch im Endscreen =====
{const app=freshRk('Toplane','Darius',{hearts:3});const r=playRk(app,'Toplane','Darius','rrrrw');api.setLangGlobal('en');api.flushDom();
 const cap=(app.c.querySelector('[data-lp-grade]')||{}).textContent;
 check('Englisch (Sprachwechsel am Endscreen): Beschriftung "LP by grade S" unter dem LP-Zähler; Note und LP stimmen',r.ok&&cap==='LP by grade S'&&r.grade==='S'&&r.lp>=20&&r.lp<=22,String(cap));app.unmount();api.setLangGlobal('de')}
// ===== 9) Texte und Auslieferung =====
check('Sichtbare Texte nennen die neuen Zahlen (LP nach Note, 25 bis 50 MP, Diamant-Regel, Mastery bis 400 MP) und nicht mehr die alten ("5/5 +24 bis +28", "kein Mastery +350")',/S\+ \+24 bis \+26, S \+20 bis \+22, A \+17 bis \+19, B \+12 bis \+15/.test(SB68)&&/25 bis 50 MP/.test(SB68)&&/Ab Diamant brauchst du 4 von 5/.test(SB68)&&/5 von 5 richtig \+400 MP/.test(SB68)&&!/5\/5 \+24 bis \+28/.test(SB68)&&!/Sieg mit 4 bis 5 richtig \+300 bis \+350 MP/.test(SB68));
const swv=fs.readFileSync(DIST68+'/sw.js','utf8'),idx=fs.readFileSync(DIST68+'/index.html','utf8'),assets=fs.readdirSync(DIST68+'/assets').filter(f=>!/^emblem-/.test(f));
check('Auslieferung: sw.js VERSION = aktuelle Build-Version, Precache-Liste und index.html nennen genau die vier Hash-Dateien aus assets/ (mit der Schrift)',new RegExp("const VERSION = '"+BGV+"';").test(swv)&&assets.length===4&&assets.every(f=>swv.includes('assets/'+f)&&idx.includes('assets/'+f)));
const dataJs=fs.readFileSync(DIST68+'/assets/'+assets.find(f=>/^data\./.test(f)),'utf8');
check('Die Produktions-Daten enthalten die 45 neuen Ranked-Situationen (window.__RANKED_EXTRA) und die Datenschutzerklärung nennt braingap_seen_ranked',(dataJs.match(/R[LJS][1-5]0[1-3]/g)||[]).length>=45&&/window\.__RANKED_EXTRA=/.test(dataJs)&&/braingap_seen_ranked/.test(dataJs));
console.log(res.every(Boolean)?'\nALLE TESTS BESTANDEN':'\nTESTS FEHLGESCHLAGEN: '+res.filter(x=>!x).length);
