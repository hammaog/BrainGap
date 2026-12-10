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
const MID=Object.keys(api.ROLE_POOL.Midlane);
const B5=['Kennen','Olaf','Gragas','Tahm Kench','Ambessa',"Bel'Veth",'Briar','Maokai','Ekko','Akshan','Aurora','Heimerdinger','Mel','Yunara','Brand','Zilean'];
const OLDM=['Kassadin','Veigar','Xerath','Talon','Lissandra','Orianna','Ahri','Zed','Azir','Viktor','Syndra','Lux','Katarina','Yasuo','Annie'];
const WANT=['Ahri','Akali','Anivia','Annie','Aurelion Sol','Azir','Cassiopeia','Corki','Diana','Fizz','Galio','Hwei','Kassadin','Katarina','LeBlanc','Lissandra','Lux','Malzahar','Naafiri','Neeko','Orianna','Qiyana','Ryze','Swain','Sylas','Syndra','Talon','Twisted Fate','Veigar',"Vel'Koz",'Vex','Viktor','Xerath','Yasuo','Yone','Zed','Zoe'];
const NEWM=MID.filter(n=>!OLDM.includes(n)&&!B5.includes(n));
// ===== Vollständigkeit =====
check('Bestand: die 15 bisherigen Midlaner bleiben im Pool',OLDM.every(n=>MID.includes(n)));
check('Alle 37 genannten Midlaner (ohne Ziggs) sind im Mid-Pool',WANT.every(n=>MID.includes(n)),WANT.filter(n=>!MID.includes(n)).join(','));
check('Ziggs steht bereits in der Botlane und bleibt dort (ein Champion hat genau eine Hauptrolle)',Object.keys(api.ROLE_POOL.Botlane).includes('Ziggs')&&!MID.includes('Ziggs'));
check('Batch 3: 22 neue Midlaner, Mid-Pool jetzt 41, Gesamtpool 171, keine Dopplung über Rollen',NEWM.length===22&&MID.length===41&&ALL.length===171&&new Set(ALL.map(x=>norm(x.n))).size===171,NEWM.length+'/'+MID.length+'/'+ALL.length);
const CLS=new Set(['Burst Mage','Battlemage','Artillery Mage','Assassin','Skirmisher','Specialist']);
check('Alle 41 Midlaner haben einen Steckbrief (Klasse, Power-Spikes, Identität & Win-Condition, Counter-Tipp), Texte unter 150 Zeichen',MID.every(n=>{const p=api.CHAMP_PROFILE[norm(n)];return p&&p.length===4&&CLS.has(p[0])&&p.slice(1).every(x=>x.length>20&&x.length<150)}),MID.filter(n=>!api.CHAMP_PROFILE[norm(n)]).join(','));
check('Klassen: Zed Assassin, Syndra Burst Mage, Xerath Artillery Mage, Viktor Battlemage, Yasuo Skirmisher',[['Zed','Assassin'],['Syndra','Burst Mage'],['Xerath','Artillery Mage'],['Viktor','Battlemage'],['Yasuo','Skirmisher']].every(([n,c])=>api.CHAMP_PROFILE[norm(n)][0]===c));
check('Alle 41 Midlaner haben Info-Karten (3 Traits, ein Satz); insgesamt 171',MID.every(n=>{const e=api.CHAMP_INFO[n];return e&&e.length===4&&e.slice(0,3).every(Boolean)&&e[3].length>20})&&Object.keys(api.CHAMP_INFO).length===171,String(Object.keys(api.CHAMP_INFO).length));
check('Spieldaten explizit: Schadensart (Naafiri, Qiyana AD; Corki, Yone gemischt; Akali AP), Stil, Tags',NEWM.every(n=>['AD','AP','MIX'].includes(api.dmgOf(n,'Midlane'))&&api.champTags(n,'Midlane').length>=1)&&['Naafiri','Qiyana'].every(n=>api.dmgOf(n,'Midlane')==='AD')&&['Corki','Yone'].every(n=>api.dmgOf(n,'Midlane')==='MIX')&&api.dmgOf('Akali','Midlane')==='AP'&&api.styleOf('Yone','Midlane')==='SPLIT'&&api.styleOf('Galio','Midlane')==='ENGAGE');
check('Harter CC: Cassiopeia, Zoe, Malzahar, Neeko, Galio ja; Akali, Diana, Naafiri, Corki nein',['Cassiopeia','Zoe','Malzahar','Neeko','Galio'].every(n=>api.isHardCc(n))&&!['Akali','Diana','Naafiri','Corki'].some(n=>api.isHardCc(n)));
check('Porträt-IDs: AurelionSol, TwistedFate, Velkoz, Leblanc (Data-Dragon-Schreibweise), Naafiri, Hwei, Qiyana',[['Aurelion Sol','AurelionSol'],['Twisted Fate','TwistedFate'],["Vel'Koz",'Velkoz'],['LeBlanc','Leblanc'],['Naafiri','Naafiri'],['Hwei','Hwei'],['Qiyana','Qiyana']].every(([n,id])=>api.ddName(n)===id),[ 'Aurelion Sol','Twisted Fate',"Vel'Koz",'LeBlanc'].map(n=>api.ddName(n)).join(','));
check('Anzeigenamen aus Kurzschreibung: aurelionsol, twistedfate, velkoz, leblanc',[['aurelionsol','Aurelion Sol'],['twistedfate','Twisted Fate'],['velkoz',"Vel'Koz"],['leblanc','LeBlanc']].every(([a,b])=>api.champLabel(a)===b));
// ===== Aliase =====
const AL=[['TF','Twisted Fate','Midlane'],['Asol','Aurelion Sol','Midlane'],['Cassio','Cassiopeia','Midlane'],['LB','LeBlanc','Midlane'],['Malz','Malzahar','Midlane'],['VK',"Vel'Koz",'Midlane'],['Velk',"Vel'Koz",'Midlane'],['Twis','Twisted Fate','Midlane'],['Aure','Aurelion Sol','Midlane'],['MF','Miss Fortune','Botlane'],['J4','Jarvan IV','Jungle'],['Mundo','Dr. Mundo','Toplane'],['Cho',"Cho'Gath",'Toplane'],['Yi','Master Yi','Jungle']];
check('Aliase und Kurzformen lösen auf: TF, Asol, Cassio, LB, Malz, VK, Velk, Twis, Aure, MF, J4, Mundo, Cho, Yi',AL.every(([a,n,r])=>{const x=api.findPoolChamp(a);return x&&x.name===n&&x.role===r}),AL.filter(([a,n,r])=>{const x=api.findPoolChamp(a);return !(x&&x.name===n&&x.role===r)}).map(x=>x[0]).join(','));
check('Zu kurze oder mehrdeutige Eingaben lösen nicht auf: Ka, Kha, Sh, Vel, Zo',['Ka','Kha','Sh','Vel','Zo'].every(a=>api.findPoolChamp(a)===null));
check('champLabel nutzt Aliase (TF, Asol, Cassio) und lässt Nicht-Pool-Namen unberührt (Ekko bleibt Ekko)',api.champLabel('tf')==='Twisted Fate'&&api.champLabel('ASOL')==='Aurelion Sol'&&api.champLabel('cassio')==='Cassiopeia'&&api.champLabel('ekko')==='Ekko');
// ===== Mastery-Szenarien =====
const bad=[];let min=999;for(const {n,r} of ALL){const s=api.masteryScenarios(n,r);min=Math.min(min,s.length);if(s.length<5||s.some(x=>norm(x.champion)!==norm(n)))bad.push(n)}
check('Alle 171 Pool-Champions haben spielbare Mastery-Szenarien mit festem Protagonisten (mindestens 5)',bad.length===0&&min>=5,'min '+min+' '+bad.join(','));
check('Mastery-Szenarien über Alias: "TF" liefert die Szenarien von Twisted Fate',api.masteryScenarios('TF','Midlane').length>=5&&api.masteryScenarios('TF','Midlane').every(x=>x.champion==='Twisted Fate'));
// ===== Übersetzung =====
api.setLangGlobal('en');
const miss=[],long=[];
for(const n of MID){const p=api.CHAMP_PROFILE[norm(n)];for(const x of p.slice(1)){const e=api.T(x);if(e===x)miss.push(n+': '+x.slice(0,36));if(e.length>=150||api.EN_UI[x]===undefined)long.push(n)}}
const idt=new Set(['Frontline','Lockdown','Snowball','Sustain','Pick','Burst','Initiator','Engage','Poke','Roam','Wave-Clear','Splitpush','Assassin','Skirmisher','Specialist','Battlemage']);
for(const n of NEWM){const e=api.CHAMP_INFO[n];if(api.T(e[3])===e[3])miss.push(n+' Blurb');e.slice(0,3).forEach(t=>{if(api.T(t)===t&&!idt.has(t))miss.push(n+' Trait '+t)})}
check('Zweisprachig: alle Steckbrief-Felder, Traits und Info-Sätze der 41 Midlaner stehen im englischen Wörterbuch (exakte Treffer, unter 150 Zeichen)',miss.length===0&&long.length===0,miss.slice(0,3).join(' | ')+long.slice(0,3).join(','));
api.setLangGlobal('de');
// ===== Glossar =====
const app=mountEl(React.createElement(api.GlossaryTab));
click(app.c.querySelector('[data-gloss-mode="champs"]'));
const rows=()=>[...app.c.querySelectorAll('[data-champ-row]')];
check('Glossar "Alle" zeigt die aktualisierte Gesamtzahl 171',rows().length===171&&/Alle\s*171/.test(app.c.querySelector('[data-champ-role-filter="Alle"]').textContent));
check('Zähler: Top 39, Jungle 32, Mid 41, Bot und Support unverändert',[['Toplane',44],['Jungle',36],['Midlane',41],['Botlane',Object.keys(api.ROLE_POOL.Botlane).length],['Support',Object.keys(api.ROLE_POOL.Support).length]].every(([r,c])=>new RegExp('\\s'+c+'$').test(app.c.querySelector('[data-champ-role-filter="'+r+'"]').textContent.trim())));
let t=ms(()=>click(app.c.querySelector('[data-champ-role-filter="Midlane"]')));
check('Filter "Mid": exakt die 41 Midlaner, Wechsel unter 500 ms',rows().length===41&&rows().every(r=>r.getAttribute('data-champ-role')==='Midlane')&&WANT.every(n=>app.c.querySelector('[data-champ-row="'+n.replace(/"/g,'\\"')+'"]'))&&t<500,rows().length+' / '+Math.round(t)+' ms');
check('Mid-Filter blendet andere Rollen aus (Jax, Lee Sin, Jinx, Thresh) und Ziggs (Botlane)',['Jax','Lee Sin','Jinx','Thresh','Ziggs'].every(n=>!app.c.querySelector('[data-champ-row="'+n+'"]')));
const imgs=[...app.c.querySelectorAll('[data-champ-row] img')];
check('Performance: Porträts mit loading=lazy und decoding=async, Zeilen mit content-visibility: auto',imgs.length>=37&&imgs.every(i=>i.getAttribute('loading')==='lazy'&&i.getAttribute('decoding')==='async')&&rows().every(r=>/content-visibility: ?auto/.test(r.getAttribute('style')||'')));
const si=app.c.querySelector('[data-champ-search]');
const sv=v=>act(()=>{Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype,'value').set.call(si,v);si.dispatchEvent(new window.Event('input',{bubbles:true}))});
sv('velkoz');check('Suche "velkoz" findet Vel\'Koz',rows().length===1&&rows()[0].getAttribute('data-champ-row')==="Vel'Koz");
sv('tf');check('Suche per Kurzform "TF" findet Twisted Fate',rows().length===1&&rows()[0].getAttribute('data-champ-row')==='Twisted Fate');
sv('asol');check('Suche per Kurzform "Asol" findet Aurelion Sol',rows().length===1&&rows()[0].getAttribute('data-champ-row')==='Aurelion Sol');
sv('cassio');check('Suche "Cassio" findet Cassiopeia',rows().length===1&&rows()[0].getAttribute('data-champ-row')==='Cassiopeia');
sv('');
const open=n=>click(app.c.querySelector('[data-champ-row="'+n+'"] button'));
open('Twisted Fate');let d=app.c.querySelector('[data-champ-detail]');
check('Steckbrief Twisted Fate: Klasse Burst Mage, vier Felder, ID TwistedFate',!!d&&['cls','spikes','win','counter'].every(k=>d.querySelector('[data-champ-field="'+k+'"]'))&&/Burst Mage/.test(d.querySelector('[data-champ-field="cls"]').textContent)&&d.querySelector('[data-champ-note] span').textContent==='ID: TwistedFate');
open('LeBlanc');d=app.c.querySelector('[data-champ-detail]');
check('Steckbrief LeBlanc: ID Leblanc, nur ein Steckbrief offen, Zeile zeigt Mid, Assassin und AP',d.querySelector('[data-champ-note] span').textContent==='ID: Leblanc'&&app.c.querySelectorAll('[data-champ-detail]').length===1&&/Mid/.test(app.c.querySelector('[data-champ-row="LeBlanc"]').textContent)&&app.c.querySelector('[data-champ-row="LeBlanc"] [data-champ-class]').textContent==='Assassin'&&/AP/.test(app.c.querySelector('[data-champ-row="LeBlanc"]').textContent));
check('Schadens-Badges: Naafiri AD, Yone Mixed, Anivia AP',/AD/.test(app.c.querySelector('[data-champ-row="Naafiri"]').textContent)&&/Mixed/.test(app.c.querySelector('[data-champ-row="Yone"]').textContent)&&/AP/.test(app.c.querySelector('[data-champ-row="Anivia"]').textContent));
t=ms(()=>{click(app.c.querySelector('[data-champ-role-filter="Alle"]'));click(app.c.querySelector('[data-champ-role-filter="Midlane"]'));click(app.c.querySelector('[data-champ-role-filter="Jungle"]'))});
check('Rollenwechsel (3 Klicks, 171 Champions) bleibt flüssig, unter 1 s',t<1000,Math.round(t)+' ms');
app.unmount();document.body.innerHTML='<div id="root"></div>';
// ===== Mastery-Auswahl =====
let champ='',role='';
const Host=()=>{const [c,setC]=React.useState('');const [r,setR]=React.useState('');champ=c;role=r;return React.createElement(api.MainPicker,{role:r,champion:c,onRole:x=>setR(x),onChampion:x=>setC(x),mastery:{}})};
const m=mountEl(React.createElement(Host));click($b(m.c,'Champion wählen'));
const gridN=()=>m.c.querySelectorAll('[data-champ-grid] [data-champ]').length;
check('Mastery-Auswahl: ein einziges Raster mit allen 171 Champions, kein Weitere-Champions-Block und kein innerer Scrollbereich',gridN()===171&&!m.c.querySelector('[data-champ-extra]')&&!/Weitere Champions|Kern-Champions/.test(m.c.textContent)&&![...m.c.querySelectorAll('#champ-panel *')].some(e=>/overflow-y-(auto|scroll)|max-h-/.test(String(e.className))),String(gridN()));
click([...m.c.querySelectorAll('[role="tab"]')].find(b=>b.textContent.includes('Mid')));
const ex=()=>[...m.c.querySelectorAll('[data-champ-grid] [data-champ]')].map(b=>b.getAttribute('data-champ'));
check('Rollenfilter "Mid" filtert das Gesamtraster: exakt die 37 Champions der Rolle, alle 22 neuen dabei, andere Rollen ausgeblendet',ex().length===41&&NEWM.every(n=>ex().includes(n))&&!ex().includes('Jax')&&!ex().includes('Lee Sin')&&!ex().includes('Thresh'),String(ex().length));
check('Kacheln zeigen die Klasse (Twisted Fate: Burst Mage, Aurelion Sol: Battlemage, Naafiri: Assassin)',m.c.querySelector('[data-champ="Twisted Fate"]').textContent.includes('Burst Mage')&&m.c.querySelector('[data-champ="Aurelion Sol"]').textContent.includes('Battlemage')&&m.c.querySelector('[data-champ="Naafiri"]').textContent.includes('Assassin'));
click(m.c.querySelector('[data-champ="Aurelion Sol"]'));
check('Klick auf Aurelion Sol setzt Champion und Rolle Mid',champ==='Aurelion Sol'&&role==='Midlane',champ+'/'+role);
click($b(m.c,'Champion wechseln'));
const inp=m.c.querySelector('#champ');const setv=v=>act(()=>{Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype,'value').set.call(inp,v);inp.dispatchEvent(new window.Event('input',{bubbles:true}))});
const probe=(v,want)=>{setv('Thresh');setv(v);return role===want};
check('Eingabe setzt Mid: Ahri, LeBlanc, Vel\'Koz, Twisted Fate, Zoe',['Ahri','LeBlanc',"Vel'Koz",'Twisted Fate','Zoe'].every(v=>probe(v,'Midlane')));
check('Kurzformen setzen Mid: TF, Asol, Cassio, Malz, Aure, Twis',['TF','Asol','Cassio','Malz','Aure','Twis'].every(v=>probe(v,'Midlane')));
check('Kurzformen anderer Rollen: MF Bot, J4 Jungle, Mundo Top',probe('MF','Botlane')&&probe('J4','Jungle')&&probe('Mundo','Toplane'));
check('Zu kurze oder mehrdeutige Eingaben ändern die Rolle nicht: Ka, Kha, Sh, Vel',['Ka','Kha','Sh','Vel'].every(v=>{setv('Thresh');setv(v);return role==='Support'}));
// Verlassen des Feldes (blur) und Enter machen aus der Kurzform den vollen Namen
setv('TF');act(()=>{inp.dispatchEvent(new window.FocusEvent('focusout',{bubbles:true}))});
check('Beim Verlassen des Feldes wird "TF" zu "Twisted Fate" (Rolle Mid)',champ==='Twisted Fate'&&role==='Midlane',champ+'/'+role);
const inp2=m.c.querySelector('#champ');
act(()=>{Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype,'value').set.call(inp2,'Asol');inp2.dispatchEvent(new window.Event('input',{bubbles:true}))});
act(()=>{inp2.dispatchEvent(new window.KeyboardEvent('keydown',{key:'Enter',bubbles:true}))});
check('Enter macht aus "Asol" den Namen "Aurelion Sol" und klappt die Auswahl zu',champ==='Aurelion Sol'&&!m.c.querySelector('#champ-panel'),champ);
click($b(m.c,'Champion wechseln'));
const dl=[...m.c.querySelectorAll('#champ-names option')].map(o=>o.getAttribute('value'));
check('Vorschlagsliste enthält alle neuen Midlaner, ohne Dopplung',NEWM.every(n=>dl.includes(n))&&new Set(dl).size===dl.length&&ALL.every(({n})=>dl.includes(n)),String(dl.length));
m.unmount();document.body.innerHTML='<div id="root"></div>';
// ===== Voller Mastery-Lauf =====
const seed=(c,r)=>{LS.clear();LS.setItem('braingap.v2',JSON.stringify({rank:{step:12,lp:30},history:[],hearts:0,profile:{name:'Tester',role:r,champion:c,status:'online',note:'',startStep:12,hiddenMmr:1250,winStreak:0,icon:29},mastery:{},xp:0,placement:{played:0,wins:0,done:true},vip:false}))};
for(const [c,full] of [['Twisted Fate','Twisted Fate'],['Aurelion Sol','Aurelion Sol'],["Vel'Koz","Vel'Koz"],['LeBlanc','LeBlanc'],['Yone','Yone'],['TF','Twisted Fate'],['Asol','Aurelion Sol']]){
  seed(c,'Midlane');const a=mountEl(React.createElement(api.App));
  click([...a.c.querySelectorAll('button')].find(b=>b.textContent.includes('Champion Mastery Modus')&&!b.getAttribute('aria-label')));
  const rc=a.c.querySelector('[data-ready-modal]');const o1=!rc&&!!a.c.querySelector('[data-start-mastery]');   // v26: kein Ready Check
  const o2=a.c.querySelectorAll('[data-pick]').length===0;   // v26: keine Champion-Auswahl mit nur einem Champion
  const o3=a.c.querySelectorAll('[data-lineup]').length===10&&new RegExp(esc(full)).test(a.c.querySelector('[data-matchup]').textContent);
  click(a.c.querySelector('[data-start-mastery]'));tickSec(4);
  const o4=a.c.querySelectorAll('button[data-silent]').length===3&&!a.c.querySelector('[data-countdown]');
  const o5=new RegExp(esc(full)).test(a.c.textContent);
  check('Mastery-Lauf mit '+(c===full?c:c+' (zu '+full+')')+': ohne ohne Ready Check (Mid), ohne Champion-Auswahl ('+full+', Ladebildschirm, Countdown, erstes Szenario mit '+full,o1&&o2&&o3&&o4&&o5,[o1,o2,o3,o4,o5].join(','));
  a.unmount();document.body.innerHTML='<div id="root"></div>';
}
// ===== Englisch =====
api.setLangGlobal('en');
const ae=mountEl(React.createElement(api.GlossaryTab));api.flushDom();click(ae.c.querySelector('[data-gloss-mode="champs"]'));click(ae.c.querySelector('[data-champ-role-filter="Midlane"]'));click(ae.c.querySelector('[data-champ-row="Vex"] button'));api.flushDom();
const DEW=/[äöüÄÖÜß]|\b(und|der|die|das|nicht|mit|für|von|zu|ist|im|auf|dein|Gegner|Welle|oder|aber|nur|noch|alle|keine|kein|wird|werden|sind|haben|Klasse|Rolle|Suche)\b/;
const w=document.createTreeWalker(ae.c,5);let nd=w.currentNode;const rest=[];while(nd){if(nd.nodeType===3){const x=nd.nodeValue.trim();if(x&&DEW.test(x))rest.push(x.slice(0,70))}nd=w.nextNode()}
check('Englisch: Mid-Ansicht und Steckbrief (Vex) ohne deutsche Reste',rest.length===0,rest.slice(0,3).join(' | '));
ae.unmount();api.setLangGlobal('de');
console.log(res.every(Boolean)?'\nALLE TESTS BESTANDEN':'\nTESTS FEHLGESCHLAGEN: '+res.filter(x=>!x).length);
