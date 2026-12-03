"use client";

import { useMemo, useState } from "react";
import { Container, PageHero, SectionHeading, SimulatedBadge, EmptyState } from "@/components/school/common";
import { SocialPostCard, SocialIcon, PLATFORM_COLORS, SocialStatusBadge } from "@/components/school/social";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { MOCK_SOCIAL_POSTS, MOCK_SOCIAL_ACCOUNTS } from "@/lib/data/content";
import type { SocialPlatform } from "@/types";

const PLATFORMS = ["Semua", "instagram", "facebook", "youtube", "tiktok", "lainnya"];

export default function Page() {
  const [platform, setPlatform] = useState("Semua");
  const [type, setType] = useState<"Semua" | "image" | "video">("Semua");

  const filtered = useMemo(
    () => MOCK_SOCIAL_POSTS.filter((p) => (platform === "Semua" || p.platform === platform) && (type === "Semua" || p.type === type)),
    [platform, type]
  );

  return (
    <>
      <PageHero kicker="Terhubung" title="Media Sosial" description="Semua konten media sosial sekolah dalam satu tempat. Akun resmi diisi administrator." crumbs={[{ label: "Media Sosial" }]} image="/images/gallery.svg" />
      <Container className="py-12">
        <div className="mb-5"><SimulatedBadge label="Konten simulasi — bukan postingan akun resmi" /></div>

        {/* Akun */}
        <section className="mb-10" aria-label="Akun media sosial resmi">
          <SectionHeading kicker="Akun Resmi" title="Akun Media Sosial Sekolah" className="mb-5" />
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {MOCK_SOCIAL_ACCOUNTS.map((acc) => (
              <Card key={acc.id} className="flex items-center gap-3 border bg-card p-4">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-lg text-white" style={{ background: PLATFORM_COLORS[acc.platform] }}><SocialIcon platform={acc.platform} className="h-5 w-5" /></span>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">{acc.label}</p>
                  <p className="truncate text-xs text-muted-foreground">{acc.username ? `@${acc.username}` : "Username belum diisi administrator"}</p>
                </div>
                <SocialStatusBadge status={acc.connectionStatus} />
              </Card>
            ))}
          </div>
          <p className="mt-3 text-xs text-muted-foreground">Akun resmi belum dikonfirmasi. Pengaturan akun & sinkronisasi tersedia di dashboard administrator (Fase 1 simulasi; koneksi aktual Fase 2).</p>
        </section>

        {/* Feed */}
        <section aria-label="Social Media Feed">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <SectionHeading kicker="Social Media Feed" title="Konten Terbaru" />
            <div className="flex flex-wrap gap-2">
              <label className="sr-only" htmlFor="soc-platform">Platform</label>
              <select id="soc-platform" value={platform} onChange={(e) => setPlatform(e.target.value)} className="rounded-lg border bg-background px-3 py-2 text-sm">{PLATFORMS.map((p) => <option key={p} value={p}>{p === "Semua" ? "Semua platform" : p}</option>)}</select>
              <label className="sr-only" htmlFor="soc-type">Jenis</label>
              <select id="soc-type" value={type} onChange={(e) => setType(e.target.value as typeof type)} className="rounded-lg border bg-background px-3 py-2 text-sm"><option value="Semua">Foto & video</option><option value="image">Foto</option><option value="video">Video</option></select>
            </div>
          </div>
          {filtered.length === 0 ? <EmptyState title="Tidak ada konten" /> : <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{filtered.map((p) => <SocialPostCard key={p.id} post={p} />)}</div>}
        </section>

        <div className="mt-10 text-center"><Button variant="outline" disabled title="Sinkronisasi otomatis akan aktif pada Fase 2">Sinkronisasi otomatis (Fase 2)</Button></div>
      </Container>
    </>
  );
}
