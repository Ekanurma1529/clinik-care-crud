create extension if not exists "pgcrypto";

create table if not exists public.clinic_patients (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text not null,
  service text not null,
  doctor text not null,
  appointment_date timestamptz not null,
  status text not null default 'Menunggu'
    check (status in ('Menunggu', 'Dalam Perawatan', 'Selesai')),
  complaint text not null,
  created_at timestamptz not null default now()
);

alter table public.clinic_patients enable row level security;

create policy "Allow anonymous read clinic patients"
on public.clinic_patients
for select
to anon
using (true);

create policy "Allow anonymous insert clinic patients"
on public.clinic_patients
for insert
to anon
with check (true);

create policy "Allow anonymous update clinic patients"
on public.clinic_patients
for update
to anon
using (true)
with check (true);

create policy "Allow anonymous delete clinic patients"
on public.clinic_patients
for delete
to anon
using (true);
