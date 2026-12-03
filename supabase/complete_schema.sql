-- Pelengkap idempotent. Jalankan karena sebagian skema sudah ada (content_status already exists).
-- Tabel yang mungkin belum dibuat + storage + policy. TIDAK mengarang data resmi.

create table if not exists homepage_settings (id uuid primary key default gen_random_uuid(), data jsonb not null default '{}');
create table if not exists seo_settings (id uuid primary key default gen_random_uuid(), scope text, data jsonb not null default '{}');
create table if not exists site_settings (id uuid primary key default gen_random_uuid(), data jsonb not null default '{}', maintenance_mode boolean default false);
create table if not exists media (id uuid primary key default gen_random_uuid(), bucket text, storage_path text, url text, mime_type text, size bigint, alt text, caption text, uploaded_by uuid references profiles(id), created_at timestamptz default now());
create table if not exists audit_logs (id uuid primary key default gen_random_uuid(), actor_id uuid references profiles(id), action text, entity text, entity_id text, meta jsonb, created_at timestamptz default now());

alter table homepage_settings enable row level security;
alter table seo_settings enable row level security;
alter table site_settings enable row level security;
alter table media enable row level security;
alter table audit_logs enable row level security;
alter table achievements enable row level security;

-- helpers (jika belum)
create or replace function auth_role() returns user_role language sql stable as $$ select role from profiles where id = auth.uid() $$;
create or replace function is_admin() returns boolean language sql stable as $$ select auth_role() in ('administrator','admin_pengelola','kepala_sekolah') $$;
create or replace function is_full_admin() returns boolean language sql stable as $$ select auth_role() = 'administrator' $$;

drop policy if exists "full admin site_settings" on site_settings;
create policy "full admin site_settings" on site_settings for all using (is_full_admin()) with check (is_full_admin());
drop policy if exists "full admin homepage" on homepage_settings;
create policy "full admin homepage" on homepage_settings for all using (is_full_admin()) with check (is_full_admin());
drop policy if exists "full admin seo" on seo_settings;
create policy "full admin seo" on seo_settings for all using (is_full_admin()) with check (is_full_admin());
drop policy if exists "admins manage media" on media;
create policy "admins manage media" on media for all using (is_admin()) with check (is_admin());

-- storage
insert into storage.buckets (id, name, public) values ('media','media', true), ('avatars','avatars', true), ('documents','documents', false)
on conflict (id) do nothing;

drop policy if exists "public read media" on storage.objects;
create policy "public read media" on storage.objects for select using (bucket_id in ('media','avatars'));
drop policy if exists "admin write media" on storage.objects;
create policy "admin write media" on storage.objects for insert with check (bucket_id in ('media','avatars','documents') and (select auth_role()) in ('administrator','admin_pengelola'));
drop policy if exists "admin update media" on storage.objects;
create policy "admin update media" on storage.objects for update using (bucket_id in ('media','avatars','documents') and (select auth_role()) in ('administrator','admin_pengelola'));
drop policy if exists "admin delete media" on storage.objects;
create policy "admin delete media" on storage.objects for delete using (bucket_id in ('media','avatars','documents') and (select auth_role()) in ('administrator','admin_pengelola'));

-- seed minimal (tidak mengarang)
insert into school_profile (name, short_name, foundation, principal_name, npsn, nisp, kurikulum, kota, provinsi, postal_code, address, kelurahan, kecamatan)
select 'SMP EMPAT LIMA 3 KEDUNGPRING','SMP453 Kedungpring','Yayasan Pendidikan dan Sosial Al-Ma''arif Nurul Huda Majenang','Drs. H. SAFIUDDIN','20549008','69786845','Kurikulum Merdeka','Lamongan','Jawa Timur','62272','Jl. Raya Waduk Gondang','Majenang','Kedungpring'
where not exists (select 1 from school_profile);
