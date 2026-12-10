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
window.scrollTo=()=>{};window.HTMLElement.prototype.scrollIntoView=()=>{};
clock.setSystemTime(new Date('2026-10-12T10:00:00Z'));
const $b=(root,t)=>[...root.querySelectorAll('button')].find(b=>b.textContent.includes(t));
const FULL=fs.readFileSync(process.argv[2],'utf8');const SB=FULL.split('<script type="text/babel">')[1].split('</script>')[0];const DICT=FULL.split('<script id="en-ui-data">')[1].split('</script>')[0];
const ms=f=>{const t=process.hrtime.bigint();f();return Number(process.hrtime.bigint()-t)/1e6};   // echte Uhr (die App-Uhr ist im Test eingefroren)
// ===== Ursache des Freezes: riesige script-Texte im body =====
for(const [n,txt] of [['App-Code',SB],['Wörterbuch',DICT]]){const el=document.createElement('script');el.textContent=txt;document.body.appendChild(el)}
const st=document.createElement('style');st.textContent='a{color:red}\n'.repeat(60000);document.body.appendChild(st);
let t=ms(()=>{api.setLangGlobal('en');api.flushDom()});
check('Start/Umschalten auf Englisch mit ~1,6 MB script-Text im body bleibt schnell (unter 1,5 s, vorher: Hänger)',t<1500,Math.round(t)+' ms');
t=ms(()=>{api.setLangGlobal('de');api.setLangGlobal('en');api.flushDom()});
check('Wiederholtes Umschalten ebenfalls schnell',t<1500,Math.round(t)+' ms');
const scr=[...document.querySelectorAll('script,style')];
check('script- und style-Texte werden nie übersetzt oder verändert',scr.some(e=>e.textContent===SB)&&scr.some(e=>e.textContent===DICT));
const big='Der Turm fällt und die Welle bounct zurück. '.repeat(30000);
t=ms(()=>{const r=api.trStr(big);if(r!==big)throw new Error('verändert')});
check('trStr auf einem 1,3-MB-Text: sofort, unverändert (kein Vorlagen-Regex auf langen Texten)',t<200,Math.round(t)+' ms');
// ===== Fallback-Schutz =====
check('Fallback: unbekannter Schlüssel liefert den deutschen Originaltext',api.trStr('Dieser Satz steht in keinem Wörterbuch.')==='Dieser Satz steht in keinem Wörterbuch.'&&api.T('Noch ein unbekannter Text')==='Noch ein unbekannter Text');
check('Fallback: T() und trStr() vertragen undefined, null, Zahlen und Leerstrings ohne Fehler',(()=>{try{return api.T(undefined)===undefined&&api.T(null)===null&&api.T(7)===7&&api.T('')===''&&api.trStr('')===''&&api.trStr(undefined)===undefined}catch(e){return false}})());
check('Bekannte Texte werden übersetzt (Wörterbuch bereit)',api.T('Tägliche Missionen')==='Daily Missions'&&api.T('Zeit abgelaufen.')==='Time ran out.');
check('Quelltext: Wörterbuch-Zugriff mit try/catch, EN_UI fällt auf {} zurück, Vorlagen nur bis 700 Zeichen, Teilbäume script/style per Filter ausgeschlossen',/function trStr\(s\) \{[\s\S]{0,200}try \{[\s\S]{0,300}catch \(e\) \{ return s; \}/.test(SB)&&/window\.__EN_UI && typeof window\.__EN_UI === 'object'\) \? window\.__EN_UI : \{\}/.test(SB)&&/TPL_MAX_LEN = 700/.test(SB)&&/TREE_FILTER/.test(SB)&&/SKIP_TAGS = \/\^\(SCRIPT\|STYLE/.test(SB));
// ===== Initialisierung auf Englisch: keine Konsolenfehler =====
const e53errs=[];const oerr=console.error;console.error=(...a)=>{const x=String(a[0]);if(!/Not implemented/.test(x))e53errs.push(x.slice(0,140))};window.addEventListener('error',e=>e53errs.push('window.error '+e.message));
const GOLD={rank:{step:12,lp:30},history:[],hearts:3,profile:{name:'Tester',role:'Midlane',champion:'Lux',status:'online',note:'',startStep:12,hiddenMmr:1250,winStreak:0,icon:29},mastery:{},xp:0,placement:{played:0,wins:0,done:true},vip:false};
LS.clear();LS.setItem('braingap.v2',JSON.stringify({...GOLD,lang:'en'}));LS.setItem('braingap_lang','en');
let app;t=ms(()=>{app=mountEl(React.createElement(api.App));api.flushDom()});
check('EN-Start: Dashboard erscheint sofort (unter 1,5 s) und ist englisch',t<1500&&/Daily Missions/.test(app.txt())&&/Champion Mastery Mode/.test(app.txt()),Math.round(t)+' ms');
click(app.c.querySelector('[data-missions-tile]'));api.flushDom();
check('EN: Missions-Pop-up öffnet und ist englisch',/Three new tasks per day/.test(document.body.textContent));click(app.c.querySelector('[data-missions-close]')||document.querySelector('[data-missions-close]'));
['Leaderboard','Profile'].forEach(n=>{click([...app.c.querySelectorAll('nav button')].find(b=>b.textContent.includes(n)));api.flushDom()});
tick(1500);api.flushDom();
console.error=oerr;
check('EN-Start (Header, Dashboard, Missionen, Leaderboard, Profil): keine Konsolen- oder React-Fehler',e53errs.length===0,e53errs.join(' | '));
check('Der Header ist heil (Logo, Herzen, Sound-Schalter)',!!app.c.querySelector('header')&&!!app.c.querySelector('header [aria-label*="Herzen"],header [aria-label*="Hearts"]')&&!!app.c.querySelector('header button[aria-pressed]'));
app.unmount();
// ===== Sprachwechsel-Timer =====
document.querySelectorAll('[data-lang-switch]').forEach(e=>e.remove());
LS.clear();LS.setItem('braingap.v2',JSON.stringify(GOLD));api.setLangGlobal('de');
const a2=mountEl(React.createElement(api.App));
click([...a2.c.querySelectorAll('nav button')].find(b=>/Profil/.test(b.textContent)));
const tg=a2.c.querySelector('[data-settings-lang] [data-lang-toggle]');
click(tg.querySelector('[data-lang="en"]'));
tick(1199);check('Bei 1199 ms: noch nichts gespeichert, Overlay aktiv',LS.getItem('braingap_lang')!=='en'&&document.querySelector('[data-lang-switch]').style.pointerEvents!=='none');
tick(1);check('Bei exakt 1200 ms: gespeichert, pointer-events none, Reload ausgelöst (fester Timer)',LS.getItem('braingap_lang')==='en'&&document.querySelector('[data-lang-switch]').style.pointerEvents==='none');
check('Quelltext: Reload über setTimeout(…, LANG_SWITCH_MS = 1200), nicht über animationend/onAnimationEnd',/LANG_SWITCH_MS = 1200/.test(SB)&&/\}, LANG_SWITCH_MS\);/.test(SB)&&!/onAnimationEnd=|addEventListener\(['"]animationend/i.test(SB));
tick(2600);check('Notausgang: bleibt das Neuladen aus, verschwindet das Overlay nach 2,5 s von selbst und blockiert nichts',!document.querySelector('[data-lang-switch]'));
console.log(res.every(Boolean)?'\nALLE TESTS BESTANDEN':'\nTESTS FEHLGESCHLAGEN: '+res.filter(x=>!x).length);
