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
const TIERS=['Eisen','Bronze','Silber','Gold','Platin','Smaragd','Diamant','Master+'],R=api.RUNS;
const TREE=/^(top|mid|jng|bot|sup)_/,MAST=/^mast_/;
const txt=r=>[r.context,...r.options.map(o=>o.label+' '+o.feedback)].join(' ');
// Mindestliga je Thema (Elo-Bottleneck-Raster); Basis-Themen dürfen nicht in Smaragd+ stehen
const MIN=[['Freeze',/Freeze|eingefroren|einfrier/,2],['Slow Push',/Slow Push|slow push|langsam pushen/,3],['Wave Bounce',/[Bb]ounce/,4],['Cheater Recall',/Cheater[ -]Recall/,4],['Cross-Map',/Cross-?[Mm]ap|Topside|gegenüberliegende Seite/,4],['Push dann Roam',/(pusht|pushen|schieb\w*|Welle)[^.]{0,60}[Rr]oam|[Rr]oam[^.]{0,50}(Welle|push)/,4],['Teleport-Timing',/Teleport|\bTP\b/,3],['Splitpush',/Splitpush|Split-Push/,3],['Baron-Bait',/\bBait|Köder|ködern/,5],['Flash-Timer',/Flash[^.]{0,40}(Cooldown|Minuten|noch nicht|sekunden)|(Cooldown|kein)[^.]{0,25}Flash/i,5],['Fog-Trap/Choke',/Hinterhalt|Choke|Engstelle/,5],['Crash',/gecrasht|crasht|crashen|Crash/,2]];
const low=[];R.filter(r=>!TREE.test(r.id)&&!MAST.test(r.id)).forEach(r=>{const t=txt(r),cur=TIERS.indexOf(r.difficulty);MIN.forEach(([k,re,a])=>{if(re.test(t)&&a>cur)low.push(r.id+':'+k+'>='+TIERS[a]+' (steht in '+r.difficulty+')')})});
check('Elo-Raster: kein Thema steht unter seiner Mindestliga (Freeze ab Silber, Slow Push/Teleport/Splitpush ab Gold, Bounce/Cheater/Cross-Map/Push-Roam ab Platin, Bait/Flash-Timer/Fog-Trap ab Smaragd)',low.length===0,low.slice(0,4).join(' | '));
const trivial=R.filter(r=>(r.difficulty==='Diamant'||r.difficulty==='Master+')&&!TREE.test(r.id)&&!MAST.test(r.id)&&/20 ?%[^.]{0,40}(hingerichtet|Elder)|Elder Immolation|Hand-of-Baron-Buff \(180|vor etwa 20 Sekunden auf deiner Top-Seite gesehen/.test(txt(r)));
check('Keine trivialen Regel- oder Grundlagenfragen in Diamant und Master+ (Elder-Schwelle, Buff-Dauer, Jungler-Vorsicht stehen tiefer)',trivial.length===0,trivial.map(r=>r.id).join(','));
const cnt={};R.filter(r=>!MAST.test(r.id)).forEach(r=>cnt[r.difficulty]=(cnt[r.difficulty]||0)+1);
check('Jede Liga hat mindestens 18 Szenarien ('+TIERS.map(t=>t.slice(0,4)+':'+cnt[t]).join(' ')+')',TIERS.every(t=>cnt[t]>=18));
const cells={};R.filter(r=>!MAST.test(r.id)).forEach(r=>{const k=r.role+'|'+r.difficulty;cells[k]=(cells[k]||0)+1});
const rolesX=['Toplane','Jungle','Midlane','Botlane','Support'],thinX=[];rolesX.forEach(ro=>TIERS.forEach(t=>{if((cells[ro+'|'+t]||0)<2)thinX.push(ro+' '+t)}));
check('Jede der 40 Rolle-Liga-Zellen hat mindestens 2 Szenarien',thinX.length===0,thinX.join(', '));
check('Zeitlimit folgt der Liga (30/30/35/45/45/60/60/60) für alle Szenarien',R.every(r=>r.timeLimit===[30,30,35,45,45,60,60,60][TIERS.indexOf(r.difficulty)]));
// Raster-Abdeckung: je Liga-Block mindestens ein passendes Szenario je Kernthema
const has=(re,a,b)=>R.some(r=>TIERS.indexOf(r.difficulty)>=a&&TIERS.indexOf(r.difficulty)<=b&&re.test(txt(r)));
const cov=[['Iron-Bronze: Kill-Chase vs. Turm-Gold',/Turmplatte|Turm-Gold/,0,1],['Iron-Bronze: 20 % Leben nicht overextenden',/20 % Leben/,0,1],['Iron-Bronze: Late-Game-Scaler',/Scaler/,0,1],['Iron-Bronze: einfache Powerspikes',/Powerspike|Item-Vorsprung|erste[sn]? Item/,0,1],['Silber-Gold: Wave vor dem Backport crashen',/crash[^.]{0,80}(recall|Base|Backport)|(recall|Base)[^.]{0,80}crash/i,2,3],['Silber-Gold: Cooldown-Vorteil nach verfehltem Spell',/(verfehlt|Abklingzeit)[^.]{0,80}(Haken|Fähigkeit|Spell)|Haken[^.]{0,40}Abklingzeit/,2,3],['Silber-Gold: Einkaufen 60 s vor dem Drachen',/60 Sekunden[\s\S]{0,60}(Gold|kaufen)/,2,3],['Platin-Smaragd: Cross-Mapping',/Cross-?[Mm]ap|Topside/,4,5],['Platin-Smaragd: Mid pushen, dann roamen',/(pusht|pushen|schieb\w*|klären)[^.]{0,60}roam|[Rr]oam[^.]{0,50}(Welle|push)/,4,5],['Platin-Smaragd: Dive bei gecrashter Welle',/Dive|tauchen/,4,5],['Diamant-Master: Splitpush-Zuweisung nach Teleport',/Teleport[^.]{0,120}(Splitt|Seitenlane|Baron)|(Splitt|Seitenlane)[^.]{0,120}Teleport/,6,7],['Diamant-Master: Baron-Bait vs. Finish',/Bait|Finish/,6,7],['Diamant-Master: 5-Minuten-Flash bestrafen',/Flash[^.]{0,60}(Minuten|Abklingzeit)/,6,7],['Diamant-Master: Fog-Traps und Vision-Choke-Points',/Fog-of-War-Trap|Hinterhalt|Engstelle|Choke/,6,7]];
for(const [n,re,a,b] of cov)check('Abdeckung: '+n,has(re,a,b));
// Qualität der neuen Szenarien
const NEW=R.filter(r=>/^lo_el_/.test(r.id));
check(NEW.length+' neue Szenarien: 3 gleich lange Optionen (≤ 10 %), richtige Antwort gleichmäßig auf A/B/C, Erklärung mit "Merke:"',NEW.length===23&&NEW.every(r=>{const L=r.options.map(o=>o.label.length-3);return r.options.length===3&&(Math.max(...L)-Math.min(...L))/Math.max(...L)<=0.10&&r.options.filter(o=>o.lpChange>0).length===1&&/Merke:/.test(r.options.find(o=>o.lpChange>0).feedback)})&&["A","B","C"].every(l=>NEW.filter(r=>r.options.find(o=>o.lpChange>0).label.startsWith(l)).length>=5));
console.log(res.every(Boolean)?'\nALLE TESTS BESTANDEN':'\nTESTS FEHLGESCHLAGEN: '+res.filter(x=>!x).length);
