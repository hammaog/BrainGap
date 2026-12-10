create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls;
create schema auth;
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true),'')::uuid $$;
grant usage on schema auth to anon, authenticated, service_role;
grant usage on schema public to anon, authenticated, service_role;
-- "Altzustand" wie er vermutlich existiert: wenige Spalten, offene Policy, Supabase-Standardrechte
create table public.profiles (id uuid primary key, username text, rank_tier text, lp int, account_level int, summoner_icon int, save_data jsonb, is_vip boolean);
grant all on public.profiles to anon, authenticated, service_role;
alter table public.profiles enable row level security;
create policy "Enable all for everyone" on public.profiles for all using (true) with check (true);
insert into public.profiles(id, username, lp, save_data, is_vip) values
 ('11111111-1111-1111-1111-111111111111','Alice',500,'{"x":1}',true),
 ('22222222-2222-2222-2222-222222222222','Bob',300,'{"y":2}',null);
