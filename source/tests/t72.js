// t72: Namen eindeutig (v28): vergebener Name bricht den Sync nicht ab und wird im Profil gemeldet
const fs=require('fs');
const file=process.argv[2];
const {JSDOM}=require('jsdom');
const dom=new JSDOM('<!doctype html><div id="root"></div>',{url:'http://localhost/',pretendToBeVisual:true});
global.window=dom.window;global.document=dom.window.document;global.localStorage=dom.window.localStorage;
global.IS_REACT_ACT_ENVIRONMENT=true;
const FakeTimers=require('@sinonjs/fake-timers');
const clock=FakeTimers.install({toFake:['setTimeout','clearTimeout','setInterval','clearInterval','performance','Date']});
const React=require('react');const {createRoot}=require('react-dom/client');const {act}=require('react-dom/test-utils');
const html=fs.readFileSync(file,'utf8');// ---- Mini-Mock von Supabase: profiles mit eindeutigem Index auf lower(username) ----
const DB={profiles:[]};const CALLS=[];
const qb=table=>{const q={op:'select',f:[],body:null};const run=async()=>{CALLS.push({op:q.op,body:JSON.parse(JSON.stringify(q.body||null))});const rows=DB[table];
 const clash=b=>b&&('username' in b)&&rows.some(x=>!q.f.every(([k,v])=>x[k]===v)&&x.id!==b.id&&String(x.username).toLowerCase()===String(b.username).toLowerCase());
 if(q.op==='update'){if(clash(q.body))return{data:null,error:{code:'23505',message:'duplicate key value violates unique constraint "profiles_username_unique"',details:'Key (lower(username))=(nasenbertikus) already exists.'}};const hit=rows.filter(x=>q.f.every(([k,v])=>x[k]===v));hit.forEach(x=>Object.assign(x,q.body));return{data:hit.map(x=>({id:x.id})),error:null};}
 if(q.op==='insert'){if(clash(q.body))return{data:null,error:{code:'23505',message:'duplicate key value violates unique constraint "profiles_username_unique"'}};rows.push({...q.body});return{data:null,error:null};}
 return{data:rows,error:null};};
 const a={select(){return a},eq(k,v){q.f.push([k,v]);return a},update(b){q.op='update';q.body=b;return a},insert(b){q.op='insert';q.body=b;return a},order(){return a},limit(){return a},then(x,y){return run().then(x,y)}};return a;};
const noop=async()=>({data:{session:null},error:null});
window.supabase={createClient:()=>({from:qb,auth:{getSession:noop,onAuthStateChange:()=>({data:{subscription:{unsubscribe(){}}}}),signOut:noop}})};
const BGDIR=process.env.BG_TEST_DIR||require('path').join(__dirname,'..','build','dist-test');new Function('window',fs.readFileSync(BGDIR+'/data.js','utf8'))(window);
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

(async()=>{
 const save=n=>({profile:{name:n,icon:29},rank:{step:12,lp:30},placement:{done:true,played:5,wins:3},ranked:{wins:1,losses:1},xp:100,mastery:{},history:[]});
 DB.profiles=[{id:'a-1',username:'Nasenbertikus',lp:500}];
 let r=await api.cloudPushSave('b-2',save('Neu'),Date.now());
 check('Freier Name: neues Konto wird mit seinem Namen angelegt',r.ok&&!r.nameTaken&&DB.profiles.some(x=>x.id==='b-2'&&x.username==='Neu'),JSON.stringify(r));
 r=await api.cloudPushSave('b-2',save('nasenbertikus'),Date.now());
 const b=DB.profiles.find(x=>x.id==='b-2');
 check('Vergebener Name (Groß-/Kleinschreibung egal): Sync läuft weiter, Fortschritt wird gespeichert, der alte Name bleibt',r.ok&&r.nameTaken&&b.username==='Neu'&&b.lp===1230,JSON.stringify(b));
 r=await api.cloudPushSave('c-3',save('NASENBERTIKUS'),Date.now());
 const c=DB.profiles.find(x=>x.id==='c-3');
 check('Neues Konto mit vergebenem Namen: wird mit Kurz-ID angelegt (z. B. NASENBERTIK#c3) und meldet nameTaken',r.nameTaken&&c&&/^NASENBERTIK#c3$/.test(c.username),c&&c.username);
 let threw=false;try{DB.profiles=[];await api.cloudPushSave('d-4',{...save('x'),rank:null},Date.now())}catch(e){threw=true}
 check('Andere Fehler werden weiter gemeldet (nicht als vergebener Name verschluckt)',threw&&!api.isNameTaken({code:'23505',message:'duplicate key value violates unique constraint "profiles_pkey"'})&&!api.isNameTaken({message:'Failed to fetch'}));
 check('Keine Konsolenfehler',errs.length===0,errs.slice(0,2).join(' | ').slice(0,200));
 console.log(res.every(Boolean)?'\nALLE TESTS BESTANDEN':'\nTESTS FEHLGESCHLAGEN: '+res.filter(x=>!x).length);
})();
