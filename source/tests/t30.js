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
window.scrollTo=()=>{};api.Sound&&(api.Sound.play=()=>{});
const $b=(root,t)=>[...root.querySelectorAll('button')].find(b=>b.textContent.includes(t));
const profile={name:'Tester',role:'Midlane',champion:'Lux',icon:29,status:'online',note:''};

const log0=()=>({plan:[],start:[]});
function mountPre(kind){const log=log0();const m=mountEl(React.createElement(api.PregameFlow,{profile,role:'Midlane',forceKind:kind,onCancel:()=>{},onPlan:ok=>log.plan.push(ok),onStart:x=>log.start.push(x)}));click($b(m.c,'Bestätigen: Lux'));return {m,log}}
function runPlan(kind,okClick){
  const {m,log}=mountPre(kind);toPlan(m);
  const root=m.c.querySelector('[data-plan-kind]');
  const red=[...m.c.querySelectorAll('[data-plan-team="red"] [data-champ]')].map(e=>e.getAttribute('data-champ')),blue=[...m.c.querySelectorAll('[data-plan-team="blue"] [data-champ]')].map(e=>e.getAttribute('data-champ'));
  const opts=[...m.c.querySelectorAll('button[data-arch]')],lu={blue:{},red:{}};api.ROLES_ORDER.forEach((r,i)=>{lu.blue[r]=blue[i];lu.red[r]=red[i]});
  const an=api.analyzeMatchup(lu),pos=opts.findIndex(o=>o.getAttribute('data-arch')===an.correct);
  const target=opts.find(o=>(o.getAttribute('data-arch')===an.correct)===okClick);const before=m.txt();click(target);
  const fbEl=m.c.querySelector('[data-plan-feedback]');
  return {m,log,root,red,blue,opts,an,pos,before,fbEl,fbText:fbEl?fbEl.textContent:'',lu};
}
// ===== Ladebildschirm: Draft-Analyse in 2 Schritten =====
{const {m,log}=mountPre('MIX');
 const t=m.txt();
 check('Ladebildschirm zeigt beide Teams (10 Champions) und das Draft-Analyse-Panel mit Schritt 1',!!m.c.querySelector('[data-draft-analysis]')&&/Schritt 1: Schadensprofil ermitteln/.test(t)&&[...m.c.querySelectorAll('[data-an="dmg"]')].length===3&&!m.c.querySelector('[data-an-step="2"]'));
 check('Schritt 1: genau die drei Auswahlfelder "⚔️ Reines AD (Physisch)", "🔮 Reines AP (Magisch)", "⚖️ Ausgeglichen (Mixed Damage)"',['⚔️ Reines AD (Physisch)','🔮 Reines AP (Magisch)','⚖️ Ausgeglichen (Mixed Damage)'].every(l=>[...m.c.querySelectorAll('[data-an="dmg"]')].some(b=>b.textContent.includes(l))));
 const next=m.c.querySelector('[data-to-plan]');
 check('"Weiter zum Gameplan" ist gesperrt, bis beide Schritte beantwortet sind',next.disabled&&/Analysiere zuerst/.test(next.textContent));
 click([...m.c.querySelectorAll('[data-an="dmg"]')].find(b=>b.getAttribute('data-an-key')==='AD'));
 const fb1=m.c.querySelector('[data-an-feedback="dmg"]');
 check('Schritt 1 falsch (Reines AD bei Mixed-Draft): sofortige Erklärung "Falsch: … Richtig wäre Mixed Damage." und alle Felder gesperrt',!!fb1&&fb1.getAttribute('data-an-ok')==='false'&&/^Falsch: .+ Richtig wäre Mixed Damage\.$/.test(fb1.textContent)&&[...m.c.querySelectorAll('[data-an="dmg"]')].every(b=>b.disabled));
 check('Schritt 2 erscheint erst nach Schritt 1 mit drei Auswahlfeldern "💥 Hard Engage / Wombo Combo", "🏹 Poke / Siege / Pick", "🗡️ Splitpush / Side-Lane-Druck"',/Schritt 2: Primäre gegnerische Win Condition bestimmen/.test(m.txt())&&['💥 Hard Engage / Wombo Combo','🏹 Poke / Siege / Pick','🗡️ Splitpush / Side-Lane-Druck'].every(l=>[...m.c.querySelectorAll('[data-an="style"]')].some(b=>b.textContent.includes(l))));
 check('Weiter bleibt gesperrt, solange Schritt 2 offen ist',m.c.querySelector('[data-to-plan]').disabled);
 click(m.c.querySelector('[data-an="style"]'));
 const fb2=m.c.querySelector('[data-an-feedback="style"]');
 check('Schritt 2 liefert Rückmeldung mit Champion-Namen ("Richtig: …" oder "Falsch: … Richtig wäre …")',!!fb2&&/^(Richtig: .+|Falsch: .+ Richtig wäre .+\.)$/.test(fb2.textContent)&&fb2.textContent.length>40,fb2&&fb2.textContent);
 check('Nach beiden Schritten ist "Weiter zum Gameplan ➔" frei',!m.c.querySelector('[data-to-plan]').disabled&&/Weiter zum Gameplan/.test(m.c.querySelector('[data-to-plan]').textContent));
 click(m.c.querySelector('[data-to-plan]'));check('Danach folgt die Taktik-Frage',!!m.c.querySelector('[data-plan-kind]'));m.unmount();}
{const {m}=mountPre('MIX');click([...m.c.querySelectorAll('[data-an="dmg"]')].find(b=>b.getAttribute('data-an-key')==='MIX'));
 const f=m.c.querySelector('[data-an-feedback="dmg"]');check('Schritt 1 richtig (Mixed Damage): "Richtig: …" mit grüner Rückmeldung',f.getAttribute('data-an-ok')==='true'&&/^Richtig: /.test(f.textContent));m.unmount();}
{const {m}=mountPre('AD');click([...m.c.querySelectorAll('[data-an="dmg"]')].find(b=>b.getAttribute('data-an-key')==='AP'));
 check('Full-AD-Draft, Reines AP gewählt: Erklärung nennt Reines AD als richtig',/Richtig wäre Reines AD\./.test(m.c.querySelector('[data-an-feedback="dmg"]').textContent));m.unmount();}
// ===== Taktik-Frage =====
for(const kind of ['AP','AD','MIX']){
  let r=runPlan(kind,true);const qEl=r.m.c.querySelector('[data-plan-question]');
  check(kind+': Plan-Screen: Thema "Draft-Analyse" und exakter, spoilerfreier Fragetext',r.root.getAttribute('data-plan-kind')===kind&&qEl.textContent.includes('Analysiere den gegnerischen Draft: Welche defensive Priorität und Spielausrichtung erfordert diese Aufstellung von deinem Team?')&&!/\bAD\b|\bAP\b|physisch|magisch|Engage|Poke|Splitpush|Wombo/i.test(qEl.textContent.replace('Draft-Analyse','')));
  check(kind+': 3 Optionen (A, B, C), genau eine ist die richtige, gleich lang (≤ 8 %)',r.opts.length===3&&r.opts.filter(o=>o.getAttribute('data-arch')===r.an.correct).length===1&&['A','B','C'].every((l,i)=>r.opts[i].textContent.startsWith(l))&&(()=>{const L=r.opts.map(o=>o.querySelector('[data-arch-text]').textContent.length);return (Math.max(...L)-Math.min(...L))/Math.max(...L)<=0.08})());
  check(kind+': richtig -> onPlan(true) genau einmal, "Gameplan verstanden! +50 Taktik-XP", Erklärung nennt Champions',r.log.plan.length===1&&r.log.plan[0]===true&&/Gameplan verstanden! \+50 Taktik-XP/.test(r.fbText)&&/Richtig gedacht!/.test(r.fbText)&&r.an.profile.groups[r.an.style].some(c=>r.fbText.includes(c)));
  check(kind+': nach der Antwort sind alle Optionen gesperrt, "Phase 1 starten" liefert planOk=true und das Ergebnis der Analyse',r.opts.every(o=>o.disabled)&&(click($b(r.m.c,'Phase 1 starten')),r.log.start.length===1&&r.log.start[0].planOk===true&&typeof r.log.start[0].analysis.dmg==='boolean'&&typeof r.log.start[0].analysis.style==='boolean'));
  r.m.unmount();
  r=runPlan(kind,false);
  check(kind+': falsch -> onPlan(false), "Nicht ganz." mit Fehler-Erklärung, die den falschen Teil benennt, und "Richtig wäre gewesen:"',r.log.plan.length===1&&r.log.plan[0]===false&&/Nicht ganz\./.test(r.fbText)&&/Fehler! /.test(r.fbText)&&/Richtig wäre gewesen:/.test(r.fbText)&&(/Der gegnerische Schaden ist/.test(r.fbText)||/Die Gegner setzen auf/.test(r.fbText)));
  check(kind+': falsch -> "Phase 1 starten" liefert planOk=false (kein XP)',(click($b(r.m.c,'Phase 1 starten')),r.log.start.length===1&&r.log.start[0].planOk===false));
  r.m.unmount();
}
for(const kind of ['AP','AD','MIX']){const posSet=new Set();for(let i=0;i<30;i++){const r=runPlan(kind,true);posSet.add(r.pos);r.m.unmount()}
  check(kind+': richtige Antwort steht nicht immer an derselben Stelle (30 Matches: '+posSet.size+' Positionen)',posSet.size>=2)}
{const r=runPlan('AP',true);const anc=[];for(let e=r.root;e&&e.id!=='root';e=e.parentElement)anc.push(e);
 check('Plan-Screen: normaler Fluss (kein absolutes Overlay), Optionen mit Umbruch',!anc.some(e=>/(^|\s)absolute(\s|$)/.test(e.className||''))&&r.opts.every(o=>/leading-snug/.test(o.className)));
 check('Plan-Screen: beide Teams (je 5 Champions) sichtbar',r.red.length===5&&r.blue.length===5);r.m.unmount();}
console.log(res.every(Boolean)?'\nALLE TESTS BESTANDEN':'\nTESTS FEHLGESCHLAGEN: '+res.filter(x=>!x).length);
