# Supabase: Tabelle `profiles` absichern

Migration: [`supabase/migrations/20261210000000_profiles_rls.sql`](../supabase/migrations/20261210000000_profiles_rls.sql)

## Was sich ändert

| Wer | Lesen | Anlegen / Ändern | Löschen |
|---|---|---|---|
| Nicht eingeloggt (`anon`) | alle Zeilen, aber **nur Ranglisten-Spalten** (kein `save_data`) | nein | nein |
| Eingeloggt (`authenticated`) | alle Zeilen, alle Spalten | **nur eigene Zeile**, **ohne `is_vip`** und ohne `id`-Änderung | nein |
| `service_role` (Server, Zahlungs-Webhook) | alles | alles, auch `is_vip` | ja |

Dazu:
- Neue Spalte `lang text default 'de'` (nur `de`/`en` erlaubt). Fehlende Ranglisten-Spalten (`ranked_*`, `placement_*`) werden ebenfalls angelegt, falls sie fehlen.
- `is_vip` ist doppelt geschützt: Clients haben kein Schreibrecht auf die Spalte, und ein Trigger verwirft Änderungen von Clients still, falls später jemand versehentlich wieder alle Rechte vergibt.
- **Alle bisherigen Policies auf `profiles` werden gelöscht** (die Namen erscheinen als Hinweis im Ergebnis). Grund: Policies werden per ODER verknüpft, eine alte offene Policy würde die neuen aushebeln.

Die Spalten wurden aus dem ausgelieferten Client-Code (v23, `assets/app.3dcdd20bbd.js`) abgelesen. Der Client schreibt `is_vip` heute gar nicht (`uo=!1`), deshalb bricht durch das Schreibverbot nichts.

## Einspielen im Supabase-SQL-Editor

1. **Vorher Backup**: Dashboard → *Database* → *Backups* (oder `select * from profiles` als CSV exportieren).
2. Optional ansehen, was es bisher gibt:
   ```sql
   select policyname, cmd, roles, qual, with_check from pg_policies where tablename = 'profiles';
   select column_name, data_type from information_schema.columns where table_name = 'profiles';
   ```
3. Dashboard → *SQL Editor* → *New query* → Inhalt der Migrationsdatei komplett einfügen → *Run*.
4. Erwartet: „Success. No rows returned“. Hinweise wie „Entferne alte Policy …“ sind normal.

Läuft etwas schief, bricht die ganze Migration ab (`begin … commit`) und es ändert sich nichts.

## Testen

**A. Im SQL-Editor** (Rollenwahl oben rechts im Editor: „Role“, z. B. `anon` oder `authenticated` mit einem bestimmten Nutzer):

- Als `anon`:
  ```sql
  select username, lp from profiles order by lp desc limit 5;  -- muss gehen
  select save_data from profiles limit 1;                      -- muss "permission denied" geben
  ```
- Als `authenticated` (eigenen Nutzer wählen):
  ```sql
  update profiles set is_vip = true where id = auth.uid();     -- muss "permission denied" geben
  update profiles set lang = 'en' where id = auth.uid() returning id, lang;  -- muss gehen
  update profiles set lp = 1 where id <> auth.uid() returning id;            -- muss 0 Zeilen liefern
  ```
- Als `postgres` (Standard) VIP setzen, so wie es später der Webhook mit `service_role` tut:
  ```sql
  update profiles set is_vip = true where id = '<uuid>';
  ```

**B. In der App**: einloggen, ein Spiel spielen, prüfen, dass im Profil „Cloud-Spielstand“ synchronisiert wird und die Rangliste lädt (auch ausgeloggt). Sprache umstellen und in der Tabelle `lang` prüfen.

**C. Lokal automatisch** (ohne Supabase, mit nachgebauten Rollen): `supabase/tests/run_local.sh` (braucht PostgreSQL 15/16 mit `initdb`).

## Ehrlich: was geprüft ist und was nicht

- **Geprüft**: Migration auf lokalem PostgreSQL 16 mit nachgebauten Supabase-Rollen (`anon`, `authenticated`, `service_role`, `auth.uid()`), zweimal hintereinander eingespielt. Alle Testfälle in `profiles_rls_test.sql` grün, ein Gegentest ohne Migration schlägt wie erwartet fehl.
- **Nicht geprüft**: gegen das echte Supabase-Projekt (kein Zugriff). Die echte Tabellenstruktur kannte ich nicht. Hat `profiles` andere Spaltentypen (z. B. `lp` als `text`), andere Pflichtspalten oder einen Trigger auf `auth.users`, der Profile anlegt, bitte vorher mit Schritt 2 vergleichen.
- **Nicht geprüft**: die Rollenauswahl im SQL-Editor (Bedienung kann sich geändert haben).

## Bekannte Restrisiken (nicht Teil dieser Migration)

1. **`save_data` ist für eingeloggte Nutzer weiter von allen lesbar.** Der Client lädt die eigene Zeile mit `select *`, deshalb kann man die Spalte für `authenticated` nicht sperren, ohne den Client zu ändern. Lösung später: Rangliste über eine eigene View (`leaderboard`) laden und `save_data` dann für fremde Zeilen sperren.
2. **Ranglisten-Werte kommen vom Client.** `lp`, `rank_tier` usw. schreibt der Client selbst. Seit der Migration `20261213000000_profiles_lp_guard.sql` bremst ein Trigger das aus (Abschnitt unten): kein Sprung auf Platz 1 mehr, höchstens so schnell wie ein sehr guter Spieler. Vollständiger Schutz bräuchte serverseitige Wertung (Edge Function mit den Lösungen).
3. **Konto löschen** (DSGVO Art. 17) geht für Nutzer nicht selbst. Löschungen aktuell nur über das Dashboard/`service_role`.

## LP-Bremse (Migration `20261213000000_profiles_lp_guard.sql`)

Ein Trigger `profiles_z_guard_rank` prüft jedes Insert und Update, das von einem Client (`anon`, `authenticated`) kommt. Zu viel LP wird abgeschnitten, nicht abgelehnt, damit der Sync der App nicht hängen bleibt. Weil die App bei jedem Sync ihren ganzen lokalen Stand schickt, holt ein echter Spieler einen abgeschnittenen Rest über die nächsten Syncs nach.

| Regel | Wert |
|---|---|
| LP pro Sync | höchstens 40 + 20 je Minute seit dem letzten Sync (ein Match bringt höchstens +28) |
| LP-Budget | höchstens 600 auf Vorrat, füllt sich mit 25 pro Stunde (also höchstens 600 LP am Tag) |
| Startrang nach der Platzierung | frei bis zu dem Rang, den die Platzierungssiege ergeben (0 Siege Iron 1 … 3 Siege Gold 4), nur einmal pro Konto |
| Spielzähler (`ranked_*`, `placement_*`) | pro Sync höchstens +1 und +1 je 2 Minuten, Platzierung 0 bis 3, Siege nie über Spielen |
| `rank_tier` | wird aus `lp` neu berechnet (Funktion `bg_rank_name`), Unranked hat immer 0 LP |
| Senken | immer erlaubt (Niederlage, Fortschritt zurücksetzen) |

Neue Server-Spalten `lp_budget`, `lp_budget_at`, `placement_used`: Clients haben kein Schreibrecht darauf. Bestehende eingestufte Konten bekommen `placement_used = true`.

`service_role` und der SQL-Editor (`postgres`) sind nicht betroffen, dort lassen sich LP weiter frei setzen.

**Einspielen**: wie oben im SQL-Editor, Datei komplett einfügen, *Run*. Rückgängig machen: `drop trigger profiles_z_guard_rank on public.profiles;`

**Getestet**: lokal mit PostgreSQL 16 und nachgebauten Rollen (`supabase/tests/profiles_lp_guard_test.sql`, läuft in `run_local.sh`), zusammen mit den bisherigen RLS- und Kontakt-Tests.
