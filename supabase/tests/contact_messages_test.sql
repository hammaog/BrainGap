-- Verhaltenstest für 20261210010000_contact_messages.sql (lokales Postgres, siehe run_local.sh)
\set ON_ERROR_STOP 1
create extension if not exists pgcrypto;
create or replace function pg_temp.expect_fail(q text) returns void language plpgsql as $$
begin
  execute q;
  raise exception 'FEHLER: hätte scheitern müssen: %', q;
exception when insufficient_privilege or check_violation or raise_exception then
  raise notice 'ok (abgelehnt): %', left(q, 90);
end $$;
grant execute on function pg_temp.expect_fail(text) to anon, authenticated;

-- anon: einfügen ja, lesen/ändern/löschen nein, user_id nicht fälschbar
begin;
set local role anon;
insert into public.contact_messages(name, email, message, lang) values ('Tester', 'a@b.de', 'Hallo, das ist ein Test.', 'de');
select pg_temp.expect_fail('select * from public.contact_messages');
select pg_temp.expect_fail($q$update public.contact_messages set message = 'xxxxxxxxxxxx'$q$);
select pg_temp.expect_fail('delete from public.contact_messages');
select pg_temp.expect_fail($q$insert into public.contact_messages(email, message, user_id) values ('a@b.de','Hallo Welt 123','11111111-1111-1111-1111-111111111111')$q$);
select pg_temp.expect_fail($q$insert into public.contact_messages(email, message) values ('keine-mail','Hallo Welt 123')$q$);
select pg_temp.expect_fail($q$insert into public.contact_messages(email, message) values ('a@b.de','kurz')$q$);
select pg_temp.expect_fail($q$insert into public.contact_messages(email, message, lang) values ('a@b.de','Hallo Welt 123','fr')$q$);
reset role;
select count(*) = 1 and bool_and(user_id is null) as ok from public.contact_messages \gset
\if :ok
\echo ok: anon schreibt genau eine Nachricht, user_id bleibt leer
\else
\echo FEHLER: anon insert
\quit 1
\endif
rollback;

-- authenticated: user_id kommt vom Server
begin;
set local request.jwt.claim.sub = '22222222-2222-2222-2222-222222222222';
set local role authenticated;
insert into public.contact_messages(email, message) values ('bob@b.de', 'Nachricht von Bob.');
select pg_temp.expect_fail('select id from public.contact_messages');
reset role;
select (select user_id from public.contact_messages) = '22222222-2222-2222-2222-222222222222' as ok \gset
\if :ok
\echo ok: authenticated, user_id vom Server gesetzt
\else
\echo FEHLER: authenticated user_id
\quit 1
\endif
rollback;

-- Spam-Schutz: die 31. Nachricht in einer Stunde wird abgelehnt
begin;
insert into public.contact_messages(email, message) select 'x@y.de', 'Nachricht Nummer ' || g from generate_series(1, 30) g;
set local role anon;
select pg_temp.expect_fail($q$insert into public.contact_messages(email, message) values ('a@b.de','eine zu viel!')$q$);
reset role;
rollback;
\echo ok: Spam-Schutz greift ab 31 Nachrichten pro Stunde

\echo ALLE KONTAKT-TESTS GRÜN
