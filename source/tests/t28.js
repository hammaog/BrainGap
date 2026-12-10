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
const $b=(root,t)=>[...root.querySelectorAll('button')].find(b=>b.textContent.includes(t));
api.Sound.play=()=>{};window.scrollTo=()=>{};
const GOLD={rank:{step:12,lp:30},history:[],hearts:3,profile:{name:'Tester',role:'Midlane',champion:'Lux',status:'online',note:'',startStep:12,hiddenMmr:1250,winStreak:0,icon:29},mastery:{},xp:0};
const boot=()=>{LS.clear();LS.setItem('braingap.v2',JSON.stringify(GOLD));return mountEl(React.createElement(api.App));};
const slots=(m,sd)=>[...m.c.querySelectorAll(`[data-lineup="${sd}"] [data-champ-slot]`)].map(e=>e.getAttribute('data-champ-slot'));
const play=(m,okAll)=>{click([...m.c.querySelectorAll('button')].find(b=>b.textContent.includes('Ranked Match')&&!b.getAttribute('aria-label')));const d=m.c.querySelector('[role="dialog"]');click($b(d,'Match-Simulation'));click([...d.querySelectorAll('button')].find(b=>b.textContent.trim()==='Mid'));click([...d.querySelectorAll('button')].find(b=>b.textContent.trim()==='Start'));click($b(m.c,'Annehmen'));click($b(m.c,'Bestätigen: Lux'));
 toPlan(m);click(planBtn(m,false));click($b(m.c,'Phase 1 starten'));
 for(let i=0;i<5;i++){const all=Object.values(api.DYN).filter(s=>s.mv2);let sc=null;for(let k=all.length-1;k>=0;k--)if(m.c.textContent.includes(all[k].context)){sc=all[k];break}
  const idx=sc.options.findIndex(o=>okAll?o.lpChange>0:o.lpChange<0);click([...m.c.querySelectorAll('button[data-silent]')][idx]);click(m.c.querySelector('[data-feedback-next]'));}};
const SRCX=fs.readFileSync(process.argv[2],'utf8');
const anc=el=>{const o=[];for(let e=el;e&&e.id!=='root';e=e.parentElement)o.push(e);return o;};

// ===== Niederlage =====
let m=boot();play(m,false);
const scroll=m.c.querySelector('[data-endscreen]'),card=m.c.querySelector('[data-endcard]'),foot=m.c.querySelector('[data-endfooter]');
check('End-Screen-Struktur: Scrollbereich, GENAU eine Header-Karte, fixierte Fußleiste',!!scroll&&m.c.querySelectorAll('[data-endcard]').length===1&&!!foot&&/overflow-y-auto/.test(scroll.className));
check('Alte Kisten sind weg (kein "Aktueller Rang:", kein "Noch … LP bis" als Fließtext, keine 2. Karte mit 80px-Schild)',!m.txt().includes('Aktueller Rang')&&!/Noch \d+ LP bis/.test(m.c.textContent.replace(/aria-label/g,''))&&!/py-3" style=\{\{ background: 'var\(--panel\)'/.test(SRCX)&&!/w-20 h-20/.test(SRCX.slice(SRCX.indexOf('function RunComplete'),SRCX.indexOf('function NoHearts'))));
const st=JSON.parse(LS.getItem('braingap.v2'));const lpDelta=st.rank.lp-30;
check('Karte links: präsentes Emblem (56 px) und Text "Gold 4 (n LP)"',(()=>{const t=card.textContent;const ic=card.querySelector('svg,img');return /Gold \d \(\d+ LP\)/.test(t)&&!!ic&&(ic.getAttribute('width')==='56'||ic.getAttribute('height')==='56'||/56/.test(ic.getAttribute('style')||''))})(),card.textContent.slice(0,60));
const big=card.querySelector('[data-end="lp"]').textContent;
check('Karte rechts: großes rotes "-n LP" (stimmt mit dem gebuchten Rang überein)',/^-\d+ LP$/.test(big)&&parseInt(big)===lpDelta&&/text-4xl/.test(card.querySelector('[data-end="lp"]').className)&&/232, ?64, ?87|var\(--red\)/.test(card.querySelector('[data-end="lp"]').getAttribute('style')),big+' / gebucht '+lpDelta);
const sub=card.querySelector('[data-end-sub]').textContent;
check('Kleine Zeile darunter: "MMR -n ▼ · ❤️ -1"',/^MMR -\d+ ▼ · ❤️ -1$/.test(sub),sub);
const bar=card.querySelector('[role="progressbar"]');
check('Dünner LP-Balken (h-1 = 4 px) unter der Zeile mit Restwert im aria-label',!!bar&&/\bh-1\b/.test(bar.className)&&/^Noch \d+ LP bis /.test(bar.getAttribute('aria-label')),bar&&bar.getAttribute('aria-label'));
const tiles=m.c.querySelector('[data-endtiles]');
check('Stats und Mastery nebeneinander (2-Spalten-Grid), Kacheln mit mehr Innenabstand (px-3, py-3 bis py-3.5)',/grid-cols-2/.test(tiles.className)&&tiles.children.length===2&&tiles.querySelector('[data-matchstats]')&&tiles.querySelector('[data-mastery-tile]')&&[0,1].every(i=>/px-3 py-3 /.test(tiles.children[i].className)&&/py-3\.5/.test(tiles.children[i].className)&&/h-full/.test(tiles.children[i].className)));
check('Verteilung: Scrollbereich verteilt die 4 Blöcke per Flexbox gleichmäßig (flex-col, justify-evenly)',/flex flex-col justify-evenly/.test(scroll.className)&&scroll.children.length===4&&/flex-1/.test(scroll.className)&&/min-h-0/.test(scroll.className));
check('Proportionen: Titel text-4xl (ab 760px Höhe text-5xl), Karte p-3.5 bis p-6, Kachel-Werte text-sm',/text-4xl/.test(scroll.querySelector('.pop').className)&&/min-height:760px\)\]:text-5xl/.test(scroll.querySelector('.pop').className)&&/p-3\.5/.test(card.className)&&/min-height:800px\)\]:p-6/.test(card.className)&&/text-sm/.test(tiles.querySelector('[data-end="kda"]').className)&&/text-3xl/.test(tiles.querySelector('[data-grade]').className));
check('Kachel Match: Note, KDA, Team, Gold sichtbar; Kachel Mastery: Lux-Icon, MP, Fortschritt',!!tiles.querySelector('[data-grade]')&&!!tiles.querySelector('[data-end="kda"]')&&!!tiles.querySelector('[data-end="team"]')&&!!tiles.querySelector('[data-end="gold"]')&&/Lux · Stufe 1 · Novize/.test(tiles.textContent)&&/\+25 MP/.test(tiles.textContent)&&/MP bis Stufe 2/.test(tiles.textContent));
const btn=$b(m.c,'Zurück zur Übersicht');
check('"Zurück zur Übersicht" steckt in der fixierten Fußleiste außerhalb des Scrollbereichs (shrink-0)',foot.contains(btn)&&!scroll.contains(btn)&&/shrink-0/.test(foot.className)&&scroll.nextElementSibling===foot);
const link=$b(scroll,'Phasen-Rückblick');
check('Rückblick: dezenter Textlink (text-xs, unterstrichen) im Scrollbereich, eingeklappt',!!link&&/text-xs/.test(link.className)&&/underline/.test(link.className)&&scroll.contains(link)&&!scroll.querySelector('#breakdown-panel'));
click(link);
check('Aufgeklappt bleibt der Button in der Fußleiste (Rückblick liegt im Scrollbereich)',!!scroll.querySelector('#breakdown-panel')&&foot.contains($b(m.c,'Zurück zur Übersicht')));
check('Frame ist an den Bildschirm gebunden (h-[min(100dvh,820px)]), damit die Fußleiste unten sitzt',/h-\[min\(100dvh,820px\)\]/.test(m.c.firstElementChild.className));
click($b(m.c,'Zurück zur Übersicht'));
check('Button führt ins Dashboard',m.txt().includes('Daily Run'));
m.unmount();
// ===== Sieg =====
m=boot();play(m,true);
const c2=m.c.querySelector('[data-endcard]');const big2=c2.querySelector('[data-end="lp"]').textContent;const sub2=c2.querySelector('[data-end-sub]').textContent;
const st2=JSON.parse(LS.getItem('braingap.v2'));
check('Sieg: großes "+n LP" und kleine Zeile "MMR +n ▲ · ❤️ ±0"',/^\+\d+ LP$/.test(big2)&&/^MMR \+\d+ ▲ · ❤️ ±0$/.test(sub2)&&/VICTORY/.test(m.txt()),big2+' | '+sub2);
check('Sieg: Wert entspricht dem gebuchten LP-Gewinn',(()=>{const d=(st2.rank.step-12)*100+st2.rank.lp-30;return parseInt(big2)===d})(),big2+' vs '+((st2.rank.step-12)*100+st2.rank.lp-30));
m.unmount();
// ===== Mastery-only =====
m=boot();click([...m.c.querySelectorAll('button')].find(b=>b.textContent.includes('Champion Mastery')&&!b.getAttribute('aria-label')));masteryFlow(m.c);
for(let i=0;i<5;i++){click([...m.c.querySelectorAll('button[data-silent]')][0]);click(m.c.querySelector('[data-feedback-next]'));}
const c3=m.c.querySelector('[data-endcard]');
check('Mastery-Ende: Karte zeigt "+n MP" statt LP, "keine LP · Rang bleibt", kein MMR/Herz',/^\+\d+ MP$/.test(c3.querySelector('[data-end="lp"]').textContent)&&c3.querySelector('[data-end-sub]').textContent==='keine LP · Rang bleibt'&&!/MMR|❤️/.test(c3.textContent)&&m.c.querySelector('[data-endtiles]').className.includes('grid-cols-1'));
check('Mastery-Ende: Fußleiste mit Button vorhanden',!!m.c.querySelector('[data-endfooter]')&&!!$b(m.c.querySelector('[data-endfooter]'),'Zurück zur Übersicht'));
m.unmount();
console.log(res.every(Boolean)?'\nALLE TESTS BESTANDEN':'\nTESTS FEHLGESCHLAGEN: '+res.filter(x=>!x).length);
