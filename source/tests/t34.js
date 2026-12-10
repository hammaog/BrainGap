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
let __bgapi;window.__BG_TEST_HOOK__=o=>{__bgapi=o};new Function('require','window','document','localStorage',fs.readFileSync(BGDIR+'/app.js','utf8'))(require,window,document,localStorage);delete window.__BG_TEST_HOOK__;const api=__bgapi;api.FEATURES.social=true;api.FEATURES.monetization=true;   /* v26: diese Suite prüft Freunde, Werbung und VIP, die per Schalter ausgeblendet sind */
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
window.scrollTo=()=>{};window.HTMLElement.prototype.scrollIntoView=()=>{};
const SRCX=fs.readFileSync(process.argv[2],'utf8');
const $b=(root,t)=>[...root.querySelectorAll('button')].find(b=>b.textContent.includes(t));
const hist=n=>Array.from({length:n},(_,i)=>({champion:['Lux','Jinx','Jax','Ahri','Thresh','Zed','Leona'][i%7],role:'Ranked Match',lp:i%2?-14:22,mp:i%2?50:350,ts:1000+i}));
const seed=(n)=>{LS.clear();LS.setItem('braingap.v2',JSON.stringify({rank:{step:12,lp:30},history:hist(n),hearts:3,profile:{name:'Tester',role:'Midlane',champion:'Lux',status:'online',note:'Grinde heute Master!',startSnap:0,startStep:12,hiddenMmr:1250,winStreak:0,icon:29},mastery:{Jax:{mp:800,runs:2}},xp:0}))};
const toProfile=m=>click([...m.c.querySelectorAll('nav button')].find(b=>b.textContent.includes('Profil')));
const pos=(m,el)=>{const all=[...m.c.querySelectorAll('*')];return all.indexOf(el)};
seed(5);let m=mountEl(React.createElement(api.App));toProfile(m);
const hd=m.c.querySelector('[data-profile-header]'),sn=m.c.querySelector('[data-statusnote]'),pick=$b(m.c,'Champion wechseln'),sup=m.c.querySelector('[data-supporter]'),hs=m.c.querySelector('[data-history]'),st=m.c.querySelector('[data-settings]'),mas=[...m.c.querySelectorAll('div')].find(d=>d.textContent.includes('Meister-Champion')&&d.className.includes('rounded-xl'));
check('Alle Bereiche vorhanden: Header, Status & Notiz, Champion-Banner, Mastery, Supporter, Historie, Einstellungen',!!hd&&!!sn&&!!pick&&!!mas&&!!sup&&!!hs&&!!st);
check('Status & Notiz liegen im Profil-Header (direkt unter Icon, Name, Level, Rang)',hd.contains(sn)&&hd.textContent.includes('Tester')&&hd.textContent.includes('Lv. 1')&&/Gold|Silver|Platinum|Bronze|Iron|Emerald|Diamond/.test(hd.textContent)&&pos(m,sn)>pos(m,hd.querySelector('[data-emblem]')));
const order=[hd,pick,mas,sup,hs,st].map(e=>pos(m,e));
check('Finale Reihenfolge: 1 Header (mit Status & Notiz), 2 Main-Champion-Banner, 3 Mastery, 4 Supporter, 5 Historie, 6 Einstellungen',order.every((v,i)=>i===0||v>order[i-1]),order.join(' < '));
check('Supporter-Karte steht DIREKT über der Match-Historie (nebeneinander im selben Container)',sup.nextElementSibling===hs&&sup.parentElement===hs.parentElement);
check('Supporter-Karte: Titel "🌟 Werde Supporter (2 €)", 3 Vorteile (✨ 100% werbefrei lernen, 🛡️ Goldener Hextech-Profilrahmen, 👑 Exklusives Supporter-Badge) und Button "Jetzt Unterstützer werden"',sup.querySelector('div').textContent==='🌟 Werde Supporter (2 €)'&&/text-amber-400/.test(sup.querySelector('div').className)&&[...sup.querySelectorAll('li')].map(l=>l.textContent).join('|')==='✨100% werbefrei lernen|🛡️Goldener Hextech-Profilrahmen|👑Exklusives Supporter-Badge'&&$b(sup,'Jetzt Unterstützer werden')&&/w-full/.test($b(sup,'Jetzt Unterstützer werden').className)&&/from-amber-600 to-amber-500/.test($b(sup,'Jetzt Unterstützer werden').className));
check('Supporter-Karte ohne Clipping-Ursachen: h-auto w-full shrink-0, kein overflow-hidden, keine feste Höhe, p-4, rounded-2xl, Hextech-Gradient',/\bh-auto\b/.test(sup.className)&&/\bw-full\b/.test(sup.className)&&/\bshrink-0\b/.test(sup.className)&&!/overflow-hidden/.test(sup.className)&&!/(^|\s)(max-|min-)?h-\d|h-\[/.test(sup.className)&&/\bp-4\b/.test(sup.className)&&/rounded-2xl/.test(sup.className)&&/border-amber-500\/40/.test(sup.className)&&/from-amber-950\/30 via-slate-900\/60 to-slate-950\/80/.test(sup.className)&&!sup.querySelector('.overflow-hidden'));
check('Wurzel-Fix: der scrollbare Profil-Container lässt keine Karte schrumpfen ([&>*]:shrink-0, min-h-0)',/\[&>\*\]:shrink-0/.test(m.c.querySelector('[data-profile-scroll]').className)&&/min-h-0/.test(m.c.querySelector('[data-profile-scroll]').className)&&!SRCX.includes('overflow-hidden rounded-2xl border-2 border-[#C89B3C]'));
// Status & Notiz
const sel=m.c.querySelector('#status');
check('Status: Auswahl zeigt "🟢 Online" und lässt sich wechseln (Im Match / Away)',sel.options[sel.selectedIndex].textContent==='🟢 Online'&&sel.options.length===3);
click(sel);sel.value='match';sel.dispatchEvent(new window.Event('change',{bubbles:true}));
check('Status-Wechsel wird gespeichert',JSON.parse(LS.getItem('braingap.v2')).profile.status==='match');
check('Notiz wird in Anführungszeichen angezeigt, Stift-Button zum Bearbeiten vorhanden',m.c.querySelector('[data-note]').textContent==='„Grinde heute Master!“'&&!!m.c.querySelector('[aria-label="Notiz bearbeiten"]')&&!!m.c.querySelector('[aria-label="Notiz bearbeiten"] svg'));
click(m.c.querySelector('[aria-label="Notiz bearbeiten"]'));
const inp=m.c.querySelector('#note');
check('Stift öffnet das Eingabefeld mit der aktuellen Notiz, Zähler 0-80 und Speichern-Button',!!inp&&inp.value==='Grinde heute Master!'&&inp.maxLength===80&&!!$b(m.c,'Speichern'));
const setNoteVal=(el,v)=>{const d=Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype,'value');d.set.call(el,v);el.dispatchEvent(new window.Event('input',{bubbles:true}))};
setNoteVal(inp,'Duo mit Anna');
check('Bis zum Speichern ändert sich das gespeicherte Profil nicht',JSON.parse(LS.getItem('braingap.v2')).profile.note==='Grinde heute Master!');
click(m.c.querySelector('[aria-label="Notiz speichern"]'));
check('Speichern schreibt die Notiz ins Profil und schließt das Feld',JSON.parse(LS.getItem('braingap.v2')).profile.note==='Duo mit Anna'&&!m.c.querySelector('#note')&&m.c.querySelector('[data-note]').textContent==='„Duo mit Anna“');
click(m.c.querySelector('[aria-label="Notiz bearbeiten"]'));setNoteVal(m.c.querySelector('#note'),'');click(m.c.querySelector('[aria-label="Notiz speichern"]'));
check('Leere Notiz zeigt den Platzhalter "Notiz hinzufügen …"',m.c.querySelector('[data-note]').textContent==='Notiz hinzufügen …');
// Main-Champion-Banner
check('Main-Champion-Banner: Porträt, Name "Lux", Rolle/Stufe/MP und Button "Champion wechseln ▾"',pick.textContent==='Champion wechseln ▾'&&m.c.textContent.includes('Lux')&&pick.getAttribute('aria-expanded')==='false'&&!m.c.querySelector('#champ-panel'));
click(pick);
check('Klick klappt die Kacheln sanft auf (slidedown, ein einziges Raster) und der Button wird zu "Schließen ▴"',!!m.c.querySelector('#champ-panel.slidedown')&&m.c.querySelectorAll('#champ-panel [data-champ-grid] button[data-champ]').length===171&&!m.c.querySelector('#champ-panel [data-champ-extra]')&&$b(m.c,'Schließen').getAttribute('aria-expanded')==='true');
click(m.c.querySelector('#champ-panel button[data-champ="Ahri"]'));
check('Auswahl eines Champions übernimmt ihn und klappt die Liste automatisch zu',JSON.parse(LS.getItem('braingap.v2')).profile.champion==='Ahri'&&!m.c.querySelector('#champ-panel'));
// Historie
let rows=()=>m.c.querySelectorAll('[data-history-row]').length;
check('Match-Historie: bei 5 gespielten Spielen sind standardmäßig nur die letzten 2 sichtbar',rows()===2&&hs.getAttribute('data-history-open')==='false');
const tg=m.c.querySelector('[data-history-toggle]');
check('Darunter steht der Button "📜 Weitere Spiele anzeigen ▼" (aria-expanded=false)',tg.textContent==='📜 Weitere Spiele anzeigen ▼'&&tg.getAttribute('aria-expanded')==='false'&&hs.lastElementChild===tg);
click(tg);
check('Klick klappt den Rest auf (alle 5 Spiele, sanft), der Button wird zu "Weniger anzeigen ▲"',rows()===5&&!!m.c.querySelector('#history-rest.slidedown')&&m.c.querySelector('[data-history-toggle]').textContent==='📜 Weniger anzeigen ▲');
click(m.c.querySelector('[data-history-toggle]'));
check('Zweiter Klick klappt wieder auf 2 Spiele zu',rows()===2&&m.c.querySelector('[data-history-toggle]').textContent==='📜 Weitere Spiele anzeigen ▼');
const first=m.c.querySelector('[data-history-row]');
check('Neueste Spiele zuerst (Lux vor Jinx), Format "+22 LP" und "+350 MP"',first.textContent.includes('Lux')&&first.textContent.includes('+22 LP')&&first.textContent.includes('+350 MP'));
// Einstellungen
check('Einstellungen (ganz unten): Hextech-Schild, Account-Name und "Abmelden und Profil löschen"; Status/Notiz sind dort nicht mehr doppelt',st.querySelector('#pname')&&/Hextech-Schild/.test(st.textContent)&&/Abmelden und Profil löschen/.test(st.textContent)&&!st.querySelector('#status')&&!st.querySelector('#note')&&m.c.querySelectorAll('#status').length===1);
click($b(st,'Abmelden'));
check('Abmelden verlangt weiterhin eine zweite Bestätigung',/Nochmal tippen/.test(st.textContent)&&!!LS.getItem('braingap.v2'));
m.unmount();
// Randfälle der Historie
seed(2);m=mountEl(React.createElement(api.App));toProfile(m);
check('Bei genau 2 Spielen gibt es keinen Aufklapp-Button',m.c.querySelectorAll('[data-history-row]').length===2&&!m.c.querySelector('[data-history-toggle]'));
m.unmount();
seed(0);m=mountEl(React.createElement(api.App));toProfile(m);
check('Ohne Spiele erscheint der Leer-Hinweis und kein Button',m.txt().includes('Pentakill beginnt')&&!m.c.querySelector('[data-history-toggle]'));
m.unmount();
seed(20);m=mountEl(React.createElement(api.App));toProfile(m);click(m.c.querySelector('[data-history-toggle]'));
check('Bei 20 gespeicherten Spielen zeigt das Aufklappen alle 20 an',m.c.querySelectorAll('[data-history-row]').length===20);
// Freunde-/Anfragen-Tab bleiben erreichbar, Header (mit Status & Notiz) bleibt sichtbar
click([...m.c.querySelectorAll('[role="tab"], button')].find(b=>/^Freunde/.test(b.textContent.trim())));
check('Freunde-Tab erreichbar, Header mit Status & Notiz bleibt oben',!!m.c.querySelector('[data-statusnote]')&&!m.c.querySelector('[data-supporter]'));
m.unmount();
console.log(res.every(Boolean)?'\nALLE TESTS BESTANDEN':'\nTESTS FEHLGESCHLAGEN: '+res.filter(x=>!x).length);
