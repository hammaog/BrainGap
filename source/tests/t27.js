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

function masteryFlow(root){const B=t=>[...root.querySelectorAll('button')].find(b=>b.textContent.includes(t));const a=B('Annehmen');if(a){click(a);click(B('Bestätigen'));}const s=root.querySelector('[data-start-mastery]');if(!s)return;click(s);tickSec(3);}   // v26: Mastery startet ohne Ready Check und Champion-Wahl direkt im Ladebildschirm
clock.setSystemTime(new Date('2026-10-12T10:00:00Z'));
const $b=(root,t)=>[...root.querySelectorAll('button')].find(b=>b.textContent.includes(t));
api.Sound.play=()=>{};window.scrollTo=()=>{};
const GOLD={rank:{step:12,lp:30},history:[],hearts:3,profile:{name:'Tester',role:'Midlane',champion:'Lux',status:'online',note:'',startStep:12,hiddenMmr:1250,winStreak:0,icon:29},mastery:{},xp:0};
const boot=()=>{LS.clear();LS.setItem('braingap.v2',JSON.stringify(GOLD));return mountEl(React.createElement(api.App));};
const SRCX=fs.readFileSync(process.argv[2],'utf8');
const slots=(m,sd)=>[...m.c.querySelectorAll(`[data-lineup="${sd}"] [data-champ-slot]`)].map(e=>e.getAttribute('data-champ-slot'));
const startMatch=m=>{click([...m.c.querySelectorAll('button')].find(b=>b.textContent.includes('Ranked Match')&&!b.getAttribute('aria-label')));const d=m.c.querySelector('[role="dialog"]');click($b(d,'Match-Simulation'));click([...d.querySelectorAll('button')].find(b=>b.textContent.trim()==='Mid'));click([...d.querySelectorAll('button')].find(b=>b.textContent.trim()==='Start'));click($b(m.c,'Annehmen'));click($b(m.c,'Bestätigen: Lux'));
 const blue=slots(m,'blue'),red=slots(m,'red');
 toPlan(m);click(planBtn(m,true));click($b(m.c,'Phase 1 starten'));return {blue,red};};
const curMv=m=>{const all=Object.values(api.DYN).filter(s=>s.mv2);for(let i=all.length-1;i>=0;i--)if(m.c.textContent.includes(all[i].context))return all[i];return null;};
const answer=(m,ok)=>{const sc=curMv(m);let idx=sc.options.findIndex(o=>ok?o.lpChange>0:(o.lpChange<0&&o.ev&&o.ev.death));if(idx<0)idx=sc.options.findIndex(o=>ok?o.lpChange>0:o.lpChange<0);sc._chosen=sc.options[idx];click([...m.c.querySelectorAll('button[data-silent]')][idx]);return sc;};   // v26: falsch = möglichst eine Antwort, deren Folge ein Tod ist
const fb=m=>m.c.querySelector('[data-feedback]');
const ancestors=el=>{const out=[];for(let e=el;e&&e.id!=='root';e=e.parentElement)out.push(e);return out;};
const tag=m=>(m.txt().match(/\((\d)\/5\)/)||[])[1];

let m=boot();const {red}=startMatch(m);
check('Vor der Antwort kein Pop-up',!fb(m));
// ===== Phase 1 richtig =====
let sc=answer(m,true);
let modal=fb(m);
check('Feedback öffnet sofort als Pop-up (modal-overlay, role=dialog, aria-modal)',!!modal&&modal.className==='modal-overlay'&&modal.getAttribute('role')==='dialog'&&modal.getAttribute('aria-modal')==='true');
const rule=/\.modal-overlay \{([^}]*)\}/.exec(SRCX)[1].replace(/\s+/g,' ');
check('Overlay-CSS exakt: fixed, inset 0, rgba(1,10,19,.85), blur(8px), z-index 9999, Flex zentriert',/position:fixed/.test(rule)&&/inset:0/.test(rule)&&/rgba\(1,10,19,\.85\)/.test(rule)&&/backdrop-filter:blur\(8px\)/.test(rule)&&/z-index:9999/.test(rule)&&/display:flex/.test(rule)&&/align-items:center/.test(rule)&&/justify-content:center/.test(rule));
check('Pop-up hängt außerhalb des Shake-Containers (fixed bleibt am Bildschirm)',!ancestors(modal).some(e=>/\bshake\b/.test(e.className||'')));
const e1=sc.mv2.ev.ok;
check('Kopfzeile: Banner passend zur gespielten Variante (Kill-Banner mit zwei Icons, "Lux ⚔️ '+red[2]+' ELIMINIERT!" und "+300g" bzw. "VORTEIL GESICHERT!")',(()=>{if(e1.kill){const b=modal.querySelector('[data-banner="kill"]');return !!b&&b.querySelectorAll('img').length===2&&b.textContent.includes('Lux ⚔️ '+red[2]+' ELIMINIERT!')&&b.textContent.includes('+300g')&&/C89B3C/.test(b.className)}return !!modal.querySelector('[data-banner="good"]')})());
check('Bewertung groß: "✅ RICHTIGE ENTSCHEIDUNG"',modal.querySelector('[data-verdict]').textContent==='✅ RICHTIGE ENTSCHEIDUNG');
const mapTxt=modal.querySelector('[data-feedback-map]').textContent;
const chipTxt=el=>[...el.querySelectorAll('[data-chip]')].map(c=>c.getAttribute('data-chip')+'='+c.textContent).join(' | ');
check('Map-Konsequenz als Badge-Leiste: eigener Kill/Assist, Gold-Gewinn (nur direkte Aktion, keine Klammer-Werte) und Spielstand Vorteil',(()=>{const ch=chipTxt(modal.querySelector('[data-feedback-map]'));return (e1.kill?/own=🟢 Eigener Kill \| kda=⚔️ KDA: \d+\/\d+\/\d+ \| gold=🪙 Gold-Gewinn: \+300g \| state=📈 Spielstand: Vorteil$/.test(ch):/gold=🪙 Gold-Gewinn: \+250g \| state=📈 Spielstand: Vorteil$/.test(ch))&&!/gesamt|\(/.test(modal.querySelector('[data-feedback-map]').textContent)})(),chipTxt(modal.querySelector('[data-feedback-map]')));
check('Coach-Erklärung: der Feedback-Satz der richtigen Option',modal.querySelector('[data-feedback-coach]').textContent.includes(sc.options.find(o=>o.lpChange>0).feedback));
const nb=modal.querySelector('[data-feedback-next]');
check('Großer goldener Button "WEITER ZU PHASE 2 ➔"',nb.textContent==='WEITER ZU PHASE 2 ➔'&&/C89B3C/.test(nb.className)&&/py-3\.5/.test(nb.className));
tickSec(60);
check('Kein Timer: nach 60 Sekunden steht das Pop-up weiter, Phase 1 bleibt aktiv',!!fb(m)&&tag(m)==='1');
check('Kein Inline-Feedback mehr unter den Buttons (alter Block entfernt)',!/max-h-\[60vh\] sm:max-h-\[70vh\]/.test(SRCX)&&!/Zur Auswertung ➔|Nächste Phase ➔/.test(SRCX));
click($b(fb(m),'WEITER ZU PHASE 2'));
check('Klick schließt das Pop-up und lädt Phase 2',!fb(m)&&tag(m)==='2');
// ===== Phase 2 (AHEAD) falsch =====
sc=answer(m,false);modal=fb(m);
check('Falsch: "DU WURDEST ELIMINIERT!" mit rotem Flash nur, wenn die Folge der Antwort ein Tod ist (v26)',sc._chosen.ev.death?(modal.querySelector('[data-banner="death"]').textContent==='DU WURDEST ELIMINIERT!'&&!!modal.querySelector('.redflash')):(!modal.querySelector('[data-banner="death"]')&&!modal.querySelector('.redflash')));
check('Falsch: groß "❌ BESTRAFT!" und Hinweis "Fehlentscheidung"',modal.querySelector('[data-verdict]').textContent==='❌ BESTRAFT!'&&modal.textContent.includes('Fehlentscheidung'));
const bad=sc.options.find(o=>o.lpChange<0&&modal.textContent.includes(o.label.slice(3)));
check('Falsch: Coach-Erklärung mit Deiner Wahl, Direkter Folge und Team-Schaden (zwei Sätze)',(()=>{const t=modal.querySelector('[data-feedback-coach]').textContent;return t.includes('Deine Wahl:')&&t.includes('Direkte Folge:')&&t.includes('Team-Schaden:')&&!!bad&&t.includes(bad.chain[0])&&t.includes(bad.chain[1])})());
const hudKda=()=>m.c.querySelector('[data-hud="kda"]').textContent.replace(/\s/g,'');
const kdaChip=el=>{const c=el.querySelector('[data-chip="kda"]');return c?c.textContent.replace(/\s/g,''):null};
check('Falsch (Phase 2): bei Tod Badges "Gegner: +N Kill" und "KDA" (Match-Stand wie im HUD), sonst nur "Gold-Verlust" und Spielstand (v26)',sc._chosen.ev.death?((()=>{const mm=modal.querySelector('[data-feedback-map]'),ch=chipTxt(mm);return /enemy=🔴 Gegner: \+\d Kills?/.test(ch)&&kdaChip(mm)==='💀KDA:'+hudKda()&&/^💀KDA:\d+\/[1-9]\d*\/\d+$/.test(kdaChip(mm))&&/gold=🪙 Gold-Verlust: -[\d.]+g/.test(ch)&&/state=(⚖️ Spielstand: Ausgeglichen|📈 Spielstand: Vorteil|📉 Spielstand: Rückstand)$/.test(ch)&&!/gesamt|\(/.test(mm.textContent)})()):(()=>{const mm=modal.querySelector('[data-feedback-map]'),ch=chipTxt(mm);return !kdaChip(mm)&&/gold=🪙 Gold-Verlust: -[\d.]+g/.test(ch)})(),chipTxt(modal.querySelector('[data-feedback-map]'))+' | HUD '+hudKda());
const dAfterP2=+hudKda().split('/')[1].replace(/\D.*/,'');
check('Falsch: der Shake-Effekt läuft im Hintergrund, das Pop-up wackelt nicht mit',!!m.c.querySelector('.shake')&&!ancestors(modal).some(e=>/\bshake\b/.test(e.className||'')));
check('Inhalt passt in den Bildschirm: maximale Höhe calc(100dvh - 32px) mit internem Scroll',/calc\(100dvh - 32px\)/.test(modal.firstElementChild.getAttribute('style')||'')&&/overflow-y-auto/.test(modal.firstElementChild.className));
click($b(fb(m),'WEITER ZU PHASE 3'));
// Phase 3 EVEN falsch -> Phase 4 BEHIND richtig (Objective-Banner)
sc=answer(m,false);
check('Phase 3 falsch: die Match-KDA zählt phasenübergreifend weiter (Tode '+dAfterP2+' -> '+(dAfterP2+1)+'), das Badge zeigt den Gesamtstand und nicht nur "0/1/0"',(()=>{const mm=fb(m).querySelector('[data-feedback-map]'),c=kdaChip(mm),d=+hudKda().split('/')[1];return sc._chosen.ev.death?(d===dAfterP2+1&&c==='💀KDA:'+hudKda()):(d===dAfterP2&&!c)})(),kdaChip(fb(m).querySelector('[data-feedback-map]'))+' | HUD '+hudKda());
click($b(fb(m),'WEITER ZU PHASE 4'));
sc=answer(m,true);modal=fb(m);
check('Objective-Banner im Pop-up entspricht der gespielten Variante ('+(sc.mv2.ev.ok.obj||'keines')+')',sc.mv2.ev.ok.obj?modal.querySelector('[data-banner="obj"]').textContent===sc.mv2.ev.ok.obj:!modal.querySelector('[data-banner="obj"]'));
click($b(fb(m),'WEITER ZU PHASE 5'));
sc=answer(m,true);modal=fb(m);
check('Letzte Phase: Button "ZUM ENDERGEBNIS ➔"',$b(modal,'ZUM ENDERGEBNIS')&&$b(modal,'ZUM ENDERGEBNIS').textContent==='ZUM ENDERGEBNIS ➔');
// Fallback-Banner (Phase mit richtigem Zug ohne Kill/Objective): P2 BEHIND ok
const fbOk=mountEl(React.createElement(api.FeedbackBanner,{ev:api.MV2[2].BEHIND.ev.ok,ok:true,me:'Lux',victim:'',champion:'Lux'}));
const fbBad=mountEl(React.createElement(api.FeedbackBanner,{ev:{},ok:false,me:'Lux',victim:'',champion:'Lux'}));
check('Jeder Zug hat ein Banner: ohne Kill/Objective erscheint "VORTEIL GESICHERT!" bzw. "ENTSCHEIDUNG BESTRAFT"',!!fbOk.c.querySelector('[data-banner="good"]')&&fbOk.txt().includes('VORTEIL GESICHERT!')&&fbBad.txt().includes('ENTSCHEIDUNG BESTRAFT'));fbOk.unmount();fbBad.unmount();
click($b(fb(m),'ZUM ENDERGEBNIS'));
// ===== End-Screen: Akkordeon =====
check('End-Screen: Note, KDA, Team-Score und LP sofort sichtbar',!!m.c.querySelector('[data-grade]')&&!!m.c.querySelector('[data-end="kda"]')&&!!m.c.querySelector('[data-end="team"]')&&/LP/.test(m.txt()));
check('Rückblick standardmäßig eingeklappt: keine Phasen-Einträge im DOM',m.c.querySelector('[data-breakdown]').getAttribute('data-breakdown')==='closed'&&!/Phase 1: Early Laning/.test(m.txt())&&!m.c.querySelector('#breakdown-panel'));
const ab=$b(m.c,'Detaillierten Phasen-Rückblick');
check('Akkordeon-Button: "📊 Detaillierten Phasen-Rückblick anzeigen ▼" mit aria-expanded=false',ab.textContent==='📊 Detaillierten Phasen-Rückblick anzeigen ▼'&&ab.getAttribute('aria-expanded')==='false');
const ph=m.c.querySelector('[data-breakdown]');const sib=[...ph.parentElement.children];
check('Akkordeon liegt unter den Kennzahlen (nach Statistik- und Mastery-Kacheln)',!!(m.c.querySelector('[data-matchstats]').compareDocumentPosition(ph)&4)&&!!(m.c.querySelector('[data-mastery-tile]').compareDocumentPosition(ph)&4));
click(ab);
check('Aufklappen: alle 5 Phasen mit Entscheidungen und Erklärungen, Button wird zu "ausblenden ▲"',m.c.querySelector('[data-breakdown]').getAttribute('data-breakdown')==='open'&&[1,2,3,4,5].every(n=>m.txt().includes('Phase '+n+':'))&&$b(m.c,'Phasen-Rückblick ausblenden ▲').getAttribute('aria-expanded')==='true');
click($b(m.c,'Phasen-Rückblick ausblenden'));
check('Zuklappen per Klick: Rückblick wieder weg',m.c.querySelector('[data-breakdown]').getAttribute('data-breakdown')==='closed'&&!/Phase 3:/.test(m.txt()));
m.unmount();
// ===== Andere Formate: Mastery (Fragen) und Daily (Phasen) =====
m=boot();click([...m.c.querySelectorAll('button')].find(b=>b.textContent.includes('Champion Mastery')&&!b.getAttribute('aria-label')));masteryFlow(m.c);
click([...m.c.querySelectorAll('button[data-silent]')][0]);modal=fb(m);
check('Mastery: Pop-up mit "WEITER ZU FRAGE 2 ➔" und Badge "Zwischenstand"',!!modal&&$b(modal,'WEITER ZU FRAGE 2')&&/progress=📊 Zwischenstand: \d von \d richtig/.test(chipTxt(modal.querySelector('[data-feedback-map]'))),modal&&modal.querySelector('[data-feedback-map]')&&chipTxt(modal.querySelector('[data-feedback-map]')));
check('Mastery: generisches Banner (Vorteil gesichert oder bestraft), kein erfundener Kill',!modal.querySelector('[data-banner="kill"]')&&(!!modal.querySelector('[data-banner="good"]')||!!modal.querySelector('[data-banner="bad"]')));
for(let i=0;i<5;i++){if(i>0)click([...m.c.querySelectorAll('button[data-silent]')][0]);const btn=fb(m).querySelector('[data-feedback-next]');if(i===4)check('Mastery letzte Frage: "ZUM ENDERGEBNIS ➔"',btn.textContent==='ZUM ENDERGEBNIS ➔');click(btn);}
check('Mastery-Ende: Rückblick heißt "Fragen-Rückblick" und ist eingeklappt',!!$b(m.c,'Detaillierten Fragen-Rückblick anzeigen')&&m.c.querySelector('[data-breakdown]').getAttribute('data-breakdown')==='closed');
m.unmount();
m=boot();click([...m.c.querySelectorAll('button')].find(b=>b.textContent.includes('Daily Run')&&!b.getAttribute('aria-label')));
click([...m.c.querySelectorAll('button[data-silent]')][0]);
check('Daily Run: Pop-up mit "WEITER ZU PHASE 2 ➔"',!!fb(m)&&!!$b(fb(m),'WEITER ZU PHASE 2'));
m.unmount();
console.log(res.every(Boolean)?'\nALLE TESTS BESTANDEN':'\nTESTS FEHLGESCHLAGEN: '+res.filter(x=>!x).length);
