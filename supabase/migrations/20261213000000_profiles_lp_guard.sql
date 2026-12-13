-- =====================================================================
-- BrainGap.gg: Rangliste gegen selbst gesetzte LP absichern
-- =====================================================================
-- Problem: Der Client berechnet Rang und LP selbst und schreibt sie in
-- public.profiles. Wer die API direkt anspricht, konnte sich mit einem
-- einzigen Aufruf auf Platz 1 setzen (z. B. lp = 99999).
--
-- Lösung hier: ein Plausibilitäts-Trigger. Er lässt nur so viel LP-Zuwachs
-- zu, wie ein echter Spieler in der vergangenen Zeit erspielen kann, und
-- schneidet alles darüber ab (kein Fehler, damit der Sync der App nicht
-- hängen bleibt). Der Client schickt bei jedem Sync wieder seinen lokalen
-- Stand; ein echter Spieler, der z. B. lange offline gespielt hat, holt
-- den abgeschnittenen Rest über die folgenden Syncs nach.
--
-- Regeln (nur für Clients, also anon/authenticated; service_role und das
-- Dashboard sind nicht betroffen):
--   1. LP-Budget wie ein Eimer: höchstens 600 LP auf Vorrat (6 Divisionen),
--      füllt sich mit 25 LP pro Stunde wieder auf (600 LP pro Tag).
--   2. Pro Sync höchstens 40 LP plus 20 LP pro vergangener Minute seit dem
--      letzten Sync (ein Match dauert 3 bis 6 Minuten und bringt höchstens
--      +28 LP).
--   3. Abschluss der Platzierung (Unranked -> eingestuft): der Startrang ist
--      frei, aber nur so hoch, wie die Platzierungssiege erlauben (0 Siege
--      Iron 1, 1 Bronze 2, 2 Silver 4, 3 Gold 4) und nur einmal pro Konto
--      (placement_used). Darüber gelten Regel 1 und 2.
--   4. Spielzähler (ranked_*, placement_*) steigen pro Sync höchstens um
--      1 + 1 je 2 vergangene Minuten; placement_* bleiben zwischen 0 und 3,
--      Siege nie über gespielte Spiele.
--   5. rank_tier wird aus lp neu berechnet, damit Anzeige und Sortierung
--      zusammenpassen. Unranked hat immer 0 LP.
--   6. Senken ist immer erlaubt (Niederlagen, "Fortschritt zurücksetzen").
--
-- Ehrlich: Das ist eine Bremse, kein vollständiger Schutz. Wer betrügen
-- will, kann mit voller Geschwindigkeit eines sehr guten Spielers steigen
-- (bis 600 LP pro Tag). Vollständig wäre nur eine serverseitige Wertung
-- (Edge Function mit den Lösungen), siehe docs/supabase-profiles-rls.md.
--
-- Die neuen Spalten lp_budget und lp_budget_at haben kein Schreibrecht für
-- Clients (die Spaltenrechte aus 20261210000000_profiles_rls.sql nennen sie
-- nicht), nur der Trigger setzt sie.
-- =====================================================================

begin;

alter table public.profiles add column if not exists lp_budget    integer     not null default 600;
alter table public.profiles add column if not exists lp_budget_at timestamptz not null default now();
alter table public.profiles add column if not exists placement_used boolean    not null default false;

-- Wer schon eingestuft ist, bekommt den freien Startrang nicht noch einmal (sonst: auf Unranked setzen und neu einsteigen)
update public.profiles set placement_used = true
where not placement_used and (coalesce(lp, 0) > 0 or coalesce(rank_tier, 'Unranked') <> 'Unranked');

comment on column public.profiles.lp_budget    is 'Server: verbleibendes LP-Budget (max. 600, +25/h). Nur vom Trigger profiles_guard_rank gesetzt.';
comment on column public.profiles.lp_budget_at is 'Server: Zeitpunkt des letzten Client-Syncs, für das LP-Budget.';
comment on column public.profiles.placement_used is 'Server: Startrang aus der Platzierung wurde schon vergeben.';

-- Rangname wie im Client (rankName): Schritt 0 = Iron 4 ... 27 = Diamond 1, 28 Master, 29 Grandmaster, 30 Challenger.
-- lp in der Tabelle = Schritt * 100 + LP innerhalb der Division.
create or replace function public.bg_rank_name(total integer)
returns text
language sql
immutable
set search_path = ''
as $$
  select case
    when s < 28 then (array['Iron','Bronze','Silver','Gold','Platinum','Emerald','Diamond'])[s / 4 + 1] || ' ' || (4 - s % 4)::text
    else (array['Master','Grandmaster','Challenger'])[s - 27]
  end
  from (select least(30, greatest(0, coalesce(total, 0) / 100)) as s) x;
$$;

create or replace function public.profiles_guard_rank()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  is_insert   boolean := tg_op = 'INSERT';
  o_lp        integer := 0;
  o_tier      text    := 'Unranked';
  o_budget    integer := 600;
  o_at        timestamptz := now();
  o_used      boolean := false;
  o_rp integer := 0; o_rw integer := 0; o_rl integer := 0; o_pp integer := 0; o_pw integer := 0;
  elapsed_s   numeric;
  budget      integer;
  per_sync    integer;
  free_base   integer := 0;
  max_lp      integer;
  max_games   integer;
  gain        integer;
begin
  if current_user not in ('anon', 'authenticated') then
    return new;   -- service_role, postgres (Dashboard, Webhooks) dürfen alles
  end if;

  if not is_insert then
    o_lp := coalesce(old.lp, 0);
    o_tier := coalesce(old.rank_tier, 'Unranked');
    o_budget := coalesce(old.lp_budget, 600);
    o_at := coalesce(old.lp_budget_at, now());
    o_used := coalesce(old.placement_used, false);
    o_rp := coalesce(old.ranked_played, 0); o_rw := coalesce(old.ranked_wins, 0); o_rl := coalesce(old.ranked_losses, 0);
    o_pp := coalesce(old.placement_played, 0); o_pw := coalesce(old.placement_wins, 0);
  end if;

  elapsed_s := greatest(0, extract(epoch from (now() - o_at)));
  budget := least(600, o_budget + floor(elapsed_s / 3600 * 25)::integer);
  per_sync := case when is_insert then 600 else least(600, 40 + floor(elapsed_s / 60 * 20)::integer) end;
  max_games := case when is_insert then 500 else 1 + floor(elapsed_s / 120)::integer end;

  -- Spielzähler: nie negativ, Anstieg begrenzt, Platzierung 0..3, Siege <= Spiele
  new.ranked_played    := least(greatest(coalesce(new.ranked_played, 0), 0), o_rp + max_games);
  new.ranked_wins      := least(greatest(coalesce(new.ranked_wins, 0), 0), o_rw + max_games);
  new.ranked_losses    := least(greatest(coalesce(new.ranked_losses, 0), 0), o_rl + max_games);
  new.placement_played := least(greatest(coalesce(new.placement_played, 0), 0), o_pp + max_games, 3);
  new.placement_wins   := least(greatest(coalesce(new.placement_wins, 0), 0), o_pw + max_games, new.placement_played);

  if coalesce(new.rank_tier, '') = 'Unranked' then
    new.lp := 0;
  else
    new.lp := greatest(coalesce(new.lp, 0), 0);
    if not o_used then
      -- Startrang aus der Platzierung wie im Client (PLACEMENT_RANKS): 0 Siege Iron 1, 1 Bronze 2, 2 Silver 4, 3 Gold 4
      free_base := (array[300, 600, 800, 1200])[least(3, new.placement_wins) + 1];
    end if;
    max_lp := greatest(o_lp, free_base) + least(budget, per_sync);
    if new.lp > max_lp then
      new.lp := max_lp;
    end if;
    new.rank_tier := public.bg_rank_name(new.lp);
  end if;

  if coalesce(new.rank_tier, '') <> 'Unranked' then
    new.placement_used := true;
  else
    new.placement_used := o_used;
  end if;
  gain := greatest(0, new.lp - greatest(o_lp, free_base));
  new.lp_budget := greatest(0, budget - gain);
  new.lp_budget_at := now();
  return new;
end;
$$;

revoke execute on function public.profiles_guard_rank() from public, anon, authenticated;

-- Name mit "z" sorgt dafür, dass der Trigger nach profiles_protect_is_vip läuft (Reihenfolge = alphabetisch).
drop trigger if exists profiles_z_guard_rank on public.profiles;
create trigger profiles_z_guard_rank
  before insert or update on public.profiles
  for each row execute function public.profiles_guard_rank();

commit;
