"use client";
import { useState } from "react";
import { AdminPageHeader } from "@/components/admin/admin-kit";
import { RichTextEditor } from "@/components/admin/rich-text-editor";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { SITE } from "@/lib/site";
const DEFAULT = `<p>Assalamu'alaikum warahmatullahi wabarakatuh.</p><p>Selamat datang di website resmi ${SITE.name}.</p><p>Wassalamu'alaikum warahmatullahi wabarakatuh.</p><p><strong>${SITE.principal}</strong><br/>Kepala Sekolah</p>`;
export default function Page() {
  const [value, setValue] = useState(DEFAULT); const [saved, setSaved] = useState(false);
  return (<><AdminPageHeader title="Sambutan kepala sekolah" description="Kelola teks sambutan kepala sekolah." />
    <Card className="max-w-3xl border bg-white p-5"><RichTextEditor value={value} onChange={setValue} label="Sambutan" />
      <div className="mt-4 flex items-center gap-3"><Button onClick={() => setSaved(true)}>Simpan</Button>{saved && <span className="text-sm text-emerald-700">Tersimpan (simulasi)</span>}</div></Card></>);
}
