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
global.__KEEP_BOARD=true;   // Scoreboard-Tests wollen den Scoreboard-Tab sehen
const SRCX=fs.readFileSync(process.argv[2],'utf8');
const aflush=async()=>{await act(async()=>{for(let i=0;i<40;i++)await Promise.resolve();});};
const atick=async ms=>{await act(async()=>{clock.tick(ms);for(let i=0;i<40;i++)await Promise.resolve();});};
const aclick=async el=>{click(el);await aflush();};
const $bb=(root,t)=>[...root.querySelectorAll('button')].find(b=>b.textContent.includes(t));
const GOLDSV=(o={})=>({rank:{step:12,lp:30},history:[],hearts:3,profile:{name:'Tester',role:'Midlane',champion:'Lux',status:'online',note:'',startStep:12,hiddenMmr:1250,winStreak:0,icon:29},mastery:{},xp:0,...o});
const seed=(o)=>{LS.clear();LS.setItem('braingap.v2',JSON.stringify(GOLDSV(o)))};
const svd=()=>JSON.parse(LS.getItem('braingap.v2'));
const nav=(m,name)=>click([...m.c.querySelectorAll('nav button')].find(b=>b.textContent.includes(name)));
const tab=(m,k)=>{global.__KEEP_BOARD=true;click(m.c.querySelector(`[data-endtab="${k}"]`))};
const dailyBtn=m=>[...m.c.querySelectorAll('button')].find(b=>b.textContent.includes('Daily Run')&&!b.getAttribute('aria-label'));
const finish=m=>{for(let i=0;i<10&&!m.c.querySelector('[data-endscreen]');i++){const o=m.c.querySelector('button[data-silent]');if(o)click(o);const nx=m.c.querySelector('[data-feedback-next]');if(nx)click(nx);const lv=m.c.querySelector('[aria-label="Level-Up"] button');if(lv)click(lv);}return !!m.c.querySelector('[data-endscreen]')};
// Ranked-Quiz mit gewünschtem Ausgang (alle richtig = Sieg, alle falsch = Niederlage)
const quizRun=(m,okAll)=>{click([...m.c.querySelectorAll('button')].find(b=>b.textContent.includes('Ranked Match')&&!b.getAttribute('aria-label')));const d=m.c.querySelector('[role="dialog"]');click($bb(d,'Makro-Quiz'));const r=[...d.querySelectorAll('button')].find(b=>b.textContent.trim()==='Mid');if(r)click(r);click([...d.querySelectorAll('button')].find(b=>b.textContent.trim()==='Start'));
 for(let i=0;i<5;i++){const sc=api.RUNS.find(x=>m.c.textContent.includes(x.context));const idx=sc.options.findIndex(o=>okAll?o.lpChange>0:o.lpChange<0);click([...m.c.querySelectorAll('button[data-silent]')][idx]);const nx=m.c.querySelector('[data-feedback-next]');if(nx)click(nx);const lv=m.c.querySelector('[aria-label="Level-Up"] button');if(lv)click(lv);}
 return !!m.c.querySelector('[data-endscreen]')};
(async()=>{
// ===== A) Generator: Konsistenz über 600 zufällige Runden =====
const R=api.ROLES_ORDER;let bad=[],n=0;
for(let i=0;i<600;i++){
 const win=i%2===0,role=R[i%5],k=(i*7)%9,d=(i*5)%7,a=(i*3)%13,mins=18+((i*13)%270)/10,ratio=(i%6)/5;
 const rnd=()=>((i*2654435761)>>>0)/4294967296;
 const lu=api.simpleLineup('Lux',role,(()=>{let s=i+1;return()=>{s=(s*1103515245+12345)&0x7fffffff;return s/0x7fffffff}})());
 const hint={tk:i%4,ek:(i+1)%4,tb:i%3,tr:(i+2)%3};
 const sb=api.buildScoreboard({win,lineup:lu,role,name:'Tester',k,d,a,ratio,minutes:mins,hint,seed:i*977+5});
 const B=sb.blue,Rd=sb.red,all=B.players.concat(Rd.players),me=B.players.find(p=>p.me);n++;
 const err=[];
 if(B.kills!==Rd.deaths||Rd.kills!==B.deaths)err.push('Kills≠Tode');
 if(!me||me.k!==k||me.d!==d||me.a!==a||me.name!=='Tester'||me.role!==role)err.push('Spielerwerte');
 if(B.players.filter(p=>p.me).length!==1||Rd.players.some(p=>p.me))err.push('me');
 if(B.players.some(p=>p.a>B.kills-p.k)||Rd.players.some(p=>p.a>Rd.kills-p.k))err.push('Assists>Teamkills');
 if(win?!(B.kills>Rd.kills):!(Rd.kills>B.kills))err.push('Sieger-Kills');
 if(new Set(all.map(p=>p.name.toLowerCase())).size!==10||new Set(all.map(p=>p.champion)).size!==10)err.push('Duplikate');
 const w=win?B:Rd,l=win?Rd:B;
 if(all.filter(p=>p.badge==='MVP').length!==1||all.filter(p=>p.badge==='ACE').length!==1||!w.players.some(p=>p.badge==='MVP')||!l.players.some(p=>p.badge==='ACE')||all.filter(p=>p.badge).length!==2)err.push('Badges');
 if(!(w.towers>=6&&w.towers<=11&&l.towers<w.towers&&l.towers>=0)||!(w.dragons>=2&&w.dragons<=4&&l.dragons>=0&&l.dragons<=2)||w.dragons+l.dragons>6||B.barons>2||Rd.barons>2)err.push('Objectives');
 if(B.kills<hint.tk||Rd.kills<hint.ek||B.towers<hint.tb||Rd.towers<hint.tr)err.push('Hints');
 if(all.some(p=>p.level<9||p.level>18||p.gold<1000||p.gold>32000||p.dmg<=0||p.cs<0)||all.filter(p=>p.role==='Support').some(p=>p.cs>110)||all.filter(p=>p.role!=='Support'&&mins>=20).some(p=>p.cs<50))err.push('Plausibilität');
 if(!/^\d\d:\d\d$/.test(sb.time)||sb.minutes!==mins)err.push('Zeit');
 const again=api.buildScoreboard({win,lineup:lu,role,name:'Tester',k,d,a,ratio,minutes:mins,hint,seed:i*977+5});
 if(JSON.stringify(again)!==JSON.stringify(sb))err.push('Nicht deterministisch');
 if(err.length)bad.push(i+':'+err.join('+'));
}
check('Generator über 600 Runden: Kills eines Teams = Tode des anderen, Spielerwerte exakt erhalten, Assists nie über den Teamkills, Sieger hat mehr Kills',bad.filter(b=>/Kills≠|Spielerwerte|me|Assists|Sieger/.test(b)).length===0,bad.slice(0,3).join(' '));
check('Generator: genau ein MVP im Siegerteam und ein ACE im Verliererteam, 10 verschiedene Namen und Champions, plausible Türme/Drachen/Baron, Hinweise aus dem HUD eingehalten',bad.filter(b=>/Badges|Duplikate|Objectives|Hints/.test(b)).length===0,bad.slice(0,3).join(' '));
check('Generator: plausible Level, CS (Support wenig, Rest 50+), Gold und Schaden; Zeitformat mm:ss; bei gleichem Seed identisches Ergebnis',bad.filter(b=>/Plausib|Zeit|deterministisch/.test(b)).length===0,bad.slice(0,3).join(' '));
check('Mindestens 3 verschiedene Ausprägungen: knappe und klare Siege kommen vor (Kill-Differenz variiert)',(()=>{const ds=new Set();for(let i=0;i<60;i++){const sb=api.buildScoreboard({win:true,lineup:api.simpleLineup('Lux','Midlane',()=>0.5),role:'Midlane',name:'T',k:2,d:1,a:3,ratio:.6,minutes:27,seed:i*31+1});ds.add(sb.blue.kills-sb.red.kills)}return ds.size>=8})());
// ===== B) Scoreboard im echten End-Screen (Daily Run) =====
MOCK.reset();seed({});let m=mountEl(React.createElement(api.App));await aflush();
click(dailyBtn(m));
check('Daily Run abgeschlossen (End-Screen)',finish(m));
const win=m.c.querySelector('[data-sb-banner]').getAttribute('data-sb-banner')==='victory';
check('Scoreboard ist die erste Ansicht des Rundenabschlusses; zwei Tabs "🏆 Scoreboard" und "📊 Ergebnis"',m.c.querySelector('[data-endview="board"]')&&m.c.querySelector('[data-endtab="board"]').getAttribute('aria-selected')==='true'&&/Scoreboard/.test(m.c.querySelector('[data-endtab="board"]').textContent)&&/Ergebnis/.test(m.c.querySelector('[data-endtab="result"]').textContent));
const bn=m.c.querySelector('[data-sb-banner]');
check('Header: großer Banner VICTORY (Blau/Gold) bzw. DEFEAT (dunkles Rot), passend zum Rundenergebnis',/^(VICTORY|DEFEAT)$/.test(m.c.querySelector('[data-sb-title]').textContent)&&(win?/border-\[#C89B3C\]/.test(bn.className)&&/0B3558/.test(bn.className):/7a1f2b/.test(bn.className)&&/3a0d14/.test(bn.className)));
check('Header: Spielzeit "⏱ mm:ss min", Teamkills (Blau vs. Rot), Gold, Türme und Drachen (kompakt, ohne Baron)',/^⏱ \d\d:\d\d min$/.test(m.c.querySelector('[data-sb-time]').textContent)&&['kills','gold','towers','dragons'].every(k=>m.c.querySelector(`[data-sb-blue="${k}"]`)&&m.c.querySelector(`[data-sb-red="${k}"]`))&&!m.c.querySelector('[data-sb-blue="barons"]')&&/^\d+$/.test(m.c.querySelector('[data-sb-blue="kills"]').textContent)&&/k$/.test(m.c.querySelector('[data-sb-blue="gold"]').textContent)&&/^\d+\.\dk$/.test(m.c.querySelector('[data-sb-blue="gold"]').textContent));
const rowsB=[...m.c.querySelectorAll('[data-sb-row="blue"]')],rowsR=[...m.c.querySelectorAll('[data-sb-row="red"]')];
check('5v5: 5 Zeilen für das Blaue Team, 5 für das Rote Team, jeweils mit Teamkopf (BLUE TEAM / RED TEAM)',rowsB.length===5&&rowsR.length===5&&m.c.querySelector('[data-sb-team="blue"]').textContent.includes('BLUE TEAM')&&m.c.querySelector('[data-sb-team="red"]').textContent.includes('RED TEAM'));
const meRow=m.c.querySelector('[data-sb-me]');
check('Deine Zeile ist golden hervorgehoben (gold Rahmen und Hintergrund), trägt deinen Namen "Tester" und steht in der linken Spalte (Blaues Team)',!!meRow&&rowsB.includes(meRow)&&meRow.querySelector('[data-sb-name]').textContent==='Tester'&&/border-\[#C89B3C\]/.test(meRow.className)&&/bg-\[#C89B3C\]/.test(meRow.className)&&m.c.querySelectorAll('[data-sb-me]').length===1&&!/DU/.test(meRow.textContent));
check('Jede Zeile enthält NUR Champion-Avatar mit Level, Beschwörername, K/D/A, CS und Schaden als Wert ("DMG: 18.4k"), keine Balken und kein Gold',[...rowsB,...rowsR].every(r=>r.querySelector('[data-sb-level]')&&+r.querySelector('[data-sb-level]').textContent>=9&&r.querySelector('[data-sb-name]').textContent.length>2&&/^\d+ \/ \d+ \/ \d+$/.test(r.querySelector('[data-sb-kda]').textContent)&&/CS \d+/.test(r.querySelector('[data-sb-cs]').textContent)&&/^DMG: \d+(\.\dk)?$/.test(r.querySelector('[data-sb-dmg]').textContent)&&!r.querySelector('[role="img"][aria-label^="Schaden"]')&&!/💰/.test(r.textContent)));
const dmgs=[...m.c.querySelectorAll('[data-sb-dmg]')].map(e=>+e.getAttribute('data-sb-dmg'));
check('Keine breiten Schadensbalken mehr: kein Element mit Prozent-Breite in den Zeilen, alle 10 Schadenswerte sind positive Zahlen',dmgs.length===10&&dmgs.every(v=>v>0)&&![...m.c.querySelectorAll('[data-sb-row] [style*="width"]')].length);
check('2-Spalten-Layout: Blaues Team links, Rotes Team rechts nebeneinander (grid-cols-2), je Spalte 5 Zeilen',!!m.c.querySelector('[data-sb-columns].grid-cols-2')&&m.c.querySelector('[data-sb-columns]').children.length===2&&m.c.querySelector('[data-sb-columns]').firstElementChild.getAttribute('data-sb-team')==='blue'&&m.c.querySelector('[data-sb-columns]').lastElementChild.getAttribute('data-sb-team')==='red'&&m.c.querySelectorAll('[data-sb-columns] [data-sb-team="blue"] [data-sb-row]').length===5&&m.c.querySelectorAll('[data-sb-columns] [data-sb-team="red"] [data-sb-row]').length===5);
const badges=[...m.c.querySelectorAll('[data-sb-badge]')];
check('Badges: genau ein MVP (im Siegerteam) und ein ACE (im Verliererteam)',badges.length===2&&badges.filter(b=>b.getAttribute('data-sb-badge')==='MVP').length===1&&badges.filter(b=>b.getAttribute('data-sb-badge')==='ACE').length===1&&m.c.querySelector(`[data-sb-team="${win?'blue':'red'}"] [data-sb-badge="MVP"]`)&&m.c.querySelector(`[data-sb-team="${win?'red':'blue'}"] [data-sb-badge="ACE"]`));
tab(m,'result');const rt=m.txt();
const mm=/(\d) von (\d) richtig/.exec(rt);const c=+mm[1],nn=+mm[2];
tab(m,'board');
check('Dein K/D/A im Scoreboard folgt deiner echten Runde (Daily: Kills ≈ 0,8 × richtig, Assists ≈ 1,2 × richtig, Tode = falsch)',m.c.querySelector('[data-sb-me] [data-sb-kda]').textContent===`${Math.round(c*0.8)} / ${nn-c} / ${Math.round(c*1.2)}`,m.c.querySelector('[data-sb-me] [data-sb-kda]').textContent+' vs '+c+'/'+nn);
const foot=m.c.querySelector('[data-endfooter]');
check('Buttons unten fixiert: "🔄 Erneut spielen" und "🏠 Zurück zur Übersicht"',!!foot&&foot.querySelectorAll('button').length===2&&foot.querySelector('[data-end-replay]').textContent==='🔄 Erneut spielen'&&foot.querySelector('[data-end-home]').textContent==='🏠 Zurück zur Übersicht');
tab(m,'result');
check('Tab "Ergebnis" zeigt weiterhin Rang, LP, Rückblick (nichts ging verloren)',!!m.c.querySelector('[data-endview="result"]')&&/LP/.test(m.txt())&&/Rückblick/.test(m.txt())&&/(VICTORY|DEFEAT)/.test(m.txt()));
tab(m,'board');
click(foot.querySelector('[data-end-replay]'));
check('"Erneut spielen" startet denselben Modus direkt neu (Daily: wieder eine Szenario-Frage, End-Screen weg)',!m.c.querySelector('[data-endscreen]')&&/Daily|Frage|\(1\/5\)|\d+s/.test(m.txt())&&!!m.c.querySelector('button[data-silent]'));
finish(m);click(m.c.querySelector('[data-end-home]'));
check('"Zurück zur Übersicht" bringt zum Dashboard',!m.c.querySelector('[data-endscreen]')&&!!dailyBtn(m));
check('Daily zählt NICHT als Ranked: Statistik bleibt 0/0/0 und auch gespeichert',JSON.stringify(svd().ranked)==='{"played":0,"wins":0,"losses":0}');
m.unmount();
// ===== C) Ranked-Zähler =====
MOCK.reset();seed({});m=mountEl(React.createElement(api.App));await aflush();
check('Start: Ranked-Statistik leer (0 gespielt, 0 Siege, 0 Niederlagen)',JSON.stringify(svd().ranked||{played:0,wins:0,losses:0})==='{"played":0,"wins":0,"losses":0}');
check('Ranked Quiz (alle richtig) wird beendet',quizRun(m,true));
check('Scoreboard nach Ranked Quiz zeigt VICTORY (Spielerzeile mit Rolle der Wahl)',m.c.querySelector('[data-sb-banner]').getAttribute('data-sb-banner')==='victory'&&!!m.c.querySelector('[data-sb-me]'));
check('Sieg gezählt: played 1, wins 1, losses 0 (State und localStorage)',JSON.stringify(svd().ranked)==='{"played":1,"wins":1,"losses":0}');
click(m.c.querySelector('[data-end-home]'));
check('Ranked Quiz (alle falsch) wird beendet',quizRun(m,false));
check('Scoreboard nach Niederlage zeigt DEFEAT im dunklen Rot',m.c.querySelector('[data-sb-banner]').getAttribute('data-sb-banner')==='defeat');
check('Niederlage gezählt: played 2, wins 1, losses 1',JSON.stringify(svd().ranked)==='{"played":2,"wins":1,"losses":1}');
click(m.c.querySelector('[data-end-replay]'));
check('"Erneut spielen" nach einem Ranked Quiz startet das nächste Quiz (5 neue Fragen)',!m.c.querySelector('[data-endscreen]')&&!!m.c.querySelector('button[data-silent]'));
finish(m);click(m.c.querySelector('[data-end-home]'));
const mmv=()=>{click(dailyBtn(m))};
// Mastery zählt nicht
click([...m.c.querySelectorAll('button')].find(b=>b.textContent.includes('Champion Mastery')&&!b.getAttribute('aria-label')));masteryFlow(m.c);
const before=JSON.stringify(svd().ranked);finish(m);
check('Mastery-Runde zählt nicht als Ranked (Statistik unverändert) und zeigt das Scoreboard mit +MP',JSON.stringify(svd().ranked)===before&&/MP/.test(m.c.querySelector('[data-sb-lp]').textContent)&&!!m.c.querySelector('[data-scoreboard]'));
click(m.c.querySelector('[data-end-home]'));
const r3=svd().ranked;
// ===== D) Profil-Karte =====
nav(m,'Profil');
const card=m.c.querySelector('[data-ranked-card]');
const pct=Math.round(r3.wins/r3.played*100);
check('Profil: Hextech-Statistikkarte mit Gespielt, Siege (grün), Niederlagen (rot) und Winrate-Ring',!!card&&card.querySelector('[data-rs="played"]').textContent===String(r3.played)&&card.querySelector('[data-rs="wins"]').textContent===String(r3.wins)&&card.querySelector('[data-rs="losses"]').textContent===String(r3.losses)&&/0AC8B9/.test(card.querySelector('[data-rs="wins"]').className)&&/FF6B7D/.test(card.querySelector('[data-rs="losses"]').className)&&card.querySelector('[data-rs="winrate"]').textContent===pct+'%'&&card.querySelector('[data-winrate-ring]').getAttribute('data-winrate-ring')===String(pct),JSON.stringify(r3)+' '+pct);
check('Die Karte steht zwischen Mastery und Supporter-Karte; die Supporter-Karte liegt weiterhin direkt über der Historie',(()=>{const all=[...m.c.querySelectorAll('*')];const ix=e=>all.indexOf(e);return ix(card)<ix(m.c.querySelector('[data-supporter]'))&&m.c.querySelector('[data-supporter]').nextElementSibling===m.c.querySelector('[data-history]')&&ix(card)>ix(m.c.querySelector('[data-profile-header]'))})());
check('Winrate-Ring: Farbe nach Schwelle (≥55 % Teal, 50–54 % Gold, <50 % Rot, ohne Spiele grau)',(()=>{const f=p=>{const r=document.createElement('div');document.body.appendChild(r);const root=createRoot(r);act(()=>root.render(React.createElement(api.RankedStatsCard,{ranked:p})));const col=r.querySelector('circle:nth-of-type(2)').getAttribute('stroke');act(()=>root.unmount());return col};return f({played:20,wins:12,losses:8})==='#0AC8B9'&&f({played:20,wins:10,losses:10})==='#C89B3C'&&f({played:20,wins:8,losses:12})==='#E84057'&&f({played:0,wins:0,losses:0})==='#64748b'})());
check('Leerer Zustand: "Noch keine Ranked-Spiele" und Winrate "–"',(()=>{const r=document.createElement('div');document.body.appendChild(r);const root=createRoot(r);act(()=>root.render(React.createElement(api.RankedStatsCard,{ranked:{played:0,wins:0,losses:0}})));const ok=/Noch keine Ranked-Spiele/.test(r.textContent)&&r.querySelector('[data-rs="winrate"]').textContent==='–';act(()=>root.unmount());return ok})());
m.unmount();
// ===== E) Ranked Match (mv2): echtes HUD-KDA im Scoreboard =====
MOCK.reset();seed({});
{const G=GOLDSV();const boot=()=>{LS.clear();LS.setItem('braingap.v2',JSON.stringify(G));return mountEl(React.createElement(api.App))};
 const startMatch=m=>{click([...m.c.querySelectorAll('button')].find(b=>b.textContent.includes('Ranked Match')&&!b.getAttribute('aria-label')));const d=m.c.querySelector('[role="dialog"]');click($bb(d,'Match-Simulation'));click([...d.querySelectorAll('button')].find(b=>b.textContent.trim()==='Mid'));click([...d.querySelectorAll('button')].find(b=>b.textContent.trim()==='Start'));click($bb(m.c,'Annehmen'));click($bb(m.c,'Bestätigen: Lux'));
  toPlan(m);const pb=[...m.c.querySelectorAll('[data-plan-option],button')].find(b=>b.getAttribute&&b.getAttribute('data-plan-option'))||null;return pb};
 m=boot();
 click([...m.c.querySelectorAll('button')].find(b=>b.textContent.includes('Ranked Match')&&!b.getAttribute('aria-label')));let d=m.c.querySelector('[role="dialog"]');click($bb(d,'Match-Simulation'));click([...d.querySelectorAll('button')].find(b=>b.textContent.trim()==='Mid'));click([...d.querySelectorAll('button')].find(b=>b.textContent.trim()==='Start'));click($bb(m.c,'Annehmen'));click($bb(m.c,'Bestätigen: Lux'));
 toPlan(m);
 const plan=m.c.querySelector('[data-plan-feedback],[data-plan-kind]');
 const opt=[...m.c.querySelectorAll('button')].find(b=>/^[A-C]:|Plan|Option/.test(b.textContent)&&!/Phase|Weiter/.test(b.textContent));
 const optBtns=[...m.c.querySelectorAll('[data-plan-kind] ~ div button, [data-plan] button')];
 // Gameplan: erste Antwortoption wählen
 const planBtn=[...m.c.querySelectorAll('button')].filter(b=>!b.disabled&&b.textContent.length>25&&!/Phase 1 starten|Zurück|Weiter/.test(b.textContent))[0];
 if(planBtn)click(planBtn);
 click($bb(m.c,'Phase 1 starten'));
 const curMv=()=>{const all=Object.values(api.DYN).filter(s=>s.mv2);for(let i=all.length-1;i>=0;i--)if(m.c.textContent.includes(all[i].context))return all[i];return null};
 for(let i=0;i<5;i++){const sc=curMv();const idx=sc.options.findIndex(o=>o.lpChange>0);click([...m.c.querySelectorAll('button[data-silent]')][idx]);const nx=m.c.querySelector('[data-feedback-next]');if(nx)click(nx)}
 const done=!!m.c.querySelector('[data-endscreen]');
 check('Ranked Match: 5 Phasen gespielt, Scoreboard erscheint',done&&!!m.c.querySelector('[data-scoreboard]'));
 tab(m,'result');const t=m.txt();const kk=/KDA(\d+) \/ (\d+) \/ (\d+)/.exec(t.replace(/\s+/g,''))||/KDA\s*(\d+) \/ (\d+) \/ (\d+)/.exec(t);const tm=/Team(\d+) : (\d+)/.exec(t.replace(/\s+/g,'').replace(/:/g,' : '))||/Team\s*(\d+) : (\d+)/.exec(t);
 tab(m,'board');
 const mine=m.c.querySelector('[data-sb-me] [data-sb-kda]').textContent;
 check('Ranked Match: dein K/D/A im Scoreboard ist EXAKT das KDA aus dem HUD / der Ergebnis-Kachel',!!kk&&mine===`${kk[1]} / ${kk[2]} / ${kk[3]}`,mine+' vs '+(kk&&kk.slice(1,4)));
 check('Ranked Match: Teamkills im Scoreboard sind mindestens so hoch wie die HUD-Teamkills (konsistent)',!!tm&&+m.c.querySelector('[data-sb-blue="kills"]').textContent>=+tm[1]&&+m.c.querySelector('[data-sb-red="kills"]').textContent>=+tm[2],tm&&tm.slice(1,3).join(':'));
 check('Ranked Match: die Champions der 10 Zeilen sind das echte Lineup aus dem Ladebildschirm (Lux im Blauen Team)',[...m.c.querySelectorAll('[data-sb-row="blue"] [data-sb-name]')].some(e=>e.getAttribute('title')==='Lux')&&new Set([...m.c.querySelectorAll('[data-sb-row] [data-sb-name]')].map(e=>e.getAttribute('title'))).size===10);
 check('Ranked Match zählt als Ranked (played 1)',svd().ranked.played===1&&svd().ranked.wins+svd().ranked.losses===1);
 m.unmount();}
// ===== F) Speicher, Bereinigung =====
LS.clear();LS.setItem('braingap.v2',JSON.stringify(GOLDSV({ranked:{played:99,wins:3,losses:2}})));m=mountEl(React.createElement(api.App));await aflush();nav(m,'Profil');
check('Bereinigung: gespielt = Siege + Niederlagen (widersprüchliche Altdaten werden korrigiert: 99 → 5)',m.c.querySelector('[data-rs="played"]').textContent==='5'&&svd().ranked.played===5);
m.unmount();LS.setItem('braingap.v2',JSON.stringify(GOLDSV({ranked:{played:'x',wins:-4,losses:2.9}})));m=mountEl(React.createElement(api.App));await aflush();nav(m,'Profil');
check('Bereinigung: Text, negative und Kommazahlen werden zu gültigen ganzen Zahlen (0 / 0 / 2)',m.c.querySelector('[data-rs="wins"]').textContent==='0'&&m.c.querySelector('[data-rs="losses"]').textContent==='2');
m.unmount();
// ===== G) Cloud-Sync =====
MOCK.reset();MOCK.users['r@test.de']={id:'r1',password:'pw12345'};MOCK.session={user:{id:'r1',email:'r@test.de'}};
seed({ranked:{played:7,wins:4,losses:3}});LS.setItem('braingap.savedAt','5000');
m=mountEl(React.createElement(api.App));await aflush();await atick(1700);
const row=MOCK.db.profiles[0];
check('Sync: die Spalten ranked_played, ranked_wins, ranked_losses werden geschrieben (7 / 4 / 3) und stecken auch im Spielstand (save_data.ranked)',!!row&&row.ranked_played===7&&row.ranked_wins===4&&row.ranked_losses===3&&row.save_data.ranked.played===7&&row.save_data.ranked.wins===4);
nav(m,'Profil');await aflush();
const w0=MOCK.calls.filter(c=>c.op==='update').length;
check('Quiz mit Sync: nach einer gewonnenen Ranked-Runde stehen 8 / 5 / 3 in der Cloud (update … eq id)',(()=>{nav(m,'Home');return true})()&&quizRun(m,true)&&(await atick(1700),true)&&MOCK.db.profiles[0].ranked_played===8&&MOCK.db.profiles[0].ranked_wins===5&&MOCK.db.profiles[0].ranked_losses===3&&MOCK.calls.filter(c=>c.op==='update').length>w0);
m.unmount();
// Neues Gerät
LS.clear();m=mountEl(React.createElement(api.App));await aflush();await atick(100);await aflush();nav(m,'Profil');
check('Neues Gerät: die Ranked-Statistik kommt aus der Cloud (8 / 5 / 3, Winrate 63 %)',svd().ranked.played===8&&m.c.querySelector('[data-rs="wins"]').textContent==='5'&&m.c.querySelector('[data-rs="winrate"]').textContent==='63%');
m.unmount();
// Fehlende ranked_*-Spalten: Sync bricht nicht ab
MOCK.reset();MOCK.users['n@test.de']={id:'n1',password:'pw12345'};MOCK.session={user:{id:'n1',email:'n@test.de'}};MOCK.opts.noRankedCols=true;
seed({ranked:{played:7,wins:4,losses:3}});m=mountEl(React.createElement(api.App));await aflush();await atick(1700);nav(m,'Profil');await aflush();
const nr=MOCK.db.profiles[0];
check('Ohne ranked_*-Spalten: der Sync bricht NICHT ab (Rest wird gesichert), die Statistik steckt im Spielstand, Hinweis in der Cloud-Karte',!!nr&&!('ranked_played' in nr)&&!('ranked_wins' in nr)&&!('ranked_losses' in nr)&&nr.save_data.ranked.played===7&&m.c.querySelector('[data-cloud]').getAttribute('data-cloud')==='synced'&&/ranked_played/.test(m.c.querySelector('[data-cloud]').textContent)&&api.CLOUD_MISSING.has('ranked_played')&&api.CLOUD_MISSING.has('ranked_wins')&&api.CLOUD_MISSING.has('ranked_losses'));
check('Lokal bleibt alles erhalten (Karte zeigt weiter 7 / 4 / 3)',m.c.querySelector('[data-rs="played"]').textContent==='7');
m.unmount();
// Nur Spalten (save_data fehlt): höhere Zahlen aus den Spalten gewinnen
MOCK.reset();MOCK.users['c@test.de']={id:'c1',password:'pw12345'};MOCK.session={user:{id:'c1',email:'c@test.de'}};MOCK.opts.noSaveCol=true;
MOCK.db.profiles=[{id:'c1',username:'Tester',rank_tier:'Gold 4',lp:1230,account_level:1,summoner_icon:29,is_vip:false,ranked_played:20,ranked_wins:12,ranked_losses:8}];
seed({ranked:{played:2,wins:1,losses:1}});m=mountEl(React.createElement(api.App));await aflush();await atick(100);await aflush();
check('Fehlt save_data, gelten die höheren Zähler aus den Spalten (20 / 12 / 8 statt 2 / 1 / 1), Zähler schrumpfen nie',svd().ranked.played===20&&svd().ranked.wins===12);
m.unmount();
console.log(res.every(Boolean)?'\nALLE TESTS BESTANDEN':'\nTESTS FEHLGESCHLAGEN: '+res.filter(x=>!x).length);
})().catch(e=>{console.log('FEHLER Testlauf abgebrochen: '+(e&&e.stack||e));process.exit(1)});
