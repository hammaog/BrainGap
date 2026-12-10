// Baut die App und kopiert das Ergebnis ins Repo-Hauptverzeichnis (das, was Vercel ausliefert).
// Alte gehashte Dateien in assets/ werden entfernt. Danach: npm test, committen, Pull Request.
// Versionsnummer: BG_VERSION=v24 npm run release  (ohne Angabe bleibt die Version aus sw.js)
import { execFileSync } from 'node:child_process';
import { copyFileSync, readdirSync, rmSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO = join(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(REPO, 'source', 'build', 'dist');
execFileSync(process.execPath, [join(REPO, 'source', 'build', 'build.mjs')], { stdio: 'inherit' });

mkdirSync(join(REPO, 'assets'), { recursive: true });
const fresh = readdirSync(join(DIST, 'assets'));
for (const f of readdirSync(join(REPO, 'assets'))) if (!fresh.includes(f)) { rmSync(join(REPO, 'assets', f)); console.log('  entfernt  assets/' + f); }
for (const f of fresh) copyFileSync(join(DIST, 'assets', f), join(REPO, 'assets', f));
for (const f of ['index.html', 'sw.js', 'impressum.html', 'privacy.html']) copyFileSync(join(DIST, f), join(REPO, f));
console.log('Ins Hauptverzeichnis übernommen: index.html, sw.js, impressum.html, privacy.html, ' + fresh.map(f => 'assets/' + f).join(', '));
