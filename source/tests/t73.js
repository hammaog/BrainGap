// t73: Antworten sind nicht über Wortmuster erratbar (v29)
// Eine "Testweisheits"-Faustregel ohne LoL-Wissen: Antworten mit Bedingungs- und Reihenfolgewörtern (solange, dann, erst, bevor, sobald)
// bevorzugen, Antworten mit Absolut-Wörtern (alle, allein, sofort, ohne, ignorieren, nichts, immer, blind, komplett, nie) meiden.
// Vor v29 traf diese Regel bei den Ranked-Szenarien (RUNS) 63 % und bei den Match-Vorlagen 64 % (Zufall: 33 %).
const fs=require('fs');
const file=process.argv[2];
const {JSDOM}=require('jsdom');
const dom=new JSDOM('<!doctype html><div id="root"></div>',{url:'http://localhost/',pretendToBeVisual:true});
global.window=dom.window;global.document=dom.window.document;global.localStorage=dom.window.localStorage;
const BGDIR=process.env.BG_TEST_DIR||require('path').join(__dirname,'..','build','dist-test');new Function('window',fs.readFileSync(BGDIR+'/data.js','utf8'))(window);
let __bgapi;window.__BG_TEST_HOOK__=o=>{__bgapi=o};new Function('require','window','document','localStorage',fs.readFileSync(BGDIR+'/app.js','utf8'))(require,window,document,localStorage);delete window.__BG_TEST_HOOK__;const api=__bgapi;
const res=[];const check=(n,ok,info='')=>{res.push(ok);console.log((ok?'OK   ':'FEHLER')+' '+n+(info?'  ('+info+')':''))};

const strip=l=>l.replace(/^[ABC]:\s*/,'');
const POS=[/\bsolange\b/i,/\bdann\b/i,/\bund danach\b/i,/\berst\b/i,/\bbevor\b/i,/\bsobald\b/i];
const NEG=[/\balle[nms]?\b/i,/\ballein\b/i,/\bsofort\b/i,/\bohne\b/i,/\bignorier/i,/\bnichts\b/i,/\bimmer\b/i,/\bblind/i,/\bkomplett\b/i,/\bnie\b/i];
const score=t=>POS.filter(r=>r.test(t)).length-NEG.filter(r=>r.test(t)).length;
// erwartete Trefferquote der Faustregel (Gleichstand = Zufall unter den Besten)
const rate=Q=>{let s=0;for(const [opts,ci] of Q){const sc=opts.map(score),mx=Math.max(...sc),top=sc.map((v,i)=>v===mx?i:-1).filter(i=>i>=0);s+=top.includes(ci)?1/top.length:0}return s/Q.length};

const runs=api.RUNS.map(r=>{const mx=Math.max(...r.options.map(o=>o.lpChange));return [r.options.map(o=>strip(o.label)),r.options.findIndex(o=>o.lpChange===mx)]});
const tpls=[];Object.values(api.MV2).forEach(g=>Object.values(g).forEach(t=>tpls.push(t)));Object.values(api.MV2X).forEach(g=>Object.values(g).forEach(a=>a.forEach(t=>tpls.push(t))));
const mv2=tpls.map(t=>[[t.good[0],...t.bad.map(b=>b[0])],0]);
const bank=[];for(const src of [api.MASTERY_BANK,api.RANKED_EXTRA])for(const fam of Object.values(src))for(const arr of Object.values(fam))for(const a of arr)bank.push([[a[3],a[5],a[8]],0]);

const rR=rate(runs),rM=rate(mv2),rB=rate(bank);
check('Ranked-Szenarien ('+runs.length+'): Wortmuster-Faustregel trifft höchstens 42 % (vorher 63 %)',rR<=0.42,(100*rR).toFixed(1)+' %');
check('Match-Vorlagen ('+mv2.length+'): Wortmuster-Faustregel trifft höchstens 42 % (vorher 64 %)',rM<=0.42,(100*rM).toFixed(1)+' %');
check('Bank-Situationen ('+bank.length+'): Wortmuster-Faustregel trifft höchstens 45 %',rB<=0.45,(100*rB).toFixed(1)+' %');
check('Alles zusammen ('+(runs.length+mv2.length+bank.length)+'): höchstens 40 %',rate([...runs,...mv2,...bank])<=0.40,(100*rate([...runs,...mv2,...bank])).toFixed(1)+' %');
// Absolut-Wörter verraten falsche Antworten nicht mehr deutlich: Anteil in falschen höchstens doppelt so hoch wie in richtigen
const all=[...runs,...mv2,...bank],right=[],wrong=[];all.forEach(([o,ci])=>o.forEach((t,i)=>(i===ci?right:wrong).push(t)));
const share=(arr,rx)=>arr.filter(t=>rx.test(t)).length/arr.length;
const neg=t=>NEG.some(r=>r.test(t)),sR=share(right,{test:neg}),sW=share(wrong,{test:neg});
check('Absolut-Wörter: in falschen Antworten höchstens 2,5-mal so häufig wie in richtigen',sW<=2.5*sR,'richtig '+(100*sR).toFixed(0)+' %, falsch '+(100*sW).toFixed(0)+' %');
// Englisch: jede angezeigte Antwort der Ranked-Szenarien und Match-Vorlagen hat einen Eintrag im Wörterbuch
const EN=window.__EN_UI,miss=[];runs.forEach(([o])=>o.forEach(t=>{if(EN[t]===undefined)miss.push(t)}));mv2.forEach(([o])=>o.forEach(t=>{if(EN[t]===undefined)miss.push(t)}));
check('Englisch: alle '+(runs.length*3+mv2.length*3)+' Antworttexte stehen im Wörterbuch',miss.length===0,miss.slice(0,2).join(' | '));
// Platzhalter in den englischen Match-Vorlagen passen zum deutschen Text
const phBad=[];mv2.forEach(([o])=>o.forEach(t=>{const e=EN[t];if(e===undefined)return;const p=s=>(s.match(/\{[A-Z_0-9]+\}/g)||[]).sort().join();if(p(t)!==p(e))phBad.push(t)}));
check('Englisch: Platzhalter ({OPP}, {E_JG} …) stimmen in allen Match-Vorlagen überein',phBad.length===0,phBad.slice(0,2).join(' | '));
// Kein Satz doppelt in einer Antwort (Längen-Auffüllung darf nichts wiederholen)
const dup=all.flatMap(([o])=>o).filter(t=>{const s=t.split(/(?<=[.!?])\s+/).map(x=>x.trim());return s.length!==new Set(s).size});
check('Kein Satz steht in einer Antwort doppelt',dup.length===0,dup.length+': '+dup.slice(0,1).join(''));
console.log(res.every(Boolean)?'\nALLE TESTS BESTANDEN':'\nTESTS FEHLGESCHLAGEN: '+res.filter(x=>!x).length);
