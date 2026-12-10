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

function masteryFlow(root){const B=t=>[...root.querySelectorAll('button')].find(b=>b.textContent.includes(t));const a=B('Annehmen');if(!a)return;click(a);click(B('Bestätigen'));click(root.querySelector('[data-start-mastery]'));tickSec(3);}
clock.setSystemTime(new Date('2026-10-12T10:00:00Z'));
window.scrollTo=()=>{};window.HTMLElement.prototype.scrollIntoView=()=>{};api.Sound&&(api.Sound.play=()=>{});
const $b=(root,t)=>[...root.querySelectorAll('button')].find(b=>b.textContent.includes(t));
const norm=n=>n.toLowerCase().replace(/[^a-z]/g,'');
const ROLESX=['Toplane','Jungle','Midlane','Botlane','Support'];
const ALL=ROLESX.flatMap(r=>Object.keys(api.ROLE_POOL[r]).map(n=>({n,r})));
const CORE=api.MASTERY_TILES.map(t=>t[0]);
const OLD=['Gwen','Malphite','Ornn','Renekton','Darius','Fiora','Jax','Camille','Sion','Aatrox','Gnar','Garen','Sett'];
const NEWTOP=Object.keys(api.ROLE_POOL.Toplane).filter(n=>!OLD.includes(n));
// ===== Spielbarkeit (Daten) =====
const bad=[];let min=999;
for(const {n,r} of ALL){const s=api.masteryScenarios(n,r);min=Math.min(min,s.length);if(s.length<5||s.some(x=>norm(x.champion)!==norm(n)))bad.push(n)}
check('Alle 155 Pool-Champions (inkl. 26 Toplaner, 22 Jungler und 22 Midlaner) haben spielbare Mastery-Szenarien mit festem Protagonisten (mindestens 5)',bad.length===0&&min>=5,'min '+min+' '+bad.join(','));
// ===== Auswahl (Oberfläche) =====
let champ='',role='';
const Host=()=>{const [c,setC]=React.useState('');const [r,setR]=React.useState('');champ=c;role=r;return React.createElement(api.MainPicker,{role:r,champion:c,onRole:x=>setR(x),onChampion:x=>setC(x),mastery:{}})};
const m=mountEl(React.createElement(Host));
click($b(m.c,'Champion wählen'));
const tiles=()=>[...m.c.querySelectorAll('[data-champ]')];
const grid=m.c.querySelector('[data-champ-grid]');
const cnt=()=>m.c.querySelectorAll('[data-champ-grid] [data-champ]').length;
const names=()=>[...m.c.querySelectorAll('[data-champ-grid] [data-champ]')].map(b=>b.getAttribute('data-champ'));
const q=v=>{const i=m.c.querySelector('#champ');act(()=>{Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype,'value').set.call(i,v);i.dispatchEvent(new window.Event('input',{bubbles:true}))})};
check('Ein einziges gemeinsames Raster: alle 155 Champions, jeder Pool-Champion genau einmal',!!grid&&m.c.querySelectorAll('[data-champ-grid]').length===1&&cnt()===155&&ALL.every(({n})=>grid.querySelectorAll('[data-champ="'+n.replace(/"/g,'\\"')+'"]').length===1),String(cnt()));
check('Keine Zweiteilung mehr: kein "Weitere Champions", kein "Kern-Champions", keine Zusatz-Gruppe',!/Weitere Champions|Kern-Champions|More champions/.test(m.c.textContent)&&!m.c.querySelector('[data-champ-extra]')&&!m.c.querySelector('[aria-label="Kern-Champions"]')&&!m.c.querySelector('[aria-label="Weitere Champions"]'));
check('Keine verschachtelte Scroll-Falle: im Panel gibt es keinen vertikal scrollenden Container und keine feste Höhe (ein einziger Scrollfluss)',![...m.c.querySelectorAll('#champ-panel, #champ-panel *')].some(e=>/overflow-y-(auto|scroll)|(^|\s)max-h-|(^|\s)h-\[\d+/.test(String(e.className))&&e.id!=='champ-panel'||(e.style&&/overflow-y|max-height/.test(e.getAttribute('style')||''))));
const tl=[...grid.querySelectorAll('[data-champ]')];
check('Alle 155 Kacheln sehen gleich aus: gleiche Klassen, Porträt (w-12), Name, Klasse als Untertitel, content-visibility, Touch-Höhe mindestens 72 px',new Set(tl.map(b=>b.className)).size===1&&tl.every(b=>!!b.querySelector('span.w-12.h-12')&&b.querySelectorAll('span.truncate').length===2&&b.querySelectorAll('span.truncate')[1].textContent.length>2&&/content-visibility: ?auto/.test(b.getAttribute('style')||''))&&/min-h-\[72px\]/.test(tl[0].className));
check('Performance: Porträts mit loading=lazy',[...grid.querySelectorAll('img')].length>=155&&[...grid.querySelectorAll('img')].every(i=>i.getAttribute('loading')==='lazy'));
check('Touch-Ziele mindestens 42 px: Rollen-Tabs, Suchfeld und Kacheln',[...m.c.querySelectorAll('[role="tab"]')].every(b=>/min-h-\[42px\]/.test(b.className))&&/min-h-\[42px\]/.test(m.c.querySelector('#champ').className)&&/min-h-\[72px\]/.test(tl[0].className));
// Live-Suche steuert das ganze Raster
q('TF');check('Live-Suche "TF" (Alias) filtert das ganze Raster auf Twisted Fate',cnt()===1&&names()[0]==='Twisted Fate',names().join());
q('MF');check('Live-Suche "MF" (Alias) findet Miss Fortune (Bot)',cnt()===1&&names()[0]==='Miss Fortune',names().join());
q('Asol');check('Live-Suche "Asol" findet Aurelion Sol',cnt()===1&&names()[0]==='Aurelion Sol',names().join());
q('sante');check('Live-Suche "sante" findet K\'Sante (ohne Apostroph)',cnt()===1&&names()[0]==="K'Sante");
q('nunu');check('Live-Suche "nunu" findet Nunu & Willump',cnt()===1&&names()[0]==='Nunu & Willump');
q('xyzxyz');check('Kein Treffer: Hinweis und leeres Raster, Eingabe wird als freier Champion genutzt',cnt()===0&&!!m.c.querySelector('[data-champ-empty]')&&champ==='xyzxyz');
q('');check('Leeres Suchfeld zeigt wieder alle 155 Champions',cnt()===155&&!m.c.querySelector('[data-champ-empty]'));
const tab=n=>[...m.c.querySelectorAll('[role="tab"]')].find(b=>b.textContent.includes(n));
click(tab('Top'));
const ex=()=>[...m.c.querySelectorAll('[data-champ-grid] [data-champ]')].map(b=>b.getAttribute('data-champ'));
check('Rollenfilter "Top" filtert das Gesamtraster: genau die 39 Toplaner (inkl. der 26 neuen), keine anderen Rollen',ex().length===39&&NEWTOP.every(n=>ex().includes(n))&&['Jax','Aatrox','Darius'].every(n=>ex().includes(n))&&!ex().includes('Lux')&&!ex().includes('Thresh'),String(ex().length));
check('Suche und Rollenfilter wirken zusammen: "TF" findet unter "Top" nichts, unter "Alle" Twisted Fate',(()=>{q('TF');const a=cnt();click(tab('Alle'));const b=cnt();const nm=names()[0];q('');click(tab('Top'));return a===0&&b===1&&nm==='Twisted Fate'})());
check('Kacheln zeigen die Klasse als Untertitel (z. B. K\'Sante: Tank, Yorick: Specialist)',m.c.querySelector('[data-champ="K\'Sante"]').textContent.includes('Tank')&&m.c.querySelector('[data-champ="Yorick"]').textContent.includes('Specialist'));
click(m.c.querySelector('[data-champ="K\'Sante"]'));
check('Klick auf K\'Sante wählt Champion UND Rolle Toplane und klappt die Auswahl zu',champ==="K'Sante"&&role==='Toplane'&&!m.c.querySelector('#champ-panel'),champ+'/'+role);
check('Das Banner zeigt K\'Sante mit Stufe und MP, und für das Szenario-Set die adaptive Vorlage',/K'Sante/.test(m.c.textContent)&&/Stufe 1/.test(m.c.textContent));
// ===== Strikte Rollenfilterung (Absicherung gegen den gemeldeten Filter-Bug) =====
click($b(m.c,'Champion wechseln'));
const TABS={Alle:[155,null],Top:[39,'Toplane'],Jungle:[32,'Jungle'],Mid:[37,'Midlane'],Bot:[23,'Botlane'],Support:[24,'Support']};
const tilesNow=()=>[...m.c.querySelectorAll('[data-champ-grid] [data-champ]')];
let strictOk=true,strictInfo=[];
for(const [lab,[cnt,rk]] of Object.entries(TABS)){
  click(tab(lab));
  const tl=tilesNow();
  const rolesOk=rk===null?new Set(tl.map(b=>b.getAttribute('data-champ-role'))).size===5:tl.every(b=>b.getAttribute('data-champ-role')===rk);
  const act=[...m.c.querySelectorAll('[role="tab"][aria-selected="true"]')];
  const ok=tl.length===cnt&&rolesOk&&act.length===1&&act[0].textContent.includes(lab)&&m.c.querySelector('[data-champ-grid]').getAttribute('data-champ-count')===String(cnt);
  if(!ok){strictOk=false;strictInfo.push(lab+':'+tl.length)}
}
check('Strikte Trefferzahl pro Tab: Alle 155, Top 39, Jungle 32, Mid 37, Bot 23, Support 24, jede Kachel gehört zur Rolle, genau ein Tab aktiv',strictOk,strictInfo.join(' '));
click(tab('Jungle'));
const inDom=n=>!!m.c.querySelector('[data-champ-grid] [data-champ="'+n+'"]');
check('Tab "Jungle": Lee Sin und Jarvan IV sichtbar, Nautilus, Ahri und Jinx nicht im DOM (und nicht per display:none versteckt)',inDom('Lee Sin')&&inDom('Jarvan IV')&&!inDom('Nautilus')&&!inDom('Ahri')&&!inDom('Jinx')&&window.getComputedStyle(m.c.querySelector('[data-champ="Lee Sin"]')).display!=='none');
click(tab('Support'));
check('Tab "Support": Nautilus ist da (hier gehört er hin), Lee Sin, Ahri und Jinx nicht',inDom('Nautilus')&&!inDom('Lee Sin')&&!inDom('Ahri')&&!inDom('Jinx'));
click(tab('Jungle'));
q('nau');check('Suche innerhalb des aktiven Tabs: "nau" unter Jungle findet nichts (Nautilus gehört nicht dazu)',names().length===0&&!inDom('Nautilus'),names().join());
q('vi');check('Suche "vi" unter Jungle zeigt nur Jungler (Vi, Viego …), keine anderen Rollen',names().includes('Vi')&&names().includes('Viego')&&tilesNow().every(b=>b.getAttribute('data-champ-role')==='Jungle'));
q('');check('Geleertes Suchfeld: der Tab "Jungle" bleibt aktiv und gefiltert (wieder 32)',names().length===32&&[...m.c.querySelectorAll('[role="tab"][aria-selected="true"]')].length===1&&tab('Jungle').getAttribute('aria-selected')==='true'&&!inDom('Nautilus'));
click(tab('Support'));q('nau');check('Suche "nau" unter Support findet Nautilus',names().length===1&&names()[0]==='Nautilus');q('');
click(tab('Mid'));
const onC=tab('Mid').className,offC=tab('Jungle').className;
check('Visuelles Feedback: der aktive Tab hat Gold-Füllung, hellen Rand, Glow und Ring; inaktive Tabs nicht',/bg-\[#C89B3C\]/.test(onC)&&/ring-2/.test(onC)&&/shadow-\[0_0_12px/.test(onC)&&/border-\[#F0E6D2\]/.test(onC)&&!/bg-\[#C89B3C\]/.test(offC)&&!/ring-2/.test(offC)&&tab('Mid').getAttribute('data-active')==='true'&&tab('Jungle').getAttribute('data-active')==='false');
check('Alle 6 Tabs sichtbar ohne horizontalen Scroll-Streifen (umbrechend), mit Trefferzähler im Tab und Statuszeile',!/overflow-x-auto/.test(m.c.querySelector('[data-champ-tabs]').className)&&/flex-wrap/.test(m.c.querySelector('[data-champ-tabs]').className)&&/Mid\s*37/.test(tab('Mid').textContent)&&/Mid\s*·\s*37\s*Champions/.test(m.c.querySelector('[data-champ-filter-status]').textContent),m.c.querySelector('[data-champ-filter-status]').textContent);
check('Nur eine Rollen-Reihe: für einen Pool-Champion (Nautilus) erscheint keine zweite Rollen-Chip-Reihe, die mit dem Filter verwechselt werden könnte',(()=>{const i=m.c.querySelector('#champ');act(()=>{Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype,'value').set.call(i,'Nautilus');i.dispatchEvent(new window.Event('input',{bubbles:true}))});return role==='Support'&&!m.c.querySelector('[data-own-role]')})());
check('Eigener Champion (Ekko) bekommt die Rollen-Chips "Rolle für eigenen Champion"',(()=>{const i=m.c.querySelector('#champ');act(()=>{Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype,'value').set.call(i,'Ekko');i.dispatchEvent(new window.Event('input',{bubbles:true}))});return !!m.c.querySelector('[data-own-role]')&&/Rolle für eigenen Champion/.test(m.c.textContent)})());
q('');click(tab('Top'));
console.log('DBG offen vor Schließen:',!!m.c.querySelector('#champ-panel'),'Buttons:',[...m.c.querySelectorAll('button')].filter(b=>/Champion|Schließen/.test(b.textContent)).map(b=>b.textContent).slice(0,4).join('|'));
click($b(m.c,'Schließen'));
console.log('DBG nach Schließen:',!!m.c.querySelector('#champ-panel'),[...m.c.querySelectorAll('button')].filter(b=>/Champion wechseln|Champion wählen/.test(b.textContent)).map(b=>b.textContent).join('|'));
// Eingabe
click($b(m.c,'Champion wechseln'));
console.log('DBG nach Öffnen:',!!m.c.querySelector('#champ-panel'));
const inp=m.c.querySelector('#champ');
const setv=v=>act(()=>{Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype,'value').set.call(inp,v);inp.dispatchEvent(new window.Event('input',{bubbles:true}))});
setv('Dr. Mundo');
check('Eingabe "Dr. Mundo" setzt die Rolle automatisch auf Toplane (vorher blieb sie leer oder falsch)',champ==='Dr. Mundo'&&role==='Toplane',champ+'/'+role);
setv('Tryndamere');check('Eingabe "Tryndamere": Rolle Toplane',role==='Toplane');
setv('Lux');check('Eingabe eines Mid-Pool-Champions ("Lux") setzt Mid',role==='Midlane');
setv('Jax');check('Kern-Champions verhalten sich wie zuvor (Jax: Toplane)',role==='Toplane');
const dl=[...m.c.querySelectorAll('#champ-names option')].map(o=>o.getAttribute('value'));
check('Vorschlagsliste (datalist) enthält die neuen Champions, ohne Dopplung',['K\'Sante','Illaoi','Dr. Mundo',"Cho'Gath",'Yorick','Volibear'].every(n=>dl.includes(n))&&new Set(dl).size===dl.length&&ALL.every(({n})=>dl.includes(n)),String(dl.length));
// ===== Voller Mastery-Lauf mit einem neuen Toplaner =====
document.body.innerHTML='<div id="root"></div>';
const seed=(c,r)=>{LS.clear();LS.setItem('braingap.v2',JSON.stringify({rank:{step:12,lp:30},history:[],hearts:0,profile:{name:'Tester',role:r,champion:c,status:'online',note:'',startStep:12,hiddenMmr:1250,winStreak:0,icon:29},mastery:{},xp:0,placement:{played:0,wins:0,done:true},vip:false}))};
for(const [c,r] of [["K'Sante",'Toplane'],['Dr. Mundo','Toplane'],["Cho'Gath",'Toplane']]){
  seed(c,r);const app=mountEl(React.createElement(api.App));
  const tl=[...app.c.querySelectorAll('button')].find(b=>b.textContent.includes('Champion Mastery Modus')&&!b.getAttribute('aria-label'));click(tl);
  const rc=app.c.querySelector('[data-ready-modal]');
  const ok1=!!rc&&/Champion Mastery · Top/.test(rc.querySelector('[data-ready-label]').textContent);
  click($b(app.c,'Annehmen'));
  const ok2=app.c.querySelectorAll('[data-pick]').length===1&&norm(app.c.querySelector('[data-pick]').getAttribute('data-pick'))===norm(c);
  click($b(app.c,'Bestätigen: '+c));
  const ok3=app.c.querySelectorAll('[data-lineup]').length===10&&new RegExp(c.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).test(app.c.querySelector('[data-matchup]').textContent);
  click(app.c.querySelector('[data-start-mastery]'));tickSec(4);
  const ok4=app.c.querySelectorAll('button[data-silent]').length===3&&!app.c.querySelector('[data-countdown]');
  const prot=new RegExp(c.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'));
  const ok5=prot.test(app.c.textContent);
  check('Mastery-Lauf mit '+c+': Ready Check, Champion-Auswahl (nur '+c+'), Ladebildschirm mit Matchup, Countdown und erstes Szenario mit '+c+' als Protagonist',ok1&&ok2&&ok3&&ok4&&ok5,[ok1,ok2,ok3,ok4,ok5].join(','));
  app.unmount();document.body.innerHTML='<div id="root"></div>';
}
// ===== Englisch =====
api.setLangGlobal('en');
const m2=mountEl(React.createElement(Host));api.flushDom();click($b(m2.c,'Choose champion'));api.flushDom();
check('Englisch: Raster ohne Lücke, Suchfeld-Label "Search or type a champion", kein "More champions"',/Search or type a champion/.test(m2.c.textContent)&&!/More champions/.test(m2.c.textContent)&&!!m2.c.querySelector('[data-champ-grid] [data-champ="Illaoi"]'));
api.setLangGlobal('de');
console.log(res.every(Boolean)?'\nALLE TESTS BESTANDEN':'\nTESTS FEHLGESCHLAGEN: '+res.filter(x=>!x).length);
