// Rundgang durch die wichtigsten Bildschirme in echtem Chromium, für Vorher/Nachher-Vergleiche der Optik.
// Aufruf: node scripts/visual-tour.mjs [App-Ordner] [Ausgabe-Ordner]
//   App-Ordner: z. B. source/build/dist (Standard) oder das Repo-Hauptverzeichnis
//   Ausgabe:    Standard screenshots/tour
// Prüft nichts, macht nur Bilder (320 px und 390 px). Bilder von ddragon/communitydragon/Supabase werden blockiert.
// Zusätzlich: Wenn der Ordner source/build/dist-test existiert, rendert eine Galerie-Seite den Rangaufstieg direkt
// über die Test-Naht (ohne ein Match spielen zu müssen).
import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join, resolve, extname, normalize, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const REPO = join(dirname(fileURLToPath(import.meta.url)), '..');
const root = resolve(process.argv[2] || join(REPO, 'source', 'build', 'dist'));
const out = resolve(process.argv[3] || join(REPO, 'screenshots', 'tour'));
const testDir = join(REPO, 'source', 'build', 'dist-test');
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.woff2': 'font/woff2' };

const GALLERY = `<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="stylesheet" href="/__css"></head><body><div id="root"></div>
<script src="/__mod/react/umd/react.production.min.js"></script>
<script src="/__mod/react-dom/umd/react-dom.production.min.js"></script>
<script src="/__test/data.js"></script>
<script>
  window.__BG_TEST_HOOK__ = api => { window.__api = api; };
  const req = n => n === 'react' ? React : n === 'react-dom/client' ? { createRoot: ReactDOM.createRoot } : ReactDOM;
  fetch('/__test/app.js').then(r => r.text()).then(code => { new Function('require', code)(req); window.__ready = true; });
</script></body></html>`;

const server = createServer(async (req, res) => {
  const p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  try {
    if (p === '/__gallery') { res.writeHead(200, { 'content-type': types['.html'] }).end(GALLERY); return; }
    if (p === '/__css') {   // das gebaute CSS des App-Ordners (Schriften liegen daneben in assets/)
      const html = await readFile(join(root, 'index.html'), 'utf8');
      const css = html.match(/href="(assets\/app\.[^"]+\.css)"/)[1];
      res.writeHead(302, { location: '/' + css }).end(); return;
    }
    let file;
    if (p.startsWith('/__mod/')) file = join(REPO, 'node_modules', normalize(p.slice(7)));
    else if (p.startsWith('/__test/')) file = join(testDir, normalize(p.slice(8)));
    else { file = join(root, normalize(p.endsWith('/') ? p + 'index.html' : p)); if (!file.startsWith(root)) throw new Error('403'); }
    res.writeHead(200, { 'content-type': types[extname(file)] || 'application/octet-stream' }).end(await readFile(file));
  } catch { res.writeHead(404).end(); }
}).listen(0, '127.0.0.1');
await new Promise(r => server.once('listening', r));
const base = `http://127.0.0.1:${server.address().port}/`;

const SEED = {   // Gold II, 72 LP, ein paar Spiele, damit Dashboard und Profil nach echtem Spielstand aussehen
  rank: { step: 14, lp: 72 }, placement: { played: 3, wins: 2, done: true }, xp: 2350, hearts: 4, matchCount: 14,
  ranked: { played: 14, wins: 9, losses: 5 },
  mastery: { Ahri: { mp: 1650, runs: 9 }, Jax: { mp: 420, runs: 3 } },
  history: [{ ts: Date.now() - 3600e3, lp: 18, win: true, kind: 'Ranked', correct: 4, n: 5 }, { ts: Date.now() - 7200e3, lp: -14, win: false, kind: 'Ranked', correct: 2, n: 5 }],
};

const browser = await chromium.launch(process.env.BG_CHROMIUM ? { executablePath: process.env.BG_CHROMIUM } : {});
await mkdir(out, { recursive: true });
const shots = [];
const shot = async (page, name) => { const f = join(out, name + '.png'); await page.screenshot({ path: f }); shots.push(name); };
try {
  for (const [w, h] of [[320, 640], [390, 844]]) {
    const tag = `${w}`;
    const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    await page.route(/ddragon\.leagueoflegends\.com|communitydragon\.org|supabase\.co/, r => r.abort());
    await page.addInitScript(() => { try { localStorage.setItem('braingap.muted', '1'); } catch (e) {} });
    await page.goto(base, { waitUntil: 'load' });
    await page.waitForFunction(() => document.querySelector('#root')?.children.length > 0, null, { timeout: 15000 });
    await page.waitForTimeout(900);
    await shot(page, `01-splash-${tag}`);
    await page.getByText(/Tippe zum Starten/).first().click();
    await page.waitForTimeout(700);
    await shot(page, `02-onboarding-${tag}`);
    await page.getByRole('button', { name: /Account erstellen/ }).click();
    await page.waitForTimeout(400);
    await page.evaluate(seed => { const d = JSON.parse(localStorage.getItem('braingap.v2')); Object.assign(d, seed); d.profile.champion = 'Ahri'; d.profile.role = 'Midlane'; d.profile.name = 'Hextech'; d.profile.startStep = 14; localStorage.setItem('braingap.v2', JSON.stringify(d)); }, SEED);
    await page.reload({ waitUntil: 'load' });
    await page.waitForTimeout(1200);
    await shot(page, `03-home-${tag}`);
    await page.locator('nav button').nth(2).click();
    await page.waitForTimeout(900);
    await shot(page, `04-profil-${tag}`);
    await page.locator('nav button').nth(1).click();
    await page.waitForTimeout(900);
    await shot(page, `05-rangliste-${tag}`);
    await page.locator('nav button').nth(0).click();
    await page.waitForTimeout(500);
    await page.getByRole('button', { name: /^Ranked Match/ }).first().click();
    await page.waitForTimeout(500);
    await page.getByRole('button', { name: /Makro-Quiz/ }).click();
    await page.waitForTimeout(300);
    await shot(page, `06-ranked-setup-${tag}`);
    await page.keyboard.press('Escape');
    await page.mouse.click(5, 5);
    await page.waitForTimeout(300);
    await page.getByRole('button', { name: /^Übungsmodus/ }).first().click();
    await page.waitForTimeout(300);
    await page.getByRole('button', { name: /Start Practice/ }).click();
    await page.waitForTimeout(1200);
    await shot(page, `07-frage-${tag}`);
    await page.locator('button[data-silent="true"]').first().click();
    await page.waitForTimeout(1300);
    await shot(page, `08-feedback-${tag}`);
    await page.close();

    if (existsSync(join(testDir, 'app.js'))) {   // Galerie: Rangaufstieg und Endbildschirm direkt rendern
      const g = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
      await g.route(/ddragon\.leagueoflegends\.com|communitydragon\.org|supabase\.co/, r => r.abort());
      await g.addInitScript(() => { try { localStorage.setItem('braingap.muted', '1'); } catch (e) {} });
      await g.goto(base + '__gallery', { waitUntil: 'load' });
      await g.waitForFunction(() => window.__ready === true, null, { timeout: 15000 });
      const has = await g.evaluate(() => !!(window.__api && window.__api.RankUpCeremony));
      if (has) {
        for (const [name, from, to] of [['division', 13, 14], ['liga', 11, 12]]) {
          await g.evaluate(([from, to]) => {
            const { React: _r } = window; const api = window.__api; const el = document.getElementById('root');
            if (window.__root) window.__root.unmount();
            window.__root = ReactDOM.createRoot(el);
            window.__root.render(React.createElement('div', { className: 'hx-app relative mx-auto w-full max-w-[400px]', style: { height: '100dvh' } },
              React.createElement(api.RankUpCeremony, { from: { step: from, lp: 88 }, to: { step: to, lp: 12 }, onClose: () => {} })));
          }, [from, to]);
          await g.waitForTimeout(2600);
          await shot(g, `09-aufstieg-${name}-${tag}`);
        }
      }
      await g.close();
    }
  }
} finally { await browser.close(); server.close(); }
console.log(`${shots.length} Bilder in ${out}`);
