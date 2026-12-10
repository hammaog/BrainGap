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
const BOT=Object.keys(api.ROLE_POOL.Botlane),SUP=Object.keys(api.ROLE_POOL.Support);
const B5=['Kennen','Olaf','Gragas','Tahm Kench','Ambessa',"Bel'Veth",'Briar','Maokai','Ekko','Akshan','Aurora','Heimerdinger','Mel','Yunara','Brand','Zilean'];
const OLDB=['Ziggs','Jinx',"Kai'Sa",'Ezreal','Draven','Miss Fortune','Caitlyn','Ashe','Lucian','Zeri','Vayne'];
const OLDS=['Pyke','Senna','Thresh','Leona','Nautilus','Alistar','Lulu','Janna','Braum','Soraka','Karma','Blitzcrank','Rakan'];
const WANTB=['Aphelios','Ashe','Caitlyn','Kalista',"Kog'Maw",'Lucian','Nilah','Samira','Sivir','Smolder','Tristana','Twitch','Varus','Vayne','Xayah','Zeri','Ziggs'];
const WANTS=['Alistar','Bard','Blitzcrank','Braum','Janna','Karma','Lulu','Milio','Morgana','Nami','Pyke','Rakan','Rell','Renata Glasc','Senna','Sona','Soraka','Taric','Yuumi'];
const NEWB=BOT.filter(n=>!OLDB.includes(n)&&!B5.includes(n)),NEWS=SUP.filter(n=>!OLDS.includes(n)&&!B5.includes(n));
// ===== Vollständigkeit =====
check('Bestand: die 11 bisherigen Botlaner und 13 Supports bleiben im Pool',OLDB.every(n=>BOT.includes(n))&&OLDS.every(n=>SUP.includes(n)));
check('Alle genannten ADCs sind im Bot-Pool (inkl. Ziggs) und alle genannten Supports im Support-Pool',WANTB.every(n=>BOT.includes(n))&&WANTS.every(n=>SUP.includes(n)),[...WANTB.filter(n=>!BOT.includes(n)),...WANTS.filter(n=>!SUP.includes(n))].join(','));
check('Batch 4: 12 neue ADCs (inkl. Jhin) und 11 neue Supports (inkl. Zyra, Seraphine): Bot 24, Support 26, Gesamtpool 171, keine Dopplung',NEWB.length===12&&NEWS.length===11&&BOT.length===24&&SUP.length===26&&ALL.length===171&&new Set(ALL.map(x=>norm(x.n))).size===171,NEWB.length+'/'+NEWS.length+'/'+ALL.length);
const CLSB=new Set(['Marksman','Skirmisher','Artillery Mage']),CLSS=new Set(['Enchanter','Catcher','Vanguard','Warden','Marksman','Burst Mage']);
check('Alle 24 Botlaner haben einen Steckbrief (Klasse Marksman usw., Power-Spikes, Identität & Win-Condition, Counter-Tipp), unter 150 Zeichen',BOT.every(n=>{const p=api.CHAMP_PROFILE[norm(n)];return p&&p.length===4&&CLSB.has(p[0])&&p.slice(1).every(x=>x.length>20&&x.length<150)}),BOT.filter(n=>!api.CHAMP_PROFILE[norm(n)]).join(','));
check('Alle 26 Supports haben einen Steckbrief (Enchanter, Catcher, Vanguard, Warden), unter 150 Zeichen',SUP.every(n=>{const p=api.CHAMP_PROFILE[norm(n)];return p&&p.length===4&&CLSS.has(p[0])&&p.slice(1).every(x=>x.length>20&&x.length<150)}),SUP.filter(n=>!api.CHAMP_PROFILE[norm(n)]).join(','));
check('Klassen: Jinx Marksman, Nilah Skirmisher, Ziggs Artillery Mage, Lulu Enchanter, Thresh Catcher, Leona Vanguard, Braum Warden',[['Jinx','Marksman'],['Nilah','Skirmisher'],['Ziggs','Artillery Mage'],['Lulu','Enchanter'],['Thresh','Catcher'],['Leona','Vanguard'],['Braum','Warden']].every(([n,c])=>api.CHAMP_PROFILE[norm(n)][0]===c));
check('Das Roster ist komplett: jeder der 171 Pool-Champions hat Steckbrief und Info-Karte',ALL.every(({n})=>api.CHAMP_PROFILE[norm(n)]&&api.CHAMP_INFO[n]&&api.CHAMP_INFO[n].length===4)&&Object.keys(api.CHAMP_INFO).length===171&&Object.keys(api.CHAMP_PROFILES).length===171,String(Object.keys(api.CHAMP_PROFILES).length));
check('Spieldaten explizit: Schadensart (Aphelios AD, Kog\'Maw und Rell gemischt, Nami AP), Stil, Tags für alle 23 neuen',[...NEWB,...NEWS].every(n=>['AD','AP','MIX'].includes(api.dmgOf(n,'Botlane'))&&api.champTags(n,'Botlane').length>=1)&&api.dmgOf('Aphelios','Botlane')==='AD'&&["Kog'Maw",'Rell'].every(n=>api.dmgOf(n,'Botlane')==='MIX')&&api.dmgOf('Nami','Support')==='AP'&&api.styleOf('Kalista','Botlane')==='ENGAGE'&&api.styleOf('Tristana','Botlane')==='SPLIT');
check('Harter CC: Morgana, Nami, Rell, Bard, Zyra, Varus ja; Sivir, Twitch, Kog\'Maw, Milio nein',['Morgana','Nami','Rell','Bard','Zyra','Varus'].every(n=>api.isHardCc(n))&&!['Sivir','Twitch',"Kog'Maw",'Milio'].some(n=>api.isHardCc(n)));
const IDS=[["Kog'Maw",'KogMaw'],['Renata Glasc','Renata'],['Aphelios','Aphelios'],['Bard','Bard'],['Milio','Milio'],['Nilah','Nilah'],['Smolder','Smolder'],['Yuumi','Yuumi'],['Xayah','Xayah'],['Jhin','Jhin'],['Seraphine','Seraphine'],['Miss Fortune','MissFortune'],["Kai'Sa",'Kaisa'],['Aurelion Sol','AurelionSol']];
check('Porträt-IDs mit Riot-Schreibweise: KogMaw, Renata, Kaisa, MissFortune, AurelionSol, Aphelios, Smolder, Yuumi, Xayah',IDS.every(([n,id])=>api.ddName(n)===id),IDS.filter(([n,id])=>api.ddName(n)!==id).map(x=>x[0]+'='+api.ddName(x[0])).join(','));
check('Anzeigenamen aus Kurzschreibung: kogmaw, renataglasc, kaisa, aphelios',[['kogmaw',"Kog'Maw"],['renataglasc','Renata Glasc'],['kaisa',"Kai'Sa"],['aphelios','Aphelios']].every(([a,b])=>api.champLabel(a)===b));
// ===== Aliase =====
const AL=[['Cait','Caitlyn','Botlane'],['Trist','Tristana','Botlane'],['Kog',"Kog'Maw",'Botlane'],['Smold','Smolder','Botlane'],['Sam','Samira','Botlane'],['Kai',"Kai'Sa",'Botlane'],['Kali','Kalista','Botlane'],['Twit','Twitch','Botlane'],['Aphe','Aphelios','Botlane'],['Kata','Katarina','Midlane'],
 ['Blitz','Blitzcrank','Support'],['Morg','Morgana','Support'],['Renata','Renata Glasc','Support'],['Raka','Rakan','Support'],['Ali','Alistar','Support'],['Sora','Soraka','Support'],['Sera','Seraphine','Support'],['Soraka','Soraka','Support']];
check('Aliase und Kurzformen lösen auf: Cait, Trist, Kog, Smold, Sam, Kai, Kali, Twit, Aphe, Kata, Blitz, Morg, Renata, Raka, Ali, Sora, Sera',AL.every(([a,n,r])=>{const x=api.findPoolChamp(a);return x&&x.name===n&&x.role===r}),AL.filter(([a,n,r])=>{const x=api.findPoolChamp(a);return !(x&&x.name===n&&x.role===r)}).map(x=>x[0]).join(','));
check('"Raka" meint Rakan, Soraka erreicht man über "Sora" oder den vollen Namen (kein Konflikt)',api.findPoolChamp('Raka').name==='Rakan'&&api.findPoolChamp('Sora').name==='Soraka'&&api.findPoolChamp('Soraka').name==='Soraka');
check('Zu kurze oder mehrdeutige Eingaben lösen nicht auf: Ka, Va, Mo, Se, Sh, Vel, Tw',['Ka','Va','Mo','Se','Sh','Vel','Tw'].every(a=>api.findPoolChamp(a)===null),['Ka','Va','Mo','Se','Sh','Vel','Tw'].filter(a=>api.findPoolChamp(a)!==null).join(','));
check('champLabel nutzt die neuen Aliase (cait, trist, blitz, morg, renata)',[['cait','Caitlyn'],['trist','Tristana'],['blitz','Blitzcrank'],['morg','Morgana'],['renata','Renata Glasc']].every(([a,b])=>api.champLabel(a)===b));
check('Jede Alias-Eingabe der Liste führt zu einem Champion des Pools (kein Alias zeigt ins Leere)',Object.entries(api.CHAMP_ALIASES).every(([k,v])=>ALL.some(x=>x.n===v)),Object.entries(api.CHAMP_ALIASES).filter(([k,v])=>!ALL.some(x=>x.n===v)).map(x=>x[0]).join(','));
// ===== Mastery-Szenarien =====
const bad=[];let min=999;for(const {n,r} of ALL){const s=api.masteryScenarios(n,r);min=Math.min(min,s.length);if(s.length<5||s.some(x=>norm(x.champion)!==norm(n)))bad.push(n)}
check('Alle 171 Pool-Champions haben spielbare Mastery-Szenarien mit festem Protagonisten (mindestens 5)',bad.length===0&&min>=5,'min '+min+' '+bad.join(','));
// ===== Übersetzung =====
api.setLangGlobal('en');
const miss=[],long=[];
for(const n of [...BOT,...SUP]){const p=api.CHAMP_PROFILE[norm(n)];for(const x of p.slice(1)){const e=api.T(x);if(e===x)miss.push(n+': '+x.slice(0,36));if(e.length>=150||api.EN_UI[x]===undefined)long.push(n)}}
const idt=new Set(['Frontline','Lockdown','Snowball','Sustain','Pick','Burst','Initiator','Engage','Poke','Roam','Wave-Clear','Splitpush','Marksman','Skirmisher','Specialist','Enchanter','Catcher','Vanguard','Warden','Assassin']);
for(const n of [...NEWB,...NEWS]){const e=api.CHAMP_INFO[n];if(api.T(e[3])===e[3])miss.push(n+' Blurb');e.slice(0,3).forEach(t=>{if(api.T(t)===t&&!idt.has(t))miss.push(n+' Trait '+t)})}
check('Zweisprachig: alle Steckbrief-Felder, Traits und Info-Sätze der 47 Bot- und Support-Champions stehen im englischen Wörterbuch (exakte Treffer, unter 150 Zeichen)',miss.length===0&&long.length===0,miss.slice(0,3).join(' | ')+long.slice(0,3).join(','));
api.setLangGlobal('de');
// ===== Glossar =====
const app=mountEl(React.createElement(api.GlossaryTab));
click(app.c.querySelector('[data-gloss-mode="champs"]'));
const rows=()=>[...app.c.querySelectorAll('[data-champ-row]')];
check('Glossar "Alle" zeigt die aktualisierte Gesamtzahl 171',rows().length===171&&/Alle\s*171/.test(app.c.querySelector('[data-champ-role-filter="Alle"]').textContent));
check('Zähler: Top 44, Jungle 36, Mid 41, Bot 24, Support 26',[['Toplane',44],['Jungle',36],['Midlane',41],['Botlane',24],['Support',26]].every(([r,c])=>new RegExp('\\s'+c+'$').test(app.c.querySelector('[data-champ-role-filter="'+r+'"]').textContent.trim())));
let t=ms(()=>click(app.c.querySelector('[data-champ-role-filter="Botlane"]')));
check('Filter "Bot": exakt die 24 Botlaner (inkl. Ziggs), Wechsel unter 500 ms',rows().length===24&&rows().every(r=>r.getAttribute('data-champ-role')==='Botlane')&&[...OLDB,...NEWB].every(n=>app.c.querySelector('[data-champ-row="'+n.replace(/"/g,'\\"')+'"]'))&&t<500,rows().length+' / '+Math.round(t)+' ms');
t=ms(()=>click(app.c.querySelector('[data-champ-role-filter="Support"]')));
check('Filter "Support": exakt die 26 Supports, kein ADC darunter (z. B. Jinx, Aphelios, Ziggs)',rows().length===26&&rows().every(r=>r.getAttribute('data-champ-role')==='Support')&&['Jinx','Aphelios','Ziggs'].every(n=>!app.c.querySelector('[data-champ-row="'+n+'"]'))&&[...OLDS,...NEWS].every(n=>app.c.querySelector('[data-champ-row="'+n+'"]'))&&t<500,rows().length+' / '+Math.round(t)+' ms');
const imgs=[...app.c.querySelectorAll('[data-champ-row] img')];
check('Performance: Porträts mit loading=lazy und decoding=async, Zeilen mit content-visibility: auto',imgs.length>=24&&imgs.every(i=>i.getAttribute('loading')==='lazy'&&i.getAttribute('decoding')==='async')&&rows().every(r=>/content-visibility: ?auto/.test(r.getAttribute('style')||'')));
const si=app.c.querySelector('[data-champ-search]');
const sv=v=>act(()=>{Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype,'value').set.call(si,v);si.dispatchEvent(new window.Event('input',{bubbles:true}))});
click(app.c.querySelector('[data-champ-role-filter="Alle"]'));
sv('kogmaw');check('Suche "kogmaw" findet Kog\'Maw',rows().length===1&&rows()[0].getAttribute('data-champ-row')==="Kog'Maw");
sv('kog');check('Suche per Kurzform "Kog" findet Kog\'Maw',rows().some(r=>r.getAttribute('data-champ-row')==="Kog'Maw"));
sv('blitz');check('Suche "Blitz" findet Blitzcrank',rows().length===1&&rows()[0].getAttribute('data-champ-row')==='Blitzcrank');
sv('renata');check('Suche "Renata" findet Renata Glasc',rows().length===1&&rows()[0].getAttribute('data-champ-row')==='Renata Glasc');
sv('ali');check('Suche per Alias "Ali" findet Alistar',rows().some(r=>r.getAttribute('data-champ-row')==='Alistar'));
sv('');
const open=n=>click(app.c.querySelector('[data-champ-row="'+n.replace(/"/g,'\\"')+'"] button'));
open('Renata Glasc');let d=app.c.querySelector('[data-champ-detail]');
check('Steckbrief Renata Glasc: Klasse Enchanter, vier Felder, ID Renata',!!d&&['cls','spikes','win','counter'].every(k=>d.querySelector('[data-champ-field="'+k+'"]'))&&/Enchanter/.test(d.querySelector('[data-champ-field="cls"]').textContent)&&d.querySelector('[data-champ-note] span').textContent==='ID: Renata');
open("Kog'Maw");d=app.c.querySelector('[data-champ-detail]');
check('Steckbrief Kog\'Maw: ID KogMaw, nur ein Steckbrief offen, Zeile zeigt Bot, Marksman und Mixed',d.querySelector('[data-champ-note] span').textContent==='ID: KogMaw'&&app.c.querySelectorAll('[data-champ-detail]').length===1&&/Bot/.test(app.c.querySelector('[data-champ-row="Kog\'Maw"]').textContent)&&app.c.querySelector('[data-champ-row="Kog\'Maw"] [data-champ-class]').textContent==='Marksman'&&/Mixed/.test(app.c.querySelector('[data-champ-row="Kog\'Maw"]').textContent));
t=ms(()=>{click(app.c.querySelector('[data-champ-role-filter="Support"]'));click(app.c.querySelector('[data-champ-role-filter="Botlane"]'));click(app.c.querySelector('[data-champ-role-filter="Alle"]'))});
check('Rollenwechsel (3 Klicks, 171 Champions) bleibt flüssig, unter 1 s',t<1000,Math.round(t)+' ms');
app.unmount();document.body.innerHTML='<div id="root"></div>';
// ===== Mastery-Raster =====
let champ='',role='';
const Host=()=>{const [c,setC]=React.useState('');const [r,setR]=React.useState('');champ=c;role=r;return React.createElement(api.MainPicker,{role:r,champion:c,onRole:x=>setR(x),onChampion:x=>setC(x),mastery:{}})};
const m=mountEl(React.createElement(Host));click($b(m.c,'Champion wählen'));
const names=()=>[...m.c.querySelectorAll('[data-champ-grid] [data-champ]')].map(b=>b.getAttribute('data-champ'));
check('Mastery-Raster: alle 171 Champions in einem einzigen Raster, ohne Gruppen oder inneren Scrollbereich',names().length===171&&!m.c.querySelector('[data-champ-extra]')&&![...m.c.querySelectorAll('#champ-panel *')].some(e=>/overflow-y-(auto|scroll)|(^|\s)max-h-/.test(String(e.className))));
const tab=n=>[...m.c.querySelectorAll('[role="tab"]')].find(b=>b.textContent.includes(n));
click(tab('Bot'));
check('Filter "Bot": exakt die 24 Botlaner, alle 12 neuen dabei',names().length===24&&NEWB.every(n=>names().includes(n))&&!names().includes('Thresh'),String(names().length));
check('Kacheln zeigen die Klasse (Aphelios: Marksman, Nilah: Skirmisher, Ziggs: Artillery Mage)',m.c.querySelector('[data-champ="Aphelios"]').textContent.includes('Marksman')&&m.c.querySelector('[data-champ="Nilah"]').textContent.includes('Skirmisher')&&m.c.querySelector('[data-champ="Ziggs"]').textContent.includes('Artillery Mage'));
check('Bot-Tab: Nautilus, Ahri und Lee Sin nicht im Raster',!names().includes('Nautilus')&&!names().includes('Ahri')&&!names().includes('Lee Sin')&&[...m.c.querySelectorAll('[role="tab"][aria-selected="true"]')].length===1);
click(tab('Support'));
check('Filter "Support": exakt die 26 Supports, alle 11 neuen dabei, Nautilus hier, Jinx und Ahri nicht',names().length===26&&NEWS.every(n=>names().includes(n))&&names().includes('Nautilus')&&!names().includes('Jinx')&&!names().includes('Ahri'),String(names().length));
click(m.c.querySelector('[data-champ="Renata Glasc"]'));
check('Klick auf Renata Glasc setzt Champion und Rolle Support und schließt',champ==='Renata Glasc'&&role==='Support'&&!m.c.querySelector('#champ-panel'),champ+'/'+role);
click($b(m.c,'Champion wechseln'));
const inp=m.c.querySelector('#champ');const setv=v=>act(()=>{Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype,'value').set.call(inp,v);inp.dispatchEvent(new window.Event('input',{bubbles:true}))});
const probe=(v,want)=>{setv('Lux');setv(v);return role===want};
check('Eingabe setzt Bot: Aphelios, Kog\'Maw, Nilah, Jhin, Cait, Trist, Kog, Smold',['Aphelios',"Kog'Maw",'Nilah','Jhin','Cait','Trist','Kog','Smold'].every(v=>probe(v,'Botlane')));
check('Eingabe setzt Support: Bard, Renata Glasc, Seraphine, Blitz, Morg, Renata, Raka, Ali',['Bard','Renata Glasc','Seraphine','Blitz','Morg','Renata','Raka','Ali'].every(v=>probe(v,'Support')));
check('Zu kurze oder mehrdeutige Eingaben ändern die Rolle nicht: Ka, Va, Mo',['Ka','Va','Mo'].every(v=>{setv('Thresh');setv(v);return role==='Support'}));
setv('Blitz');act(()=>{inp.dispatchEvent(new window.FocusEvent('focusout',{bubbles:true}))});
check('Beim Verlassen des Feldes wird "Blitz" zu "Blitzcrank" (Rolle Support)',champ==='Blitzcrank'&&role==='Support',champ+'/'+role);
const dl=[...m.c.querySelectorAll('#champ-names option')].map(o=>o.getAttribute('value'));
check('Vorschlagsliste enthält alle neuen ADCs und Supports, ohne Dopplung',[...NEWB,...NEWS].every(n=>dl.includes(n))&&new Set(dl).size===dl.length&&ALL.every(({n})=>dl.includes(n)),String(dl.length));
m.unmount();document.body.innerHTML='<div id="root"></div>';
// ===== Voller Mastery-Lauf =====
const seed=(c,r)=>{LS.clear();LS.setItem('braingap.v2',JSON.stringify({rank:{step:12,lp:30},history:[],hearts:0,profile:{name:'Tester',role:r,champion:c,status:'online',note:'',startStep:12,hiddenMmr:1250,winStreak:0,icon:29},mastery:{},xp:0,placement:{played:0,wins:0,done:true},vip:false}))};
for(const [c,full,r,lab] of [['Aphelios','Aphelios','Botlane','Bot'],["Kog'Maw","Kog'Maw",'Botlane','Bot'],['Jhin','Jhin','Botlane','Bot'],['Renata Glasc','Renata Glasc','Support','Support'],['Seraphine','Seraphine','Support','Support'],['Cait','Caitlyn','Botlane','Bot'],['Blitz','Blitzcrank','Support','Support']]){
  seed(c,r);const a=mountEl(React.createElement(api.App));
  click([...a.c.querySelectorAll('button')].find(b=>b.textContent.includes('Champion Mastery Modus')&&!b.getAttribute('aria-label')));
  const rc=a.c.querySelector('[data-ready-modal]');const o1=!rc&&!!a.c.querySelector('[data-start-mastery]');   // v26: kein Ready Check
  const o2=a.c.querySelectorAll('[data-pick]').length===0;   // v26: keine Champion-Auswahl mit nur einem Champion
  const o3=a.c.querySelectorAll('[data-lineup]').length===10&&new RegExp(esc(full)).test(a.c.querySelector('[data-matchup]').textContent);
  click(a.c.querySelector('[data-start-mastery]'));tickSec(4);
  const o4=a.c.querySelectorAll('button[data-silent]').length===3&&!a.c.querySelector('[data-countdown]');
  const o5=new RegExp(esc(full)).test(a.c.textContent);
  check('Mastery-Lauf mit '+(c===full?c:c+' (zu '+full+')')+': ohne ohne Ready Check ('+lab+'), ohne Champion-Auswahl ('+full+', Ladebildschirm, Countdown, erstes Szenario mit '+full,o1&&o2&&o3&&o4&&o5,[o1,o2,o3,o4,o5].join(','));
  a.unmount();document.body.innerHTML='<div id="root"></div>';
}
// ===== Englisch =====
api.setLangGlobal('en');
const ae=mountEl(React.createElement(api.GlossaryTab));api.flushDom();click(ae.c.querySelector('[data-gloss-mode="champs"]'));click(ae.c.querySelector('[data-champ-role-filter="Support"]'));click(ae.c.querySelector('[data-champ-row="Milio"] button'));api.flushDom();
const DEW=/[äöüÄÖÜß]|\b(und|der|die|das|nicht|mit|für|von|zu|ist|im|auf|dein|Gegner|Welle|oder|aber|nur|noch|alle|keine|kein|wird|werden|sind|haben|Klasse|Rolle|Suche)\b/;
const w=document.createTreeWalker(ae.c,5);let nd=w.currentNode;const rest=[];while(nd){if(nd.nodeType===3){const x=nd.nodeValue.trim();if(x&&DEW.test(x))rest.push(x.slice(0,70))}nd=w.nextNode()}
check('Englisch: Support-Ansicht und Steckbrief (Milio) ohne deutsche Reste',rest.length===0,rest.slice(0,3).join(' | '));
ae.unmount();api.setLangGlobal('de');
console.log(res.every(Boolean)?'\nALLE TESTS BESTANDEN':'\nTESTS FEHLGESCHLAGEN: '+res.filter(x=>!x).length);
