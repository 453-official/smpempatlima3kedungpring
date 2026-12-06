"use client";

import { useEffect, useState } from "react";
import { AdminPageHeader } from "@/components/admin/admin-kit";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { getFirstRow, saveFirstRow } from "@/lib/services/settings-store";

interface Form {
  name: string; short_name: string; tagline: string; foundation: string; principal_name: string;
  address: string; kelurahan: string; kecamatan: string; kota: string; provinsi: string; postal_code: string;
  phone: string; whatsapp: string; email: string; map_embed_url: string; logo_url: string;
  visi: string; misiText: string; npsn: string; nisp: string; accreditation: string; kurikulum: string;
}
const EMPTY: Form = { name: "", short_name: "", tagline: "", foundation: "", principal_name: "", address: "", kelurahan: "", kecamatan: "", kota: "", provinsi: "", postal_code: "", phone: "", whatsapp: "", email: "", map_embed_url: "", logo_url: "", visi: "", misiText: "", npsn: "", nisp: "", accreditation: "", kurikulum: "" };

const FIELDS: [keyof Form, string][] = [
  ["name", "Nama sekolah"], ["short_name", "Nama singkat"], ["tagline", "Tagline"], ["foundation", "Nama yayasan"], ["principal_name", "Kepala sekolah"],
  ["address", "Alamat"], ["kelurahan", "Desa/Kelurahan"], ["kecamatan", "Kecamatan"], ["kota", "Kota/Kabupaten"], ["provinsi", "Provinsi"], ["postal_code", "Kode pos"],
  ["phone", "Telepon resmi"], ["whatsapp", "WhatsApp resmi"], ["email", "Email resmi"], ["map_embed_url", "Peta (embed URL)"], ["logo_url", "Logo (URL)"],
  ["npsn", "NPSN"], ["nisp", "NISP"], ["accreditation", "Akreditasi"], ["kurikulum", "Kurikulum"],
];

export default function Page() {
  const [f, setF] = useState<Form>(EMPTY);
  const [id, setId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getFirstRow<Record<string, unknown>>("school_profile").then(({ id, row }) => {
      if (row) {
        const misi = Array.isArray(row.misi) ? (row.misi as unknown[]).map(String).join("\n") : "";
        setF({
          name: String(row.name ?? ""), short_name: String(row.short_name ?? ""), tagline: String(row.tagline ?? ""), foundation: String(row.foundation ?? ""),
          principal_name: String(row.principal_name ?? ""), address: String(row.address ?? ""), kelurahan: String(row.kelurahan ?? ""), kecamatan: String(row.kecamatan ?? ""),
          kota: String(row.kota ?? ""), provinsi: String(row.provinsi ?? ""), postal_code: String(row.postal_code ?? ""), phone: String(row.phone ?? ""),
          whatsapp: String(row.whatsapp ?? ""), email: String(row.email ?? ""), map_embed_url: String(row.map_embed_url ?? ""), logo_url: String(row.logo_url ?? ""),
          visi: String(row.visi ?? ""), misiText: misi, npsn: String(row.npsn ?? ""), nisp: String(row.nisp ?? ""), accreditation: String(row.accreditation ?? ""), kurikulum: String(row.kurikulum ?? ""),
        });
      }
      setId(id);
    }).finally(() => setLoading(false));
  }, []);

  const set = (k: keyof Form, v: string) => setF((x) => ({ ...x, [k]: v }));

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true); setSaved(false); setError(null);
    try {
      const { misiText, ...rest } = f;
      const patch: Record<string, unknown> = {
        ...rest,
        misi: misiText.split("\n").map((s) => s.trim()).filter(Boolean),
        updated_at: new Date().toISOString(),
      };
      await saveFirstRow("school_profile", patch, id);
      setSaved(true);
    } catch (err) { setError(err instanceof Error ? err.message : "Gagal menyimpan."); }
    finally { setBusy(false); }
  };

  return (<><AdminPageHeader title="Profil sekolah" description="Kelola identitas sekolah. Tersimpan ke Supabase (administrator penuh)." />
    {error && <p role="alert" className="mb-3 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}
    <Card className="max-w-3xl border bg-white p-5"><form className="grid gap-3" onSubmit={save}>
      {FIELDS.map(([k, label]) => <label key={k} className="grid gap-1 text-sm"><span className="font-medium">{label}</span><input value={f[k]} onChange={(e) => set(k, e.target.value)} className="rounded-lg border px-3 py-2" disabled={loading} /></label>)}
      <label className="grid gap-1 text-sm"><span className="font-medium">Visi</span><textarea value={f.visi} onChange={(e) => set("visi", e.target.value)} rows={3} className="rounded-lg border px-3 py-2" disabled={loading} /></label>
      <label className="grid gap-1 text-sm"><span className="font-medium">Misi (satu baris per poin)</span><textarea value={f.misiText} onChange={(e) => set("misiText", e.target.value)} rows={5} className="rounded-lg border px-3 py-2" disabled={loading} /></label>
      <div className="flex items-center gap-3"><Button type="submit" disabled={busy || loading}>{busy ? "Menyimpan…" : "Simpan"}</Button>{saved && <span className="text-sm text-emerald-700">Tersimpan ke Supabase.</span>}</div>
    </form></Card></>);
}
