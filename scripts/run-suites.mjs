// Führt alle jsdom-Suiten aus source/tests aus (Ersatz für das alte runall.sh, ohne feste /tmp-Pfade).
// Voraussetzung: "npm run build" ist gelaufen (source/build/dist und dist-test existieren).
// Aufruf: node scripts/run-suites.mjs [t24 t37 …]   Ohne Argumente laufen alle Suiten.
// Umgebung: BG_JOBS (parallele Suiten, Standard = CPU-Kerne), BG_TIMEOUT (Sekunden je Suite, Standard 290)
import { spawn, execFileSync } from 'node:child_process';
import { readdirSync, readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import os from 'node:os';

const REPO = join(dirname(fileURLToPath(import.meta.url)), '..');
const SRC_DIR = join(REPO, 'source'), TESTS = join(SRC_DIR, 'tests'), BUILD = join(SRC_DIR, 'build');
const SRC = join(SRC_DIR, 'braingap-source.html');
const DIST = join(BUILD, 'dist'), TEST_DIR = join(BUILD, 'dist-test');
const VIP = join(BUILD, 'vip');   // Build-Variante mit VIP_TEST_MODE = true, nur für t36

if (!existsSync(join(TEST_DIR, 'app.js'))) { console.error('source/build/dist-test fehlt. Zuerst "npm run build" ausführen.'); process.exit(1); }

// Suiten: alle tNN.js (ohne die Test-Köpfe tNNhead.js) plus harness, harness2b, smoke
const all = readdirSync(TESTS).filter(f => /^(t\d+[a-z]?|harness2?b?|smoke)\.js$/.test(f)).map(f => f.slice(0, -3))
  .sort((a, b) => (parseInt(a.slice(1)) || 999) - (parseInt(b.slice(1)) || 999) || a.localeCompare(b));
const wanted = process.argv.slice(2);
const list = wanted.length ? wanted : all;
const unknown = list.filter(s => !all.includes(s));
if (unknown.length) { console.error('Unbekannte Suite: ' + unknown.join(', ')); process.exit(1); }

// VIP-Variante bauen, falls t36 dabei ist
if (list.includes('t36')) {
  mkdirSync(VIP, { recursive: true });
  const src = readFileSync(SRC, 'utf8');
  if (!src.includes('const VIP_TEST_MODE = false;')) { console.error('VIP_TEST_MODE-Schalter im Quelltext nicht gefunden'); process.exit(1); }
  writeFileSync(join(VIP, 'source.html'), src.replace('const VIP_TEST_MODE = false;', 'const VIP_TEST_MODE = true;'));
  execFileSync(process.execPath, [join(BUILD, 'build.mjs')], { stdio: 'ignore', env: { ...process.env,
    BG_SOURCE: join(VIP, 'source.html'), BG_DIST: join(VIP, 'dist'), BG_TEST_OUT: join(VIP, 'dist-test'),
    BG_PREVIEW_OUT: join(VIP, 'dist-preview'), BG_WORK: join(BUILD, 'work-vip'), BG_INFO: join(VIP, 'build-info.json') } });
}

const jobs = Math.max(1, parseInt(process.env.BG_JOBS) || os.availableParallelism?.() || os.cpus().length);
const timeoutMs = (parseInt(process.env.BG_TIMEOUT) || 290) * 1000;
const results = [];
const t0 = Date.now();

function run(name) {
  return new Promise(resolve => {
    const vip = name === 't36';
    const env = { ...process.env, BG_TEST_DIR: vip ? join(VIP, 'dist-test') : TEST_DIR, BG_DIST: DIST, BG_SOURCE: SRC };
    const start = Date.now();
    const p = spawn(process.execPath, [join(TESTS, name + '.js'), vip ? join(VIP, 'source.html') : SRC], { cwd: TESTS, env });
    let out = '';
    p.stdout.on('data', d => out += d); p.stderr.on('data', d => out += d);
    const timer = setTimeout(() => { out += '\nZEITLIMIT überschritten'; p.kill('SIGKILL'); }, timeoutMs);
    p.on('close', code => {
      clearTimeout(timer);
      const lines = out.split('\n');
      const failLines = lines.filter(l => /^FEHLER|FEHLGESCHLAGEN|TypeError|ReferenceError|SyntaxError|Cannot find|ZEITLIMIT/.test(l));
      const passed = code === 0 && /BESTANDEN/.test(out) && !failLines.length;
      const r = { name, passed, secs: ((Date.now() - start) / 1000).toFixed(1), failLines: failLines.length ? failLines : (passed ? [] : lines.filter(Boolean).slice(-5)) };
      results.push(r);
      console.log(`${passed ? 'ok    ' : 'FEHLER'} ${name.padEnd(10)} ${r.secs.padStart(6)} s`);
      if (!passed) r.failLines.slice(0, 5).forEach(l => console.log('         ' + l.slice(0, 220)));
      resolve();
    });
  });
}

const queue = [...list];
await Promise.all(Array.from({ length: Math.min(jobs, queue.length) }, async () => { while (queue.length) await run(queue.shift()); }));

const failed = results.filter(r => !r.passed);
console.log(`\n${results.length - failed.length} von ${results.length} Suiten bestanden (${((Date.now() - t0) / 1000).toFixed(0)} s, ${jobs} parallel).`);
if (failed.length) { console.log('Fehlgeschlagen: ' + failed.map(r => r.name).join(', ')); process.exit(1); }
