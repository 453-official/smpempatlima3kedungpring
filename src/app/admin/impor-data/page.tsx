"use client";

import { useMemo, useRef, useState } from "react";
import { AlertTriangle, CheckCircle2, Download, FileSpreadsheet, Loader2, Upload } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/admin-kit";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { parsePeopleCsv, TEMPLATE_GURU, TEMPLATE_SISWA } from "@/lib/csv";

type ImportType = "guru" | "siswa";
interface ImportSummary {
  ok: boolean; type: ImportType; total: number; added: number; updated: number; skipped: number;
  errors: { line: number; message: string }[];
}

export default function Page() {
  const [type, setType] = useState<ImportType>("guru");
  const [fileName, setFileName] = useState<string | null>(null);
  const [csv, setCsv] = useState("");
  const [busy, setBusy] = useState(false);
  const [summary, setSummary] = useState<ImportSummary | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const preview = useMemo(() => (csv ? parsePeopleCsv(csv) : { rows: [], errors: [], headers: [] }), [csv]);

  const readFile = async (file: File | undefined) => {
    if (!file) return;
    setError(null); setSummary(null);
    if (!/\.csv$/i.test(file.name) && file.type !== "text/csv") {
      setError("Berkas harus berformat .csv (bisa disimpan dari Excel/Google Sheets).");
      return;
    }
    if (file.size > 2 * 1024 * 1024) { setError("Berkas melebihi 2 MB."); return; }
    setFileName(file.name);
    setCsv(await file.text());
  };

  const runImport = async () => {
    setBusy(true); setError(null); setSummary(null);
    try {
      const res = await fetch("/api/admin/master-import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type, csv }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error || "Gagal mengimpor data.");
      setSummary(data as ImportSummary);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Gagal mengimpor data.");
    } finally { setBusy(false); }
  };

  const downloadTemplate = () => {
    const content = type === "guru" ? TEMPLATE_GURU : TEMPLATE_SISWA;
    const blob = new Blob([content], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = type === "guru" ? "template-data-guru.csv" : "template-data-siswa.csv";
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <>
      <AdminPageHeader title="Impor Data Calon Pengguna" description="Unggah berkas CSV berisi identitas calon pengguna (dewan guru/tenaga kependidikan dan siswa aktif) agar data induk selalu mutakhir. Data ini dipakai untuk verifikasi saat registrasi akun." />

      <div className="grid max-w-4xl gap-4">
        <Card className="border bg-white p-5">
          <h2 className="font-bold text-navy-deep">1. Pilih jenis data</h2>
          <div className="mt-3 grid gap-2 sm:grid-cols-2" role="radiogroup" aria-label="Jenis data">
            {([{ id: "guru", label: "Dewan Guru / Tenaga Kependidikan", hint: "identitas: nama + NUPTK/NIK" }, { id: "siswa", label: "Siswa Aktif", hint: "identitas: nama + NISN (+ kelas opsional)" }] as const).map((o) => (
              <button key={o.id} type="button" role="radio" aria-checked={type === o.id} onClick={() => { setType(o.id); setSummary(null); setCsv(""); setFileName(null); }} className={`rounded-xl border p-4 text-left transition-all duration-300 ${type === o.id ? "border-royal bg-royal/5 ring-1 ring-royal/30" : "hover:border-royal/40"}`}>
                <span className="block font-bold text-navy-deep">{o.label}</span>
                <span className="mt-0.5 block text-xs text-muted-foreground">{o.hint}</span>
              </button>
            ))}
          </div>
          <p className="mt-3 flex items-start gap-2 rounded-lg bg-cream p-3 text-xs text-muted-foreground"><AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-orange-soft" aria-hidden /> Alumni tidak termasuk impor ini. Baris ber-NISN alumni akan dilewati otomatis agar status kelulusannya tidak berubah.</p>
          <Button type="button" variant="outline" size="sm" className="mt-3" onClick={downloadTemplate}><Download className="h-4 w-4" aria-hidden /> Unduh Templat CSV {type === "guru" ? "Guru/Tendik" : "Siswa"}</Button>
        </Card>

        <Card className="border bg-white p-5">
          <h2 className="font-bold text-navy-deep">2. Unggah berkas CSV</h2>
          <div
            className={`mt-3 rounded-2xl border-2 border-dashed p-6 text-center transition-colors ${dragging ? "border-royal bg-royal/5" : "border-royal/25"}`}
            onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => { e.preventDefault(); setDragging(false); void readFile(e.dataTransfer.files?.[0]); }}
          >
            <FileSpreadsheet className="mx-auto h-9 w-9 text-royal" aria-hidden />
            <p className="mt-2 font-semibold text-navy-deep">Seret & letakkan CSV di sini, atau pilih berkas</p>
            <p className="mt-1 text-xs text-muted-foreground">Maks 2 MB · kolom: {type === "guru" ? "nama, NUPTK" : "nama, NISN, kelas (opsional)"} · pemisah koma atau titik koma</p>
            <input ref={fileRef} type="file" accept=".csv,text/csv" className="hidden" aria-label="Pilih berkas CSV" onChange={(e) => { void readFile(e.target.files?.[0]); e.target.value = ""; }} />
            <Button type="button" variant="outline" className="mt-3" onClick={() => fileRef.current?.click()}><Upload className="h-4 w-4" aria-hidden /> Pilih Berkas CSV</Button>
            {fileName && <p className="mt-2 text-sm font-medium text-royal">{fileName}</p>}
          </div>
          {error && <p role="alert" className="mt-3 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        </Card>

        {preview.rows.length > 0 && (
          <Card className="border bg-white p-5">
            <h2 className="font-bold text-navy-deep">3. Pratinjau & impor</h2>
            <p className="mt-1 text-sm text-muted-foreground">{preview.rows.length} baris siap diimpor{preview.errors.length ? ` · ${preview.errors.length} baris bermasalah` : ""}.</p>
            <div className="mt-3 max-h-64 overflow-auto rounded-xl border">
              <table className="w-full text-sm">
                <thead className="sticky top-0 bg-cream"><tr className="text-left"><th className="px-3 py-2">Baris</th><th className="px-3 py-2">Nama</th><th className="px-3 py-2">{type === "guru" ? "NUPTK/NIK" : "NISN"}</th>{type === "siswa" && <th className="px-3 py-2">Kelas</th>}</tr></thead>
                <tbody>
                  {preview.rows.slice(0, 50).map((r) => (
                    <tr key={r.line} className="border-t"><td className="px-3 py-1.5 text-muted-foreground">{r.line}</td><td className="px-3 py-1.5">{r.name}</td><td className="px-3 py-1.5 font-mono text-xs">{r.identity}</td>{type === "siswa" && <td className="px-3 py-1.5">{r.className ?? "-"}</td>}</tr>
                  ))}
                </tbody>
              </table>
            </div>
            {preview.errors.length > 0 && (
              <ul className="mt-3 grid gap-1 text-xs text-amber-800">{preview.errors.slice(0, 8).map((e, i) => <li key={i}>Baris {e.line}: {e.message}</li>)}</ul>
            )}
            <Button className="mt-4" disabled={busy} onClick={runImport}>{busy ? <><Loader2 className="h-4 w-4 animate-spin" aria-hidden /> Mengimpor…</> : <><Upload className="h-4 w-4" aria-hidden /> Impor ke Database</>}</Button>
          </Card>
        )}

        {summary && (
          <Card className="border border-emerald-200 bg-emerald-50 p-5">
            <h2 className="flex items-center gap-2 font-bold text-emerald-900"><CheckCircle2 className="h-5 w-5" aria-hidden /> Impor selesai</h2>
            <p className="mt-1 text-sm text-emerald-800">
              {summary.total} baris diproses · <strong>{summary.added} ditambahkan</strong> · <strong>{summary.updated} diperbarui</strong> · {summary.skipped} dilewati{summary.errors.length ? ` · ${summary.errors.length} catatan` : ""}.
            </p>
            {summary.errors.length > 0 && (
              <ul className="mt-2 grid gap-1 text-xs text-amber-900">{summary.errors.slice(0, 10).map((e, i) => <li key={i}>Baris {e.line}: {e.message}</li>)}</ul>
            )}
            <p className="mt-2 text-xs text-emerald-800">Data langsung dipakai verifikasi registrasi akun. Periksa Admin → Data Guru / Data Siswa untuk melihat hasilnya.</p>
          </Card>
        )}
      </div>
    </>
  );
}
