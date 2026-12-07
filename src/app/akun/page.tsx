"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { BadgeCheck, Clock3, Layers, LogOut, MailWarning, ShieldAlert } from "lucide-react";
import { Container, PageHero } from "@/components/school/common";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { signOut } from "@/lib/supabase/sign-in";

interface MeData {
  user: {
    email?: string; emailConfirmed?: boolean; name?: string; role?: string; active?: boolean;
    verificationStatus?: string; approvalNote?: string; whatsapp?: string; identityMasked?: string; registeredGroup?: string;
  } | null;
  categories?: { code: string; label: string; dashboard_path: string; isPrimary?: boolean }[];
}

const STATUS_LABEL: Record<string, string> = {
  menunggu_verifikasi_email: "Menunggu verifikasi email",
  menunggu_persetujuan: "Menunggu persetujuan administrator",
  disetujui: "Disetujui",
  ditolak: "Ditolak (akses publik sebagai Viewer)",
  perbaikan_diminta: "Perbaikan data diminta administrator",
  ditangguhkan: "Ditangguhkan administrator",
};

export default function Page() {
  const router = useRouter();
  const [data, setData] = useState<MeData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/category/me", { cache: "no-store" })
      .then((r) => r.json())
      .then((d: MeData) => {
        if (cancelled) return;
        if (!d?.user) { router.replace("/login?next=/akun"); return; }
        setData(d);
      })
      .catch(() => { if (!cancelled) router.replace("/login?next=/akun"); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [router]);

  const logout = async () => { await signOut(); window.location.assign("/"); };

  return (
    <>
      <PageHero kicker="Akun Saya" title="Status Akun" description="Profil, status verifikasi, dan kategori akses yang telah ditetapkan administrator." crumbs={[{ label: "Akun" }]} />
      <Container className="max-w-3xl py-12">
        {loading ? <Card className="border bg-card p-6 text-sm text-muted-foreground">Memuat status akun…</Card>
          : !data?.user ? <Card className="border bg-card p-6 text-sm text-muted-foreground">Mengarahkan ke halaman login…</Card>
          : (
            <div className="grid gap-5">
              <Card className="border bg-card p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="text-xl font-bold text-navy-deep">{data.user.name || "Pengguna"}</h2>
                    <p className="mt-1 text-sm text-muted-foreground">{data.user.email}</p>
                    {data.user.identityMasked && <p className="mt-1 text-xs text-muted-foreground">Identitas terverifikasi: {data.user.identityMasked}</p>}
                  </div>
                  <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold ${data.user.verificationStatus === "disetujui" ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"}`}>
                    {data.user.verificationStatus === "disetujui" ? <BadgeCheck className="h-4 w-4" aria-hidden /> : <Clock3 className="h-4 w-4" aria-hidden />}
                    {STATUS_LABEL[data.user.verificationStatus ?? ""] ?? "Menunggu persetujuan administrator"}
                  </span>
                </div>
                {!data.user.emailConfirmed && (
                  <p className="mt-4 flex items-start gap-2 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">
                    <MailWarning className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
                    Email Anda belum terverifikasi. Klik tautan verifikasi yang dikirim ke kotak masuk, lalu masuk lagi.
                  </p>
                )}
                {data.user.approvalNote && (
                  <p className="mt-4 flex items-start gap-2 rounded-xl bg-cream p-3 text-sm text-navy-deep">
                    <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-royal" aria-hidden />
                    <span><strong>Catatan administrator:</strong> {data.user.approvalNote}</span>
                  </p>
                )}
                <p className="mt-4 text-sm text-muted-foreground">
                  Peran profil: <strong className="text-navy-deep">{data.user.role ?? "viewer"}</strong>
                  {data.user.verificationStatus !== "disetujui" && " — Anda dapat membuka halaman publik dan halaman status ini. Dashboard khusus akan terbuka setelah disetujui administrator."}
                </p>
              </Card>

              <Card className="border bg-card p-6">
                <h3 className="flex items-center gap-2 font-bold text-navy-deep"><Layers className="h-5 w-5 text-royal" aria-hidden /> Kategori Akses Anda</h3>
                {(data.categories ?? []).length === 0 ? (
                  <p className="mt-2 text-sm text-muted-foreground">Belum ada kategori yang ditetapkan administrator. Akun Anda saat ini berstatus Viewer.</p>
                ) : (
                  <ul className="mt-3 grid gap-2">
                    {(data.categories ?? []).map((c) => (
                      <li key={c.code} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border bg-cream px-4 py-3">
                        <span className="font-semibold text-navy-deep">{c.label}{c.isPrimary ? " (utama)" : ""}</span>
                        <Button asChild size="sm" variant="outline"><a href={c.dashboard_path}>Buka Dashboard</a></Button>
                      </li>
                    ))}
                  </ul>
                )}
              </Card>

              <div className="flex flex-wrap gap-2">
                <Button variant="outline" asChild><a href="/">Kembali ke Website Utama</a></Button>
                <Button variant="outline" onClick={logout}><LogOut className="h-4 w-4" aria-hidden /> Keluar</Button>
              </div>
            </div>
          )}
      </Container>
    </>
  );
}
