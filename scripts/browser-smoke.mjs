// Startet die ausgelieferte App in echtem Chromium (ohne Bildschirm) und prüft, ob sie ohne JS-Fehler hochfährt.
// Aufruf: node scripts/browser-smoke.mjs [Ordner]   Braucht das Paket "playwright".
// Bilder von ddragon/communitydragon werden blockiert, damit der Test ohne Internet gleich läuft.
import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import { join, resolve, extname, normalize } from 'node:path';
import { chromium } from 'playwright';

const root = resolve(process.argv[2] || '.');
const shotDir = resolve(process.env.BG_SHOTS || 'screenshots');
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png' };

const server = createServer(async (req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (p.endsWith('/')) p += 'index.html';
  const file = join(root, normalize(p));
  if (!file.startsWith(root)) { res.writeHead(403).end(); return; }
  try { res.writeHead(200, { 'content-type': types[extname(file)] || 'application/octet-stream' }).end(await readFile(file)); }
  catch { res.writeHead(404).end(); }
}).listen(0, '127.0.0.1');
await new Promise(r => server.once('listening', r));
const base = `http://127.0.0.1:${server.address().port}/`;

const errors = [];
const browser = await chromium.launch(process.env.BG_CHROMIUM ? { executablePath: process.env.BG_CHROMIUM } : {});
await mkdir(shotDir, { recursive: true });
try {
  for (const [name, viewport] of [['320px', { width: 320, height: 640 }], ['390px', { width: 390, height: 844 }]]) {
    const page = await browser.newPage({ viewport, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    await page.route(/ddragon\.leagueoflegends\.com|communitydragon\.org|supabase\.co/, r => r.abort());
    page.on('pageerror', e => errors.push(`[${name}] pageerror: ${e.message}`));
    page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|ERR_FAILED|net::/.test(m.text())) errors.push(`[${name}] console: ${m.text()}`); });
    await page.goto(base, { waitUntil: 'load' });
    await page.waitForFunction(() => document.querySelector('#root')?.children.length > 0, null, { timeout: 15000 })
      .catch(() => errors.push(`[${name}] #root bleibt leer, die App ist nicht gestartet`));
    await page.screenshot({ path: join(shotDir, `splash-${name}.png`) });
    // Splash antippen, danach muss der Startbildschirm erscheinen
    const splash = page.getByText(/Tippe zum Starten|Tap to start/i).first();
    if (await splash.count()) { await splash.click(); } else { errors.push(`[${name}] Splash "Tippe zum Starten" nicht gefunden`); }
    await page.waitForTimeout(2500);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    if (overflow > 1) errors.push(`[${name}] Seite ist ${overflow}px breiter als der Bildschirm (horizontales Scrollen)`);
    const sw = await page.evaluate(() => navigator.serviceWorker?.getRegistration().then(r => !!r));
    console.log(`  ${name}: App gestartet, Service Worker registriert: ${sw}, Überbreite: ${overflow}px`);
    await page.screenshot({ path: join(shotDir, `start-${name}.png`) });
    const buttons = await page.locator('button').count();
    if (buttons < 3) errors.push(`[${name}] Startbildschirm hat nur ${buttons} Buttons, wirkt nicht geladen`);
    await page.close();
  }
} finally { await browser.close(); server.close(); }

if (errors.length) { console.log('\nFEHLER:\n' + errors.join('\n')); process.exit(1); }
console.log(`\nApp startet ohne JS-Fehler. Screenshots in ${shotDir}`);
