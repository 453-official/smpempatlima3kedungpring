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
