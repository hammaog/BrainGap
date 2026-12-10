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
window.scrollTo=()=>{};window.HTMLElement.prototype.scrollIntoView=()=>{};
const ms=f=>{const t=process.hrtime.bigint();f();return Number(process.hrtime.bigint()-t)/1e6};
const norm=n=>n.toLowerCase().replace(/[^a-z]/g,'');
const TOP=Object.keys(api.ROLE_POOL.Toplane);
const OLD=['Gwen','Malphite','Ornn','Renekton','Darius','Fiora','Jax','Camille','Sion','Aatrox','Gnar','Garen','Sett'];
const WANT=['Camille','Fiora','Gwen','Illaoi','Jax',"K'Sante",'Kayle','Kled','Ornn','Riven','Sett','Shen','Sion','Urgot','Volibear','Yorick'];
const B5=['Kennen','Olaf','Gragas','Tahm Kench','Ambessa',"Bel'Veth",'Briar','Maokai','Ekko','Akshan','Aurora','Heimerdinger','Mel','Yunara','Brand','Zilean'];
const NEW=TOP.filter(n=>!OLD.includes(n)&&!B5.includes(n));
check('Bestand: die 13 bisherigen Toplaner sind weiter im Pool',OLD.every(n=>TOP.includes(n)));
check('Alle genannten Toplaner sind vorhanden (Camille, Fiora, Gwen, Illaoi, Jax, K\'Sante, Kayle, Kled, Ornn, Riven, Sett, Shen, Sion, Urgot, Volibear, Yorick)',WANT.every(n=>TOP.includes(n)),WANT.filter(n=>!TOP.includes(n)).join(','));
check('Batch 1: 26 neue Toplaner (plus 5 aus dem Schlusspaket), insgesamt 44 im Pool, keine Dopplung',NEW.length===26&&TOP.length===44&&new Set(TOP.map(norm)).size===44,NEW.length+'/'+TOP.length);
const others=['Jungle','Midlane','Botlane','Support'].flatMap(r=>Object.keys(api.ROLE_POOL[r]).map(norm));
check('Kein neuer Toplaner taucht in einer anderen Rolle doppelt auf',NEW.every(n=>!others.includes(norm(n))));
const CLS=new Set(['Juggernaut','Diver','Tank','Skirmisher','Specialist','Bruiser','Battlemage','Burst Mage','Vanguard']);
check('Jeder der 44 Toplaner hat einen Steckbrief (Klasse, Power-Spikes, Identität & Win-Condition, Counter-Tipp), Klasse aus der Liste',TOP.every(n=>{const p=api.CHAMP_PROFILE[norm(n)];return p&&p.length===4&&p.every(x=>typeof x==='string'&&x.length>3)&&p.slice(1).every(x=>x.length>20)&&CLS.has(p[0])}),TOP.filter(n=>!api.CHAMP_PROFILE[norm(n)]).join(','));
check('Jeder Pool-Champion hat eine Info-Karte (CHAMP_INFO): 62 bisherige plus 26 Toplaner, 22 Jungler, 22 Midlaner, 23 Bot/Support und 16 aus dem Schlusspaket = 171',Object.keys(api.CHAMP_INFO).length===171&&['Toplane','Jungle','Midlane','Botlane','Support'].every(r=>Object.keys(api.ROLE_POOL[r]).every(n=>api.CHAMP_INFO[n])),String(Object.keys(api.CHAMP_INFO).length));
check('Info-Karten haben 3 Traits und einen Satz',Object.values(api.CHAMP_INFO).every(e=>e.length===4&&e.slice(0,3).every(t=>t)&&e[3].length>20));
check('Spieldaten explizit gesetzt: Schadensart, Stil, Archetyp-Tags (keine Platzhalter-Defaults)',NEW.every(n=>{const k=norm(n);return ['AD','AP','MIX'].includes(api.dmgOf(n,'Toplane'))&&api.champTags(n,'Toplane').length>=1&&api.styleOf(n,'Toplane')}),'');
check('Schadensprofile: Mordekaiser, Teemo, Cho\'Gath, Rumble, Singed und Vladimir sind AP, Kayle, Shen und Volibear gemischt',['Mordekaiser','Teemo',"Cho'Gath",'Rumble','Singed','Vladimir'].every(n=>api.dmgOf(n,'Toplane')==='AP')&&['Kayle','Shen','Volibear'].every(n=>api.dmgOf(n,'Toplane')==='MIX'));
check('Harter CC für passende Toplaner (Pantheon, Poppy, Shen, Volibear, K\'Sante, Wukong), nicht für Teemo oder Nasus',['Pantheon','Poppy','Shen','Volibear',"K'Sante",'Wukong'].every(n=>api.isHardCc(n))&&!api.isHardCc('Teemo')&&!api.isHardCc('Nasus'));
check('Anzeigenamen stimmen (K\'Sante, Cho\'Gath, Dr. Mundo, Wukong)',["K'Sante","Cho'Gath",'Dr. Mundo','Wukong'].every(n=>api.champLabel(n)===n)&&api.champLabel('ksante')==="K'Sante"&&api.champLabel('drmundo')==='Dr. Mundo');
check('Icon-IDs (Data Dragon): KSante, Chogath, DrMundo, MonkeyKing, Illaoi',api.ddName("K'Sante")==='KSante'&&api.ddName("Cho'Gath")==='Chogath'&&api.ddName('Dr. Mundo')==='DrMundo'&&api.ddName('Wukong')==='MonkeyKing'&&api.ddName('Illaoi')==='Illaoi');
// ===== Übersetzung =====
api.setLangGlobal('en');
const idt=new Set(['Frontline','Lockdown','Snowball','Sustain','Pick','Burst','Initiator','Engage','Poke','Splitpush','Roam','Wave-Clear','Juggernaut','Diver','Tank','Skirmisher','Specialist','Bruiser','Battlemage']);
let miss=[],long=[];
for(const n of TOP){const p=api.CHAMP_PROFILE[norm(n)];for(const x of p.slice(1)){const e=api.T(x);if(e===x)miss.push(n+': '+x.slice(0,40));if(x.length>=700||e.length>=700)long.push(n)}}
for(const n of NEW){const e=api.CHAMP_INFO[n];const b=api.T(e[3]);if(b===e[3])miss.push(n+' Blurb');if(e[3].length>=700||b.length>=700)long.push(n);e.slice(0,3).forEach(t=>{if(api.T(t)===t&&!idt.has(t))miss.push(n+' Trait '+t)})}
check('Zweisprachig: alle Steckbrief-Felder und Info-Texte der 39 Toplaner sind im englischen Wörterbuch (keine Lücken)',miss.length===0,miss.slice(0,4).join(' | '));
check('Jeder Text bleibt unter 700 Zeichen (Übersetzer-Grenze), auf Deutsch und Englisch',long.length===0,long.join(','));
check('Die Texte stehen als exakte Treffer im Wörterbuch (nicht über Vorlagen)',TOP.every(n=>api.CHAMP_PROFILE[norm(n)].slice(1).every(x=>api.EN_UI[x]!==undefined)));
api.setLangGlobal('de');
// ===== Oberfläche =====
const app=mountEl(React.createElement(api.GlossaryTab));
check('Glossar: Standard bleibt die Begriffe-Ansicht (Suchfeld, Gruppen) und der Umschalter Begriffe | Champions ist da',!!app.c.querySelector('[data-gloss-search]')&&!!app.c.querySelector('[data-gloss-mode="champs"]')&&app.c.querySelector('[data-gloss-mode="terms"]').getAttribute('aria-pressed')==='true');
let t=ms(()=>click(app.c.querySelector('[data-gloss-mode="champs"]')));
const rows=()=>[...app.c.querySelectorAll('[data-champ-row]')];
const ALLN=['Toplane','Jungle','Midlane','Botlane','Support'].flatMap(r=>Object.keys(api.ROLE_POOL[r])).length;
check('Champions-Ansicht listet alle Pool-Champions ('+ALLN+') und rendert flott (unter 1,5 s)',rows().length===ALLN&&t<1500,rows().length+' Zeilen, '+Math.round(t)+' ms');
check('Rollenfilter: Alle, Top, Jungle, Mid, Bot, Support mit Anzahl',[...app.c.querySelectorAll('[data-champ-role-filter]')].map(b=>b.getAttribute('data-champ-role-filter')).join(',')==='Alle,Toplane,Jungle,Midlane,Botlane,Support'&&/Top\s*44/.test(app.c.querySelector('[data-champ-role-filter="Toplane"]').textContent));
t=ms(()=>click(app.c.querySelector('[data-champ-role-filter="Toplane"]')));
check('Filter "Top": genau die 44 Toplaner, alle anderen Rollen ausgeblendet, Wechsel unter 500 ms',rows().length===44&&rows().every(r=>r.getAttribute('data-champ-role')==='Toplane')&&t<500,rows().length+' / '+Math.round(t)+' ms');
check('Die neuen Toplaner stehen in der gefilterten Liste (Illaoi, K\'Sante, Kayle, Kled, Riven, Shen, Urgot, Volibear, Yorick)',['Illaoi',"K'Sante",'Kayle','Kled','Riven','Shen','Urgot','Volibear','Yorick'].every(n=>app.c.querySelector('[data-champ-row="'+n.replace(/"/g,'\\"')+'"]')));
check('Filter "Top" blendet z. B. Lux, Thresh und Lee Sin aus',!app.c.querySelector('[data-champ-row="Lux"]')&&!app.c.querySelector('[data-champ-row="Thresh"]')&&!app.c.querySelector('[data-champ-row="Lee Sin"]'));
const imgs=[...app.c.querySelectorAll('[data-champ-row] img')];
check('Flüssiges Scrollen: Porträts laden verzögert (loading=lazy, decoding=async), Zeilen mit content-visibility',imgs.length>=39&&imgs.every(i=>i.getAttribute('loading')==='lazy'&&i.getAttribute('decoding')==='async')&&rows().every(r=>/content-visibility: ?auto/.test(r.getAttribute('style')||'')));
const si=app.c.querySelector('[data-champ-search]');
act(()=>{const set=Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype,'value').set;set.call(si,'sante');si.dispatchEvent(new window.Event('input',{bubbles:true}))});
check('Suche "sante" findet K\'Sante (auch ohne Apostroph)',rows().length===1&&rows()[0].getAttribute('data-champ-row')==="K'Sante");
act(()=>{const set=Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype,'value').set;set.call(si,'mundo');si.dispatchEvent(new window.Event('input',{bubbles:true}))});
check('Suche "mundo" findet Dr. Mundo',rows().length===1&&rows()[0].getAttribute('data-champ-row')==='Dr. Mundo');
act(()=>{const set=Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype,'value').set;set.call(si,'xyzxyz');si.dispatchEvent(new window.Event('input',{bubbles:true}))});
check('Kein Treffer: Hinweis "Kein Champion gefunden."',rows().length===0&&!!app.c.querySelector('[data-champ-empty]'));
act(()=>{const set=Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype,'value').set;set.call(si,'');si.dispatchEvent(new window.Event('input',{bubbles:true}))});
// Steckbrief aufklappen
const open=n=>click(app.c.querySelector('[data-champ-row="'+n+'"] button'));
open("K'Sante");
const d=app.c.querySelector('[data-champ-detail]');
check('Aufklappen zeigt den Steckbrief: Klasse, Power-Spikes, Identität & Win-Condition, Counter-Tipp, ID und Hinweis',!!d&&['cls','spikes','win','counter'].every(k=>d.querySelector('[data-champ-field="'+k+'"]'))&&/Tank/.test(d.querySelector('[data-champ-field="cls"]').textContent)&&/ID: KSante/.test(d.querySelector('[data-champ-note]').textContent)&&/keine offiziellen Riot-Daten/.test(d.textContent));
check('Die Zeile zeigt Rolle, Klasse und Schadens-Badge (Top, Tank, AD)',/Top/.test(app.c.querySelector('[data-champ-row="K\'Sante"]').textContent)&&app.c.querySelector('[data-champ-row="K\'Sante"] [data-champ-class]').textContent==='Tank'&&/AD/.test(app.c.querySelector('[data-champ-row="K\'Sante"]').textContent));
open('Yorick');
check('Es ist immer nur ein Steckbrief offen (Akkordeon)',app.c.querySelectorAll('[data-champ-detail]').length===1&&!!app.c.querySelector('[data-champ-row="Yorick"] [data-champ-detail]'));
check('Der Button ist per aria-expanded bedienbar',app.c.querySelector('[data-champ-row="Yorick"] button').getAttribute('aria-expanded')==='true'&&app.c.querySelector('[data-champ-row="Sion"] button').getAttribute('aria-expanded')==='false');
// andere Rollen: Steckbrief ohne Spezialfelder, aber mit Info-Karte
click(app.c.querySelector('[data-champ-role-filter="Support"]'));open('Thresh');
check('Andere Rollen (Support, Thresh): Traits, Info-Satz und Steckbrief (Klasse Catcher), Filter stimmt',rows().every(r=>r.getAttribute('data-champ-role')==='Support')&&!!app.c.querySelector('[data-champ-detail="Thresh"] [data-champ-blurb]')&&/Catcher/.test(app.c.querySelector('[data-champ-detail="Thresh"] [data-champ-field="cls"]').textContent));
click(app.c.querySelector('[data-champ-role-filter="Alle"]'));
t=ms(()=>{click(app.c.querySelector('[data-champ-role-filter="Toplane"]'));click(app.c.querySelector('[data-champ-role-filter="Alle"]'));click(app.c.querySelector('[data-champ-role-filter="Support"]'))});
check('Schnelles Hin- und Herschalten der Filter (3 Wechsel) bleibt flüssig (unter 1 s)',t<1000,Math.round(t)+' ms');
// ===== Englisch =====
const DEW=/[äöüÄÖÜß]|\b(und|der|die|das|nicht|mit|für|von|zu|ist|im|auf|dein|du|ihr|Gegner|Welle|Turm|oder|aber|nur|noch|alle|keine|kein|wird|werden|sind|haben|Klasse|Rolle|Suche|Filter)\b/;
api.setLangGlobal('en');click(app.c.querySelector('[data-champ-role-filter="Toplane"]'));open('Volibear');api.flushDom();
const w=document.createTreeWalker(app.c,5);let n=w.currentNode;const rest=[];while(n){if(n.nodeType===3){const x=n.nodeValue.trim();if(x&&DEW.test(x))rest.push(x.slice(0,70))}n=w.nextNode()}
check('Englisch: Champions-Ansicht, Steckbrief und Filter ohne deutsche Reste',rest.length===0,rest.slice(0,4).join(' | '));
check('Englisch: Labels "Class", "Power Spikes", "Identity & Win Condition", "Counter Tip", "All", "Terms"',['Class','Power Spikes','Identity & Win Condition','Counter Tip'].every(l=>app.c.textContent.includes(l))&&app.c.querySelector('[data-champ-role-filter="Alle"]').textContent.includes('All')&&app.c.querySelector('[data-gloss-mode="terms"]').textContent==='Terms');
api.setLangGlobal('de');
console.log(res.every(Boolean)?'\nALLE TESTS BESTANDEN':'\nTESTS FEHLGESCHLAGEN: '+res.filter(x=>!x).length);
