"use client";
import { GraduationCap } from "lucide-react";
import { SimpleRoleLogin } from "@/components/school/simple-role-login";
export default function Page() {
  return <SimpleRoleLogin roleLabel="Kepala Sekolah" roleIcon={GraduationCap} redirectTo="/kepala-sekolah/dashboard" storageKey="smp453.kepala.session" session={{ id: "kepala-sim-001", name: "Drs. H. SAFIUDDIN", photoUrl: null, username: "kepala.sekolah", title: "Kepala Sekolah", academicYear: "2026/2027", isSimulation: true }} helpHref="/kepala-sekolah/login/lupa-password" />;
}
