export function StudentLoading({ label = "Memuat data…" }: { label?: string }) {
  return <div role="status" className="flex items-center justify-center gap-3 rounded-2xl border bg-white p-8 text-sm text-muted-foreground"><span className="h-4 w-4 animate-spin rounded-full border-2 border-royal border-t-transparent" aria-hidden />{label}</div>;
}
export function StudentEmpty({ title = "Belum ada data", description }: { title?: string; description?: string }) {
  return <div className="rounded-2xl border border-dashed bg-white p-8 text-center"><p className="font-semibold text-navy-deep">{title}</p>{description && <p className="mt-1.5 text-sm text-muted-foreground">{description}</p>}</div>;
}
export function StudentError({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center"><p className="font-semibold text-red-800">Gagal memuat</p><p className="mt-1 text-sm text-red-700">{message}</p>{onRetry && <button type="button" onClick={onRetry} className="mt-3 rounded-lg border border-red-300 bg-white px-4 py-2 text-sm text-red-800 hover:bg-red-100">Coba lagi</button>}</div>;
}
const ACCENT_BAR: Record<string, string> = {
  "emerald-600": "from-emerald-500 via-teal-400 to-cyan-soft/50",
  "amber-600": "from-amber-400 via-orange-soft to-gold/50",
  "sky-600": "from-sky-500 via-cyan-soft to-royal/60",
  "red-600": "from-red-500 via-orange-soft to-gold/50",
  "orange-600": "from-orange-soft via-gold to-gold/50",
  royal: "from-royal via-cyan-soft to-orange-soft",
};

export function StatCard({ label, value, hint, accent = "royal" }: { label: string; value: React.ReactNode; hint?: string; accent?: string }) {
  return <div className="relative overflow-hidden rounded-2xl border bg-white p-3.5 shadow-[0_16px_34px_-24px_rgba(10,21,51,0.5)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-navy-deep/15"><span aria-hidden className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${ACCENT_BAR[accent] ?? ACCENT_BAR.royal}`} /><p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">{label}</p><p className="mt-0.5 text-xl font-extrabold leading-none text-navy-deep">{value}</p>{hint && <p className="mt-0.5 text-[11px] text-muted-foreground">{hint}</p>}</div>;
}
export function SectionTitle({ title, action }: { title: string; action?: React.ReactNode }) {
  return <div className="mb-3 flex items-center justify-between gap-3"><h2 className="flex items-center gap-2.5 text-lg font-bold text-navy-deep"><span aria-hidden className="h-6 w-1.5 rounded-full bg-gradient-to-b from-royal via-cyan-soft to-orange-soft" />{title}</h2>{action}</div>;
}
