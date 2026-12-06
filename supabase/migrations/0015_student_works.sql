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
