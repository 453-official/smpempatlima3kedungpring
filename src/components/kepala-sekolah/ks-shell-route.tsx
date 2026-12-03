"use client";
import { useKepalaData } from "@/hooks/use-kepala-sekolah";
import { KsShell } from "./ks-shell"; import { KsProvider } from "./ks-context";
export function KsShellRoute({ children }: { children: React.ReactNode }) {
  const { data, loading, error, reload } = useKepalaData();
  return <KsProvider value={{ data, loading, error, reload }}><KsShell head={data?.headmaster ?? null} notifications={data?.notificationsCount ?? 0} syncLabel={data?.sync.connected ? "Terhubung" : "Belum terhubung"}>{children}</KsShell></KsProvider>;
}
