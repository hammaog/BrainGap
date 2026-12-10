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


const XL='http://www.w3.org/1999/xlink';
// ===== 1) Karte: SVG-Image im 0-100-Raster =====
{const {c}=mount('top_smaragd_02');const svg=c.querySelector('svg[aria-label^="Summoner"]');
 check('SVG-Raster viewBox 0 0 100 100',svg&&svg.getAttribute('viewBox')==='0 0 100 100');
 const mapImg=[...svg.querySelectorAll('image')].find(i=>i.getAttribute('width')==='100%');
 check('Kartenbild: <image width="100%" height="100%"> mit map11.png',!!mapImg&&mapImg.getAttribute('height')==='100%'&&mapImg.getAttribute('href')===api.MAP_URL,mapImg&&mapImg.getAttribute('href'));
 check('Kartenbild hat xlink:href',!!mapImg&&mapImg.getAttributeNS(XL,'href')===api.MAP_URL);
 check('URL ist die offizielle ddragon-Karte 14.20.1',api.MAP_URL==='https://ddragon.leagueoflegends.com/cdn/14.20.1/img/map/map11.png',api.MAP_URL);
 const all=[...svg.querySelectorAll('*')];const idxMap=all.indexOf(mapImg);
 const firstMarker=all.findIndex(e=>e.tagName==='image'&&e!==mapImg||e.tagName==='title'||(e.tagName==='circle'&&e.getAttribute('stroke-dasharray')));
 check('Kartenbild liegt unter allen Markern und dem Gitter',idxMap>=0&&idxMap<firstMarker,`Bild Index ${idxMap}, erster Marker ${firstMarker}`);
 check('Hextech-Color-Grading (brightness/saturate)',/brightness\(.*\).*saturate\(/.test(mapImg.getAttribute('style')||''),mapImg.getAttribute('style'));
 check('Goldener Rahmen und Vignette vorhanden',[...svg.querySelectorAll('rect')].some(r=>r.getAttribute('stroke')==='#C89B3C')&&!!svg.querySelector('radialGradient'));
 check('Fallback-Zeichnung unter dem Bild (Lanes, Fluss, Basen)',svg.querySelectorAll('path').length>=3&&svg.querySelectorAll('circle[r="6.1"]').length===2);
 act(()=>{mapImg.dispatchEvent(new window.Event('error'))});
 check('Ladefehler: nur das Kartenbild verschwindet, Fallback bleibt',![...c.querySelectorAll('svg image')].some(i=>i.getAttribute('width')==='100%')&&c.querySelectorAll('svg path').length>=3);
 const ids=[...c.querySelectorAll('[id]')].map(e=>e.id);check('Alle SVG-IDs eindeutig',new Set(ids).size===ids.length,ids.length+' IDs');}
// Landmarken: Drachen-Pit und Baron-Pit
{const dr=[];const ba=[];for(const r of api.RUNS)for(const m of r.markers){if(m.type==='objective'&&/drache|elder/i.test(m.label))dr.push([r.id,m.x,m.y]);if(m.type==='objective'&&/^baron$/i.test(m.label))ba.push([m.x,m.y]);}
 const offD=dr.filter(([,x,y])=>x!==66||y!==70);check('Alle '+dr.length+' Drachen-/Elder-Marker liegen im Pit (66|70)',offD.length===0,offD.map(d=>d.join(':')).join(' '));
 check('Alle '+ba.length+' Baron-Marker liegen im Baron-Pit (33|30)',ba.every(([x,y])=>x===33&&y===30));
 // Marker-Cluster am Drachen bleiben starr zusammen
 const sc=api.getScenario('quiz_master_04');console.log('   Beispiel Elder-Szenario:',sc.markers.map(m=>`${m.label}(${m.x}|${m.y})`).join(' '));}
// ===== 2) 10 neue Support-Szenarien =====
{const ids=['quiz_silber_04','quiz_silber_05','quiz_gold_07','quiz_gold_08','quiz_platin_05','quiz_platin_06','quiz_smaragd_07','quiz_diamant_07','quiz_diamant_08','quiz_master_05'];
 const S=ids.map(i=>api.getScenario(i));check('10 neue Support-Szenarien vorhanden',S.every(Boolean)&&S.every(s=>s.role==='Support'),S.filter(Boolean).length+'');
 check('Elo-Spanne Silber bis Master+',[...new Set(S.map(s=>s.difficulty))].sort().join(',')==='Diamant,Gold,Master+,Platin,Silber,Smaragd',[...new Set(S.map(s=>s.difficulty))].join(','));
 check('Jedes: genau 1 richtige Option, 2 falsche mit 3-stufiger Kette (Wahl, Folge, Team-Schaden)',S.every(s=>s.options.filter(o=>o.lpChange>0).length===1&&s.options.filter(o=>o.lpChange<=0).every(o=>o.chain&&o.chain.length===2&&o.chain[0].length>10&&o.chain[1].length>10)));
 const bad=[];for(const s of S){for(const t of [s.context,s.coachHint,...s.options.flatMap(o=>[o.feedback,...(o.chain||[])])]) if(!/[.!?]$/.test(t))bad.push(s.id+': '+t.slice(-30))}
 check('Alle Sätze enden sauber',bad.length===0,bad.join(' | '));
 check('Support ist im adaptiven Pool',ids.every(i=>api.GENERIC.Support.includes(i)),api.GENERIC.Support.length+' Support-Szenarien im Template');
 check('Alle Marker haben ein champion-Feld',S.every(s=>s.markers.filter(m=>(m.type==='hero'||m.type==='enemy')&&!m.isPlayer).every(m=>m.champion)));
 const sup=api.RUNS.filter(r=>r.role==='Support');console.log('   Support gesamt:',sup.length,'Szenarien | Mastery Leona:',api.masteryScenarios('Leona','Support').length);
 console.log('   Beispiel:',S[0].gameTime,S[0].champion,'|',S[0].context.slice(0,70)+'...');}
// ===== 3) Audio =====
{let calls=[];class P{constructor(n){this.n=n;this.value=0}setValueAtTime(v,t){}exponentialRampToValueAtTime(v,t){calls.push({n:this.n,v,t})}}
 class N{connect(x){return x}}class Ctx{constructor(){this.sampleRate=44100;this.currentTime=0;this.state='running';this.destination=new N()}
  createGain(){const n=new N();n.gain=new P('gain');return n}createOscillator(){const n=new N();n.frequency=new P('f');n.detune={value:0};n.start=()=>{};n.stop=()=>{};return n}
  createBiquadFilter(){const n=new N();n.frequency=new P('ff');n.Q={value:0};this.f=this.f||[];this.f.push(n);const ctx=this;return new Proxy(n,{set(o,k,v){o[k]=v;if(k==='type')ctx.ft.push(v);return true}})}
  createBufferSource(){const n=new N();n.start=()=>{};n.stop=()=>{};return n}createBuffer(c,l){return{getChannelData:()=>new Float32Array(l)}}createConvolver(){return new N()}createDynamicsCompressor(){return new N()}resume(){return Promise.resolve()}}
 Ctx.prototype.ft=[];window.AudioContext=Ctx;window.dispatchEvent(new window.Event('pointerdown'));
 const run=t=>{calls=[];api.Sound._ctx().ft.length=0;api.Sound.play(t);const gain=calls.filter(c=>c.n==='gain');const dur=Math.max(...gain.map(c=>c.t))-0.01;const ft=[...api.Sound._ctx().ft];return {dur,ft,peak:Math.max(...gain.map(c=>c.v)),f:calls.filter(c=>c.n==='f')}};
 const cl=run('click');check('click: ca. 25 ms, bandpass-Filter (fein metallisch)',cl.dur<=0.028&&cl.dur>=0.02&&cl.ft.includes('bandpass'),(cl.dur*1000).toFixed(0)+' ms');
 const wr=run('wrong');check('wrong: weicher Tiefpass, rundere Ausklingzeit, ohne scharfen Hochpass',wr.ft.every(t=>t==='lowpass')&&wr.dur>=0.45,'Filter '+[...new Set(wr.ft)].join(',')+', Ausklang '+(wr.dur*1000).toFixed(0)+' ms');
 const hl=run('heart_loss');check('heart_loss: nur Tiefpass, zwei weiche Schläge, Spitze unter 0,65',hl.ft.every(t=>t==='lowpass')&&hl.peak<=0.65,'Spitze '+hl.peak);
 check('Master-Volume 18 %',api.Sound.VOLUME===0.18);
 // Toast
 const c=document.createElement('div');document.body.appendChild(c);const root=createRoot(c);act(()=>{root.render(React.createElement(api.SoundToggle))});
 const btn=c.querySelector('button');click(btn);check('Toast beim Stummschalten',c.textContent.includes('Ton stummgeschaltet'),c.textContent.trim());
 tick(2000);check('Toast verschwindet nach ca. 2 s',!c.textContent.includes('Ton'));
 click(btn);check('Toast beim Einschalten: "Ton aktiviert (18% Master)"',c.textContent.includes('Ton aktiviert (18% Master)'),c.textContent.trim());
 check('Stumm-Zustand im localStorage',window.localStorage.getItem('braingap.muted')==='0');}
// ===== 4) Siegesserie im ganzen App-Durchlauf =====
{window.localStorage.clear();window.localStorage.setItem('braingap.v2',JSON.stringify({rank:{step:0,lp:0},history:[],hearts:3,profile:{name:'Serie',role:'Toplane',champion:'Jax',status:'online',note:'',startStep:0,hiddenMmr:50,winStreak:0,icon:29},mastery:{},xp:0,placement:{played:3,wins:1,done:true}}));const cont=document.createElement('div');document.body.appendChild(cont);const root=createRoot(cont);act(()=>{root.render(React.createElement(api.App))});
 const txt=()=>cont.textContent;
 const setVal=(el,v)=>{const set=Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype,'value').set;act(()=>{set.call(el,v);el.dispatchEvent(new window.Event('input',{bubbles:true}))})};
 const saved=()=>JSON.parse(window.localStorage.getItem('braingap.v2')).profile;
 const play=(win)=>{click([...cont.querySelectorAll('button')].find(b=>b.textContent.includes('Daily Run')&&!b.getAttribute('aria-label')));
  for(let i=0;i<5;i++){const sc=api.RUNS.find(r=>txt().includes(r.context.slice(0,45)));const idx=sc.options.findIndex(o=>win?o.lpChange>0:o.lpChange<=0);
   click([...cont.querySelectorAll('button[data-silent]')][idx]);click([...cont.querySelectorAll('button')].find(b=>/WEITER ZU (?:PHASE|FRAGE) \d|ZUM ENDERGEBNIS/.test(b.textContent)));}
  return txt();};
 const m0=saved().hiddenMmr;
 let r1=play(true);check('Sieg 1: kein Serien-Badge, Serie = 1',!/Siegesserie|On Fire/.test(r1)&&saved().winStreak===1,'winStreak '+saved().winStreak);
 click([...cont.querySelectorAll('button')].find(b=>b.textContent.includes('Zurück zur Übersicht')));
 let r2=play(true);check('Sieg 2: "2x Siegesserie" im Ergebnis',r2.includes('2x Siegesserie')&&saved().winStreak===2);
 check('Sieg 2: noch kein MMR-Bonus',!r2.includes('inkl. +3 Serie'));
 click([...cont.querySelectorAll('button')].find(b=>b.textContent.includes('Zurück zur Übersicht')));
 check('Dashboard zeigt 🔥 2x Siegesserie',txt().includes('2x Siegesserie'));
 const mBefore3=saved().hiddenMmr;
 let r3=play(true);check('Sieg 3: "3x On Fire!" im Ergebnis',r3.includes('3x On Fire!'));
 const shown=parseInt((r3.match(/MMR \+(\d+)/)||[])[1]);const real=saved().hiddenMmr-mBefore3;
 check('Sieg 3: +3 Bonus-MMR angezeigt und wirklich gebucht',r3.includes('inkl. +3 Serie')&&shown===real,`angezeigt +${shown}, gebucht +${real}`);
 click([...cont.querySelectorAll('button')].find(b=>b.textContent.includes('Zurück zur Übersicht')));
 check('Dashboard zeigt 🔥 3x On Fire!',txt().includes('3x On Fire!'));
 let r4=play(false);check('Niederlage: Serie auf 0, Hinweis "Siegesserie beendet (war 3x)"',saved().winStreak===0&&r4.includes('Siegesserie beendet (war 3x)')&&/DEFEAT/.test(r4),'winStreak '+saved().winStreak);
 click([...cont.querySelectorAll('button')].find(b=>b.textContent.includes('Zurück zur Übersicht')));
 check('Dashboard ohne Serien-Badge nach Niederlage',!/Siegesserie|On Fire/.test(txt()));
 console.log('   MMR-Verlauf: Start',m0,'-> nach 3 Siegen',saved().hiddenMmr+'(vor Niederlage)');}
console.log(res.every(Boolean)?'\nALLE TESTS BESTANDEN':'\nTESTS FEHLGESCHLAGEN: '+res.filter(x=>!x).length);

function openPicker(root){ if(!root.querySelector('#champ-panel')){ click([...root.querySelectorAll('button')].find(b=>/Champion (wechseln|wählen)/.test(b.textContent))); } }
function pickChamp(root,name){ openPicker(root); click([...root.querySelectorAll('button[data-champ]')].find(b=>b.getAttribute('data-champ')===name)); }
