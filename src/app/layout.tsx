import type { Metadata } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { BottomNav } from "@/components/layout/bottom-nav";
import { SITE } from "@/lib/site";
import { getNavigation, getSchoolProfile, getSeoSettings, getSocialData } from "@/lib/data/site-server";

const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-heading",
  subsets: ["latin"],
  display: "swap",
});

const DEFAULT_KEYWORDS = [
  "SMP Empat Lima 3 Kedungpring",
  "SMP Kedungpring",
  "PPDB SMP Empat Lima 3 Kedungpring",
  "Sekolah Lamongan",
  "Yayasan Al-Ma'arif Nurul Huda Majenang",
];

export async function generateMetadata(): Promise<Metadata> {
  const seo = await getSeoSettings().catch(() => null);
  return {
  metadataBase: new URL(seo?.canonical || SITE.url),
  title: {
    default: seo?.title || `${SITE.name} — Website Resmi Sekolah`,
    template: `%s | ${SITE.shortName}`,
  },
  description: seo?.description || SITE.description,
  keywords: seo?.keywords ? seo.keywords.split(",").map((k) => k.trim()).filter(Boolean) : DEFAULT_KEYWORDS,
  openGraph: {
    type: "website",
    siteName: SITE.name,
    title: seo?.title || `${SITE.name} — Website Resmi Sekolah`,
    description: seo?.description || SITE.description,
    locale: "id_ID",
    ...(seo?.ogImage ? { images: [{ url: seo.ogImage }] } : {}),
  },
  alternates: { canonical: "/" },
  robots: { index: true, follow: true },
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [{ items: nav }, { profile }, socialData] = await Promise.all([getNavigation(), getSchoolProfile(), getSocialData()]);
  const socialAccounts = socialData.accounts.filter((a) => a.enabled && a.url);
  return (
    <html lang="id" className={`${inter.variable} ${jakarta.variable} h-full antialiased`}>
      <body className="min-h-screen flex flex-col bg-background text-foreground">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:text-navy-deep focus:shadow-lg">
          Lewati ke konten utama
        </a>
        <SiteHeader nav={nav} />
        <main id="main" className="flex-1">
          {children}
        </main>
        <SiteFooter nav={nav} contact={{ whatsapp: profile.whatsapp, email: profile.email, phone: profile.phone }} socialAccounts={socialAccounts} />
        <BottomNav whatsapp={profile.whatsapp} />
      </body>
    </html>
  );
}
