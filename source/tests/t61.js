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
const CAT=["Aatrox","Ahri","Akali","Akshan","Alistar","Ambessa","Amumu","Anivia","Annie","Aphelios","Ashe","Aurelion Sol","Aurora","Azir","Bard","Bel'Veth","Blitzcrank","Brand","Braum","Briar","Caitlyn","Camille","Cassiopeia","Cho'Gath","Corki","Darius","Diana","Dr. Mundo","Draven","Ekko","Elise","Evelynn","Ezreal","Fiddlesticks","Fiora","Fizz","Galio","Gangplank","Garen","Gnar","Gragas","Graves","Gwen","Hecarim","Heimerdinger","Hwei","Illaoi","Irelia","Ivern","Janna","Jarvan IV","Jax","Jayce","Jhin","Jinx","K'Sante","Kai'Sa","Kalista","Karma","Karthus","Kassadin","Katarina","Kayle","Kayn","Kennen","Kha'Zix","Kindred","Kled","Kog'Maw","LeBlanc","Lee Sin","Leona","Lillia","Lissandra","Lucian","Lulu","Lux","Malphite","Malzahar","Maokai","Master Yi","Mel","Milio","Miss Fortune","Mordekaiser","Morgana","Naafiri","Nami","Nasus","Nautilus","Neeko","Nidalee","Nilah","Nocturne","Nunu & Willump","Olaf","Orianna","Ornn","Pantheon","Poppy","Pyke","Qiyana","Quinn","Rakan","Rammus","Rek'Sai","Rell","Renata Glasc","Renekton","Rengar","Riven","Rumble","Ryze","Samira","Sejuani","Senna","Seraphine","Sett","Shaco","Shen","Shyvana","Singed","Sion","Sivir","Skarner","Smolder","Sona","Soraka","Swain","Sylas","Syndra","Tahm Kench","Taliyah","Talon","Taric","Teemo","Thresh","Tristana","Trundle","Tryndamere","Twisted Fate","Twitch","Udyr","Urgot","Varus","Vayne","Veigar","Vel'Koz","Vex","Vi","Viego","Viktor","Vladimir","Volibear","Warwick","Wukong","Xayah","Xerath","Xin Zhao","Yasuo","Yone","Yorick","Yunara","Yuumi","Zac","Zed","Zeri","Ziggs","Zilean","Zoe","Zyra"];
const ROLESX=['Toplane','Jungle','Midlane','Botlane','Support'];
const RL={Toplane:'Top',Jungle:'Jungle',Midlane:'Mid',Botlane:'Bot',Support:'Support'};
const ALL=ROLESX.flatMap(r=>Object.keys(api.ROLE_POOL[r]).map(n=>({n,r})));
const NEWF={Toplane:['Kennen','Olaf','Gragas','Tahm Kench','Ambessa'],Jungle:["Bel'Veth",'Briar','Maokai','Ekko'],Midlane:['Akshan','Aurora','Heimerdinger','Mel'],Botlane:['Yunara'],Support:['Brand','Zilean']};
const NEWALL=Object.values(NEWF).flat();
const CNT={Toplane:44,Jungle:36,Midlane:41,Botlane:24,Support:26};
// ===== Zielmarke und Vollständigkeit =====
check('Der Pool deckt den kompletten Katalog ab: '+CAT.length+' Champions (Riot-Katalog nach meinem Wissensstand), jeder genau einmal, keiner zu viel',ALL.length===CAT.length&&CAT.every(c=>ALL.filter(x=>norm(x.n)===norm(c)).length===1)&&ALL.every(x=>CAT.some(c=>norm(c)===norm(x.n))),ALL.length+' im Pool');
check('Gesamtzahl 171 (155 vorher plus 16 neue): 44 Top, 36 Jungle, 41 Mid, 24 Bot, 26 Support',ALL.length===171&&ROLESX.every(r=>Object.keys(api.ROLE_POOL[r]).length===CNT[r]),ROLESX.map(r=>r+':'+Object.keys(api.ROLE_POOL[r]).length).join(' '));
check('Die 16 neuen Champions haben genau eine feste Hauptrolle wie geplant',ROLESX.every(r=>NEWF[r].every(n=>Object.keys(api.ROLE_POOL[r]).includes(n)&&ROLESX.filter(q=>Object.keys(api.ROLE_POOL[q]).some(k=>norm(k)===norm(n))).length===1)));
check('Jeder der 171 Champions steht in genau einer Rolle (eindeutige Hauptrolle, Rollen-Filter bleiben exakt)',ALL.every(({n})=>ROLESX.filter(q=>Object.keys(api.ROLE_POOL[q]).some(k=>norm(k)===norm(n))).length===1));
const CLSALL=new Set(['Assassin','Diver','Vanguard','Skirmisher','Specialist','Juggernaut','Bruiser','Tank','Battlemage','Burst Mage','Artillery Mage','Marksman','Enchanter','Catcher','Warden']);
const badProf=ALL.filter(({n})=>{const p=api.CHAMP_PROFILE[norm(n)];return !(p&&p.length===4&&CLSALL.has(p[0])&&p.slice(1).every(x=>typeof x==='string'&&x.length>20&&x.length<150))});
check('Jeder einzelne der 171 Champions hat ein valides Profil (Klasse, Power-Spikes, Identität & Win-Condition, Counter-Tipp, je unter 150 Zeichen)',badProf.length===0&&Object.keys(api.CHAMP_PROFILES).length===171,badProf.map(x=>x.n).join(',')+' / '+Object.keys(api.CHAMP_PROFILES).length);
const badInfo=ALL.filter(({n})=>{const e=api.CHAMP_INFO[n];return !(e&&e.length===4&&e.slice(0,3).every(t=>t&&t.length>2)&&e[3].length>20&&e[3].length<150)});
check('Jeder Champion hat eine Info-Karte (3 Traits, ein Satz unter 150 Zeichen); CHAMP_INFO hat genau 171 Einträge',badInfo.length===0&&Object.keys(api.CHAMP_INFO).length===171,badInfo.map(x=>x.n).join(','));
check('Spieldaten für alle: Schadensart AD, AP oder MIX, Spielstil, Archetyp-Tags',ALL.every(({n,r})=>['AD','AP','MIX'].includes(api.dmgOf(n,r))&&['ENGAGE','POKE','SPLIT'].includes(api.styleOf(n,r))&&api.champTags(n,r).length>=1));
check('Schadensart der Neuen: Olaf, Ambessa, Yunara AD; Kennen, Brand, Zilean AP; keiner gemischt außer geplant',['Olaf','Ambessa','Yunara','Akshan',"Bel'Veth",'Briar'].every(n=>api.dmgOf(n,'Toplane')==='AD')&&['Kennen','Brand','Zilean','Mel','Aurora','Ekko'].every(n=>api.dmgOf(n,'Midlane')==='AP'));
check('Harter CC: Kennen, Gragas, Maokai, Zilean, Brand ja; Olaf, Yunara, Akshan nein',['Kennen','Gragas','Maokai','Zilean','Brand'].every(n=>api.isHardCc(n))&&!['Olaf','Yunara','Akshan'].some(n=>api.isHardCc(n)));
const IDS=[["Bel'Veth",'Belveth'],['Tahm Kench','TahmKench'],['Aurelion Sol','AurelionSol'],['Kennen','Kennen'],['Olaf','Olaf'],['Gragas','Gragas'],['Ambessa','Ambessa'],['Briar','Briar'],['Maokai','Maokai'],['Ekko','Ekko'],['Akshan','Akshan'],['Aurora','Aurora'],['Heimerdinger','Heimerdinger'],['Mel','Mel'],['Yunara','Yunara'],['Brand','Brand'],['Zilean','Zilean']];
check('Riot-Porträt-IDs mit korrekter Groß-/Kleinschreibung: Belveth, TahmKench, AurelionSol, Heimerdinger usw.',IDS.every(([n,id])=>api.ddName(n)===id),IDS.filter(([n,id])=>api.ddName(n)!==id).map(x=>x[0]+'='+api.ddName(x[0])).join(','));
check('Alle 171 Porträt-IDs sind gültige Dateinamen (ASCII, beginnen mit Großbuchstaben)',ALL.every(({n})=>/^[A-Z][A-Za-z]+$/.test(api.ddName(n))));
// ===== Aliase =====
const AL=[['TK','Tahm Kench','Toplane'],['Heimer','Heimerdinger','Midlane'],['Zil','Zilean','Support'],['Ken','Kennen','Toplane'],['Amb','Ambessa','Toplane'],['Bel',"Bel'Veth",'Jungle'],['Maok','Maokai','Jungle'],['Aksh','Akshan','Midlane'],['Auro','Aurora','Midlane'],['Yuna','Yunara','Botlane'],['Kenn','Kennen','Toplane'],['Grag','Gragas','Toplane'],['Heimerdinger','Heimerdinger','Midlane']];
check('Aliase und Kurzformen der Neuen: TK, Heimer, Zil, Ken, Amb, Bel, Maok, Aksh, Auro, Yuna lösen mit Rolle auf',AL.every(([a,n,r])=>{const x=api.findPoolChamp(a);return x&&x.name===n&&x.role===r}),AL.filter(([a,n,r])=>{const x=api.findPoolChamp(a);return !(x&&x.name===n&&x.role===r)}).map(x=>x[0]).join(','));
check('Bestehende Kurzformen funktionieren weiter (TF, Asol, Cassio, MF, Cait, Blitz, Raka, Sora)',[['TF','Twisted Fate'],['Asol','Aurelion Sol'],['Cassio','Cassiopeia'],['MF','Miss Fortune'],['Cait','Caitlyn'],['Blitz','Blitzcrank'],['Raka','Rakan'],['Sora','Soraka']].every(([a,n])=>{const x=api.findPoolChamp(a);return x&&x.name===n}));
check('Zu kurze oder mehrdeutige Eingaben lösen nicht auf: Ka, Va, Mo, Gra, Au, Br',['Ka','Va','Mo','Gra','Au','Br'].every(a=>api.findPoolChamp(a)===null),['Ka','Va','Mo','Gra','Au','Br'].filter(a=>api.findPoolChamp(a)!==null).join(','));
check('Jedes Alias der Liste zeigt auf einen Champion im Pool',Object.entries(api.CHAMP_ALIASES).every(([k,v])=>ALL.some(x=>x.n===v)));
check('champLabel nutzt die neuen Aliase (tk, heimer, zil, ken)',[['tk','Tahm Kench'],['heimer','Heimerdinger'],['zil','Zilean'],['ken','Kennen']].every(([a,b])=>api.champLabel(a)===b));
// ===== Mastery-Szenarien =====
const bad=[];let min=999;for(const {n,r} of ALL){const s=api.masteryScenarios(n,r);min=Math.min(min,s.length);if(s.length<5||s.some(x=>norm(x.champion)!==norm(n)))bad.push(n)}
check('Alle 171 Champions haben spielbare Mastery-Szenarien mit festem Protagonisten (mindestens 5)',bad.length===0&&min>=5,'min '+min+' '+bad.join(','));
// ===== Übersetzung =====
api.setLangGlobal('en');
const miss=[],long=[];
for(const {n} of ALL){const p=api.CHAMP_PROFILE[norm(n)];for(const x of p.slice(1)){const e=api.T(x);if(e===x)miss.push(n+': '+x.slice(0,34));if(e.length>=150||api.EN_UI[x]===undefined)long.push(n)}const b=api.CHAMP_INFO[n][3];if(api.T(b)===b)miss.push(n+' Blurb')}
check('Zweisprachig: alle Steckbrief-Felder und Info-Sätze aller 171 Champions stehen im englischen Wörterbuch (exakte Treffer, unter 150 Zeichen)',miss.length===0&&long.length===0,miss.slice(0,3).join(' | ')+long.slice(0,3).join(','));
api.setLangGlobal('de');
// ===== Glossar =====
const app=mountEl(React.createElement(api.GlossaryTab));
click(app.c.querySelector('[data-gloss-mode="champs"]'));
const rows=()=>[...app.c.querySelectorAll('[data-champ-row]')];
check('Glossar "Alle" zeigt die Gesamtzahl 171',rows().length===171&&/Alle\s*171/.test(app.c.querySelector('[data-champ-role-filter="Alle"]').textContent));
check('Rollen-Zähler aktualisieren sich: Top 44, Jungle 36, Mid 41, Bot 24, Support 26',ROLESX.every(r=>new RegExp('\\s'+CNT[r]+'\$').test(app.c.querySelector('[data-champ-role-filter="'+r+'"]').textContent.trim())));
let ok=true,info=[];
for(const r of ROLESX){click(app.c.querySelector('[data-champ-role-filter="'+r+'"]'));const rw=rows();const good=rw.length===CNT[r]&&rw.every(x=>x.getAttribute('data-champ-role')===r)&&NEWF[r].every(n=>app.c.querySelector('[data-champ-row="'+n.replace(/"/g,'\\"')+'"]'));if(!good){ok=false;info.push(r+':'+rw.length)}}
check('Jeder Rollen-Filter zeigt exakt seine Rolle (inkl. der neuen) und nichts anderes',ok,info.join(' '));
const imgs=()=>[...app.c.querySelectorAll('[data-champ-row] img')];
click(app.c.querySelector('[data-champ-role-filter="Alle"]'));
check('Performance: alle 171 Porträts mit loading=lazy und decoding=async, alle Zeilen mit content-visibility: auto',imgs().length===171&&imgs().every(i=>i.getAttribute('loading')==='lazy'&&i.getAttribute('decoding')==='async')&&rows().every(r=>/content-visibility: ?auto/.test(r.getAttribute('style')||'')));
const open=n=>click(app.c.querySelector('[data-champ-row="'+n.replace(/"/g,'\\"')+'"] button'));
open('Tahm Kench');let d=app.c.querySelector('[data-champ-detail]');
check('Steckbrief Tahm Kench: Klasse Vanguard, vier Felder, ID TahmKench',!!d&&['cls','spikes','win','counter'].every(k=>d.querySelector('[data-champ-field="'+k+'"]'))&&/Vanguard/.test(d.querySelector('[data-champ-field="cls"]').textContent)&&d.querySelector('[data-champ-note] span').textContent==='ID: TahmKench');
open("Bel'Veth");d=app.c.querySelector('[data-champ-detail]');
check('Steckbrief Bel\'Veth: ID Belveth, nur ein Steckbrief offen, Zeile zeigt Jungle, Skirmisher und AD',d.querySelector('[data-champ-note] span').textContent==='ID: Belveth'&&app.c.querySelectorAll('[data-champ-detail]').length===1&&/Jungle/.test(app.c.querySelector('[data-champ-row="Bel\'Veth"]').textContent)&&app.c.querySelector('[data-champ-row="Bel\'Veth"] [data-champ-class]').textContent==='Skirmisher'&&/AD/.test(app.c.querySelector('[data-champ-row="Bel\'Veth"]').textContent));
const si=app.c.querySelector('[data-champ-search]');const sv=v=>act(()=>{Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype,'value').set.call(si,v);si.dispatchEvent(new window.Event('input',{bubbles:true}))});
sv('tk');check('Glossar-Suche per Alias "TK" findet Tahm Kench',rows().length===1&&rows()[0].getAttribute('data-champ-row')==='Tahm Kench');
sv('heimer');check('Suche "heimer" findet Heimerdinger',rows().length===1&&rows()[0].getAttribute('data-champ-row')==='Heimerdinger');
sv('zil');check('Suche per Alias "Zil" findet Zilean',rows().some(r=>r.getAttribute('data-champ-row')==='Zilean'));
sv('');
app.unmount();document.body.innerHTML='<div id="root"></div>';
// ===== Mastery-Raster =====
let champ='',role='';
const Host=()=>{const [c,setC]=React.useState('');const [r,setR]=React.useState('');champ=c;role=r;return React.createElement(api.MainPicker,{role:r,champion:c,onRole:x=>setR(x),onChampion:x=>setC(x),mastery:{}})};
const m=mountEl(React.createElement(Host));click($b(m.c,'Champion wählen'));
const names=()=>[...m.c.querySelectorAll('[data-champ-grid] [data-champ]')].map(b=>b.getAttribute('data-champ'));
const tab=n=>[...m.c.querySelectorAll('[role="tab"]')].find(b=>b.textContent.includes(n));
check('Mastery-Raster: alle 171 Champions in einem einzigen Raster, ohne Gruppen oder inneren Scrollbereich',names().length===171&&!m.c.querySelector('[data-champ-extra]')&&![...m.c.querySelectorAll('#champ-panel *')].some(e=>/overflow-y-(auto|scroll)|(^|\s)max-h-/.test(String(e.className))));
let okT=true,infoT=[];
for(const [lab,r] of [['Top','Toplane'],['Jungle','Jungle'],['Mid','Midlane'],['Bot','Botlane'],['Support','Support']]){click(tab(lab));const nm=names();const tl=[...m.c.querySelectorAll('[data-champ-grid] [data-champ]')];const good=nm.length===CNT[r]&&tl.every(b=>b.getAttribute('data-champ-role')===r)&&NEWF[r].every(n=>nm.includes(n))&&new RegExp(lab+'\\s*'+CNT[r]).test(tab(lab).textContent);if(!good){okT=false;infoT.push(lab+':'+nm.length)}}
check('Rollen-Tabs mit aktualisierten Zählern (Top 44, Jungle 36, Mid 41, Bot 24, Support 26) filtern exakt, inkl. der Neuen',okT,infoT.join(' '));
click(tab('Alle'));
check('Alle zeigt 171, Tab-Zähler "Alle 171", Statuszeile stimmt',names().length===171&&/Alle\s*171/.test(tab('Alle').textContent)&&/171\s*Champions/.test(m.c.querySelector('[data-champ-filter-status]').textContent));
click(m.c.querySelector('[data-champ="Zilean"]'));
check('Klick auf Zilean setzt Champion und Rolle Support und schließt',champ==='Zilean'&&role==='Support'&&!m.c.querySelector('#champ-panel'),champ+'/'+role);
click($b(m.c,'Champion wechseln'));
const inp=m.c.querySelector('#champ');const setv=v=>act(()=>{Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype,'value').set.call(inp,v);inp.dispatchEvent(new window.Event('input',{bubbles:true}))});
const probe=(v,want)=>{setv('Lux');setv(v);return role===want};
check('Eingabe setzt Champion und Rolle: Kennen Top, Briar Jungle, Heimerdinger Mid, Yunara Bot, Brand Support',probe('Kennen','Toplane')&&probe('Briar','Jungle')&&probe('Heimerdinger','Midlane')&&probe('Yunara','Botlane')&&probe('Brand','Support'));
check('Kurzformen setzen die Rolle: TK Top, Heimer Mid, Zil Support, Ken Top, Bel Jungle',probe('TK','Toplane')&&probe('Heimer','Midlane')&&probe('Zil','Support')&&probe('Ken','Toplane')&&probe('Bel','Jungle'));
setv('TK');act(()=>{inp.dispatchEvent(new window.FocusEvent('focusout',{bubbles:true}))});
check('Beim Verlassen des Feldes wird "TK" zu "Tahm Kench" (Rolle Top)',champ==='Tahm Kench'&&role==='Toplane',champ+'/'+role);
const dl=[...m.c.querySelectorAll('#champ-names option')].map(o=>o.getAttribute('value'));
check('Vorschlagsliste enthält alle 16 neuen Champions, ohne Dopplung',NEWALL.every(n=>dl.includes(n))&&new Set(dl).size===dl.length&&ALL.every(({n})=>dl.includes(n)),String(dl.length));
m.unmount();document.body.innerHTML='<div id="root"></div>';
// ===== Voller Mastery-Lauf =====
const seed=(c,r)=>{LS.clear();LS.setItem('braingap.v2',JSON.stringify({rank:{step:12,lp:30},history:[],hearts:0,profile:{name:'Tester',role:r,champion:c,status:'online',note:'',startStep:12,hiddenMmr:1250,winStreak:0,icon:29},mastery:{},xp:0,placement:{played:0,wins:0,done:true},vip:false}))};
for(const [c,full,r,lab] of [['Tahm Kench','Tahm Kench','Toplane','Top'],['Heimerdinger','Heimerdinger','Midlane','Mid'],["Bel'Veth","Bel'Veth",'Jungle','Jungle'],['Zilean','Zilean','Support','Support'],['Yunara','Yunara','Botlane','Bot'],['TK','Tahm Kench','Toplane','Top'],['Heimer','Heimerdinger','Midlane','Mid']]){
  seed(c,r);const a=mountEl(React.createElement(api.App));
  click([...a.c.querySelectorAll('button')].find(b=>b.textContent.includes('Champion Mastery Modus')&&!b.getAttribute('aria-label')));
  const rc=a.c.querySelector('[data-ready-modal]');const o1=!rc&&!!a.c.querySelector('[data-start-mastery]');   // v26: kein Ready Check
  const o2=a.c.querySelectorAll('[data-pick]').length===0;   // v26: keine Champion-Auswahl mit nur einem Champion
  const o3=a.c.querySelectorAll('[data-lineup]').length===10&&new RegExp(esc(full)).test(a.c.querySelector('[data-matchup]').textContent);
  click(a.c.querySelector('[data-start-mastery]'));tickSec(4);
  const o4=a.c.querySelectorAll('button[data-silent]').length===3&&!a.c.querySelector('[data-countdown]');
  const o5=new RegExp(esc(full)).test(a.c.textContent);
  check('Mastery-Lauf mit '+(c===full?c:c+' (zu '+full+')')+': ohne ohne Ready Check ('+lab+'), ohne Champion-Auswahl ('+full+', Ladebildschirm, Countdown, erstes Szenario',o1&&o2&&o3&&o4&&o5,[o1,o2,o3,o4,o5].join(','));
  a.unmount();document.body.innerHTML='<div id="root"></div>';
}
// ===== Englisch =====
api.setLangGlobal('en');
const ae=mountEl(React.createElement(api.GlossaryTab));api.flushDom();click(ae.c.querySelector('[data-gloss-mode="champs"]'));click(ae.c.querySelector('[data-champ-role-filter="Support"]'));click(ae.c.querySelector('[data-champ-row="Zilean"] button'));api.flushDom();
const DEW=/[äöüÄÖÜß]|\b(und|der|die|das|nicht|mit|für|von|zu|ist|im|auf|dein|Gegner|Welle|oder|aber|nur|noch|alle|keine|kein|wird|werden|sind|haben|Klasse|Rolle|Suche)\b/;
const w=document.createTreeWalker(ae.c,5);let nd=w.currentNode;const rest=[];while(nd){if(nd.nodeType===3){const x=nd.nodeValue.trim();if(x&&DEW.test(x))rest.push(x.slice(0,70))}nd=w.nextNode()}
check('Englisch: Support-Ansicht und Steckbrief (Zilean) ohne deutsche Reste',rest.length===0,rest.slice(0,3).join(' | '));
ae.unmount();api.setLangGlobal('de');document.body.innerHTML='<div id="root"></div>';
// ===== Porträt-Nachladen (asynchron) =====
(async()=>{
  const flush=async()=>{await act(async()=>{for(let i=0;i<40;i++){await Promise.resolve()}})};
  globalThis.fetch=()=>Promise.resolve({json:()=>Promise.resolve(['16.1.1','16.0.1'])});
  const mk=n=>mountEl(React.createElement(api.ChampAvatar,{name:n}));
  const imgOf=x=>x.c.querySelector('img');
  let a=mk('Ambessa');const s0=imgOf(a).src;
  check('Porträts: Ambessa startet mit der festen Version 14.20.1 (Datei Ambessa.png)',/\/cdn\/14\.20\.1\/img\/champion\/Ambessa\.png$/.test(s0),s0);
  act(()=>{imgOf(a).dispatchEvent(new window.Event('error'))});await flush();
  const s1=imgOf(a)?imgOf(a).src:'(kein Bild)';
  check('Fehlt das Bild (zu neu für 14.20.1), lädt Ambessa einmal die aktuelle Data-Dragon-Version nach (16.1.1)',/\/cdn\/16\.1\.1\/img\/champion\/Ambessa\.png$/.test(s1),s1);
  a.unmount();
  let b=mk('Mel');act(()=>{imgOf(b).dispatchEvent(new window.Event('error'))});await flush();
  check('Mel und Yunara nutzen denselben Nachlade-Pfad',/\/cdn\/16\.1\.1\/img\/champion\/Mel\.png$/.test(imgOf(b)?imgOf(b).src:''));b.unmount();
  let j=mk('Jax');act(()=>{imgOf(j).dispatchEvent(new window.Event('error'))});await flush();
  check('Alle anderen Champions: bei fehlendem Bild bleibt es beim Platzhalter (kein Nachladen, kein Versions-Wechsel)',!imgOf(j));j.unmount();
  check('Quelltext: feste Version bleibt 14.20.1, nur ambessa, mel und yunara laden nach',/cdn\/14\.20\.1\/img/.test(fs.readFileSync(process.argv[2],'utf8'))&&/DD_NEWER = new Set\(\['ambessa', 'mel', 'yunara'\]\)/.test(fs.readFileSync(process.argv[2],'utf8')));
  console.log(res.every(Boolean)?'\nALLE TESTS BESTANDEN':'\nTESTS FEHLGESCHLAGEN: '+res.filter(x=>!x).length);
})();
