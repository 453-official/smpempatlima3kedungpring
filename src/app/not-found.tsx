import Link from "next/link";
import { Home, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/school/common";
export default function NotFound() {
  return (
    <Container className="flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
      <p className="text-6xl font-bold text-royal">404</p>
      <h1 className="mt-3 text-2xl font-bold text-navy-deep">Halaman tidak ditemukan</h1>
      <p className="mt-2 max-w-md text-muted-foreground">Halaman yang Anda cari mungkin dipindahkan atau tidak ada.</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3"><Button asChild><Link href="/"><Home className="h-4 w-4" /> Kembali ke Beranda</Link></Button><Button asChild variant="outline"><Link href="/berita"><Search className="h-4 w-4" /> Cari Berita</Link></Button></div>
    </Container>
  );
}
