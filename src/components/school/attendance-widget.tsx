import Link from "next/link";
import { ArrowUpRight, CalendarCheck2, Clock3, UserCheck, Users } from "lucide-react";
import { createClient } from "@supabase/supabase-js";
import { Container } from "@/components/school/common";

export const E_PRESENSI_URL = "https://453-official.github.io/E-PRESENSI/";

interface AttendanceStats {
  active_students: number;
  present_today: number;
  late_today: number;
  absent_today: number;
  generated_at: string;
}

/**
 * Statistik kehadiran hari ini dari E-PRESENSI (view publik public_dashboard_stats).
 * Server component: gagal/ kosong berarti tidak tampil sama sekali.
 */
export async function AttendanceWidget() {
  // Widget membaca proyek E-PRESENSI (view public_dashboard_stats ada di sana),
  // bukan proyek Supabase website ini. Env khusus menimpa bawaan bila diatur di hosting.
  const epresensiUrl = process.env.NEXT_PUBLIC_EPRESENSI_SUPABASE_URL ?? "https://przyzadovuauxyzotrpn.supabase.co";
  const epresensiKey =
    process.env.NEXT_PUBLIC_EPRESENSI_ANON_KEY ?? "sb_publishable_a-DXo0y0rbwELHxwnhBdpg_dbAdyX18";
  if (!epresensiUrl || !epresensiKey) return null;

  let stats: AttendanceStats | null = null;
  try {
    const sb = createClient(epresensiUrl, epresensiKey, {
      auth: { persistSession: false, autoRefreshToken: false }
    });
    const { data, error } = await sb.from("public_dashboard_stats").select("*").maybeSingle();
    if (!error && data) stats = data as AttendanceStats;
  } catch {
    return null;
  }
  if (!stats) return null;

  const cards = [
    { label: "Siswa Aktif", value: stats.active_students, icon: Users },
    { label: "Hadir Hari Ini", value: stats.present_today, icon: CalendarCheck2 },
    { label: "Terlambat", value: stats.late_today, icon: Clock3 },
    { label: "Tidak Hadir", value: stats.absent_today, icon: UserCheck }
  ];
  const totalToday = stats.present_today + stats.late_today + stats.absent_today;

  return (
    <section className="bg-white py-10">
      <Container>
        <div className="rounded-3xl bg-navy-deep p-6 text-white shadow-xl sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs font-bold tracking-widest text-cyan-soft uppercase">E-Presensi • Live</p>
              <h2 className="mt-1 font-heading text-2xl font-bold">Statistik Kehadiran Hari Ini</h2>
              <p className="mt-1 text-sm text-white/70">
                {totalToday} presensi tercatat hari ini dari sistem E-PRESENSI sekolah.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold ring-1 ring-white/20">
              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" aria-hidden />
              Terhubung
            </span>
          </div>
          <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
            {cards.map((card) => (
              <div key={card.label} className="rounded-2xl bg-white/10 px-4 py-4 ring-1 ring-white/15">
                <card.icon className="h-5 w-5 text-cyan-soft" aria-hidden />
                <p className="mt-2 font-heading text-3xl font-bold tabular-nums">{card.value}</p>
                <p className="mt-0.5 text-[11px] font-semibold tracking-wider text-white/70 uppercase">{card.label}</p>
              </div>
            ))}
          </div>
          <div className="mt-5">
            <Link
              href={E_PRESENSI_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full bg-orange-soft px-4 py-2 text-sm font-bold text-navy-deep shadow transition hover:-translate-y-0.5"
            >
              Buka E-PRESENSI <ArrowUpRight className="h-4 w-4" aria-hidden />
            </Link>
          </div>
        </div>
      </Container>
    </section>
  );
}
