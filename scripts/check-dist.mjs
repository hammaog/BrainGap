// Prüft die ausgelieferten Dateien im Hauptverzeichnis, ohne etwas zu verändern.
// Aufruf: node scripts/check-dist.mjs   (aus dem Repo-Hauptverzeichnis, oder Pfad als Argument)
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, resolve } from 'node:path';
import { execFileSync } from 'node:child_process';

const root = resolve(process.argv[2] || '.');
const errors = [];
const ok = msg => console.log('  ok  ' + msg);
const fail = msg => { errors.push(msg); console.log('  FEHLER  ' + msg); };
const read = p => readFileSync(join(root, p), 'utf8');

// 1. index.html: welche gehashten Dateien werden geladen?
const html = read('index.html');
const htmlOnly = [...html.matchAll(/(?:href|src)="(assets\/[^"]+)"/g)].map(m => m[1]).sort();
// Rang-Wappen werden nicht von der index.html, sondern aus dem App-Code geladen (assets/emblem-<liga>.<hash>.webp)
const appFile = htmlOnly.find(a => /assets\/app\.[0-9a-f]{10}\.js$/.test(a));
const emblemAssets = appFile && existsSync(join(root, appFile)) ? [...new Set([...readFileSync(join(root, appFile), 'utf8').matchAll(/assets\/emblem-[a-z]+\.[0-9a-f]{10}\.webp/g)].map(m => m[0]))] : [];
const htmlAssets = [...htmlOnly, ...emblemAssets].sort();
htmlAssets.length ? ok(`index.html lädt ${htmlAssets.length} Dateien aus assets/`) : fail('index.html lädt keine Dateien aus assets/');

// 2. Jede Datei existiert und der Name enthält die ersten 10 Zeichen ihres SHA-256
for (const a of htmlAssets) {
  if (!existsSync(join(root, a))) { fail(`${a} fehlt`); continue; }
  const want = a.match(/\.([0-9a-f]{10})\.[a-z0-9]+$/)?.[1];
  const got = createHash('sha256').update(readFileSync(join(root, a))).digest('hex').slice(0, 10);
  want === got ? ok(`${a} Hash stimmt`) : fail(`${a}: Hash im Namen ${want}, Inhalt ${got}`);
}

// 3. Keine verwaisten Dateien in assets/
const onDisk = readdirSync(join(root, 'assets')).map(f => 'assets/' + f).sort();
const orphans = onDisk.filter(f => !htmlAssets.includes(f));
orphans.length ? fail(`Nicht verwendete Dateien in assets/: ${orphans.join(', ')}`) : ok('keine verwaisten Dateien in assets/');

// 4. sw.js speichert genau dieselben Dateien vorab
const sw = read('sw.js');
const block = sw.match(/const BUILD_ASSETS = \[([\s\S]*?)\];/);
const swAssets = block ? [...block[1].matchAll(/"([^"]+)"/g)].map(m => m[1]).sort() : [];
JSON.stringify(swAssets) === JSON.stringify(htmlAssets)
  ? ok('sw.js BUILD_ASSETS = Dateien aus index.html')
  : fail(`sw.js BUILD_ASSETS (${swAssets.join(', ')}) passt nicht zu index.html (${htmlAssets.join(', ')})`);
const version = sw.match(/const VERSION = '([^']+)'/)?.[1];
version ? ok(`Service-Worker-Version ${version}`) : fail('sw.js: VERSION nicht gefunden');

// 5. JavaScript ist syntaktisch gültig
for (const f of [...htmlAssets.filter(a => a.endsWith('.js')), 'sw.js']) {
  try { execFileSync(process.execPath, ['--check', join(root, f)], { stdio: 'pipe' }); ok(`${f} Syntax gültig`); }
  catch (e) { fail(`${f} Syntaxfehler: ${String(e.stderr).split('\n').slice(0, 4).join(' ')}`); }
}

// 6. manifest.json ist gültig und alle Icons existieren
try {
  const m = JSON.parse(read('manifest.json'));
  for (const i of m.icons || []) {
    const p = i.src.replace(/^\//, '');
    existsSync(join(root, p)) ? ok(`Icon ${p} vorhanden`) : fail(`Icon ${p} fehlt`);
  }
} catch (e) { fail('manifest.json ist kein gültiges JSON: ' + e.message); }

console.log(errors.length ? `\n${errors.length} Fehler.` : '\nAlle Prüfungen bestanden.');
process.exit(errors.length ? 1 : 0);
