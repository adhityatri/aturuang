-- Tabel aset (execute di Supabase SQL Editor)
create table if not exists public.assets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  type text not null check (type in ('rumah', 'kendaraan', 'tanah', 'perhiasan')),
  payment_type text not null check (payment_type in ('cash', 'kredit')),
  stnk_renewal_date date null,
  credit_installment_date smallint null check (credit_installment_date between 1 and 31),
  created_at timestamptz not null default now()
);

-- RLS
alter table public.assets enable row level security;

create policy "users can view own assets"
on public.assets for select
using (auth.uid() = user_id);

create policy "users can insert own assets"
on public.assets for insert
with check (auth.uid() = user_id);

create policy "users can update own assets"
on public.assets for update
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "users can delete own assets"
on public.assets for delete
using (auth.uid() = user_id);

-- Index untuk query cepat
create index if not exists assets_user_id_idx on public.assets(user_id);
