// t74: Fehler wiederholen und Erste Schritte (v31)
// Falsch beantwortete Fragen landen in einer Wiederholungsliste (Leitner-Kästen: sofort, 1, 3, 7 Tage), vier richtige Antworten = gelernt.
// Neue Spieler sehen eine Karte "Erste Schritte": zuerst 3 leichte Fragen, dann Daily Run, dann Ranked.
const fs=require('fs');
const {JSDOM}=require('jsdom');
const dom=new JSDOM('<!doctype html><div id="root"></div>',{url:'http://localhost/',pretendToBeVisual:true});
global.window=dom.window;dom.window.scrollTo=()=>{};global.document=dom.window.document;global.localStorage=dom.window.localStorage;
global.IS_REACT_ACT_ENVIRONMENT=true;
const FakeTimers=require('@sinonjs/fake-timers');
const clock=FakeTimers.install({now:Date.UTC(2026,11,13,12),toFake:['setTimeout','clearTimeout','setInterval','clearInterval','performance','Date']});
const React=require('react');const {createRoot}=require('react-dom/client');const {act}=require('react-dom/test-utils');
const BGDIR=process.env.BG_TEST_DIR||require('path').join(__dirname,'..','build','dist-test');
new Function('window',fs.readFileSync(BGDIR+'/data.js','utf8'))(window);
let __bgapi;window.__BG_TEST_HOOK__=o=>{__bgapi=o};new Function('require','window','document','localStorage',fs.readFileSync(BGDIR+'/app.js','utf8'))(require,window,document,localStorage);delete window.__BG_TEST_HOOK__;const api=__bgapi;
const res=[];const check=(n,ok,info='')=>{res.push(ok);console.log((ok?'OK   ':'FEHLER')+' '+n+(info?'  ('+info+')':''))};
const DAY=86400000;

// ---------- 1) Reine Logik ----------
const sc0=api.RUNS.find(r=>/Ward|Vision/.test(r.context)&&!/Drache|Baron|Welle/.test(r.context))||api.RUNS[0];
let r={items:[],miss:{},learned:0};
r=api.reviewAddMiss(r,sc0,Date.now());
check('Fehler landet sofort fällig in Kasten 0',r.items.length===1&&r.items[0].box===0&&api.reviewDue(r).length===1);
r=api.reviewAddMiss(r,sc0,Date.now());
check('Derselbe Fehler zweimal: ein Eintrag, Fehlerzähler 2',r.items.length===1&&r.items[0].n===2);
const k=r.items[0].k;let step=api.reviewAnswer(r,k,true,Date.now());
check('Richtig: Kasten 1, erst morgen wieder fällig',step.r.items[0].box===1&&api.reviewDue(step.r,Date.now()).length===0&&api.reviewDue(step.r,Date.now()+DAY).length===1);
let x=step.r,learned=false,t=Date.now();
for(const d of [1,3,7]){t+=d*DAY;const s=api.reviewAnswer(x,k,true,t);x=s.r;learned=s.learned;}
check('Nach 1, 3 und 7 Tagen jeweils richtig: gelernt und aus der Liste',learned&&x.items.length===0&&x.learned===1);
const back=api.reviewAnswer(step.r,k,false,Date.now());
check('Falsch in der Wiederholung: zurück in Kasten 0 und sofort fällig',back.r.items[0].box===0&&api.reviewDue(back.r).length===1);
let many={items:[],miss:{},learned:0};
api.RUNS.slice(0,60).forEach(s=>{many=api.reviewAddMiss(many,s)});
check('Liste ist auf 40 Fragen begrenzt (die neuesten bleiben)',many.items.length===40&&many.items[0].k===api.RUNS[59].id);
const topics=['Vision','Objectives','Wellen','Teamkampf','Rotation','Reset & Gold','Makro'];
const tcount={};api.RUNS.forEach(s=>{const tp=api.reviewTopic(s);tcount[tp]=(tcount[tp]||0)+1});
check('Jede Frage bekommt ein Thema, mindestens 5 Themen kommen vor',Object.keys(tcount).every(tp=>topics.includes(tp))&&Object.keys(tcount).filter(tp=>tp!=='Makro').length>=5,JSON.stringify(tcount));
check('Thema-Erkennung: Ward-Frage = Vision, Drachen-Frage = Objectives',api.reviewTopic({context:'Du setzt einen Ward im Flussbusch, Vision fehlt.',options:[]})==='Vision'&&api.reviewTopic({context:'Der Drache spawnt, der Baron auch.',options:[]})==='Objectives');
check('Schwäche erst ab 2 Fehlern im selben Thema',api.reviewWeakness({items:[],miss:{Vision:1}})===null&&api.reviewWeakness({items:[],miss:{Vision:3,Wellen:2}})==='Vision');

// ---------- 2) Schnappschuss und Wiederaufbau (inkl. Bauplan für Englisch) ----------
const roundtrip=sc=>{const e=JSON.parse(JSON.stringify(api.reviewAddMiss({items:[],miss:{},learned:0},sc).items[0]));return api.reviewBuild(e,'rv~t~'+Math.random().toString(36).slice(2))};
const same=(a,b)=>a&&b&&a.context===b.context&&a.options.map(o=>o.label+'|'+o.lpChange).join()===b.options.map(o=>o.label+'|'+o.lpChange).join();
const lineup={blue:{Toplane:'Jax',Jungle:'Viego',Midlane:'Ahri',Botlane:'Jinx',Support:'Thresh'},red:{Toplane:'Renekton',Jungle:'Lee Sin',Midlane:'Zed',Botlane:'Caitlyn',Support:'Nautilus'}};
const fam=api.MASTERY_BANK.lane&&api.MASTERY_BANK.lane['1'];
const bankSc=api.buildBankScenario(fam[0],{lineup,role:'Toplane',me:'Jax',phase:1,runId:'abc',step:10});
const bRe=roundtrip(bankSc);
check('Bank-Frage: Wiederaufbau zeigt dieselben Texte und Antworten',same(bankSc,bRe));
check('Bank-Frage: Bauplan für Englisch bleibt erhalten',!!(bRe&&bRe._rb&&bRe._rb.arch===fam[0]&&bRe._rb.ctx.pos===bankSc._bank.ctx.pos));
const ctx={matchId:'m1',lineup,role:'Toplane',me:'Jax',step:10,vs:[0,0,0,0,0]};
const tpl=Object.values(api.MV2[1]||api.MV2['1'])[0];
const mvSc=api.buildMv2Scenario(tpl,ctx,1,'EVEN');
const mRe=roundtrip(mvSc);
check('Match-Phase: Wiederaufbau zeigt dieselben Texte, ohne Match-Zustand',same(mvSc,mRe)&&!mRe.mv2&&mRe.options.every(o=>o.nextId==='end'));
check('Match-Phase: Vorlage für Englisch wird über ihre Kennung wiedergefunden',!!(mRe&&mRe._tpl===tpl&&mRe._pos===mvSc._pos&&JSON.stringify(mRe._m)===JSON.stringify(mvSc._m)));
const rbArch=Object.values(api.RANKED_EXTRA.lane||{})[0][0];
const rbSc=api.buildRbScenario({rbArch,rid:rbArch[0]},{...ctx,matchId:'m2'},1,'EVEN');
const rbRe=roundtrip(rbSc);
check('Erweiterte Ranked-Frage: Wiederaufbau und Bauplan stimmen',same(rbSc,rbRe)&&rbRe._rb&&rbRe._rb.arch===rbArch);
const plain=roundtrip(api.RUNS[0]);
check('Feste Szenarien werden nur per Kennung gespeichert und neu geladen',same(api.RUNS[0],plain)&&JSON.stringify(api.reviewSnap(api.RUNS[0]))===JSON.stringify({run:api.RUNS[0].id}));
check('Unbekannte Frage (z. B. nach einem Inhalts-Update) baut nicht und stürzt nicht',api.reviewBuild({k:'x',snap:{run:'gibt_es_nicht'}},'rv~x')===null);

// ---------- 3) In der App ----------
const errs=[];const oe=console.error;console.error=(...a)=>{errs.push(String(a[0]).slice(0,160));};
const cont=document.createElement('div');document.body.appendChild(cont);const root=createRoot(cont);
act(()=>{root.render(React.createElement(api.App))});
const txt=()=>cont.textContent;
const click=el=>{act(()=>{el.dispatchEvent(new window.MouseEvent('click',{bubbles:true}))})};
const btn=s=>[...cont.querySelectorAll('button')].find(b=>b.textContent.trim().startsWith(s));
const btnIn=s=>[...cont.querySelectorAll('button')].find(b=>b.textContent.includes(s));
const setVal=(el,v)=>{const set=Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype,'value').set;act(()=>{set.call(el,v);el.dispatchEvent(new window.Event('input',{bubbles:true}))})};
setVal(cont.querySelector('#acc'),'Neuling');
click(btn('Account erstellen'));
const guide=()=>cont.querySelector('[data-guide]');
check('Neuer Spieler: Karte "Erste Schritte" oben, Schritt 1 ist dran',!!guide()&&guide().getAttribute('data-guide-cur')==='1'&&!!guide().querySelector('[data-guide-go="1"]')&&guide().querySelectorAll('[data-done="true"]').length===0&&/3 leichte Fragen/.test(guide().textContent));
check('Erste Schritte: eine kompakte Zeile, die vier Modi bleiben darunter',!guide().querySelector('ol,li'));
check('Neuer Spieler: noch keine Wiederholungskarte',!cont.querySelector('[data-review-card]'));
check('Alle Modi bleiben erreichbar (nichts gesperrt)',['Daily Run','Ranked Match','Übungsmodus','Champion Mastery Modus'].every(l=>txt().includes(l)));
click(guide().querySelector('[data-guide-go]'));
check('Einstieg startet mit "Einstieg (1/3)"',/Einstieg \(1\/3\)/.test(txt()),txt().slice(0,120).replace(/\s+/g,' '));
const strip=l=>l.replace(/^[ABC]:\s*/,'');
const current=()=>{const all=[...Object.values(api.DYN)].reverse();return all.find(s=>s.context&&txt().includes(s.context.slice(0,50)))};
const answer=good=>{const sc=current();if(!sc)return null;const o=sc.options.find(o=>(o.lpChange>0)===good);const b=[...cont.querySelectorAll('button[data-silent]')].find(b=>b.textContent.includes(strip(o.label).slice(0,40)));if(!b)return null;click(b);const nb=[...cont.querySelectorAll('button')].find(b=>/WEITER ZU (?:PHASE|FRAGE) \d|ZUM ENDERGEBNIS/.test(b.textContent));if(nb)click(nb);return sc};
const introSc=[answer(false),answer(false),answer(true)];
check('Einstieg: 3 Fragen gespielt',introSc.every(Boolean));
check('Einstieg: nur leichte Fragen (Eisen oder Bronze)',introSc.every(s=>s&&['Eisen','Bronze'].includes(s.difficulty)),introSc.map(s=>s&&s.difficulty).join(','));
check('Einstieg: Fragen zur eigenen Rolle (Toplane)',introSc.every(s=>s&&s.role==='Toplane'));
check('Ergebnis zeigt "Einstieg geschafft"',!!cont.querySelector('[data-intro-done]'));
click(btnIn('Zurück zur Übersicht'));
check('Danach: Schritt 1 abgehakt, Schritt 2 (Daily Run) ist dran',!!guide()&&guide().querySelector('[data-guide-step="1"]').getAttribute('data-done')==='true'&&!!guide().querySelector('[data-guide-go="2"]')&&/Daily Run/.test(guide().textContent));
const card=()=>cont.querySelector('[data-review-card]');
check('Wiederholungskarte: 2 Fragen fällig',!!card()&&card().querySelector('[data-review-due]')&&card().querySelector('[data-review-due]').getAttribute('data-review-due')==='2',card()&&card().textContent);
const stored=JSON.parse(localStorage.getItem(api.REVIEW_KEY)||'{}');
check('Gespeichert unter braingap.review (nur auf dem Gerät)',api.REVIEW_KEY==='braingap.review'&&stored.items&&stored.items.length===2);
const save=JSON.parse(localStorage.getItem('braingap.v2')||'{}');
check('Nicht im Cloud-Spielstand (braingap.v2 bleibt unverändert)',save&&!('review' in save));
click(card());
check('Wiederholung startet mit "Wiederholung (1/2)"',/Wiederholung \(1\/2\)/.test(txt()));
const rv1=answer(true),rv2=answer(false);
check('Wiederholung: es kommen genau die falschen Fragen zurück',!!rv1&&!!rv2&&[rv1,rv2].every(s=>introSc.slice(0,2).some(o=>o.context===s.context)));
check('Ergebnis: 1/2 richtig, 0 gelernt, 1 noch fällig',!!cont.querySelector('[data-review-result]')&&/1\/2 richtig/.test(txt())&&cont.querySelector('[data-review-learned]').getAttribute('data-review-learned')==='0'&&/1noch fällig/.test(txt()));
click(btn('Weiter zum Dashboard'));
check('Danach: 1 Frage fällig',card()&&card().querySelector('[data-review-due]').getAttribute('data-review-due')==='1');
const sv=JSON.parse(localStorage.getItem('braingap.v2')||'{}');
check('Wiederholung und Einstieg kosten kein Herz, keine LP und zählen nicht als Match',sv.hearts===3&&sv.rank&&sv.rank.lp===0&&sv.matchCount===0&&(sv.history||[]).length===0,JSON.stringify({h:sv.hearts,r:sv.rank,m:sv.matchCount}));
act(()=>{clock.tick(DAY+1000)});
act(()=>{root.render(React.createElement(api.App))});
click(btn('Profil')||cont.querySelector('[aria-current]'));click([...cont.querySelectorAll('nav button')][0]);
check('Einen Tag später ist auch die richtig beantwortete Frage wieder fällig',card()&&card().querySelector('[data-review-due]').getAttribute('data-review-due')==='2',card()&&card().textContent);

// ---------- 4) Erste Schritte verschwinden für erfahrene Spieler ----------
const gc=document.createElement('div');document.body.appendChild(gc);const groot=createRoot(gc);
act(()=>{groot.render(React.createElement(api.GuideCard,{guide:{intro:false,match:true,ranked:true,show:false},onIntro(){},onDaily(){},onRanked(){},onNoHearts(){}}))});
check('Ab 5 Matches oder mit fertiger Einstufung keine Erste-Schritte-Karte mehr',gc.textContent==='');
act(()=>{groot.render(React.createElement(api.GuideCard,{guide:{intro:true,match:true,ranked:true,show:true},onIntro(){},onDaily(){},onRanked(){},onNoHearts(){}}))});
check('Alle 3 Schritte erledigt: Karte verschwindet',gc.textContent==='');

// ---------- 5) Englisch ----------
const EN=window.__EN_UI;
const need=['Erste Schritte','Erste Schritte · {}/{}','3 leichte Fragen zum Einstieg','Erstes Match: Daily Run','Platzierung: Ranked Match','Schwäche: {}','Los','Fehler wiederholen','Wiederholung ({}/{})','Einstieg ({}/{})','{} Fragen fällig','{} Frage fällig','Deine Schwäche: {}','Alles wiederholt · nächste Runde {}','Wiederholung fertig','Alles richtig!','Fehler wiederholen · {}/{} richtig','gelernt','noch fällig','Richtige Fragen kommen später noch einmal, nach 1, 3 und 7 Tagen. Wer viermal richtig liegt, hat sie gelernt.','Einstieg geschafft! Als Nächstes: dein erster Daily Run.','Wellen','Teamkampf','Rotation','Reset & Gold','morgen','später heute','in {} Tagen'];
const miss=need.filter(s=>EN[s]===undefined);
check('Englisch: alle neuen Texte im Wörterbuch',miss.length===0,miss.join(' | '));
console.error=oe;
const real=errs.filter(e=>!/act\(|not wrapped|Warning: An update/.test(e));
check('Keine React-Fehler im Durchlauf',real.length===0,real.slice(0,3).join(' | '));
console.log(res.every(Boolean)?'\nALLE TESTS BESTANDEN':'\nTESTS FEHLGESCHLAGEN: '+res.filter(x=>!x).length);
