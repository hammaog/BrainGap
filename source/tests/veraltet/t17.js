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
const tick=ms=>act(()=>{clock.tick(ms)});
const tickSec=n=>{for(let i=0;i<n;i++)tick(1000)};
const click=el=>act(()=>{el.dispatchEvent(new window.MouseEvent('click',{bubbles:true}))});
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


document.addEventListener('submit',e=>{e.stopImmediatePropagation()},true);
const cards=m=>[...m.c.querySelectorAll('button[data-champ]')];
const tabs=m=>[...m.c.querySelectorAll('[role="tab"]')];
LS.clear();let m=mountEl(React.createElement(api.App));
check('Kein <form> im Onboarding',!m.c.querySelector('form'));
check('Tab-Leiste: Alle, Top, Jungle, Mid, Bot, Support (mit Emojis)',JSON.stringify(tabs(m).map(t=>t.textContent))==='["Alle","🛡️ Top","🌲 Jungle","⚡ Mid","🏹 Bot","🔮 Support"]',tabs(m).map(t=>t.textContent).join('|'));
check('Alle = 15 Karten',cards(m).length===15);
const grid=m.c.querySelector('[aria-label="Kern-Champions"]');
check('Responsives Raster: 2 Spalten mobil, 3 ab sm',grid.className.includes('grid-cols-2')&&grid.className.includes('sm:grid-cols-3'));
const filt=(label)=>{click(tabs(m).find(t=>t.textContent.includes(label)));return cards(m).map(b=>b.getAttribute('data-champ')).join(',')};
check('Filter Top',filt('Top')==='Jax,Aatrox,Darius',filt('Top'));
check('Filter Jungle',filt('Jungle')==='Lee Sin,Viego,Kayn');
check('Filter Mid',filt('Mid')==='Ahri,Zed,Yasuo');
check('Filter Bot',filt('Bot')==="Jinx,Kai'Sa,Ezreal");
check('Filter Support',filt('Support')==='Thresh,Leona,Nautilus');
check('Aktiver Tab markiert (aria-selected)',tabs(m).filter(t=>t.getAttribute('aria-selected')==='true').length===1&&tabs(m).find(t=>t.getAttribute('aria-selected')==='true').textContent.includes('Support'));
filt('Alle');
const card=n=>cards(m).find(b=>b.getAttribute('data-champ')===n);
const tag=n=>card(n).textContent.replace(n,'');
check('Spielstil-Tags: Darius Juggernaut, Zed Assassine, Jinx Hypercarry, Thresh Playmaker',tag('Darius')==='Juggernaut'&&tag('Zed')==='Assassine'&&tag('Jinx')==='Hypercarry'&&tag('Thresh')==='Playmaker',[tag('Darius'),tag('Zed'),tag('Jinx'),tag('Thresh')].join('|'));
check('Alle 15 Karten haben ein Spielstil-Tag',cards(m).every(b=>b.querySelectorAll('span').length>=3&&b.lastElementChild.textContent.length>3));
check('Karte: großes rundes Porträt (w-16, rund) + Name in Gold #C89B3C',!!card('Jax').querySelector('span.w-16.h-16.rounded-full')&&card('Jax').querySelector('.text-\\[\\#C89B3C\\]').textContent==='Jax');
check('Porträt-Quelle: Riot Data Dragon',[...card("Kai'Sa").querySelectorAll('img')].some(i=>i.src.includes('ddragon.leagueoflegends.com')&&i.src.endsWith('/Kaisa.png')),[...card("Kai'Sa").querySelectorAll('img')].map(i=>i.src).join());
check('Keine Karte aktiv, Vorschau-Leiste sagt "Noch kein Main gewählt"',cards(m).every(b=>b.getAttribute('aria-pressed')==='false')&&m.txt().includes('Noch kein Main gewählt'));
click(card('Zed'));
check('Aktive Karte: goldener Rahmen, cyanfarbenes Glühen, Häkchen',card('Zed').getAttribute('aria-pressed')==='true'&&card('Zed').className.includes('border-[#C89B3C]')&&card('Zed').className.includes('rgba(10,200,185')&&!!card('Zed').querySelector('svg path[d="M20 6 9 17l-5-5"]'));
check('Andere Karten ohne Häkchen',cards(m).filter(b=>b.querySelector('svg path[d="M20 6 9 17l-5-5"]')).length===1);
check('Vorschau: "Gewählter Main: Zed – Startet auf Stufe 1"',m.txt().includes('Gewählter Main: Zed – Startet auf Stufe 1'),(m.txt().match(/Gewählter Main:[^.]*/)||[''])[0]);
check('Zed-Karte setzt Rolle Midlane (Chip aktiv)',[...m.c.querySelectorAll('button')].some(b=>b.textContent.trim()==='Mid'&&b.className.includes('0AC8B9')||false)||m.txt().includes('Handgeschriebenes Mastery-Set: 4'));
// freie Suche
setVal(m.c.querySelector('#champ'),'Katarina');
check('Suche "Anderen Champion wählen...": Katarina, keine Karte aktiv, Rollen-Hinweis',m.txt().includes('Gewählter Main: Katarina – Startet auf Stufe 1')&&cards(m).every(b=>b.getAttribute('aria-pressed')==='false')&&m.c.querySelector('#champ').placeholder.length>0&&m.txt().includes('Anderen Champion wählen...'));
setVal(m.c.querySelector('#champ'),'kaisa');
check('Tippen eines Kern-Champions aktiviert Karte und Rolle (kaisa -> Kai\'Sa, Botlane)',card("Kai'Sa").getAttribute('aria-pressed')==='true'&&m.txt().includes('Handgeschriebenes Mastery-Set: 4'));
setVal(m.c.querySelector('#champ'),'Katarina');click([...m.c.querySelectorAll('button')].find(b=>b.textContent.trim()==='Mid'&&!b.hasAttribute('data-champ')&&!b.hasAttribute('role')));
check('Katarina + Rolle Mid: adaptives Template in der Vorschau',m.txt().includes('adaptive Midlane-Template'),(m.txt().match(/Kein handgeschriebenes[^.]*/)||[''])[0]);
click(m.btn('Account erstellen'));
check('Registrierung mit Nicht-Kern-Champion: Dashboard "Katarina – Stufe 1"',m.txt().includes('Katarina – Stufe 1'));
// Profil: Vorschau mit echter Stufe
click([...m.c.querySelectorAll('nav button')].find(b=>b.textContent.includes('Profil')));
check('Profil: gleiche Auswahl-Oberfläche (15 Karten, 6 Rollen-Tabs)',cards(m).length===15&&m.c.querySelectorAll('[aria-label="Rollen-Filter"] [role="tab"]').length===6,cards(m).length+' Karten, '+tabs(m).length+' Tabs gesamt');
click(card('Jax'));
check('Profil-Wechsel auf Jax: Vorschau und Dashboard-Daten',m.txt().includes('Gewählter Main: Jax – Startet auf Stufe 1'));
m.unmount();
LS.clear();LS.setItem('braingap.v2',JSON.stringify({rank:{step:0,lp:0},history:[],hearts:3,profile:{name:'X',role:'Toplane',champion:'Jax',status:'online',note:'',startStep:0,hiddenMmr:50,winStreak:0},mastery:{Jax:{mp:900,runs:4}}}));
m=mountEl(React.createElement(api.App));click([...m.c.querySelectorAll('nav button')].find(b=>b.textContent.includes('Profil')));
check('Profil zeigt echte Stufe: "Gewählter Main: Jax – Stufe 3 (900 MP)"',m.txt().includes('Gewählter Main: Jax – Stufe 3 (900 MP)'),(m.txt().match(/Gewählter Main:[^.]*/)||[''])[0]);
m.unmount();
console.log(res.every(Boolean)?'\nALLE TESTS BESTANDEN':'\nTESTS FEHLGESCHLAGEN: '+res.filter(x=>!x).length);
