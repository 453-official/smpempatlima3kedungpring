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
