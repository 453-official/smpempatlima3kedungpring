import { AdminPageHeader } from "@/components/admin/admin-kit";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { LoadingState, EmptyState, ErrorState } from "@/components/school/common";
import { CheckCircle2 } from "lucide-react";
export default function Page() {
  return (<><AdminPageHeader title="Pengujian status (simulasi)" description="Demonstrasi loading, empty, success, error." />
    <div className="grid gap-5 lg:grid-cols-2">
      <Card className="border bg-white p-5"><h3 className="mb-3 font-bold text-navy-deep">Loading</h3><LoadingState label="Memuat konten…" /></Card>
      <Card className="border bg-white p-5"><h3 className="mb-3 font-bold text-navy-deep">Empty state</h3><EmptyState title="Belum ada data" description="Konten kosong ditampilkan rapi." action={<Button size="sm">Tambah konten</Button>} /></Card>
      <Card className="border bg-white p-5"><h3 className="mb-3 font-bold text-navy-deep">Success</h3><div role="status" className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900"><CheckCircle2 className="h-5 w-5" aria-hidden /> Konten berhasil disimpan.</div></Card>
      <Card className="border bg-white p-5"><h3 className="mb-3 font-bold text-navy-deep">Error</h3><ErrorState title="Gagal memuat" description="Terjadi kesalahan." /></Card>
    </div></>);
}
