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
const ms=f=>{const t=process.hrtime.bigint();f();return Number(process.hrtime.bigint()-t)/1e6};
const $b=(root,t)=>[...root.querySelectorAll('button')].find(b=>b.textContent.includes(t));
const norm=n=>n.toLowerCase().replace(/[^a-z]/g,'');
const esc=n=>n.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const ROLESX=['Toplane','Jungle','Midlane','Botlane','Support'];
const ALL=ROLESX.flatMap(r=>Object.keys(api.ROLE_POOL[r]).map(n=>({n,r})));
const JG=Object.keys(api.ROLE_POOL.Jungle);
const B5=['Kennen','Olaf','Gragas','Tahm Kench','Ambessa',"Bel'Veth",'Briar','Maokai','Ekko','Akshan','Aurora','Heimerdinger','Mel','Yunara','Brand','Zilean'];
const OLDJ=['Evelynn','Sejuani','Amumu','Lee Sin','Nocturne','Elise','Viego','Kayn','Warwick','Zac'];
const WANT=['Elise','Evelynn','Fiddlesticks','Graves','Hecarim','Ivern','Jarvan IV','Karthus','Kayn',"Kha'Zix",'Kindred','Lee Sin','Lillia','Master Yi','Nidalee','Nocturne','Nunu & Willump','Rammus',"Rek'Sai",'Rengar','Sejuani','Shaco','Shyvana','Skarner','Taliyah','Udyr','Vi','Viego','Warwick','Xin Zhao','Zac'];
const NEWJ=JG.filter(n=>!OLDJ.includes(n)&&!B5.includes(n));
// ===== Vollständigkeit =====
check('Bestand: die 10 bisherigen Jungler bleiben im Pool',OLDJ.every(n=>JG.includes(n)));
check('Alle 31 genannten Jungler sind im Pool (Elise bis Zac, inkl. Jarvan IV, Master Yi, Xin Zhao, Fiddlesticks, Nunu & Willump)',WANT.every(n=>JG.includes(n)),WANT.filter(n=>!JG.includes(n)).join(','));
check('Batch 2: 22 neue Jungler, Jungle-Pool jetzt 36 (31 genannte plus Amumu), Gesamtpool 171, keine Dopplung',NEWJ.length===22&&JG.length===36&&ALL.length===171&&new Set(JG.map(norm)).size===36&&new Set(ALL.map(x=>norm(x.n))).size===171,NEWJ.length+'/'+JG.length+'/'+ALL.length);
check('Kein Jungler steht zusätzlich in einer anderen Rolle',(()=>{const o=['Toplane','Midlane','Botlane','Support'].flatMap(r=>Object.keys(api.ROLE_POOL[r]).map(norm));return JG.every(n=>!o.includes(norm(n)))})());
const CLS=new Set(['Assassin','Diver','Vanguard','Skirmisher','Specialist','Juggernaut','Bruiser']);
check('Alle 36 Jungler haben einen Steckbrief (Klasse, Power-Spikes, Identität & Win-Condition, Counter-Tipp)',JG.every(n=>{const p=api.CHAMP_PROFILE[norm(n)];return p&&p.length===4&&CLS.has(p[0])&&p.slice(1).every(x=>x.length>20&&x.length<150)}),JG.filter(n=>!api.CHAMP_PROFILE[norm(n)]).join(','));
check('Alle 36 Jungler haben Info-Karten (3 Traits, ein Satz); insgesamt 171',JG.every(n=>{const e=api.CHAMP_INFO[n];return e&&e.length===4&&e.slice(0,3).every(Boolean)&&e[3].length>20})&&Object.keys(api.CHAMP_INFO).length===171,String(Object.keys(api.CHAMP_INFO).length));
check('Spieldaten explizit (Schadensart, Stil, Tags): Kha\'Zix AD, Karthus AP, Rammus gemischt, Master Yi Splitpush',NEWJ.every(n=>['AD','AP','MIX'].includes(api.dmgOf(n,'Jungle'))&&api.champTags(n,'Jungle').length>=1)&&api.dmgOf("Kha'Zix",'Jungle')==='AD'&&api.dmgOf('Karthus','Jungle')==='AP'&&api.dmgOf('Rammus','Jungle')==='MIX'&&api.styleOf('Master Yi','Jungle')==='SPLIT');
check('Harter CC: Vi, Rammus, Skarner, Jarvan IV, Xin Zhao ja; Graves, Master Yi, Karthus nein',['Vi','Rammus','Skarner','Jarvan IV','Xin Zhao'].every(n=>api.isHardCc(n))&&!api.isHardCc('Graves')&&!api.isHardCc('Master Yi')&&!api.isHardCc('Karthus'));
check('Porträt-IDs: JarvanIV, MasterYi, XinZhao, Fiddlesticks, Nunu, Khazix, RekSai, Kindred',[['Jarvan IV','JarvanIV'],['Master Yi','MasterYi'],['Xin Zhao','XinZhao'],['Fiddlesticks','Fiddlesticks'],['Nunu & Willump','Nunu'],["Kha'Zix",'Khazix'],["Rek'Sai",'RekSai'],['Kindred','Kindred']].every(([n,id])=>api.ddName(n)===id));
check('Anzeigenamen aus Kurzform: jarvaniv, masteryi, xinzhao, nunuwillump, khazix, reksai',[['jarvaniv','Jarvan IV'],['masteryi','Master Yi'],['xinzhao','Xin Zhao'],['nunuwillump','Nunu & Willump'],['khazix',"Kha'Zix"],['reksai',"Rek'Sai"]].every(([a,b])=>api.champLabel(a)===b));
// ===== Mastery-Szenarien =====
const bad=[];let min=999;for(const {n,r} of ALL){const s=api.masteryScenarios(n,r);min=Math.min(min,s.length);if(s.length<5||s.some(x=>norm(x.champion)!==norm(n)))bad.push(n)}
check('Alle 171 Pool-Champions haben spielbare Mastery-Szenarien mit festem Protagonisten (mindestens 5)',bad.length===0&&min>=5,'min '+min+' '+bad.join(','));
// ===== Übersetzung =====
api.setLangGlobal('en');
const miss=[],long=[];
for(const n of JG){const p=api.CHAMP_PROFILE[norm(n)];for(const x of p.slice(1)){const e=api.T(x);if(e===x)miss.push(n+': '+x.slice(0,36));if(e.length>=150||api.EN_UI[x]===undefined)long.push(n)}}
const idt=new Set(['Frontline','Lockdown','Snowball','Sustain','Pick','Burst','Initiator','Engage','Poke','Roam','Wave-Clear','Juggernaut','Diver','Vanguard','Skirmisher','Specialist','Bruiser','Assassin','Splitpush']);
for(const n of NEWJ){const e=api.CHAMP_INFO[n];if(api.T(e[3])===e[3])miss.push(n+' Blurb');e.slice(0,3).forEach(t=>{if(api.T(t)===t&&!idt.has(t))miss.push(n+' Trait '+t)})}
check('Zweisprachig: alle Steckbrief-Felder, Traits und Info-Sätze der 36 Jungler stehen im englischen Wörterbuch (exakte Treffer, unter 150 Zeichen)',miss.length===0&&long.length===0,miss.slice(0,3).join(' | ')+long.slice(0,3).join(','));
api.setLangGlobal('de');
// ===== Glossar =====
const app=mountEl(React.createElement(api.GlossaryTab));
click(app.c.querySelector('[data-gloss-mode="champs"]'));
const rows=()=>[...app.c.querySelectorAll('[data-champ-row]')];
check('Glossar "Alle" zeigt die aktualisierte Gesamtzahl 171',rows().length===171&&/Alle\s*171/.test(app.c.querySelector('[data-champ-role-filter="Alle"]').textContent));
check('Filter-Zähler: Top 44, Jungle 36, Mid, Bot, Support unverändert',[['Toplane',44],['Jungle',36],['Midlane',Object.keys(api.ROLE_POOL.Midlane).length],['Botlane',Object.keys(api.ROLE_POOL.Botlane).length],['Support',Object.keys(api.ROLE_POOL.Support).length]].every(([r,c])=>new RegExp('\\s'+c+'$').test(app.c.querySelector('[data-champ-role-filter="'+r+'"]').textContent.trim())),'');
let t=ms(()=>click(app.c.querySelector('[data-champ-role-filter="Jungle"]')));
check('Filter "Jungle": exakt die 36 Jungler, sonst nichts, Wechsel unter 500 ms',rows().length===36&&rows().every(r=>r.getAttribute('data-champ-role')==='Jungle')&&WANT.every(n=>app.c.querySelector('[data-champ-row="'+n.replace(/"/g,'\\"')+'"]'))&&t<500,rows().length+' / '+Math.round(t)+' ms');
check('Jungle-Filter blendet Toplaner, Mid, Bot und Support aus (z. B. Jax, Lux, Jinx, Thresh)',['Jax','Lux','Jinx','Thresh'].every(n=>!app.c.querySelector('[data-champ-row="'+n+'"]')));
const imgs=[...app.c.querySelectorAll('[data-champ-row] img')];
check('Performance: Porträts mit loading=lazy und decoding=async, Zeilen mit content-visibility: auto',imgs.length>=32&&imgs.every(i=>i.getAttribute('loading')==='lazy'&&i.getAttribute('decoding')==='async')&&rows().every(r=>/content-visibility: ?auto/.test(r.getAttribute('style')||'')));
const si=app.c.querySelector('[data-champ-search]');
const sv=v=>act(()=>{Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype,'value').set.call(si,v);si.dispatchEvent(new window.Event('input',{bubbles:true}))});
sv('khazix');check('Suche "khazix" findet Kha\'Zix',rows().length===1&&rows()[0].getAttribute('data-champ-row')==="Kha'Zix");
sv('jarvan');check('Suche "jarvan" findet Jarvan IV',rows().length===1&&rows()[0].getAttribute('data-champ-row')==='Jarvan IV');
sv('nunu');check('Suche "nunu" findet Nunu & Willump',rows().length===1&&rows()[0].getAttribute('data-champ-row')==='Nunu & Willump');
sv('');
const open=n=>click(app.c.querySelector('[data-champ-row="'+n+'"] button'));
open('Vi');let d=app.c.querySelector('[data-champ-detail]');
check('Steckbrief Vi: Klasse Diver, Power-Spikes, Win-Condition, Counter-Tipp, ID Vi, Hinweis',!!d&&['cls','spikes','win','counter'].every(k=>d.querySelector('[data-champ-field="'+k+'"]'))&&/Diver/.test(d.querySelector('[data-champ-field="cls"]').textContent)&&d.querySelector('[data-champ-note] span').textContent==='ID: Vi');
open('Jarvan IV');d=app.c.querySelector('[data-champ-detail]');
check('Steckbrief Jarvan IV: Porträt-ID JarvanIV, nur ein Steckbrief offen',d.querySelector('[data-champ-note] span').textContent==='ID: JarvanIV'&&app.c.querySelectorAll('[data-champ-detail]').length===1);
check('Die Zeile zeigt Rolle, Klasse und Schadens-Badge (Jungle, Diver, AD)',/Jungle/.test(app.c.querySelector('[data-champ-row="Jarvan IV"]').textContent)&&app.c.querySelector('[data-champ-row="Jarvan IV"] [data-champ-class]').textContent==='Diver'&&/AD/.test(app.c.querySelector('[data-champ-row="Jarvan IV"]').textContent));
check('Schadens-Badges: Karthus AP, Rammus Mixed, Kha\'Zix AD',/AP/.test(app.c.querySelector('[data-champ-row="Karthus"]').textContent)&&/Mixed/.test(app.c.querySelector('[data-champ-row="Rammus"]').textContent)&&/AD/.test(app.c.querySelector('[data-champ-row="Kha\'Zix"]').textContent));
t=ms(()=>{click(app.c.querySelector('[data-champ-role-filter="Alle"]'));click(app.c.querySelector('[data-champ-role-filter="Jungle"]'));click(app.c.querySelector('[data-champ-role-filter="Toplane"]'))});
check('Rollenwechsel (3 Klicks, 171 Champions) bleibt flüssig, unter 1 s',t<1000,Math.round(t)+' ms');
app.unmount();document.body.innerHTML='<div id="root"></div>';
// ===== Mastery-Auswahl =====
let champ='',role='';
const Host=()=>{const [c,setC]=React.useState('');const [r,setR]=React.useState('');champ=c;role=r;return React.createElement(api.MainPicker,{role:r,champion:c,onRole:x=>setR(x),onChampion:x=>setC(x),mastery:{}})};
const m=mountEl(React.createElement(Host));click($b(m.c,'Champion wählen'));
const gridN=()=>m.c.querySelectorAll('[data-champ-grid] [data-champ]').length;
check('Mastery-Auswahl: ein einziges Raster mit allen 171 Champions, kein Weitere-Champions-Block und kein innerer Scrollbereich',gridN()===171&&!m.c.querySelector('[data-champ-extra]')&&!/Weitere Champions|Kern-Champions/.test(m.c.textContent)&&![...m.c.querySelectorAll('#champ-panel *')].some(e=>/overflow-y-(auto|scroll)|max-h-/.test(String(e.className))),String(gridN()));
click([...m.c.querySelectorAll('[role="tab"]')].find(b=>b.textContent.includes('Jungle')));
const ex=()=>[...m.c.querySelectorAll('[data-champ-grid] [data-champ]')].map(b=>b.getAttribute('data-champ'));
check('Rollenfilter "Jungle" filtert das Gesamtraster: exakt die 32 Champions der Rolle, alle 22 neuen dabei, andere Rollen ausgeblendet',ex().length===36&&NEWJ.every(n=>ex().includes(n))&&!ex().includes('Jax')&&!ex().includes('Lux')&&!ex().includes('Thresh'),String(ex().length));
check('Kacheln zeigen die Klasse (Vi: Diver, Rammus: Vanguard, Rengar: Assassin)',m.c.querySelector('[data-champ="Vi"]').textContent.includes('Diver')&&m.c.querySelector('[data-champ="Rammus"]').textContent.includes('Vanguard')&&m.c.querySelector('[data-champ="Rengar"]').textContent.includes('Assassin'));
click(m.c.querySelector('[data-champ="Jarvan IV"]'));
check('Klick auf Jarvan IV setzt Champion und Rolle Jungle',champ==='Jarvan IV'&&role==='Jungle',champ+'/'+role);
click($b(m.c,'Champion wechseln'));
const inp=m.c.querySelector('#champ');const setv=v=>act(()=>{Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype,'value').set.call(inp,v);inp.dispatchEvent(new window.Event('input',{bubbles:true}))});
const probe=(v,want)=>{role='';setv(v);return role===want};
check('Eingabe "Lee Sin" setzt automatisch Jungle (Kern-Champion)',probe('Lee Sin','Jungle'));
check('Eingabe neuer Jungler setzt Jungle: Vi, Rammus, Nidalee, Kindred, Xin Zhao',['Vi','Rammus','Nidalee','Kindred','Xin Zhao'].every(v=>probe(v,'Jungle')));
check('Eingabe mit Sonderzeichen setzt Jungle: Kha\'Zix, Rek\'Sai, Nunu & Willump',["Kha'Zix","Rek'Sai",'Nunu & Willump'].every(v=>probe(v,'Jungle')));
check('Eindeutige Kurzformen setzen Jungle: "Nunu", "Jarvan", "Master", "Fiddle"',['Nunu','Jarvan','Master','Fiddle'].every(v=>probe(v,'Jungle')));
const stay=v=>{setv('Thresh');setv(v);return role==='Support'};
check('Zu kurze oder mehrdeutige Eingaben ändern die Rolle nicht: "Ka", "Kha", "Sh"',['Ka','Kha','Sh'].every(stay));
check('Andere Rollen bleiben korrekt: Jax Top, Ahri Mid, Lux Mid, Thresh Support, Jinx Bot',probe('Jax','Toplane')&&probe('Ahri','Midlane')&&probe('Lux','Midlane')&&probe('Thresh','Support')&&probe('Jinx','Botlane'));
const dl=[...m.c.querySelectorAll('#champ-names option')].map(o=>o.getAttribute('value'));
check('Vorschlagsliste enthält alle neuen Jungler, ohne Dopplung',NEWJ.every(n=>dl.includes(n))&&new Set(dl).size===dl.length&&ALL.every(({n})=>dl.includes(n)),String(dl.length));
m.unmount();document.body.innerHTML='<div id="root"></div>';
// ===== Voller Mastery-Lauf =====
const seed=(c,r)=>{LS.clear();LS.setItem('braingap.v2',JSON.stringify({rank:{step:12,lp:30},history:[],hearts:0,profile:{name:'Tester',role:r,champion:c,status:'online',note:'',startStep:12,hiddenMmr:1250,winStreak:0,icon:29},mastery:{},xp:0,placement:{played:0,wins:0,done:true},vip:false}))};
for(const c of ['Jarvan IV','Nunu & Willump',"Kha'Zix",'Master Yi','Vi']){
  seed(c,'Jungle');const a=mountEl(React.createElement(api.App));
  click([...a.c.querySelectorAll('button')].find(b=>b.textContent.includes('Champion Mastery Modus')&&!b.getAttribute('aria-label')));
  const rc=a.c.querySelector('[data-ready-modal]');const o1=!rc&&!!a.c.querySelector('[data-start-mastery]');   // v26: kein Ready Check
  const o2=a.c.querySelectorAll('[data-pick]').length===0;   // v26: keine Champion-Auswahl mit nur einem Champion
  const o3=a.c.querySelectorAll('[data-lineup]').length===10&&new RegExp(esc(c)).test(a.c.querySelector('[data-matchup]').textContent);
  click(a.c.querySelector('[data-start-mastery]'));tickSec(4);
  const o4=a.c.querySelectorAll('button[data-silent]').length===3&&!a.c.querySelector('[data-countdown]');
  const o5=new RegExp(esc(c)).test(a.c.textContent);
  check('Mastery-Lauf mit '+c+': ohne ohne Ready Check (Jungle), ohne Champion-Auswahl ('+c+', Ladebildschirm, Countdown, erstes Szenario mit '+c,o1&&o2&&o3&&o4&&o5,[o1,o2,o3,o4,o5].join(','));
  a.unmount();document.body.innerHTML='<div id="root"></div>';
}
// ===== Englisch =====
api.setLangGlobal('en');
const ae=mountEl(React.createElement(api.GlossaryTab));api.flushDom();click(ae.c.querySelector('[data-gloss-mode="champs"]'));click(ae.c.querySelector('[data-champ-role-filter="Jungle"]'));click(ae.c.querySelector('[data-champ-row="Rengar"] button'));api.flushDom();
const DEW=/[äöüÄÖÜß]|\b(und|der|die|das|nicht|mit|für|von|zu|ist|im|auf|dein|Gegner|Welle|oder|aber|nur|noch|alle|keine|kein|wird|werden|sind|haben|Klasse|Rolle|Suche)\b/;
const w=document.createTreeWalker(ae.c,5);let nd=w.currentNode;const rest=[];while(nd){if(nd.nodeType===3){const x=nd.nodeValue.trim();if(x&&DEW.test(x))rest.push(x.slice(0,70))}nd=w.nextNode()}
check('Englisch: Jungle-Ansicht und Steckbrief (Rengar) ohne deutsche Reste',rest.length===0,rest.slice(0,3).join(' | '));
ae.unmount();api.setLangGlobal('de');
console.log(res.every(Boolean)?'\nALLE TESTS BESTANDEN':'\nTESTS FEHLGESCHLAGEN: '+res.filter(x=>!x).length);
