-- Fixed, fictional readings for the public hackathon demo.
create table if not exists public.demo_scenarios (
  scenario text primary key check (scenario in ('normal', 'alert')),
  temperature numeric(4, 1) not null,
  humidity numeric(4, 1) not null,
  explanation text not null
);

alter table public.demo_scenarios enable row level security;
revoke all on public.demo_scenarios from anon, authenticated;
grant select on public.demo_scenarios to anon, authenticated;

drop policy if exists "Public can read fictional demo scenarios" on public.demo_scenarios;
create policy "Public can read fictional demo scenarios"
  on public.demo_scenarios for select to anon, authenticated using (true);

insert into public.demo_scenarios (scenario, temperature, humidity, explanation) values
  ('normal', 24.0, 55.0, 'Las lecturas simuladas están dentro del rango de la demostración. Puedes generar una anomalía para probar la alerta.'),
  ('alert', 38.6, 23.0, 'La lectura simulada supera 30 °C o tiene menos de 30 % de humedad. Revisa la ventilación y verifica el sensor antes de actuar.')
on conflict (scenario) do update set
  temperature = excluded.temperature,
  humidity = excluded.humidity,
  explanation = excluded.explanation;

-- Every authenticated user owns one virtual device. No hardware command is sent.
create table if not exists public.demo_device_state (
  user_id uuid primary key references auth.users(id) on delete cascade,
  light text not null default 'OFF' check (light in ('ON', 'OFF')),
  updated_at timestamptz not null default now()
);
alter table public.demo_device_state enable row level security;
revoke all on public.demo_device_state from anon, authenticated;
grant select, insert, update on public.demo_device_state to authenticated;
drop policy if exists "Users read their demo device" on public.demo_device_state;
create policy "Users read their demo device" on public.demo_device_state
  for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "Users create their demo device" on public.demo_device_state;
create policy "Users create their demo device" on public.demo_device_state
  for insert to authenticated with check ((select auth.uid()) = user_id);
drop policy if exists "Users update their demo device" on public.demo_device_state;
create policy "Users update their demo device" on public.demo_device_state
  for update to authenticated using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- Profile names are informational; no self-editable authorization role is stored.
create table if not exists public.demo_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  first_name text not null default '',
  last_name text not null default '',
  department text not null default 'tecnologia',
  updated_at timestamptz not null default now()
);
alter table public.demo_profiles enable row level security;
revoke all on public.demo_profiles from anon, authenticated;
grant select, insert, update on public.demo_profiles to authenticated;
drop policy if exists "Users read their demo profile" on public.demo_profiles;
create policy "Users read their demo profile" on public.demo_profiles
  for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "Users create their demo profile" on public.demo_profiles;
create policy "Users create their demo profile" on public.demo_profiles
  for insert to authenticated with check ((select auth.uid()) = user_id);
drop policy if exists "Users update their demo profile" on public.demo_profiles;
create policy "Users update their demo profile" on public.demo_profiles
  for update to authenticated using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
