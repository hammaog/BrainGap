const fs=require('fs');
const h=fs.readFileSync('/mnt/user-data/outputs/braingap-prototype.html','utf8');
const code=h.split('<script type="text/babel">')[1].split('</script>')[0];
try{require('@babel/core').transformSync(code,{presets:['@babel/preset-react']});console.log('JSX ok');}catch(e){console.log('JSX FEHLER',e.message.slice(0,400));process.exit(1)}
const pick=(a,b)=>code.slice(code.indexOf(a),code.indexOf(b));
const pre=pick('const RUNS','const DEFAULT_TIME_LIMIT')+pick('const TIERS','// Rang-Symbol')+pick('const tierOf','// Fortschritt lokal')
 +pick('/* ---------- Modi','/* ---------- Visuelle')
 +"const normName = n => (n || '').toLowerCase().replace(/[^a-z]/g, '');"
 +pick('const CHAMP_NAMES','function MainPicker').split('const MASTERY_TILES')[0]
 +pick('// Kamera-Fokus','// Bekannte Champion-Namen')
 +pick('// Bekannte Champion-Namen','function PortraitMarker').replace(/const MARKER_EXTRA/,'const MARKER_EXTRA');
const f=new Function(pre+';return {RUNS,START_IDS,matchPool,rankedPool,masteryScenarios,focusFor,freshFirst,freshStarts,chainIds,standing,makeMomentum,markerChampion,TIMEOUT_CHAIN,baseId,GENERIC,getScenario,DYN}')();
const {RUNS,START_IDS,matchPool,rankedPool,masteryScenarios,focusFor,freshFirst,freshStarts,standing,makeMomentum,markerChampion,TIMEOUT_CHAIN,baseId,GENERIC,getScenario}=f;
// 1) Daten
const ids=new Set(RUNS.map(r=>r.id));let ok=true;
for(const r of RUNS){const nx=[...new Set(r.options.map(o=>o.nextId))];if(nx.length!==1||(nx[0]!=='end'&&!ids.has(nx[0]))){ok=false;console.log('next',r.id)}
 if(r.markers.filter(m=>m.isPlayer).length!==1){ok=false;console.log('player',r.id)}
 if(r.options.length!==3||r.options.filter(o=>o.lpChange>0).length!==1){ok=false;console.log('opts',r.id)}
 for(const o of r.options) if(o.lpChange<=0&&!(o.chain&&o.chain.length===2)){ok=false;console.log('chain',r.id)}}
console.log('Szenarien',RUNS.length,'(vorher 55) | Daten ok',ok);
// 2) Texte: alle Sätze vollständig (Endzeichen) und ohne abgeschnittene Enden
const bad=[];const chk=(id,k,t)=>{if(typeof t!=='string')return; if(!/[.!?)]$/.test(t.trim())||/\s$/.test(t)||/\s(und|oder|sowie|mit|den|die|der|das|ein|eine)\.?$/i.test(t.trim().replace(/[.!?]$/,'')) ) bad.push(id+' '+k+': '+t.slice(-45));};
for(const r of RUNS){chk(r.id,'context',r.context);chk(r.id,'hint',r.coachHint);for(const o of r.options){chk(r.id,'fb',o.feedback);if(o.chain)o.chain.forEach((c,i)=>chk(r.id,'chain'+i,c));if(!/[.!?]$/.test(o.label))bad.push(r.id+' label '+o.label.slice(-30))}}
TIMEOUT_CHAIN.forEach((t,i)=>chk('TIMEOUT','chain'+i,t));
console.log('Unvollständige/abgeschnittene Texte:',bad.length);bad.slice(0,8).forEach(x=>console.log('  ',x));
console.log('Timeout-Text:',TIMEOUT_CHAIN[1]);
// 3) Pools pro Liga + Themenabdeckung
const tiers=[['Iron',0],['Bronze',4],['Silver',8],['Gold',12],['Platinum',16],['Emerald',20],['Diamond',24],['Master',28]];
console.log('Pool je Liga:',tiers.map(([n,s])=>n+' '+rankedPool(s).length).join(' | '));
const newIds=RUNS.filter(r=>/^quiz_(eisen_0[456]|bronze_0[234]|silber|gold_0[456]|platin_0[234]|smaragd_0[456]|diamant_0[456]|master_0[234])/.test(r.id));
console.log('Neue Szenarien:',newIds.length,'| Rollen:',JSON.stringify(newIds.reduce((a,r)=>(a[r.role]=(a[r.role]||0)+1,a),{})));
console.log('Zeitspanne neue:',newIds.map(r=>r.gameTime).sort()[0],'bis',newIds.map(r=>r.gameTime).sort().slice(-1)[0]);
// 4) Mastery mit neuen Generics
for(const [c,r] of [['Yasuo','Toplane'],['Katarina','Midlane'],['Leona','Support'],['Kaisa','Botlane'],['Elise','Jungle']]) console.log('Mastery',c,r,masteryScenarios(c,r).length);
// 5) Anti-Wiederholung
let recent=[];const p=rankedPool(0).map(r=>r.id);const seen=[];
for(let run=1;run<=4;run++){const q=freshFirst(p,recent,5);const rep=q.filter(i=>recent.includes(baseId(i))).length;seen.push('Lauf '+run+': '+rep+' Wiederholungen von '+q.length);recent=[...q.map(baseId).reverse(),...recent.filter(x=>!q.map(baseId).includes(x))].slice(0,15);}
console.log('Iron-Pool',p.length,'|',seen.join(' | '));
const starts=START_IDS.map(id=>RUNS.find(r=>r.id===id)).filter(s=>s.role==='Toplane');
const chain=f.chainIds(starts[0].id);console.log('Match-Start meidet kürzlich gespielte Ketten:',freshStarts(starts,chain.map(baseId)).map(s=>s.id).join(',')||'-','(Toplane-Starts:',starts.map(s=>s.id).join(','),')');
// 6) Gold-Differenz im Feedback
console.log('Spielstand:',standing(2,true,1).text,'||',standing(-1,false,2).text,'||',standing(0,true,0).text);
console.log('Momentum:',JSON.stringify(makeMomentum([{ok:true},{ok:true}],2)));
// 7) Karten-Marker -> Champion-Porträts
const sample=['Renekton','Nocturne (Ult)','Ezreal (ADC)','Lee Sin (Jungler)','Vi (zuletzt)','Viego (Gank)','Gegner (5)','Team','Botlane','Jungler','Zeri (ADC)','Karma'];
console.log('Marker->Porträt:',sample.map(l=>l+'→'+(markerChampion(l)||'Initial')).join(' | '));
let withP=0,withoutP=0;for(const r of RUNS)for(const m of r.markers) if(m.type==='hero'||m.type==='enemy'){if(m.isPlayer)continue;markerChampion(m.label)?withP++:withoutP++;}
console.log('Marker mit Porträt',withP,'| nur Initial (Gruppen wie Team/Gegner)',withoutP);
// 8) Code-Checks
console.log('Auto-Skip entfernt:',!/RESULT_MS/.test(code)&&!/setTimeout\(goNext/.test(code),'| sticky Button:',/sticky bottom-0/.test(code),'| max-h-[60vh]:',/max-h-\[60vh\] sm:max-h-\[70vh\]/.test(code),'| Pause bei Karte:',/mapOpen \|\| full\) return/.test(code),'| ddragon 14.20.1:',/cdn\/14\.20\.1\/img/.test(code));
