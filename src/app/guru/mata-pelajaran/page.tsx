"use client";
import { GuruShellRoute } from "@/components/guru/guru-shell-route"; import { Card } from "@/components/ui/card";
export default function Page() { return <GuruShellRoute><div className="mx-auto max-w-5xl space-y-4"><h1 className="text-xl font-bold text-navy-deep">Mata Pelajaran & Kelas Diampu</h1><Card className="border border-dashed bg-white p-8 text-center text-sm text-muted-foreground">Daftar mapel & kelas diampu disinkronkan. Belum ada data (simulasi).</Card></div></GuruShellRoute>; }
