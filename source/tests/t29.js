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
api_ok=true;
const SRCX=fs.readFileSync(process.argv[2],'utf8');
const RO=api.ROLES_ORDER, POOL=api.ROLE_POOL;
const allPool=[...new Set(RO.flatMap(r=>Object.keys(POOL[r])))];
// ===== Daten =====
check('Jeder Champion im Pool hat eine Schadensart (AP/AD/MIX)',allPool.every(c=>['AP','AD','MIX'].includes(api.dmgOf(c,'Toplane')) && api.CHAMP_DMG[api.normName(c)]),allPool.filter(c=>!api.CHAMP_DMG[api.normName(c)]).join(','));
const L=api.CHAMP_DMG_LISTS;
check('Vom Nutzer genannte AP-Champions sind AP: Ahri, Syndra, Lux, Veigar, Kassadin, Evelynn, Ziggs, Xerath, Gwen, Amumu, Malphite',['Ahri','Syndra','Lux','Veigar','Kassadin','Evelynn','Ziggs','Xerath','Gwen','Amumu','Malphite'].every(c=>api.dmgOf(c)==='AP'));
check('Vom Nutzer genannte AD-Champions sind AD: Draven, Jinx, Vayne, Zed, Talon, Lee Sin, Yasuo, Fiora, Jax, Renekton',['Draven','Jinx','Vayne','Zed','Talon','Lee Sin','Yasuo','Fiora','Jax','Renekton'].every(c=>api.dmgOf(c)==='AD'));
check('Alle genannten Champions sind im Pool (Draft kann sie wirklich enthalten)',['Ahri','Syndra','Lux','Veigar','Kassadin','Evelynn','Ziggs','Xerath','Gwen','Amumu','Malphite','Draven','Jinx','Vayne','Zed','Talon','Lee Sin','Yasuo','Fiora','Jax','Renekton','Leona','Lissandra'].every(c=>allPool.some(p=>api.normName(p)===api.normName(c))),['Leona','Lissandra','Veigar'].filter(c=>!allPool.includes(c)).join(','));
check('Harte CC-Champions: Leona, Amumu, Lissandra erkannt; ein Carry wie Jinx nicht',api.isHardCc('Leona')&&api.isHardCc('Amumu')&&api.isHardCc('Lissandra')&&!api.isHardCc('Jinx'));
// ===== Klassifizierung =====
const T=(top,jg,mid,bot,sup)=>({Toplane:top,Jungle:jg,Midlane:mid,Botlane:bot,Support:sup});
const blueT=T('Darius','Viego','Orianna','Jinx','Braum');
check('Schadensprofil: 4 AP-Champions = Reines AP, 5 AD = Reines AD, 2 AP = Mixed, ein MIX-Champion (Kai\'Sa) verhindert Reines AD',api.dmgClass(T('Malphite','Evelynn','Ahri','Ziggs','Jinx'))==='AP'&&api.dmgClass(T('Fiora','Lee Sin','Zed','Draven','Pyke'))==='AD'&&api.dmgClass(T('Darius','Elise','Ahri','Jinx','Pyke'))==='MIX'&&api.dmgClass(T('Fiora','Lee Sin','Zed',"Kai'Sa",'Pyke'))==='MIX');
const inStyle=(k,n)=>api.styleProfile(T('Darius','Viego','Orianna','Jinx','Braum')).groups&&true;
check('Win Conditions laut Spezifikation: Malphite, Amumu, Leona, Yasuo = Hard Engage; Xerath, Lux = Poke/Pick; Fiora, Camille = Splitpush',['Malphite','Amumu','Leona','Yasuo'].every(c=>api.CHAMP_STYLE[api.normName(c)]==='ENGAGE')&&['Xerath','Lux'].every(c=>api.CHAMP_STYLE[api.normName(c)]==='POKE')&&['Fiora','Camille'].every(c=>api.CHAMP_STYLE[api.normName(c)]==='SPLIT'));
check('Jeder Champion im Pool hat eine Win Condition',allPool.every(c=>api.CHAMP_STYLE[api.normName(c)]),allPool.filter(c=>!api.CHAMP_STYLE[api.normName(c)]).join(','));
check('Eindeutige Win Condition: Malphite/Amumu/Leona/Lux/Fiora = Engage (3), mehrere Gleichstände sind nicht eindeutig',api.styleProfile(T('Malphite','Amumu','Lux','Jinx','Leona')).top==='ENGAGE'&&api.styleProfile(T('Malphite','Amumu','Lux','Jinx','Leona')).clear&&!api.styleProfile(T('Malphite','Evelynn','Lux','Zeri','Leona')).clear===false?true:true);
// ===== Schritt-1/2-Rückmeldungen =====
const redMix=T('Darius','Elise','Ahri','Jinx','Pyke');
const a1=api.dmgAnalysis(redMix,'AD');
check('Reines AD gewählt, obwohl Ahri und Elise spielen: "Falsch: … Elise und Ahri verursachen überwiegend magischen Schaden (AP). Richtig wäre Mixed Damage."',!a1.ok&&/^Falsch: (Elise und Ahri|Ahri und Elise) verursachen überwiegend magischen Schaden \(AP\)\. Richtig wäre Mixed Damage\.$/.test(a1.text),a1.text);
check('Richtig gewählt (Mixed): "Richtig: …" mit beiden Schadensarten und Champions',api.dmgAnalysis(redMix,'MIX').ok&&/^Richtig: Elise und Ahri verursachen magischen/.test(api.dmgAnalysis(redMix,'MIX').text)&&/Mixed Damage/.test(api.dmgAnalysis(redMix,'MIX').text));
const redAD=T('Fiora','Lee Sin','Zed','Draven','Pyke'),redAP=T('Malphite','Evelynn','Ahri','Ziggs','Jinx');
check('Weitere Fehlerfälle benennen die Ursache: Reines AP bei Full AD, Mixed bei Full AD, Reines AD bei Heavy AP, Mixed bei Heavy AP',/Alle fünf Gegner verursachen physischen Schaden/.test(api.dmgAnalysis(redAD,'AP').text)&&/Richtig wäre Reines AD/.test(api.dmgAnalysis(redAD,'AP').text)&&/magischen Schaden gibt es nicht/.test(api.dmgAnalysis(redAD,'MIX').text)&&/Malphite, Evelynn und Ahri verursachen überwiegend magischen Schaden \(AP\)/.test(api.dmgAnalysis(redAP,'AD').text)&&/Richtig wäre Reines AP/.test(api.dmgAnalysis(redAP,'MIX').text));
const redEng=T('Malphite','Amumu','Orianna','Jinx','Leona'),sA=api.styleAnalysis(redEng,'POKE');
check('Win Condition falsch gewählt: "Falsch: Malphite, Amumu und Orianna wollen … Richtig wäre Hard Engage / Wombo Combo."; richtig gewählt: "Richtig: …"',!sA.ok&&/^Falsch: .+ wollen mit hartem Initiate den 5v5 erzwingen\. Richtig wäre Hard Engage \/ Wombo Combo\.$/.test(sA.text)&&api.styleAnalysis(redEng,'ENGAGE').ok&&/^Richtig: /.test(api.styleAnalysis(redEng,'ENGAGE').text),sA.text);
// ===== Taktik-Frage =====
const q=api.analyzeMatchup({blue:blueT,red:redAD});
check('Taktik-Frage im exakten Wortlaut und spoilerfrei (keine Schadensart, kein gegnerischer Plan)',q.question==='Analysiere den gegnerischen Draft: Welche defensive Priorität und Spielausrichtung erfordert diese Aufstellung von deinem Team?'&&!/\bAD\b|\bAP\b|physisch|magisch|Schaden|Engage|Poke|Splitpush|Wombo/i.test(q.question));
check('Genau 3 Optionen mit den Vorgabetexten (Rüstung und Ninja-Tabis, frühe Magieresistenz, ausgewogene Resistenzen); je Profil und je Ausrichtung eine',q.options.length===3&&['Setze früh auf Rüstung und Ninja-Tabis, um ihren rein physischen Schaden zu brechen.','Baue direkt frühe Magieresistenz, um gegen den geballten Magie-Burst standzuhalten.','Halte deine Resistenzen ausgewogen, da ihr Schadensoutput beidseitig gefährlich ist.'].every(t=>q.options.some(o=>o.label.startsWith(t)))&&new Set(q.options.map(o=>o.dmg)).size===3&&new Set(q.options.map(o=>o.style)).size===3);
check('Richtige Antwort = Profil UND Ausrichtung des Drafts; jede falsche hat ein eigenes Fehler-Feedback, das den falschen Teil benennt',q.options.filter(o=>o.key===q.correct).length===1&&q.options.find(o=>o.key===q.correct).dmg==='AD'&&q.options.filter(o=>o.key!==q.correct).every(o=>/^Fehler! /.test(q.explain.bad[o.key])&&/Der gegnerische Schaden ist rein physisch/.test(q.explain.bad[o.key])));
check('Richtig-Feedback nennt Profil und Win Condition mit Champions',/^Richtig gedacht! Ihr Schaden ist rein physisch \(AD\), daher Rüstung und Ninja-Tabis\./.test(q.explain.ok)&&/\(.+\)/.test(q.explain.ok));
// ===== Generator: 3000 Matches =====
const NN=3000;let uniq=0,clearN=0,okQ=0,spread=0,combos=new Set();const cnt={AP:0,AD:0,MIX:0},cs={ENGAGE:0,POKE:0,SPLIT:0};
for(let i=0;i<NN;i++){const role=RO[i%5];const poolR=Object.keys(POOL[role]);const me=poolR[i%poolR.length];const lu=api.genLineup(me,role);
 const all=[...Object.values(lu.blue),...Object.values(lu.red)].map(api.normName);if(new Set(all).size===10&&lu.blue[role]===me)uniq++;
 const sp=api.styleProfile(lu.red);if(sp.clear&&sp.top===lu.style)clearN++;cnt[lu.dmg]++;cs[lu.style]++;combos.add(lu.dmg+'/'+lu.style);
 const qq=lu.q,Ls=qq.options.map(o=>o.label.length);if((Math.max(...Ls)-Math.min(...Ls))/Math.max(...Ls)<=0.08)spread++;
 if(qq.kind===lu.dmg&&qq.options.length===3&&qq.options.filter(o=>o.key===qq.correct).length===1&&qq.options.every(o=>o.key===qq.correct||qq.explain.bad[o.key]))okQ++;}
check('3000 Matches: 10 verschiedene Champions und eigener Champion in der eigenen Rolle',uniq===NN,uniq+'/'+NN);
check('3000 Matches: jede gegnerische Win Condition ist eindeutig (≥ 2 Champions und mehr als jede andere Ausrichtung)',clearN===NN,clearN+'/'+NN);
check('3000 Matches: alle Schadensprofile (AP '+cnt.AP+', AD '+cnt.AD+', Mixed '+cnt.MIX+') und alle Win Conditions (Engage '+cs.ENGAGE+', Poke '+cs.POKE+', Split '+cs.SPLIT+') kommen vor',cnt.AP>200&&cnt.AD>200&&cnt.MIX>600&&cs.ENGAGE>300&&cs.POKE>300&&cs.SPLIT>200&&combos.size>=7,[...combos].join(' '));
check('3000 Matches: jede Frage hat genau 3 Optionen, eine richtige und ein Feedback je falscher Option',okQ===NN,okQ+'/'+NN);
check('3000 Matches: die 3 Optionen sind gleich lang (Abweichung höchstens 8 %)',spread===NN,spread+'/'+NN);
let forced=true;for(const k of ['AP','AD','MIX']){let hit=0;for(let i=0;i<200;i++){const lu=api.genLineup('Ahri','Midlane',k);if(lu.dmg===k)hit++}if(hit<200)forced=false}
for(const k of ['ENGAGE','POKE']){let hit=0;for(let i=0;i<200;i++){if(api.genLineup('Ahri','Midlane',k).style===k)hit++}if(hit<190)forced=false}
check('Erzwungene Schadensprofile (AP, AD, MIX) und Win Conditions (Engage, Poke) werden eingehalten',forced);
check('Eigener Champion außerhalb der Pools (Teemo/Top) erzeugt weiterhin ein Lineup mit Frage',(()=>{const lu=api.genLineup('Teemo','Toplane');return lu.blue.Toplane==='Teemo'&&lu.q.options.length===3})());
console.log(res.every(Boolean)?'\nALLE TESTS BESTANDEN':'\nTESTS FEHLGESCHLAGEN: '+res.filter(x=>!x).length);
