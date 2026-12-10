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
global.__KEEP_BOARD=true;
const aflush=async()=>{await act(async()=>{for(let i=0;i<40;i++)await Promise.resolve();});};
const atick=async ms=>{await act(async()=>{clock.tick(ms);for(let i=0;i<40;i++)await Promise.resolve();});};
const $bb=(root,t)=>[...root.querySelectorAll('button')].find(b=>b.textContent.includes(t));
const base=(o={})=>({rank:{step:0,lp:0},history:[],hearts:3,profile:{name:'Neuling',role:'Midlane',champion:'Lux',status:'online',note:'',startStep:0,hiddenMmr:50,winStreak:0,icon:29},mastery:{},xp:0,vip:true,placement:{played:0,wins:0,done:false},...o});
const seed=o=>{LS.clear();LS.setItem('braingap.v2',JSON.stringify(base(o)))};
const svd=()=>JSON.parse(LS.getItem('braingap.v2'));
const nav=(m,name)=>click([...m.c.querySelectorAll('nav button')].find(b=>b.textContent.includes(name)));
const mk=(n,lp,tier,lvl,icon,pl)=>({id:'p'+n,username:'Spieler'+n,rank_tier:tier,lp,account_level:lvl,summoner_icon:icon,is_vip:false,ranked_played:10,ranked_wins:5,ranked_losses:5,placement_played:pl?pl[0]:3,placement_wins:pl?pl[1]:2,save_data:null});
const quiz=(m,okAll)=>{click([...m.c.querySelectorAll('button')].find(b=>b.textContent.includes('Ranked Match')&&!b.getAttribute('aria-label')));const d=m.c.querySelector('[role="dialog"]');click($bb(d,'Makro-Quiz'));click([...d.querySelectorAll('button')].find(b=>b.textContent.trim()==='Start'));
 for(let i=0;i<5;i++){const sc=api.RUNS.find(x=>m.c.textContent.includes(x.context));const idx=sc.options.findIndex(o=>okAll?o.lpChange>0:o.lpChange<0);click([...m.c.querySelectorAll('button[data-silent]')][idx]);const nx=m.c.querySelector('[data-feedback-next]');if(nx)click(nx);const lv=m.c.querySelector('[aria-label="Level-Up"] button');if(lv)click(lv)}
 return !!m.c.querySelector('[data-endscreen]')};
const home=m=>{const c=m.c.querySelector('[data-ceremony-close]');if(c)click(c);const h=m.c.querySelector('[data-end-home]');if(h)click(h)};
(async()=>{
// ===== A) Live-Rangliste mit Unranked-Spielern =====
MOCK.reset();
MOCK.db.profiles=[mk(1,2150,'Diamond 4',12,7),mk(2,1230,'Gold 4',6,5),mk(3,0,'Unranked',1,4,[1,0]),mk(4,0,'Unranked',2,3,[2,2]),mk(5,500,'Bronze 1',3,2),mk(6,0,'Unranked',1,1,[2,1])];
seed({placement:{played:0,wins:0,done:true},rank:{step:12,lp:30}});
let m=mountEl(React.createElement(api.App));await aflush();nav(m,'Leaderboard');await aflush();
let rows=()=>[...m.c.querySelectorAll('[data-live-row]')];
const names=()=>rows().map(r=>r.querySelector('.truncate').textContent);
check('Live-Rangliste: Eingestufte stehen nach LP vorn, Unranked-Spieler dahinter und untereinander nach Siegen (Spieler4 2 Siege, Spieler6 1 Sieg, Spieler3 1 Sieg)',names().join()==='Spieler1,Spieler2,Spieler5,Spieler4,Spieler6,Spieler3'||names().join()==='Spieler1,Spieler2,Spieler5,Spieler4,Spieler3,Spieler6',names().join());
const u=rows().find(r=>/Spieler4/.test(r.textContent));
check('Unranked-Zeile ist passend markiert: Unranked-Wappen, "Unranked (2/3)", rechts "2 Siege" statt LP',!!u.querySelector('[data-emblem="unranked"]')&&/Unranked \(2\/3\)/.test(u.textContent)&&/2 Siege/.test(u.textContent)&&!/ LP/.test(u.textContent));
const rk=rows().find(r=>/Spieler2/.test(r.textContent));
check('Eingestufte Zeilen bleiben unverändert (Gold 4 · Lv. 6, 30 LP)',/Gold 4/.test(rk.textContent)&&/30 LP/.test(rk.textContent)&&!!rk.querySelector('[data-emblem="gold"]'));
click(u);let md=m.c.querySelector('[data-inspect]');
check('Inspektion eines Unranked-Spielers: "Unranked (2/3)", "Platzierungsspiele: 2 Siege, 0 Niederlagen" statt LP',!!md&&/Unranked \(2\/3\)/.test(md.textContent)&&/Platzierungsspiele: 2 Siege, 0 Niederlagen/.test(md.textContent)&&!!md.querySelector('[data-emblem="unranked"]')&&!/ LP/.test(md.querySelector('[data-inspect-rank]').textContent));
click(md.querySelector('[data-inspect-close]'));m.unmount();
// ===== B) Eigene Unranked-Zeile (eingeloggt) =====
MOCK.reset();MOCK.users['u@test.de']={id:'u1',password:'pw12345'};MOCK.session={user:{id:'u1',email:'u@test.de'}};
MOCK.db.profiles=[mk(1,2150,'Diamond 4',12,7),{...mk(9,0,'Unranked',1,29,[0,0]),id:'u1',username:'Neuling'}];
seed({placement:{played:1,wins:1,done:false}});m=mountEl(React.createElement(api.App));await aflush();await atick(100);nav(m,'Leaderboard');await aflush();
const me=rows().find(r=>/DU/.test(r.textContent));
check('Eigene Zeile (Unranked): Info "Du bist Unranked (1/3)", lokaler Stand "1 Sieg", Zeile steht unter den Eingestuften',!!me&&/Du bist Unranked \(1\/3\)/.test(m.c.querySelector('[data-live-info]').textContent)&&/1 Sieg/.test(me.textContent)&&/Unranked \(1\/3\)/.test(me.textContent)&&rows().indexOf(me)===1);
m.unmount();
// ===== C) Rückfall-Liste und Freunde =====
MOCK.reset();MOCK.opts.failSelect=true;seed({placement:{played:1,wins:1,done:false}});
m=mountEl(React.createElement(api.App));await aflush();nav(m,'Leaderboard');await aflush();
const lb=[...m.c.querySelectorAll('[data-lb-row]')];const mine=lb[lb.length-1];
check('Beispiel-Rangliste für Unranked: Titel "Platzierungsphase", Hinweis, eigene Zeile ganz unten mit "–", Unranked-Wappen und "1 Sieg"',/Platzierungsphase/.test(m.txt())&&/Du bist Unranked \(1\/3\)/.test(m.txt())&&/DU/.test(mine.textContent)&&/1 Sieg/.test(mine.textContent)&&!!mine.querySelector('.text-slate-400')&&mine.textContent.trim().startsWith('–')&&lb.length===20);
click(mine);md=m.c.querySelector('[data-inspect]');
check('Inspektion der eigenen Unranked-Zeile: "Unranked (1/3)" und "1 Sieg, 0 Niederlagen"',/Unranked \(1\/3\)/.test(md.textContent)&&/1 Sieg, 0 Niederlagen/.test(md.textContent));click(md.querySelector('[data-inspect-close]'));
click([...m.c.querySelectorAll('button')].find(b=>/^Freunde$/.test(b.textContent.trim())));
const fr=[...m.c.querySelectorAll('[data-lb-row]')],fme=fr.find(r=>/DU/.test(r.textContent));
check('Freunde-Rangliste: Unranked steht ganz unten, Zeile "Unranked (1/3)" mit Unranked-Wappen',fr.indexOf(fme)===fr.length-1&&/Unranked \(1\/3\)/.test(fme.textContent)&&!!fme.querySelector('[data-emblem="unranked"]')&&/Unranked \(1\/3\)/.test(m.txt()));
m.unmount();
// ===== D) Cloud-Sicherung =====
MOCK.reset();MOCK.users['c@test.de']={id:'c1',password:'pw12345'};MOCK.session={user:{id:'c1',email:'c@test.de'}};
seed({placement:{played:1,wins:1,done:false}});LS.setItem('braingap.savedAt','5000');
m=mountEl(React.createElement(api.App));await aflush();await atick(1700);
let row=MOCK.db.profiles[0];
check('Sync (Unranked): rank_tier "Unranked", lp 0, placement_played 1, placement_wins 1, Platzierung auch im Spielstand (save_data.placement)',!!row&&row.rank_tier==='Unranked'&&row.lp===0&&row.placement_played===1&&row.placement_wins===1&&row.save_data.placement.played===1&&row.save_data.placement.done===false);
check('Zwei weitere Platzierungsspiele (Sieg, Niederlage) → Einstufung Silver 4 wird in die Cloud geschrieben (rank_tier "Silver 4", lp 800, placement 3/2)',(()=>{quiz(m,true);home(m);quiz(m,false);return true})()&&(await atick(1700),true)&&(row=MOCK.db.profiles[0],row.rank_tier==='Silver 4'&&row.lp===800&&row.placement_played===3&&row.placement_wins===2&&row.save_data.placement.done===true&&row.save_data.rank.step===8),JSON.stringify([row.rank_tier,row.lp,row.placement_played,row.placement_wins]));
home(m);m.unmount();
// Neues Gerät: Spielstand aus save_data
LS.clear();m=mountEl(React.createElement(api.App));await aflush();await atick(100);await aflush();
check('Neues Gerät: Rang und Einstufung kommen aus der Cloud (Silver 4, eingestuft, 2 Siege)',svd().rank.step===8&&svd().placement.done===true&&svd().placement.wins===2);m.unmount();
// Nur Spalten (save_data fehlt): Rang aus Spalten übernehmen
MOCK.reset();MOCK.users['d@test.de']={id:'d1',password:'pw12345'};MOCK.session={user:{id:'d1',email:'d@test.de'}};MOCK.opts.noSaveCol=true;
MOCK.db.profiles=[{...mk(1,1250,'Gold 4',5,29,[3,3]),id:'d1',username:'Neuling'}];
seed({placement:{played:0,wins:0,done:false}});m=mountEl(React.createElement(api.App));await aflush();await atick(100);await aflush();
check('Ohne save_data-Spalte: ein bereits eingestufter Account (Gold 4, 50 LP) wird aus den Spalten übernommen, das neue Gerät ist nicht mehr Unranked',svd().rank.step===12&&svd().rank.lp===50&&svd().placement.done===true&&svd().placement.wins===3);m.unmount();
MOCK.reset();MOCK.users['e@test.de']={id:'e1',password:'pw12345'};MOCK.session={user:{id:'e1',email:'e@test.de'}};MOCK.opts.noSaveCol=true;
MOCK.db.profiles=[{...mk(1,0,'Unranked',1,29,[2,1]),id:'e1',username:'Neuling'}];
seed({placement:{played:0,wins:0,done:false}});m=mountEl(React.createElement(api.App));await aflush();await atick(100);await aflush();
check('Ohne save_data-Spalte: Platzierungsfortschritt aus den Spalten (2 Spiele, 1 Sieg) wird übernommen; Zähler schrumpfen nie',svd().placement.played===2&&svd().placement.wins===1&&svd().placement.done===false);m.unmount();
// Fehlende Platzierungsspalten
MOCK.reset();MOCK.users['f@test.de']={id:'f1',password:'pw12345'};MOCK.session={user:{id:'f1',email:'f@test.de'}};MOCK.opts.noPlacementCols=true;
seed({placement:{played:2,wins:1,done:false}});m=mountEl(React.createElement(api.App));await aflush();await atick(1700);nav(m,'Profil');await aflush();
const nr=MOCK.db.profiles[0];
check('Ohne placement_*-Spalten: Sync bricht nicht ab, Rest wird gesichert (Unranked, Platzierung im Spielstand), Hinweis in der Cloud-Karte',!!nr&&!('placement_played' in nr)&&!('placement_wins' in nr)&&nr.rank_tier==='Unranked'&&nr.save_data.placement.played===2&&m.c.querySelector('[data-cloud]').getAttribute('data-cloud')==='synced'&&/placement_played/.test(m.c.querySelector('[data-cloud]').textContent));
check('Lokal bleibt die Platzierung erhalten (Profil "Unranked (2/3)")',m.c.querySelector('[data-profile-rank]').textContent==='Unranked (2/3)');
MOCK.db.profiles.push({id:'x9',username:'Fremder',rank_tier:'Unranked',lp:0,account_level:1,summoner_icon:3,is_vip:false,ranked_played:0,ranked_wins:0,ranked_losses:0});
m.unmount();seed({placement:{played:0,wins:0,done:false}});MOCK.session=null;m=mountEl(React.createElement(api.App));await aflush();nav(m,'Leaderboard');await aflush();
check('Rangliste ohne placement_*-Spalten lädt trotzdem; Unranked wird am Text "Unranked" erkannt (ohne Zähler)',!m.c.querySelector('[data-live-error]')&&[...m.c.querySelectorAll('[data-live-row]')].some(r=>/Fremder/.test(r.textContent)&&/Unranked/.test(r.textContent)&&!/\(\d\/3\)/.test(r.textContent)));
m.unmount();
// ===== E) Ranked Match (Simulation) zählt als Platzierungsspiel =====
MOCK.reset();seed({});m=mountEl(React.createElement(api.App));await aflush();
click([...m.c.querySelectorAll('button')].find(b=>b.textContent.includes('Ranked Match')&&!b.getAttribute('aria-label')));let d=m.c.querySelector('[role="dialog"]');click($bb(d,'Match-Simulation'));click([...d.querySelectorAll('button')].find(b=>b.textContent.trim()==='Mid'));click([...d.querySelectorAll('button')].find(b=>b.textContent.trim()==='Start'));click($bb(m.c,'Annehmen'));click($bb(m.c,'Bestätigen: Lux'));toPlan(m);
const planBtn=[...m.c.querySelectorAll('button')].filter(b=>!b.disabled&&b.textContent.length>25&&!/Phase 1 starten|Zurück|Weiter/.test(b.textContent))[0];if(planBtn)click(planBtn);click($bb(m.c,'Phase 1 starten'));
const curMv=()=>{const all=Object.values(api.DYN).filter(s=>s.mv2);for(let i=all.length-1;i>=0;i--)if(m.c.textContent.includes(all[i].context))return all[i];return null};
for(let i=0;i<5;i++){const sc=curMv();const idx=sc.options.findIndex(o=>o.lpChange>0);click([...m.c.querySelectorAll('button[data-silent]')][idx]);const nx=m.c.querySelector('[data-feedback-next]');if(nx)click(nx)}
check('Ranked Match (5 Phasen) als Platzierungsspiel: Sieg gezählt (1/3, 1 Sieg), keine LP, Scoreboard-Zeile "Platzierungsspiel 1 von 3"',!!m.c.querySelector('[data-scoreboard]')&&svd().placement.played===1&&svd().placement.wins===1&&svd().rank.lp===0&&m.c.querySelector('[data-sb-lp]').textContent==='Platzierungsspiel 1 von 3'&&svd().ranked.played===1);
check('Verlauf: Eintrag "Platzierung 1/3" statt LP (Sieg, nicht als Mastery-Eintrag)',(h=>h.placement==='1/3'&&h.win===true&&h.lp===0)(svd().history[0]));
home(m);nav(m,'Profil');await aflush();
check('Profil-Verlauf zeigt "Platzierung 1/3" mit grünem Haken',/Platzierung 1\/3/.test(m.c.querySelector('[data-history]').textContent)&&!!m.c.querySelector('[data-history-row] [aria-label="Sieg"]'));
m.unmount();
console.log(res.every(Boolean)?'\nALLE TESTS BESTANDEN':'\nTESTS FEHLGESCHLAGEN: '+res.filter(x=>!x).length);
})().catch(e=>{console.log('FEHLER Testlauf abgebrochen: '+(e&&e.stack||e));process.exit(1)});
