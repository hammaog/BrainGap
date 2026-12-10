// Kontaktformular (zweiter Kontaktweg im Impressum): Öffnen, Prüfung der Eingaben, Senden, Fehlerfall, Englisch
const BGV=process.env.BG_EXPECT_VERSION||JSON.parse(require('fs').readFileSync(require('path').join(__dirname,'..','build','build-info.json'),'utf8')).version;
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

function masteryFlow(root){const B=t=>[...root.querySelectorAll('button')].find(b=>b.textContent.includes(t));const a=B('Annehmen');if(!a)return;click(a);click(B('Bestätigen'));click(root.querySelector('[data-start-mastery]'));tickSec(3);}
// ===== Audit-Bibliothek: spielt echte Läufe in der App =====
window.scrollTo=()=>{};window.HTMLElement.prototype.scrollIntoView=()=>{};api.Sound&&(api.Sound.play=()=>{});
let SEED=12345;const rndA=()=>{let t=(SEED+=0x6D2B79F5);t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296};   // mulberry32
const $bb=(root,t)=>[...root.querySelectorAll('button')].find(b=>b.textContent.includes(t));
const consoleErrs=[];const _ce=console.error;console.error=(...a)=>{const x=String(a[0]);if(!/Not implemented|not wrapped in act/.test(x))consoleErrs.push(x.slice(0,140))};
const vib=[];Object.defineProperty(window.navigator,'vibrate',{value:p=>{vib.push(Array.isArray(p)?p.join('-'):String(p));return true},configurable:true,writable:true});
const seedSave=(role,champ,extra={})=>{LS.clear();LS.setItem('braingap.v2',JSON.stringify({rank:{step:12,lp:30},history:[],hearts:3,profile:{name:'Tester',role,champion:champ,status:'online',note:'',startStep:12,hiddenMmr:1250,winStreak:0,icon:29},mastery:{},xp:0,placement:{played:0,wins:0,done:true},vip:false,...extra}))};
const savedSave=()=>JSON.parse(LS.getItem('braingap.v2')||'{}');
const ROLE_LABEL={Toplane:'Top',Jungle:'Jungle',Midlane:'Mid',Botlane:'Bot',Support:'Support'};
function playRanked(app,role,champ,skill,log){
  const out={ok:false,steps:[],phases:[]};
  try{
    click([...app.c.querySelectorAll('button')].find(b=>b.textContent.includes('Ranked Match')&&!b.getAttribute('aria-label')));
    const dlg=app.c.querySelector('[role="dialog"]');
    if(!dlg){out.err='kein Ranked-Dialog (Herzen?)';return out}
    click($bb(dlg,'Match-Simulation'));
    click([...dlg.querySelectorAll('button')].find(b=>b.textContent.trim()===ROLE_LABEL[role]));
    click([...dlg.querySelectorAll('button')].find(b=>b.textContent.trim()==='Start'));
    click($bb(app.c,'Annehmen'));click($bb(app.c,'Bestätigen: '+champ));
    toPlan(app);click(planBtn(app,rndA()<skill));click($bb(app.c,'Phase 1 starten'));
    const curMv=()=>{const all=Object.values(api.DYN).filter(s=>s.mv2);for(let i=all.length-1;i>=0;i--)if(app.c.textContent.includes(all[i].context))return all[i];return null};
    for(let ph=1;ph<=5;ph++){
      const sc=curMv();if(!sc){out.err='Phase '+ph+' nicht gefunden';return out}
      const good=rndA()<skill;
      const idx=sc.options.findIndex(o=>good?o.lpChange>0:o.lpChange<0);
      const ctxTxt=sc.context;const pick=sc.options[idx];
      click([...app.c.querySelectorAll('button[data-silent]')][idx]);tick(300);
      const fb=document.querySelector('[data-feedback]');
      out.phases.push({ph,good,key:(sc._tpl&&sc._tpl.key)||'',ctx:ctxTxt,pick:pick.label,fb:fb?fb.textContent.replace(/\s+/g,' ').slice(0,260):'',kda:(app.c.textContent.match(/KDA: \d+\/\d+\/\d+/)||[''])[0]});
      click(document.querySelector('[data-feedback-next]'));
    }
    const c=app.c;const b=c.querySelector('[data-grade]');
    out.grade=b&&b.getAttribute('data-grade');out.head=(c.textContent.match(/VICTORY|DEFEAT/)||[''])[0];
    out.lp=(c.querySelector('[data-end="lp"]')||{}).textContent;out.endText=c.textContent.replace(/\s+/g,' ').slice(0,420);
    out.epilog=(c.textContent.match(/🏁[^🏁]{10,200}/)||[''])[0];
    out.ok=true;
    const back=[...c.querySelectorAll('button')].find(b=>/Zurück zur Übersicht|Weiter|Zur Übersicht/.test(b.textContent));
    if(back)click(back);
  }catch(e){out.err=String(e.message||e).slice(0,160)}
  return out;
}
const SRC69=fs.readFileSync(process.argv[2],'utf8'),SB69=SRC69.split('<script type="text/babel">')[1].split('</script>')[0];
const freshApp=()=>{document.body.innerHTML='<div id="root"></div>';return mountEl(React.createElement(api.App))};
const openProfile=m=>click([...m.c.querySelectorAll('nav button')].find(b=>b.textContent.includes('Profil')));
const flush=async()=>{for(let i=0;i<5;i++)await act(async()=>{await Promise.resolve()})};
const typeIn=(el,v)=>{const proto=el.tagName==='TEXTAREA'?window.HTMLTextAreaElement.prototype:window.HTMLInputElement.prototype;const set=Object.getOwnPropertyDescriptor(proto,'value').set;act(()=>{set.call(el,v);el.dispatchEvent(new window.Event('input',{bubbles:true}))})};
const submitForm=f=>act(()=>{f.dispatchEvent(new window.Event('submit',{bubbles:true,cancelable:true}))});
const cm=()=>document.querySelector('[data-contact-modal]');
(async()=>{
// ===== 1) Wege ins Formular =====
seedSave('Midlane','Ahri');const m=freshApp();openProfile(m);
const link=m.c.querySelector('[data-legal-link="contact"]');
check('Profil: dritter Link "Kontakt" in "Rechtliches & Datenschutz", mindestens 44 px',!!link&&/Kontakt/.test(link.textContent)&&/min-h-\[44px\]/.test(link.className));
click(link);
check('Kontakt öffnet als Dialog (role=dialog, aria-modal, Fokus auf Schließen)',!!cm()&&cm().getAttribute('role')==='dialog'&&cm().getAttribute('aria-modal')==='true'&&document.activeElement===cm().querySelector('[data-contact-close]'));
act(()=>{document.dispatchEvent(new window.KeyboardEvent('keydown',{key:'Escape',bubbles:true}))});check('Schließen mit Escape',!cm());
click(m.c.querySelector('[data-legal-link="imprint"]'));const cbtn=document.querySelector('[data-legal-modal="imprint"] [data-legal-contact]');
check('Impressum: Zeile "Kontaktformular" mit Knopf "Kontaktformular öffnen" (44 px)',!!cbtn&&/Kontaktformular öffnen/.test(cbtn.textContent)&&/min-h-\[44px\]/.test(cbtn.className));
click(cbtn);check('Der Knopf im Impressum schließt das Impressum und öffnet das Kontaktformular',!!cm()&&!document.querySelector('[data-legal-modal]'));
// ===== 2) Eingaben prüfen =====
let form=cm().querySelector('[data-contact-form]');
submitForm(form);await flush();
check('Leeres Formular: Fehlermeldung, nichts gesendet',cm().querySelector('[data-contact-error]')&&cm().querySelector('[data-contact-error]').getAttribute('data-contact-error')==='invalid'&&!cm().querySelector('[data-contact-sent]'));
typeIn(cm().querySelector('#c-email'),'keine-mail');typeIn(cm().querySelector('#c-msg'),'Hallo, ich habe eine Frage zur App.');submitForm(form);await flush();
check('Ungültige E-Mail wird abgelehnt',cm().querySelector('[data-contact-error="invalid"]')!==null);
typeIn(cm().querySelector('#c-email'),'test@example.org');typeIn(cm().querySelector('#c-msg'),'zu kurz');submitForm(form);await flush();
check('Nachricht unter 10 Zeichen wird abgelehnt',cm().querySelector('[data-contact-error="invalid"]')!==null);
// ===== 3) Ohne Server (Tests haben kein Supabase): Fehler mit E-Mail-Ausweg =====
typeIn(cm().querySelector('#c-msg'),'Hallo, ich habe eine Frage zur App.');submitForm(form);await flush();
const off=cm().querySelector('[data-contact-error]');
check('Ohne Verbindung: Fehlermeldung "offline" mit mailto-Link an die Impressums-Adresse',!!off&&off.getAttribute('data-contact-error')==='offline'&&!!off.querySelector('a[href="mailto:hammaog@gmail.com"]'));
click(cm().querySelector('[data-contact-close-bottom]'));m.unmount();
// ===== 4) Senden mit Stub =====
const calls=[];const mk=(send)=>mountEl(React.createElement(api.ContactModal,{onClose(){},send}));
let c=mk(async f=>{calls.push(f);return {ok:true}});
typeIn(c.c.querySelector('#c-name'),'Sam');typeIn(c.c.querySelector('#c-email'),' sam@example.org ');typeIn(c.c.querySelector('#c-msg'),'Feedback: tolle App, bitte mehr Jungle-Szenarien!');
submitForm(c.c.querySelector('form'));await flush();
check('Gültige Nachricht: send() einmal aufgerufen, Danke-Meldung, Formular verschwindet',calls.length===1&&calls[0].email.trim()==='sam@example.org'&&/Jungle/.test(calls[0].message)&&!!c.c.querySelector('[data-contact-sent]')&&!c.c.querySelector('form'));
c.unmount();
calls.length=0;c=mk(async f=>{calls.push(f);return {ok:true}});
typeIn(c.c.querySelector('#c-email'),'bot@example.org');typeIn(c.c.querySelector('#c-msg'),'Kaufen Sie jetzt billige Uhren!!!');typeIn(c.c.querySelector('#c-web'),'http://spam.example');
submitForm(c.c.querySelector('form'));await flush();
check('Honeypot: ausgefülltes verstecktes Feld zeigt Danke, sendet aber nichts',calls.length===0&&!!c.c.querySelector('[data-contact-sent]'));
c.unmount();
c=mk(async()=>({ok:false,err:'rate'}));typeIn(c.c.querySelector('#c-email'),'a@example.org');typeIn(c.c.querySelector('#c-msg'),'Noch eine Nachricht hier.');submitForm(c.c.querySelector('form'));await flush();
check('Server meldet zu viele Nachrichten: eigene Fehlermeldung, Formular bleibt mit Inhalt stehen',c.c.querySelector('[data-contact-error="rate"]')!==null&&c.c.querySelector('#c-msg').value==='Noch eine Nachricht hier.');
c.unmount();
// ===== 5) Code: Tabelle, nur Insert, keine Rückgabe =====
check('sendContact schreibt nur in contact_messages (insert ohne select, also ohne Leserecht nötig) mit name, email, message, lang',/sb\.from\('contact_messages'\)\.insert\(\{ name: [^}]*email: [^}]*message: [^}]*lang: [^}]*\}\);/.test(SB69)&&!/contact_messages'\)\.(select|update|delete)/.test(SB69));
const mig=fs.readFileSync(require('path').join(__dirname,'..','..','supabase','migrations','20261210010000_contact_messages.sql'),'utf8');
check('Migration: RLS an, anon/authenticated dürfen nur einfügen (keine Select-Policy, kein Select-Recht), Spam-Schutz-Trigger',/enable row level security/.test(mig)&&/for insert\s+to anon, authenticated/.test(mig)&&/revoke all on table public\.contact_messages from anon, authenticated/.test(mig)&&/grant insert \(name, email, message, lang\)/.test(mig)&&!/for select/.test(mig)&&/interval '1 hour'/.test(mig));
// ===== 6) Englisch =====
api.setLangGlobal('en');api.flushDom();
c=mk(async()=>({ok:false,err:'offline'}));api.flushDom();
const GER=/\b(und|der|die|das|nicht|werden|deine|dein|Nachricht|senden|Schließen|gesendet|für)\b/;
let txt=c.c.textContent;
check('Englisch: Titel "Contact", Felder und Knopf übersetzt, keine deutschen Reste',/Contact/.test(txt)&&/Email for the reply/.test(txt)&&/Send message/.test(txt)&&/Close/.test(txt)&&!GER.test(txt),txt.slice(0,160));
typeIn(c.c.querySelector('#c-email'),'a@example.org');typeIn(c.c.querySelector('#c-msg'),'Hello there, a question.');submitForm(c.c.querySelector('form'));await flush();api.flushDom();
txt=c.c.textContent;
check('Englisch: Fehlermeldung mit E-Mail-Ausweg übersetzt',/No connection to the server\./.test(txt)&&/You can also reach us by email at/.test(txt)&&!GER.test(txt),txt.slice(-200));
c.unmount();api.setLangGlobal('de');api.flushDom();
console.log(res.every(Boolean)?'\nALLE TESTS BESTANDEN':'\nTESTS FEHLGESCHLAGEN: '+res.filter(x=>!x).length);
})().catch(e=>{console.log('FEHLER Absturz: '+(e&&e.stack||e));console.log('\nTESTS FEHLGESCHLAGEN: 1');});
