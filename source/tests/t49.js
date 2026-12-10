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
window.scrollTo=()=>{};window.HTMLElement.prototype.scrollIntoView=()=>{};
const DEW=/[äöüÄÖÜß]|\b(erledigt|Stufe|Niederlagen|Freunde|Anfragen|abgeschlossen|offen|Minuten|Sekunden|Beschwörer|Spieler|heute|Herz|Herzen|Rang|wurde|wurden|einen|eine|einem|einer|vom|zum|zur|beim|durch|über|nach|vor|aus|bei|auch|sich|dass|wenn|weil|denn|damit|dann|schon|sehr|mehr|euch|uns|wir|kannst|hast|bist|musst|Gegnern|Spielern|Fragen|Antwort|Auswahl|Karte|Leben|Tage|Tag|gewonnen|verloren|Sieg|bereit|fertig|gesichert|Liga|Rangliste|Einstellungen|Profil|und|der|das|nicht|mit|für|von|zu|ist|im|auf|dein|deine|du|ihr|euer|Gegner|Spiel|Runde|Phase|Frage|Zurück|Weiter|wird|werden|sind|kein|keine|haben|dich|Welle|Turm|oder|aber|nur|noch|alle|jetzt)\b/;
const left=root=>{const o=new Set();const w=document.createTreeWalker(root,5);let n=w.currentNode;while(n){if(n.nodeType===3){const t=n.nodeValue.trim();if(t&&DEW.test(t))o.add(t.slice(0,80))}else if(n.getAttribute){for(const a of['aria-label','title','placeholder']){const v=n.getAttribute(a);if(v&&DEW.test(v))o.add('['+a+'] '+v.slice(0,70))}}n=w.nextNode()}return [...o]};
const rep=(name,root)=>{api.flushDom();const l=left(root);console.log((l.length?'  REST ':'  ok   ')+name+(l.length?' ('+l.length+'): '+l.slice(0,6).join(' | '):''));return l.length};
api.setLangGlobal('en');
let miss=0;
const ids=['top_smaragd_01','jng_dia_01','mid_master_05'].filter(i=>{try{return !!api.getScenario(i)}catch(e){return false}});
for(const id of ids){
  const m=mount(id);miss+=rep('Szenario '+id,m.c);
  const sc=m.sc;
  check('EN: Kontext und alle drei Optionen sind englisch ('+id+')',!DEW.test(m.c.textContent.replace(/Taktik|Glossar/g,'')),m.c.textContent.slice(0,120));
  const bad=sc.options.findIndex(o=>o.lpChange<0);
  const btns=[...m.c.querySelectorAll('button')].filter(b=>/^[ABC]/.test(b.textContent.trim()));
  if(btns[bad]){click(btns[bad]);miss+=rep('Feedback (falsch) '+id,document.body);
    check('EN: Feedback-Pop-up zeigt PUNISHED und Direct consequence ('+id+')',/PUNISHED/.test(document.body.textContent)&&/Direct consequence/.test(document.body.textContent));}
  m.root.unmount();document.body.innerHTML='<div id="root"></div>';
}
// Glossar-Pop-up
const g=mount('top_smaragd_01');const term=[...g.c.querySelectorAll('[data-gloss],button')].find(b=>/Freeze|Crash|Slow Push|Prio/i.test(b.textContent)&&b.textContent.length<20);
if(term){click(term);miss+=rep('Glossar-Pop-up',document.body)}
console.log('Bereiche mit deutschen Resten:',miss);
console.log(res.every(Boolean)?'\nALLE TESTS BESTANDEN':'\nTESTS FEHLGESCHLAGEN: '+res.filter(x=>!x).length);
