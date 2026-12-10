// Prüft, dass der frische Build (source/build/dist) byte-gleich zu den eingecheckten Dateien im Hauptverzeichnis ist.
// Schlägt fehl, wenn jemand den Quelltext geändert, aber "npm run release" vergessen hat (oder umgekehrt).
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO = join(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(REPO, 'source', 'build', 'dist');
if (!existsSync(join(DIST, 'index.html'))) { console.error('source/build/dist fehlt. Zuerst "npm run build" ausführen.'); process.exit(1); }

const files = ['index.html', 'sw.js', 'impressum.html', 'privacy.html', ...readdirSync(join(DIST, 'assets')).map(f => 'assets/' + f)];
const diff = files.filter(f => !existsSync(join(REPO, f)) || !readFileSync(join(REPO, f)).equals(readFileSync(join(DIST, f))));
if (diff.length) {
  console.log('Der Build weicht von den eingecheckten Dateien ab: ' + diff.join(', '));
  console.log('Lösung: "npm run release" ausführen und die geänderten Dateien mit committen.');
  process.exit(1);
}
console.log(`Build ist byte-gleich zu den eingecheckten Dateien (${files.length} Dateien).`);
