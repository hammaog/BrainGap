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

function masteryFlow(root){const B=t=>[...root.querySelectorAll('button')].find(b=>b.textContent.includes(t));const a=B('Annehmen');if(!a)return;click(a);click(B('Bestätigen'));click(root.querySelector('[data-start-mastery]'));tickSec(3);}
clock.setSystemTime(new Date('2026-10-12T10:00:00Z'));
window.scrollTo=()=>{};window.HTMLElement.prototype.scrollIntoView=()=>{};api.Sound&&(api.Sound.play=()=>{});
const SRCX=fs.readFileSync(process.argv[2],'utf8');
const $b=(root,t)=>[...root.querySelectorAll('button')].find(b=>b.textContent.includes(t));
const seed=(extra={})=>{LS.clear();LS.setItem('braingap.v2',JSON.stringify({rank:{step:12,lp:30},history:[],hearts:0,profile:{name:'Tester',role:'Midlane',champion:'Lux',status:'online',note:'',startStep:12,hiddenMmr:1250,winStreak:0,icon:29},mastery:{},xp:0,placement:{played:0,wins:0,done:true},vip:true,...extra}))};
const tile=m=>[...m.c.querySelectorAll('button')].find(b=>b.textContent.includes('Champion Mastery Modus')&&!b.getAttribute('aria-label'));
// ===== 1) Champion Mastery Modus =====
seed();let app=mountEl(React.createElement(api.App));
const t0=tile(app);
check('Kachel heißt "Champion Mastery Modus" mit der Unterzeile "Trainiere gezielte Champion-Matchups und schalte Meisterschaftsstufen frei."',!!t0&&t0.textContent.includes('Champion Mastery Modus')&&t0.textContent.includes('Trainiere gezielte Champion-Matchups und schalte Meisterschaftsstufen frei.')&&/Stufe \d+/.test(t0.textContent));
click(t0);
const rc=app.c.querySelector('[data-ready-modal]');
check('Klick startet wie im Ranked den Ready Check ("SPIEL GEFUNDEN!", Label Champion Mastery); 0 Herzen genügen',!!rc&&/SPIEL GEFUNDEN/.test(rc.textContent)&&/Champion Mastery · Mid/.test(rc.querySelector('[data-ready-label]').textContent));
click($b(app.c,'Annehmen'));
check('Danach folgt die Champion-Auswahl: dein Main-Champion Lux ist festgelegt (genau ein wählbarer Champion)',/Champion-Auswahl/.test(app.txt())&&app.c.querySelectorAll('[data-pick]').length===1&&app.c.querySelector('[data-pick]').getAttribute('data-pick')==='Lux'&&/Mastery-Champion/.test(app.txt()));
click($b(app.c,'Bestätigen: Lux'));
check('Ladebildschirm mit beiden Teams (10 Champions) und Matchup "Lux gegen <Gegner>"; keine Draft-Analyse im Mastery',app.c.querySelectorAll('[data-lineup]').length===10&&/Lux/.test(app.c.querySelector('[data-matchup]').textContent)&&!app.c.querySelector('[data-draft-analysis]')&&!app.c.querySelector('[data-to-plan]')&&!!app.c.querySelector('[data-start-mastery]'));
click(app.c.querySelector('[data-start-mastery]'));
const cd=()=>app.c.querySelector('[data-countdown]')&&app.c.querySelector('[data-countdown]').getAttribute('data-countdown');
const seq=[cd()];tickSec(1);seq.push(cd());tickSec(1);seq.push(cd());
check('Authentischer Countdown 3 .. 2 .. 1 mit Hex-Ring, das Szenario startet noch nicht ('+seq.join(' ')+')',seq.join(',')==='3,2,1'&&!app.c.querySelector('button[data-silent]'));
tickSec(1);
check('Nach dem Countdown startet das erste Mastery-Szenario (3 Antworten)',app.c.querySelectorAll('button[data-silent]').length===3&&!app.c.querySelector('[data-countdown]'));
app.unmount();
seed();app=mountEl(React.createElement(api.App));click(tile(app));click($b(app.c,'Annehmen'));click($b(app.c,'Abbrechen'));
check('Abbrechen in der Champion-Auswahl führt zurück ins Hauptmenü, ohne Lauf',!!tile(app)&&!app.c.querySelector('[data-countdown]'));app.unmount();
// ===== 2) Champion-Infos =====
const POOL=[...new Set(api.ROLES_ORDER.flatMap(r=>Object.keys(api.ROLE_POOL[r])))];
check('Alle '+POOL.length+' Pool-Champions haben eine Info: 3 Traits und ein prägnanter Satz',POOL.every(c=>{const e=api.CHAMP_INFO[c];return e&&e.length===4&&e.slice(0,3).every(t=>t.length>2)&&/[.]$/.test(e[3])&&e[3].length>40&&e[3].length<140}),POOL.filter(c=>!api.CHAMP_INFO[c]).join(','));
check('Info: "Camille – Toplane", Schadens-Badge AD/AP/Mixed, Traits wie Splitpush',(()=>{const i=api.champInfo('Camille','Toplane');return i.name==='Camille'&&i.role==='Toplane'&&i.dmg==='AD'&&i.traits.includes('Splitpush')&&api.DMG_BADGE.AD==='⚔️ AD'&&api.DMG_BADGE.AP==='🔮 AP'&&api.DMG_BADGE.MIX==='⚖️ Mixed'})());
check('Schadensart der Info stimmt für alle Pool-Champions mit dmgOf überein, die Primär-Rolle mit dem Pool',POOL.every(c=>{const r=api.ROLES_ORDER.find(x=>Object.keys(api.ROLE_POOL[x]).includes(c));const i=api.champInfo(c,'Midlane');return i.role===r&&i.dmg===api.dmgOf(c,r)}));
check('Champion außerhalb des Pools (Teemo, Top) bekommt eine Standard-Info statt eines Fehlers',(()=>{const i=api.champInfo('Teemo','Toplane');return i.name==='Teemo'&&i.role==='Toplane'&&i.traits.length>=2&&/Teemo/.test(i.blurb)})());
seed({hearts:3});app=mountEl(React.createElement(api.App));
click([...app.c.querySelectorAll('button')].find(b=>b.textContent.includes('Ranked Match')&&!b.getAttribute('aria-label')));let dlg=app.c.querySelector('[role="dialog"]');click($b(dlg,'Match-Simulation'));click([...dlg.querySelectorAll('button')].find(b=>b.textContent.trim()==='Mid'));click([...dlg.querySelectorAll('button')].find(b=>b.textContent.trim()==='Start'));click($b(app.c,'Annehmen'));click($b(app.c,'Bestätigen'));
const slots=[...app.c.querySelectorAll('[data-lineup]')];
check('Ladebildschirm (Ranked): alle 10 Porträts sind antippbar (Rolle Button, per Tastatur fokussierbar)',slots.length===10&&slots.every(s=>s.getAttribute('role')==='button'&&s.tabIndex===0&&/Champion-Info öffnen/.test(s.getAttribute('aria-label'))));
const enemy=app.c.querySelector('[data-lineup="red"]'),ename=enemy.querySelector('[data-champ-slot]').getAttribute('data-champ-slot');
click(enemy);
const card=app.c.querySelector('[data-champ-info]');
check('Tippen auf ein gegnerisches Porträt öffnet die Info-Karte: Name – Rolle, Schadens-Badge, Trait-Badges und ein Satz',!!card&&card.getAttribute('data-champ-info')===ename&&/ – (Toplane|Jungle|Midlane|Botlane|Support)/.test(card.querySelector('[data-info-title]').textContent)&&!!card.querySelector('[data-info-dmg]')&&card.querySelectorAll('[data-info-trait]').length>=2&&card.querySelector('[data-info-blurb]').textContent.length>30);
click(card.querySelector('[data-info-close]'));check('X schließt die Info-Karte',!app.c.querySelector('[data-champ-info]'));
click(app.c.querySelector('[data-lineup="blue"]'));check('Auch die Porträts des eigenen Teams sind antippbar',!!app.c.querySelector('[data-champ-info]'));
act(()=>{window.dispatchEvent(new window.KeyboardEvent('keydown',{key:'Escape',bubbles:true}))});check('Escape schließt die Info-Karte',!app.c.querySelector('[data-champ-info]'));
click(app.c.querySelector('[data-lineup="red"]'));click(app.c.querySelector('[data-info-backdrop]'));check('Klick daneben schließt die Info-Karte',!app.c.querySelector('[data-champ-info]'));
check('Schritte Schadensprofil und Win Condition bleiben bestehen',!!app.c.querySelector('[data-draft-analysis]')&&app.c.querySelectorAll('[data-an="dmg"]').length===3);
click(app.c.querySelector('[data-an="dmg"]'));check('Schritt 2 erscheint weiterhin erst nach Schritt 1',!!app.c.querySelector('[data-an-step="2"]')&&app.c.querySelectorAll('[data-an="style"]').length===3);
app.unmount();
// ===== 3) Hextech-Icons =====
seed({hearts:3});app=mountEl(React.createElement(api.App));
const navB=[...app.c.querySelectorAll('nav button')];
check('Hauptnavigation: 3 Tabs mit Inline-SVG im Hextech-Stil (Hexagon-Rahmen, Gold- und Azur-Akzente), keine Emojis',navB.length===3&&navB.every(b=>{const svg=b.querySelector('svg');return svg&&/M12 2\.6 19\.8 7v10L12 21\.4 4\.2 17V7Z/.test(svg.innerHTML)&&/#C89B3C/.test(svg.innerHTML)&&/#0AC8B9/.test(svg.innerHTML)&&!/[\u{1F300}-\u{1FAFF}\u2600-\u27BF]/u.test(b.textContent)}));
const tiles=[...app.c.querySelectorAll('button')].filter(b=>/Daily Run|Ranked Match|Übungsmodus/.test(b.textContent)&&b.querySelector('svg'));
check('Modus-Kacheln (Daily, Ranked, Übung) nutzen die neuen Hextech-Icons mit Akzenten',tiles.length>=3&&tiles.every(b=>/#(C89B3C|0AC8B9)/.test(b.querySelector('svg').innerHTML)));
check('Icons sind scharfe Inline-SVGs (viewBox 24, Linien), keine Bitmaps',navB.every(b=>b.querySelector('svg').getAttribute('viewBox')==='0 0 24 24')&&!/<img/.test(navB.map(b=>b.innerHTML).join('')));
app.unmount();
check('Scoreboard- und Ergebnis-Tab zeigen Hextech-Icons (Trophäe, Diagramm) statt Emojis',/\['board', 'trophy', 'Scoreboard'\], \['result', 'chart', 'Ergebnis'\]/.test(SRCX)&&!/'🏆 Scoreboard'|'📊 Ergebnis'/.test(SRCX));
console.log(res.every(Boolean)?'\nALLE TESTS BESTANDEN':'\nTESTS FEHLGESCHLAGEN: '+res.filter(x=>!x).length);
