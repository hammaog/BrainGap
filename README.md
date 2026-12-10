# BrainGap.gg

Mobile Web-App (PWA) nach dem Motto „Duolingo für League-of-Legends-Makro“. Spieler üben Makro-Entscheidungen (Wellen, Vision, Objectives, Teamfights, Rotationen) in kurzen Szenarien mit drei Antworten A/B/C und bekommen danach Coaching-Feedback. Zweisprachig (DE/EN), mobil zuerst (320–390 px).

Fan-Projekt, nicht von Riot Games unterstützt (Disclaimer ist in der App eingebaut).

> **Wichtig für neue Mitentwickler:** In diesem Repo liegt im Moment **nur die fertig gebaute App** (Version v23). Der Quelltext (`braingap-source.html`), das Build-Skript (`build.mjs`) und die 59 jsdom-Testsuiten (t11–t68) sind **noch nicht hochgeladen**. Ohne sie kann man die App nicht sinnvoll weiterentwickeln, nur ausliefern und prüfen. Siehe „Was fehlt noch“.

## Was im Repo liegt

| Datei | Zweck |
|---|---|
| `index.html` | Einstiegsseite, lädt die drei Dateien aus `assets/` und registriert den Service Worker |
| `assets/app.<hash>.js` | gesamter App-Code (React 18 + Supabase-Client eingebündelt, minimiert, ≈ 1,0 MB) |
| `assets/data.<hash>.js` | Inhalte: Wörterbuch DE→EN, Mastery-Bank, Ranked-Situationen (≈ 1,3 MB) |
| `assets/app.<hash>.css` | eigene Stile + Tailwind 3.4, vorab kompiliert (≈ 54 KB) |
| `sw.js` | Service Worker (Version `v23`): Offline-Start, Vorab-Cache der drei Build-Dateien |
| `manifest.json`, `icon-*.png` | PWA-Manifest und Icons |
| `privacy.html` | eigenständige Datenschutzseite (zusätzlich zum Modal in der App) |
| `scripts/check-dist.mjs` | prüft die ausgelieferten Dateien (siehe unten) |
| `scripts/browser-smoke.mjs` | startet die App in echtem Chromium und prüft, ob sie hochfährt |
| `.github/workflows/ci.yml` | führt beide Prüfungen bei jedem Push und Pull Request aus |

Der `<hash>` im Dateinamen sind die ersten 10 Zeichen des SHA-256 der Datei. Ändert sich der Inhalt, ändert sich der Name. Deshalb darf der Service Worker diese Dateien für immer cachen.

## Loslegen

Voraussetzung: Node.js 20 oder neuer, Git.

```bash
git clone https://github.com/hammaog/BrainGap.git
cd BrainGap
npm install
npx playwright install chromium   # einmalig, lädt den Test-Browser
npm test                          # beide Prüfungen
npm run serve                     # App lokal unter http://localhost:8080
```

Am Handy im selben WLAN testen: `npm run serve`, dann am Handy `http://<IP-des-PCs>:8080` öffnen. Der Service Worker und die Installation als App funktionieren nur über HTTPS oder `localhost`, im WLAN also nicht.

## Was `npm test` prüft

1. **`npm run check`** (ohne Browser, unter 1 s)
   - jede in `index.html` geladene Datei existiert und ihr Hash im Namen passt zum Inhalt
   - keine verwaisten alten Dateien in `assets/`
   - `sw.js` speichert genau dieselben Dateien vorab wie `index.html` lädt
   - alle JS-Dateien sind syntaktisch gültig, `manifest.json` ist gültiges JSON, alle Icons existieren
2. **`npm run smoke`** (Chromium ohne Bildschirm, ≈ 10 s)
   - lädt die App bei 320 px und 390 px Breite
   - keine JavaScript-Fehler, Splash „Tippe zum Starten“ erscheint und lässt sich antippen
   - danach ist der Startbildschirm da, nichts ragt seitlich über den Bildschirm hinaus
   - der Service Worker registriert sich
   - Screenshots landen in `screenshots/` (in GitHub Actions als Download unter „Artifacts“)

Bilder von ddragon/communitydragon und Supabase werden im Test blockiert, damit er auch ohne Internet gleich läuft.

Was diese Prüfungen **nicht** abdecken: Spiellogik, Antworten, Ränge, LP, Übersetzungen, Supabase. Das machen die jsdom-Suiten, sobald sie im Repo sind.

## Zusammenarbeit

- `main` ist das, was ausgeliefert wird. Nicht direkt auf `main` pushen.
- Für jede Änderung einen Branch anlegen (`feature/…`, `fix/…`), Pull Request öffnen, der andere schaut drüber.
- Der Pull Request darf erst gemergt werden, wenn die CI grün ist.
- Empfehlung für Hamma: unter *Settings → Branches* für `main` eine Regel anlegen („Require a pull request before merging“ und „Require status checks to pass“ mit dem Check `test`). Das geht nur in den Repo-Einstellungen, nicht per Datei.
- Den Kumpel unter *Settings → Collaborators* einladen.

## Was fehlt noch

Laut Übergabe-Dokument (Stand v23) gehört zum Projekt ein Ordner `source/`, der hier **nicht** liegt:

- `source/braingap-source.html`: der eigentliche Quelltext (eine Datei, ≈ 1,1 MB, JSX + Daten)
- `source/build/`: `build.mjs`, `package.json`, `sw.template.js`, `hook_names.json`, `classcov.py`
- `source/tests/`: t11–t68, `harness`, `harness2b`, `smoke`, `runall.sh` (59 Suiten)
- `source/README.md`, `source/braingap-preview.html`

Sobald diese Dateien da sind, kommt dazu:

- Build-Befehl `npm run build` (esbuild 0.21.5 + Tailwind 3.4.17), der `index.html`, `sw.js` und `assets/` neu erzeugt
- `npm test` startet zusätzlich die 59 jsdom-Suiten
- feste `/tmp`-Pfade in `runall.sh` und den Test-Köpfen werden durch relative Pfade ersetzt
- die CI baut, testet und prüft, dass der Build byte-gleich zu den eingecheckten Dateien ist

## Offene Punkte (nicht geprüft)

- Impressum und Datenschutz in der App haben noch 16 Platzhalter und sind rechtlich nicht geprüft.
- Supabase: `is_vip` ist für Clients noch nicht per Row-Level-Security schreibgeschützt, die Spalte `lang` fehlt (`ALTER TABLE profiles ADD COLUMN lang text DEFAULT 'de'`).
- Die Coaching-Texte sind nicht von einem erfahrenen LoL-Coach geprüft.
- Auf einem echten Handy getestet: noch nicht. Die Smoke-Prüfung oben ist ein echter Browser, aber kein Handy.

## Technik in Kürze

React 18.2, Tailwind 3.4.17, esbuild 0.21.5 (Ziel ES2019). Optionales Backend: Supabase (öffentlicher Schlüssel steht im Code, Sicherheit hängt an Row-Level-Security). Zur Laufzeit gibt es nur Verbindungen zu Supabase (mit Konto) und zu Bildern von `ddragon.leagueoflegends.com` und `raw.communitydragon.org`.
