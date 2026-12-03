import type {
  Achievement,
  Announcement,
  CalendarEvent,
  Facility,
  GalleryAlbum,
  GalleryPhoto,
  GalleryVideo,
  SchoolProgram,
  SchoolStat,
  SocialPlatformInfo,
  SocialPost,
  Teacher,
} from "@/types";

const now = new Date().toISOString();
const base = { createdAt: now, updatedAt: now, status: "published" as const };

// ============ GALERI ============
export const MOCK_ALBUMS: GalleryAlbum[] = [
  { id: "alb-1", slug: "kbm-semester-ganjil", title: "Kegiatan Belajar Mengajar Semester Ganjil", category: "Kegiatan Belajar Mengajar", academicYear: "2025/2026", cover: "/images/classroom.svg", description: "Dokumentasi kegiatan pembelajaran di kelas (contoh).", date: "2025-10-15", featured: true, ...base },
  { id: "alb-2", slug: "sholat-berjamaah", title: "Sholat Berjamaah", category: "Sholat Berjamaah", academicYear: "2025/2026", cover: "/images/mosque.svg", description: "Dokumentasi sholat berjamaah siswa (contoh).", date: "2025-11-01", ...base },
  { id: "alb-3", slug: "yasin-tahlil", title: "Yasin dan Tahlil", category: "Yasin dan Tahlil", academicYear: "2025/2026", cover: "/images/mosque.svg", description: "Kegiatan Yasin dan Tahlil bersama warga sekolah (contoh).", date: "2025-12-01", ...base },
  { id: "alb-4", slug: "pramuka", title: "Pramuka", category: "Pramuka", academicYear: "2025/2026", cover: "/images/students.svg", description: "Kegiatan kepanduan siswa (contoh).", date: "2025-11-10", ...base },
  { id: "alb-5", slug: "ekstrakurikuler", title: "Ekstrakurikuler", category: "Ekstrakurikuler", academicYear: "2025/2026", cover: "/images/sports.svg", description: "Kegiatan ekstrakurikuler siswa (contoh).", date: "2025-11-12", ...base },
  { id: "alb-6", slug: "hari-besar-islam", title: "Peringatan Hari Besar Islam", category: "Peringatan Hari Besar Islam", academicYear: "2025/2026", cover: "/images/mosque.svg", description: "Peringatan hari besar Islam bersama warga sekolah (contoh).", date: "2025-09-16", ...base },
  { id: "alb-7", slug: "hari-besar-nasional", title: "Peringatan Hari Besar Nasional", category: "Peringatan Hari Besar Nasional", academicYear: "2025/2026", cover: "/images/school-building.svg", description: "Peringatan hari besar nasional di sekolah (contoh).", date: "2025-08-17", ...base },
  { id: "alb-8", slug: "kegiatan-sosial", title: "Kegiatan Sosial", category: "Kegiatan Sosial", academicYear: "2025/2026", cover: "/images/students.svg", description: "Kegiatan sosial dan pengabdian masyarakat (contoh).", date: "2025-10-20", ...base },
];

const photoSeeds: { category: string; caption: string; album: string; src: string }[] = [
  { category: "Kegiatan Belajar Mengajar", caption: "Pembelajaran di kelas (contoh)", album: "alb-1", src: "/images/classroom.svg" },
  { category: "Kegiatan Belajar Mengajar", caption: "Diskusi kelompok (contoh)", album: "alb-1", src: "/images/students.svg" },
  { category: "Sholat Berjamaah", caption: "Sholat Dhuha berjamaah (contoh)", album: "alb-2", src: "/images/mosque.svg" },
  { category: "Yasin dan Tahlil", caption: "Yasin dan Tahlil (contoh)", album: "alb-3", src: "/images/mosque.svg" },
  { category: "Pramuka", caption: "Kegiatan Pramuka (contoh)", album: "alb-4", src: "/images/students.svg" },
  { category: "Ekstrakurikuler", caption: "Ekstrakurikuler olahraga (contoh)", album: "alb-5", src: "/images/sports.svg" },
  { category: "Peringatan Hari Besar Islam", caption: "Peringatan Hari Besar Islam (contoh)", album: "alb-6", src: "/images/mosque.svg" },
  { category: "Peringatan Hari Besar Nasional", caption: "Upacara bendera (contoh)", album: "alb-7", src: "/images/school-building.svg" },
  { category: "Kegiatan Sosial", caption: "Kegiatan sosial (contoh)", album: "alb-8", src: "/images/students.svg" },
  { category: "Kegiatan Guru dan Tenaga Kependidikan", caption: "Guru dan tenaga kependidikan (contoh)", album: "alb-1", src: "/images/profile.svg" },
  { category: "Prestasi Siswa", caption: "Prestasi siswa (contoh)", album: "alb-5", src: "/images/achievement.svg" },
  { category: "Kokurikuler", caption: "Kegiatan kokurikuler (contoh)", album: "alb-4", src: "/images/classroom.svg" },
];

export const MOCK_PHOTOS: GalleryPhoto[] = photoSeeds.map((p, i) => ({
  id: `photo-${i + 1}`,
  src: p.src,
  caption: p.caption,
  category: p.category,
  academicYear: i % 3 === 0 ? "2024/2025" : "2025/2026",
  albumId: p.album,
  date: `2025-${String((i % 12) + 1).padStart(2, "0")}-15`,
  featured: i < 4,
  order: i + 1,
  ...base,
}));

export const MOCK_VIDEOS: GalleryVideo[] = [
  { id: "vid-1", title: "Profil Singkat SMP Empat Lima 3 Kedungpring (Contoh)", description: "Video profil sekolah (konten contoh).", category: "Kegiatan Belajar Mengajar", academicYear: "2025/2026", type: "youtube", url: "", thumbnail: "/images/school-building.svg", date: "2025-11-01", order: 1, ...base },
  { id: "vid-2", title: "Kegiatan Pramuka (Contoh)", description: "Dokumentasi kegiatan Pramuka (konten contoh).", category: "Pramuka", academicYear: "2025/2026", type: "tiktok", url: "", thumbnail: "/images/students.svg", date: "2025-11-05", order: 2, ...base },
];

// ============ PRESTASI ============
export const MOCK_ACHIEVEMENTS: Achievement[] = [
  { id: "ach-1", slug: "contoh-prestasi-akademik", title: "[CONTOH] Prestasi Akademik Tingkat Kabupaten", category: "Prestasi Akademik", studentName: "Nama Siswa (contoh)", level: "Tingkat Kabupaten", date: "2025-10-10", description: "Contoh data prestasi untuk pengembangan; prestasi resmi dikelola administrator.", photo: "/images/achievement.svg", academicYear: "2025/2026", ...base },
  { id: "ach-2", slug: "contoh-prestasi-olahraga", title: "[CONTOH] Prestasi Olahraga", category: "Prestasi Olahraga", studentName: "Tim Siswa (contoh)", level: "Tingkat Kecamatan", date: "2025-11-02", description: "Contoh data prestasi untuk pengembangan.", photo: "/images/sports.svg", academicYear: "2025/2026", ...base },
];

// ============ PENGUMUMAN ============
export const MOCK_ANNOUNCEMENTS: Announcement[] = [
  { id: "ann-1", title: "[CONTOH] Jadwal Ujian Akhir Semester", type: "Informasi Ujian", content: "Contoh pengumuman jadwal ujian. Administrator dapat mengganti isi dan masa berlaku.", priority: true, startsAt: "2025-12-01", endsAt: "2025-12-20", publishedAt: "2025-11-25", status: "published", createdAt: now, updatedAt: now },
  { id: "ann-2", title: "[CONTOH] Informasi PPDB Tahun Ajaran Baru", type: "Informasi PPDB", content: "Contoh pengumuman PPDB. Tautan dan jadwal resmi diisi administrator.", priority: false, startsAt: "2026-01-01", endsAt: "2026-02-28", publishedAt: "2025-12-01", status: "published", createdAt: now, updatedAt: now },
  { id: "ann-3", title: "[CONTOH] Pengumuman Libur Akhir Tahun", type: "Informasi Libur", content: "Contoh pengumuman libur. Tanggal resmi diisi administrator.", priority: false, startsAt: "2025-12-20", endsAt: "2026-01-05", publishedAt: "2025-11-28", status: "published", createdAt: now, updatedAt: now },
];

// ============ PROGRAM ============
export const MOCK_PROGRAMS: SchoolProgram[] = [
  { id: "prog-1", slug: "kbm", title: "Kegiatan Belajar Mengajar", category: "Intrakurikuler", summary: "Pembelajaran inti sesuai kurikulum.", content: "Pembelajaran intrakurikuler mencakup seluruh mata pelajaran wajib pada Kurikulum Merdeka dengan pendekatan aktif dan kontekstual.", schedule: "Senin–Jumat", ...base },
  { id: "prog-2", slug: "p5", title: "Projek Penguatan Profil Pelajar Pancasila (P5)", category: "Kokurikuler", summary: "Projek penguatan profil pelajar Pancasila.", content: "Kokurikuler melalui projek P5 menumbuhkan karakter, keimanan, kreativitas, gotong royong, dan kewirausahaan.", schedule: "Terintegrasi", ...base },
  { id: "prog-3", slug: "pramuka", title: "Pramuka", category: "Ekstrakurikuler", summary: "Kepanduan dan karakter.", content: "Ekstrakurikuler Pramuka membentuk kedisiplinan, kepemimpinan, dan jiwa sosial.", schedule: "Mingguan", ...base },
  { id: "prog-4", slug: "tahsin-tahfidz", title: "Tahsin dan Tahfidz Al-Qur'an", category: "Kegiatan Keagamaan", summary: "Pembinaan bacaan dan hafalan Al-Qur'an.", content: "Kegiatan keagamaan meliputi sholat berjamaah, Yasin dan Tahlil, dan pembinaan Tahsin/Tahfidz.", schedule: "Mingguan", ...base },
  { id: "prog-5", slug: "karakter", title: "Pembinaan Karakter", category: "Pembinaan Karakter", summary: "Pembentukan akhlak dan karakter.", content: "Program pembinaan karakter mencakup disiplin, jujur, santun, dan tanggung jawab.", ...base },
  { id: "prog-6", slug: "kewirausahaan", title: "PKL & Kewirausahaan", category: "Kegiatan Sosial", summary: "Pengabdian dan kewirausahaan.", content: "Kegiatan sosial dan kewirausahaan sederhana untuk menumbuhkan rasa kepedulian dan kreativitas.", ...base },
  { id: "prog-7", slug: "uks", title: "UKS & Program Kesehatan Sekolah", category: "Program Kesehatan Sekolah", summary: "UKS dan hidup sehat.", content: "Program kesehatan sekolah: UKS, penyehatan lingkungan, gizi, dan kegiatan olahraga.", schedule: "Mingguan", ...base },
];

// ============ GURU & STAF ============
// Guru & Tenaga Kependidikan — nama resmi dari dokumen KOSP TP2026/2027.
// Nama guru pengajar tambahan diisi administrator melalui dashboard.
export const MOCK_TEACHERS: Teacher[] = [
  { id: "t-0", name: "Drs. H. SAFIUDDIN", role: "Kepala Sekolah", photo: "/images/profile.svg" },
  { id: "t-1", name: "Subandi, S.Pd.", role: "Guru / Tim Pengembang Kurikulum", photo: "/images/profile.svg" },
  { id: "t-2", name: "M. Khasan Bisri, S.Kom.", role: "Guru / Tim Pengembang Kurikulum · Koordinator Ekstra Jumat", photo: "/images/profile.svg" },
  { id: "t-3", name: "Umi Mahmudatun Nisa, S.Pd.", role: "Guru / Tim Pengembang Kurikulum · Tataboga", photo: "/images/profile.svg" },
  { id: "t-4", name: "Nur Syamsiyah, S.Pd.", role: "Guru / Tim Pengembang Kurikulum", photo: "/images/profile.svg" },
  { id: "t-5", name: "M. Ihsan Noviby Shole", role: "Penata Letak KOSP", photo: "/images/profile.svg" },
  { id: "t-6", name: "Achmad Alwi Masyhuri, S.Pd.", role: "Guru · Pembina Pramuka & Ngaji", photo: "/images/profile.svg" },
  { id: "t-7", name: "Tanfidzul Fadhilah Zahid", role: "Guru · Pembina Ngaji (BTQ)", photo: "/images/profile.svg" },
  { id: "t-8", name: "Nur Kholifatun Nisa, S.Pd.", role: "Guru · Pembina Rebana", photo: "/images/profile.svg" },
  { id: "t-9", name: "Ahmad Rofiq Wijaya, S.Pd.", role: "Guru · Pembina Drumband", photo: "/images/profile.svg" },
  { id: "t-10", name: "Dra. Hj. Nihayah Amanati", role: "Guru · Pembina Menjahit", photo: "/images/profile.svg" },
  { id: "t-11", name: "Chintiya Devi S.Pd.", role: "Ketua Komite Sekolah", photo: "/images/profile.svg" },
];

// ============ FASILITAS ============
export const MOCK_FACILITIES: Facility[] = [
  { id: "f-1", name: "Ruang Kelas", description: "Ruang kelas nyaman dengan ventilasi baik.", category: "Akademik", photo: "/images/classroom.svg" },
  { id: "f-2", name: "Perpustakaan", description: "Koleksi buku dan area baca.", category: "Akademik", photo: "/images/library.svg" },
  { id: "f-3", name: "Laboratorium IPA", description: "Praktikum sains.", category: "Akademik", photo: "/images/lab.svg" },
  { id: "f-4", name: "Laboratorium Komputer", description: "Pembelajaran TIK.", category: "Akademik", photo: "/images/lab.svg" },
  { id: "f-5", name: "Mushola", description: "Tempat ibadah siswa.", category: "Keagamaan", photo: "/images/mosque.svg" },
  { id: "f-6", name: "Lapangan Olahraga", description: "Olahraga dan upacara.", category: "Olahraga", photo: "/images/sports.svg" },
  { id: "f-7", name: "UKS", description: "Unit kesehatan sekolah.", category: "Kesehatan", photo: "/images/profile.svg" },
  { id: "f-8", name: "Kantin Sekolah", description: "Kantin bersih dan aman.", category: "Umum", photo: "/images/school-building.svg" },
];

// ============ KALENDER ============
export const MOCK_EVENTS: CalendarEvent[] = [
  { id: "ev-1", title: "[CONTOH] Hari Kemerdekaan RI", date: "2025-08-17", category: "Hari Besar Nasional", color: "#f59e42" },
  { id: "ev-2", title: "[CONTOH] Ujian Akhir Semester", date: "2025-12-08", endDate: "2025-12-13", category: "Akademik", color: "#1e4fd6" },
  { id: "ev-3", title: "[CONTOH] Yasin & Tahlil Akhir Tahun", date: "2025-12-20", category: "Keagamaan", color: "#10b981" },
  { id: "ev-4", title: "[CONTOH] Libur Semester", date: "2025-12-22", endDate: "2026-01-04", category: "Libur", color: "#64748b" },
];

// ============ STATISTIK (data contoh/simulasi — bukan data resmi) ============
export const MOCK_STATS: SchoolStat[] = [
  { id: "s-1", label: "Peserta Didik", value: 0, isOfficial: false, note: "Angka contoh; isi data resmi via dashboard", category: "Peserta Didik" },
  { id: "s-2", label: "Guru Tetap Yayasan (GTY)", value: 0, isOfficial: false, note: "Angka resmi diisi via dashboard", category: "GTY" },
  { id: "s-3", label: "Rombongan Belajar", value: 0, isOfficial: false, note: "Angka contoh; isi data resmi via dashboard", category: "Rombel" },
  { id: "s-4", label: "Prestasi", value: 0, isOfficial: false, note: "Angka contoh; isi data resmi via dashboard", category: "Prestasi" },
];

// ============ MEDIA SOSIAL ============
export const MOCK_SOCIAL_ACCOUNTS: SocialPlatformInfo[] = [
  { id: "soc-1", platform: "facebook", label: "Facebook", url: null, username: null, enabled: true, order: 1, showFeed: true, connectionStatus: "belum_dikonfigurasi" },
  { id: "soc-2", platform: "instagram", label: "Instagram", url: null, username: null, enabled: true, order: 2, showFeed: true, connectionStatus: "belum_dikonfigurasi" },
  { id: "soc-3", platform: "youtube", label: "YouTube", url: null, username: null, enabled: true, order: 3, showFeed: true, connectionStatus: "belum_dikonfigurasi" },
  { id: "soc-4", platform: "tiktok", label: "TikTok", url: null, username: null, enabled: true, order: 4, showFeed: true, connectionStatus: "belum_dikonfigurasi" },
  { id: "soc-5", platform: "whatsapp", label: "WhatsApp", url: null, username: null, enabled: true, order: 5, showFeed: false, connectionStatus: "belum_dikonfigurasi" },
];

// Konten media sosial SIMULASI (jelas ditandai), bukan postingan asli akun sekolah.
export const MOCK_SOCIAL_POSTS: SocialPost[] = [
  { id: "sp-1", platform: "instagram", author: "@smpempatlima3 (simulasi)", caption: "[SIMULASI] Kegiatan belajar mengajar hari ini. Akun resmi diisi administrator.", thumbnail: "/images/classroom.svg", url: "#", publishedAt: "2025-11-28T10:00:00", type: "image", isSimulation: true },
  { id: "sp-2", platform: "facebook", author: "SMP Empat Lima 3 Kedungpring (simulasi)", caption: "[SIMULASI] Sholat berjamaah Dhuha. Akun resmi diisi administrator.", thumbnail: "/images/mosque.svg", url: "#", publishedAt: "2025-11-27T07:30:00", type: "image", isSimulation: true },
  { id: "sp-3", platform: "youtube", author: "SMP Empat Lima 3 Kedungpring (simulasi)", caption: "[SIMULASI] Profil sekolah. Akun resmi diisi administrator.", thumbnail: "/images/school-building.svg", url: "#", publishedAt: "2025-11-20T09:00:00", type: "video", isSimulation: true },
  { id: "sp-4", platform: "tiktok", author: "@smp453 (simulasi)", caption: "[SIMULASI] Video pendek kegiatan Pramuka. Akun resmi diisi administrator.", thumbnail: "/images/students.svg", url: "#", publishedAt: "2025-11-18T12:00:00", type: "video", isSimulation: true },
  { id: "sp-5", platform: "instagram", author: "@smpempatlima3 (simulasi)", caption: "[SIMULASI] Kegiatan ekstrakurikuler. Akun resmi diisi administrator.", thumbnail: "/images/sports.svg", url: "#", publishedAt: "2025-11-15T14:00:00", type: "image", isSimulation: true },
  { id: "sp-6", platform: "facebook", author: "SMP Empat Lima 3 Kedungpring (simulasi)", caption: "[SIMULASI] Yasin dan Tahlil. Akun resmi diisi administrator.", thumbnail: "/images/mosque.svg", url: "#", publishedAt: "2025-11-10T18:00:00", type: "image", isSimulation: true },
];
