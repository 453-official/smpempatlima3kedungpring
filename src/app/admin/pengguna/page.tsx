"use client";

import { useEffect, useState } from "react";
import { AdminPageHeader } from "@/components/admin/admin-kit";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/env";

interface ProfileRow { id: string; name: string; email: string | null; role: string; active: boolean }

const ROLES = ["administrator", "admin_pengelola", "kepala_sekolah", "wali_kelas", "guru", "siswa", "viewer"];
const ROLE_LABELS: Record<string, string> = {
  administrator: "Administrator (penuh)",
  admin_pengelola: "Admin Pengelola (konten)",
  kepala_sekolah: "Kepala Sekolah",
  wali_kelas: "Wali Kelas",
  guru: "Guru",
  siswa: "Siswa",
  viewer: "Viewer",
};

export default function Page() {
  const configured = isSupabaseConfigured();
  const [rows, setRows] = useState<ProfileRow[]>([]);
  const [loading, setLoading] = useState(configured);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [savedId, setSavedId] = useState<string | null>(null);

  const refresh = async () => {
    const sb = createClient();
    if (!sb) return;
    const { data, error: err } = await sb.from("profiles").select("id,name,email,role,active");
    if (err) setError(err.message);
    else setRows(((data ?? []) as ProfileRow[]).map((r) => ({ ...r, role: r.role || "viewer", active: r.active !== false })));
  };

  useEffect(() => { if (configured) { void refresh().finally(() => setLoading(false)); } }, [configured]);

  const patchRow = (id: string, patch: Partial<ProfileRow>) => setRows((arr) => arr.map((r) => (r.id === id ? { ...r, ...patch } : r)));

  const save = async (row: ProfileRow) => {
    setBusyId(row.id); setSavedId(null); setError(null);
    try {
      const sb = createClient();
      if (!sb) throw new Error("Supabase belum dikonfigurasi.");
      const { error: err } = await sb.from("profiles").update({ name: row.name, role: row.role, active: row.active }).eq("id", row.id);
      if (err) throw new Error(err.message);
      setSavedId(row.id);
    } catch (e) { setError(e instanceof Error ? e.message : "Gagal menyimpan."); }
    finally { setBusyId(null); }
  };

  return (<><AdminPageHeader title="Manajemen pengguna" description="Kelola profil & peran pengguna dari Supabase. Hanya administrator penuh. Pembuatan akun baru dilakukan melalui Supabase Auth (dashboard/API), bukan halaman ini." />
    {error && <p role="alert" className="mb-3 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}
    {!configured && <p className="mb-3 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">Supabase belum terkonfigurasi; daftar pengguna asli tidak dapat dimuat.</p>}
    <Card className="border bg-white p-5">
      {loading ? <p className="text-sm text-muted-foreground">Memuat…</p> : rows.length === 0 ? <p className="text-sm text-muted-foreground">Belum ada profil pengguna.</p> : (
        <div className="grid gap-3">
          {rows.map((r) => (
            <div key={r.id} className="grid gap-2 rounded-xl border p-3 md:grid-cols-[1fr_220px_auto_auto_auto] md:items-center">
              <div>
                <input value={r.name} onChange={(e) => patchRow(r.id, { name: e.target.value })} aria-label="Nama pengguna" className="w-full rounded border px-2 py-1.5 text-sm" />
                <p className="mt-1 text-xs text-muted-foreground">{r.email ?? "Email tidak tercatat"}</p>
              </div>
              <label className="grid gap-1 text-xs"><span className="font-medium">Peran</span>
                <select value={r.role} onChange={(e) => patchRow(r.id, { role: e.target.value })} className="rounded border px-2 py-1.5 text-sm">
                  {ROLES.map((role) => <option key={role} value={role}>{ROLE_LABELS[role]}</option>)}
                </select>
              </label>
              <label className="flex items-center gap-1.5 text-xs"><input type="checkbox" checked={r.active} onChange={(e) => patchRow(r.id, { active: e.target.checked })} className="h-3.5 w-3.5 accent-royal" />Aktif</label>
              <Button size="sm" onClick={() => save(r)} disabled={busyId === r.id}>{busyId === r.id ? "Menyimpan…" : "Simpan"}</Button>
              {savedId === r.id && <span className="text-xs text-emerald-700">Tersimpan</span>}
            </div>
          ))}
        </div>
      )}
    </Card></>);
}
