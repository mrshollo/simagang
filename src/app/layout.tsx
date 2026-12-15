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
  const config = (await getSystemConfig()) as any;
  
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
    metadataBase: new URL(config.seoCanonicalUrl || process.env.NEXTAUTH_URL || "https://simagang.marsx.id"),
    alternates: {
      canonical: config.seoCanonicalUrl || "/",
    },
    authors: [{ name: (config as any).seoAuthor || "Pemerintah Kabupaten Bekasi" }],
    icons: {
      icon: config.appLogo || "/favicon.ico",
      shortcut: config.appLogo || "/favicon.ico",
      apple: config.appLogo || "/favicon.ico",
    },
    verification: {
      google: (config as any).googleSiteVerification || undefined,
      other: (config as any).bingSiteVerification
        ? {
            "msvalidate.01": (config as any).bingSiteVerification,
          }
        : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: config.seoTitle || "SIMAGANG - Portal Magang Pemkab Bekasi",
      description: config.seoDescription || "Portal resmi pendaftaran magang Pemerintah Kabupaten Bekasi.",
      images: [config.seoImage || "/logo.png"],
    },
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const config = (await getSystemConfig()) as any;
  const baseUrl = (config.seoCanonicalUrl || process.env.NEXTAUTH_URL || "https://simagang.marsx.id").replace(/\/$/, "");

  // Schema.org Structured Data (GovernmentOrganization & WebSite)
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "GovernmentOrganization",
        "@id": `${baseUrl}/#organization`,
        "name": config.appName || "SIMAGANG",
        "alternateName": "Sistem Informasi Magang Pemerintah Kabupaten Bekasi",
        "url": baseUrl,
        "logo": config.appLogo || `${baseUrl}/logo.png`,
        "description": config.seoDescription || "Portal resmi pendaftaran magang Pemerintah Kabupaten Bekasi",
        "address": {
          "@type": "PostalAddress",
          "addressRegion": "Jawa Barat",
          "addressCountry": "ID"
        }
      },
      {
        "@type": "WebSite",
        "@id": `${baseUrl}/#website`,
        "url": baseUrl,
        "name": config.appName || "SIMAGANG",
        "description": config.seoDescription || "Portal resmi pendaftaran magang Pemerintah Kabupaten Bekasi",
        "publisher": {
          "@id": `${baseUrl}/#organization`
        },
        "potentialAction": {
          "@type": "SearchAction",
          "target": `${baseUrl}/lowongan?q={search_term_string}`,
          "query-input": "required name=search_term_string"
        }
      }
    ]
  };
  
  return (
    <html lang="id" className={`${plusJakartaSans.variable} font-sans h-full antialiased`} suppressHydrationWarning>
      <head>
        {/* JSON-LD Structured Data Schema for Google Search Rich Results */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />

        {/* Google Tag Manager (GTM) */}
        {config.googleTagManagerId && (
          <script
            dangerouslySetInnerHTML={{
              __html: `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','${config.googleTagManagerId}');`,
            }}
          />
        )}
        {/* Google Analytics (gtag.js) */}
        {config.googleAnalyticsId && (
          <>
            <script
              async
              src={`https://www.googletagmanager.com/gtag/js?id=${config.googleAnalyticsId}`}
            />
            <script
              dangerouslySetInnerHTML={{
                __html: `window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', '${config.googleAnalyticsId}', {
  page_path: window.location.pathname,
});`,
              }}
            />
          </>
        )}
        {/* Custom Head Scripts (Pixel, Chat Widget, Meta tambahan) */}
        {config.customHeadScripts && (
          <script
            dangerouslySetInnerHTML={{ __html: config.customHeadScripts }}
          />
        )}
      </head>
      <body className="min-h-full flex flex-col font-sans bg-background text-foreground transition-colors duration-300">
        {/* Google Tag Manager (noscript) */}
        {config.googleTagManagerId && (
          <noscript>
            <iframe
              src={`https://www.googletagmanager.com/ns.html?id=${config.googleTagManagerId}`}
              height="0"
              width="0"
              style={{ display: "none", visibility: "hidden" }}
            />
          </noscript>
        )}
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
