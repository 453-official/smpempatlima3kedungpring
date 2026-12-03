"use client";
import { useWaliKelasData } from "@/hooks/use-wali-kelas";
import { WaliShell } from "./wali-shell";
import { WaliProvider } from "./wali-context";
export function WaliShellRoute({ children }: { children: React.ReactNode }) {
  const { data, loading, error, reload } = useWaliKelasData();
  return <WaliProvider value={{ data, loading, error, reload }}><WaliShell wali={data?.wali ?? null} notifications={data?.notificationsCount ?? 0}>{children}</WaliShell></WaliProvider>;
}
