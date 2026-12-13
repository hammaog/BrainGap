-- Verhaltenstest für 20261213000000_profiles_lp_guard.sql
-- Läuft gegen ein LOKALES Postgres mit nachgebauten Supabase-Rollen (supabase/tests/run_local.sh).
-- Zeit wird simuliert, indem lp_budget_at als postgres in die Vergangenheit gesetzt wird.

\set ON_ERROR_STOP 1
\set dave '44444444-4444-4444-4444-444444444444'
\set erin '55555555-5555-5555-5555-555555555555'

create or replace function pg_temp.expect(ok boolean, msg text) returns void language plpgsql as $$
begin
  if not ok then raise exception 'FEHLER: %', msg; end if;
  raise notice 'ok: %', msg;
end $$;
grant execute on function pg_temp.expect(boolean, text) to anon, authenticated;

-- Ausgangslage: Dave ist eingestuft (Silver 2 = Schritt 10, 50 LP), letzter Sync vor 1 Minute, volles Budget
insert into public.profiles(id, username, rank_tier, lp, ranked_played, ranked_wins, ranked_losses, placement_played, placement_wins, placement_used, lp_budget, lp_budget_at)
values (:'dave', 'Dave', 'Silver 2', 1050, 10, 6, 4, 3, 2, true, 600, now() - interval '1 minute');

-- ---------- 1. Ein Sprung auf 99999 wird abgeschnitten ----------
begin;
set local role authenticated;
select set_config('request.jwt.claim.sub', :'dave', true);
update public.profiles set lp = 99999, rank_tier = 'Challenger', ranked_played = 500, ranked_wins = 500 where id = :'dave';
select pg_temp.expect(lp = 1050 + 60, 'LP-Sprung auf 99999 wird auf +60 abgeschnitten (40 + 20 je Minute), lp=' || lp) from public.profiles where id = :'dave';
select pg_temp.expect(rank_tier = 'Silver 1', 'rank_tier wird aus lp berechnet: ' || rank_tier) from public.profiles where id = :'dave';
select pg_temp.expect(ranked_played = 11 and ranked_wins = 7, 'Spielzähler steigen höchstens um 1: ' || ranked_played || '/' || ranked_wins) from public.profiles where id = :'dave';
rollback;

-- ---------- 2. Ein normales Match (+28 LP, +1 Spiel) geht unverändert durch ----------
begin;
set local role authenticated;
select set_config('request.jwt.claim.sub', :'dave', true);
update public.profiles set lp = 1078, rank_tier = 'Silver 2', ranked_played = 11, ranked_wins = 7 where id = :'dave';
select pg_temp.expect(lp = 1078 and rank_tier = 'Silver 2' and ranked_played = 11 and lp_budget = 572, 'normales Match: +28 LP bleiben, Budget 572, lp=' || lp || ' budget=' || lp_budget) from public.profiles where id = :'dave';
rollback;

-- ---------- 3. Senken ist immer erlaubt (Niederlage, Zurücksetzen) ----------
begin;
set local role authenticated;
select set_config('request.jwt.claim.sub', :'dave', true);
update public.profiles set lp = 1000, rank_tier = 'Silver 2', ranked_played = 0, ranked_wins = 0, ranked_losses = 0 where id = :'dave';
select pg_temp.expect(lp = 1000 and ranked_played = 0, 'Senken von LP und Zählern ist erlaubt') from public.profiles where id = :'dave';
update public.profiles set lp = 0, rank_tier = 'Unranked', placement_played = 0, placement_wins = 0 where id = :'dave';
select pg_temp.expect(lp = 0 and rank_tier = 'Unranked', 'Zurücksetzen auf Unranked geht') from public.profiles where id = :'dave';
-- Danach gibt es den freien Startrang NICHT noch einmal (placement_used)
update public.profiles set lp = 1200, rank_tier = 'Gold 4', placement_played = 1, placement_wins = 1 where id = :'dave';
select pg_temp.expect(lp <= 60, 'nach Zurücksetzen kein zweiter freier Startrang: lp=' || lp) from public.profiles where id = :'dave';
rollback;

-- ---------- 4. Lange offline: Budget begrenzt auf 600 LP, füllt sich mit 25/h ----------
update public.profiles set lp_budget = 600, lp_budget_at = now() - interval '3 days' where id = :'dave';
begin;
set local role authenticated;
select set_config('request.jwt.claim.sub', :'dave', true);
update public.profiles set lp = 3000, rank_tier = 'Challenger' where id = :'dave';
select pg_temp.expect(lp = 1650 and lp_budget = 0, 'nach 3 Tagen offline höchstens +600 LP: lp=' || lp || ' budget=' || lp_budget) from public.profiles where id = :'dave';
rollback;
update public.profiles set lp_budget = 0, lp_budget_at = now() - interval '2 hours' where id = :'dave';
begin;
set local role authenticated;
select set_config('request.jwt.claim.sub', :'dave', true);
update public.profiles set lp = 3000, rank_tier = 'Challenger' where id = :'dave';
select pg_temp.expect(lp = 1100, 'leeres Budget + 2 Stunden = 50 LP: lp=' || lp) from public.profiles where id = :'dave';
rollback;

-- ---------- 5. Unranked hat immer 0 LP ----------
begin;
set local role authenticated;
select set_config('request.jwt.claim.sub', :'dave', true);
update public.profiles set lp = 1060, rank_tier = 'Unranked' where id = :'dave';
select pg_temp.expect(lp = 0, 'Unranked bekommt 0 LP') from public.profiles where id = :'dave';
rollback;

-- ---------- 6. Neues Konto (Insert): Platzierung bestimmt den freien Startrang ----------
begin;
set local role authenticated;
select set_config('request.jwt.claim.sub', :'erin', true);
insert into public.profiles(id, username, rank_tier, lp, placement_played, placement_wins, ranked_played, ranked_wins)
values (:'erin', 'Erin', 'Challenger', 99999, 3, 1, 3, 1);
select pg_temp.expect(lp = 1200 and rank_tier = 'Gold 4' and placement_used, 'Insert mit 1 Platzierungssieg: höchstens Bronze 2 (600) + 600 LP, lp=' || lp || ' ' || rank_tier) from public.profiles where id = :'erin';
rollback;
begin;
set local role authenticated;
select set_config('request.jwt.claim.sub', :'erin', true);
insert into public.profiles(id, username, rank_tier, lp, placement_played, placement_wins) values (:'erin', 'Erin', 'Unranked', 0, 1, 1);
select pg_temp.expect(lp = 0 and not placement_used and lp_budget = 600, 'Gast ohne Einstufung: Unranked, Startrang noch offen') from public.profiles where id = :'erin';
rollback;

-- Platzierungsabschluss mit simulierter Zeit (lp_budget_at darf nur postgres setzen)
insert into public.profiles(id, username, rank_tier, lp, placement_played, placement_wins, lp_budget_at)
values (:'erin', 'Erin', 'Unranked', 0, 2, 2, now() - interval '4 minutes');
begin;
set local role authenticated;
select set_config('request.jwt.claim.sub', :'erin', true);
update public.profiles set rank_tier = 'Gold 4', lp = 1200, placement_played = 3, placement_wins = 3 where id = :'erin';
select pg_temp.expect(lp = 1200 and rank_tier = 'Gold 4' and lp_budget = 600 and placement_used, 'Platzierung mit 3 Siegen: Gold 4 ohne Budgetverbrauch') from public.profiles where id = :'erin';
rollback;

-- ---------- 7. Clients können die Server-Spalten nicht setzen ----------
create or replace function pg_temp.expect_denied(q text) returns void language plpgsql as $$
begin
  execute q;
  raise exception 'FEHLER: hätte verboten sein müssen: %', q;
exception when insufficient_privilege then
  raise notice 'ok (verboten): %', left(q, 80);
end $$;
grant execute on function pg_temp.expect_denied(text) to anon, authenticated;
begin;
set local role authenticated;
select set_config('request.jwt.claim.sub', :'dave', true);
select pg_temp.expect_denied($q$update public.profiles set lp_budget = 999999 where id = '44444444-4444-4444-4444-444444444444'$q$);
select pg_temp.expect_denied($q$update public.profiles set lp_budget_at = now() - interval '1 year' where id = '44444444-4444-4444-4444-444444444444'$q$);
select pg_temp.expect_denied($q$update public.profiles set placement_used = false where id = '44444444-4444-4444-4444-444444444444'$q$);
rollback;

-- ---------- 8. service_role (Dashboard, Webhook) ist nicht betroffen ----------
begin;
set local role service_role;
update public.profiles set lp = 2900, rank_tier = 'Master' where id = :'dave';
select pg_temp.expect(lp = 2900, 'service_role darf LP frei setzen') from public.profiles where id = :'dave';
rollback;

-- ---------- 9. Rangnamen wie im Client ----------
select pg_temp.expect(public.bg_rank_name(0) = 'Iron 4' and public.bg_rank_name(399) = 'Iron 1' and public.bg_rank_name(1200) = 'Gold 4'
  and public.bg_rank_name(2750) = 'Diamond 1' and public.bg_rank_name(2800) = 'Master' and public.bg_rank_name(2900) = 'Grandmaster'
  and public.bg_rank_name(3000) = 'Challenger' and public.bg_rank_name(4250) = 'Challenger', 'bg_rank_name entspricht rankName im Client');

delete from public.profiles where id in (:'dave', :'erin');
\echo ALLE LP-GUARD-TESTS BESTANDEN
