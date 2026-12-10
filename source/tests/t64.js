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
clock.setSystemTime(new Date('2026-10-12T10:00:00Z'));
window.scrollTo=()=>{};window.HTMLElement.prototype.scrollIntoView=()=>{};api.Sound&&(api.Sound.play=()=>{});
const SRC0=fs.readFileSync(process.argv[2],'utf8');const SB=SRC0.split('<script type="text/babel">')[1].split('</script>')[0];
const $b=(root,t)=>[...root.querySelectorAll('button')].find(b=>b.textContent.includes(t));
const norm=n=>n.toLowerCase().replace(/[^a-z]/g,'');
// ===== 1) Berechnung =====
const GR=(c,n,t)=>api.masteryGrade(c,n,t||0);
check('Skala: 5/5 S+, 4/5 S, 3/5 A, 2/5 C, 0 bis 1/5 D',[[5,'S+'],[4,'S'],[3,'A'],[2,'C'],[1,'D'],[0,'D']].every(([c,g])=>GR(c,5)===g),[5,4,3,2,1,0].map(c=>GR(c,5)).join());
check('Abgelaufene Zeit senkt 4/5 von S auf A und 3/5 von A auf B (2/5 und schlechter bleiben)',GR(4,5,1)==='A'&&GR(3,5,1)==='B'&&GR(2,5,1)==='C'&&GR(5,5,0)==='S+'&&GR(1,5,2)==='D');
check('Die Skala gilt proportional auch für andere Lauflängen (3 Runden: 3/3 S+, 2/3 A; 10 Runden: 8/10 S, 4/10 C)',GR(3,3)==='S+'&&GR(2,3)==='A'&&GR(8,10)==='S'&&GR(4,10)==='C'&&GR(0,0)==='D');
check('Konsistent mit dem Ranked-Modus: dieselben Buchstaben (S+, S, A, B, C) wie mv2Grade, plus D für Mastery',['S+','S','A','B','C'].every(g=>['S+','S','A','B','C','D'].includes(g))&&api.mv2Grade(5,0)==='S+'&&api.mv2Grade(4,1)==='S'&&GR(5,5)===api.mv2Grade(5,0)&&GR(4,5)===api.mv2Grade(4,1));
check('Beschreibungen für alle sechs Noten vorhanden (Titel und Satz), in Deutsch',['S+','S','A','B','C','D'].every(g=>api.GRADE_INFO[g]&&api.GRADE_INFO[g][0].length>3&&api.GRADE_INFO[g][1].length>20));
const rgb=g=>JSON.stringify(api.GRADE_STYLE[g]);
check('Farbcodierung: S+/S Gold und Cyan, A Blau, B Gelb, C/D Rot (Glow)',/rgba\(200,155,60/.test(rgb('S+'))&&/rgba\(10,200,185/.test(rgb('S+'))&&/rgba\(200,155,60/.test(rgb('S'))&&/rgba\(10,200,185/.test(rgb('S'))&&/rgba\(76,154,235/.test(rgb('A'))&&/rgba\(184,155,60/.test(rgb('B'))&&/rgba\(232,64,87/.test(rgb('C'))&&/rgba\(192,40,59/.test(rgb('D')));
check('MP-Bonus: S+ +50, S +25, sonst keiner; Basis unverändert (350, 300, 150, 150, 50, 50)',api.GRADE_MP_BONUS['S+']===50&&api.GRADE_MP_BONUS.S===25&&!api.GRADE_MP_BONUS.A&&[[5,350],[4,300],[3,150],[2,50],[1,50],[0,50]].every(([c,m])=>api.masteryGain(c,5)===m));
// ===== 2) Im Spiel: voller Mastery-Lauf und End-Screen =====
const seed=()=>{LS.clear();LS.setItem('braingap.v2',JSON.stringify({rank:{step:12,lp:30},history:[],hearts:0,profile:{name:'Tester',role:'Toplane',champion:'Jax',status:'online',note:'',startStep:12,hiddenMmr:1250,winStreak:0,icon:29},mastery:{},xp:0,placement:{played:0,wins:0,done:true},vip:false}))};
const run=(plan,lang)=>{   // plan: Array aus 'r' (richtig), 'w' (falsch), 't' (Zeit abgelaufen)
  seed();document.body.innerHTML='<div id="root"></div>';const app=mountEl(React.createElement(api.App));if(lang==='en')api.flushDom();
  const bt=re=>[...app.c.querySelectorAll('button')].find(b=>re.test(b.textContent));
  click([...app.c.querySelectorAll('button')].find(b=>/Champion Mastery (Modus|Mode)/.test(b.textContent)&&!b.getAttribute('aria-label')));
  click(app.c.querySelector('[data-start-mastery]'));tickSec(4);
  const ctxOf=x=>lang==='en'?api.bankRender(x._bank.arch,x._bank.ctx,'en').context:x.context;
  for(let st=0;st<plan.length;st++){
    const all=Object.values(api.DYN).filter(s=>s._bank);let sc=null;for(let i=all.length-1;i>=0;i--)if(app.c.textContent.includes(ctxOf(all[i]))){sc=all[i];break}
    if(!sc)return {app,fail:'Szenario '+(st+1)};
    if(plan[st]==='t'){for(let k=0;k<200&&!document.querySelector('[data-feedback]');k++)tick(1000)}
    else{const idx=sc.options.findIndex(o=>plan[st]==='r'?o.lpChange>0:o.lpChange<0);click([...app.c.querySelectorAll('button[data-silent]')][idx]);tick(300)}
    const nx=document.querySelector('[data-feedback-next]');if(nx)click(nx);
  }
  return {app};
};
const read=app=>{const c=app.c;const b=c.querySelector('[data-endcard] [data-grade]');return {badge:b,grade:b&&b.getAttribute('data-grade'),size:b&&b.getAttribute('data-grade-size'),all:c.querySelectorAll('[data-grade]').length,title:(c.querySelector('[data-grade-title]')||{}).textContent,desc:(c.querySelector('[data-grade-desc]')||{}).textContent,label:(c.querySelector('[data-grade-label]')||{}).textContent,mp:(c.querySelector('[data-end="lp"]')||{}).textContent,bonus:(c.querySelector('[data-mp-bonus]')||{}).textContent,head:(c.textContent.match(/VICTORY|DEFEAT/)||[])[0],aria:b&&b.getAttribute('aria-label')}};
const CASES=[['rrrrr','S+',400,true],['rrrrw','S',325,true],['rrrww','A',150,true],['rrwww','C',50,false],['rwwww','D',50,false],['wwwww','D',50,false]];
let res64=[];
for(const [pl,g,mp,bonus] of CASES){
  const r=run(pl.split(''));if(r.fail){res64.push([pl,r.fail]);continue}
  const o=read(r.app);res64.push([pl,o]);
  check('Lauf '+pl.toUpperCase()+' ('+pl.split('').filter(x=>x==='r').length+'/5 richtig): Note '+g+' im DOM, '+mp+' MP'+(bonus?'':' (kein Bonus)'),o.grade===g&&o.all===1&&parseInt((o.mp||'').replace(/\D/g,''))===mp&&(!(g==='S+'||g==='S')?!o.bonus:/\+(50|25) MP/.test(o.bonus||'')),JSON.stringify({g:o.grade,mp:o.mp,all:o.all,bonus:o.bonus}));
  r.app.unmount();
}
// Darstellung bei Sieg und Niederlage
{const rr=run('rrrrr'.split(''));const o=read(rr.app);const st=api.GRADE_STYLE['S+'];
 check('Sieg (5/5): großes Badge S+ (60 px), Gold/Cyan-Glow, Titel "Perfektes Spiel", Satz, Beschriftung "Leistungsnote", Kopfzeile VICTORY',o.size==='lg'&&/h-\[60px\] w-\[60px\]/.test(o.badge.className)&&o.badge.style.borderColor!==''&&/rgba\(200,\s*155,\s*60/.test(o.badge.style.boxShadow)&&/rgba\(10,\s*200,\s*185/.test(o.badge.style.boxShadow)&&o.title==='Perfektes Spiel'&&/Makellose Entscheidungen/.test(o.desc)&&o.label==='Leistungsnote'&&o.head==='VICTORY',JSON.stringify({s:o.size,t:o.title,h:o.head}));
 check('Beschriftung für Barrierefreiheit: aria-label "Leistungsnote: S+ · Perfektes Spiel"',o.aria==='Leistungsnote: S+ · Perfektes Spiel',o.aria);
 const c=rr.app.c;const idx=['grade','counter','level'].map(k=>c.querySelector('[data-reveal="'+k+'"]'));const d=idx.map(e=>e&&parseInt(e.style.animationDelay));
 check('Gestaffelte Einblendung: Note 120 ms, MP-Zähler 260 ms, Stufenbalken 420 ms (opacity und transform), Beschreibung 300 ms',idx.every(Boolean)&&d.join()==='120,260,420'&&idx.every(e=>/hx-reveal/.test(e.className))&&parseInt(c.querySelector('[data-grade-desc]').style.animationDelay)===300,d.join());
 rr.app.unmount()}
{const ww=run('wwwww'.split(''));const o=read(ww.app);
 check('Niederlage (0/5): Badge D in Rot mit Glow, Titel "Fehlerreich", Kopfzeile DEFEAT, Trost-MP, lesbare Beschreibung',o.grade==='D'&&o.head==='DEFEAT'&&/rgba\(192,\s*40,\s*59/.test(o.badge.style.boxShadow)&&o.title==='Fehlerreich'&&/Hohe Fehlerquote/.test(o.desc),JSON.stringify({g:o.grade,h:o.head}));
 ww.app.unmount()}
{const cc=run('rrwww'.split(''));const o=read(cc.app);
 check('2/5 richtig: Note C in Rot, Titel "Wackelig"',o.grade==='C'&&/rgba\(232,\s*64,\s*87/.test(o.badge.style.boxShadow)&&o.title==='Wackelig');cc.app.unmount()}
{const aa=run('rrrww'.split(''));const o=read(aa.app);
 check('3/5 richtig: Note A in Blau, Titel "Stark"',o.grade==='A'&&/rgba\(76,\s*154,\s*235/.test(o.badge.style.boxShadow)&&o.title==='Stark');aa.app.unmount()}
// Zeitüberschreitung
{const t1=run('rrrrt'.split(''));const o=read(t1.app);
 check('4/5 richtig und eine abgelaufene Zeit: Note A statt S (Zeit ist ein Fehler), kein MP-Bonus (300 MP)',!t1.fail&&o.grade==='A'&&parseInt((o.mp||'').replace(/\D/g,''))===300&&!o.bonus,JSON.stringify({g:o.grade,mp:o.mp}));t1.app.unmount()}
{const t2=run('rrrtw'.split(''));const o=read(t2.app);
 check('3/5 richtig mit einer abgelaufenen Zeit: Note B in Gelb (150 MP)',!t2.fail&&o.grade==='B'&&/rgba\(184,\s*155,\s*60/.test(o.badge.style.boxShadow)&&parseInt((o.mp||'').replace(/\D/g,''))===150,JSON.stringify({g:o.grade,mp:o.mp}));t2.app.unmount()}
// Speicher: MP inklusive Bonus
{const r=run('rrrrr'.split(''));tick(2000);const sv=JSON.parse(LS.getItem('braingap.v2')||'{}');
 check('Gespeichert: nach einem S+-Lauf stehen 400 MP (350 plus 50 Bonus) bei Jax, die Historie nennt 400 MP',(sv.mastery&&sv.mastery.Jax&&sv.mastery.Jax.mp)===400&&Array.isArray(sv.history)&&sv.history[0]&&sv.history[0].mp===400,JSON.stringify({m:sv.mastery,h:sv.history&&sv.history[0]}));r.app.unmount()}
// ===== 3) Ranked: gemeinsames Badge =====
{seed();document.body.innerHTML='<div id="root"></div>';LS.setItem('braingap.v2',JSON.stringify({...JSON.parse(LS.getItem('braingap.v2')),hearts:3,profile:{...JSON.parse(LS.getItem('braingap.v2')).profile,role:'Midlane',champion:'Lux'}}));
 const m2=mountEl(React.createElement(api.App));
 click([...m2.c.querySelectorAll('button')].find(b=>b.textContent.includes('Ranked Match')&&!b.getAttribute('aria-label')));
 const dlg=m2.c.querySelector('[role="dialog"]');click($b(dlg,'Match-Simulation'));click([...dlg.querySelectorAll('button')].find(b=>b.textContent.trim()==='Mid'));click([...dlg.querySelectorAll('button')].find(b=>b.textContent.trim()==='Start'));click($b(m2.c,'Annehmen'));click($b(m2.c,'Bestätigen: Lux'));
 toPlan(m2);click(planBtn(m2,true));click($b(m2.c,'Phase 1 starten'));
 const curMv=()=>{const all=Object.values(api.DYN).filter(s=>s.mv2);for(let i=all.length-1;i>=0;i--)if(m2.c.textContent.includes(all[i].context))return all[i];return null};
 for(let ph=1;ph<=5;ph++){const sc=curMv();const idx=sc.options.findIndex(o=>o.lpChange>0);click([...m2.c.querySelectorAll('button[data-silent]')][idx]);tick(300);click(document.querySelector('[data-feedback-next]'))}
 const b=m2.c.querySelector('[data-grade]');
 check('Ranked: das Match-Ergebnis nutzt dasselbe Hextech-Badge (kleine Variante, Note S+ bei 5/5, Farbcodierung)',!!b&&b.getAttribute('data-grade-size')==='sm'&&b.getAttribute('data-grade')==='S+'&&/rgba\(200,\s*155,\s*60/.test(b.style.boxShadow)&&m2.c.querySelectorAll('[data-grade]').length===1,b&&b.getAttribute('data-grade'));
 m2.unmount()}
// ===== 4) Englisch =====
api.setLangGlobal('en');
{const e=run('rrrrr'.split(''),'en');api.flushDom();const o=read(e.app);
 check('Englisch: "Performance Grade", Titel "Perfect game", Satz und Bonus-Zeile "incl. +50 MP performance bonus" übersetzt',o.label==='Performance Grade'&&o.title==='Perfect game'&&/Flawless decisions in every phase\./.test(o.desc)&&/incl\. \+50 MP performance bonus/.test(o.bonus||''),JSON.stringify({l:o.label,t:o.title,b:o.bonus}));
 check('Englisch: aria-label "Performance Grade: S+ · Perfect game"',o.aria==='Performance Grade: S+ · Perfect game',o.aria);e.app.unmount()}
{const e=run('wwwww'.split(''),'en');api.flushDom();const o=read(e.app);
 check('Englisch bei Niederlage: Titel "Error-prone", Satz "High error rate: time to revisit the basics."',o.grade==='D'&&o.title==='Error-prone'&&/High error rate: time to revisit the basics\./.test(o.desc),JSON.stringify({t:o.title}));e.app.unmount()}
api.setLangGlobal('de');
// ===== 5) Quelltext =====
const css=SRC0;
check('Animation hxgrade nur mit opacity und transform, Reduced-Motion schaltet sie ab',(()=>{const m=css.match(/@keyframes hxgrade \{([^]*?\})\s*\}/);return m&&/opacity/.test(m[0])&&/transform/.test(m[0])&&!/(width|height|margin|padding|top|left|font)/.test(m[0])})()&&/prefers-reduced-motion: reduce\) \{ \.hx-grade \{ animation:none; \} \}/.test(css));
check('Quelltext: Note aus den korrekten Runden (masteryGrade(correct, n, timeouts)), MP-Bonus nur für Mastery-Läufe',/masteryGrade\(correct, n, opt\.timeouts/.test(SB)&&/GRADE_MP_BONUS\[grade\]/.test(SB)&&/isMastery \? v\.grade : null/.test(SB));
console.log(res.every(Boolean)?'\nALLE TESTS BESTANDEN':'\nTESTS FEHLGESCHLAGEN: '+res.filter(x=>!x).length);
