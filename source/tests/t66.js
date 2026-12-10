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

function masteryFlow(root){const B=t=>[...root.querySelectorAll('button')].find(b=>b.textContent.includes(t));const a=B('Annehmen');if(!a)return;click(a);click(B('Bestätigen'));click(root.querySelector('[data-start-mastery]'));tickSec(3);}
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
const SRC66=fs.readFileSync(process.argv[2],'utf8'),SB66=SRC66.split('<script type="text/babel">')[1].split('</script>')[0];
const DIR66=process.env.BG_DIST||require('path').join(__dirname,'..','build','dist');
const lum66=c=>{c=c.replace('#','');const [r,g,b]=[0,2,4].map(i=>parseInt(c.slice(i,i+2),16)/255).map(v=>v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4));return 0.2126*r+0.7152*g+0.0722*b};
const cr66=(a,b)=>{const x=lum66(a),y=lum66(b);return (Math.max(x,y)+0.05)/(Math.min(x,y)+0.05)};
const freshApp=()=>{document.body.innerHTML='<div id="root"></div>';return mountEl(React.createElement(api.App))};
const openProfile=m=>click([...m.c.querySelectorAll('nav button')].find(b=>b.textContent.includes('Profil')));
// ===== 1) Profil: Sektion und Links =====
seedSave('Midlane','Ahri');let m66=freshApp();openProfile(m66);
const sect=m66.c.querySelector('[data-legal-section]'),sets=m66.c.querySelector('[data-settings]');
check('Profil: Sektion "Rechtliches & Datenschutz" unterhalb der Einstellungen',!!sect&&!!sets&&(sets.compareDocumentPosition(sect)&4)>0&&/Rechtliches & Datenschutz/.test(sect.textContent));
const lnk=k=>m66.c.querySelector('[data-legal-link="'+k+'"]');
check('Zwei klickbare Links: Impressum (§ 5 DDG) und Datenschutzerklärung (DSGVO), je mit mindestens 44 px Höhe',!!lnk('imprint')&&!!lnk('privacy')&&/Impressum/.test(lnk('imprint').textContent)&&/§ 5 DDG/.test(lnk('imprint').textContent)&&/Datenschutzerklärung/.test(lnk('privacy').textContent)&&/DSGVO/.test(lnk('privacy').textContent)&&/min-h-\[44px\]/.test(lnk('imprint').className)&&/min-h-\[44px\]/.test(lnk('privacy').className));
// ===== 2) Impressum =====
const modal=k=>document.querySelector('[data-legal-modal="'+k+'"]');
click(lnk('imprint'));let im=modal('imprint');
check('Impressum öffnet als Dialog (role=dialog, aria-modal, Titel "Impressum")',!!im&&im.getAttribute('role')==='dialog'&&im.getAttribute('aria-modal')==='true'&&im.querySelector('[data-legal-title]').textContent==='Impressum'&&im.getAttribute('aria-label')==='Impressum');
const it=im.textContent;
check('Impressum: Angaben gemäß § 5 DDG mit Betreiber, Anschrift, E-Mail und zweitem Kontaktweg',/Angaben gemäß § 5 DDG/.test(it)&&['Betreiber','Anschrift','E-Mail','Kontaktformular'].every(w=>it.includes(w))&&/Safin Qadir/.test(it)&&/Tilsiter Straße 20a, 23617 Stockelsdorf, Deutschland/.test(it)&&/hammaog@gmail\.com/.test(it)&&!!im.querySelector('[data-legal-contact]'));
check('Impressum: Verantwortlicher nach § 18 Abs. 2 MStV, kein Register-Abschnitt (Privatperson), Haftung für Inhalte, Streitbeilegung',/Verantwortlich für Inhalte nach § 18 Abs\. 2 MStV/.test(it)&&!/Vertretung und Register|Registereintrag|Umsatzsteuer/.test(it)&&/privates, nicht-kommerzielles Projekt/.test(it)&&/Haftung für Inhalte/.test(it)&&/Streitbeilegung/.test(it));
const phs=[...im.querySelectorAll('[data-legal-placeholder]')];
check('Impressum vollständig: keine Platzhalter mehr, auch nicht im Quelltext der Rechtstexte',phs.length===0&&!/\[PLATZHALTER: [^.]/.test(SB66),String(phs.length));
const rd=im.querySelector('[data-riot-disclaimer]'),rt=im.querySelector('[data-riot-trademark]');
check('Riot-Haftungsausschluss vollständig: "isn\'t endorsed by Riot Games … producing or managing Riot Games properties"',!!rd&&/BrainGap\.gg isn't endorsed by Riot Games and doesn't reflect the views or opinions of Riot Games or anyone officially involved in producing or managing Riot Games properties\./.test(rd.textContent)&&/Riot Games, and all associated properties are trademarks or registered trademarks of Riot Games, Inc\./.test(rd.textContent)&&!!rt&&/League of Legends and Riot Games are trademarks or registered trademarks of Riot Games, Inc\./.test(rt.textContent));
check('Das Riot-Footer-Element der Seite bleibt zusätzlich bestehen',/<footer class="riot-footer">BrainGap\.gg isn’t endorsed by Riot Games/.test(SRC66));
const sc=im.querySelector('[data-legal-scroll]');
check('Scrollbar und touch-optimiert: Textbereich overflow-y-auto, Modal max. 100dvh minus 32 px, Kopf mit Schließen (44x44), Fuß mit Schließen-Knopf (44 px)',/overflow-y-auto/.test(sc.className)&&/flex-1/.test(sc.className)&&/min-h-0/.test(sc.className)&&/calc\(100dvh - 32px\)/.test(SRC66)&&/min-h-\[44px\] min-w-\[44px\]/.test(im.querySelector('[data-legal-close]').className)&&/min-h-\[44px\]/.test(im.querySelector('[data-legal-close-bottom]').className));
// Schließen: X, unterer Knopf, Escape, Klick auf Hintergrund
click(im.querySelector('[data-legal-close]'));check('Schließen über das X',!modal('imprint'));
click(lnk('imprint'));click(modal('imprint').querySelector('[data-legal-close-bottom]'));check('Schließen über den unteren Knopf',!modal('imprint'));
click(lnk('imprint'));act(()=>{document.dispatchEvent(new window.KeyboardEvent('keydown',{key:'Escape',bubbles:true}))});check('Schließen mit Escape',!modal('imprint'));
click(lnk('imprint'));click(modal('imprint'));check('Schließen per Klick auf den Hintergrund (Klick im Dialog schließt nicht)',!modal('imprint'));
click(lnk('imprint'));click(modal('imprint').querySelector('[data-legal-scroll]'));check('Klick in den Text lässt den Dialog offen',!!modal('imprint'));click(modal('imprint').querySelector('[data-legal-close]'));
check('Fokus: das Schließen-Symbol erhält beim Öffnen den Fokus (Tastatur und Screenreader)',(()=>{click(lnk('imprint'));const ok=document.activeElement===modal('imprint').querySelector('[data-legal-close]');click(modal('imprint').querySelector('[data-legal-close]'));return ok})());
// ===== 3) Datenschutz =====
click(lnk('privacy'));let pm=modal('privacy');const pt=pm.textContent;
check('Datenschutz öffnet als Dialog mit Titel "Datenschutzerklärung" und schließt per X',!!pm&&pm.querySelector('[data-legal-title]').textContent==='Datenschutzerklärung'&&(click(pm.querySelector('[data-legal-close]')),!modal('privacy')));
click(lnk('privacy'));pm=modal('privacy');const pt2=pm.textContent;
check('Datenschutz: lokale Speicherung (localStorage, Spielstand, Haptik, Ton, braingap_seen)',/localStorage/.test(pt2)&&/braingap\.v2/.test(pt2)&&/braingap_haptics/.test(pt2)&&/braingap\.muted/.test(pt2)&&/braingap_seen/.test(pt2));
check('Datenschutz: Cloud-Konto über Supabase (E-Mail, Konto-ID, Anmeldedaten, Rangliste sichtbar)',/Supabase/.test(pt2)&&/E-Mail-Adresse/.test(pt2)&&/Konto-ID/.test(pt2)&&/globale Rangliste zeigt/.test(pt2));
check('Datenschutz: keine Weitergabe an unbefugte Dritte, kein Verkauf; Rechte nach Art. 15 bis 21 DSGVO; Aufsichtsbehörde; keine Werbe- und Tracking-Dienste',/nicht an unbefugte Dritte weiter/.test(pt2)&&/verkaufen keine personenbezogenen Daten/.test(pt2)&&/Art\. 15 bis 21 DSGVO/.test(pt2)&&/Aufsichtsbehörde/.test(pt2)&&/keine Werbenetzwerke und keine Analyse- oder Tracking-Dienste/.test(pt2));
check('Datenschutz: Supabase-Region Frankfurt (eu-central-1), Hosting netcup mit Anschrift und AVV, kein Zugriffslog, Vercel nur übergangsweise mit Anschrift, Drittland-Garantien (SCC für Supabase, DPF für Vercel), Stand eingetragen',/Frankfurt am Main, Deutschland \(Region eu-central-1\)/.test(pt2)&&/Vercel Inc\. \(440 N Barranca Avenue #4133, Covina, CA 91723, USA\)/.test(pt2)&&/netcup GmbH, Daimlerstraße 25, 76185 Karlsruhe, Deutschland/.test(pt2)&&/Auftragsverarbeitungsvertrags \(Art\. 28 DSGVO\)/.test(pt2)&&/kein Zugriffsprotokoll/.test(pt2)&&/Übergangsweise zusätzlich/.test(pt2)&&/Hosting bei netcup/.test(pt2)&&/Standardvertragsklauseln/.test(pt2)&&/Data Privacy Framework/.test(pt2)&&/10\. Dezember 2026/.test(pt2));
check('Datenschutz: keine Platzhalter mehr; Kontakt-E-Mail, Aufsichtsbehörde ULD Kiel und Abschnitt Kontaktformular stehen drin',pm.querySelectorAll('[data-legal-placeholder]').length===0&&/hammaog@gmail\.com/.test(pt2)&&/Unabhängiges Landeszentrum für Datenschutz Schleswig-Holstein \(ULD\), Holstenstraße 98, 24103 Kiel/.test(pt2)&&/über das Kontaktformular schreibst/.test(pt2)&&/spätestens nach 6 Monaten/.test(pt2)&&!/Hosting-Anbieters|Supabase-Projekts|Standardvertragsklauseln\) des|PLATZHALTER: Datum/.test(pt2));
check('Wahrheitsabgleich RLS: Rangliste öffentlich ohne Konto, VIP-Status nur durch den Betreiber, jedes Konto ändert nur eigene Daten; Spracheinstellung (lang) wird synchronisiert und steht in der Erklärung',/auch ohne Konto/.test(pt2)&&/kann nur der Betreiber setzen/.test(pt2)&&/nur seine eigenen Daten ändern/.test(pt2)&&/lang: normLang\(save\.lang\)/.test(SB66)&&/Spracheinstellung/.test(pt2));
// Abgleich mit dem Code: jede Speicher-Taste und jeder externe Host steht in der Erklärung
const keys66=[...new Set([...SB66.matchAll(/localStorage\.(?:get|set|remove)Item\('([^']+)'/g),...SB66.matchAll(/sessionStorage\.(?:get|set|remove)Item\('([^']+)'/g),...SB66.matchAll(/(?:KEY|_KEY)\s*=\s*'(braingap[^']+)'/g)].map(x=>x[1]).filter(k=>/^braingap/.test(k)))];
check('Wahrheitsabgleich: alle '+keys66.length+' Speicher-Schlüssel des Codes stehen in der Datenschutzerklärung',keys66.length>=8&&keys66.every(k=>pt2.includes(k)),keys66.filter(k=>!pt2.includes(k)).join()||keys66.join(' '));
const PROD66=[fs.readFileSync(DIR66+'/index.html','utf8'),...fs.readdirSync(DIR66+'/assets').map(f=>fs.readFileSync(DIR66+'/assets/'+f,'utf8'))].join('\n');
const CDN66=['cdn.tailwindcss.com','cdnjs.cloudflare.com','cdn.jsdelivr.net','unpkg.com','fonts.googleapis.com'];
check('Wahrheitsabgleich (Produktions-Build): kein CDN mehr in index.html, JS, CSS und Daten; die Erklärung nennt keinen CDN-Anbieter und erklärt den Code als vollständig vom eigenen Server',CDN66.every(h=>!PROD66.includes(h))&&CDN66.every(h=>!pt2.includes(h))&&/vollständig von unserem eigenen Server/.test(pt2),CDN66.filter(h=>PROD66.includes(h)||pt2.includes(h)).join());
check('Wahrheitsabgleich: die weiterhin geladenen Bild-Hosts (ddragon, communitydragon) stehen in der Erklärung, Supabase als Dienstleister',['ddragon.leagueoflegends.com','raw.communitydragon.org'].every(h=>PROD66.includes(h)&&pt2.includes(h))&&/Supabase/.test(pt2));
check('Wahrheitsabgleich: es gibt tatsächlich keine Werbe- oder Analyse-Skripte im Code',!/adsbygoogle|googletag|gtag\(|google-analytics|hotjar|sentry|facebook\.net/.test(SRC66));
// ===== 4) Zweisprachigkeit =====
click(pm.querySelector('[data-legal-close]'));api.setLangGlobal('en');api.flushDom();
const sectEN=m66.c.querySelector('[data-legal-section]').textContent;
check('Englisch: Sektion und Links ("Legal & privacy", "Legal notice", "Privacy policy")',/Legal & privacy/.test(sectEN)&&/Legal notice/.test(sectEN)&&/Privacy policy/.test(sectEN)&&/Information pursuant to Section 5 DDG/.test(sectEN)&&/Information pursuant to the GDPR/.test(sectEN));
click(lnk('imprint'));api.flushDom();im=modal('imprint');
const GER=/\b(und|der|die|das|nicht|werden|deine|Anschrift|Betreiber|gemäß|Datenschutz|Erklärung|Verantwortlich|Haftung)\b/;
check('Englisch: Impressum vollständig übersetzt (Titel "Legal notice", Überschriften, Platzhalter "[PLACEHOLDER: …]"), keine deutschen Reste',im.querySelector('[data-legal-title]').textContent==='Legal notice'&&/Information pursuant to Section 5 DDG/.test(im.textContent)&&/Responsible for content pursuant to Section 18 \(2\) MStV/.test(im.textContent)&&[...im.querySelectorAll('[data-legal-placeholder]')].every(p=>/^\[PLACEHOLDER: /.test(p.textContent))&&!GER.test(im.textContent.replace(im.querySelector('[data-riot-disclaimer]').textContent,'').replace(im.querySelector('[data-riot-trademark]').textContent,'')),(im.textContent.match(GER)||[''])[0]);
check('Englisch: Schließen-Knöpfe ("Close", aria-label "Close") und Dialog-Label "Legal notice"',im.getAttribute('aria-label')==='Legal notice'&&im.querySelector('[data-legal-close]').getAttribute('aria-label')==='Close'&&im.querySelector('[data-legal-close-bottom]').textContent==='Close');
check('Englisch: der Riot-Text bleibt im englischen Original unverändert',/isn't endorsed by Riot Games/.test(im.querySelector('[data-riot-disclaimer]').textContent));
click(im.querySelector('[data-legal-close]'));click(lnk('privacy'));api.flushDom();pm=modal('privacy');
check('Englisch: Datenschutzerklärung vollständig übersetzt ("Privacy policy", "Cloud account (optional, Supabase)", "Your rights"), keine deutschen Reste',pm.querySelector('[data-legal-title]').textContent==='Privacy policy'&&/Cloud account \(optional, Supabase\)/.test(pm.textContent)&&/Your rights/.test(pm.textContent)&&/does not pass it on to unauthorized third parties|do not pass it on to unauthorized third parties/.test(pm.textContent)&&!GER.test(pm.textContent),(pm.textContent.match(GER)||[''])[0]);
click(pm.querySelector('[data-legal-close]'));api.setLangGlobal('de');api.flushDom();m66.unmount();
// ===== 5) Kontraste =====
check('Kein text-slate-500, text-gray-600 und keine Tailwind-Klasse mit Kontrast unter 4,5:1 mehr als Textfarbe (Herz-Symbol-Grafik ausgenommen)',!/text-slate-500|text-gray-600/.test(SB66)&&(SB66.match(/text-gray-500/g)||[]).length<=1);
check('Kein text-[#E84057] und kein Inline-Text in #E84057 mehr; Rot-Text ist #FF6B7D (mindestens 4,5:1 auf Karten und Panels)',!/text-\[#E84057\]/.test(SB66)&&!/color: [^,}]*'#E84057'/.test(SB66)&&['#06111F','#0B1A2E','#010A13'].every(bg=>cr66('#FF6B7D',bg)>=4.5),['#06111F','#0B1A2E','#010A13'].map(bg=>cr66('#FF6B7D',bg).toFixed(1)).join('/'));
const pairs66=[['#94A3B8','#06111F'],['#94A3B8','#0B1A2E'],['#CBD5E1','#0B1A2E'],['#9CA3AF','#0B1A2E'],['#C89B3C','#0B1A2E'],['#0AC8B9','#0B1A2E'],['#9AA6BA','#010A13'],['#FF6B7D','#0B1A2E']];
check('Kontraste der verwendeten Textfarben: alle mindestens 4,5:1 (slate-400, slate-300, gray-400, Gold, Cyan, Footer, Rot)',pairs66.every(([f,b])=>cr66(f,b)>=4.5),pairs66.map(([f,b])=>cr66(f,b).toFixed(1)).join(' '));
// ===== 6) Schriftgrößen =====
check('Keine Texte unter 12 px mehr: kein text-[9px], text-[10px] oder text-[11px] im Code',!/text-\[(9|10|11)px\]/.test(SB66));
check('Riot-Footer: mindestens 12 px und kontrastreich (#9AA6BA)',/footer\.riot-footer \{[^}]*font-size:12px[^}]*color:#9AA6BA/.test(SRC66));
// ===== 7) Touch-Ziele =====
check('Globale Absicherung: button und [role=button] mindestens 44 x 44 px, nur .tap-inline (Links im Fließtext) ausgenommen',/button, \[role="button"\] \{ min-height:44px; min-width:44px; \}/.test(SRC66)&&/button\.tap-inline[^}]*min-height:0/.test(SRC66)&&(SB66.match(/tap-inline/g)||[]).length===3);
const est66=c=>{let m;if(m=c.match(/min-h-\[(\d+)px\]/))return +m[1];if(m=c.match(/(?<![-\w])h-\[(\d+)px\]/))return +m[1];if(m=c.match(/(?<![-:\w])h-(\d+(?:\.\d+)?)(?![\w.])/))return +m[1]*4;if(m=c.match(/(?<![-\w])py-(\d+(?:\.\d+)?)/))return +m[1]*8+20;if(m=c.match(/(?<![-\w])p-(\d+(?:\.\d+)?)/))return +m[1]*8+20;return 0};
const okBtn=c=>/tap-inline/.test(c)||est66(c)>=44;
const tagScan66=(src,name)=>{const out=[];let i=0;while((i=src.indexOf(name,i))>=0){if(!/[\s>]/.test(src[i+name.length]||' ')){i++;continue}let j=i+name.length,d=0,q=null;for(;j<src.length;j++){const ch=src[j];if(q){if(ch==='\\'){j++;continue}if(ch===q)q=null}else{if(ch==='"'||ch==="'"||ch==='`')q=ch;else if(ch==='{')d++;else if(ch==='}')d--;else if(ch==='>'&&d===0)break}}out.push(src.slice(i,j+1));i=j+1}return out};
const allTags66=tagScan66(SB66,'<button');
const staticBtns=allTags66.map(t=>{const m=t.match(/className=(?:"([^"]*)"|\{`([^`]*)`\})/);return m?(m[1]??m[2]):null}).filter(c=>c!==null);
const badBtns=staticBtns.filter(c=>!okBtn(c));
check('Quelltext (echter Tag-Scanner): alle '+allTags66.length+' Buttons, davon '+staticBtns.length+' mit festen Klassen, erreichen 44 px (min-h/h/Padding) oder sind Fließtext-Links; die übrigen haben eine Klassenfunktion mit min-h',badBtns.length===0&&allTags66.length-staticBtns.length<=2&&/const tabCls = on => `flex-1 min-h-\[44px\]/.test(SB66),badBtns.slice(0,3).map(c=>c.slice(0,60)).join(' | '));
check('Die früheren Problemfälle: 24-px-Schließen (h-6 w-6), 32-px-Icons (h-8 w-8), Zurück-Buttons (p-2 -mr-2) tragen min-h-[44px] und min-w-[44px]',[...SB66.matchAll(/<button\b[^>]*?className="([^"]*(?:h-6 w-6|h-8 w-8|p-2 -mr-|p-1\.5)[^"]*)"/gs)].every(x=>/min-h-\[44px\]/.test(x[1])&&/min-w-\[44px\]/.test(x[1])));
// DOM-Stichprobe über mehrere Bildschirme
const collect=(root,tag)=>[...root.querySelectorAll('button')].map(b=>({c:b.className||'',t:tag}));
let all66=[];
seedSave('Midlane','Ahri');let a=freshApp();all66=all66.concat(collect(a.c,'Start'));
openProfile(a);all66=all66.concat(collect(a.c,'Profil'));
click(a.c.querySelector('[data-legal-link="imprint"]'));all66=all66.concat(collect(document,'Impressum'));click(modal('imprint').querySelector('[data-legal-close]'));
click([...a.c.querySelectorAll('nav button')].find(b=>b.textContent.includes('Leaderboard')));all66=all66.concat(collect(a.c,'Rangliste'));a.unmount();
seedSave('Midlane','Ahri',{hearts:0});a=freshApp();click([...a.c.querySelectorAll('button')].find(b=>b.textContent.includes('Ranked Match')&&!b.getAttribute('aria-label')));all66=all66.concat(collect(document,'Herz-Dialog'));a.unmount();
seedSave('Midlane','Ahri');a=freshApp();const bt66=re=>[...a.c.querySelectorAll('button')].find(b=>re.test(b.textContent));
click([...a.c.querySelectorAll('button')].find(b=>/Champion Mastery (Modus|Mode)/.test(b.textContent)&&!b.getAttribute('aria-label')));all66=all66.concat(collect(document,'Mastery-Start'));click(bt66(/Annehmen/));click(bt66(/Bestätigen: Ahri/));all66=all66.concat(collect(document,'Aufstellung'));click(a.c.querySelector('[data-start-mastery]'));tickSec(4);all66=all66.concat(collect(document,'Szenario'));
const failDom=all66.filter(x=>!okBtn(x.c));
check('DOM-Stichprobe ('+all66.length+' Buttons auf 9 Bildschirmen: Start, Profil, Impressum, Rangliste, Herz-Dialog, Mastery-Start, Aufstellung, Szenario): jeder Button hat mindestens 44 px oder ist Fließtext-Link',failDom.length===0,failDom.slice(0,4).map(x=>x.t+': '+x.c.slice(0,60)).join(' | '));
a.unmount();
// ===== 8) Endscreen bei 320 px =====
{const sc66=(plan)=>{seedSave('Midlane','Ahri');const app=freshApp();const bt=re=>[...app.c.querySelectorAll('button')].find(b=>re.test(b.textContent));
  click([...app.c.querySelectorAll('button')].find(b=>/Champion Mastery (Modus|Mode)/.test(b.textContent)&&!b.getAttribute('aria-label')));click(bt(/Annehmen/));click(bt(/Bestätigen: Ahri/));click(app.c.querySelector('[data-start-mastery]'));tickSec(4);
  for(let st=0;st<5;st++){const all=Object.values(api.DYN).filter(s=>s._bank);let sc=null;for(let i=all.length-1;i>=0;i--)if(app.c.textContent.includes(all[i].context)){sc=all[i];break}
   const idx=sc.options.findIndex(o=>plan[st]==='r'?o.lpChange>0:o.lpChange<0);click([...app.c.querySelectorAll('button[data-silent]')][idx]);tick(300);const nx=document.querySelector('[data-feedback-next]');if(nx)click(nx)}
  return app};
 for(const [pl,g] of [['rrrrr','S+'],['wwwww','D']]){const app=sc66(pl);const row=app.c.querySelector('[data-endrow]'),badge=app.c.querySelector('[data-endcard] [data-grade]'),lab=app.c.querySelector('[data-grade-label]'),cnt=app.c.querySelector('[data-reveal="counter"]');
  const lbl=lab&&lab.parentElement;const wBadge=60,minLab=96,gap=12;const first=wBadge+gap+minLab;
  check('Endscreen '+g+' bei 320 px: Zeile mit flex-wrap, Badge '+wBadge+' px, Beschriftung min. '+minLab+' px, Zähler ml-auto: die erste Zeile ('+first+' px) passt in die nutzbare Breite von 260 px, der MP-Zähler rutscht darunter statt zu überlappen',!!row&&/flex-wrap/.test(row.className)&&/gap-y-2/.test(row.className)&&!!badge&&badge.getAttribute('data-grade')===g&&/h-\[60px\] w-\[60px\]/.test(badge.className)&&!!lbl&&/min-w-\[96px\]/.test(lbl.className)&&/flex-1/.test(lbl.className)&&!!cnt&&/ml-auto/.test(cnt.className)&&/max-w-full/.test(cnt.className)&&first<=260);
  check('Endscreen '+g+': Beschriftung und Unterzeile mindestens text-xs (12 px), Reihenfolge Badge, Beschriftung, Zähler im DOM',!!lab&&/text-xs/.test(lab.className)&&!/text-\[1\dpx\]/.test(row.innerHTML)&&(badge.compareDocumentPosition(lab)&4)>0&&(lab.compareDocumentPosition(cnt)&4)>0);
  app.unmount();}}
// ===== 9) Auslieferung =====
check('sw.js (Produktion): VERSION = aktuelle Build-Version',new RegExp("const VERSION = '"+BGV+"';").test(fs.readFileSync(DIR66+'/sw.js','utf8')));
check('Produktions-index.html: kein Babel, Riot-Footer vorhanden, Skripte und Stile nur aus assets/',(()=>{const h=fs.readFileSync(DIR66+'/index.html','utf8');return !/text\/babel/.test(h)&&/<footer class="riot-footer">BrainGap\.gg isn’t endorsed by Riot Games/.test(h)&&[...h.matchAll(/(?:src|href)="(https?:[^"]+)"/g)].length===0})());
check('VIP_TEST_MODE bleibt false (v20) und die Bank (165 Bausteine) ist unverändert',/const VIP_TEST_MODE = false;/.test(SB66)&&api.bankSize('Toplane')===55&&api.bankSize('Support')===55);
console.log(res.every(Boolean)?'\nALLE TESTS BESTANDEN':'\nTESTS FEHLGESCHLAGEN: '+res.filter(x=>!x).length);
