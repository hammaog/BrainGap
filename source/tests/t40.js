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
  if(q.op==='select'){if(o.failSelect)return{data:null,error:{message:'boom select'}};if(o.noVipCol&&/is_vip/.test(q.cols))return{data:null,error:{message:'column profiles.is_vip does not exist',code:'42703'}};if(o.noRankedCols){const c=['ranked_played','ranked_wins','ranked_losses'].find(c=>q.cols.includes(c));if(c)return{data:null,error:{message:'column profiles.'+c+' does not exist',code:'42703'}};}let r=rows.filter(x=>q.f.every(([k,v])=>x[k]===v));if(q.order)r=[...r].sort((a,b)=>q.order[1].ascending===false?b[q.order[0]]-a[q.order[0]]:a[q.order[0]]-b[q.order[0]]);if(q.limit)r=r.slice(0,q.limit);r=cl(r);if(o.noVipCol&&q.cols==='*')r.forEach(x=>{delete x.is_vip});if(o.noRankedCols&&q.cols==='*')r.forEach(x=>{delete x.ranked_played;delete x.ranked_wins;delete x.ranked_losses});return q.single?{data:r[0]||null,error:null}:{data:r,error:null};}
  if(o.failWrites>0){o.failWrites--;return{data:null,error:{message:'Failed to fetch'}};}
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
const aflush=async()=>{await act(async()=>{for(let i=0;i<40;i++)await Promise.resolve();});};
const GOLDSV=(o={})=>({rank:{step:12,lp:30},history:[],hearts:3,profile:{name:'Tester',role:'Midlane',champion:'Lux',status:'online',note:'',startStep:12,hiddenMmr:1250,winStreak:0,icon:29},mastery:{},xp:0,...o});
const seed=(o)=>{LS.clear();LS.setItem('braingap.v2',JSON.stringify(GOLDSV(o)))};
const nav=(m,name)=>click([...m.c.querySelectorAll('nav button')].find(b=>b.textContent.includes(name)));
const mkP=(n,lp,tier,lvl,icon,vip,rk)=>({id:'p'+n,username:'Spieler'+n,rank_tier:tier,lp,account_level:lvl,summoner_icon:icon,is_vip:!!vip,...(rk?{ranked_played:rk[0]+rk[1],ranked_wins:rk[0],ranked_losses:rk[1]}:{})});
const modal=m=>m.c.querySelector('[data-inspect]');
const key=(el,k)=>act(()=>{el.dispatchEvent(new window.KeyboardEvent('keydown',{key:k,bubbles:true}))});
(async()=>{
MOCK.reset();
MOCK.db.profiles=[mkP(1,2150,'Diamond 4',12,7,true,[120,60]),mkP(2,1230,'Gold 4',6,5,false,[30,30]),mkP(3,900,'Silver 2',3,4,false,null),mkP(4,500,'Bronze 1',2,3,false,[5,15])];
seed({ranked:{played:10,wins:7,losses:3},vip:false});
let m=mountEl(React.createElement(api.App));await aflush();nav(m,'Leaderboard');await aflush();
const rows=()=>[...m.c.querySelectorAll('[data-live-row]')];
check('Live-Rangliste: alle Zeilen sind klickbar (role=button, tabIndex 0, Zeiger-Cursor)',rows().length===4&&rows().every(r=>r.getAttribute('role')==='button'&&r.tabIndex===0&&/cursor-pointer/.test(r.className)));
click(rows()[0]);
let md=modal(m);
check('Klick öffnet das Inspektions-Modal: Dialog mit Spielername, Beschwörer-Icon, aktuellem Rang und LP',!!md&&md.getAttribute('role')==='dialog'&&md.getAttribute('aria-modal')==='true'&&/Spieler1/.test(md.getAttribute('aria-label'))&&md.querySelector('[data-inspect-name]').textContent==='Spieler1'&&!!md.querySelector('img[src$="/profileicon/7.png"]')&&/Diamond 4/.test(md.querySelector('[data-inspect-rank]').textContent)&&/50 LP/.test(md.querySelector('[data-inspect-rank]').textContent));
check('VIP-Spieler: goldene Krone neben dem Namen und goldener Icon-Rahmen im Modal',!!md.querySelector('[data-vip-badge]')&&!!md.querySelector('[data-vip-frame]'));
check('Ranked-Statistik des Spielers: 180 gespielt, 120 Siege (grün), 60 Niederlagen (rot), Winrate 67 % mit Ring',md.querySelector('[data-rs="played"]').textContent==='180'&&md.querySelector('[data-rs="wins"]').textContent==='120'&&md.querySelector('[data-rs="losses"]').textContent==='60'&&md.querySelector('[data-rs="winrate"]').textContent==='67%'&&md.querySelector('[data-winrate-ring]').getAttribute('data-winrate-ring')==='67');
check('Das Modal hat einen Schließen-Button (X)',!!md.querySelector('[data-inspect-close]')&&md.querySelector('[data-inspect-close]').getAttribute('aria-label')==='Schließen'&&!!md.querySelector('[data-inspect-close] svg'));
click(md.querySelector('[data-inspect-close]'));
check('X schließt das Modal',!modal(m));
click(rows()[1]);md=modal(m);
check('Nicht-VIP: keine Krone, Standard-Rahmen; Gold 4 mit 30 LP; 60 Spiele, 50 % Winrate',md.querySelector('[data-inspect-name]').textContent==='Spieler2'&&!md.querySelector('[data-vip-badge]')&&!md.querySelector('[data-vip-frame]')&&/Gold 4/.test(md.textContent)&&/30 LP/.test(md.textContent)&&md.querySelector('[data-rs="winrate"]').textContent==='50%'&&md.querySelector('[data-rs="played"]').textContent==='60');
click(md.querySelector('div > div'));
check('Klick INS Modal schließt es nicht',!!modal(m));
key(document,'Escape');
check('Escape schließt das Modal',!modal(m));
click(rows()[3]);md=modal(m);click(md);
check('Klick auf den abgedunkelten Hintergrund schließt das Modal',!modal(m));
click(rows()[2]);md=modal(m);
check('Spieler ohne Statistik-Spalten: freundlicher Hinweis statt Zahlen, kein Absturz',!!md.querySelector('[data-inspect-nostats]')&&/noch keine Ranked-Statistiken/.test(md.textContent)&&!md.querySelector('[data-rs]'));
click(md.querySelector('[data-inspect-close]'));
act(()=>{rows()[0].dispatchEvent(new window.KeyboardEvent('keydown',{key:'Enter',bubbles:true}))});
check('Tastatur: Enter auf einer Zeile öffnet die Inspektion (Barrierefreiheit)',!!modal(m)&&modal(m).querySelector('[data-inspect-name]').textContent==='Spieler1');
key(document,'Escape');
act(()=>{rows()[1].dispatchEvent(new window.KeyboardEvent('keydown',{key:' ',bubbles:true}))});
check('Tastatur: Leertaste öffnet ebenfalls',!!modal(m));key(document,'Escape');
// Beispielspieler
const fill=[...m.c.querySelectorAll('[data-fill-row]')];
check('Platzhalter-Zeilen (weniger als 5 echte Spieler) sind ebenfalls klickbar',fill.length===16&&fill.every(r=>r.getAttribute('role')==='button'));
click(fill[0]);md=modal(m);const s1=md.querySelector('[data-rs="played"]').textContent+'/'+md.querySelector('[data-rs="wins"]').textContent;
check('Beispielspieler: Hinweis "Werte sind simuliert", Statistik wirkt plausibel (Winrate 44–63 %)',!!md.querySelector('[data-inspect-sample]')&&/simuliert/.test(md.textContent)&&(w=>w>=44&&w<=63)(parseInt(md.querySelector('[data-rs="winrate"]').textContent)));
click(md.querySelector('[data-inspect-close]'));click(fill[0]);
check('Simulierte Werte sind stabil (gleicher Spieler, gleiche Zahlen beim zweiten Öffnen)',md=modal(m),(md=modal(m),md.querySelector('[data-rs="played"]').textContent+'/'+md.querySelector('[data-rs="wins"]').textContent===s1));
click(modal(m).querySelector('[data-inspect-close]'));
m.unmount();
// Eingeloggt: eigene Zeile nutzt die LOKALE Statistik und das lokale VIP
MOCK.reset();MOCK.users['t@test.de']={id:'t1',password:'pw12345'};MOCK.session={user:{id:'t1',email:'t@test.de'}};
MOCK.db.profiles=[mkP(1,2150,'Diamond 4',12,7,false,[120,60]),{...mkP(9,1230,'Gold 4',1,29,true,[1,1]),id:'t1',username:'Tester'}];
seed({ranked:{played:10,wins:7,losses:3},vip:true});
m=mountEl(React.createElement(api.App));await aflush();await act(async()=>{clock.tick(100);for(let i=0;i<40;i++)await Promise.resolve()});nav(m,'Leaderboard');await aflush();
const me=rows().find(r=>/DU/.test(r.textContent));click(me);md=modal(m);
check('Eigene Zeile: Inspektion zeigt DEINE lokale Statistik (10 / 7 / 3, 70 %) statt der älteren Cloud-Zahlen, mit VIP-Krone',!!md&&md.querySelector('[data-rs="played"]').textContent==='10'&&md.querySelector('[data-rs="wins"]').textContent==='7'&&md.querySelector('[data-rs="winrate"]').textContent==='70%'&&!!md.querySelector('[data-vip-badge]')&&/Gold 4/.test(md.textContent));
click(md.querySelector('[data-inspect-close]'));
m.unmount();
// Rückfall-Rangliste (Abfrage fällt aus): Zeilen klickbar
MOCK.reset();MOCK.opts.failSelect=true;seed({ranked:{played:4,wins:3,losses:1}});
m=mountEl(React.createElement(api.App));await aflush();nav(m,'Leaderboard');await aflush();
const lb=[...m.c.querySelectorAll('[data-lb-row]')];
check('Rückfall-Liga-Rangliste: alle 20 Zeilen sind klickbar',!!m.c.querySelector('[data-live-error]')&&lb.length===20&&lb.every(r=>r.getAttribute('role')==='button'));
click(lb.find((r,i)=>!/DU/.test(r.textContent)));md=modal(m);
check('Rückfall: ein Beispielspieler öffnet die Inspektion mit simulierter Statistik',!!md&&!!md.querySelector('[data-inspect-sample]')&&!!md.querySelector('[data-rs="wins"]'));
click(md.querySelector('[data-inspect-close]'));
click(lb.find(r=>/DU/.test(r.textContent)));md=modal(m);
check('Rückfall: die eigene Zeile zeigt die echte Statistik (4 / 3 / 1, 75 %), kein Simulations-Hinweis',md.querySelector('[data-rs="played"]').textContent==='4'&&md.querySelector('[data-rs="winrate"]').textContent==='75%'&&!md.querySelector('[data-inspect-sample]'));
click(md.querySelector('[data-inspect-close]'));
// Freunde-Tab
click([...m.c.querySelectorAll('button')].find(b=>/^Freunde$/.test(b.textContent.trim())));
const fr=[...m.c.querySelectorAll('[data-lb-row]')];
check('Freunde-Rangliste: Zeilen sind klickbar, Freund ist als Beispiel gekennzeichnet, die eigene Zeile zeigt echte Werte',fr.length>=2&&fr.every(r=>r.getAttribute('role')==='button'));
click(fr.find(r=>!/DU/.test(r.textContent)));md=modal(m);
check('Freund-Inspektion: Name, Rang und simulierte Statistik',!!md&&!!md.querySelector('[data-inspect-sample]')&&/PoroBuddy/.test(md.textContent));
click(md.querySelector('[data-inspect-close]'));
click(fr.find(r=>/DU/.test(r.textContent)));md=modal(m);
check('Freunde: eigene Zeile = echte Statistik',md.querySelector('[data-rs="played"]').textContent==='4'&&!md.querySelector('[data-inspect-sample]'));
click(md.querySelector('[data-inspect-close]'));
m.unmount();
console.log(res.every(Boolean)?'\nALLE TESTS BESTANDEN':'\nTESTS FEHLGESCHLAGEN: '+res.filter(x=>!x).length);
})().catch(e=>{console.log('FEHLER Testlauf abgebrochen: '+(e&&e.stack||e));process.exit(1)});
