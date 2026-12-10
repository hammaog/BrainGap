const fs=require('fs');
const h=fs.readFileSync('/mnt/user-data/outputs/braingap-prototype.html','utf8');
const code=h.split('<script type="text/babel">')[1].split('</script>')[0];
try{require('@babel/core').transformSync(code,{presets:['@babel/preset-react']});console.log('JSX ok');}catch(e){console.log('JSX FEHLER',e.message.slice(0,300));process.exit(1)}
const pick=(a,b)=>code.slice(code.indexOf(a),code.indexOf(b));
const pre=pick('const RUNS','const DEFAULT_TIME_LIMIT')+pick('const TIERS','// Rang-Symbol')+pick('const tierOf','// Fortschritt lokal')
 +pick('/* ---------- Modi','/* ---------- Visuelle')
 +"const normName = n => (n || '').toLowerCase().replace(/[^a-z]/g, '');"
 +"const masteryPool = (champ, role) => RUNS.filter(r => normName(r.champion) === normName(champ) && r.role === role);"
 +pick('const CHAMP_NAMES','function MainPicker')
 .split('const MASTERY_TILES')[0]
 +pick('// Kamera-Fokus','// Taktik-Karte: Mock-Map');
const f=new Function(pre+';return {RUNS,START_IDS,matchPool,matchStages,rankedPool,masteryScenarios,masteryPool,champLabel,focusFor,getScenario,DYN,TIERS,tierOf,GENERIC}')();
const {RUNS,START_IDS,matchPool,matchStages,rankedPool,masteryScenarios,champLabel,focusFor,getScenario,TIERS,GENERIC}=f;
// 1) Datenintegrität
const ids=new Set(RUNS.map(r=>r.id));let ok=true;
for(const r of RUNS){const nx=[...new Set(r.options.map(o=>o.nextId))];if(nx.length!==1||(nx[0]!=='end'&&!ids.has(nx[0]))){ok=false;console.log('next',r.id)}
 if(r.markers.filter(m=>m.isPlayer).length!==1){ok=false;console.log('player',r.id)}
 if(r.options.length!==3||r.options.filter(o=>o.lpChange>0).length!==1){ok=false;console.log('opts',r.id)}
 for(const o of r.options) if(o.lpChange<=0&&!(o.chain&&o.chain.length===2)){ok=false;console.log('chain',r.id)}}
console.log('Szenarien',RUNS.length,'Daten ok',ok);
// 2) Rollen im Ranked: jede Rolle in jeder Liga wählbar
const roles=['Toplane','Jungle','Midlane','Botlane','Support'];
const tiers=[['Iron',0],['Bronze',4],['Silver',8],['Gold',12],['Platinum',16],['Emerald',20],['Diamond',24],['Master',28],['Challenger',30]];
let miss=0;const rows=[];
for(const [n,st] of tiers){const row=roles.map(r=>{const p=matchPool(r,st);if(!p.length)miss++;return p.length?p[0].difficulty:'FEHLT'});rows.push(n.padEnd(11)+row.map(x=>x.padEnd(8)).join(''));}
console.log('Liga       '+roles.map(r=>r.padEnd(8)).join(''));console.log(rows.join('\n'));console.log('Fehlende Kombinationen:',miss);
// 3) Mastery für beliebige Champions
for(const [c,r] of [['Jax','Toplane'],['yasuo','Toplane'],['Lee Sin','Jungle'],['Katarina','Midlane'],['kai\'sa','Botlane'],['Leona','Support'],['Garen','Toplane'],['Ahri','Support'],['Lulu','Support']]){
 const pool=masteryScenarios(c,r);console.log('Mastery',champLabel(c).padEnd(9),r.padEnd(8),'Szenarien',pool.length,pool.length>=5?'':'ZU WENIG');}
const demo=masteryScenarios('Yasuo','Toplane')[1];console.log('Beispiel adaptiert:',demo.id,'|',demo.context.slice(0,70),'| player marker:',demo.markers.find(m=>m.isPlayer).label,'| noch Jax im Text:',/Jax/.test(JSON.stringify(demo)));
const clash=masteryScenarios('Renekton','Toplane');console.log('Renekton (Gegner im Text) Szenarien',clash.length,'| enthält Renekton als Spieler und Gegner:',clash.some(s=>/Renekton/.test(s.markers.filter(m=>m.type==='enemy').map(m=>m.label).join())&&s.champion==='Renekton'));
console.log('getScenario dynamisch:',!!getScenario(demo.id),'matchStages dyn:',f.matchStages(demo.id));
// 4) Kamera-Fokus je Szenario
const zones={};let full=0;
for(const r of RUNS){const fo=focusFor(r.markers);if(!fo)full++;else{zones[fo.zone]=(zones[fo.zone]||0)+1;if(fo.size<48||fo.x0<0||fo.y0<0||fo.x0+fo.size>100.001||fo.y0+fo.size>100.001)console.log('Fokus ungültig',r.id,fo);
 for(const m of r.markers){if(m.x<fo.x0||m.x>fo.x0+fo.size||m.y<fo.y0||m.y>fo.y0+fo.size)console.log('Marker außerhalb',r.id,m.label)}}}
console.log('Zoom-Zonen',JSON.stringify(zones),'| Gesamtansicht (weit verteilt oder Fog):',full,'von',RUNS.length);
for(const id of ['top_bronze_01','bot_eisen_01','top_smaragd_04','jng_dia_03','sup_silber_04']){const r=RUNS.find(x=>x.id===id);const fo=focusFor(r.markers);console.log(' ',id.padEnd(15),fo?`${fo.zone} (Ausschnitt ${Math.round(fo.size)} %)`:'Gesamtansicht');}
// 5) Pools pro Liga
for(const [n,st] of [['Iron',0],['Bronze',4],['Silver',8],['Gold',12],['Platinum',16],['Emerald',20],['Diamond',24],['Master',28]]) process.stdout.write(n+':'+rankedPool(st).length+'  ');
console.log();
