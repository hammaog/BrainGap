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
const T=(c)=>c.map(x=>x.text);
// Falsch: Gegner-Kill, Tod, Gold-Verlust, Spielstand ausgeglichen (Beispiel des Playtests)
const bad=api.mapChips({ek:1,tk:0,k:0,d:1,a:0,gold:-500},'EVEN');
check('Falsch: genau die vier Badges [🔴 Gegner: +1 Kill] [💀 KDA: 0/1/0] [🪙 Gold-Verlust: -500g] [⚖️ Spielstand: Ausgeglichen]',JSON.stringify(T(bad))===JSON.stringify(['🔴 Gegner: +1 Kill','💀 KDA: 0/1/0','🪙 Gold-Verlust: -500g','⚖️ Spielstand: Ausgeglichen']));
check('Falsch: Töne Rot für Gegner, Tod und Verlust, neutral für Ausgeglichen',bad.slice(0,3).every(c=>c.tone==='bad')&&bad[3].tone==='neutral');
const good=api.mapChips({ek:0,tk:1,k:1,d:0,a:0,gold:450},'AHEAD');
check('Richtig: [🟢 Eigener Kill / Assist] [⚔️ KDA] [🪙 Gold-Gewinn: +450g] [📈 Spielstand: Vorteil]',JSON.stringify(T(api.mapChips({ek:0,tk:1,k:1,d:0,a:1,gold:450},'AHEAD')))===JSON.stringify(['🟢 Eigener Kill / Assist','⚔️ KDA: 1/0/1','🪙 Gold-Gewinn: +450g','📈 Spielstand: Vorteil'])&&good[0].text==='🟢 Eigener Kill');
check('Richtig: Grün für Kill, KDA und Vorteil, Gold für die Währung',good[0].tone==='good'&&good[1].tone==='good'&&good[2].tone==='gold'&&good[3].tone==='good');
check('Nur der direkte Gold-Wert der Aktion: keine Klammer, kein "gesamt" in irgendeinem Badge',[...bad,...good].every(c=>!/gesamt|\(|\)/.test(c.text)));
check('Rückstand: [📉 Spielstand: Rückstand] in Rot; ohne Gold-Änderung entfällt das Gold-Badge',(()=>{const c=api.mapChips({ek:0,tk:0,k:0,d:0,a:0,gold:0},'BEHIND');return c.length===1&&c[0].text==='📉 Spielstand: Rückstand'&&c[0].tone==='bad'})());
check('Mehrere Gegner-Kills: "+2 Kills"; Assist ohne Kill: "Eigener Assist"',api.mapChips({ek:2,gold:-100},'EVEN')[0].text==='🔴 Gegner: +2 Kills'&&api.mapChips({a:1,tk:1,gold:100},'EVEN')[0].text==='🟢 Eigener Assist');
// Lehrbaum/Quiz/Mastery
const s1=api.stChips({good:true,text:'Dein Team: +1.400 Gold Vorsprung | Lane-Prio gesichert'}),s2=api.stChips({good:false,text:'Gegner: +700 Gold Vorsprung | Welle verloren, Team unter Druck'}),s3=api.stChips({good:true,text:'Ausgeglichen: kein Gold-Unterschied | Vision-Kontrolle gesichert'}),s4=api.stChips({good:true,text:'Zwischenstand: 3 von 5 richtig'});
check('Szenario-Zwischenstand als Badges: Gold-Vorsprung (Dein Team/Gegner), Tag, Ausgeglichen, Zwischenstand',T(s1).join('|')==='🪙 Gold-Vorsprung: Dein Team +1.400g|🟢 Lane-Prio gesichert'&&T(s2).join('|')==='🪙 Gold-Vorsprung: Gegner +700g|🔴 Welle verloren, Team unter Druck'&&T(s3).join('|')==='⚖️ Spielstand: Ausgeglichen|🟢 Vision-Kontrolle gesichert'&&T(s4).join('|')==='📊 Zwischenstand: 3 von 5 richtig');
check('Badge-Leiste bricht um (flex-wrap) und begrenzt die Breite jedes Badges (max-w-full)',/flex flex-wrap gap-1\.5/.test(fs.readFileSync(process.argv[2],'utf8'))&&/max-w-full rounded-md border px-2 py-1/.test(fs.readFileSync(process.argv[2],'utf8')));
// ===== Kumulative Match-KDA über mehrere Phasen =====
const deathEv={ek:1,tk:0,k:0,d:1,a:0,gold:-500};
let tot=api.MV2_START;const seqK=[];
for(let ph=0;ph<3;ph++){tot=api.applyEv(tot,deathEv);seqK.push(api.mapChips(deathEv,'EVEN',tot).find(c=>c.k==='kda').text)}
check('Nach drei Fehlentscheidungen mit Tod zählt das Badge hoch: 💀 KDA: 0/1/0, 0/2/0, 0/3/0 (nicht jedes Mal 0/1/0)',seqK.join(' | ')==='💀 KDA: 0/1/0 | 💀 KDA: 0/2/0 | 💀 KDA: 0/3/0',seqK.join(' | '));
const mixEv=[{k:1,a:0,tk:1,gold:300},{k:0,a:1,tk:1,gold:150},{d:1,ek:1,gold:-500},{d:1,ek:1,gold:-500}];
let t2=api.MV2_START;mixEv.forEach(e=>{t2=api.applyEv(t2,e)});
check('Gemischter Verlauf (Kill, Assist, Tod, Tod): Badge zeigt den Gesamtstand 💀 KDA: 1/2/1',api.mapChips(mixEv[3],'BEHIND',t2).find(c=>c.k==='kda').text==='💀 KDA: 1/2/1'&&t2.k===1&&t2.d===2&&t2.a===1);
check('Ein neues Match startet wieder bei 0/0/0 (MV2_START) und das Badge zeigt 0/1/0 nach dem ersten Tod',api.MV2_START.k===0&&api.MV2_START.d===0&&api.MV2_START.a===0&&api.mapChips(deathEv,'EVEN',api.applyEv(api.MV2_START,deathEv)).find(c=>c.k==='kda').text==='💀 KDA: 0/1/0'&&api.MV2_START.d===0);
check('KDA-Badge auch bei Erfolg: Kill/Assist zeigt [⚔️ KDA: 1/0/0] (kumulativ, grün); ohne Kill, Assist und Tod erscheint kein KDA-Badge',(()=>{const tt=api.applyEv(api.MV2_START,{k:1,tk:1,gold:300});const c=api.mapChips({k:1,tk:1,gold:300},'AHEAD',tt).find(x=>x.k==='kda');const t2=api.applyEv(tt,{a:1,tk:1,gold:150});const c2=api.mapChips({a:1,tk:1,gold:150},'AHEAD',t2).find(x=>x.k==='kda');return c&&c.text==='⚔️ KDA: 1/0/0'&&c.tone==='good'&&c2.text==='⚔️ KDA: 1/0/1'&&!api.mapChips({gold:100},'AHEAD',t2).some(x=>x.k==='kda')&&api.mapChips({d:1},'EVEN').find(x=>x.k==='kda').text==='💀 KDA: 0/1/0'})());
console.log(res.every(Boolean)?'\nALLE TESTS BESTANDEN':'\nTESTS FEHLGESCHLAGEN: '+res.filter(x=>!x).length);
