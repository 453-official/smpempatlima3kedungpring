import type { NewsArticle } from "@/types";

// DATA SIMULASI PENGEMBANGAN — bukan berita resmi sekolah.
// Administrator dapat mengganti/ menambah berita melalui dashboard.
const now = new Date().toISOString();

export const MOCK_NEWS: NewsArticle[] = [
  {
    id: "news-1",
    slug: "kelas-menjadi-bersih-dan-sehat",
    title: "Gerakan Kelas Bersih dan Sehat Digelar di Seluruh Kelas",
    category: "Kegiatan Sekolah",
    publishedAt: "2025-11-28T08:00:00",
    author: "Tim Redaksi Sekolah (simulasi)",
    summary:
      "Seluruh siswa SMP Empat Lima 3 Kedungpring berpartisipasi dalam kegiatan pembersihan kelas sebagai bagian dari budaya hidup sehat.",
    content:
      "<p>Sebagai bagian dari program kesehatan sekolah, pada hari Jumat pagi digelar kegiatan <strong>Kelas Bersih dan Sehat</strong>. Siswa bersama guru pembimbing membersihkan lantai, membuang sampah ke tempatnya, dan mengatur kembali perabot kelas.</p><p>Kepala Sekolah menekankan pentingnya membudayakan hidup sehat, kedisiplinan, dan tanggung jawab bersama.</p>",
    thumbnail: "/images/classroom.svg",
    images: [{ src: "/images/classroom.svg", caption: "Kegiatan kelas bersih dan sehat (ilustrasi)" }],
    tags: ["kesehatan", "kedisiplinan", "sekolah"],
    status: "published",
    relatedIds: ["news-3"],
    createdAt: now,
    updatedAt: now,
  },
  {
    id: "news-2",
    slug: "persiapan-ujian-akhir-semester",
    title: "Persiapan Ujian Akhir Semester: Jadwal dan Tips Belajar",
    category: "Akademik",
    publishedAt: "2025-11-25T08:00:00",
    author: "Waka Kurikulum (simulasi)",
    summary:
      "Sekolah menginformasikan jadwal Ujian Akhir Semester dan memberikan panduan persiapan belajar bagi siswa.",
    content:
      "<p>Ujian Akhir Semester akan dilaksanakan sesuai kalender akademik. Siswa diimbau mempelajari materi dari awal semester, menyiapkan perlengkapan, dan istirahat cukup.</p><h2>Tips belajar</h2><ul><li>Susun jadwal belajar harian</li><li>Kerjakan latihan soal</li><li>Tanyakan materi yang belum dipahami kepada guru</li></ul>",
    thumbnail: "/images/students.svg",
    images: [],
    tags: ["ujian", "akademik"],
    status: "published",
    relatedIds: ["news-3"],
    createdAt: now,
    updatedAt: now,
  },
  {
    id: "news-3",
    slug: "sholat-berjamaah-dhuha",
    title: "Kegiatan Sholat Berjamaah Dhuha dan Pembiasaan Akhlak",
    category: "Keagamaan",
    publishedAt: "2025-11-22T08:00:00",
    author: "Pembina Kesiswaan (simulasi)",
    summary:
      "Siswa menunaikan sholat Dhuha berjamaah dan dibimbing memperdalam nilai akhlak islami.",
    content:
      "<p>Setiap hari Senin dan Kamis, seluruh siswa menunaikan sholat Dhuha berjamaah di mushola sekolah, diikuti pembinaan akhlak dan pembacaan ayat pilihan.</p>",
    thumbnail: "/images/mosque.svg",
    images: [{ src: "/images/mosque.svg", caption: "Sholat berjamaah (ilustrasi)" }],
    tags: ["keagamaan", "akhlak"],
    status: "published",
    relatedIds: ["news-1"],
    createdAt: now,
    updatedAt: now,
  },
  {
    id: "news-4",
    slug: "pelatihan-guru-kurikulum-merdeka",
    title: "Pelatihan Guru Kurikulum Merdeka dan Penilaian PAK 2025",
    category: "Kegiatan Guru",
    publishedAt: "2025-11-18T08:00:00",
    author: "Waka Kurikulum (simulasi)",
    summary:
      "Guru mengikuti pelatihan implementasi Kurikulum Merdeka dan sistem penilaian terbaru.",
    content:
      "<p>Guru SMP Empat Lima 3 Kedungpring mengikuti pelatihan untuk memperdalam pemahaman Kurikulum Merdeka, proyek P5, dan sistem penilaian. Pelatihan ini mendukung peningkatan kualitas pembelajaran di kelas.</p>",
    thumbnail: "/images/classroom.svg",
    images: [],
    tags: ["guru", "kurikulum merdeka"],
    status: "published",
    relatedIds: [],
    createdAt: now,
    updatedAt: now,
  },
  {
    id: "news-5",
    slug: "siswa-juara-lomba-pramuka",
    title: "Siswa Raih Prestasi pada Kejuaraan Pramuka Tingkat Kabupaten",
    category: "Prestasi",
    publishedAt: "2025-11-15T08:00:00",
    author: "Pembina Pramuka (simulasi)",
    summary:
      "Perwakilan Pramuka sekolah meraih prestasi pada kejuaraan tingkat kabupaten (data contoh).",
    content:
      "<p>Tim Pramuka SMP Empat Lima 3 Kedungpring mewakili sekolah pada kejuaraan tingkat kabupaten dan meraih prestasi. <em>Catatan: ini adalah konten contoh; prestasi resmi dikelola melalui dashboard.</em></p>",
    thumbnail: "/images/students.svg",
    images: [],
    tags: ["pramuka", "prestasi"],
    status: "published",
    relatedIds: [],
    createdAt: now,
    updatedAt: now,
  },
  {
    id: "news-6",
    slug: "yasin-tahlil-akhir-tahun",
    title: "Yasin dan Tahlil Akhir Tahun Bersama Warga Sekolah",
    category: "Keagamaan",
    publishedAt: "2025-12-01T08:00:00",
    author: "Pembina Keagamaan (simulasi)",
    summary:
      "Kegiatan Yasin dan Tahlil akhir tahun digelar bersama siswa, guru, dan tenaga kependidikan.",
    content:
      "<p>Seluruh warga sekolah mengikuti kegiatan Yasin dan Tahlil akhir tahun di mushola sekolah sebagai bentuk penghormatan dan permohonan ampunan.</p>",
    thumbnail: "/images/mosque.svg",
    images: [{ src: "/images/mosque.svg", caption: "Yasin dan Tahlil (ilustrasi)" }],
    tags: ["yasin", "tahlil", "keagamaan"],
    status: "published",
    relatedIds: ["news-3"],
    createdAt: now,
    updatedAt: now,
  },
  // Contoh data draft & terjadwal untuk simulasi dashboard (tidak tampil di halaman publik)
  {
    id: "news-draft",
    slug: "draft-agenda-akhir-tahun",
    title: "[DRAFT] Agenda Akhir Tahun Sekolah",
    category: "Pengumuman",
    publishedAt: "",
    author: "Admin (simulasi)",
    summary: "Contoh artikel draft untuk pengujian dashboard.",
    content: "<p>Konten draft.</p>",
    thumbnail: "/images/school-building.svg",
    images: [],
    tags: [],
    status: "draft",
    relatedIds: [],
    createdAt: now,
    updatedAt: now,
  },
  {
    id: "news-scheduled",
    slug: "terjadwal-ppdb",
    title: "[TERJADWAL] Pembukaan PPDB Tahun Ajaran Baru",
    category: "PPDB",
    publishedAt: "",
    scheduledAt: "2026-01-05T08:00:00",
    author: "Admin (simulasi)",
    summary: "Contoh artikel terjadwal untuk pengujian dashboard.",
    content: "<p>Konten terjadwal.</p>",
    thumbnail: "/images/school-building.svg",
    images: [],
    tags: ["ppdb"],
    status: "scheduled",
    relatedIds: [],
    createdAt: now,
    updatedAt: now,
  },
];

export const PUBLISHED_NEWS = MOCK_NEWS.filter((n) => n.status === "published");
export const NEWS_CATEGORY_COUNTS = PUBLISHED_NEWS.reduce<Record<string, number>>((acc, n) => {
  acc[n.category] = (acc[n.category] ?? 0) + 1;
  return acc;
}, {});
