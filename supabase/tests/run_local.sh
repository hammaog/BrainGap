#!/usr/bin/env bash
# Startet ein Wegwerf-Postgres (braucht initdb/pg_ctl/psql, z. B. PostgreSQL 15/16),
# baut die Supabase-Rollen nach, spielt die Migration zweimal ein und führt den Test aus.
set -euo pipefail
cd "$(dirname "$0")"
BIN=${PG_BIN:-$(dirname "$(command -v initdb || echo /usr/lib/postgresql/16/bin/initdb)")}
DIR=$(mktemp -d); PORT=${PORT:-5499}
trap '"$BIN/pg_ctl" -D "$DIR/data" stop -m fast >/dev/null 2>&1 || true; rm -rf "$DIR"' EXIT
"$BIN/initdb" -D "$DIR/data" -A trust -U postgres >/dev/null
"$BIN/pg_ctl" -D "$DIR/data" -o "-k $DIR -p $PORT -c listen_addresses=" -l "$DIR/log" -w start >/dev/null
P=(psql -h "$DIR" -p "$PORT" -U postgres -q -v ON_ERROR_STOP=1)
"${P[@]}" -f local_setup.sql
"${P[@]}" -f ../migrations/20261210000000_profiles_rls.sql 2>/dev/null
"${P[@]}" -f ../migrations/20261210000000_profiles_rls.sql 2>/dev/null   # zweimal: idempotent?
"${P[@]}" -f ../migrations/20261213000000_profiles_lp_guard.sql 2>/dev/null   # RLS-Test läuft mit dem LP-Trigger
"${P[@]}" -f profiles_rls_test.sql 2>&1 | grep -E '^(ok|ALLE|FEHLER)|NOTICE:  ok'
"${P[@]}" -f ../migrations/20261210010000_contact_messages.sql 2>/dev/null
"${P[@]}" -f ../migrations/20261210010000_contact_messages.sql 2>/dev/null   # zweimal: idempotent?
"${P[@]}" -f contact_messages_test.sql 2>&1 | grep -E '^(ok|ALLE|FEHLER)|NOTICE:  ok'
"${P[@]}" -f ../migrations/20261213000000_profiles_lp_guard.sql 2>/dev/null
"${P[@]}" -f ../migrations/20261213000000_profiles_lp_guard.sql 2>/dev/null   # zweimal: idempotent?
"${P[@]}" -f profiles_lp_guard_test.sql 2>&1 | grep -E '^(ok|ALLE|FEHLER)|NOTICE:  ok|ERROR'
