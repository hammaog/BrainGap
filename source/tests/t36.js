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
  if(q.op==='insert'){if(rows.some(x=>x.id===q.body.id))return{data:null,error:{code:'23505',message:'duplicate key'}};rows.push(cl(q.body));return{data:null,error:null};}};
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
const aflush=async()=>{await act(async()=>{for(let i=0;i<40;i++)await Promise.resolve();});};
const atick=async ms=>{await act(async()=>{clock.tick(ms);for(let i=0;i<40;i++)await Promise.resolve();});};
const aclick=async el=>{click(el);await aflush();};
const $bb=(root,t)=>[...root.querySelectorAll('button')].find(b=>b.textContent.includes(t));
const GOLDSV=(o={})=>({rank:{step:12,lp:30},history:[],hearts:3,profile:{name:'Tester',role:'Midlane',champion:'Lux',status:'online',note:'',startStep:12,hiddenMmr:1250,winStreak:0,icon:29},mastery:{},xp:0,...o});
const seed=(o,savedAt,syncedAt)=>{LS.clear();LS.setItem('braingap.v2',JSON.stringify(GOLDSV(o)));if(savedAt)LS.setItem('braingap.savedAt',String(savedAt));if(syncedAt)LS.setItem('braingap.syncedAt',String(syncedAt));};
const svd=()=>JSON.parse(LS.getItem('braingap.v2'));
const writes=()=>MOCK.calls.filter(c=>c.op==='update'||c.op==='insert');
const nav=(m,name)=>click([...m.c.querySelectorAll('nav button')].find(b=>b.textContent.includes(name)));
const frames=m=>m.c.querySelectorAll('[data-vip-frame]');
const mkP=(n,lp,tier,lvl,icon,vip)=>({id:'p'+n,username:'Spieler'+n,rank_tier:tier,lp,account_level:lvl,summoner_icon:icon,is_vip:!!vip});
(async()=>{
// ===== Normale Nutzer =====
MOCK.reset();seed({});let m=mountEl(React.createElement(api.App));await aflush();
check('Nicht-VIP: Startseite mit Standard-Rahmen (kein VIP-Rahmen, kein Badge), Hextech-Schild sichtbar',frames(m).length===0&&!m.c.querySelector('[data-vip-badge]')&&/Hextech-Schild/.test(m.txt()));
nav(m,'Profil');await aflush();
let sup=m.c.querySelector('[data-supporter]');
check('Nicht-VIP: Profil ohne goldenen Rahmen und ohne Badge; Supporter-Karte unverändert mit 3 Vorteilen',frames(m).length===0&&!m.c.querySelector('[data-vip-badge]')&&sup.textContent.includes('Werde Supporter (2 €)')&&sup.querySelectorAll('li').length===3&&!sup.hasAttribute('data-vip-active')&&/border-\[#C89B3C\]|border-amber-500\/40/.test(sup.className));
const tg=sup.querySelector('[data-vip-toggle]');
check('Test-Schalter: sichtbar in der Karte, "🧪 VIP-Status für diesen Account aktivieren", mit Hinweis auf fehlendes Bezahlsystem',!!tg&&tg.getAttribute('data-vip-toggle')==='off'&&tg.textContent==='🧪 VIP-Status für diesen Account aktivieren'&&/noch kein Bezahlsystem/.test(sup.textContent)&&tg.getAttribute('aria-pressed')==='false');
await aclick($bb(sup,'Jetzt Unterstützer werden'));
check('"Jetzt Unterstützer werden" erklärt ehrlich, dass die Bezahlung noch nicht aktiv ist, und verweist auf den Test-Schalter',/Bezahlung ist noch nicht aktiv/.test(m.c.querySelector('[data-pay-hint]').textContent));
check('Der Test-Schalter ist hinter der Konstante VIP_TEST_MODE (für den Livegang abschaltbar)',/const VIP_TEST_MODE = true;/.test(SRCX)&&/VIP_TEST_MODE && onToggleVip/.test(SRCX));
// ===== Aktivieren =====
await aclick(m.c.querySelector('[data-vip-toggle]'));await atick(100);
sup=m.c.querySelector('[data-supporter]');
check('VIP an: Supporter-Karte wechselt zu "✅ Du bist aktiver Supporter – danke für deine Unterstützung!"',sup.hasAttribute('data-vip-active')&&sup.textContent.includes('✅ Du bist aktiver Supporter – danke für deine Unterstützung!')&&!/Jetzt Unterstützer werden/.test(sup.textContent));
check('VIP an: der Schalter bietet jetzt "🧪 VIP-Status für diesen Account deaktivieren" an',sup.querySelector('[data-vip-toggle]').textContent==='🧪 VIP-Status für diesen Account deaktivieren'&&sup.querySelector('[data-vip-toggle]').getAttribute('aria-pressed')==='true');
const hd=m.c.querySelector('[data-profile-header]'),fr=hd.querySelector('[data-vip-frame]');
check('VIP an: goldener Hextech-Rahmen um das Beschwörer-Icon im Profil-Header (ring-2 ring-amber-400, goldener Schein, pulsierend)',!!fr&&/ring-2 ring-amber-400/.test(fr.className)&&/shadow-\[0_0_15px_rgba\(245,158,11,0\.6\)\]/.test(fr.className)&&/vip-pulse/.test(fr.className));
const bd=hd.querySelector('[data-vip-badge="full"]');
check('VIP an: Badge "👑 VIP Supporter" direkt neben dem Beschwörernamen mit goldenem Text-Glow',!!bd&&bd.textContent==='👑 VIP Supporter'&&/text-amber-300/.test(bd.className)&&/text-shadow/.test(bd.className)&&bd.previousElementSibling.textContent==='Tester');
check('VIP an: gespeichert im localStorage (vip: true) und Hinweis-Banner',svd().vip===true&&/VIP aktiviert/.test(m.txt()));
check('VIP an: Hextech-Schild (Werbe-Container) ist aus den Einstellungen verschwunden',!/Hextech-Schild/.test(m.c.querySelector('[data-settings]').textContent));
nav(m,'Home');await aflush();
const dfr=m.c.querySelector('[data-vip-frame]');
check('VIP an: Rahmen und Badge auch im Header der Startseite, Hextech-Schild weg',!!dfr&&/ring-amber-400/.test(dfr.className)&&!!m.c.querySelector('[data-vip-badge="full"]')&&!/Hextech-Schild/.test(m.txt()));
// Persistenz
m.unmount();m=mountEl(React.createElement(api.App));await aflush();
check('Nach Neustart bleibt der VIP-Status erhalten (Rahmen und Badge sofort da)',frames(m).length===1&&!!m.c.querySelector('[data-vip-badge]'));
// keine Werbung
m.unmount();seed({vip:true,sinceAd:3,hearts:0});m=mountEl(React.createElement(api.App));await aflush();
check('VIP ohne Herzen: kein "Herz per Werbung", im Herz-Dialog keine Werbe-Option, aber Recovery Drill bleibt',!/Herz per Werbung/.test(m.txt()));
await aclick($bb(m.c,'Recovery Drill'));
check('Der Herz-Dialog bietet nur noch den Recovery Drill (kein "Werbung ansehen")',!/Werbung ansehen/.test(m.txt())&&true);
m.unmount();
seed({vip:true,sinceAd:3});m=mountEl(React.createElement(api.App));await aflush();
await aclick([...m.c.querySelectorAll('button')].find(b=>b.textContent.includes('Daily Run')&&!b.getAttribute('aria-label')));
for(let i=0;i<8&&!m.c.querySelector('[data-endscreen]');i++){const o=m.c.querySelector('button[data-silent]');if(o)click(o);const nx=m.c.querySelector('[data-feedback-next]');if(nx)click(nx);const lv=m.c.querySelector('[aria-label="Level-Up"] button');if(lv)click(lv);await aflush();}
await aclick($bb(m.c,'Zurück zur Übersicht'));
check('VIP: nach 3+ Matches erscheint KEINE Zwischenwerbung',!/Anzeige/.test(m.txt())&&m.c.querySelector('[data-endscreen]')===null);
m.unmount();
seed({vip:false,sinceAd:3});m=mountEl(React.createElement(api.App));await aflush();
await aclick([...m.c.querySelectorAll('button')].find(b=>b.textContent.includes('Daily Run')&&!b.getAttribute('aria-label')));
for(let i=0;i<8&&!m.c.querySelector('[data-endscreen]');i++){const o=m.c.querySelector('button[data-silent]');if(o)click(o);const nx=m.c.querySelector('[data-feedback-next]');if(nx)click(nx);const lv=m.c.querySelector('[aria-label="Level-Up"] button');if(lv)click(lv);await aflush();}
await aclick($bb(m.c,'Zurück zur Übersicht'));
check('Kontrolle: ohne VIP erscheint die Zwischenwerbung nach 3 Matches weiterhin',/Anzeige/.test(m.txt()));
m.unmount();
// Deaktivieren
seed({vip:true});m=mountEl(React.createElement(api.App));await aflush();nav(m,'Profil');await aflush();
await aclick(m.c.querySelector('[data-vip-toggle]'));
check('VIP aus: Rahmen, Badge und Aktiv-Karte verschwinden, Standard-Karte und Schild kommen zurück, vip:false gespeichert',frames(m).length===0&&!m.c.querySelector('[data-vip-badge]')&&!m.c.querySelector('[data-vip-active]')&&/Hextech-Schild/.test(m.txt())&&svd().vip===false);
m.unmount();
seed({vip:'true'});m=mountEl(React.createElement(api.App));await aflush();
check('Nur ein echtes true zählt: ein manipulierter Wert ("true" als Text) gibt keinen VIP-Status',frames(m).length===0);
m.unmount();
// ===== Cloud: Supabase-Spalte is_vip =====
MOCK.reset();MOCK.users['v@test.de']={id:'v1',password:'pw12345'};MOCK.session={user:{id:'v1',email:'v@test.de'}};MOCK.db.profiles=[];
seed({},5000,0);m=mountEl(React.createElement(api.App));await aflush();await atick(1700);nav(m,'Profil');await aflush();
check('Eingeloggt: erster Sync legt die Zeile mit is_vip: false an',MOCK.db.profiles[0].is_vip===false);
const w0=writes().length;
await aclick(m.c.querySelector('[data-vip-toggle]'));await atick(120);
const up=writes().slice(w0);
check('VIP-Wechsel wird SOFORT (nicht erst nach 1,5 s) per update(...).eq("id") in die Spalte is_vip geschrieben',up.length===1&&up[0].op==='update'&&up[0].body.is_vip===true&&up[0].body.save_data.vip===true&&MOCK.db.profiles[0].is_vip===true);
await aclick(m.c.querySelector('[data-vip-toggle]'));await atick(120);
check('Deaktivieren schreibt is_vip: false',MOCK.db.profiles[0].is_vip===false&&writes().length===w0+2);
await aclick(m.c.querySelector('[data-vip-toggle]'));await atick(120);m.unmount();
// Neues Gerät: Server entscheidet
LS.clear();m=mountEl(React.createElement(api.App));await aflush();await atick(100);await aflush();
check('Neues Gerät: is_vip aus der Cloud schaltet VIP automatisch ein (Rahmen und Badge)',frames(m).length===1&&!!m.c.querySelector('[data-vip-badge]')&&svd().vip===true);
m.unmount();
MOCK.db.profiles[0].is_vip=false;seed({vip:true},9000,9000);MOCK.db.profiles[0].save_data={...MOCK.db.profiles[0].save_data,savedAt:9000};
m=mountEl(React.createElement(api.App));await aflush();await atick(100);
check('Der Server hat Vorrang: steht in der Cloud is_vip = false, wird ein lokales VIP zurückgenommen',frames(m).length===0&&svd().vip===false);
m.unmount();
// Gast mit VIP loggt sich ein, Cloud leer: VIP wird hochgeladen
MOCK.reset();MOCK.users['n@test.de']={id:'n1',password:'pw12345'};seed({vip:true},7000,0);
m=mountEl(React.createElement(api.App));await aflush();nav(m,'Profil');await aflush();await aclick($bb(m.c,'Einloggen'));
const setV=(el,v)=>{const d=Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype,'value');d.set.call(el,v);act(()=>{el.dispatchEvent(new window.Event('input',{bubbles:true}))})};
setV(m.c.querySelector('#auth-email'),'n@test.de');setV(m.c.querySelector('#auth-pw'),'pw12345');await aclick(m.c.querySelector('[data-auth-submit]'));await atick(1700);
check('Gast mit Test-VIP registriert sich: leere Cloud bekommt is_vip: true mit hochgeladen',MOCK.db.profiles[0]&&MOCK.db.profiles[0].is_vip===true);
m.unmount();
// ===== Leaderboard =====
MOCK.reset();MOCK.db.profiles=[mkP(1,2400,'Master',20,7,true),mkP(2,1900,'Diamond 4',12,5,false),mkP(3,1700,'Platinum 2',9,3,true),mkP(4,1500,'Gold 1',6,2,false),mkP(5,1300,'Gold 4',5,1,false),mkP(6,900,'Silver 2',3,4,false)];
seed({});m=mountEl(React.createElement(api.App));await aflush();nav(m,'Leaderboard');await aflush();
const rows=[...m.c.querySelectorAll('[data-live-row]')];
check('Leaderboard: VIP-Spieler tragen die kleine goldene Krone neben dem Namen (Spieler1 und Spieler3), alle anderen nicht',rows.length===6&&rows.map(r=>!!r.querySelector('[data-vip-badge="compact"]')).join()==='true,false,true,false,false,false'&&rows[0].querySelector('[data-vip-badge]').textContent==='👑');
check('Leaderboard: die Icons der VIPs haben den goldenen Rahmen, die anderen den Standard-Rahmen',rows[0].querySelector('[data-vip-frame]')&&rows[2].querySelector('[data-vip-frame]')&&!rows[1].querySelector('[data-vip-frame]'));
check('Leaderboard-Query fragt is_vip mit ab',MOCK.calls.filter(c=>c.op==='select').pop().cols==='id, username, rank_tier, lp, account_level, summoner_icon, is_vip, ranked_played, ranked_wins, ranked_losses, placement_played, placement_wins');
m.unmount();
MOCK.opts.failSelect=true;seed({vip:true});m=mountEl(React.createElement(api.App));await aflush();nav(m,'Leaderboard');await aflush();
check('Fallback-Rangliste: die eigene Zeile zeigt bei VIP die Krone',!!m.c.querySelector('[data-live-error]')&&!!m.c.querySelector('[data-vip-badge="compact"]'));
click([...m.c.querySelectorAll('button')].find(b=>/^Freunde$/.test(b.textContent.trim())));
check('Freunde-Rangliste: die eigene Zeile zeigt bei VIP die Krone',!!m.c.querySelector('[data-vip-badge="compact"]'));
m.unmount();
// ===== Fehlende Spalte is_vip =====
MOCK.reset();MOCK.opts.noVipCol=true;MOCK.db.profiles=[mkP(9,500,'Bronze 1',2,3,false)];seed({});
m=mountEl(React.createElement(api.App));await aflush();nav(m,'Leaderboard');await aflush();
const sel=MOCK.calls.filter(c=>c.op==='select');
check('Ohne Spalte is_vip: die Rangliste versucht es mit is_vip, bekommt den Fehler und wiederholt OHNE die Spalte (kein Rückfall auf Beispielspieler)',sel.length>=2&&/is_vip/.test(sel[0].cols)&&sel[1].cols==='id, username, rank_tier, lp, account_level, summoner_icon, ranked_played, ranked_wins, ranked_losses, placement_played, placement_wins'&&!m.c.querySelector('[data-live-error]')&&m.c.querySelectorAll('[data-live-row]').length===1);
m.unmount();
MOCK.users['w@test.de']={id:'w1',password:'pw12345'};MOCK.session={user:{id:'w1',email:'w@test.de'}};
seed({},5000,0);m=mountEl(React.createElement(api.App));await aflush();await atick(1700);nav(m,'Profil');await aflush();
await aclick(m.c.querySelector('[data-vip-toggle]'));await atick(150);
const wrow=MOCK.db.profiles.find(p=>p.id==='w1');
check('Ohne Spalte is_vip: der Sync schlägt NICHT fehl (Rest wird gesichert), VIP gilt lokal, Hinweis in der Cloud-Karte',!!wrow&&!('is_vip' in wrow)&&wrow.save_data.vip===true&&frames(m).length===1&&m.c.querySelector('[data-cloud]').getAttribute('data-cloud')==='synced'&&/Spalte is_vip/.test(m.c.querySelector('[data-cloud]').textContent));
m.unmount();
console.log(res.every(Boolean)?'\nALLE TESTS BESTANDEN':'\nTESTS FEHLGESCHLAGEN: '+res.filter(x=>!x).length);
})().catch(e=>{console.log('FEHLER Testlauf abgebrochen: '+(e&&e.stack||e));process.exit(1)});
