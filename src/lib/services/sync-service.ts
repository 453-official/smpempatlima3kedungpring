/**
 * Sinkronisasi data dari aplikasi terhubung (Fase 1 — SIMULASI).
 * Tidak ada koneksi nyata; status & log contoh. Backend Fase 2 (webhooks/API/cron + RLS).
 */

export type ConnectionStatus = "terhubung" | "terputus" | "gangguan";
export type SyncStatus = "berjalan" | "berhasil" | "gagal";

export interface ConnectedApp {
  id: string;
  name: string; // placeholder; nama aplikasi resmi diisi admin
  kind: string; // sumber data
  status: ConnectionStatus;
  lastSyncedAt: string | null;
  syncedCounts: { siswa: number; jadwal: number; absensi: number; nilai: number };
  modules: string[]; // jenis data yang disinkron
  note?: string;
}

export interface SyncLog {
  id: string;
  time: string;
  sourceApp: string;
  dataType: string;
  status: SyncStatus;
  successCount: number;
  failedCount: number;
  message?: string;
}

export interface AutoSyncConfig {
  enabled: boolean;
  interval: "per_jam" | "harian" | "mingguan" | "kustom";
  customMinutes?: number;
  mappingRules: string[]; // aturan pemetaan/filter data (simulasi)
}

export const CONNECTED_APPS_SEED: ConnectedApp[] = [
  { id: "app-akademik", name: "[Aplikasi Akademik terhubung]", kind: "Akademik", status: "terputus", lastSyncedAt: null, syncedCounts: { siswa: 0, jadwal: 0, absensi: 0, nilai: 0 }, modules: ["siswa", "jadwal", "nilai"], note: "Nama & koneksi diisi admin" },
  { id: "app-absensi", name: "[Aplikasi Absensi terhubung]", kind: "Absensi", status: "terputus", lastSyncedAt: null, syncedCounts: { siswa: 0, jadwal: 0, absensi: 0, nilai: 0 }, modules: ["absensi"], note: "Nama & koneksi diisi admin" },
];

export const SYNC_LOG_SEED: SyncLog[] = [];

export async function simulateSync(appId: string, dataType = "semua"): Promise<SyncLog> {
  await new Promise((r) => setTimeout(r, 1200)); // progres simulasi
  const app = CONNECTED_APPS_SEED.find((a) => a.id === appId);
  return {
    id: `log-${Date.now()}`,
    time: new Date().toISOString(),
    sourceApp: app?.name ?? appId,
    dataType,
    status: app?.status === "terhubung" ? "berhasil" : "gagal",
    successCount: 0,
    failedCount: app?.status === "terhubung" ? 0 : 1,
    message: app?.status === "terhubung" ? "Simulasi berhasil" : "Aplikasi belum terhubung (simulasi)",
  };
}
