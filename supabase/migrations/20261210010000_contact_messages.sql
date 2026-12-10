-- Kontaktformular (zweiter Kontaktweg im Impressum).
-- Clients (anon, authenticated) dürfen nur EINFÜGEN, nie lesen, ändern oder löschen.
-- Gelesen wird ausschließlich im Supabase-Dashboard (Table Editor) bzw. mit service_role.
begin;

create table if not exists public.contact_messages (
  id          uuid primary key default gen_random_uuid(),
  created_at  timestamptz not null default now(),
  name        text check (name is null or char_length(name) <= 80),
  email       text not null check (char_length(email) between 3 and 200 and email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  message     text not null check (char_length(btrim(message)) between 10 and 2000),
  lang        text not null default 'de' check (lang in ('de', 'en')),
  user_id     uuid default auth.uid()
);
comment on table public.contact_messages is 'Nachrichten aus dem Kontaktformular der App. Nach Erledigung löschen, spätestens nach 6 Monaten.';

alter table public.contact_messages enable row level security;

-- Alte Policies (falls die Migration erneut läuft) entfernen
drop policy if exists contact_insert_any on public.contact_messages;

create policy contact_insert_any
  on public.contact_messages for insert
  to anon, authenticated
  with check (user_id is null or user_id = (select auth.uid()));

revoke all on table public.contact_messages from anon, authenticated;
grant insert (name, email, message, lang) on public.contact_messages to anon, authenticated;
grant all on table public.contact_messages to service_role;

-- Einfacher Spam-Schutz: höchstens 30 Nachrichten pro Stunde insgesamt.
-- user_id wird immer vom Server gesetzt (Client darf die Spalte nicht schreiben).
create or replace function public.contact_messages_guard()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  new.user_id := auth.uid();
  new.created_at := now();
  if (select count(*) from public.contact_messages where created_at > now() - interval '1 hour') >= 30 then
    raise exception 'Zu viele Nachrichten. Bitte später erneut versuchen.' using errcode = 'P0001';
  end if;
  return new;
end;
$$;
revoke execute on function public.contact_messages_guard() from public, anon, authenticated;

drop trigger if exists contact_messages_guard on public.contact_messages;
create trigger contact_messages_guard
  before insert on public.contact_messages
  for each row execute function public.contact_messages_guard();

commit;
