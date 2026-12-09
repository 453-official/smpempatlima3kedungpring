import type { LucideIcon } from "lucide-react";
import {
  LayoutDashboard, School, MessageSquareQuote, Newspaper, Image, Video, Layers, Trophy, Megaphone,
  GraduationCap, Users, BarChart3, CalendarDays, Clock, ClipboardList, ClipboardCheck, Mail, CalendarRange, LayoutGrid, Backpack, RefreshCw, Share2, Menu, Settings2, Search, SlidersHorizontal, Upload, UserCheck, UserCog, Network, Tags, Link2, Globe2,
} from "lucide-react";

export interface AdminNavItem {
  label: string;
  href: string;
  icon: LucideIcon;
}

export const ADMIN_NAV: AdminNavItem[] = [
  { label: "Dashboard utama", href: "/admin", icon: LayoutDashboard },
  { label: "Profil sekolah", href: "/admin/profil", icon: School },
  { label: "Sambutan kepala sekolah", href: "/admin/sambutan", icon: MessageSquareQuote },
  { label: "Struktur organisasi", href: "/admin/struktur-organisasi", icon: Network },
  { label: "Berita & artikel", href: "/admin/berita", icon: Newspaper },
  { label: "Galeri foto", href: "/admin/galeri", icon: Image },
  { label: "Galeri video", href: "/admin/video", icon: Video },
  { label: "Album kegiatan", href: "/admin/album", icon: Layers },
  { label: "Prestasi", href: "/admin/prestasi", icon: Trophy },
  { label: "Pengumuman", href: "/admin/pengumuman", icon: Megaphone },
  { label: "Program sekolah", href: "/admin/program", icon: GraduationCap },
  { label: "Data guru", href: "/admin/guru", icon: Users },
  { label: "Penugasan guru ke kelas", href: "/admin/penugasan-guru", icon: Link2 },
  { label: "Tahun ajaran", href: "/admin/tahun-ajaran", icon: CalendarRange },
  { label: "Kelas & rombel", href: "/admin/kelas", icon: LayoutGrid },
  { label: "Data siswa", href: "/admin/siswa", icon: Backpack },
  { label: "Statistik sekolah", href: "/admin/statistik", icon: BarChart3 },
  { label: "Kalender kegiatan", href: "/admin/kalender", icon: CalendarDays },
  { label: "Jadwal pelajaran", href: "/admin/jadwal", icon: Clock },
  { label: "PPDB", href: "/admin/ppdb", icon: ClipboardList },
  { label: "Pendaftar PPDB", href: "/admin/pendaftar", icon: ClipboardCheck },
  { label: "Daftar ulang siswa", href: "/admin/daftar-ulang", icon: RefreshCw },
  { label: "Pesan kontak", href: "/admin/pesan", icon: Mail },
  { label: "Media sosial", href: "/admin/media-sosial", icon: Share2 },
  { label: "Aplikasi Terhubung (SSO)", href: "/admin/aplikasi-terhubung", icon: Globe2 },
  { label: "Menu navigasi", href: "/admin/menu", icon: Menu },
  { label: "Pengaturan homepage", href: "/admin/homepage", icon: SlidersHorizontal },
  { label: "Pengaturan SEO", href: "/admin/seo", icon: Search },
  { label: "Pengaturan website", href: "/admin/pengaturan", icon: Settings2 },
  { label: "Manajemen pengguna", href: "/admin/pengguna", icon: UserCog },
  { label: "Verifikasi akun", href: "/admin/verifikasi-akun", icon: UserCheck },
  { label: "Kategori akun", href: "/admin/kategori-akun", icon: Tags },
  { label: "Impor data calon pengguna", href: "/admin/impor-data", icon: Upload },
];
