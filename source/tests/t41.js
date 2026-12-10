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
  if(q.op==='select'){if(o.failSelect)return{data:null,error:{message:'boom select'}};if(o.noVipCol&&/is_vip/.test(q.cols))return{data:null,error:{message:'column profiles.is_vip does not exist',code:'42703'}};if(o.noRankedCols){const c=['ranked_played','ranked_wins','ranked_losses'].find(c=>q.cols.includes(c));if(c)return{data:null,error:{message:'column profiles.'+c+' does not exist',code:'42703'}};}if(o.noPlacementCols){const c=['placement_played','placement_wins'].find(c=>q.cols.includes(c));if(c)return{data:null,error:{message:'column profiles.'+c+' does not exist',code:'42703'}};}let r=rows.filter(x=>q.f.every(([k,v])=>x[k]===v));if(q.order)r=[...r].sort((a,b)=>q.order[1].ascending===false?b[q.order[0]]-a[q.order[0]]:a[q.order[0]]-b[q.order[0]]);if(q.limit)r=r.slice(0,q.limit);r=cl(r);if(o.noVipCol&&q.cols==='*')r.forEach(x=>{delete x.is_vip});if(o.noPlacementCols&&q.cols==='*')r.forEach(x=>{delete x.placement_played;delete x.placement_wins});if(o.noRankedCols&&q.cols==='*')r.forEach(x=>{delete x.ranked_played;delete x.ranked_wins;delete x.ranked_losses});return q.single?{data:r[0]||null,error:null}:{data:r,error:null};}
  if(o.failWrites>0){o.failWrites--;return{data:null,error:{message:'Failed to fetch'}};}
  if(o.noPlacementCols&&q.body){const c=['placement_played','placement_wins'].find(c=>c in q.body);if(c)return{data:null,error:{message:"Could not find the '"+c+"' column of 'profiles' in the schema cache",code:'PGRST204'}};}
  if(o.noRankedCols&&q.body){const c=['ranked_played','ranked_wins','ranked_losses'].find(c=>c in q.body);if(c)return{data:null,error:{message:"Could not find the '"+c+"' column of 'profiles' in the schema cache",code:'PGRST204'}};}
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
global.__KEEP_BOARD=true;
const SRCX=fs.readFileSync(process.argv[2],'utf8');
const aflush=async()=>{await act(async()=>{for(let i=0;i<40;i++)await Promise.resolve();});};
const atick=async ms=>{await act(async()=>{clock.tick(ms);for(let i=0;i<40;i++)await Promise.resolve();});};
const $bb=(root,t)=>[...root.querySelectorAll('button')].find(b=>b.textContent.includes(t));
const base=(o={})=>({rank:{step:0,lp:0},history:[],hearts:3,profile:{name:'Neuling',role:'Midlane',champion:'Lux',status:'online',note:'',startStep:0,hiddenMmr:50,winStreak:0,icon:29},mastery:{},xp:0,vip:true,placement:{played:0,wins:0,done:false},...o});
const seed=o=>{LS.clear();LS.setItem('braingap.v2',JSON.stringify(base(o)))};
const svd=()=>JSON.parse(LS.getItem('braingap.v2'));
const nav=(m,name)=>click([...m.c.querySelectorAll('nav button')].find(b=>b.textContent.includes(name)));
const tab=(m,k)=>click(m.c.querySelector(`[data-endtab="${k}"]`));
const setV=(el,v)=>{const d=Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype,'value');d.set.call(el,v);act(()=>{el.dispatchEvent(new window.Event('input',{bubbles:true}))})};
const dailyBtn=m=>[...m.c.querySelectorAll('button')].find(b=>b.textContent.includes('Daily Run')&&!b.getAttribute('aria-label'));
// Ranked-Quiz mit Ausgang; liefert die Schwierigkeit des ersten Szenarios
const quiz=(m,okAll)=>{click([...m.c.querySelectorAll('button')].find(b=>b.textContent.includes('Ranked Match')&&!b.getAttribute('aria-label')));const d=m.c.querySelector('[role="dialog"]');const hint=d.textContent;click($bb(d,'Makro-Quiz'));click([...d.querySelectorAll('button')].find(b=>b.textContent.trim()==='Start'));
 let diff=null;for(let i=0;i<5;i++){const sc=api.RUNS.find(x=>m.c.textContent.includes(x.context));if(i===0)diff=sc.difficulty;const idx=sc.options.findIndex(o=>okAll?o.lpChange>0:o.lpChange<0);click([...m.c.querySelectorAll('button[data-silent]')][idx]);const nx=m.c.querySelector('[data-feedback-next]');if(nx)click(nx);const lv=m.c.querySelector('[aria-label="Level-Up"] button');if(lv)click(lv)}
 return {diff,hint,done:!!m.c.querySelector('[data-endscreen]')}};
const home=m=>{const c=m.c.querySelector('[data-ceremony-close]');if(c)click(c);const h=m.c.querySelector('[data-end-home]');if(h)click(h)};
(async()=>{
// ===== A) Regeln =====
const rn=s=>api.rankName(s);
check('Einstufung nach Siegen: 0 → Iron 1, 1 → Bronze 2, 2 → Silver 4, 3 → Gold 4 (jeweils 0 LP)',[0,1,2,3].map(w=>rn(api.placementRank(w).step)+':'+api.placementRank(w).lp).join()==='Iron 1:0,Bronze 2:0,Silver 4:0,Gold 4:0'&&api.PLACEMENT_GAMES===3);
check('Placement-Schwierigkeit passt sich an: Start Silber (8), Sieg → Gold (12), Niederlage → Bronze (4), 2 Siege → Platin (16), begrenzt 0 bis 16',api.placementStep({played:0,wins:0})===8&&api.placementStep({played:1,wins:1})===12&&api.placementStep({played:1,wins:0})===4&&api.placementStep({played:2,wins:2})===16&&api.placementStep({played:3,wins:0})===0&&api.placementStep({played:2,wins:1})===8);
const sp=(p,ctx)=>JSON.stringify(api.sanitizePlacement(p,ctx));
check('Migration: Altstände mit Rang, LP, Start-Rang, Ranked-Spielen, Historie oder Matchzahl gelten als eingestuft und behalten ihren Rang',[{rank:{step:5,lp:0}},{rank:{step:0,lp:40}},{profile:{startStep:7},rank:{step:0,lp:0}},{d:{ranked:{wins:1,losses:0}}},{d:{history:[{lp:-14}]}},{d:{matchCount:2}}].every(c=>JSON.parse(sp(undefined,{d:c.d||{},rank:c.rank||{step:0,lp:0},profile:c.profile||{}})).done===true));
check('Migration: ein leerer Altstand (Rang 0, 0 LP, nichts gespielt) ist ein neuer Spieler und startet Unranked',sp(undefined,{d:{},rank:{step:0,lp:0},profile:{startStep:0}})==='{"played":0,"wins":0,"done":false}');
check('Bereinigung: Platzierungsdaten werden begrenzt (max. 3 Spiele, Siege ≤ Spiele, 3 Spiele = eingestuft, Text/negativ = 0)',sp({played:7,wins:9,done:false},{})==='{"played":3,"wins":3,"done":true}'&&sp({played:'x',wins:-2,done:false},{})==='{"played":0,"wins":0,"done":false}'&&sp({played:1,wins:5},{})==='{"played":1,"wins":1,"done":false}'&&sp({played:0,wins:0,done:true},{})==='{"played":0,"wins":0,"done":true}');
check('Unranked-Wappen: eigener SVG (gestrichelt, "?"), Tier-Erkennung "Unranked" und "unranked 2/3"',api.emblemKey('Unranked')==='unranked'&&(()=>{const r=document.createElement('div');document.body.appendChild(r);const root=createRoot(r);act(()=>root.render(React.createElement(api.RankEmblem,{tier:'Unranked',size:56})));const ok=!!r.querySelector('[data-emblem="unranked"] [data-emblem-unranked] polygon[stroke-dasharray]')&&/\?/.test(r.textContent)&&!r.querySelector('img');act(()=>root.unmount());return ok})());
// ===== B) Onboarding: keine Rangwahl, Start als Unranked =====
MOCK.reset();LS.clear();let m=mountEl(React.createElement(api.App));await aflush();
check('Onboarding: die manuelle Rangauswahl (Iron bis Challenger) ist komplett entfernt (kein Liga-/Division-Dropdown, kein "Aktueller Rang")',!m.c.querySelector('select[aria-label="Liga"]')&&!m.c.querySelector('select[aria-label="Division"]')&&!/Aktueller Rang/.test(m.txt())&&!m.c.querySelector('select option[value="9"]'));
check('Onboarding ohne Spoiler: "Du startest als Unranked. Bestreite deine 3 Platzierungsspiele, um dein Können zu beweisen und deinen geheimen Startrang zu enthüllen!" und keine Rang-zu-Siegen-Zuordnung',!!m.c.querySelector('[data-onboarding-unranked]')&&m.c.querySelector('[data-onboarding-text]').textContent.includes('Du startest als Unranked. Bestreite deine 3 Platzierungsspiele, um dein Können zu beweisen und deinen geheimen Startrang zu enthüllen!')&&!/Gold|Silver|Silber|Bronze|Iron|Siege =|3 Siege|2 =|1 =/.test(m.c.querySelector('[data-onboarding-unranked]').textContent)&&!!m.c.querySelector('[data-onboarding-unranked] [data-emblem="unranked"]'));
setV(m.c.querySelector('#acc'),'Frischling');click($bb(m.c,'Account erstellen'));await aflush();
check('Neuer Account: Dashboard zeigt "Unranked", das Unranked-Wappen und "Platzierungsspiele: 0 / 3 abgeschlossen", keinen LP-Balken',!!m.c.querySelector('[data-placement-card]')&&m.c.querySelector('[data-placement-status]').textContent==='Platzierungsspiele: 0 / 3 abgeschlossen'&&/Unranked/.test(m.txt())&&!!m.c.querySelector('[data-emblem="unranked"]')&&!m.c.querySelector('[role="progressbar"][aria-valuenow][aria-valuemax="100"].h-3')&&!/\/ 100 LP/.test(m.txt())&&m.c.querySelector('[data-dash-sub]').textContent==='0 / 3 Spiele');
check('Gespeichert: Rang 0/0, Platzierung {0, 0, nicht eingestuft}, Mmr 50',(s=>s.placement.played===0&&s.placement.wins===0&&s.placement.done===false&&s.rank.step===0&&s.rank.lp===0&&s.profile.hiddenMmr===50)(svd()));
check('Pips: drei offene Kreise',m.c.querySelectorAll('[data-pip="open"]').length===3);
nav(m,'Profil');await aflush();
check('Profil: "Unranked (0/3)" statt einer festen Liga, dazu "Platzierungsspiele: 0 / 3 abgeschlossen" und das Unranked-Wappen groß',m.c.querySelector('[data-profile-rank]').textContent==='Unranked (0/3)'&&m.c.querySelector('[data-profile-header] [data-placement-status]').textContent==='Platzierungsspiele: 0 / 3 abgeschlossen'&&m.c.querySelectorAll('[data-profile-header] [data-emblem="unranked"]').length===2);
m.unmount();
// ===== C) Ranked-Setup ohne Rangwahl =====
MOCK.reset();seed({});m=mountEl(React.createElement(api.App));await aflush();
click([...m.c.querySelectorAll('button')].find(b=>b.textContent.includes('Ranked Match')&&!b.getAttribute('aria-label')));
let d=m.c.querySelector('[role="dialog"]');
check('Ranked-Setup: keine Liga-Auswahl (kein Select, keine Iron-bis-Challenger-Chips), nur Weg und Rolle; Hinweis "Platzierungsspiel 1 von 3 … keine LP"',!d.querySelector('select')&&!/Eisen|Bronze|Silber|Gold|Platin|Smaragd|Diamant|Master\+/.test([...d.querySelectorAll('button')].map(b=>b.textContent).join(' ').replace(/Silber-Szen/,''))&&/Platzierungsspiel 1 von 3/.test(d.textContent)&&/keine LP/.test(d.textContent));
m.unmount();
// ===== D) Vollständiger Platzierungsablauf =====
const flow=async(results,label)=>{
 MOCK.reset();seed({});const mm=mountEl(React.createElement(api.App));await aflush();const diffs=[];let last=null;
 for(let i=0;i<3;i++){const r=quiz(mm,results[i]);diffs.push(r.diff);last=r;
  if(i<2){
   check(label+' · Spiel '+(i+1)+': Ergebnis ohne LP, Platzierung '+(i+1)+'/3, Scoreboard-Zeile "Platzierungsspiel '+(i+1)+' von 3"',r.done&&!mm.c.querySelector('[data-placement-ceremony]')&&mm.c.querySelector('[data-sb-lp]').textContent===`Platzierungsspiel ${i+1} von 3`&&svd().placement.played===i+1&&svd().placement.done===false&&svd().rank.step===0&&svd().rank.lp===0);
   home(mm);
  }}
 return {mm,diffs,last}};
let F=await flow([true,true,true],'3 Siege');
let mm=F.mm;
check('Schwierigkeit passt sich an: Spiel 1 Silber, nach Sieg Gold, nach 2 Siegen Platin',JSON.stringify(F.diffs)==='["Silber","Gold","Platin"]',JSON.stringify(F.diffs));
let cer=mm.c.querySelector('[data-placement-ceremony]');
check('3. Spiel: feierliche Einstufung als Modal ("EINSTUFUNG ABGESCHLOSSEN", großes Wappen, Rang "Gold 4", Bilanz 3 Siege, Hinweis aufs LP-System)',!!cer&&/EINSTUFUNG ABGESCHLOSSEN/.test(cer.textContent)&&cer.querySelector('[data-ceremony-rank]').textContent==='Gold 4'&&/3 Siege, 0 Niederlagen/.test(cer.textContent)&&/normale LP-System/.test(cer.textContent)&&!!cer.querySelector('[data-emblem="gold"]')&&cer.querySelectorAll('[data-pip="win"]').length===3&&/Perfekte Bilanz/.test(cer.textContent));
check('Gespeichert nach 3 Siegen: Gold 4 mit 0 LP, eingestuft, Hidden MMR 1250 (Rang × 100 + 50)',(s=>s.rank.step===12&&s.rank.lp===0&&s.placement.done===true&&s.placement.played===3&&s.placement.wins===3&&s.profile.hiddenMmr===1250)(svd()));
click(cer.querySelector('[data-ceremony-close]'));
check('Nach der Zeremonie zeigt das Scoreboard "Eingestuft: Gold 4"',!mm.c.querySelector('[data-placement-ceremony]')&&mm.c.querySelector('[data-sb-lp]').textContent==='Eingestuft: Gold 4');
tab(mm,'result');
check('Ergebnis-Tab: Gold-4-Wappen, "Eingestuft", Status "Eingestuft: Gold 4", 3 Siege und 0 Niederlagen',/Eingestuft: Gold 4/.test(mm.txt())&&!!mm.c.querySelector('[data-endview="result"] [data-emblem="gold"]')&&/3 Siege · 0 Niederlagen/.test(mm.txt()));
tab(mm,'board');home(mm);
check('Dashboard nach der Einstufung: "Gold 4", normaler LP-Balken, keine Platzierungskarte mehr',/Gold 4/.test(mm.txt())&&/0 \/ 100 LP/.test(mm.txt())&&!mm.c.querySelector('[data-placement-card]'));
nav(mm,'Profil');
check('Profil nach der Einstufung: "Gold 4 · 0 LP" statt Unranked',mm.c.querySelector('[data-profile-rank]').textContent==='Gold 4 · 0 LP'&&!mm.c.querySelector('[data-profile-header] [data-placement-status]'));
nav(mm,'Home');
const r4=quiz(mm,true);
check('Danach gilt das normale LP-System: ein Sieg bringt LP (Gold 4, LP > 0, MMR-Änderung), kein Platzierungsmodus mehr',r4.done&&!/Platzierungsspiel/.test(r4.hint)&&svd().rank.lp>0&&svd().rank.step>=12&&!mm.c.querySelector('[data-placement-ceremony]')&&/LP/.test(mm.c.querySelector('[data-sb-lp]').textContent)&&!/Platzierung/.test(mm.c.querySelector('[data-sb-lp]').textContent));
home(mm);mm.unmount();
// weitere Ausgänge
for(const [res,exp,name,step] of [[[true,true,false],'Silver 4','2 Siege',8],[[true,false,false],'Bronze 2','1 Sieg',6],[[false,false,false],'Iron 1','0 Siege',3],[[false,true,true],'Silver 4','2 Siege (L-W-W)',8]]){
 const G=await flow(res,name);const c=G.mm.c.querySelector('[data-placement-ceremony]');
 check(name+': Einstufung '+exp+' (Rang, 0 LP, Zeremonie, MMR '+(step*100+50)+', eingestuft)',!!c&&c.querySelector('[data-ceremony-rank]').textContent===exp&&svd().rank.step===step&&svd().rank.lp===0&&svd().placement.done===true&&svd().profile.hiddenMmr===step*100+50,c&&c.querySelector('[data-ceremony-rank]').textContent);
 if(name==='0 Siege')check('0 Siege: Zeremonie ohne Konfetti-Übertreibung, ermutigender Text, Iron-Wappen',/Der Start war schwer/.test(c.textContent)&&!!c.querySelector('[data-emblem="iron"]'));
 G.mm.unmount();}
// ===== E) Daily und Mastery bei Unranked =====
MOCK.reset();seed({});mm=mountEl(React.createElement(api.App));await aflush();
click(dailyBtn(mm));for(let i=0;i<10&&!mm.c.querySelector('[data-endscreen]');i++){const o=mm.c.querySelector('button[data-silent]');if(o)click(o);const nx=mm.c.querySelector('[data-feedback-next]');if(nx)click(nx);const lv=mm.c.querySelector('[aria-label="Level-Up"] button');if(lv)click(lv)}
const s1=svd();
check('Daily Run bei Unranked: keine LP und kein MMR, zählt nicht für die Platzierung ("Daily zählt nach der Einstufung")',!!mm.c.querySelector('[data-endscreen]')&&s1.rank.step===0&&s1.rank.lp===0&&s1.placement.played===0&&s1.profile.hiddenMmr===50&&mm.c.querySelector('[data-sb-lp]').textContent==='Daily zählt nach der Einstufung');
mm.unmount();
// ===== F) Eingestufte Bestandsspieler =====
MOCK.reset();LS.clear();LS.setItem('braingap.v2',JSON.stringify({rank:{step:12,lp:30},history:[],hearts:3,profile:{name:'Alt',role:'Midlane',champion:'Lux',status:'online',note:'',startStep:12,hiddenMmr:1250,winStreak:0,icon:29},mastery:{},xp:0,vip:true}));
mm=mountEl(React.createElement(api.App));await aflush();
check('Bestandsspieler (Gold 4, 30 LP, ohne Platzierungsdaten): gelten als eingestuft, behalten ihren Rang, keine Platzierungskarte',/Gold 4/.test(mm.txt())&&/30 \/ 100 LP/.test(mm.txt())&&!mm.c.querySelector('[data-placement-card]')&&svd().placement.done===true);
const rb=quiz(mm,true);
check('Bestandsspieler spielen Ranked sofort mit LP (kein Platzierungsmodus)',rb.done&&!/Platzierungsspiel/.test(rb.hint)&&svd().rank.lp>30&&svd().placement.done===true&&svd().placement.played===0);
mm.unmount();
LS.clear();LS.setItem('braingap.v2',JSON.stringify({rank:{step:0,lp:0},history:[{champion:'Jax',role:'Toplane',lp:-14,mp:0,ts:1}],hearts:3,profile:{name:'Hist',role:'Midlane',champion:'Lux',status:'online',note:'',startStep:0,hiddenMmr:50,winStreak:0,icon:29},mastery:{},xp:0}));
mm=mountEl(React.createElement(api.App));await aflush();
check('Altstand mit Historie (auch bei Iron 4, 0 LP): gilt als eingestuft',svd().placement.done===true&&!mm.c.querySelector('[data-placement-card]'));mm.unmount();
LS.clear();LS.setItem('braingap.v2',JSON.stringify({rank:{step:0,lp:0},history:[],hearts:3,profile:{name:'Leer',role:'Midlane',champion:'Lux',status:'online',note:'',startStep:0,hiddenMmr:50,winStreak:0,icon:29},mastery:{},xp:0}));
mm=mountEl(React.createElement(api.App));await aflush();
check('Altstand ohne jeden Fortschritt: startet Unranked mit den Platzierungsspielen',svd().placement.done===false&&!!mm.c.querySelector('[data-placement-card]'));mm.unmount();
// ===== G) Übungsmodus: freie Liga-Wahl bleibt =====
MOCK.reset();seed({});mm=mountEl(React.createElement(api.App));await aflush();
click([...mm.c.querySelectorAll('button')].find(b=>/Übung|Practice/.test(b.textContent)&&!b.getAttribute('aria-label')));
d=mm.c.querySelector('[role="dialog"]');
check('Übungsmodus: die freie Auswahl der Schwierigkeit (Eisen bis Master+) bleibt erhalten, auch für Unranked',!!d&&/Schwierigkeit/.test(d.textContent)&&['Eisen','Bronze','Silber','Gold','Platin','Smaragd','Diamant','Master+'].every(l=>[...d.querySelectorAll('button')].some(b=>b.textContent.trim()===l)));
click([...d.querySelectorAll('button')].find(b=>b.textContent.trim()==='Gold'));
check('Übungsmodus: Auswahl wirkt (Szenarien-Zähler), Start möglich, zählt nicht für Platzierung',/Szenari/.test(d.textContent)&&!d.querySelector('button[disabled]'));
mm.unmount();
console.log(res.every(Boolean)?'\nALLE TESTS BESTANDEN':'\nTESTS FEHLGESCHLAGEN: '+res.filter(x=>!x).length);
})().catch(e=>{console.log('FEHLER Testlauf abgebrochen: '+(e&&e.stack||e));process.exit(1)});
