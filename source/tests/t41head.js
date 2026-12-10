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
