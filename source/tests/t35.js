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

// ---- In-Memory-Mock von Supabase (Tabelle profiles + Auth) ----
const MOCK={calls:[],db:{profiles:[]},session:null,users:{},opts:{},listeners:[]};
MOCK.reset=()=>{MOCK.calls=[];MOCK.db={profiles:[]};MOCK.session=null;MOCK.users={};MOCK.opts={};};
const cl=x=>x===undefined?x:JSON.parse(JSON.stringify(x));
function qb(table){const q={op:'select',cols:'*',f:[],order:null,limit:null,body:null,single:false,rows:false};
 const run=async()=>{MOCK.calls.push({table,op:q.op,cols:q.cols,f:cl(q.f),order:q.order,limit:q.limit,body:cl(q.body)});await Promise.resolve();
  const o=MOCK.opts,rows=MOCK.db[table];
  if(q.op==='select'){if(o.failSelect)return{data:null,error:{message:'boom select'}};if(o.noVipCol&&/is_vip/.test(q.cols))return{data:null,error:{message:'column profiles.is_vip does not exist',code:'42703'}};let r=rows.filter(x=>q.f.every(([k,v])=>x[k]===v));if(q.order)r=[...r].sort((a,b)=>q.order[1].ascending===false?b[q.order[0]]-a[q.order[0]]:a[q.order[0]]-b[q.order[0]]);if(q.limit)r=r.slice(0,q.limit);r=cl(r);if(o.noVipCol&&q.cols==='*')r.forEach(x=>{delete x.is_vip});return q.single?{data:r[0]||null,error:null}:{data:r,error:null};}
  if(o.failWrites>0){o.failWrites--;return{data:null,error:{message:'Failed to fetch'}};}
  if(o.noVipCol&&q.body&&('is_vip' in q.body))return{data:null,error:{message:"Could not find the 'is_vip' column of 'profiles' in the schema cache",code:'PGRST204'}};
  if(o.noSaveCol&&q.body&&('save_data' in q.body))return{data:null,error:{message:"Could not find the 'save_data' column of 'profiles' in the schema cache",code:'PGRST204'}};
  if(q.op==='update'){const hit=rows.filter(x=>q.f.every(([k,v])=>x[k]===v));hit.forEach(x=>Object.assign(x,cl(q.body)));return{data:q.rows?hit.map(x=>({id:x.id})):null,error:null};}
  if(q.op==='insert'){if(rows.some(x=>x.id===q.body.id))return{data:null,error:{code:'23505',message:'duplicate key'}};const nr=cl(q.body);if(!o.noVipCol&&!('is_vip' in nr))nr.is_vip=false;rows.push(nr);return{data:null,error:null};}};
 const a={select(c){q.cols=c;if(q.op!=='select')q.rows=true;return a},eq(k,v){q.f.push([k,v]);return a},order(c,o){q.order=[c,o||{}];return a},limit(n){q.limit=n;return a},update(b){q.op='update';q.body=b;return a},insert(b){q.op='insert';q.body=b;return a},maybeSingle(){q.single=true;return a},then(x,y){return run().then(x,y)}};return a;}
const emit=(ev,s)=>MOCK.listeners.slice().forEach(cb=>cb(ev,s));
const authMock={
 async getSession(){await Promise.resolve();return{data:{session:MOCK.session},error:null}},
 onAuthStateChange(cb){MOCK.listeners.push(cb);return{data:{subscription:{unsubscribe(){MOCK.listeners=MOCK.listeners.filter(x=>x!==cb)}}}}},
 async signInWithPassword({email,password}){MOCK.calls.push({auth:'signIn',email});await Promise.resolve();const u=MOCK.users[email];if(!u||u.password!==password)return{data:{user:null,session:null},error:{message:'Invalid login credentials'}};MOCK.session={user:{id:u.id,email}};emit('SIGNED_IN',MOCK.session);return{data:{user:MOCK.session.user,session:MOCK.session},error:null}},
 async signUp({email,password,options}){MOCK.calls.push({auth:'signUp',email,options});await Promise.resolve();if(MOCK.users[email])return{data:{user:{id:'x',email,identities:[]},session:null},error:null};const id='u'+(Object.keys(MOCK.users).length+1);MOCK.users[email]={id,password};const user={id,email,identities:[{}]};if(MOCK.opts.confirm)return{data:{user,session:null},error:null};MOCK.session={user};emit('SIGNED_IN',MOCK.session);return{data:{user,session:MOCK.session},error:null}},
 async signOut(){MOCK.calls.push({auth:'signOut'});await Promise.resolve();MOCK.session=null;emit('SIGNED_OUT',null);return{error:null}},
};
global.__MOCK=MOCK;window.supabase={createClient:(u,k)=>{MOCK.createdWith=[u,k];return{from:qb,auth:authMock}}};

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
window.scrollTo=()=>{};window.HTMLElement.prototype.scrollIntoView=()=>{};api.Sound&&(api.Sound.play=()=>{});
const SRCX=fs.readFileSync(process.argv[2],'utf8');
const aflush=async()=>{await act(async()=>{for(let i=0;i<40;i++)await Promise.resolve();});};
const atick=async ms=>{await act(async()=>{clock.tick(ms);for(let i=0;i<40;i++)await Promise.resolve();});};
const aclick=async el=>{click(el);await aflush();};
const $bb=(root,t)=>[...root.querySelectorAll('button')].find(b=>b.textContent.includes(t));
const setV=(el,v)=>{const d=Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype,'value');d.set.call(el,v);act(()=>{el.dispatchEvent(new window.Event('input',{bubbles:true}))})};
const GOLDSV=(o={})=>({rank:{step:12,lp:30},history:[],hearts:3,profile:{name:'Tester',role:'Midlane',champion:'Lux',status:'online',note:'',startStep:12,hiddenMmr:1250,winStreak:0,icon:29},mastery:{},xp:0,...o});
const seed=(o,savedAt,syncedAt)=>{LS.clear();LS.setItem('braingap.v2',JSON.stringify(GOLDSV(o)));if(savedAt)LS.setItem('braingap.savedAt',String(savedAt));if(syncedAt)LS.setItem('braingap.syncedAt',String(syncedAt));};
const svd=()=>JSON.parse(LS.getItem('braingap.v2'));
const writes=()=>MOCK.calls.filter(c=>c.op==='update'||c.op==='insert');
const nav=(m,name)=>click([...m.c.querySelectorAll('nav button')].find(b=>b.textContent.includes(name)));
(async()=>{
// ===== 1) SDK, Konstanten, Client =====
check('SDK-Script im <head> exakt wie gefordert (jsdelivr, @supabase/supabase-js@2) und vor dem App-Code',/<head>[\s\S]*<script src="https:\/\/cdn\.jsdelivr\.net\/npm\/@supabase\/supabase-js@2"><\/script>[\s\S]*<\/head>/.test(SRCX)&&SRCX.indexOf('supabase-js@2')<SRCX.indexOf('<script type="text/babel">'));
check('Zugangsdaten gesetzt: URL und publishable Key, Client über window.supabase.createClient',SRCX.includes("const SUPABASE_URL = 'https://lpumfwuaururbzabqldx.supabase.co';")&&SRCX.includes("const SUPABASE_KEY = 'sb_publishable_93e1xE6M51j3sBABijC9nA_BXJCD9mI';")&&JSON.stringify(MOCK.createdWith)==='["https://lpumfwuaururbzabqldx.supabase.co","sb_publishable_93e1xE6M51j3sBABijC9nA_BXJCD9mI"]'&&!!api.sb);
check('Kein geheimer Schlüssel im Code (kein service_role, kein sb_secret)',!/service_role|sb_secret_/.test(SRCX));
check('Kernspalten: username, rank_tier, lp (Gesamtpunkte), account_level, summoner_icon',JSON.stringify(api.cloudCore({rank:{step:12,lp:30},profile:{name:'Tester',icon:29},xp:0}))==='{"username":"Tester","rank_tier":"Gold 4","lp":1230,"account_level":1,"summoner_icon":29}');
// ===== 2) Gast-Modus =====
MOCK.reset();seed({});let m=mountEl(React.createElement(api.App));await aflush();nav(m,'Profil');await aflush();
check('Gast: Profil zeigt die Gast-Karte mit "Einloggen", keine Cloud-Aufrufe',!!m.c.querySelector('[data-cloud="guest"]')&&/Gast-Modus/.test(m.txt())&&MOCK.calls.filter(c=>c.table).length===0);
click(m.c.querySelector('[aria-label="Notiz bearbeiten"]'));setV(m.c.querySelector('#note'),'Gast-Notiz');click(m.c.querySelector('[aria-label="Notiz speichern"]'));await atick(5000);
check('Gast: Änderungen landen im localStorage und es gibt keinen einzigen Schreibzugriff auf die Cloud',svd().profile.note==='Gast-Notiz'&&writes().length===0);
// ===== 3) Auth-Modal =====
await aclick($bb(m.c,'Einloggen'));
check('Auth-Modal öffnet im Hextech-Look mit Tabs Einloggen/Registrieren, E-Mail, Passwort und "Als Gast spielen"',!!m.c.querySelector('[data-auth]')&&!!m.c.querySelector('#auth-email')&&!!m.c.querySelector('#auth-pw')&&!!m.c.querySelector('[role="tab"][aria-selected="true"]')&&!!m.c.querySelector('[data-auth-guest]')&&m.c.querySelector('[data-auth]').className==='modal-overlay');
setV(m.c.querySelector('#auth-email'),'kaputt');await aclick(m.c.querySelector('[data-auth-submit]'));
check('Ungültige E-Mail: Fehlermeldung, kein Server-Aufruf',/gültige E-Mail/.test(m.c.querySelector('[role="alert"]').textContent)&&!MOCK.calls.some(c=>c.auth));
setV(m.c.querySelector('#auth-email'),'anna@test.de');setV(m.c.querySelector('#auth-pw'),'123');await aclick(m.c.querySelector('[data-auth-submit]'));
check('Zu kurzes Passwort: Fehlermeldung, kein Server-Aufruf',/mindestens 6 Zeichen/.test(m.c.querySelector('[role="alert"]').textContent)&&!MOCK.calls.some(c=>c.auth));
await aclick(m.c.querySelector('[data-auth-guest]'));
check('"Als Gast spielen" schließt das Modal, nichts wird verlangt',!m.c.querySelector('[data-auth]')&&!MOCK.calls.some(c=>c.auth));
// Registrieren mit E-Mail-Bestätigung
MOCK.opts.confirm=true;await aclick($bb(m.c,'Einloggen'));await aclick([...m.c.querySelectorAll('[role="tab"]')].find(t=>t.textContent==='Registrieren'));
setV(m.c.querySelector('#auth-email'),'anna@test.de');setV(m.c.querySelector('#auth-pw'),'geheim1');await aclick(m.c.querySelector('[data-auth-submit]'));
const su=MOCK.calls.find(c=>c.auth==='signUp');
check('Registrieren: signUp mit E-Mail und Beschwörer-Name; bei nötiger Bestätigung erscheint der Hinweis und es wird noch nichts hochgeladen',!!su&&su.email==='anna@test.de'&&su.options.data.username==='Tester'&&/Bestätige/.test(m.c.querySelector('[data-auth] [role="status"]').textContent)&&writes().length===0&&!!m.c.querySelector('[data-auth]'));
MOCK.opts.confirm=false;
setV(m.c.querySelector('#auth-pw'),'falsch99');await aclick(m.c.querySelector('[data-auth-submit]'));
check('Falsches Passwort: verständliche deutsche Fehlermeldung, Modal bleibt offen',/E-Mail oder Passwort stimmt nicht/.test(m.c.querySelector('[role="alert"]').textContent)&&!!m.c.querySelector('[data-auth]'));
setV(m.c.querySelector('#auth-pw'),'geheim1');await aclick(m.c.querySelector('[data-auth-submit]'));
check('Login klappt: Modal schließt, Status "☁️ Account synchronisiert" erscheint (grün) mit E-Mail und "Abmelden"',!m.c.querySelector('[data-auth]'));
await atick(1700);
const card=m.c.querySelector('[data-cloud]');
check('Cloud-Karte: ☁️ Account synchronisiert (grün), E-Mail sichtbar, Button "Abmelden"',card.getAttribute('data-cloud')==='synced'&&/☁️ Account synchronisiert/.test(card.textContent)&&/emerald/.test(card.className)&&/anna@test\.de/.test(card.textContent)&&!!card.querySelector('[data-cloud-logout]'));
const row=MOCK.db.profiles[0];
check('Erste Anmeldung legt die Zeile in public.profiles an (id = Auth-User) mit allen Kernspalten und vollem Spielstand (save_data)',!!row&&row.id==='u1'&&row.username==='Tester'&&row.rank_tier==='Gold 4'&&row.lp===1230&&row.account_level===1&&row.summoner_icon===29&&row.save_data.profile.name==='Tester'&&row.save_data.profile.note==='Gast-Notiz'&&typeof row.save_data.savedAt==='number');
check('Gast-Fortschritt wurde beim ersten Login hochgeladen statt überschrieben (kein Konflikt-Dialog)',!m.c.querySelector('[data-conflict]'));
// ===== 4) Synchronisation =====
let w0=writes().length;
click(m.c.querySelector('[aria-label="Notiz bearbeiten"]'));setV(m.c.querySelector('#note'),'Cloud-Notiz');click(m.c.querySelector('[aria-label="Notiz speichern"]'));
const stSel=m.c.querySelector('#status');stSel.value='away';act(()=>{stSel.dispatchEvent(new window.Event('change',{bubbles:true}))});
await atick(600);check('Debounce: unmittelbar nach den Änderungen wird noch nichts gesendet',writes().length===w0);
await atick(1200);
const upd=writes().slice(w0);
check('Mehrere schnelle Änderungen (Notiz + Status) ergeben genau EINEN Update-Aufruf: update(...).eq("id", user.id)',upd.length===1&&upd[0].op==='update'&&JSON.stringify(upd[0].f)==='[["id","u1"]]'&&upd[0].body.save_data.profile.note==='Cloud-Notiz'&&upd[0].body.save_data.profile.status==='away');
// Icon-Wechsel
await aclick(m.c.querySelector('[aria-label="Beschwörer-Icon ändern"]'));await aclick(m.c.querySelector('[data-icon="5"]'));await atick(1700);
check('Icon-Wechsel wird synchronisiert (summoner_icon = 5)',MOCK.db.profiles[0].summoner_icon===5&&MOCK.db.profiles[0].save_data.profile.icon===5);
// Daily Run
nav(m,'Home');await aflush();
await aclick([...m.c.querySelectorAll('button')].find(b=>b.textContent.includes('Daily Run')&&!b.getAttribute('aria-label')));
for(let i=0;i<8&&!m.c.querySelector('[data-endscreen]');i++){const o=m.c.querySelector('button[data-silent]');if(o)click(o);const nx=m.c.querySelector('[data-feedback-next]');if(nx)click(nx);const lv=m.c.querySelector('[aria-label="Level-Up"] button');if(lv)click(lv);await aflush();}
check('Daily Run abgeschlossen (End-Screen erreicht)',!!m.c.querySelector('[data-endscreen]'));
await aclick($bb(m.c,'Zurück zur Übersicht'));await atick(1700);
const sv=svd(),r2=MOCK.db.profiles[0];
check('Nach dem Match: Rang, LP, Level, Historie und Matchzahl stehen in der Cloud (lp = Rangstufe × 100 + LP)',r2.lp===sv.rank.step*100+sv.rank.lp&&r2.rank_tier===api.rankName(sv.rank.step)&&r2.account_level===api.xpLevel(sv.xp).level&&r2.save_data.history.length===1&&r2.save_data.matchCount===1&&r2.save_data.xp===sv.xp);
nav(m,'Profil');await aflush();
check('Cloud-Karte zeigt nach dem Sync wieder "Account synchronisiert"',m.c.querySelector('[data-cloud]').getAttribute('data-cloud')==='synced');
// Fehler + Wiederholung
const w1=writes().length;MOCK.opts.failWrites=1;
click(m.c.querySelector('[aria-label="Notiz bearbeiten"]'));setV(m.c.querySelector('#note'),'Offline-Test');click(m.c.querySelector('[aria-label="Notiz speichern"]'));await atick(1700);
check('Netzwerkfehler: lokal gespeichert, Karte zeigt "⚠️ Sync fehlgeschlagen" mit Hinweis auf automatischen Neuversuch',svd().profile.note==='Offline-Test'&&m.c.querySelector('[data-cloud]').getAttribute('data-cloud')==='error'&&/Sync fehlgeschlagen/.test(m.txt())&&/Neuer Versuch/.test(m.txt()));
await atick(21000);await atick(1700);
check('Nach 20 Sekunden wiederholt die App den Sync automatisch und ist wieder synchronisiert',m.c.querySelector('[data-cloud]').getAttribute('data-cloud')==='synced'&&MOCK.db.profiles[0].save_data.profile.note==='Offline-Test');
// ===== 5) Neues Gerät =====
m.unmount();const cloudRow=cl(MOCK.db.profiles[0]);LS.clear();   // frisches Gerät, Session besteht
m=mountEl(React.createElement(api.App));await aflush();await atick(100);await aflush();
check('Neues Gerät: Cloud-Spielstand wird geladen, Onboarding entfällt, Name/Rang/Icon stimmen',!m.txt().includes('Account erstellen')&&m.txt().includes('Cloud-Spielstand geladen')&&svd().profile.name==='Tester'&&svd().profile.icon===5&&svd().rank.step===cloudRow.save_data.rank.step&&svd().history.length===1);
check('Nach dem Laden gelten lokaler und Cloud-Zeitstempel als abgeglichen',lsNumT('braingap.savedAt')===lsNumT('braingap.syncedAt')&&lsNumT('braingap.syncedAt')===cloudRow.save_data.savedAt);
function lsNumT(k){return Number(LS.getItem(k))||0}
m.unmount();
// ===== 6) Konflikt =====
const T0=1000000;MOCK.db.profiles[0].save_data={...MOCK.db.profiles[0].save_data,xp:900,savedAt:T0+500,matchCount:7};MOCK.db.profiles[0].is_vip=false;
seed({xp:300},T0+200,0);m=mountEl(React.createElement(api.App));await aflush();await aflush();
const cf=m.c.querySelector('[data-conflict]');
check('Unterschiedliche Spielstände (Gerät nie synchronisiert, Cloud vorhanden): Auswahl-Dialog statt stilles Überschreiben',!!cf&&/Cloud-Spielstand laden/.test(cf.textContent)&&/Dieses Gerät behalten/.test(cf.textContent)&&/Matches/.test(cf.textContent)&&svd().xp===300);
await aclick(m.c.querySelector('[data-conflict-cloud]'));
check('Cloud wählen: Gerät übernimmt xp 900 aus der Cloud',svd().xp===900&&!m.c.querySelector('[data-conflict]'));
m.unmount();
MOCK.db.profiles[0].save_data={...MOCK.db.profiles[0].save_data,xp:900,savedAt:T0+500};
seed({xp:300},T0+200,0);m=mountEl(React.createElement(api.App));await aflush();await aflush();
await aclick(m.c.querySelector('[data-conflict-local]'));await atick(1700);
check('Gerät wählen: Cloud wird mit dem Gerätestand (xp 300) überschrieben',MOCK.db.profiles[0].save_data.xp===300&&svd().xp===300);
m.unmount();
// ===== 7) Automatisch ohne Dialog =====
const base=MOCK.db.profiles[0].save_data;
MOCK.db.profiles[0].save_data={...base,xp:1500,savedAt:T0+9000};
seed({xp:300},T0+100,T0+100);m=mountEl(React.createElement(api.App));await aflush();await aflush();
check('Gerät seit dem letzten Abgleich unverändert, Cloud neuer (anderes Gerät): wird automatisch übernommen, kein Dialog',!m.c.querySelector('[data-conflict]')&&svd().xp===1500);
m.unmount();
MOCK.db.profiles[0].save_data={...base,xp:50,savedAt:T0+100};
seed({xp:700},T0+5000,T0+100);m=mountEl(React.createElement(api.App));await aflush();await atick(1700);
check('Gerät geändert, Cloud unverändert: Gerätestand wird hochgeladen, kein Dialog',!m.c.querySelector('[data-conflict]')&&MOCK.db.profiles[0].save_data.xp===700);
// ===== 8) Abmelden =====
nav(m,'Profil');await aflush();const w2=writes().length;
await aclick(m.c.querySelector('[data-cloud-logout]'));
check('Cloud-Abmelden: signOut, Karte wieder im Gast-Modus, lokaler Fortschritt bleibt',MOCK.calls.some(c=>c.auth==='signOut')&&!!m.c.querySelector('[data-cloud="guest"]')&&svd().profile.name==='Tester'&&svd().xp===700);
click(m.c.querySelector('[aria-label="Notiz bearbeiten"]'));setV(m.c.querySelector('#note'),'nach Logout');click(m.c.querySelector('[aria-label="Notiz speichern"]'));await atick(5000);
check('Nach dem Abmelden gibt es keine Cloud-Schreibzugriffe mehr',writes().length===w2);
m.unmount();
// ===== 9) Lokales Profil löschen mit Session =====
MOCK.session={user:{id:'u1',email:'anna@test.de'}};seed({xp:700},T0+5000,T0+5000);MOCK.db.profiles[0].save_data={...base,xp:700,savedAt:T0+5000};
m=mountEl(React.createElement(api.App));await aflush();await aflush();nav(m,'Profil');await aflush();
const sg=MOCK.calls.filter(c=>c.auth==='signOut').length;
await aclick($bb(m.c,'Abmelden und Profil löschen'));await aclick($bb(m.c,'Nochmal tippen'));
check('"Abmelden und Profil löschen": lokales Profil weg (Onboarding), zusätzlich Cloud-Abmeldung, Cloud-Zeile bleibt bestehen',m.txt().includes('Account erstellen')&&MOCK.calls.filter(c=>c.auth==='signOut').length===sg+1&&MOCK.db.profiles.length===1);
check('Onboarding bietet den optionalen Cloud-Einstieg "☁️ Schon einen Account? Einloggen"',!!m.c.querySelector('[data-onboarding-login]'));
await aclick(m.c.querySelector('[data-onboarding-login]'));
check('Der Einstieg öffnet das Auth-Modal schon im Onboarding (nicht erzwungen: "Als Gast spielen" vorhanden)',!!m.c.querySelector('[data-auth]')&&!!m.c.querySelector('[data-auth-guest]'));
m.unmount();
// ===== 10) Globale Rangliste =====
const mkP=(n,lp,tier,lvl,icon,id)=>({id:id||'p'+n,username:'Spieler'+n,rank_tier:tier,lp,account_level:lvl,summoner_icon:icon,is_vip:false});
MOCK.reset();MOCK.db.profiles=[mkP(1,450,'Silver 2',3,2),mkP(2,2150,'Diamond 4',12,7),mkP(3,1230,'Gold 4',6,29)];
seed({});m=mountEl(React.createElement(api.App));await aflush();nav(m,'Leaderboard');await aflush();
const q=MOCK.calls.filter(c=>c.table==='profiles'&&c.op==='select').pop();
check('Live-Query: select(id, username, rank_tier, lp, account_level, summoner_icon, is_vip, ranked_*).order("lp", desc).limit(20)',q.cols==='id, username, rank_tier, lp, account_level, summoner_icon, is_vip, ranked_played, ranked_wins, ranked_losses, placement_played, placement_wins'&&q.order[0]==='lp'&&q.order[1].ascending===false&&q.limit===20);
let live=[...m.c.querySelectorAll('[data-live-row]')];
check('3 echte Spieler, sortiert nach lp absteigend (Diamond 4, Gold 4, Silver 2) mit echten Icons, Rang, Level und LP',live.length===3&&live.map(r=>r.textContent).join('|').includes('Spieler2')&&live[0].textContent.includes('Spieler2')&&live[1].textContent.includes('Spieler3')&&live[2].textContent.includes('Spieler1')&&live[0].textContent.includes('Diamond 4')&&live[0].textContent.includes('Lv. 12')&&live[0].textContent.includes('50 LP')&&live[1].textContent.includes('30 LP')&&live[0].querySelector('img[src$="/profileicon/7.png"]')&&live[1].querySelector('img[src$="/profileicon/29.png"]')&&!!live[0].querySelector('[data-emblem="diamond"]'));
let fills=m.c.querySelectorAll('[data-fill-row]');
check('Weniger als 5 Spieler: die restlichen Plätze (17 von 20) sind dezent mit Beispielspielern aufgefüllt (halbtransparent, mit Hinweis)',fills.length===17&&[...fills].every(f=>/opacity-50/.test(f.className))&&!!m.c.querySelector('[data-fill-note]')&&m.c.querySelectorAll('[data-live-row],[data-fill-row]').length===20);
check('Mit echter Rangliste ist der simulierte Spielerzähler ausgeblendet',!/Registrierte Spieler/.test(m.txt()));
check('Gäste sehen den Hinweis, dass sie nicht in der Liste erscheinen, mit Login-Link',/Als Gast erscheinst du nicht/.test(m.c.querySelector('[data-live-info]').textContent));
m.unmount();
MOCK.db.profiles=Array.from({length:8},(_,i)=>mkP(i+1,100*(i+1),'Bronze 3',2,3));
seed({});m=mountEl(React.createElement(api.App));await aflush();nav(m,'Leaderboard');await aflush();
check('Ab 5 Spielern (hier 8): keine Platzhalter mehr',m.c.querySelectorAll('[data-live-row]').length===8&&m.c.querySelectorAll('[data-fill-row]').length===0&&!m.c.querySelector('[data-fill-note]'));
m.unmount();
MOCK.db.profiles=Array.from({length:25},(_,i)=>mkP(i+1,100*(i+1),'Silver 1',4,3));
seed({});m=mountEl(React.createElement(api.App));await aflush();nav(m,'Leaderboard');await aflush();
check('Bei 25 registrierten Spielern werden genau die Top 20 gezeigt (höchster lp zuerst)',m.c.querySelectorAll('[data-live-row]').length===20&&m.c.querySelector('[data-live-row]').textContent.includes('Spieler25'));
m.unmount();
MOCK.db.profiles=[mkP(1,450,'Silver 2',3,2),mkP(2,2150,'Diamond 4',12,7)];MOCK.session={user:{id:'u7',email:'me@test.de'}};MOCK.db.profiles.push({id:'u7',username:'Tester',rank_tier:'Gold 4',lp:1230,account_level:1,summoner_icon:29,is_vip:false,save_data:{...GOLDSV(),savedAt:T0}});
seed({},T0,T0);m=mountEl(React.createElement(api.App));await aflush();await aflush();nav(m,'Leaderboard');await aflush();
const me=[...m.c.querySelectorAll('[data-live-row]')].find(r=>/DU/.test(r.textContent));
check('Eingeloggt: die eigene Zeile ist markiert ("DU") und "Dein Platz: 16 von 20" steht oben (v26: Beispielspieler nach Punkten einsortiert: Diamond 4 und 14 Gold-4-Beispiele mit mehr als 30 LP stehen vor dir)',!!me&&me.textContent.includes('Tester')&&/Dein Platz: 16 von 20/.test(m.c.querySelector('[data-live-info]').textContent),m.c.querySelector('[data-live-info]').textContent);
{const rowsAll=[...m.c.querySelectorAll('[data-live-row],[data-fill-row]')];const pos=rowsAll.indexOf(me);
 check('v26: Rangliste durchgehend nach Punkten sortiert: kein Beispielspieler mit mehr LP steht unter einem echten Spieler mit weniger Punkten (deine Zeile auf Platz 16)',pos===15&&rowsAll.length===20&&rowsAll[0].textContent.includes('Spieler2'));}
m.unmount();
MOCK.opts.failSelect=true;seed({});m=mountEl(React.createElement(api.App));await aflush();nav(m,'Leaderboard');await aflush();
check('Fällt die Live-Abfrage aus: Hinweis und Rückfall auf die bisherige Liga-Rangliste mit 20 Beispielspielern',!!m.c.querySelector('[data-live-error]')&&!m.c.querySelector('[data-live-board]')&&m.txt().includes('Leaderboard')&&m.c.querySelectorAll('div.flex.items-center.gap-3.rounded-lg.border').length>=20);
m.unmount();
// ===== 11) Fehlende Spalte save_data =====
MOCK.reset();MOCK.users['bob@test.de']={id:'u9',password:'pw12345'};MOCK.opts.noSaveCol=true;seed({});
m=mountEl(React.createElement(api.App));await aflush();nav(m,'Profil');await aflush();await aclick($bb(m.c,'Einloggen'));setV(m.c.querySelector('#auth-email'),'bob@test.de');setV(m.c.querySelector('#auth-pw'),'pw12345');await aclick(m.c.querySelector('[data-auth-submit]'));await atick(1700);
const b1=MOCK.db.profiles[0];
check('Ohne Spalte save_data: Kernspalten werden trotzdem gesichert (Zeile ohne save_data), kein Absturz, Hinweis in der Karte',!!b1&&b1.username==='Tester'&&b1.lp===1230&&!('save_data' in b1)&&m.c.querySelector('[data-cloud]').getAttribute('data-cloud')==='synced'&&/save_data/.test(m.c.querySelector('[data-cloud]').textContent));
const wcount=writes().length;click(m.c.querySelector('[aria-label="Notiz bearbeiten"]'));setV(m.c.querySelector('#note'),'x');click(m.c.querySelector('[aria-label="Notiz speichern"]'));await atick(1700);
check('Folge-Syncs senden save_data nicht mehr (kein Fehler-Loop)',!writes().slice(wcount).some(c=>c.body&&('save_data' in c.body))&&m.c.querySelector('[data-cloud]').getAttribute('data-cloud')==='synced');
m.unmount();
console.log(res.every(Boolean)?'\nALLE TESTS BESTANDEN':'\nTESTS FEHLGESCHLAGEN: '+res.filter(x=>!x).length);
})().catch(e=>{console.log('FEHLER Testlauf abgebrochen: '+(e&&e.stack||e));process.exit(1)});
