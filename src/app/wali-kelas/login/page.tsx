"use client";
import { Users } from "lucide-react";
import { SimpleRoleLogin } from "@/components/school/simple-role-login";
export default function Page() {
  return <SimpleRoleLogin roleLabel="Wali Kelas" roleIcon={Users} redirectTo="/wali-kelas/dashboard" storageKey="smp453.wali.session" session={{ id: "wali-sim-001", name: "[Nama Wali Kelas — sesi aktif]", photoUrl: null, username: "wali.kelas", className: "Kelas VIII (contoh)", academicYear: "2026/2027", isSimulation: true }} helpHref="/wali-kelas/login/lupa-password" />;
}
