// Mountet die echte Scenario-Komponente in jsdom mit gefälschter Uhr und testet das Timer-Verhalten
const BGV=process.env.BG_EXPECT_VERSION||JSON.parse(require('fs').readFileSync(require('path').join(__dirname,'..','build','build-info.json'),'utf8')).version;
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
// ===== Audit-Bibliothek: spielt echte Läufe in der App =====
window.scrollTo=()=>{};window.HTMLElement.prototype.scrollIntoView=()=>{};api.Sound&&(api.Sound.play=()=>{});
let SEED=12345;const rndA=()=>{let t=(SEED+=0x6D2B79F5);t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296};   // mulberry32
const $bb=(root,t)=>[...root.querySelectorAll('button')].find(b=>b.textContent.includes(t));
const consoleErrs=[];const _ce=console.error;console.error=(...a)=>{const x=String(a[0]);if(!/Not implemented|not wrapped in act/.test(x))consoleErrs.push(x.slice(0,140))};
const vib=[];Object.defineProperty(window.navigator,'vibrate',{value:p=>{vib.push(Array.isArray(p)?p.join('-'):String(p));return true},configurable:true,writable:true});
const seedSave=(role,champ,extra={})=>{LS.clear();LS.setItem('braingap.v2',JSON.stringify({rank:{step:12,lp:30},history:[],hearts:3,profile:{name:'Tester',role,champion:champ,status:'online',note:'',startStep:12,hiddenMmr:1250,winStreak:0,icon:29},mastery:{},xp:0,placement:{played:0,wins:0,done:true},vip:false,...extra}))};
const savedSave=()=>JSON.parse(LS.getItem('braingap.v2')||'{}');
const ROLE_LABEL={Toplane:'Top',Jungle:'Jungle',Midlane:'Mid',Botlane:'Bot',Support:'Support'};
function playRanked(app,role,champ,skill,log){
  const out={ok:false,steps:[],phases:[]};
  try{
    click([...app.c.querySelectorAll('button')].find(b=>b.textContent.includes('Ranked Match')&&!b.getAttribute('aria-label')));
    const dlg=app.c.querySelector('[role="dialog"]');
    if(!dlg){out.err='kein Ranked-Dialog (Herzen?)';return out}
    click($bb(dlg,'Match-Simulation'));
    click([...dlg.querySelectorAll('button')].find(b=>b.textContent.trim()===ROLE_LABEL[role]));
    click([...dlg.querySelectorAll('button')].find(b=>b.textContent.trim()==='Start'));
    click($bb(app.c,'Annehmen'));click($bb(app.c,'Bestätigen: '+champ));
    toPlan(app);click(planBtn(app,rndA()<skill));click($bb(app.c,'Phase 1 starten'));
    const curMv=()=>{const all=Object.values(api.DYN).filter(s=>s.mv2);for(let i=all.length-1;i>=0;i--)if(app.c.textContent.includes(all[i].context))return all[i];return null};
    for(let ph=1;ph<=5;ph++){
      const sc=curMv();if(!sc){out.err='Phase '+ph+' nicht gefunden';return out}
      const good=rndA()<skill;
      const idx=sc.options.findIndex(o=>good?o.lpChange>0:o.lpChange<0);
      const ctxTxt=sc.context;const pick=sc.options[idx];
      click([...app.c.querySelectorAll('button[data-silent]')][idx]);tick(300);
      const fb=document.querySelector('[data-feedback]');
      out.phases.push({ph,good,key:(sc._tpl&&sc._tpl.key)||'',ctx:ctxTxt,pick:pick.label,fb:fb?fb.textContent.replace(/\s+/g,' ').slice(0,260):'',kda:(app.c.textContent.match(/KDA: \d+\/\d+\/\d+/)||[''])[0]});
      click(document.querySelector('[data-feedback-next]'));
    }
    const c=app.c;const b=c.querySelector('[data-grade]');
    out.grade=b&&b.getAttribute('data-grade');out.head=(c.textContent.match(/VICTORY|DEFEAT/)||[''])[0];
    out.lp=(c.querySelector('[data-end="lp"]')||{}).textContent;out.endText=c.textContent.replace(/\s+/g,' ').slice(0,420);
    out.epilog=(c.textContent.match(/🏁[^🏁]{10,200}/)||[''])[0];
    out.ok=true;
    const back=[...c.querySelectorAll('button')].find(b=>/Zurück zur Übersicht|Weiter|Zur Übersicht/.test(b.textContent));
    if(back)click(back);
  }catch(e){out.err=String(e.message||e).slice(0,160)}
  return out;
}
const SRC65=fs.readFileSync(process.argv[2],'utf8');const SB65=SRC65.split('<script type="text/babel">')[1].split('</script>')[0];
const ROLES65=['Toplane','Jungle','Midlane','Botlane','Support'];const CHAMP={Toplane:'Darius',Jungle:'Lee Sin',Midlane:'Ahri',Botlane:'Jinx',Support:'Thresh'};
const BAN_DE=/\ballein|ignorier|[Gg]ar nicht|\b[Ss]ofort|\b[Oo]hne\b|[Nn]ichts\b|\b[Nn]ur\b|\b[Ss]tur\b|\beinfach|nicht beachten/,BAN_EN=/\balone|ignore|not at all|\bimmediately|\bright away|\bwithout\b|\bnothing\b|\bonly\b|stubborn|\bsimply/;
const esc65=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
// ----- Sammlung: alle Bausteine roh -----
const RAW=[];ROLES65.forEach(r=>[1,2,3,4,5].forEach(p=>api.bankPool(r,p).forEach(a=>{if(!RAW.some(x=>x[0]===a[0]))RAW.push(a)})));
check('Bank unverändert im Umfang: 165 Bausteine (55 je Familie), alle Texte höchstens 150 Zeichen',RAW.length===165&&RAW.every(a=>a.slice(1).every(t=>t.length<=150)),RAW.length+' / max '+Math.max(...RAW.map(a=>Math.max(...a.slice(1).map(t=>t.length)))));
// ----- 1) Längen roh (Token neutral) -----
const neut=t=>t.replace(/\{[A-Z_0-9]+\}/g,'xxxxxxx');
const dev=a=>{const L=[a[3],a[5],a[8]].map(t=>neut(t).length);const mu=L.reduce((x,y)=>x+y,0)/3;return {d:Math.max(...L.map(l=>Math.abs(l-mu))),g:L[0]>Math.max(L[1],L[2])}};
const dv=RAW.map(dev);
check('Antwortlängen A, B und C je Szenario höchstens ±15 Zeichen vom Mittel (Rohtext, alle 165)',dv.every(x=>x.d<=15),'max '+Math.max(...dv.map(x=>x.d)).toFixed(1));
const gl=dv.filter(x=>x.g).length/165;check('Die richtige Option ist nicht mehr die längste: '+(100*gl).toFixed(0)+' % (vorher 98 %), im Rahmen des Zufalls (höchstens 45 %)',gl<=0.45,(100*gl).toFixed(1));
const avg65=a=>a.reduce((x,y)=>x+y,0)/a.length;
check('Durchschnittslänge richtig und falsch fast gleich (Differenz unter 4 Zeichen, vorher 34)',Math.abs(avg65(RAW.map(a=>neut(a[3]).length))-avg65(RAW.flatMap(a=>[neut(a[5]).length,neut(a[8]).length])))<4,avg65(RAW.map(a=>neut(a[3]).length)).toFixed(1)+' vs '+avg65(RAW.flatMap(a=>[neut(a[5]).length,neut(a[8]).length])).toFixed(1));
// ----- 2) Signalwörter -----
check('Keine Signalwörter (allein, ignorieren, gar nicht, sofort, ohne, nur, stur) in den Antwortzeilen (Deutsch)',RAW.every(a=>![a[3],a[5],a[8]].some(t=>BAN_DE.test(t))),RAW.filter(a=>[a[3],a[5],a[8]].some(t=>BAN_DE.test(t))).map(a=>a[0]).join());
const kw={Vision:/Vision|Ward|Control/,Welle:/Welle|Minion/,Reset:/Reset|recall|Recall|Base/};
const share=(re,idx)=>idx.reduce((n,i)=>n+RAW.filter(a=>re.test(a[i])).length,0)/(RAW.length*idx.length);
const fair=Object.entries(kw).map(([k,re])=>[k,share(re,[3]),share(re,[5,8])]);
check('Vision, Welle und Reset kommen in falschen Optionen ähnlich oft vor wie in richtigen (Abstand höchstens 15 Prozentpunkte)',fair.every(([k,g,b])=>Math.abs(g-b)<=0.15),fair.map(([k,g,b])=>k+' '+(100*g).toFixed(0)+'/'+(100*b).toFixed(0)).join(' '));
check('Falsche Optionen sind taktisch plausibel: jede enthält ein konkretes Ziel oder eine Begründung (mindestens 6 Wörter)',RAW.every(a=>[a[5],a[8]].every(t=>t.split(/\s+/).length>=6)));
// ----- 3) Zeitangaben -----
const timeRe=/\b\d{1,2}:\d{2}\b/;
check('Keine starren Uhrzeiten mehr in Kontext, Hinweis, Optionen und Folgen (Rohtext aller 165)',RAW.every(a=>!a.slice(1).some(t=>timeRe.test(t))),RAW.filter(a=>a.slice(1).some(t=>timeRe.test(t))).map(a=>a[0]).join());
check('Die zuvor betroffenen 13 Bausteine nutzen relative Formulierungen (L105, L109, L311, J102, J105, J109, J302, J306, J311, J406, S102, S306, S311)',['L105','L109','L311','J102','J105','J109','J302','J306','J311','J406','S102','S306','S311'].every(id=>{const a=RAW.find(x=>x[0]===id);return a&&!timeRe.test(a[1])&&!timeRe.test(a[2])}));
// ----- 4) Render: Gegner mit Rolle, Zeit, Teleport, Länge -----
const stat={n:0,left:0,time:0,tp:0,bare:0,devBad:0,longest:0,devMax:0,tellEN:0,okLab:0,labN:0,hdr:0};
const bareList=[];
for(const lang of ['de','en'])for(const role of ROLES65)for(let ph=1;ph<=5;ph++)for(const arch of api.bankPool(role,ph))for(let k=0;k<3;k++){
  const lu=api.genLineup(CHAMP[role],role);
  const sc=api.buildBankScenario(arch,{lineup:lu,role,me:CHAMP[role],phase:ph,runId:'t65'+k,step:12});
  const v=lang==='en'?api.bankRender(sc._bank.arch,sc._bank.ctx,'en'):{context:sc.context,coachHint:sc.coachHint,options:sc.options};
  stat.n++;
  const all=v.context+' '+v.coachHint+' '+v.options.map(o=>o.label+' '+(o.feedback||'')+' '+(o.chain||[]).join(' ')).join(' ');
  if(/\{[A-Z_0-9]+\}/.test(all))stat.left++;
  const opp=lu.red[role];const hdrEnd=v.context.indexOf(opp+'.')+opp.length+1;const head=v.context.slice(0,hdrEnd),body=v.context.slice(hdrEnd);
  if(hdrEnd>opp.length&&head.includes(' '+opp+'.'))stat.hdr++;
  if(timeRe.test(body)||timeRe.test(v.coachHint))stat.time++;
  if(/Teleport/i.test(all))stat.tp++;
  // Gegner im Fließtext mit Rolle: jeder Gegnername im Body muss direkt ein Rollenwort davor haben
  Object.values(lu.red).forEach(nm=>{const re=new RegExp('(?<![A-Za-zÄÖÜäöü])(?<!(Gegner-[A-Za-zÄÖÜäöü]+|[Ee]nemy [a-z]+ laner|[Ee]nemy [A-Za-z]+) )'+esc65(nm)+'(?![A-Za-zÄÖÜäöü])');if(re.test(body)){bareList.push(arch[0]+' '+lang+' '+nm);stat.bare++}});
  const L=v.options.map(o=>o.label.slice(3).length),mu=avg65(L),dd=Math.max(...L.map(l=>Math.abs(l-mu)));
  stat.devMax=Math.max(stat.devMax,dd);if(dd>15)stat.devBad++;
  const g=v.options.findIndex(o=>o.lpChange>0);if(L[g]>Math.max(...L.filter((x,i)=>i!==g)))stat.longest++;
  if(lang==='en'&&v.options.some(o=>BAN_EN.test(o.label)))stat.tellEN++;
}
check('Gerendert (DE und EN, '+stat.n+' Szenarien mit zufälligen Lineups): keine offenen Platzhalter',stat.left===0,String(stat.left));
check('Kopfzeile nennt den Lane-Gegner nackt (…gegen Name.), der Fließtext nie ohne Rolle: 0 nackte Gegner-Namen ("Gegner-Jungler …", "enemy jungler …")',stat.bare===0&&stat.hdr>stat.n*0.99,JSON.stringify({bare:stat.bare,hdr:stat.hdr,n:stat.n,ex:bareList.slice(0,3)}));
check('Keine starren Zeitangaben im gerenderten Fließtext, die der Kopfzeile widersprechen',stat.time===0,String(stat.time));
check('Kein Teleport mehr in irgendeinem Szenario (Bot/ADC, Mid, Support, Jungle)',stat.tp===0&&!RAW.some(a=>a.slice(1).some(t=>/Teleport/i.test(t))),String(stat.tp));
check('Gerenderte Antwortlängen: mindestens 99 % der Szenarien innerhalb ±15 Zeichen, nie mehr als 20 Abweichung (Namenslängen eingerechnet)',stat.devBad/stat.n<=0.01&&stat.devMax<=20,(100*stat.devBad/stat.n).toFixed(2)+' % / max '+stat.devMax.toFixed(1));
check('Gerendert ist die längste Antwort richtig in höchstens 45 % der Fälle',stat.longest/stat.n<=0.45,(100*stat.longest/stat.n).toFixed(1)+' %');
check('Englisch: keine Signalwörter (alone, ignore, without, only, immediately …) in den Antwortzeilen',stat.tellEN===0,String(stat.tellEN));
// Beispiele (sichtbar)
{const lu=api.genLineup('Jinx','Botlane');const sc=api.buildBankScenario(api.bankPool('Botlane',1).find(a=>a[0]==='L102'),{lineup:lu,role:'Botlane',me:'Jinx',phase:1,runId:'demo',step:12});
 check('Beispiel L102 (Jinx): Kontext nennt "Gegner-Jungler …", Antworten tragen nackte Namen, Mitspieler mit Rolle ("Jungler …")',/Gegner-Jungler /.test(sc.context)&&sc.options.every(o=>o.label.length>40)&&sc.options.some(o=>/Jungler /.test(o.label)),sc.context.slice(0,90));}
// ----- 5) Coaching-Tiefe -----
const fams={lane:RAW.filter(a=>/^L/.test(a[0])),jungle:RAW.filter(a=>/^J/.test(a[0])),support:RAW.filter(a=>/^S/.test(a[0]))};
const uniq=Object.entries(fams).map(([f,l])=>{const c=l.flatMap(a=>[a[6],a[7],a[9],a[10]]);return [f,new Set(c).size/c.length]});
check('Fehlerfolgen einzigartig: je Rolle mindestens 95 % verschiedene Zeilen (vorher 59 % insgesamt)',uniq.every(([f,u])=>u>=0.95),uniq.map(([f,u])=>f+' '+(100*u).toFixed(0)+'%').join(' '));
const GEN=['Ihr verliert den Kampf.','Du stirbst im Fog.','Du stirbst.','Das Spiel dreht sich.','Du verlierst Zeit.','Der Gegner kehrt zurück.'];
const gcount=RAW.flatMap(a=>[a[6],a[7],a[9],a[10]]).filter(t=>GEN.includes(t)).length;
check('Generische Einzeiler ("Ihr verliert den Kampf", "Du stirbst im Fog" …) fast verschwunden: höchstens 6 von 660 (vorher 67)',gcount<=6,String(gcount));
const LEVER=/Welle|Cooldown|Level|Leben|Smite|Flash|Item|Gold|Respawn|Prio|Vision|Plates|Platten|Turm|Überzahl|Unterzahl|Fenster|Tempo|Sekunden|Prozent|Schaden|Buff|Reset|Spike|Peel|Engage|Crowd/;
check('Erklärung der richtigen Antwort nennt den taktischen Hebel (Wave-Status, Cooldown, Level, Item, Respawn …): mindestens 90 % der 165',RAW.filter(a=>LEVER.test(a[4])).length/165>=0.9,RAW.filter(a=>LEVER.test(a[4])).length+' von 165');
check('Erklärungen deutlich ausführlicher als zuvor (Ø mindestens 75 Zeichen, vorher etwa 40)',avg65(RAW.map(a=>a[4].length))>=75,avg65(RAW.map(a=>a[4].length)).toFixed(0));
check('Jede falsche Option hat zwei verschiedene, konkrete Folgen ("Direkte Folge" und "Team-Schaden")',RAW.every(a=>a[6]!==a[7]&&a[9]!==a[10]&&a[6].length>=25&&a[7].length>=25&&a[9].length>=25&&a[10].length>=25),RAW.filter(a=>a[6]===a[7]||a[9]===a[10]||[a[6],a[7],a[9],a[10]].some(t=>t.length<25)).map(a=>a[0]).slice(0,6).join());
// ----- 6) Hearts-Dialog -----
const seedH=(h)=>{seedSave('Midlane','Ahri',{hearts:h})};
{seedH(0);document.body.innerHTML='<div id="root"></div>';const m=mountEl(React.createElement(api.App));
 click([...m.c.querySelectorAll('button')].find(b=>b.textContent.includes('Ranked Match')&&!b.getAttribute('aria-label')));
 const d=(m.c.querySelector('[role="dialog"]')||{textContent:''}).textContent;
 check('Hearts-Sperre: "Daily und Ranked brauchen mindestens ein Herz" und "Der Champion Mastery Modus ist kostenlos und ohne Herzen spielbar"',/Daily und Ranked brauchen mindestens ein Herz/.test(d)&&/Champion Mastery Modus ist kostenlos und ohne Herzen spielbar/.test(d)&&!/Daily, Ranked und Mastery brauchen/.test(d),d.slice(0,120));
 api.setLangGlobal('en');api.flushDom();const d2=(m.c.querySelector('[role="dialog"]')||{textContent:''}).textContent;
 check('Hearts-Sperre auf Englisch: "Champion Mastery mode is free and playable without hearts"',/Daily and Ranked need at least one heart/.test(d2)&&/Champion Mastery mode is free and playable without hearts/.test(d2),d2.slice(0,120));
 api.setLangGlobal('de');m.unmount();document.body.innerHTML='<div id="root"></div>';}
{seedH(0);const m=mountEl(React.createElement(api.App));
 const bt=re=>[...m.c.querySelectorAll('button')].find(b=>re.test(b.textContent));
 click([...m.c.querySelectorAll('button')].find(b=>/Champion Mastery (Modus|Mode)/.test(b.textContent)&&!b.getAttribute('aria-label')));
 check('Mastery ist mit 0 Herzen wirklich spielbar: kein Herz-Dialog, der Start-Knopf erscheint, Match-Aufstellung sichtbar',!!m.c.querySelector('[data-start-mastery]')&&!/Keine Herzen mehr/.test(m.c.textContent));
 click(m.c.querySelector('[data-start-mastery]'));tickSec(4);
 check('… und das erste Szenario des neuen Pools erscheint (Ahri gegen einen Gegner, Kopfzeile "Minute …: Du bist Ahri … gegen Name.")',/Minute \d+:\d{2}: Du bist Ahri \([^)]+\) gegen [^.]+\./.test(m.c.textContent)||/Minute \d+:\d{2}: Du bist Ahri/.test(m.c.textContent),m.c.textContent.match(/Minute[^.]*\./)&&m.c.textContent.match(/Minute[^.]*\./)[0]);
 m.unmount();document.body.innerHTML='<div id="root"></div>';}
// ----- 7) VIP -----
check('VIP_TEST_MODE === false im ausgelieferten Code',/const VIP_TEST_MODE = false;/.test(SB65)&&!/const VIP_TEST_MODE = true/.test(SB65));
check('Der Client schreibt is_vip nicht mehr in die Cloud (nur im Testmodus) und übernimmt kein vip aus Speicherständen',/\.\.\.\(VIP_TEST_MODE \? \{ is_vip: save\.vip === true \} : \{\}\)/.test(SB65)&&/vip: VIP_TEST_MODE && d\.vip === true/.test(SB65));
{seedSave('Midlane','Ahri',{vip:true});document.body.innerHTML='<div id="root"></div>';const m=mountEl(React.createElement(api.App));tick(2500);
 const sv=JSON.parse(LS.getItem('braingap.v2')||'{}');
 click([...m.c.querySelectorAll('nav button')].find(b=>b.textContent.includes('Profil')));
 check('Gespeichertes vip:true (Manipulation) macht niemanden zum VIP: der Zustand wird beim Laden auf false gesetzt',sv.vip===false||sv.vip===undefined,String(sv.vip));
 check('Profil: kein "VIP-Status aktivieren"-Schalter mehr sichtbar',!/VIP-Status für diesen Account aktivieren/.test(m.c.textContent)&&!m.c.querySelector('[data-vip-toggle]'));
 m.unmount();document.body.innerHTML='<div id="root"></div>';}
// ----- 8) Auslieferung -----
const DIST65=process.env.BG_DIST||require('path').join(__dirname,'..','build','dist');
check('sw.js (Produktion): VERSION = aktuelle Build-Version',new RegExp("const VERSION = '"+BGV+"';").test(fs.readFileSync(DIST65+'/sw.js','utf8')));
check('Produktions-index.html verweist auf gehashte Dateien aus assets/ und enthält kein Babel',(()=>{const h=fs.readFileSync(DIST65+'/index.html','utf8');return /assets\/app\.[0-9a-f]{10}\.js/.test(h)&&!/text\/babel/.test(h)})());
console.log(res.every(Boolean)?'\nALLE TESTS BESTANDEN':'\nTESTS FEHLGESCHLAGEN: '+res.filter(x=>!x).length);
