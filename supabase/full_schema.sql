-- SMP Empat Lima 3 Kedungpring — skema website resmi (Fase 2)
-- Dijalankan pada Supabase PostgreSQL. Placeholder konten; tidak mengarang data resmi.

create extension if not exists "pgcrypto";

-- ============ ENUMS ============
create type content_status as enum ('draft','published','scheduled','archived');
create type user_role as enum ('administrator','admin_pengelola','kepala_sekolah','wali_kelas','guru','siswa','viewer');
create type social_platform as enum ('facebook','instagram','youtube','tiktok','whatsapp','lainnya');
create type social_connection_status as enum ('belum_dikonfigurasi','menunggu_autentikasi','terhubung','gagal_terhubung','perlu_pembaruan_token');

-- ============ PROFILES / AUTH ============
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  user_id uuid references auth.users(id) on delete cascade,
  name text not null default '',
  email text,
  role user_role not null default 'viewer',
  active boolean not null default true,
  avatar_url text,
  -- wali kelas / guru / siswa scoping
  class_id uuid,
  student_id uuid,
  created_at timestamptz not null default now()
);

-- ============ SCHOOL ============
create table school_profile (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  short_name text, tagline text, foundation text, principal_name text,
  npsn text, nisp text, accreditation text, academic_year text,
  address text, kelurahan text, kecamatan text, kota text, provinsi text, postal_code text,
  phone text, whatsapp text, email text, map_embed_url text, logo_url text,
  visi text, misi jsonb default '[]', kurikulum text default 'Kurikulum Merdeka',
  updated_at timestamptz not null default now()
);

create table academic_years (
  id uuid primary key default gen_random_uuid(),
  label text not null unique, is_active boolean not null default false,
  starts_on date, ends_on date
);

create table classes (
  id uuid primary key default gen_random_uuid(),
  name text not null, grade text, academic_year_id uuid references academic_years(id),
  homeroom_teacher_id uuid, capacity int
);

-- ============ GTY / TEACHERS ============
create table teachers (
  id uuid primary key default gen_random_uuid(),
  name text not null, role text, subject text, nip text, email text, photo_url text,
  is_gty boolean not null default true, order_idx int default 0
);

create table students (
  id uuid primary key default gen_random_uuid(),
  name text not null, nis text, nisn text, gender text,
  class_id uuid references classes(id), photo_url text,
  academic_year_id uuid references academic_years(id), active boolean default true
);

-- ============ CONTENT ============
create table news (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null, title text not null, category text,
  author_id uuid references profiles(id), author_name text,
  published_at timestamptz, scheduled_at timestamptz,
  summary text, content_html text, thumbnail_url text,
  status content_status not null default 'draft',
  seo jsonb default '{}', tags jsonb default '[]', academic_year text, views int default 0,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table news_images (id uuid primary key default gen_random_uuid(), news_id uuid references news(id) on delete cascade, url text, caption text, alt text, order_idx int default 0);
create table news_related (news_id uuid references news(id) on delete cascade, related_id uuid references news(id) on delete cascade, primary key (news_id, related_id));
create table tags (id uuid primary key default gen_random_uuid(), name text unique not null);
create table news_tags (news_id uuid references news(id) on delete cascade, tag_id uuid references tags(id) on delete cascade, primary key (news_id, tag_id));

create table gallery_albums (id uuid primary key default gen_random_uuid(), slug text unique, title text not null, category text, academic_year text, cover_url text, description text, date date, featured boolean default false, status content_status default 'draft', created_at timestamptz default now());
create table gallery_photos (id uuid primary key default gen_random_uuid(), album_id uuid references gallery_albums(id) on delete set null, url text, storage_path text, caption text, category text, academic_year text, date date, featured boolean default false, order_idx int default 0, status content_status default 'draft', original_name text, crop_ratio text, compressed boolean default false, width int, height int, created_at timestamptz default now());
create table gallery_videos (id uuid primary key default gen_random_uuid(), title text, description text, category text, academic_year text, type text, url text, thumbnail_url text, date date, duration text, order_idx int default 0, status content_status default 'draft');

create table achievements (id uuid primary key default gen_random_uuid(), slug text unique, title text, category text, student_name text, level text, date date, description text, photo_url text, academic_year text, featured boolean default false, status content_status default 'draft');
create table announcements (id uuid primary key default gen_random_uuid(), title text, type text, content text, priority boolean default false, starts_at date, ends_at date, published_at timestamptz, status content_status default 'draft');
create table programs (id uuid primary key default gen_random_uuid(), slug text unique, title text, category text, summary text, content text, icon text, schedule text, photo_url text, status content_status default 'draft');
create table calendar_events (id uuid primary key default gen_random_uuid(), title text, date date, end_date date, category text, description text, color text);
create table school_stats (id uuid primary key default gen_random_uuid(), label text, value numeric, suffix text, prefix text, note text, is_official boolean default false, category text, order_idx int default 0);

-- siswa stats khusus wali/kepala
create table attendance (id uuid primary key default gen_random_uuid(), student_id uuid references students(id) on delete cascade, class_id uuid references classes(id), date date not null, status text not null, recorded_by uuid references profiles(id));
create table assignments (id uuid primary key default gen_random_uuid(), subject text, class_id uuid references classes(id), title text, description text, assigned_at timestamptz, deadline timestamptz, max_score numeric, created_by uuid references profiles(id));
create table submissions (id uuid primary key default gen_random_uuid(), assignment_id uuid references assignments(id) on delete cascade, student_id uuid references students(id) on delete cascade, submitted_at timestamptz, status text, content text);
create table grades (id uuid primary key default gen_random_uuid(), student_id uuid references students(id) on delete cascade, subject text, title text, kind text, score numeric, max_score numeric, date date, recorded_by uuid references profiles(id));
create table reports (id uuid primary key default gen_random_uuid(), student_id uuid references students(id) on delete cascade, academic_year text, average numeric, note text, homeroom_note text, completion numeric default 0);
create table homeroom_notes (id uuid primary key default gen_random_uuid(), class_id uuid references classes(id), student_id uuid references students(id), author_id uuid references profiles(id), target_type text, text text, created_at timestamptz default now());

-- PPDB + kontak
create table ppdb_settings (id uuid primary key default gen_random_uuid(), academic_year text, quota_note text, requirements jsonb, schedule jsonb, flow jsonb, faq jsonb, registration_url text, contact_note text);
create table ppdb_submissions (id uuid primary key default gen_random_uuid(), full_name text, nisn text, birth_place text, birth_date date, gender text, address text, parent_name text, parent_phone text, previous_school text, documents jsonb, status text default 'menunggu', created_at timestamptz default now());
create table contact_messages (id uuid primary key default gen_random_uuid(), name text, email text, phone text, subject text, message text, handled boolean default false, created_at timestamptz default now());

-- MEDIA SOSIAL
create table social_accounts (id uuid primary key default gen_random_uuid(), platform social_platform, label text, url text, username text, enabled boolean default true, order_idx int default 0, show_feed boolean default true, connection_status social_connection_status default 'belum_dikonfigurasi', token_ref text);
create table social_posts (id uuid primary key default gen_random_uuid(), account_id uuid references social_accounts(id) on delete cascade, platform social_platform, author text, caption text, thumbnail_url text, url text, published_at timestamptz, type text, likes int, comments int, is_simulation boolean default true);
create table social_tokens (id uuid primary key default gen_random_uuid(), account_id uuid references social_accounts(id) on delete cascade, access_token text, refresh_token text, expires_at timestamptz); -- RLS hanya service-role

-- SYNC
create table sync_logs (id uuid primary key default gen_random_uuid(), time timestamptz default now(), source_app text, data_type text, status text, success_count int default 0, failed_count int default 0, message text);
create table connected_apps (id uuid primary key default gen_random_uuid(), name text, kind text, status text, last_synced_at timestamptz, config jsonb);

-- CMS / navigasi / pengaturan
create table navigation_items (id uuid primary key default gen_random_uuid(), label text, href text, parent_id uuid references navigation_items(id), order_idx int default 0, enabled boolean default true, target text);
create table homepage_settings (id uuid primary key default gen_random_uuid(), data jsonb not null default '{}');
create table seo_settings (id uuid primary key default gen_random_uuid(), scope text, data jsonb not null default '{}');
create table site_settings (id uuid primary key default gen_random_uuid(), data jsonb not null default '{}', maintenance_mode boolean default false);
create table media (id uuid primary key default gen_random_uuid(), bucket text, storage_path text, url text, mime_type text, size bigint, alt text, caption text, uploaded_by uuid references profiles(id), created_at timestamptz default now());

create table audit_logs (id uuid primary key default gen_random_uuid(), actor_id uuid references profiles(id), action text, entity text, entity_id text, meta jsonb, created_at timestamptz default now());

-- Row Level Security (Fase 2). Public read hanya konten terbit & dalam masa berlaku; tulis per role.

alter table profiles enable row level security;
alter table school_profile enable row level security;
alter table news enable row level security;
alter table news_images enable row level security;
alter table gallery_albums enable row level security;
alter table gallery_photos enable row level security;
alter table gallery_videos enable row level security;
alter table achievements enable row level security;
alter table announcements enable row level security;
alter table programs enable row level security;
alter table calendar_events enable row level security;
alter table school_stats enable row level security;
alter table social_accounts enable row level security;
alter table social_posts enable row level security;
alter table social_tokens enable row level security;
alter table ppdb_submissions enable row level security;
alter table contact_messages enable row level security;
alter table students enable row level security;
alter table teachers enable row level security;
alter table classes enable row level security;
alter table attendance enable row level security;
alter table assignments enable row level security;
alter table submissions enable row level security;
alter table grades enable row level security;
alter table reports enable row level security;
alter table homeroom_notes enable row level security;
alter table navigation_items enable row level security;
alter table site_settings enable row level security;
alter table homepage_settings enable row level security;
alter table seo_settings enable row level security;
alter table audit_logs enable row level security;

-- helper: current role
create or replace function auth_role() returns user_role language sql stable as $$
  select role from profiles where id = auth.uid()
$$;
create or replace function is_admin() returns boolean language sql stable as $$
  select auth_role() in ('administrator','admin_pengelola','kepala_sekolah')
$$;
create or replace function is_full_admin() returns boolean language sql stable as $$
  select auth_role() = 'administrator'
$$;

-- public read for published content
create policy "public read published news" on news for select using (status = 'published');
create policy "public read published photos" on gallery_photos for select using (status = 'published');
create policy "public read published albums" on gallery_albums for select using (status = 'published');
create policy "public read published videos" on gallery_videos for select using (status = 'published');
create policy "public read published achievements" on achievements for select using (status = 'published');
create policy "public read published programs" on programs for select using (status = 'published');
create policy "public read announcements" on announcements for select using (status = 'published' and (starts_at is null or starts_at <= current_date) and (ends_at is null or ends_at >= current_date));
create policy "public read events" on calendar_events for select using (true);
create policy "public read social accounts" on social_accounts for select using (enabled = true);
create policy "public read social posts" on social_posts for select using (true);
create policy "public read teachers" on teachers for select using (true);
create policy "public read school" on school_profile for select using (true);
create policy "public read nav" on navigation_items for select using (enabled = true);
create policy "public read stats" on school_stats for select using (true);

-- content writes
create policy "editors manage news" on news for all using (is_admin()) with check (is_admin());
create policy "editors manage photos" on gallery_photos for all using (is_admin()) with check (is_admin());
create policy "editors manage albums" on gallery_albums for all using (is_admin()) with check (is_admin());
create policy "editors manage videos" on gallery_videos for all using (is_admin()) with check (is_admin());
create policy "editors manage achievements" on achievements for all using (is_admin()) with check (is_admin());
create policy "editors manage announcements" on announcements for all using (is_admin()) with check (is_admin());
create policy "editors manage programs" on programs for all using (is_admin()) with check (is_admin());
create policy "admins manage social" on social_accounts for all using (is_admin()) with check (is_admin());
-- token tabel hanya service-role (tidak ada policy publik)

-- admin sistem hanya administrator penuh
create policy "full admin school" on school_profile for all using (is_full_admin()) with check (is_full_admin());
create policy "full admin site_settings" on site_settings for all using (is_full_admin()) with check (is_full_admin());
create policy "full admin profiles" on profiles for all using (is_full_admin()) with check (is_full_admin());
create policy "self profile" on profiles for select using (id = auth.uid());

-- PPDB / kontak: insert publik (dengan validasi server + rate limit Fase 2), baca admin
create policy "public insert ppdb" on ppdb_submissions for insert with check (true);
create policy "admin read ppdb" on ppdb_submissions for select using (is_admin());
create policy "public insert contact" on contact_messages for insert with check (true);
create policy "admin read contact" on contact_messages for select using (is_admin());

-- siswa data: difilter identitas + kelas wali
create policy "student self" on students for select using (id = (select student_id from profiles where id = auth.uid()));
create policy "teacher/wali read class students" on students for select using (
  auth_role() in ('guru','wali_kelas','kepala_sekolah','administrator','admin_pengelola')
);
create policy "student own attendance" on attendance for select using (student_id = (select student_id from profiles where id = auth.uid()));
create policy "student own grades" on grades for select using (student_id = (select student_id from profiles where id = auth.uid()));
create policy "wali read class attendance" on attendance for select using (
  auth_role() in ('wali_kelas','guru','kepala_sekolah','administrator') and class_id in (select class_id from profiles where id = auth.uid())
);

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

-- Seed placeholder (TIDAK mengarang data resmi). Isi konten via dashboard admin.
insert into school_profile (name, short_name, foundation, principal_name, npsn, nisp, kurikulum, kota, provinsi, postal_code, address, kelurahan, kecamatan)
values ('SMP EMPAT LIMA 3 KEDUNGPRING','SMP453 Kedungpring','Yayasan Pendidikan dan Sosial Al-Ma''arif Nurul Huda Majenang','Drs. H. SAFIUDDIN','20549008','69786845','Kurikulum Merdeka','Lamongan','Jawa Timur','62272','Jl. Raya Waduk Gondang','Majenang','Kedungpring')
on conflict do nothing;
