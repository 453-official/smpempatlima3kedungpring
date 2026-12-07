-- Baca berkas bucket privat `documents` (lampiran PPDB/daftar ulang baru)
-- hanya untuk peran admin yang berhak melihat pendaftar. Tulis tetap lewat
-- service-role di server (API PPDB/daftar ulang) dan policy admin-write 0003.

drop policy if exists "admin read documents bucket" on storage.objects;
create policy "admin read documents bucket" on storage.objects
  for select
  using (
    bucket_id = 'documents'
    and (select auth_role()) in ('administrator', 'admin_pengelola', 'kepala_sekolah')
  );
