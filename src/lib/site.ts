export const SITE = {
  name: "SMP EMPAT LIMA 3 KEDUNGPRING",
  shortName: "SMP453 Kedungpring",
  tagline: "Berlandaskan Nilai Religius, Berprestasi, Hidup Sehat & Kompetitif",
  foundation: "Yayasan Pendidikan dan Sosial Al-Ma’arif Nurul Huda Majenang",
  principal: "Drs. H. SAFIUDDIN",
  principalTitle: "Kepala Sekolah",
  visi:
    "Menjadi sekolah berlandaskan nilai religius, berprestasi dalam akademik dan non-akademik, serta membudayakan hidup sehat dan kompetitif.",
  npsnPlaceholder: "NPSN: 20549008",
  address: {
    street: "Jl. Raya Waduk Gondang",
    kelurahan: "Majenang", // Desa Majenang
    kecamatan: "Kedungpring",
    kota: "Lamongan",
    provinsi: "Jawa Timur",
    negara: "Indonesia",
    postalCode: "62272",
  },
  // Kontak resmi (WhatsApp/telepon/email) belum dikonfirmasi — placeholder, tidak mengarang data.
  contact: {
    whatsapp: null as string | null, // format 62xxxxxxxxxx
    phone: null as string | null,
    email: null as string | null,
    note: "Nomor WhatsApp, telepon, dan email resmi belum diisi administrator.",
  },
  // Akun media sosial resmi belum dikonfirmasi — placeholder, tidak mengarang akun.
  social: {
    facebook: null as string | null,
    instagram: null as string | null,
    youtube: null as string | null,
    tiktok: null as string | null,
    whatsapp: null as string | null,
  },
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  description:
    "Website resmi SMP Empat Lima 3 Kedungpring, Lamongan Jawa Timur. Pusat informasi akademik, berita, galeri kegiatan, prestasi, PPDB, dan media komunikasi sekolah di bawah Yayasan Pendidikan dan Sosial Al-Ma'arif Nurul Huda Majenang.",
  levels: ["Kelas VII", "Kelas VIII", "Kelas IX"],
};

export const NAV_ITEMS = [
  { label: "Beranda", href: "/" },
  {
    label: "Profil",
    href: "/profil",
    children: [
      { label: "Sejarah Sekolah", href: "/profil/sejarah" },
      { label: "Identitas Sekolah", href: "/profil/identitas" },
      { label: "Visi dan Misi", href: "/profil/visi-misi" },
      { label: "Tujuan Pendidikan", href: "/profil/tujuan-pendidikan" },
      { label: "Sambutan Kepala Sekolah", href: "/profil/sambutan-kepala-sekolah" },
      { label: "Struktur Organisasi", href: "/profil/struktur-organisasi" },
      { label: "Guru Tetap Yayasan (GTY)", href: "/profil/guru" },
      { label: "Fasilitas Sekolah", href: "/profil/fasilitas" },
    ],
  },
  {
    label: "Akademik",
    href: "/akademik",
    children: [
      { label: "Kurikulum", href: "/akademik/kurikulum" },
      { label: "Kegiatan Pembelajaran", href: "/akademik/kegiatan-pembelajaran" },
      { label: "Literasi & Numerasi", href: "/akademik/literasi-numerasi" },
      { label: "Kalender Akademik", href: "/akademik/kalender-akademik" },
      { label: "Informasi Ujian", href: "/akademik/ujian" },
      { label: "Kegiatan Akademik", href: "/akademik/kegiatan-akademik" },
    ],
  },
  {
    label: "Program",
    href: "/program",
    children: [
      { label: "Intrakurikuler", href: "/program/intrakurikuler" },
      { label: "Kokurikuler", href: "/program/kokurikuler" },
      { label: "Ekstrakurikuler", href: "/program/ekstrakurikuler" },
      { label: "Kegiatan Keagamaan", href: "/program/keagamaan" },
      { label: "Pembinaan Karakter", href: "/program/pembinaan-karakter" },
      { label: "Kegiatan Sosial", href: "/program/kegiatan-sosial" },
      { label: "Program Kesehatan Sekolah", href: "/program/kesehatan-sekolah" },
    ],
  },
  { label: "Berita", href: "/berita" },
  { label: "Galeri", href: "/galeri" },
  { label: "Prestasi", href: "/prestasi" },
  { label: "Pengumuman", href: "/pengumuman" },
  { label: "PPDB", href: "/ppdb" },
  { label: "Kontak", href: "/kontak" },
];

export const GALLERY_CATEGORIES = [
  "Kegiatan Belajar Mengajar",
  "Kegiatan Keagamaan",
  "Yasin dan Tahlil",
  "Sholat Berjamaah",
  "Pramuka",
  "Kokurikuler",
  "Ekstrakurikuler",
  "Peringatan Hari Besar Islam",
  "Peringatan Hari Besar Nasional",
  "Kegiatan Sosial",
  "Prestasi Siswa",
  "Kegiatan Guru dan Tenaga Kependidikan",
];

export const NEWS_CATEGORIES = [
  "Akademik",
  "Kegiatan Sekolah",
  "Prestasi",
  "Keagamaan",
  "PPDB",
  "Pengumuman",
  "Kegiatan Guru",
];

export const ACHIEVEMENT_CATEGORIES = [
  "Prestasi Akademik",
  "Prestasi Olahraga",
  "Prestasi Seni",
  "Prestasi Keagamaan",
  "Prestasi Ekstrakurikuler",
  "Prestasi Sekolah",
];

export const ANNOUNCEMENT_TYPES = [
  "Pengumuman Umum",
  "Informasi Ujian",
  "Jadwal Kegiatan",
  "Informasi PPDB",
  "Informasi Libur",
  "Informasi Penting",
];
