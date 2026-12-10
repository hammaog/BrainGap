# source/: Quelltext, Build und Tests

Hier wird entwickelt. Die ausführliche Anleitung steht im [README im Hauptverzeichnis](../README.md).

- `braingap-source.html`: der gesamte Quelltext in einer Datei (Stile, Wörterbuch DE→EN, Szenario-Bank, JSX-Code)
- `build/build.mjs`: Produktions-Build (esbuild + Tailwind), `sw.template.js` (Service-Worker-Vorlage), `hook_names.json` (Namen für die Test-Naht), `classcov.py` (prüft, ob jede in den Tests gerenderte CSS-Klasse eine Regel hat)
- `tests/`: die 60 jsdom-Suiten (`t11`–`t69`, `harness`, `harness2b`, `smoke`) und die Test-Köpfe (`t24head.js` usw.)
- `fonts/`: die Anzeigeschrift Cinzel (`cinzel-latin-wght-normal.woff2`, variable Strichstärke 400–900, nur lateinischer Zeichensatz inkl. Umlaute) mit Lizenz `OFL.txt` (SIL Open Font License 1.1). Der Build legt sie als gehashte Datei nach `assets/`, lädt sie in der `index.html` vor und nimmt sie in den Service-Worker-Cache auf. Kein externer Abruf, deshalb kein Eintrag in der Datenschutzerklärung nötig.
- `tests/veraltet/`: fünf alte Suiten, die schon im alten `runall.sh` nicht mehr liefen (t8/t9 testen den ersten Prototyp, t13/t17/t56d noch 155 statt 171 Champions). Liegen nur zur Nachvollziehbarkeit hier.

Build-Ausgaben (`build/dist/`, `build/dist-test/`, `build/dist-preview/`, `build/work/`, `build/vip/`) sind nicht eingecheckt.
