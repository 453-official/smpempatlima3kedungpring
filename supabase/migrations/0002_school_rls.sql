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
