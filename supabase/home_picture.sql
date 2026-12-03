-- Foto rumah: bucket Supabase Storage + kolom path di tabel users
-- Jalankan di Supabase SQL Editor

-- 1. Kolom path gambar (simpan public URL, bukan file base64)
alter table public.users
  add column if not exists home_picture text;

-- 2. RLS users: izinkan baca/update baris sendiri untuk kolom ini.
--    Drop dulu supaya aman dijalankan ulang.
drop policy if exists "users read own home_picture" on public.users;
create policy "users read own home_picture"
  on public.users for select
  using (auth.uid() = id);

drop policy if exists "users update own home_picture" on public.users;
create policy "users update own home_picture"
  on public.users for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- 3. Public bucket khusus foto rumah. Path: {user_id}/home.png
--    Perluas allowed_mime_types untuk PNG, JPG, JPEG, JXL
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'home-pictures',
  'home-pictures',
  true,
  5242880,
  array['image/png', 'image/jpg', 'image/jpeg', 'image/jxl']::text[]
)
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- 4. Storage policies: user hanya bisa akses folder miliknya
drop policy if exists "home pictures select own" on storage.objects;
create policy "home pictures select own"
  on storage.objects for select
  using (bucket_id = 'home-pictures' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "home pictures insert own" on storage.objects;
create policy "home pictures insert own"
  on storage.objects for insert
  with check (bucket_id = 'home-pictures' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "home pictures update own" on storage.objects;
create policy "home pictures update own"
  on storage.objects for update
  using (bucket_id = 'home-pictures' and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'home-pictures' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "home pictures delete own" on storage.objects;
create policy "home pictures delete own"
  on storage.objects for delete
  using (bucket_id = 'home-pictures' and (storage.foldername(name))[1] = auth.uid()::text);