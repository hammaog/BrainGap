# BrainGap.gg

Mobile Web-App (PWA) nach dem Motto „Duolingo für League-of-Legends-Makro“. Spieler üben Makro-Entscheidungen (Wellen, Vision, Objectives, Teamfights, Rotationen) in kurzen Szenarien mit drei Antworten A/B/C und bekommen danach Coaching-Feedback. Zweisprachig (DE/EN), mobil zuerst (320–390 px).

Fan-Projekt, nicht von Riot Games unterstützt (Disclaimer ist in der App eingebaut).

## Aufbau des Repos

Das Repo hat zwei Teile: das **Hauptverzeichnis** ist die fertige App, die ausgeliefert wird (Vercel baut nichts, es liefert diese Dateien direkt aus). In **`source/`** wird entwickelt.

| Pfad | Zweck |
|---|---|
| `index.html`, `sw.js`, `assets/` | gebaute App. **Nicht von Hand bearbeiten**, wird von `npm run release` erzeugt |
| `manifest.json`, `icon-*.png` | statische Dateien, von Hand gepflegt |
| `impressum.html`, `privacy.html` | Rechtstexte als eigene Seiten, werden beim Build aus `LEGAL_DOCS` im Quelltext erzeugt. **Nicht von Hand bearbeiten** |
| `source/fonts/` | Anzeigeschrift Cinzel (OFL-Lizenz), selbst gehostet, landet beim Build gehasht in `assets/` |
| `vercel.json` | sagt Vercel, dass es nichts installieren oder bauen soll, sondern das Hauptverzeichnis ausliefert |
| `source/braingap-source.html` | **der Quelltext**: Stile, Wörterbuch DE→EN, Szenario-Bank und der ganze React-Code (JSX) in einer Datei |
| `source/build/` | Build-Skript (esbuild + Tailwind), Service-Worker-Vorlage |
| `source/tests/` | 64 Test-Suiten (jsdom, laufen ohne Browser) |
| `scripts/` | Test-Runner, Prüfungen, Release, Browser-Smoke-Test |
| `.github/workflows/ci.yml` | führt bei jedem Push und Pull Request alles aus |

Die Dateien in `assets/` heißen `app.<hash>.js` usw. Der Hash sind die ersten 10 Zeichen des SHA-256 der Datei. Ändert sich der Inhalt, ändert sich der Name, deshalb darf der Service Worker sie für immer cachen.

## Loslegen

Voraussetzung: Node.js 20 oder neuer, Git.

```bash
git clone https://github.com/hammaog/BrainGap.git
cd BrainGap
npm install
npx playwright install chromium   # einmalig, lädt den Test-Browser (≈ 150 MB)
npm test                          # Build + alle Prüfungen, dauert ≈ 1,5 Minuten
npm run serve                     # App lokal unter http://localhost:8080
```

Am Handy im selben WLAN testen: `npm run serve`, dann am Handy `http://<IP-des-PCs>:8080` öffnen. Service Worker und „Als App installieren“ gehen nur über HTTPS oder `localhost`, im WLAN also nicht. Dafür ist die Vercel-Vorschau im Pull Request da.

## Eine Änderung machen

1. Neuen Branch anlegen: `git switch -c fix/mein-thema`
2. `source/braingap-source.html` bearbeiten. Nie die Dateien in `assets/` direkt ändern, die werden beim nächsten Build überschrieben.
3. Neu bauen und ins Hauptverzeichnis übernehmen, dabei die Version um eins erhöhen (Version steht in `sw.js`, aktuell `v26`):
   ```bash
   BG_VERSION=v27 npm run release        # Windows PowerShell: $env:BG_VERSION="v27"; npm run release
   ```
   Die Version bestimmt den Namen des Service-Worker-Caches. Ohne neue Version behalten Handys, die die App installiert haben, länger den alten Stand.
4. `npm test`, dann alles committen: Quelltext **und** die neuen Dateien in `assets/`, `index.html`, `sw.js`.
5. Pull Request öffnen. Die CI läuft, Vercel baut eine Vorschau-URL, der andere schaut drüber.

Vergisst man Schritt 3, schlägt die CI im Schritt „Build ist byte-gleich“ fehl. Das ist Absicht: so passen Quelltext und ausgelieferte App immer zusammen.

## Was `npm test` prüft

| Befehl | Was | Dauer |
|---|---|---|
| `npm run build` | baut aus dem Quelltext nach `source/build/dist/` (Produktion), `dist-test/` (für die Tests), `dist-preview/` (alles in einer HTML-Datei) | ≈ 2 s |
| `npm run test:suites` | 61 jsdom-Suiten: Spiellogik, Ränge, LP, Mastery, Übersetzung, Barrierefreiheit, Service Worker, Inhalte, Optik, Kontaktformular | ≈ 80 s |
| `npm run check` | ausgelieferte Dateien: Hashes stimmen, keine verwaisten Assets, `sw.js` cached genau die Dateien aus `index.html`, Syntax, Icons | < 1 s |
| `npm run test:repro` | frischer Build ist byte-gleich zu den eingecheckten Dateien | < 1 s |
| `npm run smoke` | startet die App in echtem Chromium bei 320 und 390 px, tippt den Splash an, prüft auf JS-Fehler und seitliches Überlaufen, speichert Screenshots in `screenshots/` | ≈ 10 s |
| `node scripts/visual-tour.mjs` | optional: Rundgang durch 8 Bildschirme plus Rangaufstieg bei 320 und 390 px, Bilder in `screenshots/tour/` (für Vorher/Nachher-Vergleiche, prüft nichts) | ≈ 30 s |

Einzelne Suiten: `npm run test:suites -- t24 t37`. Parallelität: `BG_JOBS=2`. Die Suiten laden den gebauten Test-Code aus `source/build/dist-test/`, deshalb vorher einmal `npm run build`.

Wie die Tests funktionieren: Der Build hängt an den App-Code eine „Test-Naht“ an. Ist `window.__BG_TEST_HOOK__` vor dem Laden gesetzt, bekommt der Test rund 216 interne Funktionen und Komponenten (Liste in `source/build/hook_names.json`), sonst startet die App normal. Im Browser ist der Haken nie gesetzt. Wer eine neue interne Funktion testen will, trägt ihren Namen dort ein.

In GitHub Actions gibt es nach jedem Lauf unter „Artifacts“ die Screenshots und die Vorschau-Datei zum Herunterladen.

## Zusammenarbeit

- `main` ist das, was live geht. Nicht direkt auf `main` pushen.
- Für jede Änderung einen Branch (`feature/…`, `fix/…`) und einen Pull Request. Gemergt wird erst, wenn die CI grün ist.
- `braingap-source.html` ist eine große Datei (≈ 1,1 MB). Wenn ihr beide gleichzeitig daran arbeitet, kurz absprechen, wer welchen Bereich anfasst, sonst gibt es Merge-Konflikte.
- Empfehlung: unter *Settings → Branches* für `main` eine Regel anlegen („Require a pull request before merging“ und „Require status checks to pass“ mit dem Check `test`). Das geht nur in den Repo-Einstellungen, nicht per Datei.
- Mitentwickler unter *Settings → Collaborators* einladen.

## Offene Punkte (nicht geprüft)

- Impressum und Datenschutz in der App haben noch 16 Platzhalter und sind rechtlich nicht geprüft.
- Supabase: Row-Level-Security, `is_vip`-Schutz und `lang` sind live. LP kommen weiter vom Client, ein Trigger bremst sie aber auf das Tempo eines sehr guten Spielers (höchstens 600 LP am Tag, siehe [docs/supabase-profiles-rls.md](docs/supabase-profiles-rls.md)). Eingeloggte Nutzer können `save_data` anderer lesen.
- Die Coaching-Texte sind nicht von einem erfahrenen LoL-Coach geprüft.
- Auf einem echten Handy getestet: noch nicht. Der Smoke-Test ist ein echter Browser, aber kein Handy.
- Die 51 alten Match-Vorlagen (`MV2`) und die 257 alten `RUNS`-Szenarien sind nicht nach den v20-Qualitätsregeln überarbeitet.

## Technik in Kürze

React 18.2, Tailwind 3.4.17 (vorab kompiliert), esbuild 0.21.5 (Ziel ES2019), Tests mit jsdom 30.1.2 und `@sinonjs/fake-timers`, Smoke-Test mit Playwright. Optionales Backend: Supabase (`@supabase/supabase-js` 2.45.4, öffentlicher Schlüssel steht im Code, die Sicherheit hängt an Row-Level-Security). Zur Laufzeit gibt es nur Verbindungen zu Supabase (mit Konto) und zu Bildern von `ddragon.leagueoflegends.com` und `raw.communitydragon.org`.
