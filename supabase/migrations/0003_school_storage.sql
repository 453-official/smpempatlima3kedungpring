-- Supabase Storage buckets + policies (Fase 2). Validasi ekstensi/ukuran server + anti-virus direkomendasikan.
insert into storage.buckets (id, name, public) values
  ('media','media', true),
  ('avatars','avatars', true),
  ('documents','documents', false)
on conflict (id) do nothing;

-- public read media/avatars
create policy "public read media" on storage.objects for select using (bucket_id in ('media','avatars'));
-- admin write
create policy "admin write media" on storage.objects for insert with check (bucket_id in ('media','avatars','documents') and (select auth_role()) in ('administrator','admin_pengelola'));
create policy "admin update media" on storage.objects for update using (bucket_id in ('media','avatars','documents') and (select auth_role()) in ('administrator','admin_pengelola'));
create policy "admin delete media" on storage.objects for delete using (bucket_id in ('media','avatars','documents') and (select auth_role()) in ('administrator','admin_pengelola'));
