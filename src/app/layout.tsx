import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/providers";
import { getSystemConfig } from "@/app/actions/settings";
import GlobalBanner from "@/components/global-banner";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
  variable: "--font-plus-jakarta",
});

export async function generateMetadata(): Promise<Metadata> {
  const config = await getSystemConfig();
  
  return {
    title: config.seoTitle || "SIMAGANG - Portal Magang Pemkab Bekasi",
    description: config.seoDescription || "Portal resmi pendaftaran magang Pemerintah Kabupaten Bekasi.",
    keywords: config.seoKeywords || "magang, pemkab bekasi, simagang, mahasiswa",
    openGraph: {
      title: config.seoTitle || "SIMAGANG - Portal Magang Pemkab Bekasi",
      description: config.seoDescription || "Portal resmi pendaftaran magang Pemerintah Kabupaten Bekasi.",
      url: process.env.NEXTAUTH_URL || "https://simagang.marsx.id",
      siteName: "SIMAGANG",
      images: [
        {
          url: config.seoImage || "/logo.png",
          width: 1200,
          height: 630,
          alt: config.seoTitle || "SIMAGANG Logo",
        },
      ],
      locale: "id_ID",
      type: "website",
    },
    robots: (config as any).seoIndexingEnabled !== false
      ? {
          index: true,
          follow: true,
        }
      : {
          index: false,
          follow: false,
          nocache: true,
          googleBot: {
            index: false,
            follow: false,
            noimageindex: true,
          },
        },
    icons: {
      icon: config.appLogo || "/favicon.ico",
      shortcut: config.appLogo || "/favicon.ico",
      apple: config.appLogo || "/favicon.ico",
    }
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const config = await getSystemConfig();
  
  return (
    <html lang="id" className={`${plusJakartaSans.variable} font-sans h-full antialiased`} suppressHydrationWarning>
      <body className="min-h-full flex flex-col font-sans bg-background text-foreground transition-colors duration-300">
        <Providers>
          {config.announcementIsActive && config.announcementText && (
            <GlobalBanner text={config.announcementText} />
          )}
          {children}
        </Providers>
      </body>
    </html>
  );
}
