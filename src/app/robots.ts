import { MetadataRoute } from "next";
import { getSystemConfig } from "@/app/actions/settings";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function robots(): Promise<MetadataRoute.Robots> {
  const config = await getSystemConfig();
  const baseUrl = (process.env.NEXTAUTH_URL || "https://simagang.marsx.id").replace(/\/$/, "");

  if (config?.seoIndexingEnabled === false) {
    return {
      rules: {
        userAgent: "*",
        disallow: "/",
      },
    };
  }

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/super-admin/",
        "/admin-dinas/",
        "/admin-kesbangpol/",
        "/mahasiswa/",
        "/dokumen/",
        "/verifikasi/peserta/",
        "/api/",
        "/reset-password",
      ],
    },
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
