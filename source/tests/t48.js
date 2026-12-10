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
const $b=(root,t)=>[...root.querySelectorAll('button')].find(b=>b.textContent.includes(t));
const seed=(extra={})=>{LS.clear();LS.setItem('braingap.v2',JSON.stringify({rank:{step:12,lp:30},history:[],hearts:3,profile:{name:'Tester',role:'Midlane',champion:'Lux',status:'online',note:'',startStep:12,hiddenMmr:1250,winStreak:0,icon:29},mastery:{},xp:0,placement:{played:0,wins:0,done:true},vip:false,...extra}))};
const DEW=/[äöüÄÖÜß]|\b(erledigt|Stufe|Niederlagen|Freunde|Anfragen|abgeschlossen|offen|Minuten|Sekunden|Beschwörer|Spieler|heute|Herz|Herzen|Rang|wurde|wurden|einen|eine|einem|einer|vom|zum|zur|beim|durch|über|nach|vor|aus|bei|auch|sich|dass|wenn|weil|denn|damit|dann|schon|sehr|mehr|euch|uns|wir|kannst|hast|bist|musst|Gegnern|Spielern|Fragen|Antwort|Auswahl|Karte|Leben|Tage|Tag|gewonnen|verloren|Sieg|bereit|fertig|gesichert|Liga|Rangliste|Einstellungen|Profil|und|der|die|das|nicht|mit|für|von|zu|ist|im|auf|dein|deine|deinen|du|ihr|euer|eure|Gegner|Spiel|Spiele|Runde|Phase|Frage|Fragen|Zurück|Weiter|wird|werden|sind|kein|keine|haben|dich|Welle|Turm|Herzen|Niederlage|oder|aber|nur|noch|alle|jetzt|bitte|Nochmal|Schließen|Öffnen|Hinzufügen|Abbrechen|Speichern|Einstellungen|Rolle|Wähle)\b/;
const leftovers=(root)=>{const out=new Set();const w=document.createTreeWalker(root,5);let n=w.currentNode;while(n){if(n.nodeType===3){const t=n.nodeValue.trim();if(t&&DEW.test(t))out.add(t.slice(0,90))}else if(n.getAttribute){for(const a of ['aria-label','title','placeholder','alt']){const v=n.getAttribute(a);if(v&&DEW.test(v))out.add('['+a+'] '+v.slice(0,80))}}n=w.nextNode()}return [...out]};
const report=(name,root)=>{api.flushDom();const l=leftovers(root);console.log((l.length?'  REST ':'  ok   ')+name+(l.length?' ('+l.length+'): '+l.slice(0,8).join(' | '):''));return l.length};
let miss=0;
// ===== Laufzeit-Umschalter =====
seed();let app=mountEl(React.createElement(api.App));
check('Header (Dashboard): kein Sprachumschalter mehr',!app.c.querySelector('header [data-lang-toggle]')&&!app.c.querySelector('header [data-lang]'));
click([...app.c.querySelectorAll('nav button')].find(b=>/Profil/.test(b.textContent)));
const tg=app.c.querySelector('[data-settings-lang] [data-lang-toggle]');
check('Profil > Einstellungen: [🌐 DE | EN] vorhanden, DE aktiv',!!tg&&tg.querySelector('[data-lang="de"]').getAttribute('aria-pressed')==='true'&&tg.querySelector('[data-lang="en"]').getAttribute('aria-pressed')==='false');
check('Der Umschalter existiert nur einmal in der ganzen App',app.c.querySelectorAll('[data-lang-toggle]').length===1);
const navErr=[];const oerr=console.error;console.error=(...a)=>{navErr.push(String(a[0]).slice(0,80))};
click(tg.querySelector('[data-lang="en"]'));
const ov=document.querySelector('[data-lang-switch]');
check('Klick auf EN blendet sofort das Hextech-Overlay ein (Vollbild, Hintergrund #030a12)',!!ov&&ov.getAttribute('data-lang-switch')==='en'&&/(#030a12|rgb\(3, ?10, ?18\))/i.test(ov.style.background||ov.style.backgroundColor)&&ov.style.position==='fixed'&&(ov.style.inset==='0px'||ov.style.top==='0px'));
check('Overlay: Logo, goldener Ladebalken (#c8aa6e) und Status-Text "Switching language to English..."',!!ov.querySelector('[data-lang-logo]')&&/BrainGap/.test(ov.textContent)&&/(#c8aa6e|rgb\(200, ?170, ?110\))/i.test(ov.querySelector('[data-lang-bar]').style.background||ov.querySelector('[data-lang-bar]').style.backgroundColor)&&ov.querySelector('[data-lang-switch-text]').textContent==='Switching language to English...');
check('Overlay-Layout (320/360 px): Flex-Spalte mittig zentriert, overflow hidden, Balkenbreite min(260px, 72vw), Text bricht um',ov.style.display==='flex'&&ov.style.flexDirection==='column'&&ov.style.alignItems==='center'&&ov.style.justifyContent==='center'&&ov.style.overflow==='hidden'&&/min\(260px, ?72vw\)/.test(ov.querySelector('[data-lang-bar-track]').style.width)&&ov.querySelector('[data-lang-switch-text]').style.maxWidth==='100%'&&/anywhere|break-word/.test(ov.querySelector('[data-lang-switch-text]').style.overflowWrap)&&ov.style.boxSizing==='border-box');
check('Balken füllt in 1,2 s von 0 auf 100 % (CSS-Animation bgFill 1.2s linear)',/\.lang-bar \{[^}]*width:0%[^}]*animation:bgFill 1\.2s linear forwards/.test(fs.readFileSync(process.argv[2],'utf8'))&&/@keyframes bgFill \{ from\{width:0%\} to\{width:100%\} \}/.test(fs.readFileSync(process.argv[2],'utf8')));
check('Vor Ablauf der Animation ist noch nichts gespeichert und kein Reload ausgelöst',LS.getItem('braingap_lang')!=='en'&&!navErr.some(x=>/navigation/.test(x)));
tick(600);
check('Nach 0,6 s läuft die Animation noch (Overlay sichtbar, nichts gespeichert)',!!document.querySelector('[data-lang-switch]')&&LS.getItem('braingap_lang')!=='en');
click(document.querySelector('[data-lang-switch]')?tg.querySelector('[data-lang="de"]'):tg);
check('Doppelklick während des Wechsels wird ignoriert (weiter Ziel EN)',document.querySelectorAll('[data-lang-switch]').length===1&&document.querySelector('[data-lang-switch]').getAttribute('data-lang-switch')==='en');
tick(500);
check('Kurz vor 1,2 s: Overlay noch aktiv (pointer-events nicht none), nichts gespeichert',document.querySelector('[data-lang-switch]').style.pointerEvents!=='none'&&LS.getItem('braingap_lang')!=='en');
tick(200);
console.error=oerr;
check('Mit Ablauf von 1,2 s wird das Overlay auf pointer-events: none gesetzt',(()=>{const e=document.querySelector('[data-lang-switch]');return !e||e.style.pointerEvents==='none'})());
check('Nach 1,2 s: Sprache gespeichert (braingap_lang und Spielstand) und Reload ausgelöst',LS.getItem('braingap_lang')==='en'&&JSON.parse(LS.getItem('braingap.v2')).lang==='en'&&navErr.some(x=>/navigation/.test(x)),navErr.join('|'));
/* Overlay ist ein Portal in document.body: React räumt ihn beim unmount selbst ab (v22) */
// Neustart simulieren: der Reload initialisiert die App direkt in der neuen Sprache
app.unmount();api.setLangGlobal('en');app=mountEl(React.createElement(api.App));api.flushDom();
check('Nach dem Neustart ist das Dashboard sauber englisch',app.txt().includes('Daily Missions')&&!app.txt().includes('Tägliche Missionen')&&app.txt().includes('Champion Mastery Mode'),app.txt().slice(0,160));
miss+=report('Dashboard',app.c);
check('Header bleibt auch auf Englisch ohne Umschalter',!app.c.querySelector('header [data-lang-toggle]'));
click([...app.c.querySelectorAll('nav button')].find(b=>/Profile/.test(b.textContent)));api.flushDom();
click(app.c.querySelector('[data-settings-lang] [data-lang="de"]'));
const ov2=document.querySelector('[data-lang-switch]');
check('Wechsel zu DE: Overlay mit "Sprache wird auf Deutsch umgestellt..."',!!ov2&&ov2.querySelector('[data-lang-switch-text]').textContent==='Sprache wird auf Deutsch umgestellt...');
tick(1300);
check('Klick auf DE speichert deutsch nach der Animation (Reload)',LS.getItem('braingap_lang')==='de'&&JSON.parse(LS.getItem('braingap.v2')).lang==='de');
/* Overlay ist ein Portal in document.body: React räumt ihn beim unmount selbst ab (v22) */
app.unmount();api.setLangGlobal('de');app=mountEl(React.createElement(api.App));
check('Nach dem Neustart auf DE sind alle Texte wieder deutsch',app.txt().includes('Tägliche Missionen')&&!app.txt().includes('Daily Missions'));
api.setLangGlobal('en');app.unmount();seed();app=mountEl(React.createElement(api.App));api.flushDom();
// Missionen
click(app.c.querySelector('[data-missions-tile]'));miss+=report('Missions-Pop-up',app.c);click(app.c.querySelector('[data-missions-close]'));
// Modus-Info
click([...app.c.querySelectorAll('button[aria-label]')].find(b=>/Info about Daily Run|Info zu Daily Run/.test(b.getAttribute('aria-label'))));miss+=report('Modus-Info',app.c);
const cl=$b(app.c,'Close')||$b(app.c,'Got it');if(cl)click(cl);
// Übung
click([...app.c.querySelectorAll('button')].find(b=>/Practice Mode/.test(b.textContent)&&!b.getAttribute('aria-label')));miss+=report('Übungs-Setup',app.c);
// Ranked-Setup
app.unmount();seed();app=mountEl(React.createElement(api.App));api.setLangGlobal('en');
click([...app.c.querySelectorAll('button')].find(b=>b.textContent.includes('Ranked Match')&&!b.getAttribute('aria-label')));miss+=report('Ranked-Setup',app.c);
app.unmount();
// Profil und Tabs
seed();app=mountEl(React.createElement(api.App));api.setLangGlobal('en');
click([...app.c.querySelectorAll('nav button')].find(b=>/Profile|Profil/.test(b.textContent)));
miss+=report('Profil',app.c);
const tabs=[...app.c.querySelectorAll('[role="tab"]')];
for(const t of tabs){click(t);miss+=report('Profil-Tab '+t.textContent.trim().slice(0,22),app.c)}
click([...app.c.querySelectorAll('nav button')].find(b=>/Leaderboard/.test(b.textContent)));miss+=report('Leaderboard',app.c);
app.unmount();
// Onboarding
LS.clear();api.setLangGlobal('en');app=mountEl(React.createElement(api.App));miss+=report('Onboarding',app.c);app.unmount();
console.log('Bildschirme mit deutschen Resten:',miss);
console.log(res.every(Boolean)?'\nALLE TESTS BESTANDEN':'\nTESTS FEHLGESCHLAGEN: '+res.filter(x=>!x).length);
