"use client";

import { useEffect, useState } from "react";
import { AdminPageHeader } from "@/components/admin/admin-kit";
import { RichTextEditor } from "@/components/admin/rich-text-editor";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { SITE } from "@/lib/site";
import { getFirstRow, saveFirstRow } from "@/lib/services/settings-store";

const DEFAULT = `<p>Assalamu'alaikum warahmatullahi wabarakatuh.</p><p>Selamat datang di website resmi ${SITE.name}.</p><p>Wassalamu'alaikum warahmatullahi wabarakatuh.</p><p><strong>${SITE.principal}</strong><br/>Kepala Sekolah</p>`;

export default function Page() {
  const [value, setValue] = useState(DEFAULT);
  const [id, setId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getFirstRow<Record<string, unknown>>("school_profile").then(({ id, row }) => {
      const s = row?.sambutan;
      if (typeof s === "string" && s.trim()) setValue(s);
      setId(id);
    }).finally(() => setLoading(false));
  }, []);

  const save = async () => {
    setBusy(true); setSaved(false); setError(null);
    try {
      await saveFirstRow("school_profile", { sambutan: value, updated_at: new Date().toISOString() }, id);
      setSaved(true);
    } catch (err) { setError(err instanceof Error ? err.message : "Gagal menyimpan."); }
    finally { setBusy(false); }
  };

  return (<><AdminPageHeader title="Sambutan kepala sekolah" description="Kelola teks sambutan kepala sekolah. Tersimpan ke Supabase." />
    {error && <p role="alert" className="mb-3 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}
    <Card className="max-w-3xl border bg-white p-5"><RichTextEditor value={value} onChange={setValue} label="Sambutan" />
      <div className="mt-4 flex items-center gap-3"><Button onClick={save} disabled={busy || loading}>{busy ? "Menyimpan…" : "Simpan"}</Button>{saved && <span className="text-sm text-emerald-700">Tersimpan ke Supabase.</span>}</div></Card></>);
}
