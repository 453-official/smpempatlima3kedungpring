-- =====================================================================
--  SEMUA MIGRASI YANG BELUM DIJALANKAN (gabungan 0005 + 0006 + 0007 + 0008)
--  Cara pakai: Supabase Dashboard > SQL Editor > New query > tempel
--  SELURUH isi file ini > Run. Idempotent: aman dijalankan berulang.
--  Mencakup policy RLS untuk: pengumuman, prestasi, program, guru,
--  kalender, statistik, galeri + storage, profil/sambutan, homepage,
--  pengaturan situs, SEO, menu, PPDB, media sosial, pengguna.
-- =====================================================================

-- Fungsi helper (security definer, agar policy tidak terhalang RLS profiles)
create or replace function public.auth_role()
returns user_role language sql stable security definer set search_path = public
as $$ select role from public.profiles where id = auth.uid() $$;

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public
as $$ select public.auth_role() in ('administrator','admin_pengelola','kepala_sekolah') $$;

create or replace function public.is_full_admin()
returns boolean language sql stable security definer set search_path = public
as $$ select public.auth_role() = 'administrator' $$;

grant execute on function public.auth_role(), public.is_admin(), public.is_full_admin() to authenticated, anon;


-- ================= 0005_content_modules_policies.sql =================

-- ============================ Pengumuman ============================
alter table public.announcements enable row level security;
drop policy if exists "editors manage announcements" on public.announcements;
create policy "editors manage announcements" on public.announcements
  for all using (public.is_admin()) with check (public.is_admin());
drop policy if exists "public read published announcements" on public.announcements;
create policy "public read published announcements" on public.announcements
  for select using (status = 'published');

-- ============================= Prestasi =============================
alter table public.achievements enable row level security;
drop policy if exists "editors manage achievements" on public.achievements;
create policy "editors manage achievements" on public.achievements
  for all using (public.is_admin()) with check (public.is_admin());
drop policy if exists "public read published achievements" on public.achievements;
create policy "public read published achievements" on public.achievements
  for select using (status = 'published');

-- ============================== Program =============================
alter table public.programs enable row level security;
drop policy if exists "editors manage programs" on public.programs;
create policy "editors manage programs" on public.programs
  for all using (public.is_admin()) with check (public.is_admin());
drop policy if exists "public read published programs" on public.programs;
create policy "public read published programs" on public.programs
  for select using (status = 'published');

-- =============================== Guru ===============================
alter table public.teachers enable row level security;
drop policy if exists "editors manage teachers" on public.teachers;
create policy "editors manage teachers" on public.teachers
  for all using (public.is_admin()) with check (public.is_admin());
drop policy if exists "public read teachers" on public.teachers;
create policy "public read teachers" on public.teachers
  for select using (true);

-- ================= 0006_calendar_stats_policies.sql =================

-- ============================= Kalender =============================
alter table public.calendar_events enable row level security;
drop policy if exists "editors manage calendar_events" on public.calendar_events;
create policy "editors manage calendar_events" on public.calendar_events
  for all using (public.is_admin()) with check (public.is_admin());
drop policy if exists "public read calendar_events" on public.calendar_events;
create policy "public read calendar_events" on public.calendar_events
  for select using (true);

-- ============================= Statistik ============================
alter table public.school_stats enable row level security;
drop policy if exists "editors manage school_stats" on public.school_stats;
create policy "editors manage school_stats" on public.school_stats
  for all using (public.is_admin()) with check (public.is_admin());
drop policy if exists "public read school_stats" on public.school_stats;
create policy "public read school_stats" on public.school_stats
  for select using (true);

-- ================= 0007_gallery_storage_policies.sql =================

-- Tabel galeri
alter table public.gallery_albums enable row level security;
alter table public.gallery_photos enable row level security;
alter table public.gallery_videos enable row level security;

drop policy if exists "editors manage gallery_albums" on public.gallery_albums;
create policy "editors manage gallery_albums" on public.gallery_albums
  for all using (public.is_admin()) with check (public.is_admin());
drop policy if exists "public read published gallery_albums" on public.gallery_albums;
create policy "public read published gallery_albums" on public.gallery_albums
  for select using (status = 'published');

drop policy if exists "editors manage gallery_photos" on public.gallery_photos;
create policy "editors manage gallery_photos" on public.gallery_photos
  for all using (public.is_admin()) with check (public.is_admin());
drop policy if exists "public read published gallery_photos" on public.gallery_photos;
create policy "public read published gallery_photos" on public.gallery_photos
  for select using (status = 'published');

drop policy if exists "editors manage gallery_videos" on public.gallery_videos;
create policy "editors manage gallery_videos" on public.gallery_videos
  for all using (public.is_admin()) with check (public.is_admin());
drop policy if exists "public read published gallery_videos" on public.gallery_videos;
create policy "public read published gallery_videos" on public.gallery_videos
  for select using (status = 'published');

-- Bucket media (publik untuk baca). Aman jika sudah ada.
insert into storage.buckets (id, name, public)
values ('media','media', true)
on conflict (id) do update set public = excluded.public;

-- Storage objects policies
drop policy if exists "public read media" on storage.objects;
create policy "public read media" on storage.objects
  for select using (bucket_id = 'media');

drop policy if exists "admin insert media" on storage.objects;
create policy "admin insert media" on storage.objects
  for insert with check (bucket_id = 'media' and public.is_admin());

drop policy if exists "admin update media" on storage.objects;
create policy "admin update media" on storage.objects
  for update using (bucket_id = 'media' and public.is_admin());

drop policy if exists "admin delete media" on storage.objects;
create policy "admin delete media" on storage.objects
  for delete using (bucket_id = 'media' and public.is_admin());

-- ================= 0008_settings_policies.sql =================
-- Kebijakan pengaturan situs & modul tersisa (idempotent). Jalankan di Supabase SQL Editor.
-- Prasyarat: 0005 & 0006 & 0007 sudah dijalankan.

-- Fungsi helper: security definer agar tidak terhalang RLS profiles saat dibaca policy lain.
create or replace function public.auth_role()
returns user_role language sql stable security definer set search_path = public
as $$ select role from public.profiles where id = auth.uid() $$;

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public
as $$ select public.auth_role() in ('administrator','admin_pengelola','kepala_sekolah') $$;

create or replace function public.is_full_admin()
returns boolean language sql stable security definer set search_path = public
as $$ select public.auth_role() = 'administrator' $$;

grant execute on function public.auth_role(), public.is_admin(), public.is_full_admin() to authenticated, anon;

-- Sambutan kepala sekolah disimpan di baris school_profile.
alter table public.school_profile add column if not exists sambutan text;

-- ===== Pengaturan situs: publik boleh membaca, tulis hanya administrator penuh =====
alter table public.site_settings enable row level security;
alter table public.homepage_settings enable row level security;
alter table public.seo_settings enable row level security;

drop policy if exists "public read site_settings" on public.site_settings;
create policy "public read site_settings" on public.site_settings
  for select using (true);
drop policy if exists "full admin site_settings" on public.site_settings;
create policy "full admin site_settings" on public.site_settings
  for all using (public.is_full_admin()) with check (public.is_full_admin());

drop policy if exists "public read homepage_settings" on public.homepage_settings;
create policy "public read homepage_settings" on public.homepage_settings
  for select using (true);
drop policy if exists "full admin homepage" on public.homepage_settings;
create policy "full admin homepage" on public.homepage_settings
  for all using (public.is_full_admin()) with check (public.is_full_admin());

drop policy if exists "public read seo_settings" on public.seo_settings;
create policy "public read seo_settings" on public.seo_settings
  for select using (true);
drop policy if exists "full admin seo" on public.seo_settings;
create policy "full admin seo" on public.seo_settings
  for all using (public.is_full_admin()) with check (public.is_full_admin());

-- ===== Profil sekolah: publik membaca, administrator penuh menulis =====
alter table public.school_profile enable row level security;
drop policy if exists "public read school" on public.school_profile;
create policy "public read school" on public.school_profile
  for select using (true);
drop policy if exists "full admin school" on public.school_profile;
create policy "full admin school" on public.school_profile
  for all using (public.is_full_admin()) with check (public.is_full_admin());

-- ===== Navigasi: publik membaca menu aktif, administrator penuh mengelola =====
alter table public.navigation_items enable row level security;
drop policy if exists "public read nav" on public.navigation_items;
create policy "public read nav" on public.navigation_items
  for select using (enabled = true);
drop policy if exists "full admin nav" on public.navigation_items;
create policy "full admin nav" on public.navigation_items
  for all using (public.is_full_admin()) with check (public.is_full_admin());

-- ===== PPDB: pengaturan publik membaca; pendaftaran & pesan kontak via API server =====
alter table public.ppdb_settings enable row level security;
drop policy if exists "public read ppdb_settings" on public.ppdb_settings;
create policy "public read ppdb_settings" on public.ppdb_settings
  for select using (true);
drop policy if exists "full admin ppdb_settings" on public.ppdb_settings;
create policy "full admin ppdb_settings" on public.ppdb_settings
  for all using (public.is_full_admin()) with check (public.is_full_admin());

alter table public.ppdb_submissions enable row level security;
drop policy if exists "public insert ppdb" on public.ppdb_submissions;
create policy "public insert ppdb" on public.ppdb_submissions
  for insert with check (true);
drop policy if exists "admin read ppdb" on public.ppdb_submissions;
create policy "admin read ppdb" on public.ppdb_submissions
  for select using (public.is_admin());

alter table public.contact_messages enable row level security;
drop policy if exists "public insert contact" on public.contact_messages;
create policy "public insert contact" on public.contact_messages
  for insert with check (true);
drop policy if exists "admin read contact" on public.contact_messages;
create policy "admin read contact" on public.contact_messages
  for select using (public.is_admin());

-- ===== Media sosial: publik membaca akun aktif & postingan =====
alter table public.social_accounts enable row level security;
drop policy if exists "public read social accounts" on public.social_accounts;
create policy "public read social accounts" on public.social_accounts
  for select using (enabled = true);
drop policy if exists "admins manage social" on public.social_accounts;
create policy "admins manage social" on public.social_accounts
  for all using (public.is_admin()) with check (public.is_admin());

alter table public.social_posts enable row level security;
drop policy if exists "public read social posts" on public.social_posts;
create policy "public read social posts" on public.social_posts
  for select using (true);

-- ===== Profil pengguna: diri sendiri membaca; administrator penuh mengelola =====
alter table public.profiles enable row level security;
drop policy if exists "self profile" on public.profiles;
create policy "self profile" on public.profiles
  for select using (id = auth.uid());
drop policy if exists "full admin profiles" on public.profiles;
create policy "full admin profiles" on public.profiles
  for all using (public.is_full_admin()) with check (public.is_full_admin());

-- ================= 0009_inbox_policies.sql =================
-- Kebijakan inbox admin: pesan kontak & pendaftar PPDB (idempotent).
-- Admin (administrator/admin_pengelola/kepala_sekolah) dapat membaca,
-- menandai selesai, mengubah status, dan menghapus. Publik tetap hanya
-- bisa mengirim (insert), tidak bisa membaca data orang lain.

create or replace function public.auth_role()
returns user_role language sql stable security definer set search_path = public
as $$ select role from public.profiles where id = auth.uid() $$;

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public
as $$ select public.auth_role() in ('administrator','admin_pengelola','kepala_sekolah') $$;

grant execute on function public.auth_role(), public.is_admin() to authenticated, anon;

alter table public.contact_messages enable row level security;
drop policy if exists "admin read contact" on public.contact_messages;
drop policy if exists "admins manage contact" on public.contact_messages;
create policy "admins manage contact" on public.contact_messages
  for all using (public.is_admin()) with check (public.is_admin());

alter table public.ppdb_submissions enable row level security;
drop policy if exists "admin read ppdb" on public.ppdb_submissions;
drop policy if exists "admins manage ppdb submissions" on public.ppdb_submissions;
create policy "admins manage ppdb submissions" on public.ppdb_submissions
  for all using (public.is_admin()) with check (public.is_admin());

-- ================= 0010_portal_policies.sql =================
-- Kebijakan portal per peran: siswa, wali kelas, guru, kepala sekolah (idempotent).
-- Prasyarat: 0009 sudah dijalankan.

create or replace function public.auth_role()
returns user_role language sql stable security definer set search_path = public
as $$ select role from public.profiles where id = auth.uid() $$;

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public
as $$ select public.auth_role() in ('administrator','admin_pengelola','kepala_sekolah') $$;

grant execute on function public.auth_role(), public.is_admin() to authenticated, anon;

-- Tahun ajaran aktif dapat dibaca semua pengguna login
alter table public.academic_years enable row level security;
drop policy if exists "authenticated read academic years" on public.academic_years;
create policy "authenticated read academic years" on public.academic_years
  for select using (auth.uid() is not null);

-- Kelas: siswa membaca kelasnya sendiri; staf membaca semua
alter table public.classes enable row level security;
drop policy if exists "own class or staff read classes" on public.classes;
create policy "own class or staff read classes" on public.classes
  for select using (
    id = (select class_id from public.profiles where id = auth.uid())
    or public.auth_role() in ('administrator','admin_pengelola','kepala_sekolah','wali_kelas','guru')
  );
drop policy if exists "admins manage classes" on public.classes;
create policy "admins manage classes" on public.classes
  for all using (public.auth_role() in ('administrator','admin_pengelola'))
  with check (public.auth_role() in ('administrator','admin_pengelola'));

-- Kehadiran: kepala sekolah & admin membaca semua; staf menulis; siswa membaca miliknya (sudah ada)
alter table public.attendance enable row level security;
drop policy if exists "kepala/admin read all attendance" on public.attendance;
create policy "kepala/admin read all attendance" on public.attendance
  for select using (public.auth_role() in ('kepala_sekolah','administrator','admin_pengelola'));
drop policy if exists "staff write attendance" on public.attendance;
create policy "staff write attendance" on public.attendance
  for insert with check (public.auth_role() in ('wali_kelas','guru','administrator','admin_pengelola'));
drop policy if exists "staff update attendance" on public.attendance;
create policy "staff update attendance" on public.attendance
  for update using (public.auth_role() in ('wali_kelas','guru','administrator','admin_pengelola'))
  with check (public.auth_role() in ('wali_kelas','guru','administrator','admin_pengelola'));
drop policy if exists "staff delete attendance" on public.attendance;
create policy "staff delete attendance" on public.attendance
  for delete using (public.auth_role() in ('administrator','admin_pengelola'));

-- Tugas: siswa membaca tugas kelasnya; pembuat/staf mengelola
alter table public.assignments enable row level security;
drop policy if exists "read assignments" on public.assignments;
create policy "read assignments" on public.assignments
  for select using (
    class_id = (select class_id from public.profiles where id = auth.uid())
    or created_by = auth.uid()
    or public.auth_role() in ('administrator','admin_pengelola','kepala_sekolah','wali_kelas','guru')
  );
drop policy if exists "create assignments" on public.assignments;
create policy "create assignments" on public.assignments
  for insert with check (public.auth_role() in ('guru','wali_kelas','administrator','admin_pengelola'));
drop policy if exists "update own assignments" on public.assignments;
create policy "update own assignments" on public.assignments
  for update using (created_by = auth.uid() or public.auth_role() in ('administrator','admin_pengelola'))
  with check (created_by = auth.uid() or public.auth_role() in ('administrator','admin_pengelola'));
drop policy if exists "delete assignments" on public.assignments;
create policy "delete assignments" on public.assignments
  for delete using (created_by = auth.uid() or public.auth_role() in ('administrator','admin_pengelola'));

-- Pengumpulan tugas: siswa menulis miliknya; guru/wali membaca tugas kelasnya
alter table public.submissions enable row level security;
drop policy if exists "read submissions" on public.submissions;
create policy "read submissions" on public.submissions
  for select using (
    student_id = (select student_id from public.profiles where id = auth.uid())
    or public.auth_role() in ('guru','wali_kelas','kepala_sekolah','administrator','admin_pengelola')
  );
drop policy if exists "student insert submission" on public.submissions;
create policy "student insert submission" on public.submissions
  for insert with check (
    student_id = (select student_id from public.profiles where id = auth.uid())
  );
drop policy if exists "update submissions" on public.submissions;
create policy "update submissions" on public.submissions
  for update using (
    student_id = (select student_id from public.profiles where id = auth.uid())
    or public.auth_role() in ('guru','wali_kelas','administrator','admin_pengelola')
  )
  with check (
    student_id = (select student_id from public.profiles where id = auth.uid())
    or public.auth_role() in ('guru','wali_kelas','administrator','admin_pengelola')
  );

-- Nilai: staf membaca & menulis; siswa membaca miliknya (sudah ada)
alter table public.grades enable row level security;
drop policy if exists "staff read grades" on public.grades;
create policy "staff read grades" on public.grades
  for select using (public.auth_role() in ('guru','wali_kelas','kepala_sekolah','administrator','admin_pengelola'));
drop policy if exists "staff write grades" on public.grades;
create policy "staff write grades" on public.grades
  for insert with check (public.auth_role() in ('guru','wali_kelas','administrator','admin_pengelola'));
drop policy if exists "staff update grades" on public.grades;
create policy "staff update grades" on public.grades
  for update using (public.auth_role() in ('guru','wali_kelas','administrator','admin_pengelola'))
  with check (public.auth_role() in ('guru','wali_kelas','administrator','admin_pengelola'));
drop policy if exists "admin delete grades" on public.grades;
create policy "admin delete grades" on public.grades
  for delete using (public.auth_role() in ('administrator','admin_pengelola'));

-- Rapor: wali/staf membaca; wali/admin menulis
alter table public.reports enable row level security;
drop policy if exists "read reports" on public.reports;
create policy "read reports" on public.reports
  for select using (
    student_id = (select student_id from public.profiles where id = auth.uid())
    or public.auth_role() in ('wali_kelas','kepala_sekolah','administrator','admin_pengelola','guru')
  );
drop policy if exists "wali write reports" on public.reports;
create policy "wali write reports" on public.reports
  for insert with check (public.auth_role() in ('wali_kelas','administrator','admin_pengelola'));
drop policy if exists "wali update reports" on public.reports;
create policy "wali update reports" on public.reports
  for update using (public.auth_role() in ('wali_kelas','administrator','admin_pengelola'))
  with check (public.auth_role() in ('wali_kelas','administrator','admin_pengelola'));

-- Catatan wali kelas: penulis & wali sekelas membaca; penulis mengedit
alter table public.homeroom_notes enable row level security;
drop policy if exists "read homeroom notes" on public.homeroom_notes;
create policy "read homeroom notes" on public.homeroom_notes
  for select using (
    author_id = auth.uid()
    or class_id = (select class_id from public.profiles where id = auth.uid())
    or public.auth_role() in ('kepala_sekolah','administrator','admin_pengelola')
  );
drop policy if exists "create homeroom notes" on public.homeroom_notes;
create policy "create homeroom notes" on public.homeroom_notes
  for insert with check (author_id = auth.uid() and public.auth_role() in ('wali_kelas','administrator','admin_pengelola'));
drop policy if exists "update own homeroom notes" on public.homeroom_notes;
create policy "update own homeroom notes" on public.homeroom_notes
  for update using (author_id = auth.uid() or public.auth_role() in ('administrator','admin_pengelola'))
  with check (author_id = auth.uid() or public.auth_role() in ('administrator','admin_pengelola'));
drop policy if exists "delete homeroom notes" on public.homeroom_notes;
create policy "delete homeroom notes" on public.homeroom_notes
  for delete using (author_id = auth.uid() or public.auth_role() in ('administrator','admin_pengelola'));

-- ================= 0011_academic_data_policies.sql =================
-- Kebijakan pengelolaan data akademik: tahun ajaran, kelas, siswa (idempotent).
-- Penulisan hanya administrator & admin pengelola; guru/wali/kepala tetap
-- dapat membaca lewat policy 0010.

create or replace function public.auth_role()
returns user_role language sql stable security definer set search_path = public
as $$ select role from public.profiles where id = auth.uid() $$;

grant execute on function public.auth_role() to authenticated, anon;

-- Tahun ajaran: kelola oleh admin editor
alter table public.academic_years enable row level security;
drop policy if exists "admins manage academic years" on public.academic_years;
create policy "admins manage academic years" on public.academic_years
  for all using (public.auth_role() in ('administrator','admin_pengelola'))
  with check (public.auth_role() in ('administrator','admin_pengelola'));

-- Kelas: kelola oleh admin editor (ditegaskan ulang dari 0010)
alter table public.classes enable row level security;
drop policy if exists "admins manage classes" on public.classes;
create policy "admins manage classes" on public.classes
  for all using (public.auth_role() in ('administrator','admin_pengelola'))
  with check (public.auth_role() in ('administrator','admin_pengelola'));

-- Siswa: tulis oleh admin editor
alter table public.students enable row level security;
drop policy if exists "admins insert students" on public.students;
create policy "admins insert students" on public.students
  for insert with check (public.auth_role() in ('administrator','admin_pengelola'));
drop policy if exists "admins update students" on public.students;
create policy "admins update students" on public.students
  for update using (public.auth_role() in ('administrator','admin_pengelola'))
  with check (public.auth_role() in ('administrator','admin_pengelola'));
drop policy if exists "admins delete students" on public.students;
create policy "admins delete students" on public.students
  for delete using (public.auth_role() in ('administrator','admin_pengelola'));

-- ================= 0012_schedule.sql =================
-- Jadwal pelajaran per kelas (idempotent). Tabel baru + RLS.

create table if not exists public.class_schedules (
  id uuid primary key default gen_random_uuid(),
  class_id uuid references public.classes(id) on delete cascade,
  academic_year_id uuid references public.academic_years(id) on delete set null,
  subject text not null,
  teacher_id uuid references public.teachers(id) on delete set null,
  teacher_name text,
  day text not null,
  start_time time,
  end_time time,
  room text,
  order_idx int default 0,
  created_at timestamptz not null default now()
);

create index if not exists class_schedules_class_idx on public.class_schedules (class_id, day, start_time);

create or replace function public.auth_role()
returns user_role language sql stable security definer set search_path = public
as $$ select role from public.profiles where id = auth.uid() $$;

grant execute on function public.auth_role() to authenticated, anon;

alter table public.class_schedules enable row level security;

-- Baca: siswa membaca jadwal kelasnya; seluruh staf membaca semua
drop policy if exists "read class schedules" on public.class_schedules;
create policy "read class schedules" on public.class_schedules
  for select using (
    class_id = (select class_id from public.profiles where id = auth.uid())
    or public.auth_role() in ('administrator','admin_pengelola','kepala_sekolah','wali_kelas','guru')
  );

-- Tulis: admin editor
drop policy if exists "admins manage class schedules" on public.class_schedules;
create policy "admins manage class schedules" on public.class_schedules
  for all using (public.auth_role() in ('administrator','admin_pengelola'))
  with check (public.auth_role() in ('administrator','admin_pengelola'));

-- ================= 0013_admin_pengelola_content_only.sql =================
-- Admin Pengelola hanya untuk perubahan postingan/konten.
-- Pengaturan akun media sosial dan inbox (pesan kontak, pendaftar PPDB)
-- bukan konten publik → hanya administrator (dan kepala sekolah untuk membaca inbox).

create or replace function public.auth_role()
returns user_role language sql stable security definer set search_path = public
as $$ select role from public.profiles where id = auth.uid() $$;

create or replace function public.is_full_admin()
returns boolean language sql stable security definer set search_path = public
as $$ select public.auth_role() = 'administrator' $$;

grant execute on function public.auth_role(), public.is_full_admin() to authenticated, anon;

-- Akun media sosial = pengaturan, bukan postingan
alter table public.social_accounts enable row level security;
drop policy if exists "admins manage social" on public.social_accounts;
drop policy if exists "full admin social" on public.social_accounts;
create policy "full admin social" on public.social_accounts
  for all using (public.is_full_admin()) with check (public.is_full_admin());

-- Inbox pesan kontak: baca/kelola administrator & kepala sekolah
alter table public.contact_messages enable row level security;
drop policy if exists "admins manage contact" on public.contact_messages;
drop policy if exists "inbox manage contact" on public.contact_messages;
create policy "inbox manage contact" on public.contact_messages
  for all using (public.auth_role() in ('administrator','kepala_sekolah'))
  with check (public.auth_role() in ('administrator','kepala_sekolah'));

-- Inbox PPDB: baca/kelola administrator & kepala sekolah
alter table public.ppdb_submissions enable row level security;
drop policy if exists "admins manage ppdb submissions" on public.ppdb_submissions;
drop policy if exists "inbox manage ppdb" on public.ppdb_submissions;
create policy "inbox manage ppdb" on public.ppdb_submissions
  for all using (public.auth_role() in ('administrator','kepala_sekolah'))
  with check (public.auth_role() in ('administrator','kepala_sekolah'));

-- ================= 0014_social_content.sql =================
-- Koreksi: Admin Pengelola BOLEH mengelola konten media sosial (akun & postingan),
-- karena itu bagian dari konten kegiatan sekolah. Pengaturan sistem lain tetap administrator.

create or replace function public.auth_role()
returns user_role language sql stable security definer set search_path = public
as $$ select role from public.profiles where id = auth.uid() $$;

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public
as $$ select public.auth_role() in ('administrator','admin_pengelola','kepala_sekolah') $$;

grant execute on function public.auth_role(), public.is_admin() to authenticated, anon;

alter table public.social_accounts enable row level security;
drop policy if exists "full admin social" on public.social_accounts;
drop policy if exists "admins manage social" on public.social_accounts;
create policy "admins manage social" on public.social_accounts
  for all using (public.is_admin()) with check (public.is_admin());

-- Postingan media sosial: konten, boleh dikelola admin (termasuk admin_pengelola)
alter table public.social_posts enable row level security;
drop policy if exists "public read social posts" on public.social_posts;
create policy "public read social posts" on public.social_posts
  for select using (true);
drop policy if exists "admins manage social posts" on public.social_posts;
create policy "admins manage social posts" on public.social_posts
  for all using (public.is_admin()) with check (public.is_admin());

-- ================= 0015_student_works.sql =================
-- Karya siswa (berita/artikel) + alur review dewan guru + nilai (idempotent).
-- Publik hanya melihat berita yang status='published' DAN review disetujui.

alter table public.news add column if not exists is_student_work boolean default false;
alter table public.news add column if not exists review_status text default 'approved';
alter table public.news add column if not exists reviewer_id uuid references public.profiles(id) on delete set null;
alter table public.news add column if not exists review_note text;
alter table public.news add column if not exists score numeric;
alter table public.news add column if not exists scored_by uuid references public.profiles(id) on delete set null;
alter table public.news add column if not exists scored_at timestamptz;
alter table public.news add column if not exists subject text;

create or replace function public.auth_role()
returns user_role language sql stable security definer set search_path = public
as $$ select role from public.profiles where id = auth.uid() $$;

grant execute on function public.auth_role() to authenticated, anon;

alter table public.news enable row level security;

-- Publik: hanya berita terbit yang sudah disetujui
drop policy if exists "public read published news" on public.news;
create policy "public read published news" on public.news
  for select using (status = 'published' and coalesce(review_status, 'approved') = 'approved');

-- Penulis membaca karyanya sendiri (termasuk yang belum terbit)
drop policy if exists "author read own news" on public.news;
create policy "author read own news" on public.news
  for select using (author_id = auth.uid());

-- Dewan guru / wali / kepala / admin membaca semua untuk review
drop policy if exists "staff read news" on public.news;
create policy "staff read news" on public.news
  for select using (public.auth_role() in ('guru','wali_kelas','kepala_sekolah','administrator','admin_pengelola'));

-- Siswa membuat karya sendiri
drop policy if exists "students create works" on public.news;
create policy "students create works" on public.news
  for insert with check (
    author_id = auth.uid() and public.auth_role() = 'siswa' and is_student_work = true
  );

-- Siswa menyunting karyanya selama belum disetujui
drop policy if exists "students edit own works" on public.news;
create policy "students edit own works" on public.news
  for update using (
    author_id = auth.uid() and public.auth_role() = 'siswa'
    and coalesce(review_status, 'draft') in ('draft','revisi','menunggu_review')
  )
  with check (author_id = auth.uid());

-- Siswa menghapus karyanya yang masih draft
drop policy if exists "students delete own works" on public.news;
create policy "students delete own works" on public.news
  for delete using (author_id = auth.uid() and public.auth_role() = 'siswa' and status = 'draft');

-- Dewan guru menyunting/mereview karya siswa
drop policy if exists "teachers review works" on public.news;
create policy "teachers review works" on public.news
  for update using (public.auth_role() in ('guru','wali_kelas') and is_student_work = true)
  with check (public.auth_role() in ('guru','wali_kelas'));

-- Dewan guru membuat berita sekolah sendiri
drop policy if exists "teachers create news" on public.news;
create policy "teachers create news" on public.news
  for insert with check (
    author_id = auth.uid() and public.auth_role() in ('guru','wali_kelas','kepala_sekolah')
  );

-- Dewan guru menyunting berita yang mereka tulis
drop policy if exists "teachers edit own news" on public.news;
create policy "teachers edit own news" on public.news
  for update using (author_id = auth.uid() and public.auth_role() in ('guru','wali_kelas','kepala_sekolah'))
  with check (author_id = auth.uid());

-- ================= 0016_gallery_categories.sql =================
-- Galeri bertingkat: Kategori Utama (parent_category) + Sub-kategori (category).
-- Idempotent. Kolom category tetap menyimpan sub-kategori; parent_category menyimpan kategori utama.
-- Data lama (nama kategori lama) di-backfill ke pasangan utama/sub baru agar tidak hilang.

alter table public.gallery_photos add column if not exists parent_category text;
alter table public.gallery_albums add column if not exists parent_category text;

-- Normalisasi dua nama lama menjadi nama sub-kategori baru.
update public.gallery_photos
   set category = 'Peringatan Hari Besar Islam (PHBI)'
 where category = 'Peringatan Hari Besar Islam';
update public.gallery_photos
   set category = 'Peringatan Hari Besar Nasional (PHBN)'
 where category = 'Peringatan Hari Besar Nasional';
update public.gallery_albums
   set category = 'Peringatan Hari Besar Islam (PHBI)'
 where category = 'Peringatan Hari Besar Islam';
update public.gallery_albums
   set category = 'Peringatan Hari Besar Nasional (PHBN)'
 where category = 'Peringatan Hari Besar Nasional';

-- Backfill parent_category dari category bila masih kosong (gallery_photos).
update public.gallery_photos set parent_category = case category
  when 'MPLS' then 'Kesiswaan & Kepemimpinan'
  when 'LDKS' then 'Kesiswaan & Kepemimpinan'
  when 'Kegiatan OSIS' then 'Kesiswaan & Kepemimpinan'
  when 'Class Meeting & Pentas Seni' then 'Kesiswaan & Kepemimpinan'
  when 'Pembelajaran di Kelas' then 'Kegiatan Belajar Mengajar (KBM) & Akademik'
  when 'Kegiatan Belajar Mengajar' then 'Kegiatan Belajar Mengajar (KBM) & Akademik'
  when 'Kokurikuler' then 'Kegiatan Belajar Mengajar (KBM) & Akademik'
  when 'Asesmen' then 'Kegiatan Belajar Mengajar (KBM) & Akademik'
  when 'Ujian & Tryout' then 'Kegiatan Belajar Mengajar (KBM) & Akademik'
  when 'Praktikum & Literasi' then 'Kegiatan Belajar Mengajar (KBM) & Akademik'
  when 'Kegiatan Keagamaan' then 'Keagamaan & Pembinaan Karakter'
  when 'Yasin dan Tahlil' then 'Keagamaan & Pembinaan Karakter'
  when 'Sholat Berjamaah' then 'Keagamaan & Pembinaan Karakter'
  when 'Peringatan Hari Besar Islam (PHBI)' then 'Keagamaan & Pembinaan Karakter'
  when 'Pramuka' then 'Kepramukaan, Ekstrakurikuler & Kunjungan'
  when 'Orientasi Pramuka' then 'Kepramukaan, Ekstrakurikuler & Kunjungan'
  when 'Ekstrakurikuler' then 'Kepramukaan, Ekstrakurikuler & Kunjungan'
  when 'Study Tour & Kunjungan Edukasi' then 'Kepramukaan, Ekstrakurikuler & Kunjungan'
  when 'Prestasi Siswa' then 'Prestasi, Upacara & Sosial'
  when 'Peringatan Hari Besar Nasional (PHBN)' then 'Prestasi, Upacara & Sosial'
  when 'Kegiatan Sosial' then 'Prestasi, Upacara & Sosial'
  when 'Kegiatan Guru dan Tenaga Kependidikan' then 'Guru, Sarpras & Kemitraan'
  when 'Sarana, Prasarana & Lingkungan Sekolah' then 'Guru, Sarpras & Kemitraan'
  when 'Rapat & Pertemuan Wali Murid' then 'Guru, Sarpras & Kemitraan'
  when 'Kunjungan & Sosialisasi Instansi' then 'Guru, Sarpras & Kemitraan'
  else parent_category
end
where parent_category is null or parent_category = '';

-- Backfill parent_category dari category bila masih kosong (gallery_albums).
update public.gallery_albums set parent_category = case category
  when 'MPLS' then 'Kesiswaan & Kepemimpinan'
  when 'LDKS' then 'Kesiswaan & Kepemimpinan'
  when 'Kegiatan OSIS' then 'Kesiswaan & Kepemimpinan'
  when 'Class Meeting & Pentas Seni' then 'Kesiswaan & Kepemimpinan'
  when 'Pembelajaran di Kelas' then 'Kegiatan Belajar Mengajar (KBM) & Akademik'
  when 'Kegiatan Belajar Mengajar' then 'Kegiatan Belajar Mengajar (KBM) & Akademik'
  when 'Kokurikuler' then 'Kegiatan Belajar Mengajar (KBM) & Akademik'
  when 'Asesmen' then 'Kegiatan Belajar Mengajar (KBM) & Akademik'
  when 'Ujian & Tryout' then 'Kegiatan Belajar Mengajar (KBM) & Akademik'
  when 'Praktikum & Literasi' then 'Kegiatan Belajar Mengajar (KBM) & Akademik'
  when 'Kegiatan Keagamaan' then 'Keagamaan & Pembinaan Karakter'
  when 'Yasin dan Tahlil' then 'Keagamaan & Pembinaan Karakter'
  when 'Sholat Berjamaah' then 'Keagamaan & Pembinaan Karakter'
  when 'Peringatan Hari Besar Islam (PHBI)' then 'Keagamaan & Pembinaan Karakter'
  when 'Pramuka' then 'Kepramukaan, Ekstrakurikuler & Kunjungan'
  when 'Orientasi Pramuka' then 'Kepramukaan, Ekstrakurikuler & Kunjungan'
  when 'Ekstrakurikuler' then 'Kepramukaan, Ekstrakurikuler & Kunjungan'
  when 'Study Tour & Kunjungan Edukasi' then 'Kepramukaan, Ekstrakurikuler & Kunjungan'
  when 'Prestasi Siswa' then 'Prestasi, Upacara & Sosial'
  when 'Peringatan Hari Besar Nasional (PHBN)' then 'Prestasi, Upacara & Sosial'
  when 'Kegiatan Sosial' then 'Prestasi, Upacara & Sosial'
  when 'Kegiatan Guru dan Tenaga Kependidikan' then 'Guru, Sarpras & Kemitraan'
  when 'Sarana, Prasarana & Lingkungan Sekolah' then 'Guru, Sarpras & Kemitraan'
  when 'Rapat & Pertemuan Wali Murid' then 'Guru, Sarpras & Kemitraan'
  when 'Kunjungan & Sosialisasi Instansi' then 'Guru, Sarpras & Kemitraan'
  else parent_category
end
where parent_category is null or parent_category = '';

-- ================= 0017_program_evaluation_album_meta.sql =================
-- Perluasan modul program (bidang, PIC, sasaran, target, indikator, anggaran,
-- status pelaksanaan, evaluasi/tindak lanjut, dokumentasi, tahun pelajaran)
-- dan metadata album galeri (lokasi, penanggung jawab, video, tag). Idempotent, non-destruktif.

alter table public.programs add column if not exists field text;
alter table public.programs add column if not exists goal text;
alter table public.programs add column if not exists pic text;
alter table public.programs add column if not exists target_audience text;
alter table public.programs add column if not exists target text;
alter table public.programs add column if not exists indicator text;
alter table public.programs add column if not exists budget text;
alter table public.programs add column if not exists execution_status text;
alter table public.programs add column if not exists evaluation text;
alter table public.programs add column if not exists follow_up text;
alter table public.programs add column if not exists outcome text;
alter table public.programs add column if not exists constraints text;
alter table public.programs add column if not exists documentation_url text;
alter table public.programs add column if not exists academic_year text;

alter table public.gallery_albums add column if not exists location text;
alter table public.gallery_albums add column if not exists pic text;
alter table public.gallery_albums add column if not exists video_url text;
alter table public.gallery_albums add column if not exists tags text;

-- ================= 0018_daftar_ulang.sql =================
-- Formulir daftar ulang siswa aktif (idempotent, non-destruktif).
create table if not exists public.daftar_ulang_submissions (
  id uuid primary key default gen_random_uuid(),
  full_name text,
  nisn text,
  current_class text,
  gender text,
  birth_place text,
  birth_date date,
  address text,
  parent_name text,
  parent_phone text,
  academic_year text,
  documents jsonb default '[]'::jsonb,
  status text default 'menunggu',
  created_at timestamptz default now()
);

alter table public.daftar_ulang_submissions enable row level security;

drop policy if exists "public insert daftar ulang" on public.daftar_ulang_submissions;
create policy "public insert daftar ulang" on public.daftar_ulang_submissions
  for insert with check (true);

drop policy if exists "inbox manage daftar ulang" on public.daftar_ulang_submissions;
create policy "inbox manage daftar ulang" on public.daftar_ulang_submissions
  for all using (public.auth_role() in ('administrator','kepala_sekolah'))
  with check (public.auth_role() in ('administrator','kepala_sekolah'));

-- ================= 0019_registration_categories.sql =================
-- Sistem registrasi terverifikasi + multi-kategori (aditif, non-destruktif).
-- Gunakan tabel existing: profiles, teachers (data induk guru/tendik), students (data induk peserta didik/alumni).

-- Peran alumni pada enum existing.
alter type public.user_role add value if not exists 'alumni';

-- Data induk guru/tendik: NUPTK (satu identitas satu akun).
alter table public.teachers add column if not exists nuptk text;
create unique index if not exists teachers_nuptk_unique on public.teachers (nuptk) where nuptk is not null and nuptk <> '';

-- Data induk peserta didik: status aktif/alumni + tahun lulus.
alter table public.students add column if not exists student_status text default 'aktif';
alter table public.students add column if not exists graduation_year text;
create unique index if not exists students_nisn_unique on public.students (nisn) where nisn is not null and nisn <> '';

-- Profil: hasil registrasi mandiri & verifikasi/persetujuan.
alter table public.profiles add column if not exists whatsapp text;
alter table public.profiles add column if not exists verification_status text default 'disetujui';
alter table public.profiles add column if not exists approval_note text;
alter table public.profiles add column if not exists master_ref_type text;
alter table public.profiles add column if not exists master_ref_id uuid;
alter table public.profiles add column if not exists identity_masked text;
alter table public.profiles add column if not exists registered_group text;
create unique index if not exists profiles_master_unique
  on public.profiles (master_ref_type, master_ref_id)
  where master_ref_type is not null and master_ref_id is not null;

-- Daftar kategori akses yang dapat diberikan administrator.
create table if not exists public.access_categories (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  label text not null,
  description text,
  dashboard_path text not null default '/akun',
  legacy_role text not null default 'viewer',
  sort_order int default 0,
  active boolean default true,
  created_at timestamptz default now()
);

insert into public.access_categories (code, label, description, dashboard_path, legacy_role, sort_order) values
  ('GURU', 'Guru', 'Dashboard guru dan tugas mengajar', '/guru/dashboard', 'guru', 10),
  ('KEPALA_SEKOLAH', 'Kepala Sekolah', 'Dashboard kepala sekolah', '/kepala-sekolah/dashboard', 'kepala_sekolah', 20),
  ('WALI_KELAS', 'Wali Kelas', 'Dashboard wali kelas', '/wali-kelas/dashboard', 'wali_kelas', 30),
  ('WAKASEK', 'Wakil Kepala Sekolah', 'Dashboard wakil kepala sekolah (portal guru)', '/guru/dashboard', 'guru', 40),
  ('KEPALA_TU', 'Kepala Tata Usaha', 'Portal tata usaha (portal guru)', '/guru/dashboard', 'guru', 50),
  ('KEPALA_LAB_KOMPUTER', 'Kepala Laboratorium Komputer', 'Portal laboratorium komputer (portal guru)', '/guru/dashboard', 'guru', 60),
  ('KEPALA_PERPUSTAKAAN', 'Kepala Perpustakaan', 'Portal perpustakaan (portal guru)', '/guru/dashboard', 'guru', 70),
  ('OPERATOR', 'Operator Sekolah', 'Portal operator sekolah (portal guru)', '/guru/dashboard', 'guru', 80),
  ('TENAGA_KEPENDIDIKAN', 'Tenaga Kependidikan', 'Portal tenaga kependidikan (portal guru)', '/guru/dashboard', 'guru', 90),
  ('SISWA', 'Peserta Didik', 'Dashboard peserta didik aktif', '/siswa/dashboard', 'siswa', 100),
  ('ALUMNI', 'Alumni', 'Halaman akun alumni', '/akun', 'alumni', 110)
on conflict (code) do nothing;

-- Relasi satu akun dengan banyak kategori.
create table if not exists public.user_categories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  category_id uuid not null references public.access_categories(id) on delete cascade,
  is_primary boolean default false,
  granted_by uuid references public.profiles(id) on delete set null,
  granted_at timestamptz default now(),
  revoked_at timestamptz,
  created_at timestamptz default now()
);
create unique index if not exists user_categories_active_unique
  on public.user_categories (user_id, category_id) where revoked_at is null;

-- Riwayat verifikasi/persetujuan & perubahan kategori (audit).
create table if not exists public.user_verifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  action text not null,
  status_before text,
  status_after text,
  note text,
  actor_id uuid references public.profiles(id) on delete set null,
  created_at timestamptz default now()
);

create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles(id) on delete set null,
  target_user_id uuid references public.profiles(id) on delete set null,
  action text not null,
  metadata jsonb default '{}'::jsonb,
  created_at timestamptz default now()
);

-- RLS: aktifkan dan beri kebijakan dasar (operasi server-admin memakai service role).
alter table public.access_categories enable row level security;
alter table public.user_categories enable row level security;
alter table public.user_verifications enable row level security;
alter table public.audit_logs enable row level security;

drop policy if exists "categories public read" on public.access_categories;
create policy "categories public read" on public.access_categories
  for select using (active = true);

drop policy if exists "own categories read" on public.user_categories;
create policy "own categories read" on public.user_categories
  for select using (user_id = auth.uid() or public.auth_role() = 'administrator');

drop policy if exists "verifications admin read" on public.user_verifications;
create policy "verifications admin read" on public.user_verifications
  for select using (user_id = auth.uid() or public.auth_role() = 'administrator');

drop policy if exists "audit admin read" on public.audit_logs;
create policy "audit admin read" on public.audit_logs
  for select using (public.auth_role() = 'administrator');

-- ================= 0020_gallery_taxonomy_settings.sql =================
-- Pengaturan taksonomi galeri yang dapat diedit administrator (kategori utama + sub-kategori).
create table if not exists public.gallery_category_settings (
  scope text primary key default 'global',
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz default now()
);

alter table public.gallery_category_settings enable row level security;

drop policy if exists "gallery categories public read" on public.gallery_category_settings;
create policy "gallery categories public read" on public.gallery_category_settings
  for select using (true);

drop policy if exists "gallery categories admin manage" on public.gallery_category_settings;
create policy "gallery categories admin manage" on public.gallery_category_settings
  for all using (public.auth_role() = 'administrator')
  with check (public.auth_role() = 'administrator');

insert into public.gallery_category_settings (scope, data) values (
  'global',
  '{"taxonomy": [
    {"main": "Kesiswaan & Kepemimpinan", "subs": ["MPLS", "LDKS", "Kegiatan OSIS", "Class Meeting & Pentas Seni"]},
    {"main": "Kegiatan Belajar Mengajar (KBM) & Akademik", "subs": ["Pembelajaran di Kelas", "Kokurikuler", "Asesmen", "Ujian & Tryout", "Praktikum & Literasi"]},
    {"main": "Keagamaan & Pembinaan Karakter", "subs": ["Kegiatan Keagamaan", "Yasin dan Tahlil", "Sholat Berjamaah", "Peringatan Hari Besar Islam (PHBI)"]},
    {"main": "Kepramukaan, Ekstrakurikuler & Kunjungan", "subs": ["Pramuka", "Orientasi Pramuka", "Ekstrakurikuler", "Study Tour & Kunjungan Edukasi"]},
    {"main": "Prestasi, Upacara & Sosial", "subs": ["Prestasi Siswa", "Peringatan Hari Besar Nasional (PHBN)", "Kegiatan Sosial"]},
    {"main": "Guru, Sarpras & Kemitraan", "subs": ["Kegiatan Guru dan Tenaga Kependidikan", "Sarana, Prasarana & Lingkungan Sekolah", "Rapat & Pertemuan Wali Murid", "Kunjungan & Sosialisasi Instansi"]}
  ]}'::jsonb
)
on conflict (scope) do nothing;
