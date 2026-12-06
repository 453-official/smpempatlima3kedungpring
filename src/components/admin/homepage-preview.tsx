"use client";

import { HOMEPAGE_SECTIONS } from "@/lib/homepage-sections";

export interface HomepageDraft {
  heroTitle: string;
  heroSubtitle: string;
  heroImage: string;
  ctaPrimaryLabel: string;
  ctaPrimaryHref: string;
  ctaSecondaryLabel: string;
  ctaSecondaryHref: string;
  sections: Record<string, boolean>;
  timeline: { year: string; title: string; description: string }[];
}

/** Pratinjau publik draf beranda (belum disimpan). */
export function HomepagePreview({ draft }: { draft: HomepageDraft }) {
  const show = (key: string) => draft.sections[key] !== false;
  return (
    <div className="overflow-hidden rounded-xl border bg-white text-navy-deep">
      {/* Hero */}
      <div className="relative bg-navy-deep px-5 py-8 text-white">
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-cyan-soft">Pratinjau publik · belum disimpan</p>
        <h3 className="mt-2 text-2xl font-bold leading-tight">{draft.heroTitle || "Judul hero"}</h3>
        <p className="mt-1.5 text-sm text-slate-300">{draft.heroSubtitle || "Subjudul hero"}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <span className="rounded-lg bg-orange-soft px-3 py-1.5 text-xs font-bold text-navy-deep">{draft.ctaPrimaryLabel || "Tombol utama"}</span>
          <span className="rounded-lg border border-white/30 px-3 py-1.5 text-xs font-semibold text-white">{draft.ctaSecondaryLabel || "Tombol sekunder"}</span>
        </div>
      </div>

      {/* Seksi */}
      <div className="grid gap-4 p-4">
        {HOMEPAGE_SECTIONS.map((s) => {
          const visible = show(s.key);
          return (
            <div key={s.key} className={`rounded-lg border p-3 ${visible ? "" : "opacity-40"}`}>
              <div className="mb-2 flex items-center justify-between gap-2">
                <p className="text-xs font-bold uppercase tracking-wide text-royal">{s.label}</p>
                <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${visible ? "bg-emerald-100 text-emerald-800" : "bg-slate-200 text-slate-600"}`}>{visible ? "TAMPIL" : "DISEMBUNYIKAN"}</span>
              </div>
              {visible && <SectionMock sectionKey={s.key} draft={draft} />}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function Bar({ w = "w-full", h = "h-2" }: { w?: string; h?: string }) {
  return <span className={`block rounded bg-slate-200 ${w} ${h}`} aria-hidden />;
}

function SectionMock({ sectionKey, draft }: { sectionKey: string; draft: HomepageDraft }) {
  switch (sectionKey) {
    case "showWelcome":
      return <div className="flex items-center gap-3"><span className="h-12 w-12 shrink-0 rounded-full bg-slate-200" aria-hidden /><div className="grid flex-1 gap-1.5"><Bar w="w-2/5" /><Bar /><Bar w="w-4/5" /></div></div>;
    case "showAbout":
      return <div className="flex items-center gap-3"><span className="h-16 w-24 shrink-0 rounded bg-slate-200" aria-hidden /><div className="grid flex-1 gap-1.5"><Bar w="w-1/3" /><Bar /><Bar w="w-3/4" /></div></div>;
    case "showStats":
      return <div className="grid grid-cols-4 gap-2">{[0, 1, 2, 3].map((i) => <div key={i} className="rounded border p-2"><Bar w="w-1/2" h="h-4" /><span className="mt-1 block"><Bar w="w-3/4" h="h-1.5" /></span></div>)}</div>;
    case "showRapor":
      return <div className="grid grid-cols-3 gap-2">{[0, 1, 2].map((i) => <div key={i} className="rounded border p-2 text-center"><Bar w="w-1/2 mx-auto" h="h-3" /><span className="mt-1 block"><Bar w="w-2/3 mx-auto" h="h-1.5" /></span></div>)}</div>;
    case "showPrograms":
      return <div className="grid grid-cols-3 gap-2 rounded bg-navy-deep p-2">{[0, 1, 2].map((i) => <div key={i} className="rounded border border-white/15 p-2"><Bar w="w-1/2" h="h-2" /><span className="mt-1 block bg-white/20"><Bar w="w-full" h="h-1.5" /></span></div>)}</div>;
    case "showNews":
      return <div className="grid grid-cols-3 gap-2">{[0, 1, 2].map((i) => <div key={i} className="overflow-hidden rounded border"><span className="block h-10 bg-slate-200" aria-hidden /><div className="grid gap-1 p-1.5"><Bar /><Bar w="w-2/3" h="h-1.5" /></div></div>)}</div>;
    case "showGallery":
      return <div className="grid grid-cols-4 gap-1.5">{[0, 1, 2, 3].map((i) => <span key={i} className="block aspect-square rounded bg-slate-200" aria-hidden />)}</div>;
    case "showAchievements":
      return <div className="grid grid-cols-2 gap-2">{[0, 1].map((i) => <div key={i} className="rounded border p-2"><Bar w="w-1/2" h="h-2" /><span className="mt-1 block"><Bar w="w-3/4" h="h-1.5" /></span></div>)}</div>;
    case "showAnnouncements":
      return <div className="grid gap-1.5">{[0, 1].map((i) => <div key={i} className="flex items-center gap-2 rounded border p-1.5"><span className="h-6 w-6 rounded bg-royal/20" aria-hidden /><div className="flex-1"><Bar w="w-1/2" h="h-1.5" /><span className="mt-1 block"><Bar w="w-3/4" h="h-1.5" /></span></div></div>)}</div>;
    case "showCalendar":
      return <div className="flex gap-2"><span className="h-10 w-10 rounded bg-royal" aria-hidden /><div className="flex-1"><Bar w="w-1/2" h="h-1.5" /><span className="mt-1 block"><Bar w="w-2/3" h="h-1.5" /></span></div></div>;
    case "showTimeline":
      return <div className="grid gap-1.5 border-l-2 border-royal/30 pl-3">{(draft.timeline.filter((t) => t.year || t.title).length ? draft.timeline.filter((t) => t.year || t.title) : [{ year: "2025/2026", title: "Contoh kegiatan", description: "" }]).slice(0, 3).map((t, i) => <div key={i}><p className="text-[10px] font-bold text-royal">{t.year || "Tahun"}</p><p className="text-xs font-semibold">{t.title || "Judul"}</p>{t.description && <p className="text-[10px] text-muted-foreground">{t.description}</p>}</div>)}</div>;
    case "showSocial":
      return <div className="grid grid-cols-3 gap-2">{[0, 1, 2].map((i) => <div key={i} className="overflow-hidden rounded border"><span className="block h-8 bg-slate-200" aria-hidden /><div className="p-1"><Bar w="w-2/3" h="h-1.5" /></div></div>)}</div>;
    case "showMap":
      return <div className="h-16 rounded bg-[repeating-linear-gradient(45deg,#e2e8f0,#e2e8f0_6px,#f1f5f9_6px,#f1f5f9_12px)]" aria-hidden />;
    default:
      return <Bar />;
  }
}
