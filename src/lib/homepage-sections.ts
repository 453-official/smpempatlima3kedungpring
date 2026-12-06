/** Daftar seksi beranda yang dapat ditampilkan/disembunyikan administrator. Urut sesuai halaman publik. */
export interface HomepageSectionMeta { key: string; label: string; hint?: string }

export const HOMEPAGE_SECTIONS: HomepageSectionMeta[] = [
  { key: "showWelcome", label: "Sambutan kepala sekolah" },
  { key: "showAbout", label: "Profil singkat" },
  { key: "showStats", label: "Statistik & infografis" },
  { key: "showRapor", label: "Rapor pendidikan" },
  { key: "showPrograms", label: "Program unggulan" },
  { key: "showNews", label: "Berita terbaru" },
  { key: "showGallery", label: "Galeri kegiatan" },
  { key: "showAchievements", label: "Prestasi" },
  { key: "showAnnouncements", label: "Pengumuman" },
  { key: "showCalendar", label: "Kalender kegiatan (di dalam pengumuman)" },
  { key: "showTimeline", label: "Timeline perkembangan" },
  { key: "showSocial", label: "Media sosial" },
  { key: "showMap", label: "Lokasi / peta" },
];
