-- =====================================================================
-- BrainGap.gg: Tabelle public.profiles absichern
-- =====================================================================
-- Was diese Migration macht:
--   1. Fehlende Spalten anlegen, die der Client (v23) liest/schreibt,
--      darunter `lang text default 'de'`.
--   2. Row-Level-Security (RLS) einschalten und alle alten Policies auf
--      profiles entfernen (alte, zu offene Policies würden sonst per ODER
--      weiter gelten).
--   3. Neue Policies:
--        - Lesen: jeder (auch nicht eingeloggt) darf alle Zeilen lesen,
--          damit die öffentliche Rangliste funktioniert.
--        - Anlegen/Ändern: nur die eigene Zeile (id = auth.uid()).
--        - Löschen: für Clients gar nicht.
--   4. Spaltenrechte:
--        - anon (nicht eingeloggt) sieht nur die Ranglisten-Spalten,
--          also NICHT save_data.
--        - authenticated darf beim Anlegen/Ändern nur die Spalten
--          schreiben, die der Client wirklich schickt. is_vip und id
--          (beim Update) sind NICHT dabei.
--   5. Trigger als zweite Sicherung: Kommt eine Änderung an is_vip von
--      anon/authenticated, wird sie still verworfen (alter Wert bleibt,
--      beim Anlegen immer false). service_role (Zahlungs-Webhook) und der
--      SQL-Editor (postgres) dürfen is_vip setzen.
--
-- Die Migration ist wiederholbar (idempotent): mehrfaches Ausführen schadet nicht.
-- =====================================================================

begin;

-- ---------------------------------------------------------------------
-- 1. Spalten, die der Client erwartet
-- ---------------------------------------------------------------------
alter table public.profiles add column if not exists username         text;
alter table public.profiles add column if not exists rank_tier        text;
alter table public.profiles add column if not exists lp               integer default 0;
alter table public.profiles add column if not exists account_level    integer default 1;
alter table public.profiles add column if not exists summoner_icon    integer;
alter table public.profiles add column if not exists is_vip           boolean not null default false;
alter table public.profiles add column if not exists ranked_played    integer default 0;
alter table public.profiles add column if not exists ranked_wins      integer default 0;
alter table public.profiles add column if not exists ranked_losses    integer default 0;
alter table public.profiles add column if not exists placement_played integer default 0;
alter table public.profiles add column if not exists placement_wins   integer default 0;
alter table public.profiles add column if not exists lang             text default 'de';
alter table public.profiles add column if not exists save_data        jsonb;

-- Falls is_vip schon existierte und NULL-Werte hatte: auf false setzen.
update public.profiles set is_vip = false where is_vip is null;
alter table public.profiles alter column is_vip set default false;
alter table public.profiles alter column is_vip set not null;

-- Nur 'de' oder 'en' erlaubt (NULL bleibt erlaubt).
do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'profiles_lang_check'
      and conrelid = 'public.profiles'::regclass
  ) then
    alter table public.profiles
      add constraint profiles_lang_check check (lang in ('de', 'en')) not valid;
  end if;
end $$;

-- Rangliste sortiert nach lp absteigend.
create index if not exists profiles_lp_idx on public.profiles (lp desc);

-- ---------------------------------------------------------------------
-- 2. RLS einschalten, alte Policies entfernen
-- ---------------------------------------------------------------------
alter table public.profiles enable row level security;

do $$
declare
  pol record;
begin
  for pol in
    select policyname from pg_policies
    where schemaname = 'public' and tablename = 'profiles'
  loop
    raise notice 'Entferne alte Policy auf profiles: %', pol.policyname;
    execute format('drop policy %I on public.profiles', pol.policyname);
  end loop;
end $$;

-- ---------------------------------------------------------------------
-- 3. Neue Policies
-- ---------------------------------------------------------------------
-- Lesen: öffentlich (Rangliste). Welche SPALTEN anon sieht, regeln die
-- Spaltenrechte unten.
create policy profiles_select_public
  on public.profiles for select
  to anon, authenticated
  using (true);

-- Anlegen: nur die eigene Zeile.
create policy profiles_insert_own
  on public.profiles for insert
  to authenticated
  with check (id = (select auth.uid()));

-- Ändern: nur die eigene Zeile, und sie muss die eigene bleiben.
create policy profiles_update_own
  on public.profiles for update
  to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- Keine Delete-Policy => Clients können nichts löschen.

-- ---------------------------------------------------------------------
-- 4. Spaltenrechte
-- ---------------------------------------------------------------------
revoke all on table public.profiles from anon, authenticated;

-- anon: nur die Spalten der Rangliste (kein save_data, kein lang).
grant select (
  id, username, rank_tier, lp, account_level, summoner_icon, is_vip,
  ranked_played, ranked_wins, ranked_losses, placement_played, placement_wins
) on public.profiles to anon;

-- authenticated: darf lesen (der Client lädt die eigene Zeile mit select *).
grant select on public.profiles to authenticated;

-- authenticated: darf nur diese Spalten schreiben. KEIN is_vip.
grant insert (
  id, username, rank_tier, lp, account_level, summoner_icon,
  ranked_played, ranked_wins, ranked_losses, placement_played, placement_wins,
  lang, save_data
) on public.profiles to authenticated;

grant update (
  username, rank_tier, lp, account_level, summoner_icon,
  ranked_played, ranked_wins, ranked_losses, placement_played, placement_wins,
  lang, save_data
) on public.profiles to authenticated;

-- service_role (Server/Webhook) behält alle Rechte.
grant all on table public.profiles to service_role;

-- ---------------------------------------------------------------------
-- 5. Trigger: is_vip gegen Clients schützen (zweite Sicherung)
-- ---------------------------------------------------------------------
-- Greift auch dann, wenn später jemand im Dashboard versehentlich wieder
-- "grant all" vergibt. Wirft absichtlich KEINEN Fehler, sondern verwirft
-- nur die Änderung, damit der Client-Sync nicht abbricht.
create or replace function public.profiles_protect_is_vip()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if current_user in ('anon', 'authenticated') then
    if tg_op = 'INSERT' then
      new.is_vip := false;
    else
      new.is_vip := old.is_vip;
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists profiles_protect_is_vip on public.profiles;
create trigger profiles_protect_is_vip
  before insert or update on public.profiles
  for each row execute function public.profiles_protect_is_vip();

commit;
