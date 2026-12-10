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
window.scrollTo=()=>{};window.HTMLElement.prototype.scrollIntoView=()=>{};api.Sound&&(api.Sound.play=()=>{});
const SRCX=fs.readFileSync(process.argv[2],'utf8');
const $b=(root,t)=>[...root.querySelectorAll('button')].find(b=>b.textContent.includes(t));
const R=el=>{const r=document.createElement('div');document.body.appendChild(r);const root=createRoot(r);act(()=>root.render(el));return {r,root}};
// ===== 1) Coach-Sarah-Pop-up =====
{let closed=0;const g=R(React.createElement(api.GlossSheet,{k:'freeze',onClose:()=>{closed++}}));
 const dlg=g.r.querySelector('[role="dialog"]'),txt=g.r.querySelector('[data-coach-text]').textContent;
 check('Pop-up: "Coach Sarah erklärt" mit Begriff als Titel und 1-2 einfachen Sätzen',!!dlg&&dlg.getAttribute('aria-label')==='Coach Sarah erklärt: Freeze'&&/Coach Sarah erklärt/.test(dlg.textContent)&&/Freeze/.test(dlg.textContent)&&txt===api.GLOSS.freeze[1]&&(txt.match(/[.!?](\s|$)/g)||[]).length<=2);
 check('Pop-up ist kompakt (unten am Rand, max. eine Karte, kein Vollbild)',!!g.r.querySelector('.items-end')&&!/h-full|min-h-screen/.test(dlg.className));
 click(dlg);check('Klick ins Fenster schließt nicht',closed===0);
 click(g.r.querySelector('[data-coach-close]'));check('X schließt das Fenster',closed===1);
 act(()=>{window.dispatchEvent(new window.KeyboardEvent('keydown',{key:'Escape',bubbles:true}))});check('Escape schließt das Fenster',closed===2);
 click(g.r.querySelector('[data-gloss-backdrop]'));check('Klick daneben (Hintergrund) schließt das Fenster',closed===3);
 act(()=>{window.dispatchEvent(new window.KeyboardEvent('keydown',{key:'a',bubbles:true}))});check('Andere Tasten schließen nicht',closed===3);g.root.unmount();
 const g2=R(React.createElement(api.GlossSheet,{k:'all',onClose:()=>{closed++}}));act(()=>{window.dispatchEvent(new window.KeyboardEvent('keydown',{key:'Escape',bubbles:true}))});check('Auch das Glossar-Fenster der Fragen schließt per Escape',closed===4);g2.root.unmount();}
// ===== 2) Timer pausiert, solange das Pop-up offen ist =====
{const m=mount('lo_cu_top_freeze_behind');const a0=secs(m.c);tickSec(3);const a1=secs(m.c);m.root.unmount();
 const m2=mount('lo_cu_top_freeze_behind',{glossOpen:true});const b0=secs(m2.c);tickSec(5);const b1=secs(m2.c);m2.root.unmount();
 check('Timer läuft normal ('+a0+' -> '+a1+') und steht still, solange das Erklär-Fenster offen ist ('+b0+' -> '+b1+')',a1===a0-3&&b1===b0);}
// ===== 3) Begriffe sind dezent markiert: Frage, Optionen, Erklärung, Coach-Tipp =====
{const sc=api.RUNS.find(r=>r.id==='lo_cu_top_freeze_behind');const m=mount(sc.id);
 const inQ=m.c.querySelectorAll('[data-gloss]').length;
 const optSc=api.RUNS.find(r=>r.options.some(o=>api.glossKeysIn(o.label).length));const m2=mount(optSc.id);const optTerm=[...m2.c.querySelectorAll('button[data-silent] [data-gloss]')][0];
 check('Fachbegriffe in Fragetext ('+inQ+') und in Antwortoptionen ('+optSc.id+') sind markiert (gestrichelte Unterstreichung, Akzentfarbe)',inQ>=1&&!!optTerm&&/decoration-dotted/.test(optTerm.className)&&/decoration-\[#0AC8B9\]/.test(optTerm.className));
 click(optTerm);check('Tippen auf einen Begriff in einer Option wählt die Option NICHT aus (kein Feedback)',!m2.c.querySelector('[data-feedback]'));
 m.root.unmount();m2.root.unmount();}
{const sc=api.RUNS.find(r=>r.id==='lo_cu_top_freeze_behind');const m=mount(sc.id);const wi=sc.options.findIndex(o=>o.lpChange<0);click([...m.c.querySelectorAll('button[data-silent]')][wi]);tickSec(1);
 const fb=m.c.querySelector('[data-feedback]');click(fb.querySelector('[data-feedback-why] button'));
 check('Begriffe in der "Warum richtig?"-Erklärung sind markiert',fb.querySelector('#why-panel [data-gloss]')!==null);m.root.unmount();}
{const sc=api.RUNS.find(r=>api.glossKeysIn(r.coachHint||'').length>0);const m=mount(sc.id);click($b(m.c,'Ask Poro Coach'));{const inp=m.c.querySelector('[role="dialog"] input,[role="dialog"] textarea');act(()=>{const set=Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype,'value').set;set.call(inp,'Hilf mir bitte');inp.dispatchEvent(new window.Event('input',{bubbles:true}))});act(()=>{inp.dispatchEvent(new window.KeyboardEvent('keydown',{key:'Enter',bubbles:true,cancelable:true}))});}tickSec(3);
 check('Begriffe in Coach-Tipps ('+sc.id+') sind markiert und antippbar',!!m.c.querySelector('[role="dialog"] [data-gloss]'));m.root.unmount();}
// ===== 4) Neue Begriffe und Gliederung =====
const need=['freeze','slow','crash','cheater','crossmap','prio','bounce'];
check('Begriffe: Freeze, Slow Push, Crash, Cheater Recall, Cross-Map, Priority und Wave Bounce sind definiert',need.every(k=>api.GLOSS[k])&&api.GLOSS.bounce[0]==='Wave Bounce'&&api.GLOSS.prio[0]==='Priority (Prio)');
check('Erkennung: Wave Bounce, Roam, Gank, Engage, Poke, Splitpush, Overextend, Backdoor werden markiert',api.glossKeysIn('Wave Bounce nutzen').join()==='bounce'&&api.glossKeysIn('roamen').join()==='roam'&&api.glossKeysIn('Gank').join()==='gank'&&api.glossKeysIn('Engage').join()==='engage'&&api.glossKeysIn('Poke').join()==='poke'&&api.glossKeysIn('Splitpush').join()==='splitpush'&&api.glossKeysIn('Overextend').join()==='overextend'&&api.glossKeysIn('Backdoor').join()==='backdoor');
check('Jeder Begriff gehört zu einer Gruppe (erweiterbar: neue Begriffe landen sonst unter "Weitere Begriffe")',Object.keys(api.GLOSS).every(k=>api.GLOSS_GROUPS.some(g=>g.keys.includes(k)))&&api.GLOSS_GROUPS.length>=3&&api.GLOSS_GROUPS.every(g=>g.keys.every(k=>api.GLOSS[k])));
// ===== 5) Profil: Reiter "📖 Taktik-Glossar" =====
const hist=[];
LS.clear();LS.setItem('braingap.v2',JSON.stringify({rank:{step:12,lp:30},history:hist,hearts:3,profile:{name:'Tester',role:'Midlane',champion:'Lux',status:'online',note:'',startStep:12,hiddenMmr:1250,winStreak:0,icon:29},mastery:{},xp:0,placement:{played:0,wins:0,done:true},vip:true}));
let app=mountEl(React.createElement(api.App));
check('Dashboard hat keine Glossar-Karte mehr',!app.c.querySelector('[data-glossary]')&&!app.c.textContent.includes('Taktik-Glossar'));
click([...app.c.querySelectorAll('nav button')].find(b=>b.textContent.includes('Profil')));
const tabs=[...app.c.querySelectorAll('[role="tab"]')];
check('Profil hat den Reiter "📖 Taktik-Glossar" neben Profil, Freunde und Anfragen',tabs.length===4&&tabs.some(t=>t.textContent.includes('📖 Taktik-Glossar')));
click(tabs.find(t=>t.textContent.includes('Taktik-Glossar')));
const gt=app.c.querySelector('[data-glossary-tab]');
check('Tab zeigt alle Begriffe, sauber nach Gruppen gegliedert (Wellen-Management, Tempo & Map-Kontrolle, Kämpfe & Spielweisen)',!!gt&&Object.keys(api.GLOSS).every(k=>gt.querySelector(`[data-gloss-entry="${k}"]`))&&api.GLOSS_GROUPS.every(g=>gt.querySelector(`[data-gloss-group="${g.title}"]`))&&gt.textContent.includes('Wave Bounce')&&gt.textContent.includes('Cheater Recall'));
check('Reihenfolge der Gruppen und Einträge entspricht GLOSS_GROUPS',[...gt.querySelectorAll('[data-gloss-group]')].map(e=>e.getAttribute('data-gloss-group')).join('|')===api.GLOSS_GROUPS.map(g=>g.title).join('|'));
const si=gt.querySelector('[data-gloss-search]');
act(()=>{const set=Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype,'value').set;set.call(si,'bounce');si.dispatchEvent(new window.Event('input',{bubbles:true}))});
check('Suche filtert: "bounce" zeigt nur Wave Bounce',gt.querySelectorAll('[data-gloss-entry]').length===1&&!!gt.querySelector('[data-gloss-entry="bounce"]'));
act(()=>{const set=Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype,'value').set;set.call(si,'xyzxyz');si.dispatchEvent(new window.Event('input',{bubbles:true}))});
check('Suche ohne Treffer zeigt "Kein Begriff gefunden."',!!gt.querySelector('[data-gloss-empty]'));
click(tabs.find(t=>t.textContent.trim()==='Profil'));
check('Zurück zum Reiter "Profil": Profilinhalt wieder sichtbar',!!app.c.querySelector('[data-settings]')&&!app.c.querySelector('[data-glossary-tab]'));
app.unmount();
// ===== 6) Glossar-Fenster in der Frage =====
{const m=mount('lo_cu_top_freeze_behind');check('Szenario hat weiterhin den 📖-Button für das Gesamtglossar',!!m.c.querySelector('[data-glossary-open]'));m.root.unmount();}
console.log(res.every(Boolean)?'\nALLE TESTS BESTANDEN':'\nTESTS FEHLGESCHLAGEN: '+res.filter(x=>!x).length);
