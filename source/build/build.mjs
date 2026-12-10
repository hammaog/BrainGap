// BrainGap.gg Produktions-Build
// Quelle:  source/braingap-source.html (ein Dokument mit Stil, Wörterbuch, JSX-Code)
// Ergebnis: dist/index.html, dist/sw.js, dist/assets/app.<hash>.js|css, dist/assets/data.<hash>.js (+ Manifest und Icons)
//           dist-test/ (dieselbe Übersetzung, aber React extern, für die Test-Suiten)
//           dist-preview/braingap-preview.html (alles in einer Datei, für die Vorschau)
// Aufruf:  node build.mjs
import fs from 'fs'; import path from 'path'; import crypto from 'crypto'; import vm from 'vm'; import zlib from 'zlib';
import { fileURLToPath } from 'url'; import { execFileSync } from 'child_process'; import { createRequire } from 'module';
import * as esbuild from 'esbuild';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
// Standardpfade relativ zum Repo: source/braingap-source.html und die statischen Dateien im Repo-Hauptverzeichnis
const SRC = process.env.BG_SOURCE || path.join(ROOT, '..', 'braingap-source.html');
const STATIC_DIR = process.env.BG_STATIC || path.join(ROOT, '..', '..');
// Version: BG_VERSION, sonst die Version aus der ausgelieferten sw.js im Repo-Hauptverzeichnis
const VERSION = process.env.BG_VERSION || ((() => { try { return fs.readFileSync(path.join(STATIC_DIR, 'sw.js'), 'utf8').match(/const VERSION = '([^']+)'/)[1]; } catch { return 'dev'; } })());
const OUT = process.env.BG_DIST || path.join(ROOT, 'dist');
const OUT_TEST = process.env.BG_TEST_OUT || path.join(ROOT, 'dist-test'), OUT_PREVIEW = process.env.BG_PREVIEW_OUT || path.join(ROOT, 'dist-preview'), WORK = process.env.BG_WORK || path.join(ROOT, 'work');
for (const d of [OUT, OUT_TEST, OUT_PREVIEW, WORK]) { fs.rmSync(d, { recursive: true, force: true }); fs.mkdirSync(d, { recursive: true }); }
fs.mkdirSync(path.join(OUT, 'assets'));
const hash = buf => crypto.createHash('sha256').update(buf).digest('hex').slice(0, 10);
const kb = n => (n / 1024).toFixed(0) + ' KB';
const must = (c, m) => { if (!c) { console.error('BUILD-FEHLER: ' + m); process.exit(1); } };

// ---------- 1) Quelle zerlegen ----------
const html = fs.readFileSync(SRC, 'utf8');
const between = (s, a, b, from = 0) => { const i = s.indexOf(a, from); must(i >= 0, a + ' fehlt'); const j = s.indexOf(b, i + a.length); must(j >= 0, b + ' fehlt'); return [s.slice(i + a.length, j), j + b.length]; };
const [headHtml] = between(html, '<head>', '</head>');
const [styleCss] = between(html, '<style>', '</style>');
const [dataJs] = between(html, '<script id="en-ui-data">', '</script>');
const [appSrc] = between(html, '<script type="text/babel">', '</script>');
const footer = html.match(/<footer class="riot-footer">[\s\S]*?<\/footer>/)[0];
const headTags = headHtml.split('\n').filter(l => /^<(meta|title|link)\b/.test(l.trim())).map(l => l.trim());
must(headTags.length >= 8, 'zu wenige Head-Tags');

// ---------- 2) Daten (Wörterbuch + Mastery-Bank) ----------
const sandbox = { window: {} }; vm.runInNewContext(dataJs, sandbox);
const dataKeys = Object.keys(sandbox.window).filter(k => k.startsWith('__'));
must(dataKeys.includes('__EN_UI') && dataKeys.includes('__MASTERY_BANK'), 'Wörterbuch oder Bank fehlt');
const dataOut = dataKeys.map(k => `window.${k}=JSON.parse(${JSON.stringify(JSON.stringify(sandbox.window[k]))});`).join('\n');
fs.writeFileSync(path.join(WORK, 'data.js'), dataOut);

// ---------- 3) App-Code: Mount abtrennen, Test-Naht anhängen ----------
const mountAt = appSrc.indexOf('ReactDOM.createRoot');
must(mountAt > 0, 'ReactDOM.createRoot nicht gefunden');
const mountLine = appSrc.slice(mountAt).trim();
must(/^ReactDOM\.createRoot\(document\.getElementById\('root'\)\)\.render\(<ErrorBoundary><App \/><Splash \/><\/ErrorBoundary>\);$/.test(mountLine), 'Mount-Zeile unerwartet: ' + mountLine.slice(0, 120));
const names = JSON.parse(fs.readFileSync(path.join(ROOT, 'hook_names.json'), 'utf8'));
const hook = names.map(n => `${n}: typeof ${n} !== "undefined" ? ${n} : undefined`).join(', ') + ', RUNS2: null, GENERIC_RAW: typeof GENERIC !== "undefined" ? GENERIC : null';
const wrapped = `module.exports = function (React, ReactDOM) {\n${appSrc.slice(0, mountAt)}\n` +
  `/* Test-Naht: nur wenn eine Testumgebung window.__BG_TEST_HOOK__ VOR dem Laden definiert, bekommt sie die internen Funktionen; im Browser fehlt der Haken und die App startet normal. */\n` +
  `if (typeof window.__BG_TEST_HOOK__ === 'function') { window.__BG_TEST_HOOK__({ ${hook} }); } else { ${mountLine} }\n};\n`;
fs.writeFileSync(path.join(WORK, 'app-code.jsx'), wrapped);

const mainProd = `import React from 'react';\nimport * as ReactDOMBase from 'react-dom';\nimport { createRoot } from 'react-dom/client';\nimport { createClient } from '@supabase/supabase-js';\nconst start = require('./app-code.jsx');\nwindow.supabase = { createClient };\nstart(React, { ...ReactDOMBase, createRoot });\n`;
const mainTest = mainProd.replace("import { createClient } from '@supabase/supabase-js';\n", '').replace('window.supabase = { createClient };\n', '');
fs.writeFileSync(path.join(WORK, 'main.js'), mainProd); fs.writeFileSync(path.join(WORK, 'main-test.js'), mainTest);

// ---------- 4) JavaScript bündeln (Produktion + Test-Variante mit demselben Compiler) ----------
const common = { bundle: true, minify: true, target: 'es2019', format: 'iife', loader: { '.jsx': 'jsx' }, jsx: 'transform', jsxFactory: 'React.createElement', jsxFragment: 'React.Fragment',
  define: { 'process.env.NODE_ENV': '"production"' }, legalComments: 'none', logLevel: 'warning', charset: 'utf8', absWorkingDir: ROOT };
const prod = await esbuild.build({ ...common, entryPoints: [path.join(WORK, 'main.js')], write: false });
const appJs = prod.outputFiles[0].text;
await esbuild.build({ ...common, entryPoints: [path.join(WORK, 'main-test.js')], outfile: path.join(OUT_TEST, 'app.js'), external: ['react', 'react-dom', 'react-dom/client'] });
fs.writeFileSync(path.join(OUT_TEST, 'data.js'), dataOut);

// ---------- 5) CSS: Tailwind-Scan über den App-Code, danach die eigenen Stile ----------
fs.writeFileSync(path.join(WORK, 'tw-in.css'), '@tailwind base;\n@tailwind components;\n@tailwind utilities;\n');
fs.writeFileSync(path.join(WORK, 'tailwind.config.cjs'), `module.exports = { content: [${JSON.stringify(path.join(WORK, 'app-code.jsx'))}], theme: { extend: { fontFamily: { serif: ['Cinzel', 'Georgia', 'Cambria', '"Times New Roman"', 'serif'] } } }, plugins: [] };\n`);
execFileSync(process.execPath, [createRequire(import.meta.url).resolve('tailwindcss/lib/cli.js'), '-i', path.join(WORK, 'tw-in.css'), '-o', path.join(WORK, 'tw-out.css'), '-c', path.join(WORK, 'tailwind.config.cjs'), '--minify'], { stdio: ['ignore', 'ignore', 'pipe'] });
const twCss = fs.readFileSync(path.join(WORK, 'tw-out.css'), 'utf8');
// Reihenfolge wie bisher im Browser: zuerst die eigenen Stile, danach Tailwind
// Schriften: url(fonts/<name>.woff2) aus dem eigenen CSS wird zu einer gehashten Datei neben dem CSS in assets/
const FONT_DIR = process.env.BG_FONTS || path.join(ROOT, '..', 'fonts');   // source/fonts
const fonts = [];   // { src, name, buf }
const styleCssFonts = styleCss.replace(/url\(fonts\/([A-Za-z0-9._-]+\.woff2)\)/g, (m, f) => {
  const fp = path.join(FONT_DIR, f); must(fs.existsSync(fp), 'Schrift fehlt: ' + fp);
  let e = fonts.find(x => x.src === f);
  if (!e) { const buf = fs.readFileSync(fp); e = { src: f, name: f.replace(/\.woff2$/, '') + '.' + hash(buf) + '.woff2', buf }; fonts.push(e); }
  return `url(${e.name})`;
});
const cssRes = await esbuild.transform(styleCssFonts + '\n' + twCss, { loader: 'css', minify: true, charset: 'utf8' });
const appCss = cssRes.code;

// ---------- 6) Dateien mit Inhalts-Hash schreiben ----------
const names3 = { js: `app.${hash(appJs)}.js`, css: `app.${hash(appCss)}.css`, data: `data.${hash(dataOut)}.js` };
for (const f of fonts) fs.writeFileSync(path.join(OUT, 'assets', f.name), f.buf);
fs.writeFileSync(path.join(OUT, 'assets', names3.js), appJs); fs.writeFileSync(path.join(OUT, 'assets', names3.css), appCss); fs.writeFileSync(path.join(OUT, 'assets', names3.data), dataOut);
const swReg = `<script>\n  /* Service Worker: Offline-Cache und PWA-Installierbarkeit (sw.js liegt neben der index.html) */\n  if ('serviceWorker' in navigator) {\n    window.addEventListener('load', () => {\n      navigator.serviceWorker.register('sw.js').catch(err => console.info('BrainGap: Service Worker nicht registriert (z. B. kein HTTPS)', err));\n    });\n  }\n</script>`;
const indexHtml = `<!DOCTYPE html>\n<html lang="de">\n<head>\n${headTags.join('\n')}\n${fonts.map(f => `<link rel="preload" href="assets/${f.name}" as="font" type="font/woff2" crossorigin>\n`).join('')}<link rel="stylesheet" href="assets/${names3.css}">\n</head>\n<body>\n<div id="root"></div>\n${footer}\n<script src="assets/${names3.data}" defer></script>\n<script src="assets/${names3.js}" defer></script>\n${swReg}\n</body>\n</html>\n`;
fs.writeFileSync(path.join(OUT, 'index.html'), indexHtml);
const buildAssets = [`assets/${names3.css}`, `assets/${names3.data}`, `assets/${names3.js}`, ...fonts.map(f => `assets/${f.name}`)];
fs.writeFileSync(path.join(OUT, 'sw.js'), fs.readFileSync(path.join(ROOT, 'sw.template.js'), 'utf8').replace('__VERSION__', VERSION).replace('__BUILD_ASSETS__', JSON.stringify(buildAssets, null, 2)));
for (const f of ['manifest.json', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png']) { must(fs.existsSync(path.join(STATIC_DIR, f)), f + ' fehlt'); fs.copyFileSync(path.join(STATIC_DIR, f), path.join(OUT, f)); }

// ---------- 7) Vorschau in einer Datei (für die Artifact-Vorschau) ----------
const esc = s => s.replace(/<\/script/gi, '<\\/script');
fs.writeFileSync(path.join(OUT_PREVIEW, 'braingap-preview.html'), `<!DOCTYPE html>\n<html lang="de">\n<head>\n${headTags.filter(t => !/rel="(manifest|icon|apple-touch-icon)"/.test(t)).join('\n')}\n<style>${fonts.reduce((c, f) => c.split(`url(${f.name})`).join(`url(data:font/woff2;base64,${f.buf.toString('base64')})`), appCss)}</style>\n</head>\n<body>\n<div id="root"></div>\n${footer}\n<script>${esc(dataOut)}</script>\n<script>${esc(appJs)}</script>\n</body>\n</html>\n`);

// ---------- 8) Prüfungen und Bericht ----------
const all = [indexHtml, appJs, appCss, dataOut, fs.readFileSync(path.join(OUT, 'sw.js'), 'utf8')].join('\n');
const cdn = ['cdn.tailwindcss.com', 'cdnjs.cloudflare.com', 'cdn.jsdelivr.net', 'unpkg.com', 'esm.sh', 'fonts.googleapis.com'].filter(h => all.includes(h));
must(cdn.length === 0, 'CDN-Verweise im Ergebnis: ' + cdn.join(', '));
must(!/text\/babel|babel\.min|@babel\/standalone/.test(indexHtml + appJs), 'Babel-Reste im Ergebnis');
const hosts = [...new Set([...all.matchAll(/https?:\/\/([a-z0-9.\-]+)/gi)].map(m => m[1].toLowerCase()))].sort();
console.log('Build ' + VERSION + ' fertig');
for (const [k, f] of [['app.js', names3.js], ['app.css', names3.css], ['data.js', names3.data]]) { const b = fs.readFileSync(path.join(OUT, 'assets', f)); console.log(`  ${f.padEnd(24)} ${kb(b.length).padStart(8)}  (gzip ${kb(zlib.gzipSync(b).length)})`); }
for (const f of fonts) console.log(`  ${f.name.padEnd(24)} ${kb(f.buf.length).padStart(8)}  (Schrift, selbst gehostet)`);
console.log(`  index.html ${kb(indexHtml.length)} | sw.js ${kb(fs.statSync(path.join(OUT, 'sw.js')).size)} | Vorschau-Datei ${kb(fs.statSync(path.join(OUT_PREVIEW, 'braingap-preview.html')).size)}`);
console.log('  Externe Hosts in den Ergebnisdateien:', hosts.join(', '));
console.log('  Tailwind-CSS-Regeln: ' + (twCss.match(/\{/g) || []).length + ' | Hook-Namen: ' + names.length);
fs.writeFileSync(process.env.BG_INFO || path.join(ROOT, 'build-info.json'), JSON.stringify({ version: VERSION, files: { ...names3, fonts: fonts.map(f => f.name) }, buildAssets, hosts }, null, 1));
