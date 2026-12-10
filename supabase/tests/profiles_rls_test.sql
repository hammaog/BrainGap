-- Verhaltenstest für 20261210000000_profiles_rls.sql
-- Läuft gegen ein LOKALES Postgres mit nachgebauten Supabase-Rollen
-- (siehe supabase/tests/run_local.sh). Bricht beim ersten Fehler ab.
-- Simuliert die Abfragen, die der Client (v23) über PostgREST macht.

\set ON_ERROR_STOP 1
\set alice '11111111-1111-1111-1111-111111111111'
\set bob   '22222222-2222-2222-2222-222222222222'
\set carol '33333333-3333-3333-3333-333333333333'

-- Hilfsfunktion: erwartet, dass ein SQL-Befehl mit Rechtefehler scheitert
create or replace function pg_temp.expect_denied(q text) returns void language plpgsql as $$
begin
  execute q;
  raise exception 'FEHLER: hätte verboten sein müssen: %', q;
exception when insufficient_privilege then
  raise notice 'ok (verboten): %', left(q, 80);
end $$;
grant execute on function pg_temp.expect_denied(text) to anon, authenticated;

-- ---------- anon (nicht eingeloggt) ----------
begin;
set local role anon;
-- Rangliste wie im Client (Dh)
select count(*) = 2 as rangliste_anon_ok from (
  select id, username, rank_tier, lp, account_level, summoner_icon, is_vip,
         ranked_played, ranked_wins, ranked_losses, placement_played, placement_wins
  from public.profiles order by lp desc limit 20) t \gset
\if :rangliste_anon_ok
\echo ok: anon liest Rangliste
\else
\echo FEHLER: anon Rangliste
\quit 1
\endif
select pg_temp.expect_denied('select save_data from public.profiles');
select pg_temp.expect_denied('select * from public.profiles');
select pg_temp.expect_denied($q$update public.profiles set lp = 9999$q$);
select pg_temp.expect_denied($q$insert into public.profiles(id, username) values ('33333333-3333-3333-3333-333333333333','x')$q$);
rollback;

-- ---------- authenticated als Alice ----------
begin;
set local role authenticated;
select set_config('request.jwt.claim.sub', :'alice', true);

-- eigene Zeile mit select * (Client: Ux)
select (select count(*) from public.profiles where id = :'alice') = 1 as ok \gset
\if :ok
\echo ok: Alice liest eigene Zeile mit select *
\else
\quit 1
\endif

-- Update der eigenen Zeile wie im Client (Sh) inkl. lang
update public.profiles set username='Alice2', lp=600, lang='en', save_data='{"z":3}',
  ranked_played=1, ranked_wins=1, ranked_losses=0, placement_played=1, placement_wins=1
  where id = :'alice' returning id;

-- is_vip direkt setzen: Spaltenrecht fehlt
select pg_temp.expect_denied($q$update public.profiles set is_vip = true where id = '11111111-1111-1111-1111-111111111111'$q$);
select pg_temp.expect_denied($q$insert into public.profiles(id, is_vip) values ('11111111-1111-1111-1111-111111111111', true)$q$);
-- id ändern: Spaltenrecht fehlt
select pg_temp.expect_denied($q$update public.profiles set id = '33333333-3333-3333-3333-333333333333' where id = '11111111-1111-1111-1111-111111111111'$q$);

-- fremde Zeile ändern: RLS filtert -> 0 Zeilen
with u as (update public.profiles set lp = 1 where id = :'bob' returning 1)
select count(*) = 0 as ok from u \gset
\if :ok
\echo ok: Alice kann Bobs Zeile nicht ändern
\else
\echo FEHLER: fremdes Update
\quit 1
\endif

-- fremde Zeile anlegen: RLS-Fehler
do $$ begin
  insert into public.profiles(id, username) values ('33333333-3333-3333-3333-333333333333','fake');
  raise exception 'FEHLER: fremdes Insert erlaubt';
exception when insufficient_privilege then raise notice 'ok (verboten): fremdes Insert';
end $$;

-- löschen: kein Recht
select pg_temp.expect_denied($q$delete from public.profiles where id = '11111111-1111-1111-1111-111111111111'$q$);

-- ungültige Sprache
do $$ begin
  update public.profiles set lang = 'fr' where id = '11111111-1111-1111-1111-111111111111';
  raise exception 'FEHLER: lang=fr erlaubt';
exception when check_violation then raise notice 'ok: lang=fr abgelehnt';
end $$;
commit;

-- ---------- authenticated als Carol: neues Profil (Client: insert nach leerem Update) ----------
begin;
set local role authenticated;
select set_config('request.jwt.claim.sub', :'carol', true);
with u as (update public.profiles set username='Carol' where id = :'carol' returning id)
select count(*) = 0 as ok from u \gset
insert into public.profiles(id, username, rank_tier, lp, account_level, summoner_icon,
  ranked_played, ranked_wins, ranked_losses, placement_played, placement_wins, lang, save_data)
values (:'carol','Carol','Unranked',0,1,29,0,0,0,0,0,'de','{}');
commit;

-- ---------- Prüfen als postgres ----------
select
  (select is_vip from public.profiles where id = :'alice') = true   as alice_vip_unveraendert,
  (select lang   from public.profiles where id = :'alice') = 'en'   as alice_lang_en,
  (select lp     from public.profiles where id = :'bob')   = 300    as bob_unveraendert,
  (select is_vip from public.profiles where id = :'carol') = false  as carol_kein_vip,
  (select lang   from public.profiles where id = :'carol') = 'de'   as carol_lang_de
\gset
\if :alice_vip_unveraendert
\else
\echo FEHLER alice vip
\quit 1
\endif
\if :alice_lang_en
\else
\quit 1
\endif
\if :bob_unveraendert
\else
\quit 1
\endif
\if :carol_kein_vip
\else
\quit 1
\endif
\if :carol_lang_de
\else
\quit 1
\endif

-- ---------- Trigger-Sicherung: auch bei versehentlichem "grant all" ----------
begin;
grant all on public.profiles to authenticated;
set local role authenticated;
select set_config('request.jwt.claim.sub', :'bob', true);
update public.profiles set is_vip = true where id = :'bob';
reset role;
select (select is_vip from public.profiles where id = :'bob') = false as ok \gset
rollback;
\if :ok
\echo ok: Trigger verwirft is_vip auch bei grant all
\else
\echo FEHLER: Trigger
\quit 1
\endif

-- ---------- service_role (Zahlungs-Webhook) darf VIP setzen ----------
begin;
set local role service_role;
update public.profiles set is_vip = true where id = :'bob';
reset role;
select (select is_vip from public.profiles where id = :'bob') = true as ok \gset
rollback;
\if :ok
\echo ok: service_role setzt is_vip
\else
\echo FEHLER: service_role
\quit 1
\endif

\echo ALLE TESTS GRÜN
