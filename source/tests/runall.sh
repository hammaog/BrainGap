#!/bin/bash
# Alter Einstieg, bleibt für Gewohnheit erhalten. Führt alle Suiten über scripts/run-suites.mjs aus.
# Besser: im Repo-Hauptverzeichnis "npm run test:suites" (oder "npm test" für Build + alles).
# Einzelne Suiten: tests/runall.sh t24 t37
exec node "$(dirname "$0")/../../scripts/run-suites.mjs" "$@"
