-- Stand von public.profiles VOR der Migration 20261210000000_profiles_rls
-- (gesichert am 10.12.2026 aus dem Projekt lpumfwuaururbzabqldx).
-- Datenkopie liegt zusätzlich in der DB: backup.profiles_20261210 (2 Zeilen)
-- und backup.profiles_policies_20261210 (nicht über die API erreichbar).
--
-- Spalten vorher:
--   id uuid not null (PK, FK auth.users on delete cascade)
--   username text not null default 'Beschwörer'
--   summoner_icon text default '29'
--   rank_tier text default 'iron'
--   lp integer default 0
--   account_level integer default 1
--   xp integer default 0
--   hearts integer default 3
--   is_vip boolean NULL erlaubt, default false
--   status_text text default 'Online'
--   note text default ''
--   mastery_data jsonb default '{}'
--   match_history jsonb default '[]'
--   updated_at timestamptz default timezone('utc', now())
--   save_data jsonb
--   ranked_played/ranked_wins/ranked_losses/placement_played/placement_wins integer not null default 0
--   lang text default 'de'
-- Keine Trigger auf profiles, kein Trigger auf auth.users. RLS war an.
-- Tabellenrechte vorher: anon und authenticated hatten ALLE Rechte (Supabase-Standard).
--
-- ROLLBACK (stellt den alten Zustand wieder her):
begin;
drop trigger if exists profiles_protect_is_vip on public.profiles;
drop function if exists public.profiles_protect_is_vip();
drop policy if exists profiles_select_public on public.profiles;
drop policy if exists profiles_insert_own on public.profiles;
drop policy if exists profiles_update_own on public.profiles;
alter table public.profiles drop constraint if exists profiles_lang_check;
drop index if exists public.profiles_lp_idx;
alter table public.profiles alter column is_vip drop not null;
grant all on table public.profiles to anon, authenticated;
create policy "Profile öffentlich lesbar" on public.profiles
  as permissive for select to public using (true);
create policy "Benutzer darf eigenes Profil bearbeiten" on public.profiles
  as permissive for update to public using (auth.uid() = id);
create policy "Profil beim Registrieren anlegen" on public.profiles
  as permissive for insert to public with check (auth.uid() = id);
commit;
