export function StudentLoading({ label = "Memuat data…" }: { label?: string }) {
  return <div role="status" className="flex items-center justify-center gap-3 rounded-2xl border bg-white p-8 text-sm text-muted-foreground"><span className="h-4 w-4 animate-spin rounded-full border-2 border-royal border-t-transparent" aria-hidden />{label}</div>;
}
export function StudentEmpty({ title = "Belum ada data", description }: { title?: string; description?: string }) {
  return <div className="rounded-2xl border border-dashed bg-white p-8 text-center"><p className="font-semibold text-navy-deep">{title}</p>{description && <p className="mt-1.5 text-sm text-muted-foreground">{description}</p>}</div>;
}
export function StudentError({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center"><p className="font-semibold text-red-800">Gagal memuat</p><p className="mt-1 text-sm text-red-700">{message}</p>{onRetry && <button type="button" onClick={onRetry} className="mt-3 rounded-lg border border-red-300 bg-white px-4 py-2 text-sm text-red-800 hover:bg-red-100">Coba lagi</button>}</div>;
}
export function StatCard({ label, value, hint, accent = "royal" }: { label: string; value: React.ReactNode; hint?: string; accent?: string }) {
  return <div className="rounded-2xl border bg-white p-4"><p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{label}</p><p className={`mt-1 text-2xl font-bold text-${accent}`}>{value}</p>{hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}</div>;
}
export function SectionTitle({ title, action }: { title: string; action?: React.ReactNode }) {
  return <div className="mb-3 flex items-center justify-between gap-3"><h2 className="text-lg font-bold text-navy-deep">{title}</h2>{action}</div>;
}
