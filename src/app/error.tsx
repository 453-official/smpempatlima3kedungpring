"use client";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/school/common";
export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <Container className="flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
      <h1 className="text-2xl font-bold text-navy-deep">Terjadi kesalahan</h1>
      <p className="mt-2 max-w-md text-muted-foreground">Maaf, terjadi kendala saat memuat halaman. Silakan coba lagi.</p>
      <Button className="mt-6" onClick={() => reset()}>Coba lagi</Button>
    </Container>
  );
}
